import React, { useState } from "react";
import { Check, ClipboardCopy, X } from "lucide-react";
import { VELOC_STICKERS, VelocSticker } from "../types";

interface Props {
  theme: "dark" | "light";
  onCopySticker: (sticker: VelocSticker) => Promise<void>;
  onClose: () => void;
}

export const StickerDrawer: React.FC<Props> = ({ theme, onCopySticker, onClose }) => {
  const isDark = theme === "dark";
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleClick = async (sticker: VelocSticker) => {
    await onCopySticker(sticker);
    setCopiedId(sticker.id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === sticker.id ? null : curr));
    }, 1800);
  };

  return (
    <aside
      className={`w-[310px] h-full flex flex-col border-l shrink-0 ${
        isDark
          ? "bg-veloce-deep border-veloce-steel text-veloce-glacier"
          : "bg-white border-veloce-lightBorder text-veloce-deep"
      }`}
    >
      {/* Header */}
      <div
        className={`px-4 py-3 flex items-center justify-between border-b ${
          isDark ? "border-veloce-steel/80" : "border-veloce-lightBorder"
        }`}
      >
        <div>
          <h3 className="font-display font-bold text-sm tracking-wide flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-veloce-aero shadow-glow-aero" />
            VELOC STICKER PACK
          </h3>
          <p className="text-[11px] text-veloce-slate mt-0.5">
            Bấm sticker để copy → dán <span className="font-mono text-veloce-aero">Ctrl+V</span> vào chat
          </p>
        </div>
        <button
          onClick={onClose}
          className={`p-1.5 rounded-lg transition-colors ${
            isDark ? "hover:bg-veloce-steel text-veloce-slate" : "hover:bg-slate-100 text-slate-500"
          }`}
        >
          <X size={16} />
        </button>
      </div>

      {/* 3x3 Sticker Grid */}
      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-3 gap-2.5 content-start">
        {VELOC_STICKERS.map((sticker) => {
          const isCopied = copiedId === sticker.id;
          return (
            <button
              key={sticker.id}
              onClick={() => handleClick(sticker)}
              className={`group relative flex flex-col items-center p-2 rounded-xl border transition-all duration-150 ${
                isCopied
                  ? "border-veloce-aero bg-veloce-ocean/20 shadow-glow"
                  : isDark
                  ? "border-veloce-steel/70 bg-veloce-abyss/70 hover:border-veloce-ocean hover:bg-veloce-steel/60"
                  : "border-veloce-lightBorder bg-veloce-lightCanvas hover:border-veloce-ocean hover:bg-blue-50/60"
              }`}
            >
              <img
                src={sticker.previewUrl}
                alt={sticker.label}
                className="w-16 h-16 object-contain transition-transform duration-150 group-hover:scale-110"
                draggable={false}
              />
              <span className="mt-1.5 font-display text-[10px] font-semibold tracking-wide truncate max-w-full">
                {sticker.label}
              </span>

              {isCopied && (
                <div className="absolute inset-0 rounded-xl bg-veloce-ocean/85 flex flex-col items-center justify-center text-white">
                  <Check size={20} />
                  <span className="text-[10px] font-bold mt-0.5">ĐÃ COPY</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Tip */}
      <div
        className={`px-4 py-2.5 border-t text-[11px] flex items-center gap-2 ${
          isDark
            ? "border-veloce-steel/80 bg-veloce-abyss/60 text-veloce-slate"
            : "border-veloce-lightBorder bg-veloce-lightCanvas text-slate-500"
        }`}
      >
        <ClipboardCopy size={14} className="text-veloce-aero shrink-0" />
        <span>Hỗ trợ gửi nhanh trên Messenger, Instagram, Zalo & Telegram.</span>
      </div>
    </aside>
  );
};
