# UI Redesign Implementation Plan — Góc Học Nhóm Năng Động

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (or `dispatching-parallel-agents` for independent screen tasks) and `safe-refactor` to implement this plan task-by-task on branch `redesign-ui`. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 4-layer stitched Volt/Tabler/legacy-purple UI in `dist/` with a unified, anti-slop "Góc Học Nhóm Năng Động" design system (Light + Dark mode, 6 harmonious subjects, focus-mode exam room, zero-bug mobile experience) while keeping 100% of exam data, scoring, Firebase sync, and tests intact.

**Architecture:** Remove `vendor/volt/volt.css` (502 KB) and consolidate `style.css` + `design-refresh.css` + `volt-theme.css` into two clean files: `dist/tokens.css` (all Light/Dark + 6-subject semantic variables) and `dist/app.css` (complete unified layout, components, responsive breakpoints, print/a11y rules). Update HTML templates across `index.html`, `ui-upgrades.js`, `app.js`, `auth.js`, `scoring.js`, `leaderboard.js`, and `handbook.js` strictly at the presentation/UI-bug layer without altering any exam content, answer keys, or scoring math.

**Tech Stack:** Static HTML5, CSS Custom Properties, Vanilla ES6 JS, KaTeX, Tabler SVG Icons (`dist/vendor/tabler/icons/`), Google Fonts (`Be Vietnam Pro`, `JetBrains Mono`), Node.js verification scripts (`test-runtime-exams.cjs`, `test-e2e-review.cjs`, `test-auth-and-admin.cjs`), Impeccable CLI detector & screenshot checker.

**Spec:** [`DESIGN.md`](../../../DESIGN.md) and [`PRODUCT.md`](../../../PRODUCT.md)

## Global Constraints
- Static HTML/CSS/JS only in `dist/` — no build tools, no frameworks.
- Keep all 6 active subjects (Toán, Vật lý, Hóa học, Tiếng Anh, Công nghệ NN, Lịch sử) + Tin học placeholder + Bảng xếp hạng (`#ranking`) + live exam presence (`exam-presence.js`).
- Zero violet/purple anywhere in UI chrome; zero emoji/Unicode glyphs as icons; zero kicker/eyebrow labels above headings; zero one-sided accent bars on rounded boxes; zero `Inter` font.
- Minimum functional text size `12px`; WCAG AA contrast ≥4.5:1 (body) and ≥3:1 (large/UI) in both Light and Dark modes; touch targets ≥44×44px on mobile.
- Never modify exam question data, answer keys, or student score calculation logic (`scoreExam`, `shortCorrect`, Firebase paths).
- Standardized Vietnamese orthography everywhere: `Hóa học`, `Vật lý`, `Học kì I`, `ký tự`.

## Review Focus
1. **Mid-exam navigation timer leak (`F2`):** Leaving an active exam via sidebar or hash change must prompt/pause and clear `ticker` so it never silently auto-submits on another screen.
2. **Mobile 375px & Tablet 768px zero horizontal overflow (`F6`, `F9`, `F19`):** Topbar, Auth Modal, Exam Room (including KaTeX equations & paper exam images), and Admin table must never clip or scroll horizontally at `375px` or `768px`.
3. **Vietnamese IME in Handbook & Admin search (`F10`, `F12`):** Typing Vietnamese Telex/VNI accents in Handbook search or Admin student search must filter DOM smoothly without destroying input focus or re-fetching Firebase.
4. **Full `#ranking` reload & "Đổi tài khoản" modal (`F3`, `F5`, `F4`):** Reloading `#ranking` must stay on Leaderboard; clicking "Đổi tài khoản" in History must open the Login tab (never blank); `.auth-error-msg` must be hidden when empty.
5. **Existing automated tests & essay/history persistence:** `node test-runtime-exams.cjs`, `node test-e2e-review.cjs`, and `node test-auth-and-admin.cjs` must all pass 100% with zero regressions.

---

### Task 1: Create Isolated Worktree & Baseline Test Check

