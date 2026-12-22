# Security Policy

OAIP (`purysho/OIAP`) is a **static, local-first web application**:
- It has **no backend server, no database, and no user accounts**.
- Student profiles, evidence journals, test logs, and UCAS drafts are stored strictly in each user’s browser (`localStorage`).
- No API keys or secrets are embedded in the repository or required to run the app.
- Cohort CSV exports neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`).

## Reporting a vulnerability
If you discover a security or privacy issue (for example, XSS in print/export views, unsafe backup restoration, or formula injection), please open a private security advisory on GitHub at **Security → Advisories → Report a vulnerability** in `purysho/OIAP` rather than posting student data or exploit details publicly.
