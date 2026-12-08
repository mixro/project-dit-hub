# Decision log

Newest first. One entry per decision or approved amendment. Claude: add an entry whenever the user approves a change in direction, then update `ROADMAP.md`.

Template:
```
## YYYY-MM-DD: Short title
**Context:** what prompted it.
**Decision:** what we chose.
**Alternatives:** what we rejected and why.
**Consequences:** files affected, follow-ups.
```

---

## 2026-12-08: BENG23 EE (DIT) and BENG23 ME title lists, 2027
**Context:** Two new documents in `raw/`. `BENG23_EE_Project_Titles_2027.docx`: "Project titles 2027, DIT, BENG23EE project conceptualization (EEU08105)", 179 titles with panel remarks. `BENG23_ME_Project_Titles_and_Panels_2027.docx`: "Project titles 2027, Department of Mechanical Engineering, BENG 23 ME project panels and venues, 3 December 2026", four panel tables, 115 titles, no decisions; DIT is not named. No title overlaps an existing source beyond 3 exact repeats in the EE list.
**Decision:** Sources `ee-beng23-title-defense-2027` (`dit`, `title-defense-v1`) and `me-beng23-title-panels-2027` (`unconfirmed`, `title-list-v1`, event date 2026-12-03). Year 2027 is stated; academic year 2026/2027 is inferred (`yearProvenance: "inferred"`) because the config requires one. `parse_remark`: "ABS" and "Not Presented" = not presented; a remark starting "Title changed" leaves the listed title unknown; "pending" counts only at the start of a remark ("<new title> (pending)" is about the replacement). "Second title accepted" = the listed title accepted. Replacement titles written in remarks are not published as projects. EE, ME and shared problem rules extended; road-safety no longer matches fan/conveyor speed; `keepWords` subtitle, interfaced, intercommunication, interconnected, interlock (the new titles made the glue-splitter break them); spelling Batttery, Crusshing. No app code changed.
**Alternatives:** Publishing replacement titles from remarks as projects (rejected: short phrases such as "smart toilet" are too vague and their decisions are unclear). Leaving the academic year empty (not allowed by config with a stated year).
**Consequences:** 294 new projects, 3,883 published. EE decisions: 119 rejected, 24 accepted, 4 conditional, 16 pending, 4 not presented, 12 unknown. Unclassified: EE list 4%, ME list 2%. Older projects: 8 tag changes reviewed (corrections and added tags), no title or decision changes.

## 2026-12-02: Install banner on phones and tablets (installable web app), no tap highlight
**Context:** User asked for a small banner, "Keep INSTiWISE on your screen", with Install app and dismiss, shown only on phones and tablets and gone once installed; and no blue flash when tapping text, icons or buttons.
**Decision:** Make the site an installable web app: `public/manifest.webmanifest`, icons in `public/icons/`, a minimal service worker `public/sw.js` (network-first for pages, last page as offline fallback; data files are not cached). `src/lib/install.ts` catches the browser's install offer at start-up and tracks state; `components/InstallBanner.tsx` sits above the top bar. Android/Chrome: Install opens the system dialog. iPhone/iPad and browsers with no install offer: Install shows the steps (Share, then Add to Home Screen). Hidden on desktop, inside the installed app, after install (`appinstalled`, `getInstalledRelatedApps`), and for 30 days after dismiss (`hub.install.dismissed.v1`). Tap highlight removed with `-webkit-tap-highlight-color: transparent`, no text selection on controls, and focus rings only for keyboard (`:focus-visible`).
**Alternatives:** A full offline cache of the data (rejected for now: data changes on rebuild, and stale results would mislead). A floating bottom sheet (rejected: covers the tab bar).
**Consequences:** About 1.5 KB gzipped. New analytics events `install_banner_shown`, `install_clicked`, `install_result`, `install_dismissed`. Netlify headers for `sw.js` and the manifest in `netlify.toml`. A browser cannot always tell that the app is installed when you visit in the browser later (iOS never can), so dismiss remains the fallback.

