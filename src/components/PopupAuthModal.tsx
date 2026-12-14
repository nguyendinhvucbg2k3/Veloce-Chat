import React from "react";
import { AlertTriangle, AppWindow, ExternalLink, ShieldCheck, X } from "lucide-react";

export interface PopupRequest {
  accountId: string;
  accountName: string;
  url: string;
  isExternal: boolean;
}

interface Props {
  theme: "dark" | "light";
  popup: PopupRequest;
  onOpenDefaultBrowser: () => Promise<void>;
  onOpenInAppPopup: () => Promise<void>;
  onDismiss: () => Promise<void>;
}

export const PopupAuthModal: React.FC<Props> = ({
  theme,
  popup,
  onOpenDefaultBrowser,
  onOpenInAppPopup,
  onDismiss,
}) => {
  const isDark = theme === "dark";

  let displayHost = "";
  try {
    displayHost = new URL(popup.url).hostname;
  } catch {
    displayHost = popup.url;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/65 backdrop-blur-sm">
      <div
        className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? "bg-veloce-deep border-veloce-steel text-veloce-glacier"
            : "bg-white border-veloce-lightBorder text-veloce-deep"
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 flex items-center justify-between border-b ${
            isDark ? "border-veloce-steel" : "border-veloce-lightBorder"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                popup.isExternal
                  ? "bg-amber-500/15 border-amber-400/40 text-amber-400"
                  : "bg-veloce-ocean/15 border-veloce-ocean/40 text-veloce-aero"
              }`}
            >
              {popup.isExternal ? <AlertTriangle size={17} /> : <ExternalLink size={17} />}
            </div>
            <div>
              <h3 className="font-display font-bold text-sm tracking-wide uppercase">
                {popup.isExternal
                  ? "Xác nhận mở liên kết bên ngoài"
                  : "Mở liên kết / Đăng nhập ngoài"}
              </h3>
              <p className="text-[11px] text-veloce-slate">
                Từ tài khoản:{" "}
                <span className="text-veloce-aero font-medium">{popup.accountName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onDismiss}
            className={`p-1.5 rounded-lg ${
              isDark ? "hover:bg-veloce-steel text-veloce-slate" : "hover:bg-slate-100 text-slate-500"
            }`}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {popup.isExternal ? (
            <p className="text-xs leading-relaxed">
              Liên kết này sẽ đưa bạn rời khỏi <strong>Veloce Chat</strong> tới trang{" "}
              <span className="font-mono text-veloce-aero font-semibold">{displayHost}</span>. Bạn có muốn tiếp tục mở bằng{" "}
              <strong>trình duyệt mặc định của hệ thống</strong> không?
            </p>
          ) : (
            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl text-xs ${
                isDark
                  ? "bg-veloce-ocean/10 border border-veloce-ocean/30 text-veloce-chrome"
                  : "bg-blue-50 border border-blue-200 text-veloce-deep"
              }`}
            >
              <ShieldCheck size={16} className="text-veloce-aero shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Chọn <strong>Mở trình duyệt mặc định</strong> để xác minh / đăng nhập ngoài, hoặc chọn{" "}
                <strong>Cửa sổ đăng nhập Veloce</strong> để lưu trực tiếp cookie phiên vào ứng dụng.
              </p>
            </div>
          )}

          <div
            className={`p-3 rounded-xl border font-mono text-[11px] break-all max-h-24 overflow-y-auto ${
              isDark
                ? "bg-veloce-abyss/80 border-veloce-steel text-veloce-chrome"
                : "bg-veloce-lightCanvas border-veloce-lightBorder text-slate-700"
            }`}
          >
            {popup.url}
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={onOpenDefaultBrowser}
              className="w-full py-2.5 px-4 rounded-xl bg-veloce-ocean hover:bg-veloce-aero text-white font-display font-bold text-xs tracking-wider uppercase shadow-glow flex items-center justify-center gap-2 transition-all"
            >
              <ExternalLink size={15} />
              {popup.isExternal
                ? "Tiếp tục — Mở trình duyệt mặc định"
                : "Mở bằng trình duyệt mặc định"}
            </button>

            {!popup.isExternal && (
              <button
                onClick={onOpenInAppPopup}
                className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 border transition-colors ${
                  isDark
                    ? "bg-veloce-steel/80 hover:bg-veloce-steel border-veloce-ocean/40 text-veloce-glacier"
                    : "bg-veloce-lightCanvas hover:bg-blue-50 border-veloce-lightBorder text-veloce-deep"
                }`}
              >
                <AppWindow size={15} className="text-veloce-aero" />
                Mở cửa sổ đăng nhập trong Veloce (Giữ Cookie Meta)
              </button>
            )}

            <button
              onClick={onDismiss}
              className={`w-full py-2 rounded-xl text-xs font-medium transition-colors ${
                isDark ? "text-veloce-slate hover:text-white" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Hủy bỏ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
