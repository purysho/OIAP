import {
  ExternalReviewRecord,
  ReviewReplyPayload,
  ReviewRequestPayload,
  ReviewRubricScores,
  StudentProfile
} from '../types';

/**
 * File-based Student <-> Educator Review Handoff.
 * Zero accounts, zero cloud, zero uploads: a single JSON snapshot goes out,
 * a teacher adds rubric scores + 2 sentences of comment in the Educator Console,
 * and the reply locks permanently against the exact draft hash it reviewed.
 */

export const RUBRIC_DIMENSIONS: { key: keyof ReviewRubricScores; label: string; description: string }[] = [
  { key: 'specificity', label: 'Specificity', description: 'Concrete details, sources and actions rather than vague claims.' },
  { key: 'reflection', label: 'Reflection', description: 'Shows what changed in thinking, assumptions or next questions.' },
  { key: 'evidence', label: 'Evidence link', description: 'Claims tie back to real reading, projects or practice in the journal.' },
  { key: 'structure', label: 'Structure', description: 'Clear focus and balance across the 3-question / interview shape.' },
  { key: 'authenticity', label: 'Authenticity', description: 'Sounds unmistakably like the student’s own reasoning.' }
];

/** Deterministic FNV-1a hex hash so feedback locks to the exact reviewed draft text. */
export function computeDraftHash(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function computeProfileDraftHash(profile: Pick<StudentProfile, 'personalStatement'>): string {
  const ps = profile.personalStatement;
  return computeDraftHash(`${ps.q1}\n---\n${ps.q2}\n---\n${ps.q3}`);
}

export function buildReviewRequest(
  profile: StudentProfile,
  selfScores: ReviewRubricScores,
  kind: 'ucas' | 'interview' = 'ucas',
  draftLabel = 'Current draft snapshot',
  nowIso: string = new Date().toISOString()
): ReviewRequestPayload {
  const ps = profile.personalStatement;
  const evMap = profile.ucasEvidenceMap ?? { q1: [], q2: [], q3: [] };
  const totalChars = ps.q1.length + ps.q2.length + ps.q3.length;
  const lockedDraftHash = computeProfileDraftHash(profile);

  return {
    schemaVersion: 'oaip-review-request-v1',
    requestId: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentName: profile.name,
    chosenCourseId: profile.chosenCourseId,
    entryYear: profile.entryYear,
    kind,
    createdAt: nowIso.slice(0, 10),
    draftLabel,
    lockedDraftHash,
    snapshot: {
      q1: ps.q1,
      q2: ps.q2,
      q3: ps.q3,
      totalChars,
      evidenceCounts: {
        q1: evMap.q1.length,
        q2: evMap.q2.length,
        q3: evMap.q3.length
      }
    },
    selfScores,
    practiceSummary: [
      `Evidence Journal entries: ${profile.evidenceJournal.length}`,
      `Timed drills logged: ${profile.timedDrills?.length ?? 0}`,
      `Test errors logged: ${profile.testErrorLog.length}`,
      `Interview observations: ${profile.interviewObservations.length}`,
      `Interview Dojo attempts: ${profile.dojoAttempts?.length ?? 0}`
    ]
  };
}

function isScoreObj(v: unknown): v is ReviewRubricScores {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return RUBRIC_DIMENSIONS.every(
    ({ key }) => typeof o[key] === 'number' && Number.isFinite(o[key] as number) && (o[key] as number) >= 1 && (o[key] as number) <= 4
  );
}

export function validateReviewRequest(
  raw: unknown
): { ok: true; payload: ReviewRequestPayload } | { ok: false; error: string } {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'File is not a valid OAIP review request.' };
  }
  const o = raw as Record<string, unknown>;
  if (o.schemaVersion !== 'oaip-review-request-v1') {
    return { ok: false, error: 'Unexpected file schema — expected an OAIP review request file (oaip-review-request-v1).' };
  }
  if (typeof o.requestId !== 'string' || typeof o.lockedDraftHash !== 'string' || typeof o.studentName !== 'string') {
    return { ok: false, error: 'Review request is missing required id, student name, or draft hash.' };
  }
  const snap = o.snapshot as Record<string, unknown> | undefined;
  if (!snap || typeof snap.q1 !== 'string' || typeof snap.q2 !== 'string' || typeof snap.q3 !== 'string') {
    return { ok: false, error: 'Review request snapshot is incomplete.' };
  }
  if (!isScoreObj(o.selfScores)) {
    return { ok: false, error: 'Review request self-scores must be numbers between 1 and 4.' };
  }
  return { ok: true, payload: raw as ReviewRequestPayload };
}

export function buildReviewReply(
  request: ReviewRequestPayload,
  reviewerName: string,
  scores: ReviewRubricScores,
  comment: string,
  nowIso: string = new Date().toISOString()
): ReviewReplyPayload {
  return {
    schemaVersion: 'oaip-review-reply-v1',
    requestId: request.requestId,
    studentName: request.studentName,
    lockedDraftHash: request.lockedDraftHash,
    draftLabel: request.draftLabel,
    reviewerName: reviewerName.trim() || 'External reviewer',
    reviewedAt: nowIso.slice(0, 10),
    kind: request.kind,
    scores,
    comment: comment.trim()
  };
}

export function validateReviewReply(
  raw: unknown
): { ok: true; payload: ReviewReplyPayload } | { ok: false; error: string } {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'File is not a valid OAIP review reply.' };
  }
  const o = raw as Record<string, unknown>;
  if (o.schemaVersion !== 'oaip-review-reply-v1') {
    return { ok: false, error: 'Unexpected file schema — expected an OAIP review reply file (oaip-review-reply-v1).' };
  }
  if (typeof o.requestId !== 'string' || typeof o.lockedDraftHash !== 'string' || typeof o.reviewerName !== 'string') {
    return { ok: false, error: 'Review reply is missing required id, reviewer name, or draft hash.' };
  }
  if (!isScoreObj(o.scores)) {
    return { ok: false, error: 'Review reply scores must be numbers between 1 and 4.' };
  }
  if (typeof o.comment !== 'string' || o.comment.trim().length === 0) {
    return { ok: false, error: 'Review reply must include a short written comment.' };
  }
  return { ok: true, payload: raw as ReviewReplyPayload };
}

/**
 * Lock an imported review reply permanently against the draft version it reviewed.
 * Refuses to overwrite an already-locked reply for the same requestId + hash.
 */
export function lockExternalReview(
  existing: ExternalReviewRecord[],
  reply: ReviewReplyPayload,
  nowIso: string = new Date().toISOString()
): { ok: true; records: ExternalReviewRecord[]; record: ExternalReviewRecord } | { ok: false; error: string } {
  const duplicate = existing.some(
    (r) => r.requestId === reply.requestId && r.lockedDraftHash === reply.lockedDraftHash
  );
  if (duplicate) {
    return {
      ok: false,
      error: 'This exact review reply is already imported and locked against that draft version.'
    };
  }
  const record: ExternalReviewRecord = {
    id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    requestId: reply.requestId,
    draftLabel: reply.draftLabel,
    reviewerName: reply.reviewerName,
    reviewedAt: reply.reviewedAt,
    kind: reply.kind,
    scores: reply.scores,
    comment: reply.comment,
    lockedDraftHash: reply.lockedDraftHash,
    lockedAt: nowIso.slice(0, 10)
  };
  return { ok: true, record, records: [record, ...existing] };
}
