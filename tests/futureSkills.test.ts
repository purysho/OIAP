import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'fs';
import {
  FUTURE_SKILL_CLUSTERS,
  FUTURE_SKILL_IDS,
  MAX_EVIDENCE_SKILL_TAGS,
  WEF_SOURCE,
  WHOLE_PICTURE_CALLOUT,
  countVerifiedJournalEntries,
  getSkillPortfolioCoverage
} from '../src/data/futureSkills';
import { PREP_LANES } from '../src/data/prepCentre';
import { INITIAL_SYNTHETIC_PROFILES } from '../src/data/curriculum';
import { validateBackupPayload } from '../src/utils/backupValidation';
import { buildPrintReportAppendix } from '../src/utils/printReport';

describe('Future Skills data integrity (WEF Future of Jobs Report 2027)', () => {
  test('defines five unique, exploration-safe clusters with refs and counterweights', () => {
    expect(FUTURE_SKILL_CLUSTERS.length).toBe(5);
    const ids = FUTURE_SKILL_CLUSTERS.map((c) => c.id);
    expect(new Set(ids).size).toBe(5);
    expect(ids).toEqual([...FUTURE_SKILL_IDS]);

    for (const cluster of FUTURE_SKILL_CLUSTERS) {
      expect(cluster.explorationSafe).toBe(true);
      expect(cluster.reportRefs.length).toBeGreaterThan(0);
      expect(cluster.doesNotMean.trim().length).toBeGreaterThan(20);
      expect(cluster.tryThis.length).toBeGreaterThanOrEqual(2);
      expect(cluster.oaipLinks.length).toBeGreaterThanOrEqual(1);
    }
  });

  test('WEF source metadata and headline figures match recorded values', () => {
    expect(WEF_SOURCE.title).toBe('Future of Jobs Report 2027');
    expect(WEF_SOURCE.published).toBe('December 2026');
    expect(WEF_SOURCE.surveyWindow).toBe('May–September 2026');
    expect(WEF_SOURCE.scopeNote).toContain('1,500+ employers');
    expect(WHOLE_PICTURE_CALLOUT.text).toContain('agricultural workers');

    const byId = Object.fromEntries(FUTURE_SKILL_CLUSTERS.map((c) => [c.id, c]));
    expect(byId['ai-verification'].headlineFigure).toContain('53%');
    expect(byId['ai-verification'].headlineFigure).toContain('82%');
    expect(byId['ai-verification'].headlineFigure).toContain('33%');
    expect(byId['ai-verification'].doesNotMean).toContain('13%');
    expect(byId['analytical-systems'].headlineFigure).toContain('45%');
    expect(byId['creative-thinking'].headlineFigure).toContain('42%');
    expect(byId['resilience-learning'].headlineFigure).toContain('46%');
    expect(byId['resilience-learning'].headlineFigure).toContain('39%');
    expect(byId['resilience-learning'].headlineFigure).toContain('40%');
    expect(byId['collaboration-leadership'].headlineFigure).toContain('39%');
  });

  test('Prep Centre includes the future lane second and marked exploration-friendly', () => {
    expect(PREP_LANES[1].id).toBe('future');
    expect(PREP_LANES[1].explorationFriendly).toBe(true);
    expect(PREP_LANES[0].id).toBe('reading');
  });
});

