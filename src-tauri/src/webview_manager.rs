use crate::models::{AccountConfig, AppSettings, PublicAppSettings, UnreadPayload};
use crate::theme_inject::build_injection_script;
use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::fs;
use std::sync::Mutex;
use tauri::{
    webview::NewWindowResponse, AppHandle, Emitter, LogicalPosition, LogicalSize, Manager,
    WebviewBuilder, WebviewUrl,
};
use tauri_plugin_notification::NotificationExt;
use url::Url;

pub const SIDEBAR_WIDTH: f64 = 76.0;
pub const TITLEBAR_HEIGHT: f64 = 44.0;
pub const DRAWER_WIDTH: f64 = 310.0;

const DESKTOP_USER_AGENT: &str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PopupRequest {
    pub account_id: String,
    pub account_name: String,
    pub url: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UiState {
    pub sticker_drawer_open: bool,
    pub overlay_mode: String, // "none" | "add" | "settings" | "lock" | "popup"
    pub toast: Option<String>,
    pub pending_popup: Option<PopupRequest>,
}

impl Default for UiState {
    fn default() -> Self {
        Self {
            sticker_drawer_open: false,
            overlay_mode: "none".into(),
            toast: None,
            pending_popup: None,
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncSnapshot {
    pub settings: PublicAppSettings,
    pub ui: UiState,
    pub unread: HashMap<String, u32>,
}

pub struct AppState {
    pub settings: Mutex<AppSettings>,
    pub ui: Mutex<UiState>,
    pub unread_counts: Mutex<HashMap<String, u32>>,
    pub created_webviews: Mutex<Vec<String>>,
    pub creating_webviews: Mutex<HashSet<String>>,
}

impl AppState {
    pub fn new(settings: AppSettings) -> Self {
        let mut ui = UiState::default();
        if settings.pin_hash.is_some() {
            ui.overlay_mode = "lock".into();
        }
        Self {
            settings: Mutex::new(settings),
            ui: Mutex::new(ui),
            unread_counts: Mutex::new(HashMap::new()),
            created_webviews: Mutex::new(Vec::new()),
            creating_webviews: Mutex::new(HashSet::new()),
        }
    }

    pub fn snapshot(&self) -> SyncSnapshot {
        let s = self.settings.lock().unwrap();
        let ui = self.ui.lock().unwrap().clone();
        let unread = self.unread_counts.lock().unwrap().clone();
        SyncSnapshot {
            settings: PublicAppSettings::from(&*s),
            ui,
            unread,
        }
    }
}

pub fn broadcast_sync(app: &AppHandle) {
    let state = app.state::<AppState>();
    let snap = state.snapshot();
    let _ = app.emit("veloce-sync", snap);
}

pub fn webview_label(account_id: &str) -> String {
    format!("chat-{account_id}")
}

/// Parses leading `(N)` unread count from standard Messenger/Zalo/Telegram/Instagram page titles.
pub fn parse_unread_from_title(title: &str) -> u32 {
    let trimmed = title.trim();
    if let Some(rest) = trimmed.strip_prefix('(') {
        if let Some(end_idx) = rest.find(')') {
            let num_str = &rest[..end_idx];
            let digits: String = num_str.chars().take_while(|c| c.is_ascii_digit()).collect();
            if let Ok(n) = digits.parse::<u32>() {
                return n;
            }
        }
    }
    0
}

fn get_logical_window_size(app: &AppHandle) -> Result<(f64, f64), String> {
    let main_window = app
        .get_window("main")
        .ok_or_else(|| "Không tìm thấy cửa sổ chính".to_string())?;
    let scale = main_window.scale_factor().unwrap_or(1.0);
    let phys = main_window.inner_size().map_err(|e| e.to_string())?;
    Ok(((phys.width as f64) / scale, (phys.height as f64) / scale))
}

/// Computes non-overlapping layout for all shell & chat WebViews.
/// Zero pixel overlap between any two visible WebViews guarantees crisp WebView2 rendering on Windows.
pub fn sync_all_layout(app: &AppHandle) {
    let Ok((w, h)) = get_logical_window_size(app) else {
        return;
    };
    let state = app.state::<AppState>();
    let ui = state.ui.lock().unwrap().clone();
    let active_id = state.settings.lock().unwrap().active_account_id.clone();

    let body_h = (h - TITLEBAR_HEIGHT).max(100.0);
    let is_locked = ui.overlay_mode == "lock";
    let has_overlay = ui.overlay_mode != "none";
    let drawer_w = if ui.sticker_drawer_open && !has_overlay {
        DRAWER_WIDTH
    } else {
        0.0
    };

    // 1. Top TitleBar: (0, 0) -> (W, 44)
    if let Some(bar) = app.get_webview("bar") {
        let _ = bar.set_position(LogicalPosition::new(0.0, 0.0));
        let _ = bar.set_size(LogicalSize::new(w.max(200.0), TITLEBAR_HEIGHT));
        let _ = bar.show();
    }

    // 2. Left AccountRail: (0, 44) -> (76, H - 44), hidden only during Lock Screen
    if let Some(rail) = app.get_webview("rail") {
        if is_locked {
            let _ = rail.hide();
        } else {
            let _ = rail.set_position(LogicalPosition::new(0.0, TITLEBAR_HEIGHT));
            let _ = rail.set_size(LogicalSize::new(SIDEBAR_WIDTH, body_h));
            let _ = rail.show();
        }
    }

    // 3. Right Sticker Drawer: (W - 310, 44) -> (310, H - 44)
    if let Some(drawer) = app.get_webview("drawer") {
        if drawer_w > 0.0 {
            let _ = drawer.set_position(LogicalPosition::new((w - drawer_w).max(SIDEBAR_WIDTH), TITLEBAR_HEIGHT));
            let _ = drawer.set_size(LogicalSize::new(drawer_w, body_h));
            let _ = drawer.show();
        } else {
            let _ = drawer.hide();
        }
    }

    // 4. Overlay (Lock Screen / Add Account / Settings) vs Active Chat WebView
    if has_overlay {
        // Hide ALL chat webviews cleanly
        let created = state.created_webviews.lock().unwrap().clone();
        for lbl in created {
            if let Some(wv) = app.get_webview(&lbl) {
                let _ = wv.hide();
            }
        }

        if let Some(overlay) = app.get_webview("overlay") {
            let ox = if is_locked { 0.0 } else { SIDEBAR_WIDTH };
            let ow = (w - ox).max(200.0);
            let _ = overlay.set_position(LogicalPosition::new(ox, TITLEBAR_HEIGHT));
            let _ = overlay.set_size(LogicalSize::new(ow, body_h));
            let _ = overlay.show();
            let _ = overlay.set_focus();
        }
    } else {
        if let Some(overlay) = app.get_webview("overlay") {
            let _ = overlay.hide();
        }

        let chat_w = (w - SIDEBAR_WIDTH - drawer_w).max(200.0);
        let created = state.created_webviews.lock().unwrap().clone();
        let active_label = active_id.as_deref().map(webview_label);

        for lbl in created {
            if let Some(wv) = app.get_webview(&lbl) {
                if active_label.as_deref() == Some(lbl.as_str()) {
                    let _ = wv.set_position(LogicalPosition::new(SIDEBAR_WIDTH, TITLEBAR_HEIGHT));
                    let _ = wv.set_size(LogicalSize::new(chat_w, body_h));
                    let _ = wv.show();
                } else {
                    let _ = wv.hide();
                }
            }
        }
    }
}

pub fn ensure_and_show_account(app: &AppHandle, account: &AccountConfig) -> Result<(), String> {
    let state = app.state::<AppState>();
    let theme = state.settings.lock().unwrap().theme.clone();
    let label = webview_label(&account.id);

    if app.get_webview(&label).is_some() {
        sync_all_layout(app);
        if let Some(wv) = app.get_webview(&label) {
            let _ = wv.set_focus();
        }
        return Ok(());
    }

    // Prevent duplicate concurrent WebView creation if user clicks rapidly
    {
        let mut creating = state.creating_webviews.lock().unwrap();
        if !creating.insert(label.clone()) {
            return Ok(());
        }
    }

    let result = create_account_webview(app, account, &label, &theme);

    {
        let mut creating = state.creating_webviews.lock().unwrap();
        creating.remove(&label);
    }

    result
}

fn create_account_webview(
    app: &AppHandle,
    account: &AccountConfig,
    label: &str,
    theme: &str,
) -> Result<(), String> {
    let state = app.state::<AppState>();
    let main_window = app
        .get_window("main")
        .ok_or_else(|| "Không tìm thấy cửa sổ chính".to_string())?;
    let (w, h) = get_logical_window_size(app)?;
    let ui = state.ui.lock().unwrap().clone();
    let drawer_w = if ui.sticker_drawer_open && ui.overlay_mode == "none" {
        DRAWER_WIDTH
    } else {
        0.0
    };
    let pos = LogicalPosition::new(SIDEBAR_WIDTH, TITLEBAR_HEIGHT);
    let size = LogicalSize::new(
        (w - SIDEBAR_WIDTH - drawer_w).max(200.0),
        (h - TITLEBAR_HEIGHT).max(200.0),
    );

    let parsed_url = Url::parse(&account.url)
        .map_err(|e| format!("URL tài khoản không hợp lệ ({}): {e}", account.url))?;

    let profile_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Không lấy được app_data_dir: {e}"))?
        .join("profiles")
        .join(&account.id);
    fs::create_dir_all(&profile_dir)
        .map_err(|e| format!("Không tạo được thư mục profile cô lập: {e}"))?;

    let init_script = build_injection_script(theme, &account.platform, account.theme_inject);
    let app_handle_for_title = app.clone();
    let account_id_for_title = account.id.clone();
    let account_name_for_title = account.name.clone();

    let app_handle_for_popup = app.clone();
    let account_id_for_popup = account.id.clone();
    let account_name_for_popup = account.name.clone();

    let builder = WebviewBuilder::new(label, WebviewUrl::External(parsed_url))
        .data_directory(profile_dir)
        .user_agent(DESKTOP_USER_AGENT)
        .initialization_script(&init_script)
        .on_new_window(move |popup_url, _features| {
            let url_str = popup_url.to_string();
            let app_clone = app_handle_for_popup.clone();
            let acc_id = account_id_for_popup.clone();
            let acc_name = account_name_for_popup.clone();

            tauri::async_runtime::spawn(async move {
                {
                    let state = app_clone.state::<AppState>();
                    let mut ui = state.ui.lock().unwrap();
                    if ui.overlay_mode != "lock" {
                        ui.pending_popup = Some(PopupRequest {
                            account_id: acc_id,
                            account_name: acc_name,
                            url: url_str,
                        });
                        ui.overlay_mode = "popup".into();
                    }
                }
                sync_all_layout(&app_clone);
                broadcast_sync(&app_clone);
            });

            NewWindowResponse::Deny
        })
        .on_document_title_changed(move |_webview, title| {
            let new_count = parse_unread_from_title(&title);
            let app_clone = app_handle_for_title.clone();
            let acc_id = account_id_for_title.clone();
            let acc_name = account_name_for_title.clone();

            tauri::async_runtime::spawn(async move {
                let state = app_clone.state::<AppState>();
                let prev_count = {
                    let mut map = state.unread_counts.lock().unwrap();
                    let prev = *map.get(&acc_id).unwrap_or(&0);
                    map.insert(acc_id.clone(), new_count);
                    prev
                };

                if new_count != prev_count {
                    let _ = app_clone.emit(
                        "account-unread",
                        UnreadPayload {
                            account_id: acc_id.clone(),
                            unread: new_count,
                        },
                    );
                    broadcast_sync(&app_clone);

                    if new_count > prev_count {
                        let (global_mute, acct_muted) = {
                            let s = state.settings.lock().unwrap();
                            let a_muted = s
                                .accounts
                                .iter()
                                .find(|a| a.id == acc_id)
                                .map(|a| a.muted)
                                .unwrap_or(false);
                            (s.global_mute, a_muted)
                        };

                        if !global_mute && !acct_muted {
                            let _ = app_clone
                                .notification()
                                .builder()
                                .title(format!("Veloce Chat • {}", acc_name))
                                .body(format!("Bạn có {} tin nhắn chưa đọc", new_count))
                                .show();
                        }
                    }
                }
            });
        });

    let _child_wv = main_window
        .add_child(builder, pos, size)
        .map_err(|e| format!("Không thể khởi tạo WebView cho {}: {e}", account.name))?;

    state.created_webviews.lock().unwrap().push(label.to_string());
    sync_all_layout(app);
    Ok(())
}

pub fn apply_theme_to_all_webviews(app: &AppHandle) {
    let state = app.state::<AppState>();
    let (theme, accounts) = {
        let s = state.settings.lock().unwrap();
        (s.theme.clone(), s.accounts.clone())
    };

    for acc in accounts {
        let lbl = webview_label(&acc.id);
        if let Some(wv) = app.get_webview(&lbl) {
            let js = build_injection_script(&theme, &acc.platform, acc.theme_inject);
            let _ = wv.eval(&js);
        }
    }
}

pub fn remove_account_webview(app: &AppHandle, account_id: &str, clear_data: bool) {
    let state = app.state::<AppState>();
    let lbl = webview_label(account_id);

    if let Some(wv) = app.get_webview(&lbl) {
        let _ = wv.hide();
        let _ = wv.close();
    }

    state.created_webviews.lock().unwrap().retain(|l| l != &lbl);
    state.unread_counts.lock().unwrap().remove(account_id);

    if clear_data {
        if let Ok(app_dir) = app.path().app_data_dir() {
            let profile_dir = app_dir.join("profiles").join(account_id);
            if profile_dir.exists() {
                let _ = fs::remove_dir_all(profile_dir);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_unread_counts_across_all_platforms() {
        assert_eq!(parse_unread_from_title("(3) Messenger"), 3);
        assert_eq!(parse_unread_from_title("(12) Zalo"), 12);
        assert_eq!(parse_unread_from_title("(1) Chats • Instagram"), 1);
        assert_eq!(parse_unread_from_title("(99+) Telegram"), 99);
        assert_eq!(parse_unread_from_title("Messenger"), 0);
        assert_eq!(parse_unread_from_title(""), 0);
    }
}
