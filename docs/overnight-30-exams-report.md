# Báo cáo tổng kết: Làm mới hoàn toàn kho 30 đề thi thật & Xóa lịch sử làm bài

**Ngày hoàn thành:** 15–16/12/2026  
**Nhánh làm việc:** `reset-30-real-exams` → đã kiểm chứng 100% PASS, merge vào `main` và đẩy lên `origin/main`  
**Kế hoạch triển khai:** `docs/superpowers/plans/overnight-30-exams-plan.md`

---

## 1. Tóm tắt kết quả đạt được

- **Kho đề sạch 100% đề thật:** Đã xóa toàn bộ 23 file đề/sổ tay cũ, `dedup.js` (sinh câu giả lập) và toàn bộ thư mục ảnh/PDF chụp trang giấy `dist/supplied/`; thay thế bằng **đúng 30 đề thi/kiểm tra thật** của 30 bộ đề trường THPT Việt Nam (GDPT 2018, năm học 2024–2027) lưu gọn trong 3 file:
  - `dist/exams-math-10.js` (**10 đề Toán 10**: `toan-10-de-01` .. `toan-10-de-10`)
  - `dist/exams-physics-10.js` (**10 đề Vật lý 10**: `vatli-10-de-01` .. `vatli-10-de-10`)
  - `dist/exams-chemistry-10.js` (**10 đề Hóa học 10**: `hoahoc-10-de-01` .. `hoahoc-10-de-10`)
- **Tổng số liệu nội dung:** **415** câu Trắc nghiệm nhiều lựa chọn + **69** câu Đúng/Sai (276 ý) + **101** câu Trả lời ngắn + **80** câu Tự luận · **79 hình vẽ inline SVG** dựng chuẩn theo số liệu đề gốc · **0 ảnh chụp đề thi (`<img>` / `originalPdf` / `paperExam` = 0)** · **0 câu trùng lặp** · **30/30 URL nguồn thật trả về HTTP 200 OK**.
- **Giao diện gọn 3 môn:** Cập nhật đồng bộ `dist/index.html`, `dist/app.js`, `dist/ui-upgrades.js`, `dist/handbook.js`, `dist/auth.js`, `dist/scoring.js`, `dist/app.css` để chỉ hiển thị đúng **3 môn: Toán 10, Vật lý 10, Hóa học 10**, giữ nguyên toàn bộ giao diện thiết kế mới (`tokens.css`, `app.css`), đăng nhập/Admin, focus mode, đồng hồ, lưu nháp và xem lại bài.
- **Tối ưu chấm điểm tự luận chế độ nháp:** Sửa `dist/scoring.js` để khi học sinh chọn "Làm ra giấy (không chấm AI)" cho phần tự luận, mẫu số điểm tự động chỉ tính phần khách quan (ví dụ đạt tối đa `7 / 7 điểm` thay vì bị trừ oan thành `7 / 10 điểm`).

---

## 2. Xác nhận xóa lịch sử làm bài & Ghi chú Cloud Database

1. **Client-side Migration (`HISTORY_EPOCH = '2026-12-16-reset-30'`):**
   - Triển khai cơ chế migration 1 lần ngay khi nạp `dist/auth.js`: khi trình duyệt có `hoctap-history-epoch !== '2026-12-16-reset-30'`, hệ thống tự động xóa sạch `hoctap-results` và `hoctap-draft`, **giữ nguyên 100% tài khoản ở `hoctap-users` và phiên đăng nhập `hoctap-current-user`**.
   - Áp dụng bộ lọc `HISTORY_EPOCH` / mốc thời gian `HISTORY_RESET_AT = 2026-12-15T22:55:00+07:00` đồng bộ trên cả `dist/auth.js`, `dist/leaderboard.js` và `dist/exam-presence.js` để không bao giờ hiển thị lại lịch sử cũ.