**Files:**
- Worktree branch: `redesign-ui` (created via `git worktree add` or isolated branch per `using-git-worktrees`)
- Verify: `test-runtime-exams.cjs`, `test-e2e-review.cjs`, `test-auth-and-admin.cjs`

**Interfaces:**
- Produces: Clean `redesign-ui` git branch/worktree ready for parallel edits.

- [ ] **Step 1:** Create branch/worktree `redesign-ui` from current HEAD without touching `main`.
- [ ] **Step 2:** Run `node test-runtime-exams.cjs`, `node test-e2e-review.cjs`, `node test-auth-and-admin.cjs` to establish baseline pass status.
- [ ] **Step 3:** Copy/verify required Tabler SVG icons in `dist/vendor/tabler/icons/` (ensure `trophy.svg`, `sun.svg`, `moon.svg`, `menu-2.svg`, `x.svg`, `flag.svg`, `clock.svg`, `users.svg`, `player-pause.svg`, `player-stop.svg`, `check.svg`, `alert-circle.svg`, `book-2.svg`, `home.svg`, `layout-grid.svg`, `history.svg`, `chart-bar.svg`, `search.svg`, `arrow-right.svg`, `chevron-down.svg`, `log-out.svg`, `user.svg` exist; generate clean 2px-stroke Tabler-compatible SVGs locally for any missing icon).

---

### Task 2: Design Tokens, Theme Engine & Unified CSS Foundation

**Files:**
- Create: `dist/tokens.css`
- Create: `dist/app.css`
- Modify: `dist/index.html` (replace 4 CSS links with `katex.min.css`, Google Fonts `Be Vietnam Pro` + `JetBrains Mono`, `tokens.css`, `app.css`; add skip link, mobile drawer toggle, theme toggle button, clean Tabler SVG nav icons, remove raw `🏆` emoji)

**Interfaces:**
- Produces:
  - CSS custom properties in `dist/tokens.css` for `:root` (Light) and `[data-theme="dark"]` (Dark) + `[data-subject="..."]` ink/tint pairs.
  - `window.themeManager = { get(), set(mode), toggle(), init() }` (inline or small helper in `app.js` initialized before paint via tiny inline `<script>` in `<head>` to prevent flash of wrong theme).
  - Unified responsive shell classes: `.shell`, `.sidebar`, `.sidebar-backdrop`, `.topbar`, `.mobile-menu-btn`, `.theme-toggle-btn`, `.exam-focus-mode`, `.btn-primary`, `.btn-secondary`, `.btn-icon`, `.auth-error-msg:empty { display: none; }`.

- [ ] **Step 1:** Write `dist/tokens.css` implementing all Section 2–4 tokens from `DESIGN.md` (Light + Dark + 6 subjects + typography + spacing + radii + z-index scale).
- [ ] **Step 2:** Write `dist/app.css` replacing `style.css`, `volt.css`, `design-refresh.css`, and `volt-theme.css` — covering shell, sidebar drawer (`≤1024px`), topbar (`60px`, zero 768px wrap bug), Home, Catalog, Exam Room (desktop + mobile sticky bottom bar + focus mode), Result/Review, History, Leaderboard, Handbook, Auth Modal, Admin Stats, KaTeX overflow protection, `:focus-visible`, and `prefers-reduced-motion`.
- [ ] **Step 3:** Update `dist/index.html` with clean semantic landmarks, skip link, anti-FOUT theme initializer script, `Be Vietnam Pro` + `JetBrains Mono` fonts, Tabler SVG icons (fixing `F1`), mobile menu toggle button, and theme toggle button.
- [ ] **Step 4:** Verify `impeccable detect --json dist/index.html` shows zero `overused-font`, zero `ai-color-palette`, zero `dark-glow`, zero `undersized-ui-text`, and zero `low-contrast` on static markup.
- [ ] **Step 5:** Commit with `caveman-commit`.

---

### Task 3: Home, Catalog, Subject Navigation & History (`dist/ui-upgrades.js`)

**Files:**
- Modify: `dist/ui-upgrades.js`

