import React from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  Bell,
  BellOff,
  Download,
  ExternalLink,
  Lock,
  Minus,
  Moon,
  RefreshCw,
  Smile,
  Square,
  Sun,
  X,
} from "lucide-react";
import { AccountConfig } from "../types";
import { PlatformIcon } from "./PlatformIcon";

interface Props {
  theme: "dark" | "light";
  activeAccount: AccountConfig | null;
  globalMute: boolean;
  stickerDrawerOpen: boolean;
  hasPin: boolean;
  totalUnread: number;
  lastDownloadName: string | null;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onToggleStickerDrawer: () => void;
  onReloadActive: () => void;
  onOpenBrowserPopup: () => void;
  onOpenDownloads: () => void;
  onLockApp: () => void;
}

export const TitleBar: React.FC<Props> = ({
  theme,
  activeAccount,
  globalMute,
  stickerDrawerOpen,
  hasPin,
  totalUnread,
  lastDownloadName,
  onToggleTheme,
  onToggleMute,
  onToggleStickerDrawer,
  onReloadActive,
  onOpenBrowserPopup,
  onOpenDownloads,
  onLockApp,
}) => {
  const appWindow = getCurrentWindow();

  return (
    <header
      data-tauri-drag-region
      className="h-[44px] w-full flex items-center justify-between px-3 border-b select-none shrink-0
        bg-veloce-deep/95 border-veloce-steel/80 text-veloce-glacier
        light-titlebar dark:bg-veloce-deep dark:border-veloce-steel/80"
      style={
        theme === "light"
          ? { backgroundColor: "#FFFFFF", borderColor: "#DCE5F0", color: "#0B1D3A" }
          : undefined
      }
    >
      {/* Left: Brand Lockup + Active Workspace Pill */}
      <div className="flex items-center gap-3 min-w-0" data-tauri-drag-region>
        <div className="flex items-center gap-2 shrink-0" data-tauri-drag-region>
          <img
            src={
              theme === "dark"
                ? "/brand/logos/Veloce_Logo_Horizontal_DarkBg.svg"
                : "/brand/logos/Veloce_Logo_Horizontal_LightBg.svg"
            }
            alt="Veloce"
            className="h-[22px] w-auto pointer-events-none"
          />
          <span className="font-display text-[11px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-veloce-ocean/15 text-veloce-aero border border-veloce-ocean/30">
            CHAT
          </span>
          {totalUnread > 0 && (
            <span
              title={`Tổng cộng ${totalUnread} tin nhắn chưa đọc trên tất cả tài khoản`}
              className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500 text-white shadow"
            >
              {totalUnread > 99 ? "99+" : totalUnread}
            </span>
          )}
        </div>

        {activeAccount && (
          <div
            className={`flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-full text-xs border ${
              theme === "dark"
                ? "bg-veloce-abyss/80 border-veloce-steel text-veloce-glacier"
                : "bg-veloce-lightCanvas border-veloce-lightBorder text-veloce-deep"
            }`}
          >
            <PlatformIcon platform={activeAccount.platform} size={15} />
            <span className="font-medium truncate max-w-[180px]">{activeAccount.name}</span>
            <span
              className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                activeAccount.category === "business"
                  ? "bg-veloce-ocean/20 text-veloce-aero"
                  : theme === "dark"
                  ? "bg-veloce-steel text-veloce-chrome"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {activeAccount.category === "business" ? "BIZ/OA" : "CÁ NHÂN"}
            </span>
            <button
              onClick={onReloadActive}
              title="Tải lại phiên này (Ctrl+R)"
              className="p-1 rounded-full hover:bg-veloce-ocean/20 text-veloce-slate hover:text-veloce-aero transition-colors"
            >
              <RefreshCw size={12} />
            </button>
            <button
              onClick={onOpenBrowserPopup}
              title="Mở popup đăng nhập / Mở bằng trình duyệt mặc định"
              className="p-1 rounded-full hover:bg-veloce-ocean/20 text-veloce-slate hover:text-veloce-aero transition-colors"
            >
              <ExternalLink size={12} />
            </button>
          </div>
        )}
      </div>

      {/* Right: Veloce Quick Actions + Windows Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onOpenDownloads}
          title={
            lastDownloadName
              ? `Vừa tải xong: ${lastDownloadName} — Bấm để mở thư mục Downloads`
              : "Mở thư mục Tải xuống (Downloads)"
          }
          className={`relative p-1.5 rounded-lg transition-colors ${
            lastDownloadName
              ? "text-veloce-aero bg-veloce-ocean/15 hover:bg-veloce-ocean/25"
              : theme === "dark"
              ? "text-veloce-chrome hover:bg-veloce-steel hover:text-veloce-aero"
              : "text-veloce-deep hover:bg-veloce-lightCanvas hover:text-veloce-ocean"
          }`}
        >
          <Download size={15} />
          {lastDownloadName && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-veloce-aero shadow-glow-aero" />
          )}
        </button>

        <button
          onClick={onToggleStickerDrawer}
          title="Kho Sticker VELOC (Ctrl+Shift+S)"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
            stickerDrawerOpen
              ? "bg-veloce-ocean text-white shadow-glow"
              : theme === "dark"
              ? "text-veloce-chrome hover:bg-veloce-steel hover:text-white"
              : "text-veloce-deep hover:bg-veloce-lightCanvas"
          }`}
        >
          <Smile size={14} />
          <span className="font-display tracking-wide">VELOC</span>
        </button>

        <button
          onClick={onToggleTheme}
          title={theme === "dark" ? "Chuyển sang Light Mode" : "Chuyển sang Dark Mode Veloce"}
          className={`p-1.5 rounded-lg transition-colors ${
            theme === "dark"
              ? "text-veloce-chrome hover:bg-veloce-steel hover:text-veloce-aero"
              : "text-veloce-deep hover:bg-veloce-lightCanvas hover:text-veloce-ocean"
          }`}
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          onClick={onToggleMute}
          title={globalMute ? "Đang tắt tiếng thông báo — Bấm để bật" : "Tắt tiếng tất cả thông báo"}
          className={`p-1.5 rounded-lg transition-colors ${
            globalMute
              ? "text-amber-400 bg-amber-400/10 hover:bg-amber-400/20"
              : theme === "dark"
              ? "text-veloce-chrome hover:bg-veloce-steel hover:text-white"
              : "text-veloce-deep hover:bg-veloce-lightCanvas"
          }`}
        >
          {globalMute ? <BellOff size={15} /> : <Bell size={15} />}
        </button>

        <button
          onClick={onLockApp}
          title={hasPin ? "Khóa Veloce Chat (Ctrl+L)" : "Thiết lập mã PIN khóa app"}
          className={`p-1.5 rounded-lg transition-colors ${
            theme === "dark"
              ? "text-veloce-chrome hover:bg-veloce-steel hover:text-veloce-aero"
              : "text-veloce-deep hover:bg-veloce-lightCanvas hover:text-veloce-ocean"
          }`}
        >
          <Lock size={15} />
        </button>

        <div
          className={`w-[1px] h-4 mx-1 ${
            theme === "dark" ? "bg-veloce-steel" : "bg-veloce-lightBorder"
          }`}
        />

        {/* Native Windows Controls */}
        <button
          onClick={() => appWindow.minimize()}
          title="Thu nhỏ"
          className={`p-1.5 rounded-md transition-colors ${
            theme === "dark" ? "hover:bg-veloce-steel text-veloce-chrome" : "hover:bg-slate-200 text-slate-700"
          }`}
        >
          <Minus size={15} />
        </button>
        <button
          onClick={() => appWindow.toggleMaximize()}
          title="Phóng to / Khôi phục"
          className={`p-1.5 rounded-md transition-colors ${
            theme === "dark" ? "hover:bg-veloce-steel text-veloce-chrome" : "hover:bg-slate-200 text-slate-700"
          }`}
        >
          <Square size={13} />
        </button>
        <button
          onClick={() => appWindow.close()}
          title="Ẩn xuống khay hệ thống (System Tray)"
          className={`p-1.5 rounded-md transition-colors hover:bg-red-500 hover:text-white ${
            theme === "dark" ? "text-veloce-chrome" : "text-slate-700"
          }`}
        >
          <X size={15} />
        </button>
      </div>
    </header>
  );
};
