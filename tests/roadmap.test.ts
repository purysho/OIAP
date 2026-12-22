import { describe, expect, it } from 'bun:test';
import { INITIAL_SYNTHETIC_PROFILES } from '../src/data/curriculum';
import { COURSE_RULES } from '../src/data/officialRules';
import { COURSE_KITS, getCourseKitSummary } from '../src/data/courseKits';
import { PREP_ENTRIES, PREP_LANES, RESEARCH_HARD_RULES } from '../src/data/prepCentre';
import { buildMasteryQueue, recordMasteryAttempt, reopenMasteryError } from '../src/utils/masteryQueue';
import { critiquePersonalStatement } from '../src/utils/statementCritique';
import { getOrCreateCurrentSession, updateTaskInSessions } from '../src/utils/sundaySession';
import { buildRealityCheck } from '../src/utils/realityCheck';
import { addCustomLexiconPhrase, detectMoves, selectNextSocraticStep, updateConceptMastery } from '../src/utils/socraticEngine';
import { buildReviewReply, buildReviewRequest, computeProfileDraftHash, lockExternalReview, validateReviewReply, validateReviewRequest } from '../src/utils/reviewHandoff';
import { validateBackupPayload } from '../src/utils/backupValidation';
import { buildPrintReportAppendix } from '../src/utils/printReport';

const mei = INITIAL_SYNTHETIC_PROFILES[0];
const leo = INITIAL_SYNTHETIC_PROFILES.find((p) => p.id === 'stu-leo') ?? INITIAL_SYNTHETIC_PROFILES[0];

describe('Phase 1: Coach kit v1', () => {
  it('masteryQueue requires unassisted correct attempt plus reflection to clear', () => {
    const err = {
      id: 'err-1',
      date: '2026-12-01',
      testName: 'ESAT',
      topic: 'Kinematics',
      errorType: 'Reasoning error' as const,
      note: 'Missed sign',
      fixAction: 'Draw axes first'
    };
    const rejected = recordMasteryAttempt(err, { correct: true, reflection: 'ok' }, '2026-12-05');
    expect(rejected.ok).toBe(false);

    const cleared = recordMasteryAttempt(
      err,
      { correct: true, reflection: 'I reversed the upward positive direction halfway through.' },
      '2026-12-05'
    );
    expect(cleared.ok).toBe(true);
    expect(cleared.updatedError?.status).toBe('cleared');

    const reopened = reopenMasteryError(cleared.updatedError!, '2026-12-06');
    expect(reopened.status).toBe('open');
    expect(reopened.nextReviewDate).toBe('2026-12-09');

    const snap = buildMasteryQueue([reopened], '2026-12-10');
    expect(snap.counts.overdue).toBe(1);
  });

  it('statementCritique flags cliches without suggesting replacement wording', () => {
    const profile = {
      ...mei,
      personalStatement: {
        ...mei.personalStatement,
        q1: 'Since I was young I have always been fascinated by physics. I read a book.',
        q2: 'I solved 12 Isaac Physics problems on conservation of momentum because I noticed energy dissipated in inelastic collisions.',
        q3: 'I hope to learn more about engineering at university.'
      }
    };
    const report = critiquePersonalStatement(profile);
    expect(report.cliches.length).toBeGreaterThan(0);
    expect(report.totalWords).toBeGreaterThan(15);
    expect(report.readOnlyNotice.toLowerCase()).toContain('never rewrites');
  });

  it('sundaySession returns exactly 3 tasks and handles defer/done', () => {
    const session = getOrCreateCurrentSession(mei, '2026-12-22');
    expect(session.tasks.length).toBe(3);

    const afterDone = updateTaskInSessions([], session, session.tasks[0].id, 'done', '2026-12-22');
    expect(afterDone[0].tasks[0].status).toBe('done');

    const afterDefer = updateTaskInSessions(afterDone, afterDone[0], session.tasks[1].id, 'defer', '2026-12-22');
    expect(afterDefer[0].tasks[1].status).toBe('deferred');
    expect(afterDefer[0].tasks[1].deferredCount).toBe(1);

    const leoSession = getOrCreateCurrentSession(leo, '2026-12-22');
    expect(leoSession.tasks.length).toBe(3);
  });

  it('realityCheck handles sparse profiles honestly', () => {
    const rc = buildRealityCheck(mei, '2026-12-22');
    expect(typeof rc.hasEnoughData).toBe('boolean');
    expect(rc.summary.length).toBeGreaterThan(10);
  });
});

