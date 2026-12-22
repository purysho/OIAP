# Changelog

All notable changes to OAIP (`purysho/OIAP`) are documented in this file.

## [1.0.0] — 2026-12-22

### Added
- Dual-mode **Student Workspace** and **Educator & Coach Console** with local-first `localStorage` persistence and JSON export/import backup validation.
- **Automatic Exploration mode (age band under 14):** `src/utils/ageBand.ts` derives the band from the profile's free-text `age` (under 14 → exploration, 14+ → standard) with a school-stage fallback (Years/Grades 7–9, MYP, KS3 → exploration; Year 10+, GCSE, A Level, IB DP, Sixth Form → standard) and a fail-open default to the full workspace — no new stored field and no manual toggle. In Student mode an exploration student lands on the **4–6 years before entry** stage (Overview early-stage checklist, collapsed later roadmap stages, no deadlines panel), the `UCAS & Test Prep` and `Interviews & Playbooks` tabs are hidden and redirected to Overview, and the Evidence Journal copy drops UCAS-draft wording; a 16-year-old keeps everything and the Educator Console is never gated. Profile editor shows a read-only age-band readout, and Help explains the rule.
- **64 Oxford & Cambridge course routes**, eligibility checker, entry-year deadline engine, and RFC 5545-safe `.ics` calendar export (including China/HK/Macau ESAT sitting windows).
- **40 global qualification systems across 8 regions** (UK & Ireland, International, East & Southeast Asia, South Asia, Americas, Europe, Middle East & Africa, Oceania) with honest `Verify current cycle page` flags and official Oxford/Cambridge links.
- **Evidence Journal → 3-question UCAS planner** (4,000-character budget, 350-character minimums), 5-point non-ghostwriting self-review rubric, and local draft version history (up to 12 snapshots).
- **Test preparation:** Timed Drills & Past-Paper Log alongside structured Test Error Log.
- **Subject Playbooks & Interview Bank:** 28 original thinking-aloud prompts across 7 subject families (`Foundation`, `Core`, `Stretch`), countdown timer, and internal 0–4 developmental rubric.
- **Educator Console depth:** Module & worksheet assignment tracker (`M01`–`M21`, `ws-01`–`ws-12`) synced to the Student Overview, plus formula-safe UTF-8 CSV cohort export.
- **Selectable-text worksheet PDF export (`ws-01`–`ws-12`):** Embedded DM Sans, Source Serif 4, and Noto Sans SC font subsets (`pdf-lib`), offline precached via service worker (`oaip-offline-v4`), plus responsive HTML preview modal.
- **Bilingual navigation toggle (`EN / 中文`)**, **Help & Quick-Start modal**, skip link, modal focus traps, and `aria-live` status notices.
- **One-click installation:** in-app **Install app** button wired to `beforeinstallprompt`/`appinstalled` (web builds only), plus desktop installers for Windows (`OAIP-Windows-x64-Setup.exe`), macOS (`OAIP-macOS-arm64.dmg`, `OAIP-macOS-x64.dmg`) and Linux (`OAIP-Linux-x64.AppImage`, `OAIP-Linux-x64.deb`) with `SHA256SUMS.txt`. README download badges stay labelled `pending` until the `v1.0.0` tag release exists (release first, buttons second).
- **Hardened Electron shell:** `electron/main.cjs` serves the bundled `dist/` over a private `oiap://bundle/` scheme with context isolation, sandbox, denied permissions, blocked network requests, external links opened in the user's browser, and a `--smoke` self-check; `electron-builder.yml`, `desktop-assets/icon.png` and `vite build --mode desktop` (`__DESKTOP__`) support it.
- **Desktop release workflow:** `.github/workflows/desktop-release.yml` builds candidate installers on every push to `main` (artifacts only) and publishes one checksummed GitHub Release on matching `v*` tags, never overwriting an existing release.
- **Repo & CI readiness:** Relative base paths (`./`) for GitHub Pages subpath hosting at `/OIAP/` and the desktop bundle, Playwright E2E smoke suite (`tests/e2e.spec.js`), desktop artifact-contract tests (`tests/desktop.test.ts`), `scripts/serve-dist.mjs`, `scripts/capture-screenshots.mjs`, `ci.yml`, `pages.yml`, and `desktop-release.yml`.
