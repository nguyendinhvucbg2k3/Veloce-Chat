# Veloce Chat

Ứng dụng nhắn tin hợp nhất cho **Windows** được xây dựng bằng **Rust + Tauri v2**, kết hợp bố cục trực quan kiểu Messenger với bộ nhận diện thương hiệu **Veloce** (Dark Mode Primary & Light Mode).

## Tính năng chính
- **Hợp nhất 4 nền tảng (Cá nhân + Business/OA)** trong 1 phần mềm duy nhất:
  - **Messenger** (Cá nhân) & **Meta Business Suite** (Fanpage + IG Business)
  - **Instagram Direct**
  - **Zalo** (Cá nhân) & **Zalo OA**
  - **Telegram**
- **An toàn tài khoản tuyệt đối 100%**: Kiến trúc Multi-WebView2 cô lập hoàn toàn `data_directory` cho từng tài khoản — hỗ trợ đăng nhập nhiều tài khoản trên cùng 1 nền tảng, gọi thoại/video WebRTC, gửi file lớn, QR Zalo mà không lo checkpoint hay khóa nick.
- **Nhận diện thương hiệu Veloce**: Bảng màu `Abyss Navy (#060D1A)`, `Deep Navy (#0B1D3A)`, `Veloce Ocean Blue (#0077E6)`, `Aero Blue (#1E96FC)`, bộ font `Chakra Petch` / `Be Vietnam Pro` / `JetBrains Mono`, hỗ trợ chuyển Dark/Light Mode.
- **Kho 9 Sticker Mascot VELOC** (`Ctrl+Shift+S`): Click để sao chép trực tiếp ảnh PNG trong suốt vào Clipboard Windows (`Ctrl+V` để gửi trên mọi nền tảng).
- **Khóa bảo mật PIN (`Ctrl+L`)**: Băm `SHA-256 + salt`, ẩn toàn bộ WebView khi khóa, hỗ trợ tự động khóa sau 5 / 15 / 30 phút.
- **System Tray & Thông báo Desktop**: Thu gọn xuống khay hệ thống khi bấm `X`, tự đếm tin nhắn chưa đọc và gửi Windows Notification.

## Phím tắt
- `Ctrl + 1` → `Ctrl + 9`: Chuyển nhanh tài khoản
- `Ctrl + Shift + S`: Mở / đóng kho Sticker VELOC
- `Ctrl + L`: Khóa ứng dụng
- `Ctrl + R`: Tải lại tài khoản đang mở

## Đẩy code lên GitHub tự động
- Chạy `Push-To-GitHub.bat` để commit & push nhanh 1 click.
- Chạy `Watch-And-Push-GitHub.bat` để tự động theo dõi thay đổi và đẩy lên GitHub định kỳ.