## 2026-12-02: Apple-style UI refresh, better light mode, Auto theme, phone tab bar fix
**Context:** light mode looked unfinished (white cards on near-white, borders everywhere, underlined green links on every row). On phones the bottom tab bar dropped about 25 px below the screen on the Problems page only; an earlier fix (`body { overflow-x: clip }`) did not stop it.
**Decision:** implement `docs/design/UI_REFRESH_PLAN.md`. The user asked to implement; the plan's open choices were taken as recommended: **Auto appearance by default** (follows the device; Light/Dark/Auto in the menu, the top-bar button still switches straight to light or dark), **brand green `#0b6e4f` kept**, **home shows the top 12 problems** with "Show all".
- Tokens: grey page `#f5f5f7`, white surfaces with soft shadows instead of borders, ink `#1d1d1f`, meta grey `#6e6e73` (AA), `--ink-3 #86868b` for icons/placeholders only. Dark mode kept, with hairline separators and a raised surface.
- Components: inset grouped lists with chevrons (no underlined links in lists), pill buttons and chips, segmented control, frosted top and tab bars, checklist filters with collapsible groups (sidebar no longer has its own scrollbar), two-column project page on ≥1024 px (details panel on the right; facts first on phones), stat tiles and a year jump bar on problem pages, labelled sparklines, equal compare columns plus Programme and Institution rows, Insights decisions from the latest year that has recorded decisions with status colours, About sources as expandable rows.
- **Tab bar bug, root cause:** each Problems area header kept the area name, counts and chevron in one row that could not wrap; on a long area the row was 14 px wider than a 390 px screen. A wider document makes mobile Chrome zoom out, which stretches the layout viewport (740 → 765 px) and pushes the fixed tab bar below the screen. `overflow-x: clip` on `body` hid the overflow but Chrome still measured it. Fix: the header now stacks name and counts; `html` also gets `overflow-x: clip` (verified: a deliberately 450 px element no longer moves the bar); long words in paragraphs wrap (a 60-character source file name was widening the project page).
**Alternatives:** keep dark as default (rejected for Auto, the platform convention); brighter Apple system green (rejected: identity and contrast are good).
**Consequences:** `styles.css` (rewritten on the same class names), `lib/theme.ts`, `index.html` (first-paint script), `Layout.tsx`, `Filters.tsx`, `ProjectRow.tsx`, new `components/Chevron.tsx`, pages Home, Projects, ProjectDetail, Problems, ProblemDetail, CheckIdea, Compare, Insights, About. First load +2.7 KB gzipped (CSS 6.6 → 8.8 KB). Checked at 390 and 1280 px in light and dark; every page measured exactly 390 px wide on a phone. **Not fixed here:** "Other titles from the same student" lists unrelated titles for the supervisor-grouped MUST 2026/27 list (pipeline row grouping; needs the raw document).

