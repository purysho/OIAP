# Shipping Playbook — OAIP (`purysho/OAIP`)

Standard release checklist followed by `purysho/OAIP` (installable web PWA + Electron desktop apps), aligned with `Tempo` and the EduBoard/Scatter repository structure.

## Principle: release first, buttons second
A download button is a promise. README links point at fixed asset names on the latest release, but their badges stay labelled **pending** until the tag release exists, its checksums verify, and an installer has been run. Never flip a badge early, never link to a file that does not exist, and never claim Pages, release or installer verification that has not been observed.

## 1. Repository hygiene
- Clean root with no platform/workspace config files (`wrangler.jsonc`, `freecode.jsonc`, `*.zip`, `*.log`, `node_modules/`, `dist/`, `release/`).
- `.gitignore` excludes dependencies, build artifacts, desktop `release/` output, Playwright reports, archives, logs, and workspace files.
- Standard files present: `README.md`, `LICENSE` (MIT), `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, `HANDOFF.md`, `docs/release.md`, `docs/SHIPPING-PLAYBOOK.md`, `electron/main.cjs`, `electron-builder.yml`, `desktop-assets/icon.png`.

## 2. Deliverable honesty
- README badges link only to real, named endpoints: the fixed GitHub Release assets (labelled `pending` until the tag release exists), GitHub Pages, and workflows.
- All README images point to real files committed in the repository (`public/social-preview.png`, `artifacts/ws-*-page-1.png`).
- First-run notes for unsigned installers are stated plainly in `README.md`.

## 3. Dual-path static hosting & desktop shell
- `vite.config.ts` sets `base: './'` for both web (`/OAIP/` or `/`) and desktop (`--mode desktop` defines `__DESKTOP__`).
- `index.html`, `src/main.tsx`, `src/utils/pdfFonts.ts`, `public/manifest.webmanifest`, and `public/sw.js` use relative `./` URLs.
- Desktop builds never register the service worker (`!__DESKTOP__`).
- `electron/main.cjs` serves `dist/` over a private `oaip://bundle/` scheme with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`; denies permissions; blocks network outside `oaip://`, `devtools://`, `data:` and `blob:`; opens `https://` links in the user's browser.
- Service worker cache name is bumped on cached asset changes (currently `oaip-offline-v4`).

## 4. Automated verification gates
- `npm run typecheck` (`tsc -p tsconfig.json --noEmit`)
- `npm test` (`bun test tests/*.test.ts` — unit, deadline engine, backup validation, global qualifications, selectable-text PDF and desktop/artifact-contract tests)
- `npm run build` (`vite build` → `dist/`)
- `npm run build:desktop` (`vite build --mode desktop`)
- `npm run test:e2e` (Playwright Chromium smoke suite in `.github/workflows/ci.yml` against `scripts/serve-dist.mjs`)
- `desktop-release.yml` runs `electron --smoke` on each unpacked installer before uploading artifacts.

## 5. GitHub Pages deployment
- `.github/workflows/pages.yml` deploys `dist/` via `actions/deploy-pages@v4` on pushes to `main` and manual `workflow_dispatch`.
- Owner sets **Settings → Pages → Source: GitHub Actions** once.

## 6. Candidate desktop builds
- Every push to `main` (or **Actions → Desktop release → Run workflow**) builds installers as artifacts only. Nothing is published.
- Download `oaip-windows-x64`, `oaip-macos-arm64`, `oaip-macos-x64`, `oaip-linux-x64`, `oaip-release-files`; test on real hardware where possible and record exactly what was tested.

## 7. Tag release
- Ensure `package.json` version matches the intended tag.
- `git tag -a v1.0.0 -m "OAIP 1.0.0" && git push origin v1.0.0`.
- The tag run validates the tag against `package.json`, builds all four platforms, smoke-tests each unpacked app, asserts the exact five installers, generates and verifies `SHA256SUMS.txt`, refuses to overwrite an existing release, and publishes one GitHub Release.

## 8. Buttons second
- Verify the release assets and `SHA256SUMS.txt`.
- Only then replace each README badge's `pending` text with the live platform download label (colours unchanged), remove the pending callout, and link the release notes.

## 9. Source archive verification (`OAIP-source.zip`)
Before delivery, package via allowlist only and verify with Python `zipfile`:
- Integrity check (`testzip() is None`)
- Forbidden entries absent (`node_modules/`, `dist/`, `release/`, `test-results/`, `playwright-report/`, `wrangler.jsonc`, `freecode.jsonc`, `*.zip`, `*.log`)
- Required files present (`package.json`, `package-lock.json`, `README.md`, `HANDOFF.md`, `electron/main.cjs`, `electron-builder.yml`, `desktop-assets/icon.png`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `.github/workflows/desktop-release.yml`, `tests/e2e.spec.js`, `public/social-preview.png`)
- Every image referenced in `README.md` exists inside the archive.

---

## §13 Project Log

| Project | Repo | Version | Type | Live URL | Workflows | Status |
| --- | --- | --- | --- | --- | --- | --- |
| OAIP | `purysho/OAIP` | `1.0.0` | Installable PWA + Electron desktop apps (Win/macOS/Linux) | `https://purysho.github.io/OAIP/` | `ci.yml`, `pages.yml`, `desktop-release.yml` | `v1.0.0` release published 2026-12-24 (5 installers + `SHA256SUMS.txt` live); badges flipped; archive-verified 2026-12-24 |
