# PRODUCT.md — Lớp học Tổ hợp Tin (Phòng Luyện Thi Lớp 10)

## Product Truth
- **What it is:** A static, zero-build Vietnamese exam-practice web application (`dist/`) for 10th-grade Informatics-track (Tổ hợp Tin) high school students.
- **Core purpose:** Help students practice GDPT 2018 midterm/semester exams across 6 active subjects (Toán, Vật lý, Hóa học, Tiếng Anh, Công nghệ nông nghiệp, Lịch sử; Tin học upcoming), review formulas in a structured handbook, track personal history, and stay motivated through classroom ranking and live study presence.
- **Primary mode:** **Operate** (exam taking, catalog filtering, handbook lookup, admin class stats) with **Read** clarity inside exam questions, KaTeX math formulas, and study notes.

## Users
1. **Học sinh lớp 10 (Primary — Mobile & Desktop):** Practices 45–90 minute exams (often at night on a phone or laptop), checks wrong answers immediately, studies trap boxes in Sổ tay, and watches classroom ranking / live peers for motivation.
2. **Giáo viên / Quản trị viên lớp (Secondary — Desktop):** Monitors class completion, filters individual student attempts by subject, reviews student answers/essays, and manages student accounts via Firebase sync.

## Hard Product Constraints
- Pure static HTML/CSS/vanilla JS in `dist/` (no build step, no frontend framework).
- Keep all existing exam data, answer keys, GDPT 2018 scoring (`scoring.js`), Firebase Realtime Database sync (`auth.js`, `leaderboard.js`, `exam-presence.js`), draft autosave, pause/stop exam controls, KaTeX rendering, AI essay grading (`ai-grading.js`), and history/essay review intact.
- Preserve all 6 active subjects + Tin học placeholder + Bảng xếp hạng (`#ranking`) + live exam presence.
- All UI copy in natural, concise Vietnamese.
