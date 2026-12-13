import React, { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";

interface Props {
  theme: "dark" | "light";
  onUnlock: (pin: string) => Promise<boolean>;
}

export const LockScreen: React.FC<Props> = ({ theme, onUnlock }) => {
  const isDark = theme === "dark";
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setChecking(true);
    setError("");
    const ok = await onUnlock(pin);
    setChecking(false);
    if (!ok) {
      setError("Mã PIN không chính xác. Vui lòng thử lại.");
      setPin("");
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 ${
        isDark
          ? "bg-veloce-abyss text-veloce-glacier"
          : "bg-veloce-lightCanvas text-veloce-deep"
      }`}
    >
      <div
        className={`w-full max-w-sm rounded-2xl p-8 border flex flex-col items-center text-center shadow-2xl ${
          isDark
            ? "bg-veloce-deep border-veloce-steel"
            : "bg-white border-veloce-lightBorder"
        }`}
      >
        <div className="w-16 h-16 rounded-2xl bg-veloce-ocean/15 border border-veloce-ocean/40 flex items-center justify-center shadow-glow mb-4">
          <Lock size={28} className="text-veloce-aero" />
        </div>

        <img
          src={
            isDark
              ? "/brand/logos/Veloce_Logo_Horizontal_DarkBg.svg"
              : "/brand/logos/Veloce_Logo_Horizontal_LightBg.svg"
          }
          alt="Veloce"
          className="h-6 mb-2"
        />
        <p className="text-xs text-veloce-slate mb-6">
          Ứng dụng đang được khóa bảo mật. Nhập mã PIN để tiếp tục.
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-3">
          <input
            type="password"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Nhập mã PIN / Mật khẩu..."
            className={`w-full px-4 py-3 rounded-xl text-center font-mono tracking-[0.25em] text-sm outline-none border transition-all ${
              isDark
                ? "bg-veloce-abyss border-veloce-steel focus:border-veloce-aero text-white"
                : "bg-veloce-lightCanvas border-veloce-lightBorder focus:border-veloce-ocean text-veloce-deep"
            }`}
          />

          {error && <p className="text-xs text-red-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={checking}
            className="w-full py-2.5 rounded-xl font-display font-bold tracking-wider uppercase text-sm bg-veloce-ocean hover:bg-veloce-aero text-white shadow-glow transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <ShieldCheck size={16} />
            {checking ? "Đang xác thực..." : "Mở khóa Veloce Chat"}
          </button>
        </form>
      </div>
    </div>
  );
};
