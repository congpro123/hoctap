# Overnight 30 Real Exams Reset Implementation Plan

> **For agentic workers:** Autonomous overnight execution authorized by user override. Follow subagent-driven-development + dispatching-parallel-agents without stopping for approval gates.

**Goal:** Completely wipe all legacy exams and exam history across `lop-hoc-to-hop-tin` (`dist/`), restrict the platform UI to exactly 3 subjects (**Toán 10**, **Vật lý 10**, **Hóa học 10**), and populate exactly **30 real, verbatim, 100% text + KaTeX + inline-SVG exams** (10 per subject) digitized directly from verified 2024–2027 Vietnamese THPT official school exam PDFs (`toanmath.com` & `vndethi.com`).

**Architecture:** Replace 18 legacy exam script files loaded by `dist/index.html` with 3 clean standalone data modules (`dist/exams-math-10.js`, `dist/exams-physics-10.js`, `dist/exams-chemistry-10.js`), remove legacy paper/PDF-image exam paths and `dedup.js` synthetic replacements, trim subject registries and handbooks to the 3 active subjects while preserving all redesign UI/UX features (`tokens.css`, `app.css`, auth, admin stats, focus mode, timer, draft autosave, review), and enforce a client-side `HISTORY_EPOCH = '2026-12-16-reset-30'` migration + timestamp cutoff across `auth.js`, `app.js`, `leaderboard.js`, and `exam-presence.js`.

**Tech Stack:** Static Vanilla JS + HTML + CSS (`dist/`), KaTeX (`dist/vendor/katex/` + `node_modules/katex`), inline `<svg viewBox="...">` figures, Node.js test scripts (`.cjs`), Python (`pymupdf`) for offline PDF extraction/rendering into scratch, headless Chrome/Edge for visual verification.

**Spec:** User overnight prompt (`2026-12-15`) with all decisions locked upfront.

## Global Constraints

- Exactly 30 exams total: 10 Math (`toan-10-de-01`..`toan-10-de-10`), 10 Physics (`vatli-10-de-01`..`vatli-10-de-10`), 10 Chemistry (`hoahoc-10-de-01`..`hoahoc-10-de-10`), 0 exams from any other subject.
- 100% real Vietnamese THPT / Sở GD&ĐT exams (GDPT 2018 Grade 10); verbatim stems, options, numbers, and official answer keys — zero fabricated or synthetic questions.
- Every exam has `source: { school, province, year, url, note }` with real school/province/year and reachable 200-OK URL.
- 0 duplicate questions across all 30 exams.
- 0 image-based exam pages (`originalPdf`, `paperExam`, `paperBase`, `<img` tags in exam data = 0).
- 100% clean LaTeX/KaTeX formatting (`$...$` / `$$...$$`, properly escaped `\\` in JS strings) verified with `katex.renderToString(..., { throwOnError: true })`.
- Original exam figures (graphs, coordinate systems, triangles, Venn diagrams, mass spectra, orbital boxes, tables) recreated faithfully via inline `<svg viewBox="...">` (or semantic `.source-exam-table` HTML tables) inside `.exam-figure`, crisp in both Light and Dark mode.
- Exact `mcUnit`, `shortUnit`, `minutes` (and `essayPoints` if original exam includes essay) declared per exam so `scoreExam()` returns exact max score for full correct answers and `0` for blank answers.
- Preserve redesign UI (`tokens.css`, `app.css`), login/Admin security, exam focus mode, pause/stop/submit modals, draft persistence, and review tabs; keep `/users` accounts intact while wiping all old exam history.
- Work inside `.worktrees/reset-30-real-exams` on branch `reset-30-real-exams`; merge to `main` and push only if 100% tests pass.

## Review Focus

1. Double-backslash escaping in JS strings (`\\frac`, `\\sqrt`, `\\vec`, `\\le`, `\\ge`, `\\in`, `\\cdot`, `\\text{...}`) so KaTeX never sees mangled `\f`, `\t`, `\r`, `\b`, `\n` control characters.
2. Answer key alignment: every MC `correctIndex` (0..3), TF boolean (`true`/`false`), and Short numeric/text `answer` matches both the official PDF answer key AND the detailed explanation, and passes `shortCorrect()`.
3. Subject index consistency after reducing `subjects` from 7 to 3 (`0: math`, `1: physics`, `2: chemistry`): sidebar links, CSS `[data-subjectto]`/`[data-subject]` colors, `#subject-0/1/2` hash routing, `home()`, `catalog()`, `tiles()`, `handbook.js`, and `auth.js` admin drilldown filters.
4. Dark mode visibility of inline SVGs: `.exam-figure` provides high-contrast surface/colors so dark strokes/labels never disappear on dark backgrounds.
5. History wipe completeness: `HISTORY_EPOCH = '2026-12-16-reset-30'` clears old `hoctap-results` & `hoctap-draft` on first load without deleting `hoctap-users` or `hoctap-current-user`; Firebase RTDB 401 status clearly handled & documented.

