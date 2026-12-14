import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { AccountRail } from "./components/AccountRail";
import { AddAccountModal } from "./components/AddAccountModal";
import { LockScreen } from "./components/LockScreen";
import { PopupAuthModal, PopupRequest } from "./components/PopupAuthModal";
import { SettingsModal } from "./components/SettingsModal";
import { StickerDrawer } from "./components/StickerDrawer";
import { TitleBar } from "./components/TitleBar";
import { AppSettings, PlatformPreset, VelocSticker } from "./types";

interface DownloadNotice {
  filename: string;
  path: string;
  success: boolean;
}

interface UiState {
  stickerDrawerOpen: boolean;
  overlayMode: "none" | "add" | "settings" | "lock" | "popup";
  toast: string | null;
  pendingPopup: PopupRequest | null;
  lastDownload: DownloadNotice | null;
}

interface SyncSnapshot {
  settings: AppSettings;
  ui: UiState;
  unread: Record<string, number>;
}

const VIEW_MODE = new URLSearchParams(window.location.search).get("view") || "bar";

export default function App() {
  const [snap, setSnap] = useState<SyncSnapshot | null>(null);

  useEffect(() => {
    invoke<SyncSnapshot>("get_snapshot").then(setSnap).catch(() => {});
    const unlisten = listen<SyncSnapshot>("veloce-sync", (e) => {
      setSnap(e.payload);
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    if (!snap) return;
    document.documentElement.classList.toggle("dark", snap.settings.theme === "dark");
  }, [snap?.settings.theme]);

  // Keyboard shortcuts across shell views
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!snap || snap.ui.overlayMode === "lock") return;
      if (e.ctrlKey && !e.altKey) {
        if (e.key >= "1" && e.key <= "9") {
          const idx = Number(e.key) - 1;
          const target = snap.settings.accounts[idx];
          if (target) {
            e.preventDefault();
            invoke("switch_account", { accountId: target.id });
          }
        } else if (e.key.toLowerCase() === "l") {
          e.preventDefault();
          invoke("set_ui_state", {
            overlayMode: snap.settings.hasPin ? "lock" : "settings",
          });
        } else if (e.key.toLowerCase() === "r" && snap.settings.activeAccountId) {
          e.preventDefault();
          invoke("reload_account", { accountId: snap.settings.activeAccountId });
        } else if (e.shiftKey && e.key.toLowerCase() === "s") {
          e.preventDefault();
          invoke("set_ui_state", {
            stickerDrawerOpen: !snap.ui.stickerDrawerOpen,
          });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [snap]);

  if (!snap) {
    return <div className="w-screen h-screen bg-veloce-deep" />;
  }

  const { settings, ui, unread } = snap;
  const activeAccount =
    settings.accounts.find((a) => a.id === settings.activeAccountId) || null;
  const totalUnread = Object.values(unread).reduce((sum, n) => sum + (n || 0), 0);
  const isDark = settings.theme === "dark";

  if (VIEW_MODE === "bar") {
    return (
      <div className="w-screen h-screen overflow-hidden">
        <TitleBar
          theme={settings.theme}
          activeAccount={activeAccount}
          globalMute={settings.globalMute}
          stickerDrawerOpen={ui.stickerDrawerOpen}
          hasPin={settings.hasPin}
          totalUnread={totalUnread}
          lastDownloadName={ui.lastDownload?.filename ?? null}
          onToggleTheme={() =>
            invoke("set_theme", {
              theme: settings.theme === "dark" ? "light" : "dark",
            })
          }
          onToggleMute={() =>
            invoke("update_preferences", {
              globalMute: !settings.globalMute,
              minimizeToTray: settings.minimizeToTray,
              autoLockMinutes: settings.autoLockMinutes,
            })
          }
          onToggleStickerDrawer={() =>
            invoke("set_ui_state", {
              stickerDrawerOpen: !ui.stickerDrawerOpen,
              overlayMode: "none",
            })
          }
          onReloadActive={() => {
            if (activeAccount) {
              invoke("reload_account", { accountId: activeAccount.id });
            }
          }}
          onOpenBrowserPopup={() => {
            if (activeAccount) {
              invoke("request_account_browser_popup", { accountId: activeAccount.id });
            }
          }}
          onOpenDownloads={() => invoke("open_downloads_folder")}
          onLockApp={() =>
            invoke("set_ui_state", {
              overlayMode: settings.hasPin ? "lock" : "settings",
            })
          }
        />
      </div>
    );
  }

  if (VIEW_MODE === "rail") {
    return (
      <div className="w-screen h-screen overflow-hidden">
        <AccountRail
          theme={settings.theme}
          accounts={settings.accounts}
          activeAccountId={settings.activeAccountId}
          unreadMap={unread}
          onSelectAccount={(id) => invoke("switch_account", { accountId: id })}
          onOpenAddModal={() =>
            invoke("set_ui_state", {
              overlayMode: ui.overlayMode === "add" ? "none" : "add",
            })
          }
          onOpenSettings={() =>
            invoke("set_ui_state", {
              overlayMode: ui.overlayMode === "settings" ? "none" : "settings",
            })
          }
        />
      </div>
    );
  }

  if (VIEW_MODE === "drawer") {
    return (
      <div className="w-screen h-screen overflow-hidden">
        <StickerDrawer
          theme={settings.theme}
          onCopySticker={async (sticker: VelocSticker) => {
            await invoke("copy_sticker", { filename: sticker.filename });
          }}
          onClose={() => invoke("set_ui_state", { stickerDrawerOpen: false })}
        />
      </div>
    );
  }

  // VIEW_MODE === "overlay" (Add Account / Settings / Lock Screen)
  return (
    <div
      className={`w-screen h-screen overflow-hidden ${
        isDark ? "bg-veloce-abyss text-veloce-glacier" : "bg-veloce-lightCanvas text-veloce-deep"
      }`}
    >
      {ui.overlayMode === "add" && (
        <AddAccountModal
          theme={settings.theme}
          onClose={() => invoke("set_ui_state", { overlayMode: "none" })}
          onAdd={async (payload: {
            name: string;
            platform: PlatformPreset["platform"];
            category: PlatformPreset["category"];
            url: string;
            themeInject: boolean;
          }) => {
            await invoke("add_account", payload);
          }}
        />
      )}

      {ui.overlayMode === "settings" && (
        <SettingsModal
          settings={settings}
          onClose={() => invoke("set_ui_state", { overlayMode: "none" })}
          onUpdateAccount={async (id, name, themeInject, muted) => {
            await invoke("update_account", { accountId: id, name, themeInject, muted });
          }}
          onDeleteAccount={async (id, clearSession) => {
            await invoke("delete_account", { accountId: id, clearSession });
          }}
          onSetTheme={async (t) => {
            await invoke("set_theme", { theme: t });
          }}
          onUpdatePrefs={async (globalMute, minimizeToTray, autoLockMinutes) => {
            await invoke("update_preferences", {
              globalMute,
              minimizeToTray,
              autoLockMinutes,
            });
          }}
          onSetPin={async (newPin) => {
            await invoke("set_pin", { newPin });
          }}
          onRemovePin={async (currentPin) => {
            await invoke("remove_pin", { currentPin });
          }}
          onQuitApp={() => invoke("quit_app")}
        />
      )}

      {ui.overlayMode === "popup" && ui.pendingPopup && (
        <PopupAuthModal
          theme={settings.theme}
          popup={ui.pendingPopup}
          onOpenDefaultBrowser={() =>
            invoke("open_in_default_browser", { url: ui.pendingPopup!.url })
          }
          onOpenInAppPopup={() =>
            invoke("open_in_app_popup", {
              accountId: ui.pendingPopup!.accountId,
              url: ui.pendingPopup!.url,
            })
          }
          onDismiss={() => invoke("dismiss_popup")}
        />
      )}

      {ui.overlayMode === "lock" && (
        <LockScreen
          theme={settings.theme}
          onUnlock={(pin) => invoke<boolean>("verify_pin", { pin })}
        />
      )}
    </div>
  );
}
