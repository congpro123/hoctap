# DESIGN.md — Góc Học Nhóm Năng Động (Crisp Tactile Study Club)

> **Design Direction:** Hướng B — Crisp Tactile Study Club  
> **Target Product:** `lop-hoc-to-hop-tin` (Phòng luyện thi lớp 10 · 6 môn hoạt động + Sổ tay + Bảng xếp hạng + Thống kê lớp)  
> **Surface Mode:** Operate + Read (High-clarity exam room & motivated classroom workspace)

---

## 1. Visual World & Anti-Slop Principles

The interface feels like a crisp, well-lit study club workspace built specifically for Vietnamese 10th-grade students: energetic enough to encourage completing one more exam, calm enough to read 40 questions and KaTeX formulas without eye strain in both daylight and late-night sessions.

### Strict Anti-Slop Bans (Enforced by `impeccable` + `design-taste-frontend`)
- **Zero violet/purple/lavender** anywhere in UI chrome, accents, avatars, or gradients.
- **Zero emoji or raw Unicode glyphs as UI icons.** Every icon uses a single consistent 2px-stroke Tabler SVG icon (`dist/vendor/tabler/icons/`).
- **Zero kicker/eyebrow labels above headings** (no `.eyebrow` or `.page-pretitle` above `<h1>`/`<h2>`).
- **Zero one-sided colored accent bars** (`border-left: 4px solid ...`) on rounded cards or banners. Use a full subtle border, gentle semantic tint, or leading SVG icon.
- **Zero nested cards** (max 2 container levels deep) and **zero blurry drop-shadow soup**. Elevation is declared once: clean `1px` structural borders for surfaces, plus a signature `2px` solid tactile bottom edge on primary buttons and interactive exam choices.
- **Zero `Inter` or generic system-only display typography.** Use `Be Vietnam Pro` (crafted for Vietnamese diacritics) + `JetBrains Mono` strictly for timers, tabular scores, and exam codes.
- **Zero shader/3D effects or scroll-reveal fade-ins.** Micro-interactions are restrained: crisp button press (`translateY(1px)`), hover border shift, and `prefers-reduced-motion` preserving all state clarity without a `0.01ms` global kill.
- **Zero cliché copy** (no *"Học tập hôm nay, tự tin ngày mai"*, no *"Chào mừng bạn đến với..."*). Direct, natural Vietnamese.

---

## 2. Design Tokens (`dist/tokens.css`)

### 2.1 Color System — Light Mode (Default: Warm Crisp Ivory)

| Token | Value | Role | Contrast Check |
|---|---|---|---|
| `--bg-canvas` | `#F6F7F4` | Page background (warm off-white, zero glare) | Base |
| `--bg-surface` | `#FFFFFF` | Primary cards, exam paper, modals | Base |
| `--bg-subtle` | `#EEF1EC` | Muted panels, table headers, input hover | Base |
| `--bg-sidebar` | `#F0F3EE` | Navigation rail (unified light surface, no jarring dark mismatch) | Base |
| `--border-default` | `#D7DDD5` | Primary hairline borders (`1px`) | Non-text ≥3:1 |
| `--border-strong` | `#B8C3B6` | Hover borders, inputs, tactile edges | Non-text ≥3:1 |
| `--ink-primary` | `#16201B` | Primary headings & body copy | **15.8:1** on `#FFF` |
| `--ink-secondary` | `#46544D` | Metadata, descriptions, secondary labels | **7.7:1** on `#FFF` |
| `--ink-muted` | `#5A6961` | Captions, placeholders, timestamps (never below 4.5:1) | **5.5:1** on `#FFF` |
| `--accent-primary` | `#1B7A56` | Forest emerald — primary CTAs, active nav, completed state | **5.3:1** with `#FFF` |
| `--accent-primary-hover` | `#156345` | Hover state for primary buttons | **7.1:1** with `#FFF` |
| `--accent-primary-edge` | `#104D35` | `2px` tactile bottom edge on primary buttons | — |
| `--accent-primary-soft` | `#E6F4EE` | Active nav pill, selected option fill | — |
| `--accent-warm` | `#C7721A` | Warm amber — ranking highlights, streak/podium, flagged questions | **4.5:1** on `#FFF` (large/bold) |
| `--accent-warm-soft` | `#FEF3E6` | Warm highlight tint, flagged question background | — |
| `--state-success` | `#166534` | Correct answer ink | **7.1:1** |
| `--state-success-bg` | `#E8F7EE` | Correct answer surface | — |
| `--state-danger` | `#B91C1C` | Wrong answer, urgent timer, error text | **6.5:1** |
| `--state-danger-bg` | `#FDECEC` | Error / wrong answer surface | — |
| `--state-info` | `#1D5FA7` | Informational banners, AI grading | **6.4:1** |
| `--state-info-bg` | `#EAF2FC` | Informational surface | — |

