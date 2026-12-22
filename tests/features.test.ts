import { describe, expect, test } from 'bun:test';
import { INTERVIEW_QUESTION_BANK } from '../src/data/interviewBank';
import { INITIAL_SYNTHETIC_PROFILES, SUBJECT_PLAYBOOKS } from '../src/data/curriculum';
import { buildCohortCsv, escapeCsvCell } from '../src/utils/cohortCsv';
import { validateBackupPayload } from '../src/utils/backupValidation';
import { GLOBAL_QUALIFICATIONS, QUALIFICATION_REGIONS } from '../src/data/qualifications';
import { evaluateProfile } from '../src/utils/engine';

describe('interview question bank', () => {
  test('covers every subject playbook with at least 4 unique prompts', () => {
    const ids = new Set<string>();
    for (const q of INTERVIEW_QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.prompt.length).toBeGreaterThan(20);
      expect(q.hint.length).toBeGreaterThan(10);
      expect(q.extension.length).toBeGreaterThan(10);
      expect(q.suggestedMinutes).toBeGreaterThan(0);
    }
    for (const pb of SUBJECT_PLAYBOOKS) {
      const count = INTERVIEW_QUESTION_BANK.filter((q) => q.playbookId === pb.id).length;
      expect(count).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('cohort CSV export', () => {
  test('escapes commas, quotes, newlines and neutralises formula injection', () => {
    expect(escapeCsvCell('hello, world')).toBe('"hello, world"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-cmd')).toBe("'-cmd");
    expect(escapeCsvCell('@evil')).toBe("'@evil");
  });

  test('includes UTF-8 BOM, headers, drills and assignment counts', () => {
    const sample = {
      ...INITIAL_SYNTHETIC_PROFILES[0],
      name: 'Lin 张',
      educatorOverrideNotes: '=HYPERLINK("http://bad")',
      timedDrills: [
        {
          id: 'd1',
          date: '2026-12-20',
          testName: 'ESAT',
          paperOrSection: 'Maths 1',
          durationMinutes: 40,
          targetMinutes: 40,
          rawScore: '20/27',
          conditions: 'Timed (standard)' as const,
          reflection: 'Check signs'
        }
      ],
      educatorAssignments: [
        {
          id: 'a1',
          kind: 'worksheet' as const,
          refId: 'ws-11',
          title: 'China logistics',
          assignedDate: '2026-12-20',
          status: 'Done' as const
        }
      ]
    };
    const csv = buildCohortCsv([sample]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Timed Drills');
    expect(csv).toContain('Assignments Done');
    expect(csv).toContain('Lin 张');
    expect(csv).toContain("'=HYPERLINK(");
  });
});

describe('backup validation for new optional fields', () => {
  test('normalizes timedDrills, ucasDraftHistory, ucasReviewChecks, educatorAssignments and language', () => {
    const payload = {
      version: '1.0',
      mode: 'educator',
      language: 'zh',
      activeProfileId: INITIAL_SYNTHETIC_PROFILES[0].id,
      profiles: [
        {
          ...INITIAL_SYNTHETIC_PROFILES[0],
          timedDrills: [
            {
              id: 'drill-1',
              date: '2026-12-22',
              testName: 'TMUA',
              paperOrSection: 'Paper 1',
              durationMinutes: 72,
              targetMinutes: 75,
              rawScore: '16/20',
              conditions: 'INVALID_CONDITION',
              reflection: 'Good pacing'
            }
          ],
          ucasDraftHistory: [
            { id: 'snap-1', savedAt: '2026-12-22 10:00', label: 'V1', q1: 'A', q2: 'B', q3: 'C' }
          ],
          ucasReviewChecks: { q1: ['specific', 123], q2: [], q3: ['voice'] },
          educatorAssignments: [
            { id: 'asg-1', kind: 'module', refId: 'M03', title: 'Qualification planning', assignedDate: '2026-12-22', status: 'BAD' }
          ]
        }
      ]
    };
    const result = validateBackupPayload(payload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.language).toBe('zh');
    const p = result.state.profiles[0];
    expect(p.timedDrills?.[0].conditions).toBe('Untimed');
    expect(p.ucasDraftHistory?.[0].label).toBe('V1');
    expect(p.ucasReviewChecks?.q1).toEqual(['specific']);
    expect(p.educatorAssignments?.[0].status).toBe('Assigned');
  });

  test('defaults missing new fields cleanly on legacy backups', () => {
    const legacy = {
      version: '1.0',
      mode: 'student',
      activeProfileId: INITIAL_SYNTHETIC_PROFILES[0].id,
      profiles: [INITIAL_SYNTHETIC_PROFILES[0]]
    };
    const result = validateBackupPayload(legacy);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.language).toBe('en');
    const p = result.state.profiles[0];
    expect(p.timedDrills).toEqual([]);
    expect(p.ucasDraftHistory).toEqual([]);
    expect(p.ucasReviewChecks).toEqual({ q1: [], q2: [], q3: [] });
    expect(p.educatorAssignments).toEqual([]);
  });
});

describe('global qualifications dataset and eligibility engine', () => {
  test('covers all 8 regions with unique systems and official URLs', () => {
    const seen = new Set<string>();
    for (const q of GLOBAL_QUALIFICATIONS) {
      expect(seen.has(q.system)).toBe(false);
      seen.add(q.system);
      expect(q.oxfordUrl.startsWith('https://www.ox.ac.uk/')).toBe(true);
      expect(q.cambridgeUrl.startsWith('https://www.undergraduate.study.cam.ac.uk/')).toBe(true);
      expect(q.guidance.length).toBeGreaterThan(20);
    }
    for (const region of QUALIFICATION_REGIONS) {
      expect(GLOBAL_QUALIFICATIONS.some((q) => q.region === region)).toBe(true);
    }
    expect(GLOBAL_QUALIFICATIONS.length).toBeGreaterThanOrEqual(35);
  });

  test('flags newly added global qualifications honestly for current-cycle verification', () => {
    const base = INITIAL_SYNTHETIC_PROFILES[1]; // UK State Maths baseline
    const hkdse = evaluateProfile({ ...base, qualificationSystem: 'Hong Kong HKDSE' });
    expect(hkdse.qualificationFlag).toContain('Verify current cycle page');
    expect(hkdse.status).toBe('Unverified / check college');

    const wace = evaluateProfile({ ...base, qualificationSystem: 'Australia (ATAR / Year 12)' });
    expect(wace.qualificationFlag).toContain('Verify current cycle page');
    expect(wace.status).toBe('Unverified / check college');

    const waceClean = evaluateProfile({ ...base, qualificationSystem: 'A Levels' });
    expect(waceClean.qualificationFlag).toBeNull();
  });
});
