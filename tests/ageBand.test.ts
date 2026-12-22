import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import {
  EXPLORATION_AGE_THRESHOLD,
  EXPLORATION_BLOCKED_STUDENT_TABS,
  isExplorationBlockedTab,
  parseAge,
  resolveAgeBand,
  resolveProfileAgeBand
} from '../src/utils/ageBand';
import { INITIAL_SYNTHETIC_PROFILES } from '../src/data/curriculum';

const read = (relative: string) => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8');

describe('Exploration mode age band', () => {
  test('parseAge reads a plausible age from free text and ignores junk', () => {
    expect(parseAge('9')).toBe(9);
    expect(parseAge(' 13 ')).toBe(13);
    expect(parseAge('aged 13')).toBe(13);
    expect(parseAge('9 years old')).toBe(9);
    expect(parseAge('14–15')).toBe(14);
    expect(parseAge('')).toBeNull();
    expect(parseAge(undefined)).toBeNull();
    expect(parseAge(null)).toBeNull();
    expect(parseAge('unknown')).toBeNull();
    expect(parseAge('0')).toBeNull();
    expect(parseAge('100')).toBeNull();
    expect(parseAge('2030')).toBeNull();
  });

  test('threshold is 14: a 9-year-old and a 13-year-old are exploration, 14+ is standard', () => {
    expect(EXPLORATION_AGE_THRESHOLD).toBe(14);
    expect(resolveAgeBand('9', 'Year 5')).toEqual({ band: 'exploration', parsedAge: 9, source: 'age' });
    expect(resolveAgeBand('13', 'Year 8')).toEqual({ band: 'exploration', parsedAge: 13, source: 'age' });
    expect(resolveAgeBand('14', 'Year 10')).toEqual({ band: 'standard', parsedAge: 14, source: 'age' });
    expect(resolveAgeBand('16', 'Year 12')).toEqual({ band: 'standard', parsedAge: 16, source: 'age' });
    expect(resolveAgeBand('17', 'Year 13').band).toBe('standard');
  });

  test('age wins over school stage wording when both are present', () => {
    // A 9-year-old who typed a Year 8 stage still gets exploration…
    expect(resolveAgeBand('9', 'Year 8').band).toBe('exploration');
    // …and a 16-year-old whose stage text mentions KS3 is not locked down.
    expect(resolveAgeBand('16', 'KS3 catch-up').band).toBe('standard');
  });

  test('school stage is the fallback when age is blank or unreadable', () => {
    expect(resolveAgeBand('', 'Year 8 (Early Secondary)')).toEqual({
      band: 'exploration',
      parsedAge: null,
      source: 'schoolStage'
    });
    expect(resolveAgeBand('', 'Years 7–9').band).toBe('exploration');
    expect(resolveAgeBand('', 'Grade 8').band).toBe('exploration');
    expect(resolveAgeBand('', 'MYP Year 9').band).toBe('exploration');
    expect(resolveAgeBand('', 'KS3').band).toBe('exploration');
    expect(resolveAgeBand('not sure', 'Year 12 / Grade 11').band).toBe('standard');
    expect(resolveAgeBand('', 'Year 12 / Grade 11 (Bilingual School)').band).toBe('standard');
    expect(resolveAgeBand('', 'GCSE').band).toBe('standard');
    expect(resolveAgeBand('', 'A Level').band).toBe('standard');
    expect(resolveAgeBand('', 'IB DP1').band).toBe('standard');
    expect(resolveAgeBand('', 'Sixth Form').band).toBe('standard');
  });

  test('fails open to the full workspace when neither age nor stage can be read', () => {
    expect(resolveAgeBand('', '')).toEqual({ band: 'standard', parsedAge: null, source: 'default' });
    expect(resolveAgeBand(undefined, undefined).band).toBe('standard');
    expect(resolveAgeBand('unknown', 'something unusual').band).toBe('standard');
    expect(resolveProfileAgeBand(null)).toBe('standard');
  });

  test('sample profiles land in the right band automatically', () => {
    const byId = Object.fromEntries(INITIAL_SYNTHETIC_PROFILES.map((p) => [p.id, p]));
    expect(resolveProfileAgeBand(byId['stu-leo'])).toBe('exploration'); // 13, Year 8
    expect(resolveProfileAgeBand(byId['stu-mei'])).toBe('standard'); // 16, Year 12
    expect(resolveProfileAgeBand(byId['stu-jamie'])).toBe('standard');
    expect(resolveProfileAgeBand(byId['stu-wei'])).toBe('standard');
    expect(resolveProfileAgeBand(byId['stu-amara'])).toBe('standard');
  });

  test('a 9-year-old added through the profile editor is exploration without any new stored field', () => {
    const nineYearOld = { ...INITIAL_SYNTHETIC_PROFILES[0], id: 'stu-new', age: '9', schoolStage: 'Year 5' };
    expect(resolveProfileAgeBand(nineYearOld)).toBe('exploration');
    // The band is computed, never saved: the profile type gains no ageBand field.
    expect(/\bageBand\??\s*:/.test(read('src/types.ts'))).toBe(false);
  });

  test('only application-only student tabs are collapsed in exploration mode', () => {
    expect([...EXPLORATION_BLOCKED_STUDENT_TABS]).toEqual(['application', 'playbooks']);
    expect(isExplorationBlockedTab('application')).toBe(true);
    expect(isExplorationBlockedTab('playbooks')).toBe(true);
    for (const tab of ['overview', 'profile', 'courses', 'roadmap', 'enrichment', 'evidence', 'workshops']) {
      expect(isExplorationBlockedTab(tab)).toBe(false);
    }
  });

  test('App gates Student mode only, redirects blocked tabs and filters the student nav', () => {
    const app = read('src/App.tsx');
    expect(app).toContain("const explorationMode = state.mode === 'student' && ageBand === 'exploration';");
    expect(app).toContain("const visibleTab = explorationMode && isExplorationBlockedTab(activeTab) ? 'overview' : activeTab;");
    expect(app).toContain('studentNav.filter((item) => !isExplorationBlockedTab(item.id))');
    expect(app).toContain("if (explorationMode && isExplorationBlockedTab(activeTab)) {");
    // Main content renders from visibleTab, never from the raw activeTab.
    expect(app).toContain("{visibleTab === 'overview' && (");
    expect(app).toContain("{visibleTab === 'application' && (");
    expect(app).toContain("{visibleTab === 'playbooks' && (");
    expect(app).not.toContain("{activeTab === 'application' && (");
    expect(app).not.toContain("{activeTab === 'playbooks' && (");
    // Educators are never gated.
    expect(app).not.toContain("mode === 'educator' &&");
  });

  test('Overview, Roadmap and Profile surface the age band and early-stage view', () => {
    const overview = read('src/components/OverviewTab.tsx');
    expect(overview).toContain('Exploration mode');
    expect(overview).toContain('const earlyStage = LONGITUDINAL_STAGES[0];');
    expect(overview).toContain('{earlyStage.windowLabel}');
    expect(overview).toContain('Balance first:');
    expect(overview).toContain('Where to explore next');
    expect(overview).toContain('{!explorationMode && (() => {');
    expect(read('src/data/curriculum.ts')).toContain("windowLabel: '4–6 years before entry'");

    const roadmap = read('src/components/RoadmapTab.tsx');
    expect(roadmap).toContain('<details className="panel">');
    expect(roadmap).toContain('Later stages (Years 10–13) — preview only');
    expect(roadmap).toContain('LONGITUDINAL_STAGES.slice(1).map(renderStageCard)');
    expect(roadmap).toContain('At this stage it is simply a curiosity log');

    const profile = read('src/components/ProfileTab.tsx');
    expect(profile).toContain('set automatically from the profile, no manual toggle');
    expect(profile).toContain('Exploration mode (under 14)');
    expect(profile).toContain('Full workspace (14+)');
  });
});
