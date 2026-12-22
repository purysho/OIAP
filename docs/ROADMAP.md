# OAIP — Product Roadmap & Feature Plan

This is the full feature roadmap for OAIP (`purysho/OIAP`), from the shipped `v1.0.0` baseline to a workspace that behaves as close as possible to having a top-tier admissions coach on call — **without ever writing a student's words for them, and without any AI subscription or API key for the project or the user.**

Everything here is client-side, offline-capable and stored in `localStorage` (`oaip_workspace_v1`). No feature on this roadmap adds a backend, an account, telemetry, or a network dependency.

**Status legend:** `Shipped` · `Next` · `Planned` · `Later` · `Blocked` (needs live verification) · `Out of scope`

---

## 1. Guiding rules (non-negotiable for every phase)

1. **No ghostwriting — feedback, not prose.** The app may analyse, question, score and point out what is weak in a student's own work. It never writes personal-statement sentences, interview answers, model answers or "scripts". Hints are questions and nudges, never content.
2. **No AI subscription or API key.** Every feature works with plain deterministic code and curated data. Optional "bring your own key" is the only possible exception and is off by default (Phase 2.5).
3. **Local-first and offline.** Profiles, drafts, feedback and practice stay in the browser or the desktop app. No accounts, no cloud, no audio uploaded anywhere.
4. **Evidence honesty.** Never invent a citation, expert quote, scholarship, deadline, fee, eligibility rule, grade conversion or offer probability. Anything unverified carries `Verify current cycle page` or `Pending live verification` and links to the official source.
5. **Exploration mode is automatic.** Under 14 (or Years/Grades 7–9, MYP, KS3 when age is blank) in Student mode: Overview leads with the *4–6 years before entry* stage, application-only tabs (`UCAS & Test Prep`, `Interviews & Playbooks`) stay hidden, and later stages stay collapsed. 14+ keeps the full workspace. The Educator & Coach Console is never gated. Every new feature must define how it behaves in exploration mode.
6. **Fail-open and backward compatible.** Unreadable profile data defaults to the full workspace; old JSON backups must keep importing after new fields are added.
7. **British English** in learner-facing copy; the optional **EN / 中文** navigation toggle stays in sync for any new navigation labels.

---

## 2. Status at a glance

| Phase | Theme | Headline features | Status |
| --- | --- | --- | --- |
| 0 | Shipped baseline (`v1.0.0`) | Dual-mode workspace, Exploration mode, 64 courses, 40 qualifications, deadline engine + `.ics`, Evidence Journal → UCAS planner, drills & error log, interview bank, PDFs, PWA + desktop installers | `Shipped` |
| 1 | **Coach's kit v1** | Sunday Session, statement critique panel, reality check, mastery queue | `Shipped` |
| 2 | **Socratic Course Coach** | Course kits, question-branching engine, Interview Dojo, objection cards, kit depth by course | `Shipped` (2.5 BYOK `Later`) |
| 3 | **Prep Centre (all prep types)** | Admissions tests, school quals & English, reading ladders, competitions & olympiads, research & publishing, scholarships & funding, access & outreach, application mechanics | `Shipped` (live cycle checks `Blocked`) |
| 4 | **Review handoff** | File-based student → educator → student review loop against the same rubrics | `Shipped` |
| 5 | Verification & polish | Live verification sweep, kit expansion, accessibility polish | `Blocked` / `Later` |

---

## 3. Phase 0 — Shipped in `v1.0.0` (baseline)

