use image::{imageops, Rgba, RgbaImage};
use tauri::{image::Image as TauriImage, AppHandle, Manager};

/// Crisp 5x7 bitmap glyphs for '0'-'9' and '+'
fn glyph_5x7(ch: char) -> [u8; 7] {
    match ch {
        '0' => [
            0b01110,
            0b10001,
            0b10011,
            0b10101,
            0b11001,
            0b10001,
            0b01110,
        ],
        '1' => [
            0b00100,
            0b01100,
            0b00100,
            0b00100,
            0b00100,
            0b00100,
            0b01110,
        ],
        '2' => [
            0b01110,
            0b10001,
            0b00001,
            0b00110,
            0b01000,
            0b10000,
            0b11111,
        ],
        '3' => [
            0b11110,
            0b00001,
            0b00001,
            0b01110,
            0b00001,
            0b00001,
            0b11110,
        ],
        '4' => [
            0b00010,
            0b00110,
            0b01010,
            0b10010,
            0b11111,
            0b00010,
            0b00010,
        ],
        '5' => [
            0b11111,
            0b10000,
            0b11110,
            0b00001,
            0b00001,
            0b10001,
            0b01110,
        ],
        '6' => [
            0b01110,
            0b10000,
            0b11110,
            0b10001,
            0b10001,
            0b10001,
            0b01110,
        ],
        '7' => [
            0b11111,
            0b00001,
            0b00010,
            0b00100,
            0b01000,
            0b01000,
            0b01000,
        ],
        '8' => [
            0b01110,
            0b10001,
            0b10001,
            0b01110,
            0b10001,
            0b10001,
            0b01110,
        ],
        '9' => [
            0b01110,
            0b10001,
            0b10001,
            0b01111,
            0b00001,
            0b00001,
            0b01110,
        ],
        '+' => [
            0b00000,
            0b00100,
            0b00100,
            0b11111,
            0b00100,
            0b00100,
            0b00000,
        ],
        _ => [0; 7],
    }
}

fn draw_filled_circle(
    img: &mut RgbaImage,
    cx: f32,
    cy: f32,
    radius: f32,
    fill: Rgba<u8>,
    border: Option<(f32, Rgba<u8>)>,
) {
    let (w, h) = img.dimensions();
    for y in 0..h {
        for x in 0..w {
            let dx = x as f32 + 0.5 - cx;
            let dy = y as f32 + 0.5 - cy;
            let dist = (dx * dx + dy * dy).sqrt();
            if dist <= radius + 0.5 {
                let color = if let Some((bw, border_col)) = border {
                    if dist >= radius - bw {
                        border_col
                    } else {
                        fill
                    }
                } else {
                    fill
                };

                // Soft edge anti-aliasing
                let alpha_scale = (radius + 0.5 - dist).clamp(0.0, 1.0);
                let out_a = ((color[3] as f32) * alpha_scale) as u8;
                if out_a > 0 {
                    let dst = img.get_pixel(x, y);
                    let a = out_a as f32 / 255.0;
                    let inv = 1.0 - a;
                    let blended = Rgba([
                        (color[0] as f32 * a + dst[0] as f32 * inv) as u8,
                        (color[1] as f32 * a + dst[1] as f32 * inv) as u8,
                        (color[2] as f32 * a + dst[2] as f32 * inv) as u8,
                        ((out_a as u16 + ((dst[3] as f32 * inv) as u16)).min(255)) as u8,
                    ]);
                    img.put_pixel(x, y, blended);
                }
            }
        }
    }
}

fn draw_text_centered(
    img: &mut RgbaImage,
    text: &str,
    cx: i32,
    cy: i32,
    scale: i32,
    color: Rgba<u8>,
) {
    let chars: Vec<char> = text.chars().collect();
    if chars.is_empty() {
        return;
    }
    let char_w = 5 * scale;
    let char_h = 7 * scale;
    let gap = scale.max(1);
    let total_w = (chars.len() as i32) * char_w + ((chars.len() as i32) - 1) * gap;

    let start_x = cx - total_w / 2;
    let start_y = cy - char_h / 2;
    let (img_w, img_h) = img.dimensions();

    for (idx, ch) in chars.iter().enumerate() {
        let rows = glyph_5x7(*ch);
        let ox = start_x + (idx as i32) * (char_w + gap);
        for (ry, row_bits) in rows.iter().enumerate() {
            for rx in 0..5 {
                if (row_bits >> (4 - rx)) & 1 == 1 {
                    for sy in 0..scale {
                        for sx in 0..scale {
                            let px = ox + (rx as i32) * scale + sx;
                            let py = start_y + (ry as i32) * scale + sy;
                            if px >= 0 && py >= 0 && (px as u32) < img_w && (py as u32) < img_h {
                                img.put_pixel(px as u32, py as u32, color);
                            }
                        }
                    }
                }
            }
        }
    }
}

