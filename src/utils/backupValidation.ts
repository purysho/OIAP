import {
  EducatorAssignment,
  EvidenceEntry,
  ExternalReviewRecord,
  InterviewDojoAttempt,
  OAIPState,
  PrepItemStatus,
  SocraticConceptState,
  StudentProfile,
  TimedDrillEntry,
  UcasDraftSnapshot,
  UcasEvidenceMap,
  UcasReviewChecks,
  WeeklySession,
  WeeklyTask
} from '../types';
import {
  FUTURE_SKILL_IDS,
  FutureSkillId,
  MAX_EVIDENCE_SKILL_TAGS
} from '../data/futureSkills';

export interface BackupValidationResult {
  ok: true;
  state: OAIPState;
  profileCount: number;
  summary: string;
}

export interface BackupValidationError {
  ok: false;
  error: string;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((item): item is string => typeof item === 'string') : [];
}

function asNumber(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}

function normalizeEvidenceMap(v: unknown): UcasEvidenceMap {
  if (!isObject(v)) return { q1: [], q2: [], q3: [] };
  return {
    q1: asStringArray(v.q1),
    q2: asStringArray(v.q2),
    q3: asStringArray(v.q3)
  };
}

function normalizeReviewChecks(v: unknown): UcasReviewChecks {
  if (!isObject(v)) return { q1: [], q2: [], q3: [] };
  return {
    q1: asStringArray(v.q1),
    q2: asStringArray(v.q2),
    q3: asStringArray(v.q3)
  };
}

function normalizeTimedDrills(v: unknown): TimedDrillEntry[] {
  if (!Array.isArray(v)) return [];
  const validConditions = new Set<TimedDrillEntry['conditions']>([
    'Untimed',
    'Timed (standard)',
    'Timed (+25% extra time)',
    'Partial section'
  ]);
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.id === 'string')
    .map((item) => ({
      id: asString(item.id),
      date: asString(item.date, ''),
      testName: asString(item.testName, ''),
      paperOrSection: asString(item.paperOrSection, ''),
      durationMinutes: asNumber(item.durationMinutes, 0),
      targetMinutes: asNumber(item.targetMinutes, 0),
      rawScore: asString(item.rawScore, ''),
      conditions: validConditions.has(item.conditions as TimedDrillEntry['conditions'])
        ? (item.conditions as TimedDrillEntry['conditions'])
        : 'Untimed',
      reflection: asString(item.reflection, '')
    }));
}

function normalizeDraftHistory(v: unknown): UcasDraftSnapshot[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.id === 'string')
    .map((item) => ({
      id: asString(item.id),
      savedAt: asString(item.savedAt, ''),
      label: asString(item.label, 'Snapshot'),
      q1: asString(item.q1, ''),
      q2: asString(item.q2, ''),
      q3: asString(item.q3, '')
    }));
}

function normalizeAssignments(v: unknown): EducatorAssignment[] {
  if (!Array.isArray(v)) return [];
  const validStatus = new Set<EducatorAssignment['status']>(['Assigned', 'In progress', 'Done']);
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.id === 'string')
    .map((item) => ({
      id: asString(item.id),
      kind: item.kind === 'worksheet' ? 'worksheet' : 'module',
      refId: asString(item.refId, ''),
      title: asString(item.title, ''),
      assignedDate: asString(item.assignedDate, ''),
      dueDate: typeof item.dueDate === 'string' && item.dueDate ? item.dueDate : undefined,
      status: validStatus.has(item.status as EducatorAssignment['status'])
        ? (item.status as EducatorAssignment['status'])
        : 'Assigned',
      note: typeof item.note === 'string' && item.note ? item.note : undefined
    }));
}

function normalizeWeeklySessions(v: unknown): WeeklySession[] {
  if (!Array.isArray(v)) return [];
  const validSources = new Set<WeeklyTask['source']>([
    'mastery',
    'error',
    'evidence',
    'deadline',
    'checklist',
    'exploration',
    'custom'
  ]);
  const validStatuses = new Set<WeeklyTask['status']>(['open', 'done', 'deferred']);
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.id === 'string')
    .map((item) => ({
      id: asString(item.id),
      weekKey: asString(item.weekKey, ''),
      createdAt: asString(item.createdAt, ''),
      completedAt: typeof item.completedAt === 'string' && item.completedAt ? item.completedAt : undefined,
      tasks: Array.isArray(item.tasks)
        ? item.tasks
            .filter((t): t is Record<string, unknown> => isObject(t) && typeof t.id === 'string')
            .map((t) => ({
              id: asString(t.id),
              title: asString(t.title, ''),
              reason: asString(t.reason, ''),
              source: validSources.has(t.source as WeeklyTask['source'])
                ? (t.source as WeeklyTask['source'])
                : 'custom',
              targetTab: typeof t.targetTab === 'string' && t.targetTab ? t.targetTab : undefined,
              deferredCount: asNumber(t.deferredCount, 0),
              status: validStatuses.has(t.status as WeeklyTask['status'])
                ? (t.status as WeeklyTask['status'])
                : 'open',
              completedAt: typeof t.completedAt === 'string' && t.completedAt ? t.completedAt : undefined
            }))
        : []
    }));
}

