# Handoff & Known Limitations — OAIP (`purysho/OAIP`) v1.0.0

This document summarises what is complete, what is deliberately unverified or out of scope, and how to run and ship `purysho/OAIP`.

## Current state (v1.0.0)
- **Deliverables:** Installable web PWA **plus** Electron desktop apps for Windows, macOS and Linux built from the same `dist/` bundle.
- **Dual web hosting paths:** Relative asset base (`base: './'` in `vite.config.ts`) and `./` references in `index.html`, `src/main.tsx`, `src/utils/pdfFonts.ts`, `public/manifest.webmanifest`, and `public/sw.js` (`oaip-offline-v6`) so the same `dist/` build works at `/` and at `https://purysho.github.io/OAIP/`.
- **Zero external font requests:** UI fonts (`DM Sans` 400/500/700 and `Source Serif 4` 600/700) load locally via `@font-face` in `index.html` from `./fonts/*.ttf` (already precached for offline PDF export). No runtime calls to Google Fonts.
- **One-click installation:**
  - **Web/PWA:** top-bar **Install app** button appears when the browser fires `beforeinstallprompt` (Chrome/Edge) and triggers the native install prompt; hidden in the desktop app.
  - **Desktop:** five fixed installer asset names (`OAIP-Windows-x64-Setup.exe`, `OAIP-macOS-arm64.dmg`, `OAIP-macOS-x64.dmg`, `OAIP-Linux-x64.AppImage`, `OAIP-Linux-x64.deb`) plus `SHA256SUMS.txt`. The **v1.0.0** GitHub Release published these assets on 2026-12-24, and the README badges were flipped from **pending** to **v1.0.0** only after every asset URL returned 200 (**release first, buttons second**).
- **Persistence:** Client-side `localStorage` (`oaip_workspace_v1`) in the browser or the desktop app's local profile, with validated JSON backup/restore (`src/utils/backupValidation.ts`). Zero backend, zero database, zero secrets.
- **Exploration mode (automatic age band):** `src/utils/ageBand.ts` computes the band from the profile — under 14 (or Years/Grades 7–9, MYP, KS3 when age is blank) → exploration; 14+ or no readable signal → standard. There is no stored `ageBand` field and no manual toggle. In Student mode only, exploration hides `UCAS & Test Prep` and `Interviews & Playbooks` from the nav, redirects those tabs to Overview, leads Overview with the **4–6 years before entry** stage and collapses later roadmap stages; the Educator Console is never gated. Changing the age to 14+ (or lowering it) switches the view immediately.
- **Automated workflows:**
  - `.github/workflows/ci.yml` — typecheck (`npm run typecheck`), unit/PDF/desktop-contract tests (`npm test` → `bun test tests/*.test.ts`), production build (`npm run build`), and Chromium E2E (`npm run test:e2e` via `playwright.config.js` + `scripts/serve-dist.mjs`).
  - `.github/workflows/pages.yml` — builds `dist/` and deploys to GitHub Pages via `actions/deploy-pages@v4` on pushes to `main`.
  - `.github/workflows/desktop-release.yml` — every push to `main` builds candidate installers as workflow artifacts (nothing published); pushing a `v*` tag matching `package.json` builds all platforms, smoke-tests each unpacked app, generates/verifies `SHA256SUMS.txt`, refuses overwrite, and publishes one GitHub Release.

