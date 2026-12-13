use crate::models::PlatformKind;

/// Generates safe, non-invasive CSS tailored for Veloce Dark/Light branding.
/// Carefully avoids breaking native layouts, media viewers, or call modals.
pub fn build_theme_css(theme: &str, platform: &PlatformKind) -> String {
    let is_dark = theme != "light";

    let base_css = if is_dark {
        r#"
        :root {
            color-scheme: dark !important;
            --veloce-abyss: #060D1A;
            --veloce-deep: #0B1D3A;
            --veloce-steel: #13294B;
            --veloce-ocean: #0077E6;
            --veloce-aero: #1E96FC;
            --veloce-glacier: #F0F6FC;
        }
        ::-webkit-scrollbar {
            width: 7px !important;
            height: 7px !important;
        }
        ::-webkit-scrollbar-track {
            background: #060D1A !important;
        }
        ::-webkit-scrollbar-thumb {
            background: #13294B !important;
            border-radius: 999px !important;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #0077E6 !important;
        }
        ::selection {
            background: rgba(0, 119, 230, 0.45) !important;
            color: #F0F6FC !important;
        }
        "#
    } else {
        r#"
        :root {
            color-scheme: light !important;
            --veloce-ocean: #0077E6;
            --veloce-aero: #1E96FC;
        }
        ::-webkit-scrollbar {
            width: 7px !important;
            height: 7px !important;
        }
        ::-webkit-scrollbar-track {
            background: #F4F7FB !important;
        }
        ::-webkit-scrollbar-thumb {
            background: #C8D4E3 !important;
            border-radius: 999px !important;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #0077E6 !important;
        }
        ::selection {
            background: rgba(0, 119, 230, 0.25) !important;
            color: #0B1D3A !important;
        }
        "#
    };

    let platform_css = match (platform, is_dark) {
        (PlatformKind::Telegram, true) => {
            r#"
            .theme-dark {
                --color-background: #060D1A !important;
                --color-background-secondary: #0B1D3A !important;
                --color-primary: #0077E6 !important;
                --color-primary-shade: #1E96FC !important;
                --color-chat-hover: #13294B !important;
                --color-chat-active: #0077E6 !important;
            }
            "#
        }
        (PlatformKind::Telegram, false) => {
            r#"
            :root {
                --color-primary: #0077E6 !important;
                --color-primary-shade: #1E96FC !important;
            }
            "#
        }
        _ => "",
    };

    format!("{base_css}\n{platform_css}")
}

/// Returns JS snippet that injects or removes the Veloce style tag safely.
pub fn build_injection_script(theme: &str, platform: &PlatformKind, enabled: bool) -> String {
    if !enabled {
        return r#"
        (function() {
            const el = document.getElementById('veloce-chat-theme');
            if (el) el.remove();
        })();
        "#
        .to_string();
    }

    let css = build_theme_css(theme, platform);
    let escaped = serde_json::to_string(&css).unwrap_or_else(|_| "\"\"".to_string());

    format!(
        r#"
        (function() {{
            const applyVeloceTheme = () => {{
                const head = document.head || document.documentElement;
                if (!head) return;
                let style = document.getElementById('veloce-chat-theme');
                if (!style) {{
                    style = document.createElement('style');
                    style.id = 'veloce-chat-theme';
                    head.appendChild(style);
                }}
                style.textContent = {escaped};
            }};
            if (document.readyState === 'loading') {{
                document.addEventListener('DOMContentLoaded', applyVeloceTheme, {{ once: true }});
            }} else {{
                applyVeloceTheme();
            }}
        }})();
        "#
    )
}