- **Dual-mode interface:** Student workspace and Educator & Coach Console.
- **Automatic Exploration mode:** age band derived from the profile (`src/utils/ageBand.ts`); early-stage Overview, collapsed roadmap, hidden application tabs; no stored field, no manual toggle.
- **Local-first workspace:** `localStorage` persistence, validated JSON backup/restore with a confirmation modal, reset-to-samples.
- **64 Oxford & Cambridge course routes** with eligibility evaluation, per-course requirements and verification status.
- **40 global qualification systems across 8 regions**, each with official links and honest verification flags.
- **Entry-year deadline engine** (2027–2030+) with China/HK/Macau sitting windows and RFC 5545-safe `.ics` export.
- **Evidence Journal → 3-question UCAS planner:** 4,000-character budget, 350-character minimum per answer, 5-point non-ghostwriting self-review rubric, draft version history (up to 12 snapshots).
- **Test preparation:** timed drills, past-paper log, structured Test Error Log.
- **Interview bank:** 28 original thinking-aloud prompts across 7 subject families (`Foundation`, `Core`, `Stretch`), countdown timer, internal 0–4 developmental rubric.
- **Educator & Coach Console:** assignment tracker (`M01`–`M21`, `ws-01`–`ws-12`) synced to the student Overview, advisory notes, formula-safe UTF-8 cohort CSV export.
- **12 selectable-text A4 worksheet PDFs** (`ws-01`–`ws-12`) with embedded Latin and Simplified Chinese font subsets, offline precached (`oaip-offline-v4`).
- **Bilingual navigation toggle**, Help & Quick-Start modal, skip link, modal focus traps, Escape-to-close, `aria-live` notices, print report with appendix.
- **One-click installation:** in-app **Install app** (`beforeinstallprompt`) and fixed-name desktop installers built by `.github/workflows/desktop-release.yml`; hardened Electron shell (`oiap://bundle/`, sandbox, denied permissions, blocked network, `--smoke`).
- **CI & Pages:** typecheck, unit/PDF/contract suites, Playwright E2E, GitHub Pages deploy at `https://purysho.github.io/OIAP/`.

---

## 4. Phase 1 — Coach's kit v1 `Next`

Theme: close the "drift" and "truth-telling" gaps — the routines a good coach enforces weekly. Pure React + `localStorage`, no new dependencies.

### 1.1 Sunday Session (weekly planning ritual)
- **What:** a 10-minute weekly agenda that turns the student's current state into three concrete tasks for the week.
- **How:** a deterministic selector reads readiness gaps (weakest mastery concept, oldest unresolved test error, missing evidence for the chosen course, nearest deadlines inside 30 days, incomplete current-stage checklist) and proposes exactly three tasks with a one-line reason each ("your costliest habit this month: sign errors in mechanics").
- **Deferred-twice flag:** any task pushed to next week twice is surfaced at the top with "you've moved this twice — shrink it or ask for help".
- **Where:** prominent card on Overview (Student mode) plus the existing deadline panel.
- **Guardrails:** never more than three tasks; no moralising tone; works in exploration mode with exploration-appropriate sources (curiosity log, reading, habits).
- **Done when:** a full session can be completed, deferred and revisited; history is stored locally and exported in backups.

### 1.2 Statement critique panel (feedback only)
- **What:** a rule-based analysis of the student's own UCAS three-question draft, shown next to the editor.
- **How:**
  - *Evidence vs assertion:* counts sentences and flags ones with no concrete experience behind them (cross-referenced against Evidence Journal entries mapped to the same question), with a "what did you actually do?" prompt.
  - *Cliché & filler bank:* highlights overused phrases ("passion for", "ever since I was a child", passive "I was taught") with a short reason why each is weak — **never a replacement suggestion**.
  - *Describe-don't-reflect:* detects paragraphs made of events with no thinking shown, and asks the reflection question instead of answering it.
  - *Unsupported claims:* flags mentions of activities, reading or results the Evidence Journal cannot back up.
  - *Mechanics:* words per paragraph, sentence-length spread, balance across the three questions against the 4,000-character budget and 350-character minimums.
  - *Trend:* compares against the previous draft snapshot to show whether specificity is improving.
- **Where:** inside the UCAS planner tab alongside the self-review rubric.
- **Guardrails:** never edits the draft, never offers rewritten sentences, never says "say X instead".
- **Done when:** every rule has a unit test; the panel is read-only with respect to the draft.

### 1.3 Reality check (hours & avoidance radar)
- **What:** an honest mirror of what was planned vs. what was logged over the last four weeks.
- **How:** compares `weeklyHoursAvailable` and planner commitments against Evidence Journal entries, drills and interviews logged; lists tasks repeatedly moved; summarises as one calm sentence ("you planned 6 hrs/week; you logged 2.5").
- **Where:** Overview (below the well-being guardrail) and the Educator Console cohort view.
- **Guardrails:** non-judgmental wording; wellbeing guardrails take priority and never get overridden by pacing.
- **Done when:** the card appears only with at least two weeks of data to avoid misleading early numbers.

