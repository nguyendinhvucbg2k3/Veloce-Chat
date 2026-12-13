use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum PlatformKind {
    Messenger,
    MetaBusiness,
    Instagram,
    Zalo,
    ZaloOa,
    Telegram,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum AccountCategory {
    Personal,
    Business,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AccountConfig {
    pub id: String,
    pub name: String,
    pub platform: PlatformKind,
    pub category: AccountCategory,
    pub url: String,
    pub theme_inject: bool,
    pub muted: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub theme: String, // "dark" | "light"
    pub global_mute: bool,
    pub minimize_to_tray: bool,
    pub has_pin: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub pin_hash: Option<String>,
    pub auto_lock_minutes: u32,
    pub active_account_id: Option<String>,
    pub accounts: Vec<AccountConfig>,
}

/// Safe public view of settings sent to the frontend (never leaks pin_hash)
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicAppSettings {
    pub theme: String,
    pub global_mute: bool,
    pub minimize_to_tray: bool,
    pub has_pin: bool,
    pub auto_lock_minutes: u32,
    pub active_account_id: Option<String>,
    pub accounts: Vec<AccountConfig>,
}

impl From<&AppSettings> for PublicAppSettings {
    fn from(s: &AppSettings) -> Self {
        Self {
            theme: s.theme.clone(),
            global_mute: s.global_mute,
            minimize_to_tray: s.minimize_to_tray,
            has_pin: s.pin_hash.is_some(),
            auto_lock_minutes: s.auto_lock_minutes,
            active_account_id: s.active_account_id.clone(),
            accounts: s.accounts.clone(),
        }
    }
}

impl Default for AppSettings {
    fn default() -> Self {
        let accounts = vec![
            AccountConfig {
                id: "messenger-personal-1".into(),
                name: "Messenger".into(),
                platform: PlatformKind::Messenger,
                category: AccountCategory::Personal,
                url: "https://www.messenger.com/".into(),
                theme_inject: true,
                muted: false,
            },
            AccountConfig {
                id: "meta-business-1".into(),
                name: "Fanpage & IG Biz".into(),
                platform: PlatformKind::MetaBusiness,
                category: AccountCategory::Business,
                url: "https://business.facebook.com/latest/inbox/all".into(),
                theme_inject: true,
                muted: false,
            },
            AccountConfig {
                id: "instagram-personal-1".into(),
                name: "Instagram".into(),
                platform: PlatformKind::Instagram,
                category: AccountCategory::Personal,
                url: "https://www.instagram.com/direct/inbox/".into(),
                theme_inject: true,
                muted: false,
            },
            AccountConfig {
                id: "zalo-personal-1".into(),
                name: "Zalo Cá nhân".into(),
                platform: PlatformKind::Zalo,
                category: AccountCategory::Personal,
                url: "https://chat.zalo.me/".into(),
                theme_inject: true,
                muted: false,
            },
            AccountConfig {
                id: "zalo-oa-1".into(),
                name: "Zalo OA".into(),
                platform: PlatformKind::ZaloOa,
                category: AccountCategory::Business,
                url: "https://oa.zalo.me/chat".into(),
                theme_inject: true,
                muted: false,
            },
            AccountConfig {
                id: "telegram-personal-1".into(),
                name: "Telegram".into(),
                platform: PlatformKind::Telegram,
                category: AccountCategory::Personal,
                url: "https://web.telegram.org/a/".into(),
                theme_inject: true,
                muted: false,
            },
        ];

        Self {
            theme: "dark".into(),
            global_mute: false,
            minimize_to_tray: true,
            has_pin: false,
            pin_hash: None,
            auto_lock_minutes: 0,
            active_account_id: Some("messenger-personal-1".into()),
            accounts,
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UnreadPayload {
    pub account_id: String,
    pub unread: u32,
}
