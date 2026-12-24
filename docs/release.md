# Release & Deployment Guide

## Deliverable scope
- **Repository:** `https://github.com/purysho/OAIP`
- **Live site:** `https://purysho.github.io/OAIP/`
- **Deliverables:** installable web PWA **plus** desktop apps for Windows, macOS and Linux built from the same `dist/` bundle.
- **Service worker cache version:** `oaip-offline-v4` in `public/sw.js` (bump this string whenever shipping cached asset or font changes).

## Automated workflows
1. **`.github/workflows/ci.yml`** — runs on pushes and pull requests to `main`:
   - `checks`: typecheck (`npm run typecheck`) → unit/PDF/desktop-contract tests (`npm test` → `bun test tests/*.test.ts`) → production build (`npm run build`).
   - `e2e`: installs Chromium with `--with-deps`, builds `dist/`, and runs `npm run test:e2e` against `scripts/serve-dist.mjs`. Uploads `playwright-report/` on failure.
2. **`.github/workflows/pages.yml`** — runs on pushes to `main` (and manual `workflow_dispatch`):
   - Builds `dist/` with relative asset base (`./`) and deploys to GitHub Pages via `actions/deploy-pages@v4`.
3. **`.github/workflows/desktop-release.yml`** — runs on every push to `main`, manual `workflow_dispatch`, and `v*` tags:
   - **Push to `main` / manual dispatch:** candidate builds only (nothing is published). Installers are uploaded as workflow artifacts: `oaip-windows-x64`, `oaip-macos-arm64`, `oaip-macos-x64`, `oaip-linux-x64`, and the checksummed `oaip-release-files`.
   - **Tag `vX.Y.Z` matching `package.json` `version`:** builds all four platform jobs, smoke-tests the unpacked Windows, macOS x64 and Linux apps (`--smoke`), verifies the macOS arm64 app's arm64-only slices and signature (it is cross-built on `macos-15-intel`; GitHub's `macos-15` arm64 runner pool regularly fails with "The job was not acquired by Runner of type hosted", which would otherwise abort the release), generates and verifies `SHA256SUMS.txt`, and publishes one GitHub Release with the five fixed asset names. An existing release is never overwritten. To launch-test the Apple-silicon build natively, install `OAIP-macOS-arm64.dmg` on an Apple-silicon Mac, or run `npm run electron:smoke` there.

## Fixed desktop asset names
| Platform | Asset |
| --- | --- |
| Windows 10/11 (x64, NSIS) | `OAIP-Windows-x64-Setup.exe` |
| macOS 12+ (Apple silicon) | `OAIP-macOS-arm64.dmg` |
| macOS 12+ (Intel) | `OAIP-macOS-x64.dmg` |
| Linux (x64, portable) | `OAIP-Linux-x64.AppImage` |
| Linux Debian/Ubuntu (x64) | `OAIP-Linux-x64.deb` |
| Checksums | `SHA256SUMS.txt` |

`electron-builder.yml` sets these names under each target (Linux `${arch}` is rewritten by electron-builder, so the AppImage and `.deb` names are fixed explicitly), `.github/workflows/desktop-release.yml` asserts them, and `tests/desktop.test.ts` keeps the builder config, workflow, README links and badge text in agreement.

## Release-first, buttons-second policy
- The README download badges point at `https://github.com/purysho/OAIP/releases/latest/download/<asset>` and are labelled **v1.0.0**: they stayed `pending` until the `v1.0.0` tag published the release and all six asset URLs returned 200 (2026-12-24).
- For future releases, never flip a badge to a live download label before the release exists; never link to an asset that has not been produced.
- Unsigned installers: macOS uses ad-hoc signing (`mac.identity: "-"`), no notarization, no Windows EV certificate. First-run instructions live in `README.md`.

## Desktop shell
- `electron/main.cjs` serves `dist/` through a private `oaip://bundle/` scheme with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `webviewTag: false`.
- All permission requests are denied; `webRequest.onBeforeRequest` allows only `oaip://`, `devtools://`, `data:` and `blob:` URLs.
- External `https://` links open in the user's browser via `shell.openExternal`; navigation away from the bundle is prevented.
- `--smoke` loads the bundled renderer, waits for the OAIP shell, switches to the Educator & Coach Console and exits `0` with `SMOKE_OK`.
- Desktop builds never register the service worker (`!__DESKTOP__` guard in `src/main.tsx`, `__DESKTOP__` defined by `vite build --mode desktop`).

## Package scripts
```bash
npm run build            # web production build for /OAIP/ (or /) in dist/
npm run build:desktop    # typecheck + relative-base desktop build
npm run package:dir      # unpacked desktop app for the current OS
npm run dist:win         # Windows NSIS installer (on Windows)
npm run dist:mac         # macOS DMG (arm64 + x64, on macOS)
npm run dist:linux       # Linux AppImage + .deb (on Linux)
npm run electron:smoke   # smoke-test the built desktop app
```

## First-time GitHub setup (owner)
1. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. Push to `main`. Wait for **CI**, **Deploy GitHub Pages** and the candidate **Desktop release** run to turn green.
3. Download the candidate installers from the **Desktop release** run's Artifacts section, install them on real hardware, and record what was tested.
4. When verified, create and push the tag that matches `package.json` version:
   ```bash
   git tag -a v1.0.0 -m "OAIP 1.0.0"
   git push origin v1.0.0
   ```
5. Wait for the tag run of **Desktop release** to publish the GitHub Release and `SHA256SUMS.txt`. Verify checksums, then change the five README badges from `pending` to the live platform labels (keep the URLs unchanged) and commit.
6. Open **About** (gear icon on the repo front page):
   - Website: `https://purysho.github.io/OAIP/`
   - Topics: `oxbridge`, `ucas`, `admissions`, `education`, `local-first`, `pwa`, `electron`, `react`, `typescript`
   - Social preview image: upload `public/social-preview.png` under **Settings → General → Social preview**.
