import React, { useState } from "react";
import {
  Bell,
  KeyRound,
  Moon,
  Power,
  Shield,
  Sliders,
  Sun,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { AccountConfig, AppSettings } from "../types";
import { PlatformIcon } from "./PlatformIcon";

interface Props {
  settings: AppSettings;
  onClose: () => void;
  onUpdateAccount: (id: string, name: string, themeInject: boolean, muted: boolean) => Promise<void>;
  onDeleteAccount: (id: string, clearSession: boolean) => Promise<void>;
  onSetTheme: (theme: "dark" | "light") => Promise<void>;
  onUpdatePrefs: (globalMute: boolean, minimizeToTray: boolean, autoLockMinutes: number) => Promise<void>;
  onSetPin: (pin: string) => Promise<void>;
  onRemovePin: (currentPin: string) => Promise<void>;
  onQuitApp: () => Promise<void>;
}

export const SettingsModal: React.FC<Props> = ({
  settings,
  onClose,
  onUpdateAccount,
  onDeleteAccount,
  onSetTheme,
  onUpdatePrefs,
  onSetPin,
  onRemovePin,
  onQuitApp,
}) => {
  const isDark = settings.theme === "dark";
  const [tab, setTab] = useState<"accounts" | "security" | "general">("accounts");

  // PIN states
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [pinMsg, setPinMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    if (newPin.trim().length < 4) {
      setPinMsg({ type: "err", text: "Mã PIN phải có ít nhất 4 ký tự." });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg({ type: "err", text: "Mã PIN nhập lại không khớp." });
      return;
    }
    try {
      await onSetPin(newPin);
      setNewPin("");
      setConfirmPin("");
      setPinMsg({ type: "ok", text: "Đã lưu mã PIN bảo mật thành công!" });
    } catch (err) {
      setPinMsg({ type: "err", text: String(err) });
    }
  };

  const handleDeletePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    try {
      await onRemovePin(currentPin);
      setCurrentPin("");
      setPinMsg({ type: "ok", text: "Đã gỡ bỏ khóa mã PIN." });
    } catch (err) {
      setPinMsg({ type: "err", text: String(err) });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/55 backdrop-blur-sm">
      <div
        className={`w-full max-w-2xl max-h-[82vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
          isDark
            ? "bg-veloce-deep border-veloce-steel text-veloce-glacier"
            : "bg-white border-veloce-lightBorder text-veloce-deep"
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 flex items-center justify-between border-b shrink-0 ${
            isDark ? "border-veloce-steel" : "border-veloce-lightBorder"
          }`}
        >
          <h2 className="font-display font-bold text-base tracking-wide">
            CÀI ĐẶT VELOCE CHAT
          </h2>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg ${
              isDark ? "hover:bg-veloce-steel text-veloce-slate" : "hover:bg-slate-100 text-slate-500"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div
          className={`px-5 pt-3 flex gap-2 border-b shrink-0 ${
            isDark ? "border-veloce-steel" : "border-veloce-lightBorder"
          }`}
        >
          {[
            { id: "accounts", label: "Tài khoản", icon: Users },
            { id: "security", label: "Bảo mật & PIN", icon: Shield },
            { id: "general", label: "Giao diện & Hệ thống", icon: Sliders },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors ${
                  active
                    ? "border-veloce-aero text-veloce-aero"
                    : "border-transparent text-veloce-slate hover:text-veloce-glacier"
                }`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === "accounts" && (
            <div className="space-y-2.5">
              {settings.accounts.length === 0 && (
                <p className="text-xs text-veloce-slate text-center py-8">
                  Chưa có tài khoản nào. Bấm dấu + ở thanh bên trái để thêm.
                </p>
              )}
              {settings.accounts.map((acc) => (
                <AccountRow
                  key={acc.id}
                  account={acc}
                  isDark={isDark}
                  onUpdate={onUpdateAccount}
                  onDelete={onDeleteAccount}
                />
              ))}
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-5">
              <div
                className={`p-4 rounded-xl border ${
                  isDark
                    ? "bg-veloce-abyss/60 border-veloce-steel"
                    : "bg-veloce-lightCanvas border-veloce-lightBorder"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <KeyRound size={16} className="text-veloce-aero" />
                    <span className="text-sm font-semibold">
                      {settings.hasPin ? "Đổi mã PIN khóa ứng dụng" : "Thiết lập mã PIN khóa ứng dụng"}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                      settings.hasPin
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-slate-500/20 text-veloce-slate"
                    }`}
                  >
                    {settings.hasPin ? "ĐANG BẬT" : "CHƯA BẬT"}
                  </span>
                </div>

                <form onSubmit={handleSavePin} className="grid grid-cols-2 gap-2.5">
                  <input
                    type="password"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="Mã PIN mới (tối thiểu 4 ký tự)"
                    className={`px-3 py-2 rounded-lg text-xs border outline-none ${
                      isDark
                        ? "bg-veloce-deep border-veloce-steel focus:border-veloce-aero"
                        : "bg-white border-veloce-lightBorder focus:border-veloce-ocean"
                    }`}
                  />
                  <input
                    type="password"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder="Nhập lại mã PIN mới"
                    className={`px-3 py-2 rounded-lg text-xs border outline-none ${
                      isDark
                        ? "bg-veloce-deep border-veloce-steel focus:border-veloce-aero"
                        : "bg-white border-veloce-lightBorder focus:border-veloce-ocean"
                    }`}
                  />
                  <div className="col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg text-xs font-display font-bold uppercase tracking-wider bg-veloce-ocean hover:bg-veloce-aero text-white"
                    >
                      Lưu mã PIN
                    </button>
                  </div>
                </form>
              </div>

              {settings.hasPin && (
                <>
                  {/* Auto Lock Timer */}
                  <div
                    className={`p-4 rounded-xl border flex items-center justify-between ${
                      isDark
                        ? "bg-veloce-abyss/60 border-veloce-steel"
                        : "bg-veloce-lightCanvas border-veloce-lightBorder"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">Tự động khóa khi không thao tác</div>
                      <div className="text-[11px] text-veloce-slate">
                        Tự che toàn bộ tin nhắn sau thời gian chọn
                      </div>
                    </div>
                    <select
                      value={settings.autoLockMinutes}
                      onChange={(e) =>
                        onUpdatePrefs(
                          settings.globalMute,
                          settings.minimizeToTray,
                          Number(e.target.value)
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs border outline-none ${
                        isDark
                          ? "bg-veloce-deep border-veloce-steel text-white"
                          : "bg-white border-veloce-lightBorder text-veloce-deep"
                      }`}
                    >
                      <option value={0}>Tắt tự khóa</option>
                      <option value={5}>Sau 5 phút</option>
                      <option value={15}>Sau 15 phút</option>
                      <option value={30}>Sau 30 phút</option>
                    </select>
                  </div>

                  {/* Remove PIN */}
                  <form
                    onSubmit={handleDeletePin}
                    className={`p-4 rounded-xl border flex items-center gap-2.5 ${
                      isDark
                        ? "bg-veloce-abyss/60 border-veloce-steel"
                        : "bg-veloce-lightCanvas border-veloce-lightBorder"
                    }`}
                  >
                    <input
                      type="password"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      placeholder="Nhập PIN hiện tại để gỡ khóa..."
                      className={`flex-1 px-3 py-2 rounded-lg text-xs border outline-none ${
                        isDark
                          ? "bg-veloce-deep border-veloce-steel"
                          : "bg-white border-veloce-lightBorder"
                      }`}
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                    >
                      Gỡ bỏ PIN
                    </button>
                  </form>
                </>
              )}

              {pinMsg && (
                <p
                  className={`text-xs font-medium ${
                    pinMsg.type === "ok" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {pinMsg.text}
                </p>
              )}
            </div>
          )}

          {tab === "general" && (
            <div className="space-y-3">
              {/* Theme Switch */}
              <div
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  isDark
                    ? "bg-veloce-abyss/60 border-veloce-steel"
                    : "bg-veloce-lightCanvas border-veloce-lightBorder"
                }`}
              >
                <div className="flex items-center gap-3">
                  {isDark ? (
                    <Moon size={18} className="text-veloce-aero" />
                  ) : (
                    <Sun size={18} className="text-veloce-ocean" />
                  )}
                  <div>
                    <div className="text-xs font-semibold">Chế độ giao diện Veloce</div>
                    <div className="text-[11px] text-veloce-slate">
                      Dark Mode Primary (#060D1A) hoặc Light Mode sáng
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onSetTheme("dark")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isDark
                        ? "bg-veloce-ocean text-white shadow-glow"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    onClick={() => onSetTheme("light")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      !isDark
                        ? "bg-veloce-ocean text-white shadow-glow"
                        : "bg-veloce-steel text-veloce-chrome"
                    }`}
                  >
                    Light
                  </button>
                </div>
              </div>

              {/* Minimize to Tray */}
              <label
                className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer ${
                  isDark
                    ? "bg-veloce-abyss/60 border-veloce-steel"
                    : "bg-veloce-lightCanvas border-veloce-lightBorder"
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">Ẩn xuống Khay hệ thống (System Tray) khi bấm X</div>
                  <div className="text-[11px] text-veloce-slate">
                    Giữ Veloce Chat chạy ngầm để không bỏ lỡ tin nhắn mới
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.minimizeToTray}
                  onChange={(e) =>
                    onUpdatePrefs(settings.globalMute, e.target.checked, settings.autoLockMinutes)
                  }
                  className="w-4 h-4 accent-veloce-ocean"
                />
              </label>

              {/* Global Mute */}
              <label
                className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer ${
                  isDark
                    ? "bg-veloce-abyss/60 border-veloce-steel"
                    : "bg-veloce-lightCanvas border-veloce-lightBorder"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bell size={16} className="text-veloce-aero" />
                  <div>
                    <div className="text-xs font-semibold">Tắt tất cả thông báo Desktop</div>
                    <div className="text-[11px] text-veloce-slate">
                      Chế độ tập trung — vẫn cập nhật số tin chưa đọc trên thanh bên
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.globalMute}
                  onChange={(e) =>
                    onUpdatePrefs(e.target.checked, settings.minimizeToTray, settings.autoLockMinutes)
                  }
                  className="w-4 h-4 accent-veloce-ocean"
                />
              </label>

              {/* Quit App */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={onQuitApp}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Power size={14} />
                  Thoát hoàn toàn Veloce Chat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AccountRow: React.FC<{
  account: AccountConfig;
  isDark: boolean;
  onUpdate: (id: string, name: string, themeInject: boolean, muted: boolean) => Promise<void>;
  onDelete: (id: string, clearSession: boolean) => Promise<void>;
}> = ({ account, isDark, onUpdate, onDelete }) => {
  const [name, setName] = useState(account.name);

  return (
    <div
      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
        isDark
          ? "bg-veloce-abyss/60 border-veloce-steel"
          : "bg-veloce-lightCanvas border-veloce-lightBorder"
      }`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <PlatformIcon platform={account.platform} size={26} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            if (name.trim() && name !== account.name) {
              onUpdate(account.id, name.trim(), account.themeInject, account.muted);
            }
          }}
          className={`flex-1 min-w-0 bg-transparent text-xs font-semibold outline-none border-b border-transparent focus:border-veloce-aero pb-0.5`}
        />
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <label className="flex items-center gap-1.5 text-[11px] text-veloce-slate cursor-pointer">
          <input
            type="checkbox"
            checked={account.themeInject}
            onChange={(e) => onUpdate(account.id, name, e.target.checked, account.muted)}
            className="accent-veloce-ocean"
          />
          Theme Veloce
        </label>

        <label className="flex items-center gap-1.5 text-[11px] text-veloce-slate cursor-pointer">
          <input
            type="checkbox"
            checked={account.muted}
            onChange={(e) => onUpdate(account.id, name, account.themeInject, e.target.checked)}
            className="accent-veloce-ocean"
          />
          Tắt thông báo
        </label>

        <button
          onClick={() => onDelete(account.id, true)}
          title="Xóa tài khoản & đăng xuất phiên cô lập"
          className="p-1.5 rounded-lg text-veloce-slate hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};
