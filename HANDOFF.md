# Handoff & Known Limitations — OAIP (`purysho/OIAP`) v1.0.0

This document summarises what is complete, what is deliberately unverified or out of scope, and how to run and ship `purysho/OIAP`.

## Current state (v1.0.0)
- **Deliverable:** Web-only static React + Vite + TypeScript Progressive Web App (PWA).
- **Dual hosting paths:** Relative asset base (`base: './'` in `vite.config.ts`) and `./` references in `index.html`, `src/main.tsx`, `src/utils/pdfFonts.ts`, `public/manifest.webmanifest`, and `public/sw.js` (`oaip-offline-v4`) so the same `dist/` build works at `/` and at `https://purysho.github.io/OIAP/`.
- **Persistence:** Client-side `localStorage` (`oaip_workspace_v1`) with validated JSON backup/restore (`src/utils/backupValidation.ts`). Zero backend, zero database, zero secrets.
- **Automated workflows:**
  - `.github/workflows/ci.yml` — typecheck (`npm run typecheck`), unit/PDF tests (`bun test tests`), production build (`npm run build`), and Chromium E2E (`npm run test:e2e` via `playwright.config.js` + `scripts/serve-dist.mjs`).
  - `.github/workflows/pages.yml` — builds `dist/` and deploys to GitHub Pages via `actions/deploy-pages@v4` on pushes to `main`.

## Known limitations & honest verification flags
1. **18 blueprint expert leads (`Pending live verification`):** External web search was unavailable during packaging, so unverified leads and projected future-cycle test dates remain explicitly labelled rather than fabricated.
2. **Global qualifications (40 systems across 8 regions):** Only baseline UK, IB, and Gaokao entries carry the `2026–27 baseline` verification flag. Newly added international qualifications are labelled `Verify current cycle page` with direct official Oxford and Cambridge links.
3. **Playwright E2E in CI vs. sandbox:** `tests/e2e.spec.js` is committed and wired into `.github/workflows/ci.yml` (`e2e` job with `npx playwright install --with-deps chromium`). In restricted sandbox environments without Chromium system libraries, GitHub Actions CI is the authoritative E2E runner.
4. **Offline preview font request:** In offline headless environments, the external Google Fonts stylesheet request logs a blocked network error (`net::ERR_FAILED`). Exported worksheet PDFs use bundled local TTF subsets under `public/fonts/` and are unaffected.
5. **Web-only scope:** No Electron/desktop builds, no human coaching, no admissions prediction, no cloud accounts, and no AI ghostwriting are included.

## Verification commands
```bash
npm run typecheck
npm test
npm run build
npm run test:e2e          # requires: npx playwright install --with-deps chromium
npm run capture:screenshots
```

## Owner setup checklist after pushing to `main`
1. **Settings → Pages → Build and deployment → Source:** select **GitHub Actions**.
2. Wait for **CI** and **Deploy GitHub Pages** workflows to pass.
3. **About (gear icon):** set Website to `https://purysho.github.io/OIAP/`, add topics (`oxbridge`, `ucas`, `admissions`, `education`, `local-first`, `pwa`, `react`, `typescript`), and upload `public/social-preview.png` under **Settings → General → Social preview**.