## Known limitations & honest verification flags
1. **Desktop release published (resolved 2026-12-24):** The `v1.0.0` tag published the GitHub Release with all five installers and `SHA256SUMS.txt`; all six asset URLs return 200 and the README badges show the live `v1.0.0` release. `uploads/` and `AGENTS.md` are untracked from the repository and ignored in `.gitignore`.
2. **Installers are unsigned:** Windows uses NSIS (SmartScreen may warn), macOS is ad-hoc signed (`identity: "-"`) but not notarized, Linux ships AppImage + `.deb`. First-run instructions are in `README.md`.
3. **Electron smoke tests run in CI, not this sandbox:** `electron/main.cjs` is syntax-checked locally, and the authoritative `--smoke` runs happen on GitHub's Windows, macOS x64 (`macos-15-intel`) and Linux runners inside `desktop-release.yml`. The macOS arm64 DMG is cross-built on `macos-15-intel` and verified by arm64-only binary slices (`lipo -archs`) plus `codesign --verify` rather than launched — GitHub's `macos-15` arm64 runner pool frequently fails to allocate ("The job was not acquired by Runner of type hosted"). To launch-test it natively, install the arm64 DMG on an Apple-silicon Mac or run `npm run electron:smoke` there.
4. **18 blueprint expert leads (`Pending live verification`):** External web search was unavailable during packaging, so unverified leads and projected future-cycle test dates remain explicitly labelled rather than fabricated.
5. **Global qualifications (40 systems across 8 regions):** Only baseline UK, IB, and Gaokao entries carry the `2026–27 baseline` verification flag. Newly added international qualifications are labelled `Verify current cycle page` with direct official Oxford and Cambridge links.
6. **Playwright E2E in CI vs. sandbox:** `tests/e2e.spec.js` is committed and wired into `.github/workflows/ci.yml` (`e2e` job with `npx playwright install --with-deps chromium`). In restricted sandbox environments without Chromium system libraries, GitHub Actions CI is the authoritative E2E runner.
7. **Zero external font dependency (resolved):** External Google Fonts links have been removed from `index.html`. `DM Sans` and `Source Serif 4` are now served locally from `./fonts/*.ttf` via `@font-face` (already precached by `oaip-offline-v6` and embedded in exported worksheet PDFs), with system fallbacks for CJK and out-of-subset characters.
8. **Exploration mode is a view rule, not a lock:** it relies on the age/school stage typed into the local profile and applies only to Student mode; anyone using the Educator & Coach Console or clearing `age`/stage to something unreadable sees the full workspace (the default is fail-open by design). It is not parental-control software or a safeguarding measure.
9. **Local storage is not encrypted:** `localStorage` (`oaip_workspace_v1`) stores student profiles in plain JSON inside the browser/desktop profile. Schools should follow their own data-protection policies before entering real identifiable data for minors.
10. **Naming note:** The product is **OAIP** (*Oxbridge Admissions Intelligence Programme*) and the GitHub repository is `purysho/OAIP` (`https://github.com/purysho/OAIP`, live app at `https://purysho.github.io/OAIP/`). Internal keys such as `oaip_workspace_v1`, `oaip-offline-v6` and the `oaip://` desktop scheme already use the OAIP initials.
11. **Out of scope:** human coaching, admissions prediction, cloud accounts, and AI ghostwriting.

## Verification commands
```bash
npm run typecheck
npm test
npm run build
npm run build:desktop
npm run test:e2e          # requires: npx playwright install --with-deps chromium
npm run capture:screenshots
```

## Owner setup checklist after pushing to `main`
1. **Settings → Pages → Build and deployment → Source:** select **GitHub Actions**.
2. Wait for **CI**, **Deploy GitHub Pages**, and the candidate **Desktop release** run to pass; download candidate installers from the run's Artifacts and test them on real hardware.
3. **Tag the release (done for v1.0.0 on 2026-12-24):** the `v1.0.0` tag published the GitHub Release and `SHA256SUMS.txt`, all six asset URLs returned 200, and the five README badges were flipped from `pending` to `v1.0.0`. For future releases, repeat the same sequence: tag matching `package.json` → wait for **Desktop release** → verify checksums → flip badges.
4. **About (gear icon):** set Website to `https://purysho.github.io/OAIP/`, add topics (`oxbridge`, `ucas`, `admissions`, `education`, `local-first`, `pwa`, `electron`, `react`, `typescript`), and upload `public/social-preview.png` under **Settings → General → Social preview**.
