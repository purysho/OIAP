# Contributing

Thank you for helping improve OAIP (`purysho/OAIP`).

## Ground rules
- **Evidence integrity first:** never invent citations, expert quotes, grade conversions, or offer probabilities. Mark unverified claims honestly as `Verify current cycle page` or `Pending live verification`.
- **No ghostwriting:** OAIP supports student thinking and structured reflection; do not add features that generate personal-statement prose.
- **Local-first privacy:** keep profiles, drafts, and notes in browser storage (`localStorage`) with JSON backup/restore. Do not add hidden telemetry or cloud uploads.

## Running checks locally
```bash
npm install
npm run typecheck
npm test
npm run build
npm run build:desktop        # relative-base bundle for the Electron shell
npx playwright install --with-deps chromium
npm run test:e2e
```

The desktop contract is enforced by `tests/desktop.test.ts`: it keeps `electron-builder.yml`, `.github/workflows/desktop-release.yml`, the README download links/badges and `electron/main.cjs`'s security posture in agreement. If you rename an installer artifact, update all of them together — and keep README badges labelled `pending` until the tag release actually exists (**release first, buttons second**).

If you add new Simplified Chinese characters to `src/data/worksheets.ts`, re-run `scripts/fetch-pdf-fonts.sh` so the bundled PDF font subset stays complete. The font-coverage test in `tests/worksheetPdf.test.ts` will fail and tell you which glyph is missing.
