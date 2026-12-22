/**
 * Age band resolution and Exploration-mode gating.
 *
 * The band is derived automatically from the student's profile — there is no
 * manual toggle — so a 9-year-old lands on the "4–6 years before entry"
 * exploration view (application-only tools collapsed) while a 16-year-old keeps
 * the full workspace.
 *
 * Rules:
 *  - If `age` contains a number, that number decides: under 14 → exploration.
 *  - If `age` is missing or not a number, fall back to the school stage wording
 *    (Years 7–9 / Grades 7–9 / MYP / KS3 → exploration; Year 10+, GCSE, A Level,
 *    IB DP, Sixth Form → full workspace).
 *  - If neither can be read, default to the full workspace (fail-open: never
 *    lock a student out because a field was left blank).
 */

export type AgeBand = 'exploration' | 'standard';

export const EXPLORATION_AGE_THRESHOLD = 14;

/** Student-mode tabs that are application-only and collapsed in exploration mode. */
export const EXPLORATION_BLOCKED_STUDENT_TABS = ['application', 'playbooks'] as const;

export function isExplorationBlockedTab(tab: string): boolean {
  return (EXPLORATION_BLOCKED_STUDENT_TABS as readonly string[]).includes(tab);
}

/** Extract a plausible age (1–99) from free text such as "9", "9 years" or "aged 13". */
export function parseAge(age: string | undefined | null): number | null {
  // Whole numbers only so "100" or "2030" is not read as 10 or 20.
  const match = String(age ?? '').match(/\b(\d{1,2})\b/);
  if (!match) return null;
  const value = Number(match[0]);
  return Number.isFinite(value) && value >= 1 && value <= 99 ? value : null;
}

// "Year 7", "Years 7–9", "Grade 8", "MYP", "KS3" …
const EARLY_STAGE_PATTERN =
  /\b(?:years?\s*[7-9]|grades?\s*[7-9]|myp|key\s*stage\s*[34]|ks3|middle\s*school|junior\s*high)\b/i;

// "Year 10–13", "Grade 10–12", "GCSE", "A Level", "IB DP", "Sixth Form" …
const SENIOR_STAGE_PATTERN =
  /\b(?:years?\s*1[0-3]|grades?\s*(?:1[0-2]|nine|ten|eleven|twelve)|gcse|igcse|a[\s-]?level|sixth\s*form|ib\s*dp|diploma\s*programme|senior\s*high)\b/i;

export type AgeBandSource = 'age' | 'schoolStage' | 'default';

export interface AgeBandResult {
  band: AgeBand;
  parsedAge: number | null;
  source: AgeBandSource;
}

export function resolveAgeBand(age: string | undefined | null, schoolStage: string | undefined | null): AgeBandResult {
  const parsedAge = parseAge(age);
  if (parsedAge !== null) {
    return {
      band: parsedAge < EXPLORATION_AGE_THRESHOLD ? 'exploration' : 'standard',
      parsedAge,
      source: 'age'
    };
  }

  const stage = String(schoolStage ?? '');
  if (stage.trim().length > 0) {
    if (EARLY_STAGE_PATTERN.test(stage) && !SENIOR_STAGE_PATTERN.test(stage)) {
      return { band: 'exploration', parsedAge: null, source: 'schoolStage' };
    }
    if (SENIOR_STAGE_PATTERN.test(stage)) {
      return { band: 'standard', parsedAge: null, source: 'schoolStage' };
    }
  }

  return { band: 'standard', parsedAge: null, source: 'default' };
}

export function resolveProfileAgeBand(profile: { age?: string; schoolStage?: string } | null | undefined): AgeBand {
  if (!profile) return 'standard';
  return resolveAgeBand(profile.age, profile.schoolStage).band;
}
