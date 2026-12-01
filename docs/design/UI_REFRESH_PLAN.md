# INSTiWISE UI refresh: Apple-quality look, better light mode

Status: **proposal, nothing implemented.** Written 2 Dec 2026 after reviewing the live site (https://instiwise.micepdev.com, commit `3cc6406`) in Chrome at desktop width, in light and dark mode, page by page: Home, Projects, Project detail, Problems, Problem detail, Check idea (with a test idea), Compare (3 projects), Insights, About, slide-out menu.
Put this file at `docs/design/UI_REFRESH_PLAN.md`. It builds on `phase-1-ui-ux-brief.md` (14 Oct); items from that brief that are still open are marked **(brief)**.

**Not checked live:** phone width. The browser window would not shrink, and the sandbox could not build the app. Every phone item below must be verified at 390 px during implementation.

---

## 1. Verdict

The structure is good: four clear jobs, honest labelling, fast pages. What makes it feel unfinished is **surface, not structure**:

1. **Light mode is the dark theme with the colours inverted.** White cards on an almost-white page (`#fbfbf9`) with thin grey borders, so nothing separates. Dark mode looks deliberate; light mode looks unstyled.
2. **Green underlined links everywhere.** Similar projects, timelines, insights rows, the "same student" list and compare headers are all underlined green. Every line shouts equally, so nothing reads as important.
3. **Boxes inside boxes.** Bordered cards, bordered accordions, bordered chips and bordered buttons give a busy, form-like feel.
4. **Unused width.** Detail, Check idea and About pages sit in a ~760 px column on the left with an empty right half.
5. **Shouting labels.** ALL-CAPS green area names on Problems; gold warning text repeated 26 times on About.

Apple products feel calm because of a few repeatable rules. Section 2 turns those rules into tokens and components; section 4 applies them page by page. **No information is removed anywhere**: content is regrouped, de-emphasised or moved behind a disclosure, and section 6 lists every field to prove it.

---

## 2. Design direction: what "feels like Apple" means here

| Principle | How it shows up in INSTiWISE |
|---|---|
| **Content first, chrome quiet** | No underlines on in-list links. Grey secondary text, one accent colour, used for actions and the current selection only |
| **Grouped lists, not boxes** | iOS-style "inset grouped" lists: one white rounded container per group, hairline separators *inside*, chevrons on rows that open something. Replaces bordered cards, accordions and long link lists |
| **Depth from layers, not lines** | Light: grey page (`#f5f5f7`), white surfaces, soft two-layer shadow, no border. Dark: layered surfaces get lighter as they rise |
| **Big, confident titles** | Page titles 34/40 px semibold with tight letter-spacing; section titles 20–22 px; body 17 px; captions 13 px |
| **Translucent top bar** | Frosted bar (`backdrop-filter: saturate(180%) blur(20px)`) that gains a hairline only after scrolling |
| **Segmented controls** | Sort, light/dark and "Area / Year" switches as pill segments, not dropdowns and toggles |
| **Gentle motion** | 200–300 ms ease-out on hover, press (scale .98), sheet and drawer; all off with `prefers-reduced-motion` (already respected) |
| **System font** | Keep `-apple-system, system-ui`: SF on Apple devices, Segoe UI on Windows. **No web font**, which matches the performance rule |

Constraints kept (from `CLAUDE.md`): no UI kit, no chart or icon library, no web fonts, first-load budget, lazy pages, `projectService` only, plain sentence-case copy, the privacy and provenance labels.

---

## 3. Colour and type tokens

### 3.1 Light mode (replaces the current `:root`)

| Token | Now | Proposed | Contrast on white / page | Use |
|---|---|---|---|---|
| `--paper` (page) | `#fbfbf9` | **`#f5f5f7`** | – | Page background; creates the layer under white cards |
| `--surface` | `#ffffff` | `#ffffff` | – | Cards, grouped lists, bars |
| `--surface-2` | – | **`#fafafc`** | – | Inputs, hovered rows, table header |
| `--ink` | `#172130` | **`#1d1d1f`** | 16.8 / 15.5 | Titles, body |
| `--ink-2` | `#4d5867` | **`#6e6e73`** | 5.1 / 4.7 | Meta text, captions (passes AA) |
| `--ink-3` | – | **`#86868b`** | 3.6 / 3.3 | **Icons, placeholders and disabled only**, never small text (fails AA) |
| `--separator` | `#e2e5e9` | **`rgb(60 60 67 / .12)`** | – | Hairlines inside groups |
| `--accent` | `#0b6e4f` | **keep `#0b6e4f`** | 6.3 / 5.7 | Brand green: primary buttons, selection, links in body text |
| `--accent-soft` | `#e3f1ec` | **`#e8f4ef`** | accent on it 5.6 | Selected chip or nav item |
| `--ok` | `#17663f` | **`#1e7d3c`** | 5.2 / 4.8 | Accepted |
| `--warn` | `#8a5a00` | **`#a35200`** | 5.6 / 5.1 | Conditions, Unconfirmed badge |
| `--bad` | `#b42318` | **`#c4271b`** | 5.8 / 5.3 | Rejected |
| `--shadow-1` | 1–2 px | **`0 1px 2px rgb(0 0 0/.04), 0 4px 16px rgb(0 0 0/.04)`** | – | Resting surfaces |
| `--shadow-2` | 6/20 | **`0 2px 6px rgb(0 0 0/.06), 0 12px 32px rgb(0 0 0/.08)`** | – | Hover, sheets, drawer |

### 3.2 Dark mode (kept, small tune-ups)

Dark already works. Changes: add `--surface-2: #1d2733` for raised rows; use hairline separators (`rgb(255 255 255 / .08)`) instead of `#26313d` borders inside groups; keep the green `#3dbe8e`. Any new tertiary grey must be at least `#7d8896` (4.7:1 on `#161e27`).

### 3.3 Shape and type scale

- Radius: `--radius-lg: 18px` (groups, hero search, sheets), `--radius: 12px` (cards, inputs), `--radius-sm: 8px` (small buttons), pills `999px`.
- Type: `--fs-display: clamp(2.5rem, 6vw, 4rem)` (home headline), `--fs-title: 2.125rem` (page titles), `--fs-h2: 1.375rem`, `--fs-body: 1.0625rem` (17 px), `--fs-sm: .8125rem`. Titles `letter-spacing: -0.022em`, weight 700; body weight 400; meta weight 500.
- Spacing: an 8 px grid; sections 48–64 px apart on desktop, 32 px on phones.

---

## 4. Page-by-page changes

### 4.1 Global shell (Layout, nav, footer)

| Seen | Change |
|---|---|
| Opaque top bar with a hard bottom border | Frosted translucent bar; hairline appears only after scrolling |
| Active tab = green filled box | Active tab = `--accent-soft` pill with accent text (light); dark unchanged |
| Moon icon button sitting alone | Same icon button, 36 px round, with a hover fill; the menu also gets a "Appearance: Light / Dark / Auto" segmented control. **Auto** follows the device, a new option; default stays as decided (see section 8) |
| Slide-out menu: plain list, active item green | Inset grouped list with icons; translucent backdrop; 280 ms slide |
| Footer: two small links | Same content in a quiet two-column footer with a hairline above |
| Focus rings | Keep, restyle as 3 px accent ring with 2 px offset (already accessible) |

### 4.2 Home

| Seen | Change | Information kept |
|---|---|---|
| Circuit-board background lines; on light they look like faint scratches, and **two cut-off rectangles sit at the left and right edges** | Keep the circuit idea (it's the brand) but fade it to a soft radial vignette behind the headline only, at 50% of today's opacity in light mode; fix the clipped edge rectangles | ✓ |
| Headline 64 px, good | Keep wording; use the display size and tighter tracking. "solve?" stays green; drop the underline-with-dot | Headline, count line "Search 3,589… 2015 to 2027" |
| Search field + green button in a box | One large pill search (56 px tall, 18 px radius, shadow-1), button inside the pill on the right | Placeholder, Search |
| "Try" chips | Grey filled pills (`--surface-2`), no border | All five chips |
| "Already have an idea?" card | Full-width soft-green banner card with icon, title, text and a "Check your idea" button | All text |
| 60 problem cards (white, bordered, all equal) | Grid of **borderless white cards on grey** with shadow-1; title 17 px semibold, count as a grey caption; hover lifts (shadow-2) instead of green border. Show the **top 12**, then a "Show all 60 problems" button that expands in place | All 60 problems and counts (none hidden permanently) |
| Notice "26 of 29 source lists do not name DIT…" with brown bar | Info callout (rounded, `--surface-2`, ⓘ icon), same text and link | ✓ |

### 4.3 Projects

| Seen | Change | Kept |
|---|---|---|
| Filter sidebar has **its own inner scrollbar** (nested scrolling) | Sidebar is sticky and scrolls with the page; groups collapse ("Programme", "Area", "Year", "Decision", "Technology", "Field") with the active count in the header | All filter groups and counts |
| "Electronics and Telecommunication Engineering" chip wraps to two **centred** lines | Filter options become a checklist (label left, count right, tick when on), like macOS sidebars, so long names wrap left-aligned | Full programme names |
| "Show all 7" link is half cut off at the bottom of the scroll area | Fixed by removing the nested scroll | ✓ |
| Result rows: title, EE badge, year, decision, problem; Compare button per row | Rows inside one white grouped list per page; title 17 px semibold, meta line in grey with dot separators (`EE · 2027 · ○ Decision not recorded · Planning and operating grids…`); Compare becomes a small round "+" that turns into a ✓ (text label kept for screen readers) | Every field per row |
| "Newest first" dropdown | Keep the native select but styled as a pill; on phones a segmented "Best match / Newest / Oldest / A–Z" sheet | All four sorts |
| "3589 projects" | "3,589 projects" with thousands separator | ✓ |
| Compare tray | Floating frosted pill at the bottom centre | ✓ |

### 4.4 Project detail

| Seen | Change | Kept |
|---|---|---|
| Content in a left column; right half empty on desktop | Two columns at ≥1024 px: **main** (title, problem, similar projects, title history) and a **sticky side panel** (facts, Add to compare, technologies and fields, source/provenance). One column on phones, facts first | Every section |
| Facts grid with labels (Programme, Level, Year, Decision, Listed in, Institution) | Inset grouped list "Details" with label left, value right (iOS Settings style) | All six facts, "why?" link |
| "The problem behind it": green-bar box | White card with the problem title as a heading and a "22 projects tackle this problem ›" row | ✓ |
| Similar projects: 6 underlined green titles, each with band, badge, year, decision, "Why…" | Grouped list; band shown as a small pill (Closely related / Related / Loosely related); title in ink, not underlined; meta and "Why" in grey; chevron | All fields |
| "Other titles from the same student" (21 underlined links, see bug 7.1) | Collapsed disclosure "Other titles from the same student (21)"; same rows style | ✓ |
| Title history, "As written in the document" | Kept as a disclosure | ✓ |
| "Where this information comes from" dashed box | Footnote-style card in `--surface-2` at the end of the side panel | ✓ |

### 4.5 Problems

| Seen | Change | Kept |
|---|---|---|
| ALL-CAPS green area names in bordered boxes | Area names in sentence case, 20 px semibold, ink colour; summary "16 problems · 783 projects" in grey | ✓ |
| Accordion rows as separate boxes | Each area is one inset grouped list; problems are rows with a chevron | All 14 areas, 67 problems |
| Unlabelled mini bar charts **(brief)** | Keep the sparkline, add first and last year under it ("2015 … 2027") and an accessible label; the latest year bar slightly darker | ✓ |
| Filter field + "Expand all" | Search field in `--surface-2` with icon; "Expand all" as a text button | ✓ |

### 4.6 Problem detail

| Seen | Change | Kept |
|---|---|---|
| Facts: Projects, Years as a long comma list, Areas | Three stat tiles (158 projects · 11 years · 2 areas); the full years list moves into the timeline headers | All values |
| Technology chips | Grey pills | ✓ |
| Timeline: 158 underlined green links, each followed by "○ Decision not recorded" | Each year is a grouped list; titles in ink; decision shown as a small icon + label only when it is recorded, with "○ Not recorded" kept but in grey; programme badge added (it's missing here today); year headers sticky while scrolling | All 158 projects with decision |
| Very long page | Year jump bar at the top (2015 · 2017 · … · Not recorded) | ✓ |

### 4.7 Check idea

| Seen | Change | Kept |
|---|---|---|
| Narrow form on the left | Centred 720 px column; large textarea card with the helper text below; button full width on phones | All copy |
| Disabled button is pale green | Disabled state grey with "Write at least 3 words" hint | ✓ |
| Result summary in a green-bar box | Summary card with an icon and the count as a headline | ✓ |
| Results: gold "Related" label, underlined title, meta, Why | Same grouped-list style as Similar projects; band pill amber for Closely related **(brief)**, grey for Related | All fields |
| No programme split | Not in scope here: that's phase 4 of `MULTI_PROGRAMME_DESIGN.md` (In your programme / Other programmes). The new list style is built so the split can be added as two groups later | – |

### 4.8 Compare

| Seen | Change | Kept |
|---|---|---|
| Columns of unequal width (3rd squeezed) | Equal columns (`table-layout: fixed`), headers sticky | ✓ |
| Underlined green titles in headers | Titles in ink, 2-line clamp with full title on hover/focus; "Remove" as a small × button | ✓ |
| Rows Year…Place | Add **Programme** and **Institution** rows (data already loaded; no new data) | All rows |
| Shared items highlighted | Keep, as a soft green pill | ✓ |

### 4.9 Insights

| Seen | Change | Kept |
|---|---|---|
| Six cards, every label an underlined green link | Cards on grey with shadow-1; labels in ink, chevron on hover; numbers right-aligned tabular **(brief)** | All six cards |
| Bars dark green on grey track | Thinner rounded bars (6 px), accent at 85%; on hover the row highlights | ✓ |
| "Decisions in 2027" shows one bar: 300 "Decision not recorded" (see bug 7.2) | Show the latest year that has recorded decisions; status colours match the list (green, amber, red, grey) **(brief)** | ✓ |
| "+8 pts" | Keep, with a one-line explanation "pts = percentage points of share" **(brief)** | ✓ |
| Truncated labels | Allow two lines **(brief)** | ✓ |

### 4.10 About

| Seen | Change | Kept |
|---|---|---|
| ~1,900-word wall; each of 26 sources repeats a bold gold warning | Sources become a sortable table-like grouped list: year · document · projects · institution badge; each row expands to show its notes | Every source, note and warning |
| Sections Recorded vs derived, Privacy, Similarity | Short sections with headings and icons; the session-log tools in their own card | ✓ |

### 4.11 States and details

- Skeletons with the new radius and a softer shimmer; error panels as centred cards with an icon.
- Badges (EE, Unconfirmed): same text, rounded 6 px, filled `--surface-2` (programme) or `--warn` tint (unconfirmed).
- Hover never relies on colour alone; press feedback `transform: scale(.98)`.

---

## 5. Phone (verify at 390 px; not seen live)

- Bottom tab bar: frosted, 4 tabs, SF-style line icons, active tab tinted.
- Filters: full-height sheet with grabber, grouped checklists, sticky "Show N projects".
- Detail pages: one column, facts as grouped list near the top.
- Large title collapses into the top bar on scroll (CSS only, `position: sticky`).
- Check every page at 390 and 1280 px in both themes (existing definition of done).

---

## 6. Information-preservation checklist (must stay visible or one tap away)

Home: headline, project count, year range, search, 5 try chips, idea card, all 60 problems with counts, unconfirmed-sources notice and link, footer.
Projects: search, all filter groups and counts, active filter chips, count, 4 sorts, per row title, programme, year, decision, problem, compare, Show more.
Project detail: title, programme, level, year, decision (with inferred mark), listed in, institution + why, compare, problem title/description/count, similar projects (band, title, badge, year, decision, why), same-student titles, technologies/fields/areas, title history and as-written, provenance text.
Problems / detail: areas, counts, problems, sparklines, filter, expand all; description, stats, technologies, every project by year with decision.
Check idea, Compare, Insights, About: every field listed in 4.7–4.10.

Implementation is done when each item above can be found on the new UI in light and dark mode.

---

## 7. Bugs and data issues found (separate from the visual refresh)

1. **"Other titles from the same student" is wrong for the MUST 2026/27 list.** The test project shows **21** "same student" titles. That source is grouped **by supervisor**, so row-grouping links unrelated students. Fix in the pipeline (don't link rows for that layout) or relabel. Data fix, not UI.
2. **"Decisions in 2027" is meaningless:** every 2027 project is "not recorded". Use the latest year with recorded decisions, or show the most recent title-defence list.
3. **Filter sidebar nested scrolling** clips "Show all 7".
4. **Home circuit decoration** shows two clipped rectangles at the screen edges.
5. **Programme badge missing** on problem-detail timelines.
6. Count "3589 projects" lacks a thousands separator (home shows "3,589").

---

## 8. Decisions needed before coding

1. **Default theme.** Dark is the default today. Keep dark, switch to light, or **Auto** (follow the device)? Recommendation: Auto, with the manual switch kept.
2. **Brand green.** Keep `#0b6e4f` (recommended: identity and contrast are good), or move toward Apple's brighter system green?
3. **Home problem grid:** top 12 + "Show all" (recommended), or keep all 60 visible?

---

## 9. Implementation plan (for Claude Code)

| Phase | Scope | Files |
|---|---|---|
| 1. Tokens | New light tokens, dark tune-ups, radius/type/spacing scale, shadows | `app/src/styles.css` (`:root`, `[data-theme="dark"]`) |
| 2. Primitives | Grouped list, row with chevron, pill, segmented control, badge, button, frosted bar, callout | `styles.css`; small markup changes in `components/*` |
| 3. Shell | Top bar, drawer, bottom tabs, footer, appearance control | `Layout.tsx`, `lib/theme.ts` (Auto option) |
| 4. Pages | Home → Projects/Filters → Project detail → Problems → Problem detail → Check idea → Compare → Insights → About | `pages/*.tsx`, `Filters.tsx`, `ProjectRow.tsx`, `HeroCircuit.tsx` |
| 5. Bugs | 7.2–7.6 in the UI; 7.1 in the pipeline | `Insights.tsx`, `ProblemDetail.tsx`, `pipeline/` |
| 6. Check | 390 px and 1280 px, light and dark, every page; checklist in section 6; contrast; `npm run build`, `npm run test:data`; first-load size not above today's | – |

Rules for the work: CSS-first, no new dependencies, no web fonts, keep component APIs and `projectService`, one commit per phase, add a `docs/DECISIONS.md` entry for the token change and the default-theme decision.