---

## Tasks

### Task 1: Platform Cleanup, 3-Subject UI Refactor & History Epoch Migration
**Files:**
- Modify: `dist/index.html`, `dist/app.js`, `dist/ui-upgrades.js`, `dist/auth.js`, `dist/scoring.js`, `dist/leaderboard.js`, `dist/exam-presence.js`, `dist/handbook.js`, `dist/app.css`
- Remove from `dist/index.html` (and delete obsolete exam/handbook files in `dist/`): `extra-exams.js`, `math-exams.js`, `supplied_exams.js`, `chemistry-illustrative-02.js`, `agriculture-exams.js`, `math-le-loi-146.js`, `math-dak-lak-1001.js`, `math-le-loi-102.js`, `physics-dong-ha-1004.js`, `physics-paper-exams.js`, `history-midterm-hard-bank.js`, `history-midterm-exams.js`, `history-midterm-advanced.js`, `physics-katex-overrides.js`, `original-pdf-exams.js`, `math10-new-exams.js`, `math10-provincial-upgrade.js`, `math10-provincial-hardening.js`, `legacy_dong_ha.js`, `dedup.js`, `handbook-history.js`, `handbook-agriculture.js`, `handbook-english.js`, `english-exams.js` (if tracked)
- Load instead: `exams-math-10.js`, `exams-physics-10.js`, `exams-chemistry-10.js`
- **Interfaces:** `window.examsMath10`, `window.examsPhysics10`, `window.examsChemistry10` combined into `exams` in `dist/app.js`.

### Task 2 (Parallel Stream A): Digitize 10 Real Math 10 Exams (`dist/exams-math-10.js`)
- Extract & verify 10 distinct real THPT Math 10 exams (2026–2027) from verified `toanmath.com` PDFs (prioritizing pure 3-part auto-graded exams first).
- Inspect pages with figures/equations visually via rendered scratch PNGs; reconstruct every diagram accurately in inline `<svg viewBox="...">`.
- Export `window.examsMath10` with IDs `toan-10-de-01`..`toan-10-de-10`.

### Task 3 (Parallel Stream B): Digitize 10 Real Physics 10 Exams (`dist/exams-physics-10.js`)
- Extract & verify 10 distinct real THPT Physics 10 exams (2024–2027) from verified `vndethi.com` PDFs.
- Reconstruct all `d-t`, `v-t`, vector, route, measurement, and circuit/dynamics diagrams accurately in inline `<svg viewBox="...">`.
- Export `window.examsPhysics10` with IDs `vatli-10-de-01`..`vatli-10-de-10`.

### Task 4 (Parallel Stream C): Digitize 10 Real Chemistry 10 Exams (`dist/exams-chemistry-10.js`)
- Extract & verify 10 distinct real THPT Chemistry 10 exams (2024–2027) from verified `vndethi.com` PDFs.
- Reconstruct all mass spectra (MS), atomic shell diagrams, orbital boxes, and periodic table excerpts accurately in inline `<svg viewBox="...">` or `.source-exam-table`.
- Export `window.examsChemistry10` with IDs `hoahoc-10-de-01`..`hoahoc-10-de-10`.

### Task 5: Independent Answer, KaTeX & SVG Verification Audits (Per Subject)
- Dispatch independent verification subagents to cross-check all 30 exams against their source PDFs/official keys, KaTeX parsing, SVG accuracy, and mathematical/scientific correctness.

### Task 6: TDD Automated Integrity Suite & Legacy Test Updates
- Create `test-30-exams-integrity.cjs` enforcing every single completion criterion (count=30, 10/10/10, 0 other subjects, 0 images/paperExam/originalPdf, 30 valid URLs, 0 duplicate questions, 0 KaTeX parse errors via `node_modules/katex`, valid inline SVGs, `scoreExam` max & zero proof, `shortCorrect` proof, `HISTORY_EPOCH` localStorage wipe proof).
- Update `test-runtime-exams.cjs`, `test-e2e-review.cjs`, and verify `test-auth-and-admin.cjs`.

### Task 7: Real Browser Visual & E2E Verification + Code Review + Merge/Push + Report
- Serve `dist/` locally and run headless Chrome checks at Desktop `1440px` & Mobile `375px` in both Light & Dark Mode: verify login, 3-subject home/catalog/handbook/history/ranking, KaTeX rendering (0 `.katex-error`), SVG rendering (non-zero bounding boxes, no overflow), auto-scoring on real submit.
- Run full diff review, fix any P0/P1 findings, commit cleanly with Conventional Commits, merge `reset-30-real-exams` into `main`, remove worktree, push `origin main`, and write `docs/overnight-30-exams-report.md`.