**Interfaces:**
- Consumes: `tokens.css`, `app.css`, `window.auth`, `exams`, `subjects`, `saved()`, `window.renderLeaderboardView`.
- Produces: Clean `home()`, `catalog(index)`, `card(e)`, `tiles()`, `history()`, `reviewPast(index)`, and fixed hash router including `#ranking`.

- [ ] **Step 1:** Redesign `home()` in `dist/ui-upgrades.js`: remove cliché copy & card soup (`F20`), add optional "Tiếp tục bài đang làm" draft banner when `localStorage['hoctap-draft']` exists, compact 3-stat strip, 6-subject progress grid (showing `đã làm / tổng đề` progress bar per subject), compact Top 3 Leaderboard preview widget (competitive motivation!), and 4 featured exams.
- [ ] **Step 2:** Redesign `card(e)` and `catalog(index)`: remove raw emojis (`👥`, `📖`), use Tabler SVG icons, clean subject pill colored via `[data-subject]`, unified filter pills, instant search toolbar, and clean empty state.
- [ ] **Step 3:** Fix `#ranking` reload routing (`F3`) in `ui-upgrades.js` hash router.
- [ ] **Step 4:** Fix `history()` `"Đổi tài khoản"` button (`F5`) to call `window.auth.openModal('login')` and clean up History item cards & `reviewPast` layout (replacing emoji icons with SVG).
- [ ] **Step 5:** Standardize Vietnamese orthography (`Hóa học`, `Vật lý`, `Học kì I`, `F22`).
- [ ] **Step 6:** Commit with `caveman-commit`.

---

### Task 4: Exam Room (Focus Mode + Mobile Bar + Flagging + Scoring Fixes) & Result View (`dist/app.js`, `dist/scoring.js`)

**Files:**
- Modify: `dist/app.js`
- Modify: `dist/scoring.js`

**Interfaces:**
- Consumes: `tokens.css`, `app.css`, `scoreExam`, `shortCorrect`, `window.aiGrading`.
- Produces: Focus-mode exam shell (`body.exam-focus-mode`), mobile sticky exam bar, full Parts I–IV question jump map with question flagging (`flaggedQuestions` Set), plain-Vietnamese essay mode labels, guarded mid-exam navigation, unified `Esc`-dismissible accessible modals, and consistent scoring breakdown.

- [ ] **Step 1:** Add `exam-focus-mode` toggle on `body` when entering/leaving `renderExam()` and add mid-exam navigation guard (`F2`): intercept sidebar/hash navigation while `activeExam && !activeExam.originalPdf` with a clean modal ("Tạm dừng & rời đi / Ở lại làm bài") and always `clearInterval(ticker)` on exit.
- [ ] **Step 2:** Upgrade `renderExam()` in `dist/app.js`:
  - Render full jump map covering **Phần I, II, III, IV** (`F7`), plus a **"Đánh dấu xem lại"** toggle button on each question (amber flag state in both card and jump map).
  - Add **sticky mobile exam bar** (`#mobile-exam-bar`) showing live timer, progress, "Bảng câu" sheet toggle, and "Nộp bài" (`F6`).
  - Replace cryptic `C1`/`C2` labels (`F13`) with `"Nhập bài để AI chấm"` and `"Làm ra giấy (tự đối chiếu)"`.
  - Remove hardcoded `(0,5đ/câu)` and `3,0 điểm` strings (`F8`) by reading `e.shortUnit` / `e.essayPoints`.
  - Include blank AI-graded essays in pre-submit warning (`F18`) and replace native `window.confirm()` (`F15`) with an accessible in-app submit confirmation modal.
- [ ] **Step 3:** Upgrade `renderResult()` in `dist/app.js` and `dist/scoring.js`:
  - Add `"Chỉ câu sai / Tất cả câu"` filter tabs directly in `renderResult()` (`F18`), matching `reviewPast()`.
  - Only render Part I/II/III/IV pills in `.score-breakdown` when that part has `length > 0` (`F8`).
  - Add `role="dialog" aria-modal="true"` and `Esc` key handler to Pause, Stop, and Submit modals (`F14`).