function normalizeSocraticProgress(v: unknown): SocraticConceptState[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.conceptId === 'string')
    .map((item) => {
      const rawLevel = asNumber(item.level, 0);
      const level = (Math.min(3, Math.max(0, Math.round(rawLevel))) as 0 | 1 | 2 | 3);
      return {
        conceptId: asString(item.conceptId),
        kitId: asString(item.kitId, ''),
        level,
        nextReviewDate: asString(item.nextReviewDate, ''),
        lastPracticedAt: asString(item.lastPracticedAt, ''),
        customLexicon: asStringArray(item.customLexicon)
      };
    });
}

function normalizeDojoAttempts(v: unknown): InterviewDojoAttempt[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is Record<string, unknown> => isObject(item) && typeof item.id === 'string')
    .map((item) => {
      const scores = isObject(item.anchorScores) ? item.anchorScores : {};
      return {
        id: asString(item.id),
        date: asString(item.date, ''),
        promptId: asString(item.promptId, ''),
        promptTitle: asString(item.promptTitle, ''),
        playbookId: asString(item.playbookId, ''),
        mode: item.mode === 'mock' || item.mode === 'review' ? item.mode : 'practice',
        answerText: asString(item.answerText, ''),
        reanswerText: typeof item.reanswerText === 'string' ? item.reanswerText : undefined,
        pausesCount: asNumber(item.pausesCount, 0),
        restartsCount: asNumber(item.restartsCount, 0),
        anchorScores: {
          clarity: Math.min(4, Math.max(0, asNumber(scores.clarity, 0))),
          reasoning: Math.min(4, Math.max(0, asNumber(scores.reasoning, 0))),
          evidence: Math.min(4, Math.max(0, asNumber(scores.evidence, 0))),
          adaptability: Math.min(4, Math.max(0, asNumber(scores.adaptability, 0)))
        },
        demonstratedMoves: asStringArray(item.demonstratedMoves),
        hintedMoves: asStringArray(item.hintedMoves),
        objectionShown: Boolean(item.objectionShown),
        nextStep: asString(item.nextStep, '')
      };
    });
}

function normalizePrepTracker(v: unknown): Record<string, PrepItemStatus> {
  if (!isObject(v)) return {};
  const valid = new Set<PrepItemStatus>(['saved', 'doing', 'done', 'skip']);
  const out: Record<string, PrepItemStatus> = {};
  for (const [key, val] of Object.entries(v)) {
    if (typeof val === 'string' && valid.has(val as PrepItemStatus)) {
      out[key] = val as PrepItemStatus;
    }
  }
  return out;
}

function normalizeExternalReviews(v: unknown): ExternalReviewRecord[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(
      (item): item is Record<string, unknown> =>
        isObject(item) && typeof item.id === 'string' && typeof item.lockedDraftHash === 'string'
    )
    .map((item) => {
      const scores = isObject(item.scores) ? item.scores : {};
      return {
        id: asString(item.id),
        requestId: asString(item.requestId, ''),
        snapshotId: typeof item.snapshotId === 'string' ? item.snapshotId : undefined,
        draftLabel: asString(item.draftLabel, 'Draft snapshot'),
        reviewerName: asString(item.reviewerName, 'External reviewer'),
        reviewedAt: asString(item.reviewedAt, ''),
        kind: item.kind === 'interview' ? 'interview' : 'ucas',
        scores: {
          specificity: Math.min(4, Math.max(1, asNumber(scores.specificity, 1))),
          reflection: Math.min(4, Math.max(1, asNumber(scores.reflection, 1))),
          evidence: Math.min(4, Math.max(1, asNumber(scores.evidence, 1))),
          structure: Math.min(4, Math.max(1, asNumber(scores.structure, 1))),
          authenticity: Math.min(4, Math.max(1, asNumber(scores.authenticity, 1)))
        },
        comment: asString(item.comment, ''),
        lockedDraftHash: asString(item.lockedDraftHash, ''),
        lockedAt: asString(item.lockedAt, '')
      };
    });
}

