import React, { useState } from "react";
import { Plus, Shield, X } from "lucide-react";
import { PLATFORM_PRESETS, PlatformPreset } from "../types";
import { PlatformIcon } from "./PlatformIcon";

interface Props {
  theme: "dark" | "light";
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    platform: PlatformPreset["platform"];
    category: PlatformPreset["category"];
    url: string;
    themeInject: boolean;
  }) => Promise<void>;
}

export const AddAccountModal: React.FC<Props> = ({ theme, onClose, onAdd }) => {
  const isDark = theme === "dark";
  const [selected, setSelected] = useState<PlatformPreset>(PLATFORM_PRESETS[0]);
  const [name, setName] = useState(PLATFORM_PRESETS[0].defaultName);
  const [themeInject, setThemeInject] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectPreset = (preset: PlatformPreset) => {
    setSelected(preset);
    setName(preset.defaultName);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onAdd({
        name: name.trim(),
        platform: selected.platform,
        category: selected.category,
        url: selected.url,
        themeInject,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/55 backdrop-blur-sm">
      <div
        className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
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
          <div>
            <h2 className="font-display font-bold text-base tracking-wide">
              THÊM TÀI KHOẢN MỚI
            </h2>
            <p className="text-xs text-veloce-slate mt-0.5">
              Mỗi tài khoản chạy trong một phiên cô lập 100% — đăng nhập nhiều tài khoản cùng lúc an toàn tuyệt đối.
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg ${
              isDark ? "hover:bg-veloce-steel text-veloce-slate" : "hover:bg-slate-100 text-slate-500"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Platform Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {PLATFORM_PRESETS.map((preset) => {
              const active = selected.platform === preset.platform;
              return (
                <button
                  type="button"
                  key={preset.platform}
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                    active
                      ? "border-veloce-ocean bg-veloce-ocean/15 shadow-glow"
                      : isDark
                      ? "border-veloce-steel bg-veloce-abyss/60 hover:border-veloce-ocean/50"
                      : "border-veloce-lightBorder bg-veloce-lightCanvas hover:border-veloce-ocean/50"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    <PlatformIcon platform={preset.platform} size={28} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs truncate">{preset.label}</span>
                    </div>
                    <p className="text-[11px] text-veloce-slate mt-0.5 leading-snug">
                      {preset.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Account Label */}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Tên hiển thị trên thanh bên (ví dụ: Zalo Công việc, Fanpage Veloce...)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên gợi nhớ cho tài khoản..."
              required
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition-colors ${
                isDark
                  ? "bg-veloce-abyss border-veloce-steel focus:border-veloce-aero text-white"
                  : "bg-veloce-lightCanvas border-veloce-lightBorder focus:border-veloce-ocean text-veloce-deep"
              }`}
            />
          </div>

          {/* Theme Injection Toggle */}
          <label
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${
              isDark
                ? "bg-veloce-abyss/60 border-veloce-steel"
                : "bg-veloce-lightCanvas border-veloce-lightBorder"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Shield size={16} className="text-veloce-aero shrink-0" />
              <div>
                <div className="text-xs font-semibold">Đồng bộ thanh cuộn & màu Veloce</div>
                <div className="text-[11px] text-veloce-slate">
                  Tiêm CSS an toàn không can thiệp dữ liệu hay API tài khoản
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={themeInject}
              onChange={(e) => setThemeInject(e.target.checked)}
              className="w-4 h-4 accent-veloce-ocean cursor-pointer"
            />
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-medium ${
                isDark
                  ? "bg-veloce-steel/70 hover:bg-veloce-steel text-veloce-chrome"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider bg-veloce-ocean hover:bg-veloce-aero text-white shadow-glow flex items-center gap-1.5 transition-all disabled:opacity-60"
            >
              <Plus size={15} />
              {submitting ? "Đang tạo..." : "Thêm & Mở ngay"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