### 1.4 Mastery queue
- **What:** a spaced-review queue that makes the Test Error Log and quiz mistakes actually get revisited.
- **How:** unresolved errors become items due 3 and 10 days after logging. An item clears only when the student logs a correct unassisted re-attempt **and** names in one sentence why the original mistake happened. A drill or quiz can pull from the due queue.
- **Where:** `UCAS & Test Prep` (error log) and the future Interview Dojo; surfaced in the Sunday Session.
- **Guardrails:** cleared only by the rule above; never silently auto-cleared.
- **Done when:** due, overdue and cleared counts appear per topic; clearing an item is covered by tests.

---

## 5. Phase 2 — Socratic Course Coach `Planned`

Theme: answer the question *"can the app mimic a brilliant interviewer who always knows the next question?"* — without an AI model, key or network call. The approach is a **course kit + deterministic branching engine**: the coach's "next move" is a small repertoire applied to a subject map (define it, justify it, push to a boundary, change a variable, estimate, connect it, give a hint and come back, transfer it).

### 2.1 Course kits (one per degree family)
- **What:** curated data that makes the engine subject-specific.
- **Contents per kit:** concept map for the degree family; original seed questions (never real past questions); probe ladders (3–5 follow-ups per seed); misconception list with a probe for each; phrasing lexicon (the words/phrases that signal each reasoning move); hint ladder (nudging questions only); transfer questions; and a **conditions checklist** ("what a strong answer meets" — conditions, not a model answer to recite).
- **Mapping:** kits attach to the 64 course routes via degree families; a course page shows kit depth honestly (e.g. *Flagship kit · 42 concepts* vs *Engine only — generic moves*).
- **Anchor points:** seed the seven existing interview subject families first; then bring Physics/Engineering, Maths, Economics, Law and History to flagship depth.
- **Guardrails:** original content only; no copied interview questions; every factual claim inside an answer key gets a verification status.
- **Done when:** kit schema is unit-tested and at least two flagship kits load end to end.

### 2.2 Socratic engine (no AI)
- **What:** the branching loop that selects the next question from the student's typed answer.
- **How:**
  - *Move detector* matches the answer against the kit's lexicon: reasoning moves present and misconception patterns present.
  - *Branch selector:* on track → Boundary / Perturb / Estimate / Transfer (level up); partly there → Define / Justify / Connect (probe the missing piece); stuck or wrong → hint ladder, then a near-twin question; very short or vague → Define.
  - *"Why this question?"* is shown for every follow-up with the matched words.
  - *"I meant that"* lets the student mark a concept the detector missed; the phrasing is stored locally against that concept and used in future matching.
  - *Mastery state:* per-concept level and next review date (3 / 10 days); "surprise me" opens the weakest due concept.
  - *Modes:* practice (hints allowed), mock (hints withheld), spaced review.
- **Where:** the interview tab (`Interviews & Playbooks`), with career links from the Sunday Session and mastery queue.
- **Guardrails:** typed input only (no cloud speech recognition); hints are questions; end-of-round debrief compares the student's answer to the conditions checklist, never to a model answer.
- **Done when:** the engine + move detector pass scripted answer/branch unit tests; a round produces a debrief with "moves demonstrated unprompted vs. after hints" per concept.

### 2.3 Interview Dojo
- **What:** a practice loop built around the existing 28 prompts and the new kits: think → answer → structured debrief → re-answer.
- **How:** 30-second think timer; answer timer; a debrief that asks three specific probes ("where did you state a claim and stop?"), student-tapped counts for pauses/restarts, and four **observable** anchors (e.g. *connected two topics unprompted* = top level; *listed facts only* = bottom level); then the prompt's **objection card** ("a critic would say X — respond") and one re-answer.
- **Recording (optional, on-device):** microphone capture via `MediaRecorder` for self-listening only; audio never leaves the device. Available in the browser PWA only unless the Electron shell is deliberately extended; clearly labelled as such.
- **Where:** `Interviews & Playbooks`.
- **Done when:** scores over attempts show which dimension is flat; all prompts carry objection cards and question ladders.

### 2.4 Kit depth by course
- **What:** a visible, honest coverage indicator per course route: flagship / standard / engine-only, with concept counts and last-reviewed date.
- **Where:** `Courses & Eligibility` and the interview tab.
- **Done when:** no course pretends to have a kit it does not have.