/// Renders a crisp 32x32 Windows Taskbar Overlay Badge showing unread count (1..99 or 99+).
pub fn render_taskbar_overlay_badge(count: u32) -> TauriImage<'static> {
    let mut img = RgbaImage::from_pixel(32, 32, Rgba([0, 0, 0, 0]));
    let red = Rgba([239, 68, 68, 255]); // Vibrant notification red (#EF4444)
    let white = Rgba([255, 255, 255, 255]);

    draw_filled_circle(&mut img, 16.0, 16.0, 14.5, red, Some((1.6, white)));

    let label = if count > 99 {
        "99+".to_string()
    } else {
        count.to_string()
    };

    let scale = if label.len() <= 2 { 2 } else { 1 };
    draw_text_centered(&mut img, &label, 16, 16, scale, white);

    TauriImage::new_owned(img.into_raw(), 32, 32)
}

/// Composites an unread badge onto the bottom-right corner of the 32x32 System Tray icon.
pub fn render_tray_icon_with_badge(
    base_rgba: &[u8],
    base_w: u32,
    base_h: u32,
    count: u32,
) -> Option<TauriImage<'static>> {
    let base = RgbaImage::from_raw(base_w, base_h, base_rgba.to_vec())?;
    let mut canvas = if base_w == 32 && base_h == 32 {
        base
    } else {
        imageops::resize(&base, 32, 32, imageops::FilterType::Lanczos3)
    };

    if count > 0 {
        let red = Rgba([239, 68, 68, 255]);
        let white = Rgba([255, 255, 255, 255]);
        // Draw badge circle in bottom-right quadrant of the 32x32 tray icon
        draw_filled_circle(&mut canvas, 22.5, 22.5, 9.0, red, Some((1.2, white)));

        let label = if count > 9 {
            "9+".to_string()
        } else {
            count.to_string()
        };
        draw_text_centered(&mut canvas, &label, 23, 23, 1, white);
    }

    Some(TauriImage::new_owned(canvas.into_raw(), 32, 32))
}

/// Updates Windows Taskbar Overlay Badge, System Tray Icon + Tooltip, and Window Title.
pub fn update_app_unread_indicators(app: &AppHandle, total_unread: u32) {
    // 1. Update Main Window Title & Windows Taskbar Overlay Badge
    if let Some(main_win) = app.get_window("main") {
        let title = if total_unread > 0 {
            format!("({total_unread}) Veloce Chat")
        } else {
            "Veloce Chat".to_string()
        };
        let _ = main_win.set_title(&title);

        #[cfg(windows)]
        {
            if total_unread > 0 {
                let badge = render_taskbar_overlay_badge(total_unread);
                let _ = main_win.set_overlay_icon(Some(badge));
            } else {
                let _ = main_win.set_overlay_icon(None);
            }
        }
    }

    // 2. Update Windows System Tray Icon & Tooltip
    if let Some(tray) = app.tray_by_id("veloce-tray") {
        let tooltip = if total_unread > 0 {
            format!("Veloce Chat • {total_unread} tin nhắn chưa đọc")
        } else {
            "Veloce Chat — Unified Messaging Hub".to_string()
        };
        let _ = tray.set_tooltip(Some(&tooltip));

        if let Some(base_icon) = app.default_window_icon() {
            if total_unread > 0 {
                if let Some(badged) = render_tray_icon_with_badge(
                    base_icon.rgba(),
                    base_icon.width(),
                    base_icon.height(),
                    total_unread,
                ) {
                    let _ = tray.set_icon(Some(badged));
                }
            } else {
                let _ = tray.set_icon(Some(base_icon.clone()));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_valid_taskbar_overlay_badges() {
        for count in [1, 9, 42, 150] {
            let icon = render_taskbar_overlay_badge(count);
            assert_eq!(icon.width(), 32);
            assert_eq!(icon.height(), 32);
            assert_eq!(icon.rgba().len(), 32 * 32 * 4);
            // Center region must contain non-transparent pixels
            let has_opaque = icon.rgba().chunks_exact(4).any(|px| px[3] == 255);
            assert!(has_opaque);
        }
    }

    #[test]
    fn composites_badge_onto_tray_icon() {
        let base = vec![0u8; 32 * 32 * 4];
        let badged = render_tray_icon_with_badge(&base, 32, 32, 5).unwrap();
        assert_eq!(badged.width(), 32);
        assert_eq!(badged.height(), 32);
        // Bottom-right corner should now have red badge pixels
        let has_red = badged
            .rgba()
            .chunks_exact(4)
            .any(|px| px[0] > 200 && px[1] < 100 && px[3] == 255);
        assert!(has_red);
    }
}
