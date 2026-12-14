mod badge_icon;
mod models;
mod stickers;
mod storage;
mod theme_inject;
mod webview_manager;

use models::{AccountCategory, AccountConfig, PlatformKind};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    window::{Color, WindowBuilder},
    AppHandle, LogicalPosition, LogicalSize, Manager, WebviewBuilder, WebviewUrl,
    WebviewWindowBuilder, WindowEvent,
};
use url::Url;
use webview_manager::{
    apply_theme_to_all_webviews, broadcast_sync, ensure_and_show_account,
    refresh_total_unread_badge, remove_account_webview, sync_all_layout, webview_label, AppState,
    PopupRequest, SyncSnapshot, DRAWER_WIDTH, SIDEBAR_WIDTH, TITLEBAR_HEIGHT,
};

#[tauri::command]
async fn get_snapshot(app: AppHandle) -> SyncSnapshot {
    let state = app.state::<AppState>();
    state.snapshot()
}

#[tauri::command]
async fn switch_account(app: AppHandle, account_id: String) -> Result<(), String> {
    let account = {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        let found = s
            .accounts
            .iter()
            .find(|a| a.id == account_id)
            .cloned()
            .ok_or_else(|| "Không tìm thấy tài khoản".to_string())?;
        s.active_account_id = Some(account_id.clone());
        let _ = storage::save_settings(&app, &s);

        let mut ui = state.ui.lock().unwrap();
        if ui.overlay_mode != "lock" {
            ui.overlay_mode = "none".into();
        }
        found
    };

    // Broadcast active highlight immediately so UI feels instant
    broadcast_sync(&app);
    ensure_and_show_account(&app, &account)?;
    Ok(())
}

#[tauri::command]
async fn set_ui_state(
    app: AppHandle,
    sticker_drawer_open: Option<bool>,
    overlay_mode: Option<String>,
    toast: Option<Option<String>>,
) {
    {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        if let Some(open) = sticker_drawer_open {
            ui.sticker_drawer_open = open;
        }
        if let Some(mode) = overlay_mode {
            ui.overlay_mode = mode;
        }
        if let Some(t) = toast {
            ui.toast = t;
        }
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
}

#[tauri::command]
async fn add_account(
    app: AppHandle,
    name: String,
    platform: PlatformKind,
    category: AccountCategory,
    url: String,
    theme_inject: bool,
) -> Result<(), String> {
    let ts = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let id = format!("acc-{ts}");

    let new_account = AccountConfig {
        id: id.clone(),
        name: name.trim().to_string(),
        platform,
        category,
        url: url.trim().to_string(),
        theme_inject,
        muted: false,
    };

    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        s.accounts.push(new_account.clone());
        s.active_account_id = Some(id);
        storage::save_settings(&app, &s)?;
        let mut ui = state.ui.lock().unwrap();
        ui.overlay_mode = "none".into();
        ui.toast = Some(format!("Đã thêm \"{}\" (phiên cô lập riêng)", new_account.name));
    }

    broadcast_sync(&app);
    ensure_and_show_account(&app, &new_account)?;
    Ok(())
}

