# Changelog

All notable changes to OAIP (`purysho/OIAP`) are documented in this file.

## [1.0.0] — 2026-12-22

### Added
- Dual-mode **Student Workspace** and **Educator & Coach Console** with local-first `localStorage` persistence and JSON export/import backup validation.
- **64 Oxford & Cambridge course routes**, eligibility checker, entry-year deadline engine, and RFC 5545-safe `.ics` calendar export (including China/HK/Macau ESAT sitting windows).
- **40 global qualification systems across 8 regions** (UK & Ireland, International, East & Southeast Asia, South Asia, Americas, Europe, Middle East & Africa, Oceania) with honest `Verify current cycle page` flags and official Oxford/Cambridge links.
- **Evidence Journal → 3-question UCAS planner** (4,000-character budget, 350-character minimums), 5-point non-ghostwriting self-review rubric, and local draft version history (up to 12 snapshots).
- **Test preparation:** Timed Drills & Past-Paper Log alongside structured Test Error Log.
- **Subject Playbooks & Interview Bank:** 28 original thinking-aloud prompts across 7 subject families (`Foundation`, `Core`, `Stretch`), countdown timer, and internal 0–4 developmental rubric.
- **Educator Console depth:** Module & worksheet assignment tracker (`M01`–`M21`, `ws-01`–`ws-12`) synced to the Student Overview, plus formula-safe UTF-8 CSV cohort export.
- **Selectable-text worksheet PDF export (`ws-01`–`ws-12`):** Embedded DM Sans, Source Serif 4, and Noto Sans SC font subsets (`pdf-lib`), offline precached via service worker (`oaip-offline-v4`), plus responsive HTML preview modal.
- **Bilingual navigation toggle (`EN / 中文`)**, **Help & Quick-Start modal**, skip link, modal focus traps, and `aria-live` status notices.
- **Repo & CI readiness:** Relative base paths (`./`) for GitHub Pages subpath hosting at `/OIAP/`, Playwright E2E smoke suite (`tests/e2e.spec.js`), `scripts/serve-dist.mjs`, `scripts/capture-screenshots.mjs`, `ci.yml`, and `pages.yml`.