describe('Future Skills coverage, backup validation & print appendix', () => {
  test('getSkillPortfolioCoverage counts tagged entries and ignores untagged entries', () => {
    const coverage = getSkillPortfolioCoverage({
      evidenceJournal: [
        {
          id: 'e1',
          date: '2026-12-01',
          activity: 'Source check',
          initialQuestion: 'Is the figure right?',
          source: 'Original PDF',
          findings: 'Verified table',
          difficultyAndFeedback: 'Took time',
          nextQuestion: 'Compare region',
          linkedCourse: 'ox-ppe',
          skillTags: ['ai-verification', 'analytical-systems'],
          verifiedNote: 'Checked against p. 36.'
        },
        {
          id: 'e2',
          date: '2026-12-10',
          activity: 'Untagged note',
          initialQuestion: 'Why?',
          source: 'Book',
          findings: 'Good chapter',
          difficultyAndFeedback: 'None',
          nextQuestion: 'Read next',
          linkedCourse: 'ox-ppe'
        },
        {
          id: 'e3',
          date: '2026-12-15',
          activity: 'Second AI check',
          initialQuestion: 'Does summary match?',
          source: 'Article',
          findings: 'Year was wrong',
          difficultyAndFeedback: 'Fixed',
          nextQuestion: 'Keep checking',
          linkedCourse: 'ox-ppe',
          skillTags: ['ai-verification']
        }
      ]
    });

    const ai = coverage.find((c) => c.clusterId === 'ai-verification');
    const analytical = coverage.find((c) => c.clusterId === 'analytical-systems');
    const creative = coverage.find((c) => c.clusterId === 'creative-thinking');

    expect(ai?.entryCount).toBe(2);
    expect(ai?.latestDate).toBe('2026-12-15');
    expect(analytical?.entryCount).toBe(1);
    expect(creative?.entryCount).toBe(0);
    expect(creative?.latestDate).toBeNull();
  });

  test('countVerifiedJournalEntries ignores blank or whitespace-only notes', () => {
    expect(
      countVerifiedJournalEntries({
        evidenceJournal: [
          {
            id: 'v1',
            date: '2026-12-01',
            activity: 'A',
            initialQuestion: 'Q',
            source: 'S',
            findings: 'F',
            difficultyAndFeedback: 'D',
            nextQuestion: 'N',
            linkedCourse: 'c',
            verifiedNote: '  Checked p. 36  '
          },
          {
            id: 'v2',
            date: '2026-12-02',
            activity: 'B',
            initialQuestion: 'Q',
            source: 'S',
            findings: 'F',
            difficultyAndFeedback: 'D',
            nextQuestion: 'N',
            linkedCourse: 'c',
            verifiedNote: '   '
          }
        ]
      })
    ).toBe(1);
  });

  test('backup validation preserves legacy untagged entries, deduplicates/caps tags and trims notes', () => {
    const raw: any = {
      schemaVersion: 1,
      mode: 'student',
      activeProfileId: INITIAL_SYNTHETIC_PROFILES[0].id,
      profiles: structuredClone(INITIAL_SYNTHETIC_PROFILES)
    };
    const baseEntry = {
      id: 'legacy-1',
      date: '2026-11-01',
      activity: 'Legacy book',
      initialQuestion: 'Why?',
      source: 'Library',
      findings: 'Thoughtful notes',
      difficultyAndFeedback: 'None',
      nextQuestion: 'Follow up',
      linkedCourse: 'ox-ppe'
    };
    raw.profiles[0].evidenceJournal = [
      baseEntry,
      {
        ...baseEntry,
        id: 'tagged-1',
        skillTags: [
          'ai-verification',
          'unknown-skill',
          'ai-verification',
          'analytical-systems',
          'creative-thinking',
          'resilience-learning'
        ],
        verifiedNote: `  ${'x'.repeat(550)}  `
      }
    ];

    const res = validateBackupPayload(raw);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const [legacy, tagged] = res.state.profiles[0].evidenceJournal;
    expect(legacy.id).toBe('legacy-1');
    expect(legacy.skillTags).toBeUndefined();
    expect(legacy.verifiedNote).toBeUndefined();

    expect(tagged.skillTags).toEqual([
      'ai-verification',
      'analytical-systems',
      'creative-thinking'
    ]);
    expect(tagged.skillTags?.length).toBe(MAX_EVIDENCE_SKILL_TAGS);
    expect(tagged.verifiedNote?.length).toBe(500);
  });

  test('print report appendix includes skillsSummary and verified-note count', () => {
    const profile = structuredClone(INITIAL_SYNTHETIC_PROFILES[0]);
    profile.evidenceJournal = [
      {
        id: 'ev-p1',
        date: '2026-12-20',
        activity: 'Checked summary',
        initialQuestion: 'Is it exact?',
        source: 'WEF p. 36',
        findings: 'Confirmed 53%',
        difficultyAndFeedback: 'None',
        nextQuestion: 'Check regional chart',
        linkedCourse: profile.chosenCourseId,
        skillTags: ['ai-verification', 'creative-thinking'],
        verifiedNote: 'Checked directly against p. 36.'
      }
    ];
    const appendix = buildPrintReportAppendix(profile);
    expect(appendix.skillsSummary.length).toBe(2);
    expect(appendix.skillsSummary[0]).toContain('Future-skills evidence:');
    expect(appendix.skillsSummary[0]).toContain('AI 1');
    expect(appendix.skillsSummary[0]).toContain('Creative 1');
    expect(appendix.skillsSummary[1]).toContain('1');
  });

  test('UI source wiring includes disclaimer, future branch, optional chips, and SW bump', () => {
    const prep = readFileSync('src/components/PrepCentreTab.tsx', 'utf8');
    const roadmap = readFileSync('src/components/RoadmapTab.tsx', 'utf8');
    const overview = readFileSync('src/components/OverviewTab.tsx', 'utf8');
    const help = readFileSync('src/components/HelpModal.tsx', 'utf8');
    const sw = readFileSync('public/sw.js', 'utf8');

    expect(prep).toContain("activeLane === 'future'");
    expect(prep).toContain('External labour-market context');
    expect(prep).toContain('WHOLE_PICTURE_CALLOUT');
    expect(roadmap).toContain('Which habits did this use?');
    expect(roadmap).toContain('verifiedNote');
    expect(overview).toContain('Future-skills evidence coverage');
    expect(help).toContain('Future Skills (external context)');
    expect(sw).toContain('oaip-offline-v6');
  });
});