- [ ] **Step 4:** Add sidebar mobile drawer toggle + theme toggle wiring in `dist/app.js` (single delegated listener, zero listener leaks).
- [ ] **Step 5:** Run `node test-runtime-exams.cjs` and `node test-e2e-review.cjs` to confirm 100% pass.
- [ ] **Step 6:** Commit with `caveman-commit`.

---

### Task 5: Auth, Admin Stats, Leaderboard & Handbook Polish (`dist/auth.js`, `dist/leaderboard.js`, `dist/handbook.js`)

**Files:**
- Modify: `dist/auth.js`
- Modify: `dist/leaderboard.js`
- Modify: `dist/handbook.js`

**Interfaces:**
- Consumes: `tokens.css`, `app.css`, `window.auth`, `CloudDB`, `handbookData`.
- Produces: Bug-free Auth modal (with `Esc`, hidden empty errors, normalized `openModal`, accurate student-registration copy), local-filter Admin search with `Lịch sử` tab + modal forms replacing `prompt()`, crisp SVG Leaderboard, and IME-safe Handbook defaulting to Toán 10.

- [ ] **Step 1 (`dist/auth.js`):**
  - Normalize `openModal(initialTab)` so `'switch'` defaults to `'login'` (`F5`); add `role="dialog" aria-modal="true"` + `Esc` dismiss (`F14`); fix `renderTopBarUser` document click listener leak (`F14`); add `role="alert"` on `.auth-error-msg` (`F4`); fix button copy to `"Tạo tài khoản học sinh mới"` (`F21`).
  - Fix `refreshCurrentView()` to handle `#ranking` (`F3`).
  - Fix Admin student search (`F10`) to filter rendered table rows client-side without re-fetching Firebase or losing input focus.
  - Add `Lịch sử` (`history`) filter tab in Admin drilldown (`F11`) and include Part IV essay count in `renderStudentReview` breakdown (`F8`).
  - Replace chained `window.prompt()` for adding student / changing password (`F15`) with clean inline modal forms, and push password updates to `CloudDB`.
- [ ] **Step 2 (`dist/leaderboard.js`):**
  - Replace raw emojis (`🏆`, `🥇`, `🥈`, `🥉`, `🔴`) with clean Tabler SVG icons & crisp numeric rank badges (`#1`, `#2`, `#3` in warm amber/silver/bronze tones) and remove purple/indigo accents.
- [ ] **Step 3 (`dist/handbook.js`):**
  - Default `'all'` to `'math'` (or last visited subject in `sessionStorage`) instead of `'agriculture'` (`F11`).
  - Add `history: 'LS'` monogram (`F22`), call `setNav('handbook')` (`F23`), and remove inline white-on-translucent styles.
  - Fix Vietnamese IME bug (`F12`): debounce search (`180ms`) and re-render only `.handbook-content-area` without replacing `#handbookSearchInput`.
- [ ] **Step 4:** Run `node test-auth-and-admin.cjs` to confirm 100% pass.
- [ ] **Step 5:** Commit with `caveman-commit`.

---

### Task 6: Verification, Browser Screenshots (Before/After) & Code Review

**Files:**
- Artifacts: `docs/redesign-shots/after/{desktop-1440,tablet-768,mobile-375,dark-1440,exam-desktop,exam-mobile}.png`

- [ ] **Step 1:** Run full test suite:
  - `node test-runtime-exams.cjs`
  - `node test-e2e-review.cjs`
  - `node test-auth-and-admin.cjs`
- [ ] **Step 2:** Run `impeccable detect --json dist/index.html` and live URL detector at `1280×800` and `390×844` (plus `design-taste-frontend` consistency/copy checks where applicable for an Operate app). Fix any remaining contrast, overflow, or slop findings.
- [ ] **Step 3:** Capture AFTER screenshots at `1440px`, `768px`, and `375px` (Light + Dark + Exam Room) into `docs/redesign-shots/after/`, inspect every screenshot visually, and fix any visual defects.
- [ ] **Step 4:** Run `requesting-code-review` → `receiving-code-review` on the full `redesign-ui` diff.
- [ ] **Step 5:** Present Before/After audit comparison + screenshots and run `finishing-a-development-branch` to ask user whether to merge into `main` or create a PR.