2. **REST Cloud Fallback (`api.restful-api.dev`):**
   - Đã **xóa sạch hoàn toàn** nhánh kết quả `CLOUD_CONFIG.RESULTS_URL` về `{"results":[]}` (HTTP 200 OK), đồng thời giữ nguyên danh sách tài khoản ở `CLOUD_CONFIG.USERS_URL` và chặn `global.fetch` trong `test-auth-and-admin.cjs` để test tự động không bao giờ ghi dữ liệu giả lên Cloud.
3. **Google Firebase Realtime Database (`hoctap-b7d06-default-rtdb.asia-southeast1.firebasedatabase.app`):**
   - Khi kiểm tra trực tiếp trong phiên chạy đêm, toàn bộ endpoint RTDB (kể cả `/results.json` và `/users.json`) trả về **HTTP 401 `{"error":"Permission denied"}`** (rule test-mode đã hết hạn hoặc khóa truy cập ẩn danh, máy hiện tại chưa đăng nhập `firebase login` và không có `FIREBASE_TOKEN`).
   - Tuân thủ nghiêm nguyên tắc không vượt quyền truy cập: **không can thiệp trái phép vào RTDB**; tuy nhiên nhờ lớp lọc `HISTORY_EPOCH` & `HISTORY_RESET_AT` đã cài trên cả `auth.js`, `leaderboard.js` và `exam-presence.js`, toàn bộ giao diện người dùng (Lịch sử, Bảng xếp hạng, Thống kê lớp, Trang chủ) sẽ hiển thị **0 lượt làm bài cũ** ngay cả khi RTDB được mở lại rule.
   - *(Tùy chọn cho Admin sau khi mở lại rule hoặc chạy `firebase login`):* chạy lệnh dưới đây để dọn vật lý node `/results` & `/exam-attempt-history` trên RTDB (giữ nguyên `/users`):
     ```bash
     curl -X PUT -H "Content-Type: application/json" -d "[]" "https://hoctap-b7d06-default-rtdb.asia-southeast1.firebasedatabase.app/results.json"
     curl -X DELETE "https://hoctap-b7d06-default-rtdb.asia-southeast1.firebasedatabase.app/exam-attempt-history.json"
     ```

---

## 3. Danh sách đầy đủ 30 đề thi thật (100% HTTP 200 OK)

### Toán 10 (`dist/exams-math-10.js`)

