# OAIP — Oxbridge Admissions Intelligence Programme

**A local-first Oxbridge admissions planning workspace for students, educators, and coaches.**

[![Open the live app](https://img.shields.io/badge/Live%20App-GitHub%20Pages-143B6D?style=flat-square&logo=github)](https://purysho.github.io/OIAP/)
[![CI](https://github.com/purysho/OIAP/actions/workflows/ci.yml/badge.svg)](https://github.com/purysho/OIAP/actions/workflows/ci.yml)
[![Pages Deploy](https://github.com/purysho/OIAP/actions/workflows/pages.yml/badge.svg)](https://github.com/purysho/OIAP/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1C7C7A?style=flat-square)](LICENSE)

![OAIP — Oxbridge Admissions Intelligence Programme](public/social-preview.png)

> **Live app:** [https://purysho.github.io/OIAP/](https://purysho.github.io/OIAP/) — runs entirely in the browser with no backend, no accounts, and no cloud uploads.

---

## Real output previews

The app exports selectable, searchable A4 worksheet PDFs (`ws-01`–`ws-12`) with embedded fonts — including Simplified Chinese glyphs for the China logistics worksheet (`ws-11`) — and works completely offline once cached.

| Course & Qualification Mapping (`ws-01`) | China / HK / Macau Logistics (`ws-11`) |
| :---: | :---: |
| ![Worksheet ws-01 rendered PDF preview](artifacts/ws-01-page-1.png) | ![Worksheet ws-11 rendered PDF preview with CJK text](artifacts/ws-11-page-1.png) |

| Evidence Journal & Reading Notes (`ws-02`) | Supercurricular Exploration (`ws-04`) |
| :---: | :---: |
| ![Worksheet ws-02 rendered PDF preview](artifacts/ws-02-page-1.png) | ![Worksheet ws-04 rendered PDF preview](artifacts/ws-04-page-1.png) |

To regenerate or add live UI screenshots after running `npm run build`, run `npm run capture:screenshots` (requires Playwright Chromium).

---

## Key features

- **Dual-mode workspace:** Switch between **Student** view and **Educator & Coach Console** from the top bar.
- **Local-first privacy:** Profiles, journals, drafts, and notes stay in browser `localStorage` (`oaip_workspace_v1`). Export and import validated JSON backups any time, with zero server uploads.
- **64 Oxford & Cambridge course routes:** Eligibility checker, entry-year deadline engine, and RFC 5545-safe `.ics` calendar export (including China/HK/Macau ESAT sitting windows).
- **40 global qualification systems across 8 regions:** UK & Ireland, International, East & Southeast Asia, South Asia, Americas, Europe, Middle East & Africa, and Oceania — with honest `Verify current cycle page` flags and official Oxford/Cambridge links instead of fabricated conversions.
- **Evidence Journal → UCAS 3-question planner:** 4,000-character total budget (350-character minimum per answer), 5-point non-ghostwriting self-review rubric, and local draft version history (up to 12 snapshots).
- **Test preparation & interviews:** Timed Drills & Past-Paper Log, Test Error Log, and **28 original thinking-aloud interview prompts** across 7 subject playbooks (`Foundation`, `Core`, `Stretch`) with a countdown timer and 0–4 developmental rubric.
- **Educator & Coach Console:** Module & worksheet assignment tracker (`M01`–`M21`, `ws-01`–`ws-12`) synced to the Student Overview, plus formula-safe UTF-8 CSV cohort export.
- **Selectable-text worksheet PDFs (`ws-01`–`ws-12`):** Built client-side with `pdf-lib` and embedded DM Sans, Source Serif 4, and Noto Sans SC font subsets, precached in the service worker (`oaip-offline-v4`) for offline export.
- **Bilingual navigation & accessibility:** Optional **EN / 中文** top-bar toggle, Help & Quick-Start modal, skip link, modal focus traps, Escape-key closing, and `aria-live` status notices.

---

## What OAIP is *not*

OAIP is deliberately scoped to honest, student-authored preparation:
- **No AI ghostwriting** of personal statements or essays.
- **No admissions prediction** or fabricated offer probabilities.
- **No unverified grade conversions** or invented citations (`Verify current cycle page` / `Pending live verification` flags mark anything that needs live checking).
- **No cloud accounts or telemetry** by default.
- **Web-only PWA** — no desktop/Electron installers are built for this repository.

---

## Run locally

```bash
npm install
npm run dev
```

Run checks and build:

```bash
npm run typecheck
npm test
npm run build
```

Run the Playwright browser smoke tests against the production build:

```bash
npx playwright install --with-deps chromium
npm run test:e2e
```

---

## Documentation

- [Release & GitHub Pages setup](docs/release.md)
- [Shipping Playbook](docs/SHIPPING-PLAYBOOK.md)
- [Handoff & known limits](HANDOFF.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)

---

## Licence

[MIT](LICENSE) © 2026 Purysho
