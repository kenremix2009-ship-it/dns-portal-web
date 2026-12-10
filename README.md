# 🛡️ DNS Portal — Open-Source Encrypted DNS & Telegram Bot Dashboard

Nền tảng web mã nguồn mở cung cấp và tạo hồ sơ cấu hình **Encrypted DNS (DoH / DoT)** định dạng `.mobileconfig` cho iOS/macOS, Private DNS cho Android/Windows, đi kèm **Dashboard quản trị** sẵn sàng tích hợp **Telegram Bot**.

## ✨ Tính năng chính

- **Cổng tải hồ sơ DNS công khai (`index.html`)**:
  - Danh sách DNS mã hóa sẵn có (Cloudflare, Google DNS, Quad9, AdGuard Public DNS).
  - Trình tạo tệp `.mobileconfig` (DoH/DoT) chạy hoàn toàn trên trình duyệt.
  - Hướng dẫn cài đặt chi tiết cho iOS, Android, macOS và Windows.
- **Dashboard quản trị & Telegram Bot (`dashboard.html`)**:
  - Nhập **Bot Token**, **Admin Chat ID**, **Webhook URL** và kiểm tra kết nối trực tiếp (`getMe`, `sendMessage`, `setWebhook`).
  - Quản lý & đồng bộ danh sách lệnh Bot (`setMyCommands`) ngay trên giao diện Dashboard.
  - Bật/tắt thông báo Telegram khi có lượt tải hồ sơ DNS.
  - Thêm/xóa hồ sơ DNS, xem nhật ký hoạt động, xuất/nhập cấu hình JSON.
- **Mã nguồn mẫu Telegram Bot (`bot.js`)**:
  - Chạy ngay với Node.js 18+ không cần cài thêm thư viện ngoài.

## 📁 Cấu trúc dự án

```text
dns-portal-web/
├── index.html          # Trang chủ & trình tạo hồ sơ DNS (.mobileconfig)
├── dashboard.html      # Dashboard quản trị & tích hợp Telegram Bot
├── style.css           # Giao diện Responsive Dark Mode
├── dns-generator.js    # Module sinh XML .mobileconfig & lưu trữ cục bộ
├── app.js              # Logic trang chủ
├── dashboard.js        # Logic Dashboard & kết nối Telegram Bot API
├── bot.js              # Mã nguồn Telegram Bot mẫu (Node.js 18+)
├── package.json        # Cấu hình chạy Bot bằng Node.js
├── env.example         # Mẫu biến môi trường cho Telegram Bot
├── LICENSE             # Giấy phép MIT
└── README.md
```

## 🚀 Hướng dẫn sử dụng

### 1. Bật trang web trên GitHub Pages
1. Vào **Settings → Pages** của kho lưu trữ này.
2. Ở mục **Branch**, chọn `main` và thư mục `/ (root)` rồi nhấn **Save**.
3. Sau vài phút, trang web sẽ hoạt động tại `https://kenremix2009-ship-it.github.io/dns-portal-web/`.

### 2. Kết nối Telegram Bot
1. Tạo bot với `@BotFather` trên Telegram để lấy `Bot Token`.
2. Mở trang `dashboard.html` → chọn mục **🤖 Telegram Bot** → nhập **Bot Token** và **Admin Chat ID**, sau đó nhấn **Kiểm tra kết nối**.
3. Để chạy bot nền 24/7 trên máy chủ/PC:
```bash
cp env.example .env
# Điền TELEGRAM_BOT_TOKEN vào tệp .env
npm start
```

> **Lưu ý bảo mật:** Không bao giờ commit tệp `.env` hoặc `TELEGRAM_BOT_TOKEN` thật lên kho lưu trữ GitHub công khai.

## 📄 Giấy phép

Phát hành theo giấy phép [MIT License](LICENSE).