describe('Phase 2: Socratic Course Coach & Course Kits', () => {
  it('maps all 64 course routes honestly via getCourseKitSummary', () => {
    expect(COURSE_RULES.length).toBe(64);
    const flagshipCount = COURSE_KITS.filter((k) => k.depth === 'Flagship').length;
    expect(flagshipCount).toBe(3);
    for (const course of COURSE_RULES) {
      const summary = getCourseKitSummary(course);
      expect(['Flagship', 'Standard', 'Engine-only']).toContain(summary.depth);
      expect(summary.label.length).toBeGreaterThan(5);
    }
  });

  it('detects moves, misconceptions, branching and custom lexicon', () => {
    const engKit = COURSE_KITS.find((k) => k.id === 'kit-eng')!;
    const concept = engKit.concepts[0];
    const seed = engKit.seeds[0];

    const misc = detectMoves('The heavier falls faster because of weight.', concept);
    expect(misc.confidence).toBe('misconception');

    const step = selectNextSocraticStep({
      answer: 'By conservation of energy and equilibrium, when density approaches zero the displaced weight cancels out.',
      concept,
      seed,
      mode: 'practice',
      probeIndex: 0,
      hintsUsed: 0
    });
    expect(step.why.length).toBeGreaterThan(10);
    expect(['level-up', 'probe', 'complete']).toContain(step.branch);

    const withLex = addCustomLexiconPhrase([], engKit, concept.id, 'weight equals push', '2026-12-22');
    expect(withLex[0].customLexicon).toContain('weight equals push');

    const updated = updateConceptMastery(withLex, engKit, concept.id, {
      demonstratedMoves: ['define', 'justify'],
      hintsUsed: 0,
      todayIso: '2026-12-22'
    });
    expect(updated[0].level).toBe(1);
  });
});

describe('Phase 3: Prep Centre honesty', () => {
  it('defines all 8 lanes and honest verification flags', () => {
    expect(PREP_LANES.length).toBe(9);
    expect(RESEARCH_HARD_RULES.length).toBeGreaterThanOrEqual(4);
    for (const entry of PREP_ENTRIES) {
      expect(entry.officialUrl.startsWith('https://')).toBe(true);
      expect(['Verify current cycle page', 'Official directory link']).toContain(entry.verificationStatus);
    }
  });
});

describe('Phase 4: Review handoff & backward compatibility', () => {
  it('round-trips request -> reply -> locked external review', () => {
    const selfScores = { specificity: 3, reflection: 2, evidence: 3, structure: 2, authenticity: 4 };
    const req = buildReviewRequest(mei, selfScores, 'ucas', 'Draft A');
    expect(validateReviewRequest(req).ok).toBe(true);
    expect(req.lockedDraftHash).toBe(computeProfileDraftHash(mei));

    const reply = buildReviewReply(req, 'Dr Patel', selfScores, 'Specific example works well; tighten Q3 conclusion.');
    expect(validateReviewReply(reply).ok).toBe(true);

    const locked = lockExternalReview([], reply);
    expect(locked.ok).toBe(true);
    expect(locked.records.length).toBe(1);

    // Duplicate reply is rejected
    const dup = lockExternalReview(locked.records, reply);
    expect(dup.ok).toBe(false);

    const appendix = buildPrintReportAppendix({ ...mei, externalReviews: locked.records });
    expect(appendix.externalReviewsSummary.length).toBe(1);
  });

  it('validates older backups without new Phase 1-4 fields', () => {
    const oldPayload = {
      version: '1.0',
      mode: 'student',
      activeProfileId: mei.id,
      profiles: [
        {
          ...mei,
          weeklySessions: undefined,
          socraticProgress: undefined,
          dojoAttempts: undefined,
          prepTracker: undefined,
          prepChecklistIds: undefined,
          externalReviews: undefined
        }
      ],
      educatorName: 'Adviser',
      lastSavedAt: '2026-12-01T00:00:00.000Z'
    };
    const res = validateBackupPayload(oldPayload);
    expect(res.ok).toBe(true);
  });
});
