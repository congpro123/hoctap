# Cấu hình Database máy chủ (`db.js` + `server.js`)

Hệ thống hỗ trợ 3 chế độ tự động theo biến môi trường:
1. **Supabase / PostgreSQL (khuyên dùng cho Render Free Tier — lưu vĩnh viễn):** đặt `DATABASE_URL`.
2. **SQLite cục bộ (`node:sqlite`):** mặc định khi không đặt `DATABASE_URL`.
3. **JSON atomic-write:** tự fallback nếu môi trường Node không có `node:sqlite`.

## Các bước nối Supabase miễn phí (không cần chạy SQL tay)
1. Vào [supabase.com](https://supabase.com) → tạo 1 project free (chọn region Singapore / `ap-southeast-1`).
2. Vào **Connect → Connection string → Transaction pooler / Session pooler** → copy URI `postgresql://...`.
3. Trên Render (**`hoctap-ai-grading` → Environment**), đặt:
   - `DATABASE_URL` = chuỗi URI Supabase vừa copy
   - `ADMIN_USERNAME` = tên đăng nhập Admin (vd: `admin`)
   - `ADMIN_PASSWORD` = mật khẩu mạnh cho Admin (tự hash `scrypt`, không hardcode)
   - `GEMINI_API_KEY` = key chấm tự luận AI
4. Bấm **Save Changes**. Khi server khởi động sẽ tự tạo 4 bảng `users`, `sessions`, `results`, `presence` và kiểm tra `/health` thấy `"dbEngine": "postgres"`.

> *Lưu ý:* Trên Supabase dùng **Transaction pooler (cổng 6543)** hoặc **Session pooler (cổng 5432)** nếu Render không hỗ trợ IPv6 direct connection.
