# Release & Deployment Guide

## Deliverable scope
- **Repository:** `https://github.com/purysho/OIAP`
- **Live site:** `https://purysho.github.io/OIAP/`
- **Deliverable type:** Web-only static Progressive Web App (PWA). No desktop/Electron binaries are produced for this repo.
- **Service worker cache version:** `oaip-offline-v4` in `public/sw.js` (bump this string whenever shipping cached asset or font changes).

## Automated workflows
1. **`.github/workflows/ci.yml`** — runs on pushes and pull requests to `main`:
   - `checks`: typecheck (`npm run typecheck`) → unit/PDF tests (`npm test` → `bun test tests/*.test.ts`) → production build (`npm run build`).
   - `e2e`: installs Chromium with `--with-deps`, builds `dist/`, and runs `npm run test:e2e` against `scripts/serve-dist.mjs`. Uploads `playwright-report/` on failure.
2. **`.github/workflows/pages.yml`** — runs on pushes to `main` (and manual `workflow_dispatch`):
   - Builds `dist/` with relative asset base (`./`) and deploys to GitHub Pages via `actions/deploy-pages@v4`.

## First-time GitHub setup (owner)
1. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main`. Wait for **CI** and **Deploy GitHub Pages** to turn green.
3. Open **About** (gear icon on the repo front page):
   - Website: `https://purysho.github.io/OIAP/`
   - Topics: `oxbridge`, `ucas`, `admissions`, `education`, `local-first`, `pwa`, `react`, `typescript`
   - Social preview image: upload `public/social-preview.png` under **Settings → General → Social preview**.