## 2026-11-29: Separate redirect-only site for the old Netlify address
**Context:** Google still showed `instiwise-project-hub.netlify.app` for "instiwise projects". The old address was the default name of the same Netlify site that serves instiwise.micepdev.com; a host-specific `301!` rule in `_redirects` redirected it (verified working). Google keeps showing an old URL until it indexes the new one, but the user wanted the old address fully separated.
**Decision:** New repo `mixro/dit-project-hub-redirect`: a static Netlify site that owns the old name and 301s every path (query kept) to the new domain, while still serving the Search Console and Bing verification files so the old property and the change of address stay active. The app site is renamed in Netlify (steps in that repo's README). The host rule stays in this repo's `_redirects` as a safety net. `public/mySitemap.txt` removed (duplicate of `sitemap.xml`, already removed from Search Console).
**Alternatives:** Keep the single-site setup (works, but the old host stays tied to every app deploy). Netlify domain alias (rejected: same coupling).
**Consequences:** Old-domain behaviour no longer depends on app deploys. Keep the redirect site live for at least a year; never block it in robots.txt.

## 2026-11-28: Animated circuit board behind the home hero
**Context:** The user asked for a professional, on-theme animation on the home page.
**Decision:** `app/src/components/HeroCircuit.tsx`: an inline SVG circuit board (copper traces with 45° bends, vias, two chips) behind the hero. Signal pulses run from the edges toward the search and light a solder pad on arrival (7 s cycles, staggered). Hero content rises in on load and "solve?" gets a trace-style underline ending in a pad. Pure SVG + CSS, colour from `--accent` (both themes), no solder yellow (reserved for search highlights). Resting styles are the final state, so the existing `prefers-reduced-motion` rule leaves a still board. `body` gets `overflow-x: clip` so the 100vw board never causes sideways scrolling.
**Alternatives:** Canvas or a motion library (rejected: script cost and the runtime-dependency rule). A looping video or Lottie (rejected: download size on student data plans).
**Consequences:** No dependency; about 1 KB gzipped of markup and CSS on the home page. Checked as a static render at 390 px and 1280 px in light and dark.

## 2026-11-28: Search-engine indexing fixes (per-route metadata, static route pages, real 404s)
**Context:** After the move from instiwise-project-hub.netlify.app to instiwise.micepdev.com, Google dropped the old URLs but left the new ones "Crawled - currently not indexed" (home, /projects, /problems, /insights; validation failed 2026-11-24). Every route served the same HTML with the canonical hard-coded to the home page (still true after React rendered), the same description, an empty `#root`, and unknown URLs returned 200.
**Decision:** `app/src/lib/seoPages.ts` holds title, description and fallback text for the fixed routes. `useDocumentTitle(title, { description, noindex })` now also sets description, robots, canonical (query strings ignored) and og/twitter tags via `src/lib/seo.ts`; detail pages pass descriptions built only from recorded fields; the not-found view and /compare are `noindex`. A build step in `vite.config.ts` writes `projects.html`, `problems.html`, `check.html`, `insights.html`, `about.html`, `compare.html` and `404.html` with per-route tags and a short text block inside `#root` that React replaces on load. `public/_redirects` maps the fixed routes to those files, detail routes to `index.html`, and everything else to `404.html` with status 404 (the `/*` → index.html fallback is removed from `netlify.toml`). `/data/*` gets `X-Robots-Tag: noindex` (still fetchable for rendering). `/projects` gets a visually hidden h1.
**Alternatives:** react-helmet-async or a headless-browser prerenderer (rejected: runtime dependencies are react and react-dom only; a prerenderer needs a browser in the build). Full SSR (rejected: out of scope for the frontend-only phase).
**Consequences:** No runtime dependency added; JS budget unchanged. Netlify relies on the explicit route rules in `_redirects`; Vercel uses `cleanUrls`. Follow-ups: generate static pages for each problem (and add them to the sitemap); keep the old-domain 301 and the Search Console change of address for at least 180 days.

## 2026-11-04: MUST Civil Engineering titles and remarks (four panels)
**Context:** `Bachelor_Project_Titles_and_Remarks_v2.docx` added to `raw/`: Mbeya University of Science and Technology, Department of Civil Engineering, Bachelor (NTA 8) 4th-year titles with presentation 1 review remarks, in four panel tables. No names or registration numbers. Only the Highway & Transportation panel (2024/25 sem II) has remarks; the Water, Construction Management and Structural panels (2025/26 sem I) show dashes. No title overlaps an existing source.
**Decision:** One source per panel (`must-ce-beng-2026-water`, `-2026-construction-management`, `-2025-highway-transportation`, `-2026-structural`), institution `unconfirmed` (header names MUST, not DIT), event `title-defense`. The Highway panel uses `title-defense-v1` so remarks become decisions. `parse_remark` now reads MUST wording: "Approved" = accepted; "Approved with/subject to …" = accepted-conditional; "Reframe title and represent" = pending. Dash-only cells are placeholder titles and skipped. Civil rules extended (water demand/sources, construction management, road geometry/condition, foundations, rice husk ash); shared rules narrowed: "rice husk" no longer matches rice husk ash (renewable-generation), `\bfire` no longer matches "fired", structural-design titles no longer get building-comfort; `\bosha\b`, road signs/furniture and "quality of water" added. `keepWords`: hotspot, website.
**Alternatives:** One source for the whole file (rejected: the Highway panel is a different academic year). Mapping "reframe and represent" to rejected (rejected: the title is to be presented again, so the outcome is open).
**Consequences:** 288 new projects, 3,589 published; Highway decisions 8 accepted, 77 conditional, 3 not presented, 2 pending, 2 unknown. Civil unclassified 2. Older projects: 4 tag corrections and 3 titles now joined by the glue-splitter (Multistorey, Subbase, Stormwater).

## 2026-11-04: Lighter session context and a graphify knowledge graph
**Context:** CLAUDE.md auto-loaded SPEC, ROADMAP and DECISIONS (~62 KB, ~15k tokens) at the start of every Claude Code session, and DECISIONS grows with every list.
**Decision:** remove the `@` imports; CLAUDE.md now has a table of which doc to read for which need. Add graphify (Graphify-Labs/graphify) so Claude Code can query a knowledge graph of the code and docs instead of reading many files.
**Privacy:** `.graphifyignore` replaces `.gitignore` for graphify, so it repeats the personal-data exclusions (`raw/`, `private/`, `*.docx`, `*.xlsx`, `*.pdf`) and excludes generated data (`output/`, `app/public/data/`, `reports/`). `graphify-out/` is not committed.
**Also:** `pipeline/src/report_summary.py` replaces reading `reports/quality-report.json` (218 KB, ~55k tokens; summary 1.7–5 KB). `.claude/settings.json` blocks the Read tool on `output/`, `app/public/data/`, `reports/` and the lock file; scripts can still read them. `pipeline/CLAUDE.md` no longer says "never infer programme" (contradicted design section 10).
**Consequences:** session start drops to ~6 KB. Claude Code must open ROADMAP/DECISIONS itself when a task needs history.

## 2026-10-30: BEng Mechanical Engineering titles database; first Mechanical Engineering rules
**Context:** the user added `BENG ME PROJECT TITLES DATABASE.docx`.
**Decision:**
- Source `me-beng-titles-database`: heading only "BENG ME PROJECT TITLES DATABASE" → Mechanical Engineering (from heading), BEng, `unconfirmed`, year not stated. 415 numbered rows over 16 tables (header on the first only: new extractor option `continueTables`, header reuse without row joining). Status DONE for all → decision `accepted`, inferred. 2 empty rows skipped, 7 repeated titles merged → 406 projects.
- Notes to the student inside titles ("(come to explain)") move to annotations (`textnorm.NOTE_RE`).
- First Mechanical rules (`config/programmes/mechanical-engineering/`): problems workshop machine tools, farm mechanisation, lifting and handling, construction equipment, vehicle maintenance, manual cleaning, small-scale production; six fields; similarity stopwords. Shared agro-processing extended with word-bounded machine phrases.
- Fixed over-broad shared patterns: `manufactur` (2026-10-10) tagged every "design and manufacture of…" title as industrial automation; `aging` in assistive tech matched "packaging"/"managing" (7 existing projects lose a wrong tag); `ice block`, `compacting` narrowed. `keepWords` + WOODWORK, MICROFIBERS, ROUNDABOUT; spelling DESIGNAND, DRINKIN.
**Consequences:** 3,301 projects; existing IDs unchanged; 3 existing titles corrected (e.g. "Coral Lime Stone" → "Limestone"); 14 existing projects' tags corrected. ME unclassified: 2 of 406.

## 2026-10-27: MUST Electrical and Power Engineering topics 2026/27; three duplicate Civil files
**Context:** the user added new files to `raw/`.
**Decision:**
- `STUDENTS_GROUPED_BY_SUPERVISOR_WITH_PROJECT_TOPICS_2026-2027.docx` → source `must-ee-2027-supervisor-topics`: Mbeya University of Science and Technology, Department of Electrical and Power Engineering, 2026/27, 300 students in 22 supervisor tables. `unconfirmed` (not DIT), EE (stated), level not stated. Supervisor names are never extracted.
- A trailing "(NEW)" (25 titles) is moved out of the title into the project's annotations (`textnorm.NEW_MARK_RE`). Registration numbers of 14 digits are valid (MUST format).
- New EE problem `grid-planning-operation` (dispatch, placement of generation, state estimation, stability, forecasting); EE and shared rules extended. `keepWords` + 20 words the splitter broke (FORMATION → "for mat ion", TAXATION, ATTRACTION, HEADPHONE, FLYBACK…); spelling fix IMPLEMENTANTION.
- `Structural_/Transportation_/WATER_GROUP_Civil_Dept_BENG22CE.docx` repeat the published BENG22CE lists (all titles identical); recorded under `sources.json` → `duplicateFiles`, not published.
**Consequences:** 2,895 projects; existing IDs unchanged, one existing title corrected ("intransmission" → "in transmission"), 9 existing projects gained a tag. MUST unclassified: 3 of 300. The glue-splitter keeps breaking real words as the vocabulary grows; each new list needs its split list reviewed (or a stricter splitter, not yet decided).

## 2026-10-22: Arusha Technical College 2017/18 list; Biomedical Engineering programme
**Context:** the user added `2017 TITLES-1.docx` to `raw/`.
**Decision:**
- Header: Arusha Technical College, Electrical Engineering Department, NTA Level 6 (Ordinary Diploma), 2017/2018 → `unconfirmed`, level `od`, year 2018. Three sections in one document become three sources (`atc-od-2018-biomedical`, `-electrical`, `-ete`) via a new `tables` range option.
- New extractor option `wrappedRows`: a row with an empty registration number continues the previous row (wrapped name/title), and later tables of a section reuse its header. Status cells ("Postponed", "Detained", also "Deferred", "Absent") are placeholders, not titles. Identical titles in a section are group projects (`mergeGroupTitles`).
- Programme catalogue + `biomedical-engineering` (code BME, department `electrical` as stated by this document). No title signals yet, so inference never estimates BME.
- Rules extended for these titles; `keepWords` + WORKFLOW, COSTLESS, BLACKBOARD, MULTIMETER.
**Consequences:** 148 projects added (BME 29, EE 81, ETE 38), 2,595 total; existing IDs and titles unchanged, 11 existing projects gained a tag. Unclassified in the new sources: 2 of 148.

## 2026-10-16: Four new lists (BEE 2023/24, three BENG22 Civil lists); Civil Engineering rules
**Context:** the user added four `.docx` files to `raw/` and asked to process them.
**Decision:**
- `bee-beng20-mini-presentation-2024`: header names DIT, Electrical Engineering Department, 2023/24, 1st & 2nd mini presentation, BENG 20 BEE → `dit`, EE, 143 projects (8 empty rows skipped).
- `ce-beng22-structural-titles`, `ce-beng22-transportation-titles`, `ce-beng22-water-construction-titles`: "End of semester II – BENG22CE project assessment, proposed project titles" per group → Civil Engineering (stated), BEng (from cohort name), `unconfirmed` (header does not name DIT), year not stated and not guessed. 241 projects.
- First Civil Engineering rule set: `config/programmes/civil-engineering/` problems (building structures, bridges, building materials, weak soils, road pavements, traffic congestion, water scarcity, urban flooding, construction project delivery), fields (structural, materials, geotechnical, transportation, water resources, construction management) and similarity stopwords. Shared sanitation, worker safety and waste management extended; farm "crop and soil" now excludes road/geotechnical soil wording. EE rules extended for the BEE titles. `keepWords` + GROUNDWATER, MULTIPURPOSE, PASSPORT, MULTIFACTORS, OVERRIDE (stopped new wrong splits in existing titles).
**Consequences:** 2,447 projects; existing IDs and titles unchanged; 9 existing projects gained a tag. Unclassified: EE 52 (3.5%), CE 2 (1%), new lists 1–2% each. Project index now ~115 KB gzipped (first-load budget issue grows).

## 2026-10-10: Projects without an identified programme are not published
**Context:** the user asked to remove all 130 projects listed under "Programme not identified".
**Decision:** new flag `publishing.publishUnidentifiedProgramme: false` in `sources.json`. Projects from `programmeId: "infer"` sources whose programme could not be estimated from the title (no fallback) are left out of every public file; the "Programme not identified" filter option disappears. Removed: UDSM 73, "Project Titles 2019–2023" 57. The build prints the count per source.
**Alternatives:** list the 130 IDs in `excluded_projects.json` (rejected: future lists would need the same manual step).
**Consequences:** 2,063 projects published. Better programme signals (`config/programmes/*/signals.json`) or `programme_overrides.json` bring a project back.

## 2026-10-10: Remove titles that are not project titles
**Context:** after publishing UDSM, the user asked to remove titles that do not read as an engineering project (e.g. "Afya Yangu"); most were in "Programme not identified".
**Decision:** a reviewed list, `pipeline/config/excluded_projects.json` (project ID, title, reason), keeps 44 titles out of every public file, similarity list and search: 26 app names with no description, 9 too vague, 6 health or social campaign topics, 3 placeholders or duplicates ("W", "Test Project", a "Title: …" repeat). All are from the UDSM list. Titles that name a device or system stay, even if short. The build reports the count and any IDs that no longer match.
**Alternatives:** an automatic rule (word count, non-English words) (rejected: would also drop real short titles such as "Rain Alarm" and "Dual Axis Solar Tracker").
**Consequences:** 2,193 projects published. The excluded titles still teach the word-splitter vocabulary (exclusion is by project ID, which exists only after that step); no visible effect.

## 2026-10-10: All institutions published; DIT only when the header names DIT; nine new lists
**Context:** the user added nine `.docx` files to `raw/` and asked to include every list, even from other institutions such as UDSM, showing anything not confirmed as DIT as "Unconfirmed".
**Decision:**
- Public institution has two values only: `dit` when the document header names DIT, otherwise `unconfirmed` (the build rejects any other value). A named other institution goes in the source notes. This replaces the 2026-10-09 rule that a stated other institution (UDSM) is recorded as itself.
- UDSM list published (`unconfirmed`). New sources: EE BENG18 approved 2020/21, ETE BENG22 assessment 2025/26 (scores never extracted; two rows per group project merged), EE titles 2023/24 (numbered paragraphs, new `format: "numbered-paragraphs"`), EE OD23 (year not stated), 2014/15 and 2016/17 lists (programme estimated, EE fallback; MUST evidence in notes), "Project Titles" (nothing stated) and "Project Titles 2019–2023" (range, no single year). Only the new ETE 2024/25 Word file names DIT; it duplicates the published ETE 2024/25 list (67/67 titles), so it is processed but `publish: false`.
- Projects may have no single year: schema 3, `year` and `academicYear` nullable; undated projects sort last, are not year-filter options and are left out of year trends.
- "Unconfirmed" badge (text, dashed warn border) on project rows, idea-check matches, similar projects and the project page. Event labels come from `taxonomy.json` instead of a copy in `ProjectDetail.tsx`. New events: mini presentation, project assessment.
- Extraction skips header rows repeated inside one table. 31 correct compound words or product names added to `keepWords` (e.g. barcode, gateway, microgrid, travelled). Problem rules extended and a shared `food-quality` problem added.
**Alternatives:** keep UDSM unpublished until an institution switcher exists (rejected by the user); record each institution separately (rejected: user wants one "Unconfirmed" label); publish both ETE 2024/25 files (rejected: every project twice).
**Consequences:** 2,237 projects (was 1,007); existing project IDs unchanged. Unclassified: EE 4%, ETE 17%, COE 64%, unassigned 55%. First load ~203 KB gzipped (was ~148 KB; budget ~120 KB): the project index is now 104 KB. "Project Titles 2019–2023" looks like a themed idea list rather than a record of past projects; needs the user's confirmation.

## 2026-10-09: Theme switch (dark default, light mode) and collapsible problem areas
**Context:** the user asked to keep the existing dark look, add a light mode with a switch beside the menu icon, and make the problem categories collapsible.
**Decision:** dark is the default for every visitor; a sun/moon button in the top bar switches to light, remembered on the device (`hub.theme.v1`) and applied before first paint by an inline script in `index.html`, so there is no flash. The light palette keeps the documented brand colours (paper #FBFBF9, ink #172130, green #0B6E4F) and adds soft card shadows and a faint green glow behind the home hero. The Problems page groups areas into collapsible sections: the largest open by default, "Expand all / Collapse all", and every matching area open while filtering. New analytics event `theme_changed`.
**Alternatives:** follow the device's light/dark setting (the previous behaviour; replaced because the user wants dark as the default look).
**Consequences:** `index.html`, `styles.css`, `lib/theme.ts`, `Layout.tsx`, `Problems.tsx`, `analytics.ts`, `app/CLAUDE.md`. Main JS +0.5 KB, CSS +0.4 KB gzipped.

## 2026-10-09: Multiple programmes, phase 1 (data foundation, programme inference, institution rules)
**Context:** `docs/design/MULTI_PROGRAMME_DESIGN.md` phase 1, plus sections 0 and 10 and `docs/CONVERSION_NOTES.md`. Four new lists arrived (ETE, COE, ICT, UDSM).
**Decision:**
- Config split into `pipeline/config/shared/` and `programmes/<id>/`, with a programme catalogue in `programmes.json`. A project is tagged with shared rules plus its own programme's rules; its programme's problems are listed first. Verified with only EE data: identical IDs, tags, decisions and similar projects (`compare_outputs.py`); 5 projects show a different first problem.
- The four original sources are EE, level `beng` (user, 2026-10-09). One programme per project (no joint-programme projects). Data schema 2: `levelId`, `programmeProvenance`, `programmeConfidence`, similar projects split into same / other programmes (shown as one list until phase 4).
- Programme inference from titles for sources with `programmeId: "infer"`: weighted signals per programme, `high`/`low` confidence, the source's fallback wins ties and covers titles with no signal, user corrections in `programme_overrides.json`. Calibration on 930 known titles: 81% overall (EE 88%, COE 75%, ETE 13%), below the design's 90% target. ETE titles read like EE titles; that is a limit of title-only inference, not a missing word list.
- Institution as stated or `unconfirmed`. ETE = DIT; COE and ICT = unconfirmed; UDSM = `udsm`, processed but `publish: false`, so it is in no public file, similarity list or search vocabulary.
- Not stated stays unknown: ICT and UDSM level `null`; UDSM year `null`; COE year 2024/25 marked `yearProvenance: "inferred"`; ICT event "Title list" (header does not say title defence).
- Group projects: identical titles from different students in one source merge only when the source sets `mergeGroupTitles` (COE: 3 merges).
- Published on the site with labels: programme code badge on rows, idea-check results and similar projects; "Programme" and "Level" on the project page with "(estimated from the title)"; Programme filter (`?prog=`).
- Build fixes found on the way: the optional system spelling dictionary made output machine-dependent (removed; CHANGEOVER, PREPAYMENT, CARWASH, LOCKOUT added to `keepWords`); words with an explicit spelling fix are never split automatically; the privacy gate now also scans `reports/`.
**Alternatives:** keep new lists unpublished until the scope UX (rejected: user chose to publish with labels); publish UDSM hidden in the UI (rejected: it would shift DIT similarity scores and leak into data files); merge group titles in every list (rejected: could change EE data).
**Consequences:** first-load data +14 KB gzipped (project index 54 KB). ETE/COE/ICT are mostly unclassified (ETE 40%, COE 75%, ICT 78%) until their rules are written (phase 2). 24 ICT estimates are low-confidence and listed in the quality report for review.

## 2026-10-09: Document workflow adopted from the multi-programme design (section 9)
**Context:** `docs/design/MULTI_PROGRAMME_DESIGN.md` section 9 sets the wording for how Claude Code processes documents.
**Decision:** root `CLAUDE.md` rule 1 now uses the design's wording, plus "never modify source documents" and the pre-commit `git status` check. `pipeline/CLAUDE.md` gains the per-document procedure. `.claude/settings.json` already matched (Read denies removed 2026-10-08; Edit and Write denies on `raw/` and `private/` kept). `.gitignore` already ignores `raw/` and `private/`.
**Consequences:** `inspect_doc.py` and `docs/ADDING_DOCUMENTS.md`, both referenced by the design, do not exist yet; the procedure says so. Supersedes the 2026-10-08 rule wording below.

## 2026-10-08: Claude may read source documents; names still never published
**Context:** the user wants to hand new title lists (Word and PDF) to Claude to process. The goal of the privacy rule was always to keep names off the website, not to keep Claude from seeing the documents.
**Decision:** Claude may open and read source documents in `raw/`, `private/` or `HUB_RAW_DIR`. Unchanged: allow-list publishing, the privacy gate, and no names or registration numbers in `output/`, `app/`, config, reports, logs, tests or commits. Added: in chat, rows are referred to by `sourceId` + serial; source documents stay read-only (`.claude/settings.json` now denies Edit/Write there instead of Read).
**Alternatives:** keep Claude blind to the documents and have the user describe column layouts (rejected: slow, and the user asked for the change).
**Consequences:** `CLAUDE.md` rule 1, `.claude/settings.json`. Supersedes the read-deny part of "Personal documents may live outside the repo" (2026-10-07); keeping documents outside the repo is still allowed. Document contents are sent to Anthropic as part of the conversation when Claude reads them. PDF input still needs pipeline support (not built).

## 2026-10-08: Home page cards, centred layout and slide-out menu
**Context:** the user asked for a cleaner, more professional home page.
**Decision:** problems on the home page are now an equal-size card grid sorted by project count (most first), each showing "N projects"; this replaces the size-by-count index from the 2026-10-07 UX entry. On ≥900 px the hero, search and idea box are centred. A menu icon in the top-right opens a slide-out menu from the right listing every page (adds Home, Compare, About); the bottom tab bar on phones and top links on desktop stay. New analytics event `menu_opened`.
**Alternatives:** alphabetical cards (loses the "where effort went" signal); the menu replacing the top links or all navigation (rejected: bigger untested change before student testing).
**Consequences:** `Home.tsx`, `Layout.tsx`, `analytics.ts`, `styles.css`. Main JS +0.5 KB gzipped, CSS +0.3 KB. Phase 2 sessions should note whether students use the menu or the tab bar (`menu_opened` vs `page_viewed`).

## 2026-10-07: Personal documents may live outside the repo
**Decision:** `HUB_RAW_DIR` / `HUB_PRIVATE_DIR` env vars let the pipeline read Word files from outside the project; `.claude/settings.json` also denies reading `raw/`, `private/` and `*.docx`.
**Why:** deny rules guard Claude Code's file tools, but keeping files outside the repo is the strongest protection.

## 2026-10-07: Idea checker reuses pipeline rules and scoring
**Decision:** `search.json` ships the problem/technology/domain regex rules; the browser tags a typed idea exactly as the pipeline tags titles; same weights (text 0.55, problems 0.25, technologies 0.12, domains 0.08) and bands (0.55 / 0.32 / 0.18).
**Alternatives:** text-only TF-IDF. Rejected because it ranked "solar security system" above soil-moisture irrigation projects for an irrigation idea.

## 2026-10-07: Frontend with no UI, chart or router libraries
**Decision:** a custom 60-line router, CSS-only bars, system fonts, a single stylesheet.
**Why:** students on mobile data; first load ~110 KB gzipped. React Router can be added if nested routes are ever needed.

## 2026-10-07: UX patterns
Problem-first home ("What problem do you want to solve?") with a problem index sized by project count. Bottom tab bar on phones. Filters in a bottom sheet with live counts; each group's counts ignore its own filter so multi-select works. Filter changes replace history. Decision = icon + text. Similarity shown as bands with a "Why" line. Compare stacked A/B/C on phones.

## 2026-10-06: Older lists treated as institution "unconfirmed"
**Context:** the 2017/18, 2018/19 and 2019/20 documents never mention DIT; they reference MUST and Mbeya-area sites.
**Decision:** keep them, labelled `unconfirmed`, with notes; awaiting the user's confirmation.

## 2026-10-06: Alternative titles and glued words
Multi-line cells are split only when a line starts like a new title; alternatives become linked projects. Glued words are repaired using corpus vocabulary plus a `keepWords` list (after MICROPROCESSOR was wrongly split).

## 2026-10-05: Data processing principles
- Two-title rows in the 2026 document: the remark plus title similarity decides "same project reworded" vs "second proposal".
- Decisions carry provenance (`recorded` / `inferred`). Tags are `derived-from-title`.
- Problem descriptions describe the general problem only; **no generated solution summaries**.
- Privacy: allow-list publishing plus a privacy gate that fails the build. Students are linked across rows by a salted key that is never published.
- Stable content-hash IDs. Manifest-versioned, sharded JSON loaded lazily.
