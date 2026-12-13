use arboard::{Clipboard, ImageData};
use std::borrow::Cow;
use std::path::PathBuf;
use tauri::Manager;

fn resolve_sticker_path(app: &tauri::AppHandle, filename: &str) -> Result<PathBuf, String> {
    // Reject path traversal
    if filename.contains("..") || filename.contains('/') || filename.contains('\\') {
        return Err("Tên file sticker không hợp lệ".into());
    }

    // 1. Check bundled resource directory (production build)
    if let Ok(res_dir) = app.path().resource_dir() {
        let candidate = res_dir.join("assets").join("stickers").join(filename);
        if candidate.exists() {
            return Ok(candidate);
        }
    }

    // 2. Check development path relative to executable / project
    let dev_candidates = [
        PathBuf::from("assets").join("stickers").join(filename),
        PathBuf::from("src-tauri")
            .join("assets")
            .join("stickers")
            .join(filename),
        PathBuf::from("public")
            .join("brand")
            .join("stickers")
            .join(filename),
    ];

    for c in dev_candidates {
        if c.exists() {
            return Ok(c);
        }
    }

    Err(format!("Không tìm thấy sticker: {filename}"))
}

pub fn copy_sticker_to_clipboard(app: &tauri::AppHandle, filename: &str) -> Result<(), String> {
    let path = resolve_sticker_path(app, filename)?;
    let img = image::open(&path)
        .map_err(|e| format!("Không đọc được ảnh sticker: {e}"))?
        .to_rgba8();

    let (width, height) = img.dimensions();
    let raw_bytes = img.into_raw();

    let mut clipboard =
        Clipboard::new().map_err(|e| format!("Không truy cập được Clipboard Windows: {e}"))?;

    let image_data = ImageData {
        width: width as usize,
        height: height as usize,
        bytes: Cow::Owned(raw_bytes),
    };

    clipboard
        .set_image(image_data)
        .map_err(|e| format!("Không sao chép được sticker vào Clipboard: {e}"))?;

    Ok(())
}
