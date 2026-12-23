# Security Policy

OAIP (`purysho/OAIP`) is a **static, local-first web application** with an optional **Electron desktop shell**:
- It has **no backend server, no database, and no user accounts**.
- Student profiles, evidence journals, test logs, and UCAS drafts are stored strictly in the local browser (`localStorage`) or the desktop app's local profile.
- **Data at rest:** `localStorage` is **not encrypted**. Anyone with access to the same device, OS user account, browser profile, or same-origin script can read or export it. Do not treat OAIP as encrypted student-record storage, and follow your school's data-protection policy before entering identifiable data for minors.
- **Exploration mode is not safeguarding:** automatic age-band gating (under 14) is a presentation rule for Student mode only — not parental-control software or an access-control boundary.
- **Zero external font or runtime requests:** UI fonts (`DM Sans`, `Source Serif 4`) and worksheet PDF fonts are bundled locally under `public/fonts/`; the web app does not call Google Fonts at runtime.
- No API keys or secrets are embedded in the repository or required to run the app.
- Cohort CSV exports neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`).
- **Desktop shell (`electron/main.cjs`):** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `webviewTag: false`; every permission request is denied; `webRequest.onBeforeRequest` blocks any URL outside `oaip://`, `devtools://`, `data:` and `blob:`; navigation away from the bundled `oaip://bundle/` origin is prevented; external `https://` links open in the user's own browser.

## Reporting a vulnerability
If you discover a security or privacy issue (for example, XSS in print/export views, unsafe backup restoration, or formula injection), please open a private security advisory on GitHub at **Security → Advisories → Report a vulnerability** in `purysho/OAIP` rather than posting student data or exploit details publicly.