function normalizeEvidenceJournal(v: unknown): EvidenceEntry[] {
  if (!Array.isArray(v)) return [];
  const allowedTags = new Set<string>(FUTURE_SKILL_IDS);
  return v
    .filter((ev): ev is EvidenceEntry => isObject(ev) && typeof ev.id === 'string')
    .map((ev) => {
      const rawTags = Array.isArray(ev.skillTags) ? ev.skillTags : [];
      const uniqueTags: FutureSkillId[] = [];
      for (const tag of rawTags) {
        if (typeof tag === 'string' && allowedTags.has(tag) && !uniqueTags.includes(tag as FutureSkillId)) {
          uniqueTags.push(tag as FutureSkillId);
          if (uniqueTags.length >= MAX_EVIDENCE_SKILL_TAGS) break;
        }
      }
      const trimmedVerified =
        typeof ev.verifiedNote === 'string' ? ev.verifiedNote.trim().slice(0, 500) : '';
      const next: EvidenceEntry = { ...ev };
      if (uniqueTags.length > 0) {
        next.skillTags = uniqueTags;
      } else {
        delete next.skillTags;
      }
      if (trimmedVerified) {
        next.verifiedNote = trimmedVerified;
      } else {
        delete next.verifiedNote;
      }
      return next;
    });
}

function normalizeProfile(raw: unknown, index: number): StudentProfile | null {
  if (!isObject(raw)) return null;
  const id = asString(raw.id).trim();
  const name = asString(raw.name).trim();
  if (!id || !name) return null;

  const today = new Date().toISOString().slice(0, 10);
  const psRaw = isObject(raw.personalStatement) ? raw.personalStatement : {};

  return {
    ...(raw as unknown as StudentProfile),
    id,
    name,
    isSyntheticSample: Boolean(raw.isSyntheticSample),
    age: asString(raw.age, ''),
    schoolStage: asString(raw.schoolStage, ''),
    entryYear:
      raw.entryYear === '2027' || raw.entryYear === '2028' || raw.entryYear === '2029' || raw.entryYear === '2030+'
        ? raw.entryYear
        : '2028',
    location: asString(raw.location, ''),
    isChinaPathway: Boolean(raw.isChinaPathway),
    schoolType: asString(raw.schoolType, 'UK State') as StudentProfile['schoolType'],
    qualificationSystem: asString(raw.qualificationSystem, 'A Level') as StudentProfile['qualificationSystem'],
    subjects: Array.isArray(raw.subjects)
      ? raw.subjects.filter(
          (s): s is StudentProfile['subjects'][number] =>
            isObject(s) && typeof s.subject === 'string' && typeof s.predictedOrCurrent === 'string'
        )
      : [],
    englishProficiency: asString(raw.englishProficiency, ''),
    targetUniversity:
      raw.targetUniversity === 'Oxford' || raw.targetUniversity === 'Cambridge' ? raw.targetUniversity : 'Both',
    chosenCourseId: asString(raw.chosenCourseId, ''),
    alternativeCourseIds: asStringArray(raw.alternativeCourseIds),
    proficiencyLevel:
      raw.proficiencyLevel === 'Exploring' ||
      raw.proficiencyLevel === 'Developing foundations' ||
      raw.proficiencyLevel === 'Progressing steadily' ||
      raw.proficiencyLevel === 'Strong academic baseline'
        ? raw.proficiencyLevel
        : 'Developing foundations',
    timelineWindow:
      raw.timelineWindow === '3 months (Urgent)' ||
      raw.timelineWindow === '6 months' ||
      raw.timelineWindow === '12 months' ||
      raw.timelineWindow === '18 months' ||
      raw.timelineWindow === '24 months' ||
      raw.timelineWindow === '36+ months'
        ? raw.timelineWindow
        : '12 months',
    weeklyHoursAvailable: Math.max(1, asNumber(raw.weeklyHoursAvailable, 4)),
    budgetLevel: asString(raw.budgetLevel, 'Standard') as StudentProfile['budgetLevel'],
    contextualNotes: asString(raw.contextualNotes, ''),
    accessibilityNotes: asString(raw.accessibilityNotes, ''),
    wellbeingCheck:
      raw.wellbeingCheck === 'Balanced' ||
      raw.wellbeingCheck === 'Slightly stretched' ||
      raw.wellbeingCheck === 'Overloaded — reduce pace' ||
      raw.wellbeingCheck === 'Not yet checked'
        ? raw.wellbeingCheck
        : 'Not yet checked',
    educatorOverrideNotes: asString(raw.educatorOverrideNotes, ''),
    completedChecklistIds: asStringArray(raw.completedChecklistIds),
    evidenceJournal: normalizeEvidenceJournal(raw.evidenceJournal),
    testErrorLog: Array.isArray(raw.testErrorLog)
      ? raw.testErrorLog.filter((err): err is StudentProfile['testErrorLog'][number] => isObject(err) && typeof err.id === 'string')
      : [],
    interviewObservations: Array.isArray(raw.interviewObservations)
      ? raw.interviewObservations.filter((obs): obs is StudentProfile['interviewObservations'][number] => isObject(obs) && typeof obs.id === 'string')
      : [],
    personalStatement: {
      q1: asString(psRaw.q1, ''),
      q2: asString(psRaw.q2, ''),
      q3: asString(psRaw.q3, ''),
      aiUseDeclarationConfirmed: Boolean(psRaw.aiUseDeclarationConfirmed),
      lastUpdated: asString(psRaw.lastUpdated, today)
    },
    ucasEvidenceMap: normalizeEvidenceMap(raw.ucasEvidenceMap),
    writtenWorkChecklist: asStringArray(raw.writtenWorkChecklist),
    referenceChecklist: asStringArray(raw.referenceChecklist),
    timedDrills: normalizeTimedDrills(raw.timedDrills),
    ucasDraftHistory: normalizeDraftHistory(raw.ucasDraftHistory),
    ucasReviewChecks: normalizeReviewChecks(raw.ucasReviewChecks),
    educatorAssignments: normalizeAssignments(raw.educatorAssignments),
    weeklySessions: normalizeWeeklySessions(raw.weeklySessions),
    socraticProgress: normalizeSocraticProgress(raw.socraticProgress),
    dojoAttempts: normalizeDojoAttempts(raw.dojoAttempts),
    prepTracker: normalizePrepTracker(raw.prepTracker),
    prepChecklistIds: asStringArray(raw.prepChecklistIds),
    externalReviews: normalizeExternalReviews(raw.externalReviews),
    updatedAt: asString(raw.updatedAt, `${today}-${index}`)
  };
}

