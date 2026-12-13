export type PlatformKind =
  | "messenger"
  | "meta_business"
  | "instagram"
  | "zalo"
  | "zalo_oa"
  | "telegram";

export type AccountCategory = "personal" | "business";

export interface AccountConfig {
  id: string;
  name: string;
  platform: PlatformKind;
  category: AccountCategory;
  url: string;
  themeInject: boolean;
  muted: boolean;
}

export interface AppSettings {
  theme: "dark" | "light";
  globalMute: boolean;
  minimizeToTray: boolean;
  hasPin: boolean;
  autoLockMinutes: number;
  activeAccountId: string | null;
  accounts: AccountConfig[];
}

export interface PlatformPreset {
  platform: PlatformKind;
  category: AccountCategory;
  label: string;
  subtitle: string;
  defaultName: string;
  url: string;
  accentColor: string;
  shortTag: string;
}

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    platform: "messenger",
    category: "personal",
    label: "Messenger (Cá nhân)",
    subtitle: "Chat, gọi thoại & video Facebook cá nhân",
    defaultName: "Messenger",
    url: "https://www.messenger.com/",
    accentColor: "#0084FF",
    shortTag: "MSG",
  },
  {
    platform: "meta_business",
    category: "business",
    label: "Fanpage & IG Business",
    subtitle: "Hộp thư Meta Business Suite gộp Fanpage + IG",
    defaultName: "Fanpage & IG Biz",
    url: "https://business.facebook.com/latest/inbox/all",
    accentColor: "#0077E6",
    shortTag: "BIZ",
  },
  {
    platform: "instagram",
    category: "personal",
    label: "Instagram Direct",
    subtitle: "Nhắn tin & gọi video tài khoản Instagram",
    defaultName: "Instagram",
    url: "https://www.instagram.com/direct/inbox/",
    accentColor: "#E1306C",
    shortTag: "IG",
  },
  {
    platform: "zalo",
    category: "personal",
    label: "Zalo (Cá nhân)",
    subtitle: "Đăng nhập QR, gửi file lớn & gọi Zalo Web",
    defaultName: "Zalo Cá nhân",
    url: "https://chat.zalo.me/",
    accentColor: "#0068FF",
    shortTag: "ZALO",
  },
  {
    platform: "zalo_oa",
    category: "business",
    label: "Zalo OA (Official Account)",
    subtitle: "Quản lý & trả lời tin nhắn khách hàng Zalo OA",
    defaultName: "Zalo OA",
    url: "https://oa.zalo.me/chat",
    accentColor: "#0052CC",
    shortTag: "OA",
  },
  {
    platform: "telegram",
    category: "personal",
    label: "Telegram",
    subtitle: "Tài khoản Telegram tốc độ cao (Web A)",
    defaultName: "Telegram",
    url: "https://web.telegram.org/a/",
    accentColor: "#26A5E4",
    shortTag: "TG",
  },
];

export interface VelocSticker {
  id: string;
  label: string;
  filename: string;
  previewUrl: string;
}

export const VELOC_STICKERS: VelocSticker[] = [
  { id: "01", label: "GGWP", filename: "Sticker_01_GGWP.png", previewUrl: "/brand/stickers/Sticker_01_GGWP.png" },
  { id: "02", label: "DEADLINE", filename: "Sticker_02_DEADLINE.png", previewUrl: "/brand/stickers/Sticker_02_DEADLINE.png" },
  { id: "03", label: "OK!", filename: "Sticker_03_OK.png", previewUrl: "/brand/stickers/Sticker_03_OK.png" },
  { id: "04", label: "TOP 1", filename: "Sticker_04_TOP1.png", previewUrl: "/brand/stickers/Sticker_04_TOP1.png" },
  { id: "05", label: "404 WiFi", filename: "Sticker_05_404_NoWiFi.png", previewUrl: "/brand/stickers/Sticker_05_404_NoWiFi.png" },
  { id: "06", label: "REALTIME", filename: "Sticker_06_REALTIME.png", previewUrl: "/brand/stickers/Sticker_06_REALTIME.png" },
  { id: "07", label: "CTRL+S", filename: "Sticker_07_CTRL_S.png", previewUrl: "/brand/stickers/Sticker_07_CTRL_S.png" },
  { id: "08", label: "Low Battery", filename: "Sticker_08_LowBattery_Zzz.png", previewUrl: "/brand/stickers/Sticker_08_LowBattery_Zzz.png" },
  { id: "09", label: "HI!", filename: "Sticker_09_HI.png", previewUrl: "/brand/stickers/Sticker_09_HI.png" },
];
