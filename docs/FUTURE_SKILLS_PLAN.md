# Future Skills Layer — Implementation Plan

This plan turns the World Economic Forum *Future of Jobs Report 2027* (December 2026) into a small, honest, local-first learning layer inside OAIP (`purysho/OIAP`).

**Goal:** help students build the durable habits employers say are scarce — without importing labour-market forecasts as admissions advice, and without adding a backend, AI service, account, or new top-level navigation item.

**Explicitly out of scope:**
- No job-title predictor or “AI will replace X%” banners.
- No WEF claims presented as Oxford or Cambridge admissions criteria.
- No LLM/API calls, scraping, or auto-generated skill tags.
- No new top-level tab, no forced tagging of journal entries, no employability score.
- No CSV column changes in this pass (`cohortCsv.ts` stays unchanged).

---

## Step A — Source data & helper (`src/data/futureSkills.ts`)
- Single curated module with `WEF_SOURCE` (title, publisher, published date, survey window, official URL, scope caveat) and five clusters (`FutureSkillId`):
  1. `ai-verification` — AI, data & verification literacy
  2. `analytical-systems` — Analytical & systems thinking
  3. `creative-thinking` — Creative thinking
  4. `resilience-learning` — Agility, resilience & self-directed learning
  5. `collaboration-leadership` — Collaboration & leadership
- Every cluster carries exact figures paired with report page references, a plain-language **“does not mean”** counterweight, an evidence prompt, `tryThis` ideas, exploration-friendly wording, and links to existing OAIP tools.
- One non-tracked **“Read the whole picture”** callout notes that absolute job growth is led by agriculture, construction, nursing, care and food roles, and that skill mixes vary sharply by industry and region (pp. 25, 46–47).
- Pure helper `getSkillPortfolioCoverage(profile)` returning per-cluster entry counts and latest date from tagged journal entries only.

## Step B — Prep Centre lane (`src/data/prepCentre.ts`, `src/components/PrepCentreTab.tsx`)
- Extend `PrepLaneId` with `'future'` (`Future Skills & Learning Habits` / `未来技能与学习习惯`, `explorationFriendly: true`).
- Place it second in `PREP_LANES` (default active lane remains Reading Ladders).
- Render the five cluster cards, official source link, collapsible scope & limits note, `prepTracker` status select (`skill-<id>`), Evidence Journal link, and “Read the whole picture” callout.
- In Exploration mode (under 14), show curiosity-framed copy and tuck “hard to hire” figures inside the shared scope note.

## Step C — Evidence Journal tags & print summary
- Extend `EvidenceEntry` (`src/types.ts`) with optional `skillTags?: FutureSkillId[]` (max 3) and `verifiedNote?: string`.
- Add `normalizeEvidenceJournal` in `src/utils/backupValidation.ts`: preserves legacy untagged entries, allowlists and deduplicates `skillTags` (max 3), and trims `verifiedNote` (max 500 chars).
- Add optional skill-tag chips and optional AI/summary verification field to the Evidence Journal form in `src/components/RoadmapTab.tsx`, and render them on saved cards.
- Add `skillsSummary` to `buildPrintReportAppendix` (`src/utils/printReport.ts`).

## Step D — Educator coverage view, Help, offline cache & verification
- Add a compact formative **Future-skills evidence coverage** table to the Educator view of `src/components/OverviewTab.tsx` (never a score; never gated in Exploration mode).
- Add a short **Future Skills (external context)** section to `src/components/HelpModal.tsx`.
- Bump service worker cache `oaip-offline-v5` → `oaip-offline-v6` in `public/sw.js`.
- Add `tests/futureSkills.test.ts` and update `tests/roadmap.test.ts` lane count (`8` → `9`).
- Update `docs/ROADMAP.md` (Phase 6 `Shipped`) and `CHANGELOG.md`.
- Run `npm run typecheck`, `npm test`, `npm run build`, `npm run build:desktop`, refresh preview (`check_preview` on desktop and phone), and rebuild `OIAP-source.zip`.
