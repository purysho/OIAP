# OAIP — Oxbridge Admissions Intelligence Programme

**A local-first Oxbridge admissions planning workspace for students, educators, and coaches.**

> **Naming note:** The product is **OAIP** (*Oxbridge Admissions Intelligence Programme*), and the GitHub repository is **`purysho/OAIP`** at [https://github.com/purysho/OAIP](https://github.com/purysho/OAIP) (live app at [https://purysho.github.io/OAIP/](https://purysho.github.io/OAIP/)).

▶ [Open the live app](https://purysho.github.io/OAIP/) · Source: https://github.com/purysho/OAIP · Version 1.0.0 · MIT licence · English (UK) and Simplified Chinese

[![Download for Windows — pending](https://img.shields.io/badge/Download%20for%20Windows-pending-0067c0?style=for-the-badge)][win]
[![Download for macOS — pending](https://img.shields.io/badge/Download%20for%20macOS-pending-2f2f2f?style=for-the-badge&logo=apple&logoColor=white)][mac-arm]
[![macOS Intel — pending](https://img.shields.io/badge/macOS%20Intel-pending-2f2f2f?style=for-the-badge&logo=apple&logoColor=white)][mac-x64]
[![Download for Linux AppImage — pending](https://img.shields.io/badge/Download%20for%20Linux%20(AppImage)-pending-fcc624?style=for-the-badge&logo=linux&logoColor=black)][appimage]
[![Download for Debian / Ubuntu — pending](https://img.shields.io/badge/Download%20for%20Debian%20%2F%20Ubuntu-pending-a80030?style=for-the-badge&logo=debian&logoColor=white)][deb]

[win]: https://github.com/purysho/OAIP/releases/latest/download/OAIP-Windows-x64-Setup.exe
[mac-arm]: https://github.com/purysho/OAIP/releases/latest/download/OAIP-macOS-arm64.dmg
[mac-x64]: https://github.com/purysho/OAIP/releases/latest/download/OAIP-macOS-x64.dmg
[appimage]: https://github.com/purysho/OAIP/releases/latest/download/OAIP-Linux-x64.AppImage
[deb]: https://github.com/purysho/OAIP/releases/latest/download/OAIP-Linux-x64.deb

> **Release status: pending.** The download buttons above point at the fixed asset names of the `v1.0.0` GitHub Release and return 404 until the `v1.0.0` tag publishes that Release — this is by design (**release first, buttons second**). Candidate installers from every push to `main` are attached to the **Desktop release** run under Actions → Artifacts. Files: `OAIP-Windows-x64-Setup.exe`, `OAIP-macOS-arm64.dmg`, `OAIP-macOS-x64.dmg`, `OAIP-Linux-x64.AppImage`, `OAIP-Linux-x64.deb`; checksums in [`SHA256SUMS.txt`][sums] next to each installer. Full contract: [docs/release.md](docs/release.md).

[sums]: https://github.com/purysho/OAIP/releases/latest/download/SHA256SUMS.txt

When a release is verified, change each badge's text from `pending` to the platform download label (colours already match: Windows `#0067c0`, macOS `#2f2f2f`, AppImage `#fcc624`, Debian `#a80030`). **Release first, buttons second**: never mark a button live before the tag Release exists.

[![Live App](https://img.shields.io/badge/Live%20App-GitHub%20Pages-143B6D?style=flat-square&logo=github)](https://purysho.github.io/OAIP/)
[![CI](https://github.com/purysho/OAIP/actions/workflows/ci.yml/badge.svg)](https://github.com/purysho/OAIP/actions/workflows/ci.yml)
[![Desktop Release](https://github.com/purysho/OAIP/actions/workflows/desktop-release.yml/badge.svg)](https://github.com/purysho/OAIP/actions/workflows/desktop-release.yml)
[![Pages Deploy](https://github.com/purysho/OAIP/actions/workflows/pages.yml/badge.svg)](https://github.com/purysho/OAIP/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1C7C7A?style=flat-square)](LICENSE)

![OAIP — Oxbridge Admissions Intelligence Programme](public/social-preview.png)

> **Live app:** [https://purysho.github.io/OAIP/](https://purysho.github.io/OAIP/) — runs entirely in the browser with no backend, no accounts, and no cloud uploads.

---

## Install OAIP

### One-click web install (PWA)

Open [https://purysho.github.io/OAIP/](https://purysho.github.io/OAIP/). In Chrome or Edge, when the browser offers installation, an **Install app** button appears in the top bar — one click installs OAIP as a desktop or phone app. Otherwise use the install icon in the address bar. The service worker keeps the shell available offline, and every profile, draft and note stays in that browser's local storage on the device. Use **Saved locally → Export backup** to move data between devices.

### Desktop apps (Windows, macOS, Linux)

The same offline build is wrapped in a hardened Electron shell for Windows, macOS and Linux. The desktop shell blocks all network requests and permission prompts, opens official Oxford/Cambridge links in your own browser, and keeps data in the app's local profile. Coverage of the desktop buttons follows **release first, buttons second** (see the pending callout above).

### First-run notes for unsigned installers

The installers are built on GitHub-hosted runners (the Apple-silicon DMG is cross-built on the Intel macOS runner, because GitHub's arm64 runner pool frequently fails to allocate) and are **not code-signed** (no paid Apple Developer ID or Windows EV certificate is configured). The macOS app is ad-hoc signed so it can launch on Apple silicon, but it is not notarized.

- **Windows:** if SmartScreen appears, choose **More info → Run anyway**.
- **macOS:** open the DMG, drag OAIP into Applications, then right-click **Open** the first time. If macOS still refuses, run `xattr -dr com.apple.quarantine /Applications/OAIP.app`.
- **Linux AppImage:** `chmod +x OAIP-Linux-x64.AppImage && ./OAIP-Linux-x64.AppImage`.
- **Linux .deb:** `sudo apt install ./OAIP-Linux-x64.deb` (or `sudo dpkg -i` then `sudo apt -f install`).
- Verify any download against `SHA256SUMS.txt`: `sha256sum -c SHA256SUMS.txt` on Linux/Windows (Git Bash), `shasum -a 256 -c SHA256SUMS.txt` on macOS.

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
- **Automatic Exploration mode (under 14):** The age band is derived from the profile — no manual toggle. A 9-year-old (or any student under 14, or Years 7–9 when age is blank) lands in Student mode on the **4–6 years before entry** stage, with UCAS drafting, timed drills and interview playbooks tucked away; a 16-year-old keeps every tab and tool. Later roadmap stages stay visible as a collapsed preview, and the Educator & Coach Console is never gated. With no readable age or stage the app fails open to the full workspace.
- **Local-first privacy:** Profiles, journals, drafts, and notes stay in browser `localStorage` (`oaip_workspace_v1`). `localStorage` is **not encrypted at rest** — follow your school's data-protection policy before entering identifiable student records. Export and import validated JSON backups any time, with zero server uploads.
- **64 Oxford & Cambridge course routes:** Eligibility checker, entry-year deadline engine, and RFC 5545-safe `.ics` calendar export (including China/HK/Macau ESAT sitting windows).
- **40 global qualification systems across 8 regions:** UK & Ireland, International, East & Southeast Asia, South Asia, Americas, Europe, Middle East & Africa, and Oceania — with honest `Verify current cycle page` flags and official Oxford/Cambridge links instead of fabricated conversions.
- **Evidence Journal → UCAS 3-question planner:** 4,000-character total budget (350-character minimum per answer), 5-point non-ghostwriting self-review rubric, optional **Future Skills** habit tags & AI/summary source-check notes (see [docs/FUTURE_SKILLS_PLAN.md](docs/FUTURE_SKILLS_PLAN.md)), and local draft version history (up to 12 snapshots).
- **Test preparation & interviews:** Timed Drills & Past-Paper Log, Test Error Log, and **28 original thinking-aloud interview prompts** across 7 subject playbooks (`Foundation`, `Core`, `Stretch`) with a countdown timer and 0–4 developmental rubric.
- **Educator & Coach Console:** Module & worksheet assignment tracker (`M01`–`M21`, `ws-01`–`ws-12`) synced to the Student Overview, formative Future-skills evidence coverage table, and formula-safe UTF-8 CSV cohort export.
- **Selectable-text worksheet PDFs (`ws-01`–`ws-12`):** Built client-side with `pdf-lib` and embedded DM Sans, Source Serif 4, and Noto Sans SC font subsets, precached in the service worker (`oaip-offline-v6`) for offline export and local UI typography (zero external font requests).
- **Bilingual navigation & accessibility:** Optional **EN / 中文** top-bar toggle, Help & Quick-Start modal, skip link, modal focus traps, Escape-key closing, and `aria-live` status notices.

---

## What OAIP is *not*

OAIP is deliberately scoped to honest, student-authored preparation:
- **No AI ghostwriting** of personal statements or essays.
- **No admissions prediction** or fabricated offer probabilities.
- **No unverified grade conversions** or invented citations (`Verify current cycle page` / `Pending live verification` flags mark anything that needs live checking).
- **No cloud accounts, telemetry or hidden network calls** — the desktop shell blocks all network requests and permission prompts by default.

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

Desktop build commands (same as the release workflow):

```bash
npm run build:desktop        # relative-base production build for the desktop shell
npm run package:dir          # unpacked app for the current OS
npm run dist:win             # OAIP-Windows-x64-Setup.exe (on Windows)
npm run dist:mac             # OAIP-macOS-arm64.dmg / OAIP-macOS-x64.dmg (on macOS)
npm run dist:linux           # OAIP-Linux-x64.AppImage + .deb (on Linux)
npm run electron:smoke       # launch the app and verify the shell + Educator console
```

### Desktop builds on GitHub Actions

`.github/workflows/desktop-release.yml` builds the Windows, macOS and Linux installers on GitHub's own runners:

- **Every push to `main`** (and **Actions → Desktop release → Run workflow**) builds the four platform jobs as *candidate* builds. Nothing is published; download them from the run's **Artifacts** section.
- **Pushing a `v*` tag** that matches the `package.json` version builds everything, smoke-tests the unpacked Windows, macOS x64 and Linux apps (`--smoke`), checks the cross-built macOS arm64 app for arm64-only binary slices and a valid ad-hoc signature, verifies `SHA256SUMS.txt`, and publishes one GitHub Release. An existing release is never overwritten.

The desktop app loads the bundled `dist/` through a private `oaip://bundle/` scheme inside the packaged app: no dev-server URL, no remote content, and no service worker in the desktop build.

---

## Documentation

- [Product roadmap & full feature plan](docs/ROADMAP.md)
- [Release & GitHub Pages setup](docs/release.md)
- [Shipping Playbook](docs/SHIPPING-PLAYBOOK.md)
- [Handoff & known limits](HANDOFF.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)

---

## Licence

[MIT](LICENSE) © 2026 Purysho