export function validateBackupPayload(raw: unknown): BackupValidationResult | BackupValidationError {
  if (!isObject(raw)) {
    return { ok: false, error: 'This file is not a valid OAIP backup object.' };
  }
  if (!Array.isArray(raw.profiles) || raw.profiles.length === 0) {
    return { ok: false, error: 'Backup file did not contain any student profiles.' };
  }

  const normalizedProfiles: StudentProfile[] = [];
  for (let i = 0; i < raw.profiles.length; i += 1) {
    const p = normalizeProfile(raw.profiles[i], i);
    if (!p) {
      return {
        ok: false,
        error: `Profile entry #${i + 1} is missing a required id or name. No data was overwritten.`
      };
    }
    normalizedProfiles.push(p);
  }

  const requestedActive = asString(raw.activeProfileId);
  const activeProfileId = normalizedProfiles.some((p) => p.id === requestedActive)
    ? requestedActive
    : normalizedProfiles[0].id;

  const mode = raw.mode === 'educator' ? 'educator' : 'student';
  const evidenceCount = normalizedProfiles.reduce((sum, p) => sum + p.evidenceJournal.length, 0);
  const errorCount = normalizedProfiles.reduce((sum, p) => sum + p.testErrorLog.length, 0);
  const savedLabel = asString(raw.lastSavedAt)
    ? asString(raw.lastSavedAt).slice(0, 10)
    : 'unknown date';

  return {
    ok: true,
    profileCount: normalizedProfiles.length,
    summary: `${normalizedProfiles.length} profile(s), ${evidenceCount} journal entry/entries, ${errorCount} test error log(s) (saved ${savedLabel}).`,
    state: {
      version: asString(raw.version, '1.0'),
      mode,
      activeProfileId,
      profiles: normalizedProfiles,
      educatorName: asString(raw.educatorName, 'Adviser / Coach'),
      lastSavedAt: new Date().toISOString(),
      lastBackupAt: typeof raw.lastBackupAt === 'string' ? raw.lastBackupAt : undefined,
      language: raw.language === 'zh' ? 'zh' : 'en'
    }
  };
}
