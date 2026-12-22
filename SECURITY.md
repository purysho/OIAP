# Security Policy

OAIP (`purysho/OIAP`) is a **static, local-first web application** with an optional **Electron desktop shell**:
- It has **no backend server, no database, and no user accounts**.
- Student profiles, evidence journals, test logs, and UCAS drafts are stored strictly in the local browser (`localStorage`) or the desktop app's local profile.
- No API keys or secrets are embedded in the repository or required to run the app.
- Cohort CSV exports neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`).
- **Desktop shell (`electron/main.cjs`):** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `webviewTag: false`; every permission request is denied; `webRequest.onBeforeRequest` blocks any URL outside `oiap://`, `devtools://`, `data:` and `blob:`; navigation away from the bundled `oiap://bundle/` origin is prevented; external `https://` links open in the user's own browser.

## Reporting a vulnerability
If you discover a security or privacy issue (for example, XSS in print/export views, unsafe backup restoration, or formula injection), please open a private security advisory on GitHub at **Security → Advisories → Report a vulnerability** in `purysho/OIAP` rather than posting student data or exploit details publicly.