#[tauri::command]
async fn update_account(
    app: AppHandle,
    account_id: String,
    name: String,
    theme_inject: bool,
    muted: bool,
) -> Result<(), String> {
    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        if let Some(acc) = s.accounts.iter_mut().find(|a| a.id == account_id) {
            acc.name = name.trim().to_string();
            acc.theme_inject = theme_inject;
            acc.muted = muted;
        } else {
            return Err("Không tìm thấy tài khoản".into());
        }
        storage::save_settings(&app, &s)?;
    }

    apply_theme_to_all_webviews(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn delete_account(app: AppHandle, account_id: String, clear_session: bool) -> Result<(), String> {
    remove_account_webview(&app, &account_id, clear_session);

    let next_account = {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        s.accounts.retain(|a| a.id != account_id);
        if s.active_account_id.as_deref() == Some(&account_id) {
            s.active_account_id = s.accounts.first().map(|a| a.id.clone());
        }
        storage::save_settings(&app, &s)?;
        s.active_account_id
            .as_ref()
            .and_then(|nid| s.accounts.iter().find(|a| &a.id == nid))
            .cloned()
    };

    if let Some(acc) = next_account {
        let _ = ensure_and_show_account(&app, &acc);
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn reload_account(app: AppHandle, account_id: String) -> Result<(), String> {
    let lbl = webview_label(&account_id);
    if let Some(wv) = app.get_webview(&lbl) {
        wv.eval("window.location.reload()")
            .map_err(|e| format!("Không tải lại được trang: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
async fn set_theme(app: AppHandle, theme: String) -> Result<(), String> {
    let normalized = if theme == "light" { "light" } else { "dark" }.to_string();
    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        s.theme = normalized;
        storage::save_settings(&app, &s)?;
    }

    apply_theme_to_all_webviews(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn update_preferences(
    app: AppHandle,
    global_mute: bool,
    minimize_to_tray: bool,
    auto_lock_minutes: u32,
) -> Result<(), String> {
    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        s.global_mute = global_mute;
        s.minimize_to_tray = minimize_to_tray;
        s.auto_lock_minutes = auto_lock_minutes;
        storage::save_settings(&app, &s)?;
    }
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn set_pin(app: AppHandle, new_pin: String) -> Result<(), String> {
    let trimmed = new_pin.trim();
    if trimmed.len() < 4 {
        return Err("Mã PIN / mật khẩu phải từ 4 ký tự trở lên".into());
    }
    let hashed = storage::hash_pin(trimmed);
    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        s.pin_hash = Some(hashed);
        s.has_pin = true;
        storage::save_settings(&app, &s)?;
    }
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn remove_pin(app: AppHandle, current_pin: String) -> Result<(), String> {
    {
        let state = app.state::<AppState>();
        let mut s = state.settings.lock().unwrap();
        if let Some(ref stored) = s.pin_hash {
            if !storage::verify_pin(&current_pin, stored) {
                return Err("Mã PIN hiện tại không đúng".into());
            }
        }
        s.pin_hash = None;
        s.has_pin = false;
        storage::save_settings(&app, &s)?;
    }
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn verify_pin(app: AppHandle, pin: String) -> bool {
    let state = app.state::<AppState>();
    let ok = {
        let s = state.settings.lock().unwrap();
        match &s.pin_hash {
            Some(stored) => storage::verify_pin(&pin, stored),
            None => true,
        }
    };
    if ok {
        {
            let mut ui = state.ui.lock().unwrap();
            ui.overlay_mode = "none".into();
        }
        let active = {
            let s = state.settings.lock().unwrap();
            s.active_account_id
                .as_ref()
                .and_then(|id| s.accounts.iter().find(|a| &a.id == id))
                .cloned()
        };
        if let Some(acc) = active {
            let _ = ensure_and_show_account(&app, &acc);
        }
        sync_all_layout(&app);
        broadcast_sync(&app);
    }
    ok
}

#[tauri::command]
async fn copy_sticker(app: AppHandle, filename: String) -> Result<(), String> {
    stickers::copy_sticker_to_clipboard(&app, &filename)
}

#[tauri::command]
async fn open_in_default_browser(app: AppHandle, url: String) -> Result<(), String> {
    let trimmed = url.trim();
    if !(trimmed.starts_with("https://") || trimmed.starts_with("http://")) {
        return Err("Chỉ hỗ trợ mở đường dẫn HTTP/HTTPS hợp lệ".into());
    }

    #[cfg(windows)]
    {
        std::process::Command::new("rundll32.exe")
            .args(["url.dll,FileProtocolHandler", trimmed])
            .spawn()
            .map_err(|e| format!("Không mở được trình duyệt mặc định: {e}"))?;
    }

    {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        ui.pending_popup = None;
        if ui.overlay_mode == "popup" {
            ui.overlay_mode = "none".into();
        }
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn open_in_app_popup(
    app: AppHandle,
    account_id: String,
    url: String,
) -> Result<(), String> {
    let parsed_url =
        Url::parse(url.trim()).map_err(|e| format!("URL đăng nhập không hợp lệ: {e}"))?;

    let profile_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Không lấy được app_data_dir: {e}"))?
        .join("profiles")
        .join(&account_id);
    std::fs::create_dir_all(&profile_dir)
        .map_err(|e| format!("Không tạo được thư mục profile: {e}"))?;

    let ts = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let win_label = format!("login-popup-{ts}");

    WebviewWindowBuilder::new(&app, win_label, WebviewUrl::External(parsed_url))
        .title("Đăng nhập tài khoản — Veloce Chat")
        .inner_size(520.0, 700.0)
        .center()
        .data_directory(profile_dir)
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0")
        .build()
        .map_err(|e| format!("Không mở được cửa sổ đăng nhập: {e}"))?;

    {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        ui.pending_popup = None;
        if ui.overlay_mode == "popup" {
            ui.overlay_mode = "none".into();
        }
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn request_account_browser_popup(app: AppHandle, account_id: String) -> Result<(), String> {
    let acc = {
        let state = app.state::<AppState>();
        let s = state.settings.lock().unwrap();
        s.accounts
            .iter()
            .find(|a| a.id == account_id)
            .cloned()
            .ok_or_else(|| "Không tìm thấy tài khoản".to_string())?
    };

    {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        ui.pending_popup = Some(PopupRequest {
            account_id: acc.id,
            account_name: acc.name,
            url: acc.url,
            is_external: false,
        });
        ui.overlay_mode = "popup".into();
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
    Ok(())
}

#[tauri::command]
async fn dismiss_popup(app: AppHandle) {
    {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        ui.pending_popup = None;
        if ui.overlay_mode == "popup" {
            ui.overlay_mode = "none".into();
        }
    }
    sync_all_layout(&app);
    broadcast_sync(&app);
}

#[tauri::command]
async fn open_downloads_folder(app: AppHandle) -> Result<(), String> {
    let last_path = {
        let state = app.state::<AppState>();
        let mut ui = state.ui.lock().unwrap();
        let p = ui.last_download.as_ref().map(|d| d.path.clone());
        ui.last_download = None;
        p
    };
    broadcast_sync(&app);

    #[cfg(windows)]
    {
        if let Some(ref file_path) = last_path {
            if std::path::Path::new(file_path).exists() {
                std::process::Command::new("explorer.exe")
                    .arg(format!("/select,{file_path}"))
                    .spawn()
                    .map_err(|e| format!("Không mở được thư mục tải xuống: {e}"))?;
                return Ok(());
            }
        }
        let dl_dir = app
            .path()
            .download_dir()
            .map_err(|e| format!("Không tìm thấy thư mục Downloads: {e}"))?;
        std::process::Command::new("explorer.exe")
            .arg(dl_dir)
            .spawn()
            .map_err(|e| format!("Không mở được thư mục Downloads: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
async fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let settings = storage::load_settings(app.handle());
            let initial_active = if settings.pin_hash.is_none() {
                settings
                    .active_account_id
                    .as_ref()
                    .and_then(|id| settings.accounts.iter().find(|a| &a.id == id))
                    .cloned()
            } else {
                None
            };
            app.manage(AppState::new(settings));

            // 1. Create bare native window "main" sized and positioned cleanly inside 100%–150% DPI screens
            let win_w = 980.0;
            let win_h = 600.0;
            let pos_x = 60.0;
            let pos_y = 48.0;

            let main_win = WindowBuilder::new(app, "main")
                .title("Veloce Chat")
                .inner_size(win_w, win_h)
                .min_inner_size(800.0, 520.0)
                .position(pos_x, pos_y)
                .decorations(false)
                .resizable(true)
                .background_color(Color(6, 13, 26, 255))
                .build()?;

            let body_h = (win_h - TITLEBAR_HEIGHT).max(200.0);

            // 2. Add non-overlapping shell WebViews: "bar" (top), "rail" (left), "drawer" (right, hidden), "overlay" (center, hidden)
            let _bar = main_win.add_child(
                WebviewBuilder::new("bar", WebviewUrl::App("index.html?view=bar".into())),
                LogicalPosition::new(0.0, 0.0),
                LogicalSize::new(win_w, TITLEBAR_HEIGHT),
            )?;

            let _rail = main_win.add_child(
                WebviewBuilder::new("rail", WebviewUrl::App("index.html?view=rail".into())),
                LogicalPosition::new(0.0, TITLEBAR_HEIGHT),
                LogicalSize::new(SIDEBAR_WIDTH, body_h),
            )?;

            let drawer = main_win.add_child(
                WebviewBuilder::new("drawer", WebviewUrl::App("index.html?view=drawer".into())),
                LogicalPosition::new(win_w - DRAWER_WIDTH, TITLEBAR_HEIGHT),
                LogicalSize::new(DRAWER_WIDTH, body_h),
            )?;
            let _ = drawer.hide();

            let overlay = main_win.add_child(
                WebviewBuilder::new("overlay", WebviewUrl::App("index.html?view=overlay".into())),
                LogicalPosition::new(SIDEBAR_WIDTH, TITLEBAR_HEIGHT),
                LogicalSize::new(win_w - SIDEBAR_WIDTH, body_h),
            )?;
            let _ = overlay.hide();

            // 3. Open the initial active chat WebView immediately (or Lock Screen if PIN is set)
            if let Some(acc) = initial_active {
                let _ = ensure_and_show_account(app.handle(), &acc);
            }
            sync_all_layout(app.handle());

            // 4. Setup Windows System Tray
            let show_i = MenuItem::with_id(app, "show", "Mở Veloce Chat", true, None::<&str>)?;
            let lock_i = MenuItem::with_id(app, "lock", "Khóa ứng dụng (Ctrl+L)", true, None::<&str>)?;
            let mute_i = MenuItem::with_id(app, "mute", "Bật / Tắt thông báo", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Thoát hoàn toàn", true, None::<&str>)?;
            let tray_menu = Menu::with_items(app, &[&show_i, &lock_i, &mute_i, &quit_i])?;

            let mut tray_builder = TrayIconBuilder::with_id("veloce-tray")
                .menu(&tray_menu)
                .tooltip("Veloce Chat — Unified Messaging Hub")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(w) = app.get_window("main") {
                            let _ = w.show();
                            let _ = w.unminimize();
                            let _ = w.set_focus();
                            sync_all_layout(app);
                            refresh_total_unread_badge(app);
                        }
                    }
                    "lock" => {
                        {
                            let state = app.state::<AppState>();
                            let has_pin = state.settings.lock().unwrap().pin_hash.is_some();
                            let mut ui = state.ui.lock().unwrap();
                            ui.overlay_mode = if has_pin { "lock" } else { "settings" }.into();
                        }
                        if let Some(w) = app.get_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                        sync_all_layout(app);
                        broadcast_sync(app);
                    }
                    "mute" => {
                        {
                            let state = app.state::<AppState>();
                            let mut s = state.settings.lock().unwrap();
                            s.global_mute = !s.global_mute;
                            let _ = storage::save_settings(app, &s);
                        }
                        broadcast_sync(app);
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_window("main") {
                            let _ = w.show();
                            let _ = w.unminimize();
                            let _ = w.set_focus();
                            sync_all_layout(app);
                            refresh_total_unread_badge(app);
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _ = tray_builder.build(app);

            // 5. Window resize & close-to-tray listener
            let app_handle = app.handle().clone();
            main_win.on_window_event(move |event| match event {
                WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. } => {
                    sync_all_layout(&app_handle);
                }
                WindowEvent::CloseRequested { api, .. } => {
                    let minimize_to_tray = {
                        let state = app_handle.state::<AppState>();
                        let s = state.settings.lock().unwrap();
                        s.minimize_to_tray
                    };
                    if minimize_to_tray {
                        api.prevent_close();
                        if let Some(w) = app_handle.get_window("main") {
                            let _ = w.hide();
                        }
                    }
                }
                _ => {}
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_snapshot,
            switch_account,
            set_ui_state,
            add_account,
            update_account,
            delete_account,
            reload_account,
            set_theme,
            update_preferences,
            set_pin,
            remove_pin,
            verify_pin,
            copy_sticker,
            open_in_default_browser,
            open_in_app_popup,
            request_account_browser_popup,
            dismiss_popup,
            open_downloads_folder,
            quit_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Veloce Chat");
}
