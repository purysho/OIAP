# Shipping Playbook — OAIP (`purysho/OIAP`)

Standard release checklist followed by `purysho/OIAP` (web-only static PWA), aligned with the EduBoard/Scatter repository structure.

## 1. Repository hygiene
- Clean root with no platform/workspace config files (`wrangler.jsonc`, `freecode.jsonc`, `*.zip`, `*.log`, `node_modules/`, `dist/`).
- `.gitignore` excludes dependencies, build artifacts, Playwright reports, archives, logs, and workspace files.
- Standard community files present: `README.md`, `LICENSE` (MIT), `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, `HANDOFF.md`, `docs/release.md`.

## 2. Deliverable honesty
- Web-only PWA: **no** fake desktop download badges, **no** `desktop-release.yml`.
- Badges in `README.md` link only to real live endpoints (GitHub Pages URL, `ci.yml`, `pages.yml`, `LICENSE`).
- All README images point to real files committed in the repository (`public/social-preview.png`, `artifacts/ws-*-page-1.png`).

## 3. Dual-path static hosting
- `vite.config.ts` sets `base: './'`.
- `index.html`, `src/main.tsx`, `src/utils/pdfFonts.ts`, `public/manifest.webmanifest`, and `public/sw.js` use relative `./` URLs.
- Service worker cache name is bumped on cached asset changes (currently `oaip-offline-v4`).

## 4. Automated verification gates
- `npm run typecheck` (`tsc -p tsconfig.json --noEmit`)
- `bun test tests` (unit, deadline engine, backup validation, global qualifications, and selectable-text PDF tests)
- `npm run build` (`vite build` → `dist/`)
- `npm run test:e2e` (Playwright Chromium smoke suite in `.github/workflows/ci.yml` against `scripts/serve-dist.mjs`)

## 5. GitHub Pages deployment
- `.github/workflows/pages.yml` deploys `dist/` via `actions/deploy-pages@v4` on pushes to `main` and manual `workflow_dispatch`.
- Owner sets **Settings → Pages → Source: GitHub Actions** once.

## 6. Source archive verification (`OIAP-source.zip`)
Before delivery, package via allowlist only and verify with Python `zipfile`:
- Integrity check (`testzip() is None`)
- Forbidden entries absent (`node_modules/`, `dist/`, `test-results/`, `playwright-report/`, `wrangler.jsonc`, `freecode.jsonc`, `*.zip`, `*.log`)
- Required files present (`package.json`, `package-lock.json`, `README.md`, `HANDOFF.md`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `tests/e2e.spec.js`, `public/social-preview.png`)
- Every image referenced in `README.md` exists inside the archive.

---

## §13 Project Log

| Project | Repo | Version | Type | Live URL | Workflows | Status |
| --- | --- | --- | --- | --- | --- | --- |
| OAIP | `purysho/OIAP` | `1.0.0` | Web-only static PWA | `https://purysho.github.io/OIAP/` | `ci.yml`, `pages.yml` | Packaged & archive-verified (2026-12-22) |