### 2.2 Color System — Dark Mode (`[data-theme="dark"]` — Deep Pine Charcoal)

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#111614` | Night-study canvas (low glare, warm pine-charcoal) |
| `--bg-surface` | `#18201D` | Cards, exam paper, modals |
| `--bg-subtle` | `#212C28` | Muted panels, inputs, hover fills |
| `--bg-sidebar` | `#141B18` | Navigation rail |
| `--border-default` | `#2B3833` | Primary hairline borders |
| `--border-strong` | `#3D4F48` | Hover borders, tactile edges |
| `--ink-primary` | `#EFF4F0` | Primary text (**14.2:1** on `#18201D`) |
| `--ink-secondary` | `#B4C2BA` | Secondary text (**8.4:1**) |
| `--ink-muted` | `#8FA197` | Muted labels (**5.5:1**) |
| `--accent-primary` | `#34B383` | Luminous sage-emerald (text on button: `#0A241A`, **7.8:1**) |
| `--accent-primary-hover` | `#45C796` | Hover state |
| `--accent-primary-edge` | `#1C7C58` | Tactile button bottom edge |
| `--accent-primary-soft` | `#19352A` | Active pill / selected option fill |
| `--accent-warm` | `#F0A342` | Warm gold-amber for ranking & flags |
| `--accent-warm-soft` | `#332514` | Warm highlight tint |
| `--state-success` | `#4ADE80` | Correct answer ink |
| `--state-success-bg` | `#143022` | Correct surface |
| `--state-danger` | `#F87171` | Wrong / error ink |
| `--state-danger-bg` | `#36191B` | Wrong / error surface |
| `--state-info` | `#60A5FA` | Info / AI grading ink |
| `--state-info-bg` | `#17273C` | Info surface |

### 2.3 Six Subject Ink Tokens (Zero Violet, Harmonious Palette)

| Subject | Light Ink | Light Tint | Dark Ink | Dark Tint | Short Code |
|---|---|---|---|---|---|
| **Toán 10** (`math`) | `#1D5FA7` | `#EBF3FC` | `#60A5FA` | `#17273B` | `TO` |
| **Vật lý 10** (`physics`) | `#0E7490` | `#E6F6FA` | `#22D3EE` | `#122D35` | `VL` |
| **Hóa học 10** (`chemistry`) | `#BE123C` | `#FCEBF0` | `#FB7185` | `#361620` | `HH` |
| **Tiếng Anh 10** (`english`) | `#C2410C` | `#FDF0E8` | `#FB923C` | `#361F13` | `TA` |
| **Công nghệ NN 10** (`agriculture`) | `#2F7D32` | `#EAF6EB` | `#4ADE80` | `#16301A` | `CN` |
| **Lịch sử 10** (`history`) | `#9A6306` | `#FCF5E3` | `#FACC15` | `#332810` | `LS` |
| **Tin học 10** (`informatics`) | `#475569` | `#EEF2F6` | `#94A3B8` | `#1F2730` | `TH` |

---

## 3. Typography

