use crate::models::AppSettings;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

const PIN_SALT: &str = "VELOCE_CHAT_2026_SECURE_SALT_v1";

pub fn get_config_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Không lấy được thư mục dữ liệu: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Không tạo được thư mục dữ liệu: {e}"))?;
    Ok(dir.join("config.json"))
}

pub fn load_settings(app: &tauri::AppHandle) -> AppSettings {
    if let Ok(path) = get_config_path(app) {
        if let Ok(raw) = fs::read_to_string(&path) {
            if let Ok(mut parsed) = serde_json::from_str::<AppSettings>(&raw) {
                parsed.has_pin = parsed.pin_hash.is_some();
                return parsed;
            }
        }
    }
    let default = AppSettings::default();
    let _ = save_settings(app, &default);
    default
}

pub fn save_settings(app: &tauri::AppHandle, settings: &AppSettings) -> Result<(), String> {
    let path = get_config_path(app)?;
    let json = serde_json::to_string_pretty(settings)
        .map_err(|e| format!("Lỗi serialize cấu hình: {e}"))?;
    fs::write(path, json).map_err(|e| format!("Lỗi lưu cấu hình: {e}"))
}

pub fn hash_pin(pin: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(PIN_SALT.as_bytes());
    hasher.update(pin.trim().as_bytes());
    hex::encode(hasher.finalize())
}

pub fn verify_pin(pin: &str, stored_hash: &str) -> bool {
    hash_pin(pin) == stored_hash
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pin_hash_and_verify_works() {
        let h = hash_pin("2026");
        assert!(verify_pin("2026", &h));
        assert!(verify_pin(" 2026 ", &h));
        assert!(!verify_pin("0000", &h));
        assert_ne!(h, "2026");
    }
}
