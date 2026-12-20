# Cấu hình Database máy chủ (`db.js` + `server.js`)

Hệ thống thay thế hoàn toàn Firebase RTDB bằng backend tự khởi tạo trong `server.js` (ưu tiên SQLite `node:sqlite`, tự fallback sang JSON atomic-write nếu môi trường Node cũ).

## Biến môi trường cần đặt trên Render (`hoctap-ai-grading`)
- `ADMIN_USERNAME` — tên đăng nhập tài khoản Quản trị viên (vd: `admin`).
- `ADMIN_PASSWORD` — mật khẩu mạnh cho Admin (hash bằng `crypto.scrypt` + salt ngẫu nhiên, **không lưu plaintext**, không ghi vào code).
- `DB_PATH` *(tùy chọn)* — đường dẫn file SQLite (mặc định `./data/hoctap.db`).
- `GEMINI_API_KEY` — key chấm tự luận AI (giữ nguyên như cũ).

## Lưu ý bền vững dữ liệu trên Render
- Render **Free Tier** có ổ đĩa tạm: file `./data/hoctap.db` sẽ bị xóa khi service redeploy hoặc restart.
- Khi cần giữ lâu dài dữ liệu học sinh: gắn **Render Persistent Disk** (mount `/opt/data` và đặt `DB_PATH=/opt/data/hoctap.db`), hoặc thay adapter trong `db.js` sang PostgreSQL (`DATABASE_URL`).