- **Primary Sans:** `'Be Vietnam Pro', system-ui, -apple-system, sans-serif` (loaded cleanly with `font-display: swap`; Vietnamese diacritics sit crisply without clipping).
- **Monospace (Data Only):** `'JetBrains Mono', ui-monospace, monospace` — used **only** for countdown timers, exam IDs, tabular scores, and numeric badges (`font-variant-numeric: tabular-nums`).
- **Type Scale (Strict Floor: `12px` minimum — zero `10px` labels!):**
  - `--text-2xl`: `clamp(1.5rem, 2.2vw, 1.875rem)` / `700` / line-height `1.22` / tracking `-0.025em` (Page `<h1>`)
  - `--text-xl`: `1.25rem` (`20px`) / `700` / line-height `1.3` / tracking `-0.015em` (Section `<h2>`)
  - `--text-lg`: `1.0625rem` (`17px`) / `600` / line-height `1.4` (Card/Question titles)
  - `--text-base`: `0.9375rem` (`15px`) / `400` / line-height `1.6` (Body, exam stems — measure capped at `72ch`)
  - `--text-sm`: `0.8125rem` (`13px`) / `500` / line-height `1.45` (Meta, secondary labels, nav links)
  - `--text-xs`: `0.75rem` (`12px`) / `600` / line-height `1.35` (Badges, sidebar section labels — WCAG legible floor)

---

## 4. Spacing, Layout & Breakpoints

- **Spacing Scale (4px base):** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`, `--space-10: 40px`.
- **Radius Scale (One unified system):**
  - `--radius-sm: 6px` (jump cells, small pills)
  - `--radius-md: 10px` (buttons, inputs, option rows)
  - `--radius-lg: 14px` (surface cards, modals, exam question blocks)
  - `--radius-full: 9999px` (avatars, status dots, filter pills)
- **Layout Dimensions:**
  - `--sidebar-w: 248px` (Desktop `≥1024px`)
  - `--topbar-h: 60px` (consistent across desktop & mobile; sticky elements reference `var(--topbar-h)`)
  - `--content-max: 1120px` (equal left/right gutters: `24px` desktop, `16px` mobile)
- **Unified Breakpoints (only 2 breakpoints across the entire app):**
  - **Tablet / Compact (`≤1024px`):** Sidebar collapses into a slide-over drawer triggered by a `44×44px` menu button in the topbar.
  - **Mobile (`≤640px`):** Single-column grids, full-width primary CTAs, compact topbar (`Menu` · `Breadcrumb` · `Theme` · `User`), and sticky bottom exam bar in Exam Room.

---

## 5. Component & Interaction Rules

1. **Tactile Buttons (Signature Direction B Detail):**
   - Primary `.btn-primary`: solid `--accent-primary`, `1px solid var(--accent-primary-edge)`, `border-bottom-width: 3px`, `min-height: 44px`, crisp press (`transform: translateY(1px); border-bottom-width: 2px`).
   - Secondary `.btn-secondary`: `--bg-surface`, `1px solid var(--border-strong)`, `border-bottom-width: 2px`, `min-height: 44px`.
   - Ghost / Icon `.btn-icon`: `44×44px` hit area, transparent background, `--bg-subtle` on hover.
2. **Exam Room Focus Mode:**
   - When an exam starts, `<body class="exam-focus-mode">` collapses the global sidebar so the student sees only the exam header, question paper (`max-width: 760px`), and right-side sticky navigator (`260px` on desktop).
   - **Mobile Sticky Exam Bar:** Fixed bottom bar (`height: 60px`) showing live monospace timer, `answered/total` counter, `"Bảng câu"` drawer toggle, and `"Nộp bài"` button.
   - **Question States (4 states, all with text + aria-label, never color-only):**
     - Unanswered (default border)
     - Answered (emerald tint + check dot)
     - Flagged for review (`Đánh dấu xem lại` — amber tint + flag icon)
     - Current / Active (strong ink ring)
   - **Full Jump Map:** Covers Phần I (Trắc nghiệm), Phần II (Đúng/Sai — shows partial vs complete), Phần III (Trả lời ngắn), and Phần IV (Tự luận).
3. **KaTeX, Images & Tables:**
   - `.katex-display`, `.q-title`, `.option`, and data tables wrap gracefully with `max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;` so zero horizontal page scroll occurs even at `320px–375px`.
4. **Accessibility & Keyboard:**
   - Skip link (`<a class="skip-link" href="#app">Bỏ qua đến nội dung chính</a>`) first in Tab order.
   - Visible `2px solid var(--accent-primary)` focus ring with `2px` offset (`:focus-visible`).
   - Every modal has `role="dialog" aria-modal="true"`, `Esc` to close, and focus restoration.
   - `.auth-error-msg:empty { display: none; }` + `role="alert"`.
   - `@media (prefers-reduced-motion: reduce)` disables transforms/slide transitions while keeping color/border state feedback instant and clear.