### 2.5 Optional bring-your-own-key layer `Later` (off by default)
- **What:** an *entirely optional* aid for students who already have their own AI account: on the web app only, they may connect their own key so a model can *select among the same kit questions and comment on an answer*. It never writes an answer, never replaces the deterministic path, and is disabled and never requested in the desktop app (which blocks network).
- **Status:** `Later`; off by default; the core coach is complete without it.

---

## 6. Phase 3 — Prep Centre (all prep types) `Planned`

Theme: one home for every route into a strong application — not a dead-end catalogue. Every lane links back into the planner, Evidence Journal, drills and mastery queue.

### 3.1 Prep Centre shell (prep map)
- **What:** a new Student navigation item organising every lane below as cards with a status and a next action.
- **Exploration mode:** leads with exploration-appropriate lanes (reading ladders, projects, competitions, outreach) and collapses application-stage lanes until 14+ / Year 10. Never gated wholesale.
- **Educator Console:** the same lanes appear as assignment sources.
- **Done when:** each lane has a stable route, an empty state and a one-click "add to plan" action.

### 3.2 Admissions tests
- **What:** a page per admissions test (the ones relevant to OAIP's course routes, e.g. ESAT, TMUA, TARA, LNAT, UCAT, and the Oxford subject tests such as MAT, PAT, HAT, ELAT, MLAT, CAT) covering: which course routes require it, format and sections, sitting windows (with verification flags), a syllabus checklist mapped to practice, and the student's error-log/mastery queue for that test.
- **Data rules:** windows and formats carry a cycle and verification status; unverified items say `Verify current cycle page` and link to the official page.
- **Done when:** deadline engine and test pages read from the same data source.

### 3.3 School qualifications & English
- **What:** subject-choice checkpoints per degree family, predicted-grade checkpoints, and an English-language evidence lane (which tests, when they matter, and the honest note that most applicants from English-medium schools do not need one).
- **Done when:** checkpoints appear in the Sunday Session when relevant.

### 3.4 Reading ladders & super-curricular
- **What:** per degree family, a small ordered ladder of genuinely useful starting points (a book, a lecture series, a problem source, a podcast) with "why this one" notes and honest sourcing.
- **Done when:** every item links to an official or publisher source and is flagged if unverified.

### 3.5 Competitions & olympiads
- **What:** a catalogue of subject olympiads, essay prizes and science fairs: organiser, who is eligible, typical entry window, cost, official link, verification status, and the honest note that they are **optional** and only valuable when pursued genuinely.
- **Done when:** entries can be marked "doing / did / not for me" and feed the Evidence Journal.

### 3.6 Research & publishing (honest lane)
- **What:**
  - *Guidance tiers:* school/internal write-up → student research journals with real editorial review → essay competitions → science fairs and competitions. Each venue row shows organiser, whether peer/editorial review exists, any fee, eligibility, official link and verification status.
  - *Hard rules shown to the student:* publishing is **not** an admissions requirement; **never pay for authorship or for "guaranteed publication"**; pay-to-publish teen journals are a red flag; manufactured research reads badly to tutors.
  - *Project write-up template* in the Evidence Journal (question, what I did, what I found, what I doubted, what I'd ask next) so genuine work has a home even if it is never "published".
- **Verification:** venue entries are `Blocked` on live web access (see Phase 5); names, fees and processes are only listed once checked against the organiser's official page.
- **Done when:** the lane can recommend "write it up in the journal" without ever implying publication is expected.

### 3.7 Scholarships & funding
- **What:** a catalogue of undergraduate funding: central university schemes, college awards and access programmes — each with provider, eligibility, what it covers, typical deadline window, official link, cycle and verification status; filterable by the student's profile (fee status, subject, location, China pathway).
- **Honest framing:** clearly states that most Oxbridge undergraduate funding for international students is limited and competitive, and that no outcome should be planned around an unverified scholarship.
- **Verification:** `Blocked` on live web access; nothing named, dated or priced without an official source.
- **Done when:** rows can be saved to the planner and appear as deadlines once verified.

### 3.8 Access & outreach
- **What:** widening-participation, summer-school and mentoring programmes with eligibility and typical timing — often more valuable than anything paid.
- **Done when:** eligibility is shown against the profile fields already collected (school type, location, age band).

### 3.9 Application mechanics
- **What:** short, checked guides and checklists for: college choice (open application vs. specifying a college), choosing referees and what a reference needs, disability/access arrangements, extenuating circumstances, and the UCAS timeline beyond tests.
- **Done when:** each checklist item can be ticked in the planner.

---

## 7. Phase 4 — Review handoff `Planned`

Theme: get a real teacher's or adviser's judgment into the loop with zero accounts and zero cloud.

### 4.1 Review request file
- **What:** one button in the UCAS planner / interview tab produces a small review file: the draft at its current snapshot, self-scores, mapped evidence counts, and practice summaries.
- **Done when:** the file opens cleanly in the Educator Console and is clearly labelled as a point-in-time snapshot.

### 4.2 Educator review workspace
- **What:** the Educator & Coach Console opens a review file; the teacher adds scores against the same rubric anchors plus two sentences of comment, and exports a reply file.
- **Done when:** the teacher never needs the student's device or a login.

### 4.3 Student feedback import
- **What:** the student imports the reply file; feedback locks against the draft version it reviewed and appears on the readiness grid as **verified external feedback**, with the reviewer's name (as typed) and date.
- **Guardrails:** imported files are validated like backups; the lock is permanent for that version so feedback cannot be silently attached to a later draft.
- **Done when:** round-trip is covered by unit tests and the feedback shows in the print report.

---

## 8. Definition of done (every feature)

- `npm run typecheck`, `npm test` (`bun test tests/*.test.ts`), `npm run build` and `npm run build:desktop` pass.
- New behaviour covered by unit tests under `tests/*.test.ts`; user flows that change the UI get a Playwright test in `tests/e2e.spec.js` where practical.
- Backup validation stays backward compatible: new state fields are optional and defaulted in `src/utils/backupValidation.ts`.
- Exploration-mode behaviour is defined and tested (what a 9–13-year-old sees vs. 14+; Educator Console unaffected).
- Bump `oaip-offline-v*` in `public/sw.js` when cached assets change.
- No new backend, network call, account or secret; no new runtime dependency unless there is no reasonable alternative.
- Any new factual claim carries a source and a verification flag.

---

## 9. Verification backlog `Blocked`

Live web search has been unavailable throughout the build, so these items are explicitly flagged and must not be presented as confirmed:

- 18 blueprint expert leads → `Pending live verification`.
- Newly added qualifications → `Verify current cycle page` until confirmed.
- All Phase 3 catalogue rows (tests, competitions, publishing venues, scholarships, outreach): official URL + cycle + status required before listing.
- When live access returns (or the owner supplies official URLs), complete a verification sweep and update the cycle field and `LAST_VERIFIED_DATE` together.

---

## 10. Explicitly out of scope

- AI ghostwriting, template or model personal statements, "strong answer" scripts, pre-written interview responses.
- Offer probabilities, admissions prediction, fabricated grade conversions or invented citations.
- Cloud accounts, sync, telemetry, analytics, or uploads of audio and drafts.
- Payments, subscriptions, or any required AI key.
- Parental controls / safeguarding locks — Exploration mode is a view rule, not access control.

---

## 11. Suggested sequence

1. **Phase 1** (Coach's kit v1) — self-contained, fastest visible gain.
2. **Phase 2.1–2.3** (course kits + engine + Interview Dojo) — the headline "brilliant interviewer" experience.
3. **Phase 3.1 + 3.2 + 3.5 + 3.6** (Prep Centre shell, admissions tests, competitions, research & publishing guidance) — the "all prep" expansion.
4. **Phase 3.7–3.9** (scholarships, access, mechanics) and **Phase 4** (review handoff).
5. **Phase 5** verification sweep and remaining kit expansion.
6. **Phase 6 — Future Skills context (`Shipped`)**: external labour-market context lane (`'future'` in `PREP_LANES`), optional Evidence Journal skill tags & AI/summary verification note, print appendix summary, formative Educator coverage table, and Help note based on WEF *Future of Jobs Report 2027* (December 2026). Admissions guidance remains strictly separate from labour-market context. See `docs/FUTURE_SKILLS_PLAN.md`.