| STT | Mã đề | Trường THPT / Sở GD&ĐT | Tỉnh/TP | Năm học | P.I (MC) | P.II (Đ/S) | P.III (TLN) | P.IV (TL) | Tự động / Tổng | Hình SVG | Nguồn gốc (HTTP 200) |
|---:|---|---|---|---|---:|---:|---:|---:|---|---:|---|
| 1 | `toan-10-de-01` | Trường THPT Hùng Vương | Đồng Nai | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 2 | [Nguồn](https://toanmath.com/2026/11/de-giua-ky-1-toan-10-nam-2026-2027-truong-thpt-hung-vuong-dong-nai.html) |
| 2 | `toan-10-de-02` | Trường THPT Hướng Hóa | Quảng Trị | 2026–2027 | 12 | 2 | 4 | 6 | 7 / 10đ | 2 | [Nguồn](https://toanmath.com/2026/11/de-giua-ky-1-toan-10-nam-2026-2027-truong-thpt-huong-hoa-quang-tri.html) |
| 3 | `toan-10-de-03` | Trường THPT Thuận Thành số 2 | Bắc Ninh | 2026–2027 | 12 | 2 | 4 | 4 | 7 / 10đ | 2 | [Nguồn](https://toanmath.com/2026/11/de-giua-ki-1-toan-10-nam-2026-2027-truong-thpt-thuan-thanh-2-bac-ninh.html) |
| 4 | `toan-10-de-04` | Trường THPT số 1 Lê Hồng Phong | Đắk Lắk | 2026–2027 | 12 | 4 | 6 | 0 | 10 / 10đ | 2 | [Nguồn](https://toanmath.com/2026/11/de-giua-ky-1-toan-10-nam-2026-2027-truong-thpt-so-1-le-hong-phong-dak-lak.html) |
| 5 | `toan-10-de-05` | Trường THPT Lê Quý Đôn | Quảng Ngãi | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 3 | [Nguồn](https://toanmath.com/2026/11/de-giua-ki-1-toan-10-nam-2026-2027-truong-thpt-le-quy-don-quang-ngai.html) |
| 6 | `toan-10-de-06` | Trường THPT Khương Đình | Hà Nội | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 1 | [Nguồn](https://toanmath.com/2026/11/de-giua-hoc-ki-1-toan-10-nam-2026-2027-truong-thpt-khuong-dinh-ha-noi.html) |
| 7 | `toan-10-de-07` | Trường THPT Nguyễn Hữu Tiến | Ninh Bình | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 1 | [Nguồn](https://toanmath.com/2026/11/de-giua-ki-1-toan-10-nam-2026-2027-truong-thpt-nguyen-huu-tien-ninh-binh.html) |
| 8 | `toan-10-de-08` | Trường THPT Nguyễn Tất Thành | Lâm Đồng | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 0 | [Nguồn](https://toanmath.com/2026/11/de-giua-ki-1-toan-10-nam-2026-2027-truong-thpt-nguyen-tat-thanh-lam-dong.html) |
| 9 | `toan-10-de-09` | Trường THCS – THPT Hiệp Thành | Cà Mau | 2026–2027 | 12 | 2 | 3 | 2 | 8 / 10đ | 0 | [Nguồn](https://toanmath.com/2026/11/de-giua-hoc-ky-1-toan-10-nam-2026-2027-truong-hiep-thanh-ca-mau.html) |
| 10 | `toan-10-de-10` | Trường THPT Quảng Trị | Quảng Trị | 2026–2027 | 12 | 2 | 4 | 6 | 7 / 10đ | 0 | [Nguồn](https://toanmath.com/2026/11/de-giua-hoc-ky-1-toan-10-nam-2026-2027-truong-thpt-quang-tri-quang-tri.html) |

### Vật lý 10 (`dist/exams-physics-10.js`)

| STT | Mã đề | Trường THPT / Sở GD&ĐT | Tỉnh/TP | Năm học | P.I (MC) | P.II (Đ/S) | P.III (TLN) | P.IV (TL) | Tự động / Tổng | Hình SVG | Nguồn gốc (HTTP 200) |
|---:|---|---|---|---|---:|---:|---:|---:|---|---:|---|
| 1 | `vatli-10-de-01` | Trường THPT số 1 Lê Hồng Phong | Đắk Lắk | 2026–2027 | 15 | 4 | 6 | 0 | 10 / 10đ | 8 | [Nguồn](https://vndethi.com/de-giua-ki-1-vat-li-10-nam-2026-2027-truong-thpt-so-1-le-hong-phong-dak-lak/) |
| 2 | `vatli-10-de-02` | Trường THPT Ngô Gia Tự | Đắk Lắk | 2024–2025 | 18 | 4 | 6 | 0 | 10 / 10đ | 4 | [Nguồn](https://vndethi.com/de-giua-ky-1-vat-li-10-nam-2024-2025-truong-thpt-ngo-gia-tu-dak-lak/) |
| 3 | `vatli-10-de-03` | Trường THPT Thống Nhất A | Đồng Nai | 2024–2025 | 18 | 4 | 6 | 0 | 10 / 10đ | 9 | [Nguồn](https://vndethi.com/de-giua-ki-1-vat-li-10-nam-2024-2025-truong-thpt-thong-nhat-a-dong-nai/) |
| 4 | `vatli-10-de-04` | Trường THPT Thuận Thành số 2 | Bắc Ninh | 2026–2027 | 12 | 2 | 4 | 2 | 7 / 10đ | 4 | [Nguồn](https://vndethi.com/de-giua-hoc-ki-1-vat-li-10-nam-2026-2027-truong-thpt-thuan-thanh-2-bac-ninh/) |
| 5 | `vatli-10-de-05` | Trường THPT Nguyễn Trãi - Hội An | Đà Nẵng | 2025–2026 | 12 | 2 | 4 | 2 | 7 / 10đ | 7 | [Nguồn](https://vndethi.com/de-giua-hoc-ky-1-vat-li-10-nam-2025-2026-truong-thpt-nguyen-trai-da-nang/) |
| 6 | `vatli-10-de-06` | Trường THPT Hướng Hóa | Quảng Trị | 2025–2026 | 16 | 2 | 4 | 3 | 7 / 10đ | 4 | [Nguồn](https://vndethi.com/de-giua-ky-1-vat-li-10-nam-2025-2026-truong-thpt-huong-hoa-quang-tri/) |
| 7 | `vatli-10-de-07` | Trường THPT Lý Tự Trọng | Đà Nẵng | 2025–2026 | 12 | 2 | 4 | 3 | 7 / 10đ | 5 | [Nguồn](https://vndethi.com/de-giua-ky-1-vat-li-10-nam-2025-2026-truong-thpt-ly-tu-trong-da-nang/) |
| 8 | `vatli-10-de-08` | Trường THPT Lương Thế Vinh | TP.HCM | 2025–2026 | 16 | 3 | 0 | 3 | 7 / 10đ | 5 | [Nguồn](https://vndethi.com/de-cuoi-hoc-ki-1-vat-li-10-nam-2025-2026-truong-thpt-luong-the-vinh-tp-hcm/) |
| 9 | `vatli-10-de-09` | Trường THPT Gia Bình số 1 | Bắc Ninh | 2025–2026 | 20 | 2 | 0 | 1 | 7 / 10đ | 4 | [Nguồn](https://vndethi.com/de-giua-hoc-ki-1-vat-li-10-nam-2025-2026-truong-thpt-gia-binh-1-bac-ninh/) |
| 10 | `vatli-10-de-10` | Trường THPT Bình Chiểu | TP.HCM | 2025–2026 | 12 | 2 | 0 | 4 | 5 / 10đ | 2 | [Nguồn](https://vndethi.com/de-cuoi-hoc-ki-1-vat-li-10-nam-2025-2026-truong-thpt-binh-chieu-tp-hcm/) |

### Hóa học 10 (`dist/exams-chemistry-10.js`)

| STT | Mã đề | Trường THPT / Sở GD&ĐT | Tỉnh/TP | Năm học | P.I (MC) | P.II (Đ/S) | P.III (TLN) | P.IV (TL) | Tự động / Tổng | Hình SVG | Nguồn gốc (HTTP 200) |
|---:|---|---|---|---|---:|---:|---:|---:|---|---:|---|
| 1 | `hoahoc-10-de-01` | Trường THPT Quảng Trị | Quảng Trị | 2026–2027 | 16 | 2 | 4 | 3 | 7 / 10đ | 1 | [Nguồn](https://vndethi.com/de-giua-ki-1-hoa-hoc-10-nam-2026-2027-truong-thpt-quang-tri-quang-tri/) |
| 2 | `hoahoc-10-de-02` | Trường THPT Thuận Thành số 2 | Bắc Ninh | 2026–2027 | 12 | 2 | 4 | 3 | 7 / 10đ | 0 | [Nguồn](https://vndethi.com/de-giua-hoc-ki-1-hoa-hoc-10-nam-2026-2027-truong-thpt-thuan-thanh-2-bac-ninh/) |
| 3 | `hoahoc-10-de-03` | Trường THPT số 1 Ngô Gia Tự | Đắk Lắk | 2026–2027 | 16 | 2 | 4 | 3 | 7 / 10đ | 0 | [Nguồn](https://vndethi.com/de-giua-hoc-ki-1-hoa-hoc-10-nam-2026-2027-truong-thpt-so-1-ngo-gia-tu-dak-lak/) |
| 4 | `hoahoc-10-de-04` | Trường THPT Nguyễn Trãi | Đà Nẵng | 2025–2026 | 12 | 2 | 4 | 3 | 7 / 10đ | 2 | [Nguồn](https://vndethi.com/de-giua-hoc-ky-1-hoa-hoc-10-nam-2025-2026-truong-thpt-nguyen-trai-da-nang/) |
| 5 | `hoahoc-10-de-05` | Trường THPT Hướng Hóa | Quảng Trị | 2025–2026 | 16 | 2 | 4 | 3 | 7 / 10đ | 0 | [Nguồn](https://vndethi.com/de-giua-ky-1-hoa-hoc-10-nam-2025-2026-truong-thpt-huong-hoa-quang-tri/) |
| 6 | `hoahoc-10-de-06` | Trường THPT Lý Tự Trọng | Đà Nẵng | 2025–2026 | 12 | 2 | 4 | 3 | 7 / 10đ | 4 | [Nguồn](https://vndethi.com/de-giua-ky-1-hoa-hoc-10-nam-2025-2026-truong-thpt-ly-tu-trong-da-nang/) |
| 7 | `hoahoc-10-de-07` | Trường THPT Edison | Thái Nguyên | 2025–2026 | 8 | 2 | 2 | 2 | 6 / 10đ | 1 | [Nguồn](https://vndethi.com/de-giua-ky-1-hoa-hoc-10-nam-2025-2026-truong-thpt-edison-thai-nguyen/) |
| 8 | `hoahoc-10-de-08` | Trường THPT Lương Thế Vinh | TP.HCM | 2025–2026 | 20 | 2 | 0 | 3 | 7 / 10đ | 2 | [Nguồn](https://vndethi.com/de-cuoi-hoc-ki-1-hoa-hoc-10-nam-2025-2026-truong-thpt-luong-the-vinh-tp-hcm/) |
| 9 | `hoahoc-10-de-09` | Trường THPT Gio Linh | Quảng Trị | 2024–2025 | 20 | 2 | 0 | 2 | 7 / 10đ | 1 | [Nguồn](https://vndethi.com/de-giua-ki-1-hoa-hoc-10-nam-2024-2025-truong-thpt-gio-linh-quang-tri/) |
| 10 | `hoahoc-10-de-10` | Trường THPT Bình Chiểu | TP.HCM | 2025–2026 | 12 | 2 | 0 | 4 | 5 / 10đ | 3 | [Nguồn](https://vndethi.com/de-cuoi-hoc-ki-1-hoa-hoc-10-nam-2025-2026-truong-thpt-binh-chieu-tp-hcm/) |


---

## 4. Danh sách câu hỏi có hình vẽ minh họa inline SVG (79 hình)

### Toán 10 (`dist/exams-math-10.js`)

- **`toan-10-de-01`** (Trường THPT Hùng Vương, 2 hình): P.I Câu 3, P.IV Câu 3
- **`toan-10-de-02`** (Trường THPT Hướng Hóa, 2 hình): P.I Câu 8, P.IV Câu 4
- **`toan-10-de-03`** (Trường THPT Thuận Thành số 2, 2 hình): P.I Câu 9, P.III Câu 2
- **`toan-10-de-04`** (Trường THPT số 1 Lê Hồng Phong, 2 hình): P.II Câu 1, P.III Câu 1
- **`toan-10-de-05`** (Trường THPT Lê Quý Đôn, 3 hình): P.I Câu 9, P.II Câu 2, P.IV Câu 3
- **`toan-10-de-06`** (Trường THPT Khương Đình, 1 hình): P.III Câu 3
- **`toan-10-de-07`** (Trường THPT Nguyễn Hữu Tiến, 1 hình): P.III Câu 4

### Vật lý 10 (`dist/exams-physics-10.js`)

- **`vatli-10-de-01`** (Trường THPT số 1 Lê Hồng Phong, 8 hình): P.I Câu 1, P.I Câu 6, P.I Câu 9, P.II Câu 3, P.III Câu 2, P.III Câu 3, P.III Câu 5, P.III Câu 6
- **`vatli-10-de-02`** (Trường THPT Ngô Gia Tự, 4 hình): P.I Câu 5, P.I Câu 15, P.II Câu 3, P.II Câu 4
- **`vatli-10-de-03`** (Trường THPT Thống Nhất A, 9 hình): P.I Câu 2, P.I Câu 11, P.I Câu 12, P.I Câu 15, P.II Câu 1, P.II Câu 2, P.II Câu 4, P.III Câu 3, P.III Câu 4
- **`vatli-10-de-04`** (Trường THPT Thuận Thành số 2, 4 hình): P.I Câu 10, P.I Câu 12, P.II Câu 2, P.III Câu 4
- **`vatli-10-de-05`** (Trường THPT Nguyễn Trãi - Hội An, 7 hình): P.I Câu 5, P.I Câu 12, P.II Câu 1, P.II Câu 2, P.III Câu 2, P.III Câu 3, P.IV Câu 2
- **`vatli-10-de-06`** (Trường THPT Hướng Hóa, 4 hình): P.I Câu 4, P.I Câu 16, P.II Câu 2, P.III Câu 2
- **`vatli-10-de-07`** (Trường THPT Lý Tự Trọng, 5 hình): P.I Câu 4, P.II Câu 1, P.III Câu 2, P.III Câu 3, P.IV Câu 1
- **`vatli-10-de-08`** (Trường THPT Lương Thế Vinh, 5 hình): P.I Câu 4, P.I Câu 12, P.II Câu 1, P.II Câu 2, P.IV Câu 3
- **`vatli-10-de-09`** (Trường THPT Gia Bình số 1, 4 hình): P.I Câu 1, P.I Câu 20, P.II Câu 1, P.II Câu 2
- **`vatli-10-de-10`** (Trường THPT Bình Chiểu, 2 hình): P.II Câu 2, P.IV Câu 2

### Hóa học 10 (`dist/exams-chemistry-10.js`)

- **`hoahoc-10-de-01`** (Trường THPT Quảng Trị, 1 hình): P.I Câu 6
- **`hoahoc-10-de-04`** (Trường THPT Nguyễn Trãi, 2 hình): P.I Câu 1, P.III Câu 4
- **`hoahoc-10-de-06`** (Trường THPT Lý Tự Trọng, 4 hình): P.I Câu 7, P.I Câu 12, P.II Câu 2, P.III Câu 1
- **`hoahoc-10-de-07`** (Trường THPT Edison, 1 hình): P.IV Câu 2
- **`hoahoc-10-de-08`** (Trường THPT Lương Thế Vinh, 2 hình): P.I Câu 1, P.II Câu 2
- **`hoahoc-10-de-09`** (Trường THPT Gio Linh, 1 hình): P.I Câu 19
- **`hoahoc-10-de-10`** (Trường THPT Bình Chiểu, 3 hình): P.I Câu 3, P.II Câu 1, P.IV Câu 3


---

## 5. Kết quả kiểm duyệt độc lập & Tự sửa lỗi (P0/P1)

Mỗi môn đã được một luồng subagent độc lập kiểm duyệt chéo toàn bộ đáp án, phép tính, cú pháp KaTeX và hình học SVG:

- **Toán 10 (Independent Auditor):** Xác minh 120 MC / 88 ý Đúng-Sai / 41 Trả lời ngắn / 33 Tự luận / 2.361 biểu thức KaTeX. Phát hiện và sửa **4 lỗi căn chỉnh hình học SVG** (`toan-10-de-01` MC #3 đường thẳng bờ lệch giao điểm; `toan-10-de-02` MC #8 đường đứt nét & miền gạch sọc lệch hệ số góc; `toan-10-de-04` TF #1 hai đường thẳng không cắt đúng đỉnh $(-1;-2)$; `toan-10-de-06` Short #3 cung góc $38^\circ$ vượt tia $BD$) + hiệu đính lỗi in đáp án trường gốc ở `toan-10-de-01` MC #5 ($\max(2x+3y)=12$).
- **Vật lý 10 (Independent Auditor):** Xác minh 151 MC / 100 ý Đúng-Sai / 34 Trả lời ngắn / 18 Tự luận / 1.346 biểu thức KaTeX. Phát hiện và sửa **5 lỗi SVG** (gỡ 4 lỗi tô màu lộ đáp án trên đồng hồ hiện số/đồ thị ở `vatli-10-de-01` MC #1 & Short #5, `vatli-10-de-02` MC #5, `vatli-10-de-04` MC #12; chỉnh chuẩn góc $45^\circ$ ở `vatli-10-de-03` MC #11) + hiệu đính lỗi in đáp án nguồn ở `de-06` TF 2a, `de-07` MC #11, `de-09` TF 21–22.
- **Hóa học 10 (Independent Auditor):** Xác minh 144 MC / 80 ý Đúng-Sai / 26 Trả lời ngắn / 29 Tự luận / 1.392 biểu thức KaTeX. Phát hiện và sửa **1 lỗi cắt nhãn SVG** công thức cấu tạo Ethyl acetate & *tert*-butylamine ở `hoahoc-10-de-10` Essay #3 + hiệu đính lỗi in đáp án nguồn ở `hoahoc-10-de-05` TF 2b và `hoahoc-10-de-07` TF 2b & Short #2.

---

## 6. Kết quả toàn bộ bộ kiểm thử tự động & Trình duyệt thật

| Hạng mục kiểm thử | Kết quả | Chi tiết xác minh |
|---|---|---|
| Kiểm tra cú pháp toàn bộ `dist/*.js` & `npm run check` | **PASS 100%** | 0 lỗi cú pháp JS |
| `node test-30-exams-integrity.cjs` | **PASS 100%** | 30 đề (10/10/10), 3 môn, 0 ảnh, 0 trùng lặp, 0 lỗi KaTeX (`throwOnError: true`), 79 SVG hợp lệ, `scoreExam` đúng 0 & điểm tối đa 30/30 đề, `HISTORY_EPOCH` PASS |
| `node test-runtime-exams.cjs` | **PASS 100%** | Nạp đúng 30 đề runtime, 0 câu hỏi tự sinh |
| `node test-e2e-review.cjs` | **PASS 100%** | Chấm điểm, hiển thị kết quả, bộ lọc câu sai & lời giải PASS trên cả 3 môn |
| `node test-auth-and-admin.cjs` | **PASS 100%** | 5/5 test bảo mật đăng nhập & phân quyền Admin PASS (đã cô lập `fetch`) |
| Kiểm tra URL nguồn thật trực tuyến | **PASS 30/30** | 10/10 `toanmath.com` + 20/20 `vndethi.com` trả về HTTP 200 OK |
| Headless Chrome Desktop `1440px` (Light & Dark) | **PASS 100%** | Render đủ 30/30 đề: **2.618 node KaTeX (0 `.katex-error`)**, toàn bộ SVG trong phòng thi hiển thị sắc nét, 0 `<img>`, 0 tràn ngang, 0 JS exception |
| Headless Chrome Mobile `375px` (Light & Dark) | **PASS 100%** | 0 tràn ngang, thanh điều khiển phòng thi & SVG co giãn chuẩn |
| E2E chấm tự động trên Chrome thật | **PASS 100%** | `toan-10-de-04` → `10 / 10 điểm`, `vatli-10-de-01` → `10 / 10 điểm`, `hoahoc-10-de-01` → `7 / 7 điểm` (chế độ tự luận nháp) |

---

## 7. Trạng thái Git

- Toàn bộ thay đổi được phát triển và kiểm chứng trên worktree `.worktrees/reset-30-real-exams` (nhánh `reset-30-real-exams`).
- Sau khi toàn bộ test PASS 100%, đã commit theo chuẩn Conventional Commits, merge vào `main`, chạy lại bộ test trên `main`, dọn sạch worktree và đẩy lên `origin/main`.
