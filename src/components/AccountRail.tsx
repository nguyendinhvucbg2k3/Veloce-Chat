import React from "react";
import { Plus, Settings } from "lucide-react";
import { AccountConfig } from "../types";
import { PlatformIcon } from "./PlatformIcon";

interface Props {
  theme: "dark" | "light";
  accounts: AccountConfig[];
  activeAccountId: string | null;
  unreadMap: Record<string, number>;
  onSelectAccount: (id: string) => void;
  onOpenAddModal: () => void;
  onOpenSettings: () => void;
}

export const AccountRail: React.FC<Props> = ({
  theme,
  accounts,
  activeAccountId,
  unreadMap,
  onSelectAccount,
  onOpenAddModal,
  onOpenSettings,
}) => {
  const isDark = theme === "dark";

  return (
    <aside
      className={`w-[76px] h-full flex flex-col items-center py-3 border-r shrink-0 ${
        isDark
          ? "bg-veloce-deep border-veloce-steel/80"
          : "bg-white border-veloce-lightBorder"
      }`}
    >
      {/* Account List */}
      <div className="flex-1 w-full flex flex-col items-center gap-2.5 overflow-y-auto px-2 pb-2">
        {accounts.map((acc, idx) => {
          const isActive = acc.id === activeAccountId;
          const unread = unreadMap[acc.id] || 0;
          const shortcut = idx < 9 ? `Ctrl+${idx + 1}` : undefined;

          return (
            <div key={acc.id} className="relative w-full flex justify-center group">
              {/* Active Left Pill Indicator (Messenger / Discord style in Aero Blue) */}
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3.5px] rounded-r-full transition-all duration-200 ${
                  isActive
                    ? "h-8 bg-veloce-aero shadow-glow-aero"
                    : "h-0 group-hover:h-4 bg-veloce-ocean/60"
                }`}
              />

              <button
                onClick={() => onSelectAccount(acc.id)}
                title={`${acc.name}${shortcut ? ` (${shortcut})` : ""}`}
                className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? isDark
                      ? "bg-veloce-steel ring-2 ring-veloce-ocean shadow-glow scale-[1.03]"
                      : "bg-blue-50 ring-2 ring-veloce-ocean shadow-sm scale-[1.03]"
                    : isDark
                    ? "bg-veloce-abyss/70 hover:bg-veloce-steel/80 hover:rounded-xl"
                    : "bg-veloce-lightCanvas hover:bg-blue-50/70 hover:rounded-xl"
                }`}
              >
                <PlatformIcon platform={acc.platform} size={26} />

                {/* Business / OA Mini Tag */}
                {acc.category === "business" && (
                  <span className="absolute -bottom-1 -left-1 px-1 py-[1px] rounded text-[8px] font-display font-bold tracking-wider uppercase bg-veloce-ocean text-white border border-veloce-abyss shadow">
                    {acc.platform === "zalo_oa" ? "OA" : "BIZ"}
                  </span>
                )}

                {/* Unread Counter Badge */}
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-red-500 text-white text-[10px] font-mono font-bold flex items-center justify-center shadow ring-2 ring-veloce-deep">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </button>
            </div>
          );
        })}

        {/* Add Account Button */}
        <button
          onClick={onOpenAddModal}
          title="Thêm tài khoản mới (Cá nhân / Fanpage / Zalo OA / Telegram)"
          className={`mt-1 w-12 h-12 rounded-2xl flex items-center justify-center border border-dashed transition-all duration-200 ${
            isDark
              ? "border-veloce-ocean/60 text-veloce-aero hover:bg-veloce-ocean hover:text-white hover:border-solid hover:shadow-glow"
              : "border-veloce-ocean/60 text-veloce-ocean hover:bg-veloce-ocean hover:text-white hover:border-solid"
          }`}
        >
          <Plus size={22} />
        </button>
      </div>

      {/* Bottom Settings Button */}
      <div
        className={`pt-2.5 w-full flex flex-col items-center border-t ${
          isDark ? "border-veloce-steel/80" : "border-veloce-lightBorder"
        }`}
      >
        <button
          onClick={onOpenSettings}
          title="Cài đặt Veloce Chat"
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
            isDark
              ? "text-veloce-slate hover:text-veloce-glacier hover:bg-veloce-steel"
              : "text-slate-500 hover:text-veloce-deep hover:bg-veloce-lightCanvas"
          }`}
        >
          <Settings size={20} />
        </button>
      </div>
    </aside>
  );
};
