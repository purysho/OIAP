import { MasteryAttempt, StudentProfile, TestErrorEntry } from '../types';

export interface MasteryQueueItem {
  error: TestErrorEntry;
  dueDate: string;
  state: 'due' | 'overdue' | 'scheduled' | 'cleared';
  daysUntilDue: number;
  reviewCount: number;
}

export interface MasteryTopicSummary {
  topic: string;
  testName: string;
  due: number;
  overdue: number;
  scheduled: number;
  cleared: number;
}

export interface MasteryQueueSnapshot {
  items: MasteryQueueItem[];
  dueItems: MasteryQueueItem[];
  overdueItems: MasteryQueueItem[];
  scheduledItems: MasteryQueueItem[];
  clearedItems: MasteryQueueItem[];
  topics: MasteryTopicSummary[];
  counts: {
    total: number;
    due: number;
    overdue: number;
    scheduled: number;
    cleared: number;
  };
}

/** Add days to an ISO date string (YYYY-MM-DD). */
export function addDaysIso(isoDate: string, days: number): string {
  const base = /^\d{4}-\d{2}-\d{2}/.test(isoDate) ? isoDate.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const d = new Date(`${base}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date();
    fallback.setUTCDate(fallback.getUTCDate() + days);
    return fallback.toISOString().slice(0, 10);
  }
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole-day difference (target - today). Negative means overdue. */
export function daysBetweenIso(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso.slice(0, 10)}T00:00:00Z`).getTime();
  const b = new Date(`${toIso.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Spaced-review schedule:
 *  - First review due 3 days after the error was logged.
 *  - Second review due 10 days after the error (or 7 days after a first successful check).
 */
export function getNextReviewDate(error: TestErrorEntry): string {
  if (error.nextReviewDate && /^\d{4}-\d{2}-\d{2}/.test(error.nextReviewDate)) {
    return error.nextReviewDate.slice(0, 10);
  }
  const reviews = error.reviewCount ?? 0;
  const offset = reviews === 0 ? 3 : 10;
  return addDaysIso(error.date, offset);
}

export function buildMasteryQueue(
  errors: TestErrorEntry[],
  todayIso: string = new Date().toISOString().slice(0, 10)
): MasteryQueueSnapshot {
  const items: MasteryQueueItem[] = errors.map((error) => {
    const reviewCount = error.reviewCount ?? 0;
    const dueDate = getNextReviewDate(error);
    const daysUntilDue = daysBetweenIso(todayIso, dueDate);

    if (error.status === 'cleared') {
      return { error, dueDate, state: 'cleared', daysUntilDue, reviewCount };
    }
    if (daysUntilDue < 0) {
      return { error, dueDate, state: 'overdue', daysUntilDue, reviewCount };
    }
    if (daysUntilDue === 0) {
      return { error, dueDate, state: 'due', daysUntilDue, reviewCount };
    }
    return { error, dueDate, state: 'scheduled', daysUntilDue, reviewCount };
  });

  // Sort unresolved items oldest-due first.
  const order = { overdue: 0, due: 1, scheduled: 2, cleared: 3 };
  items.sort((a, b) => {
    if (order[a.state] !== order[b.state]) return order[a.state] - order[b.state];
    return a.dueDate.localeCompare(b.dueDate);
  });

  const topicMap = new Map<string, MasteryTopicSummary>();
  for (const item of items) {
    const key = `${item.error.testName}::${item.error.topic}`;
    const existing = topicMap.get(key) ?? {
      topic: item.error.topic || 'General',
      testName: item.error.testName || 'Test',
      due: 0,
      overdue: 0,
      scheduled: 0,
      cleared: 0
    };
    existing[item.state] += 1;
    topicMap.set(key, existing);
  }

  const dueItems = items.filter((i) => i.state === 'due');
  const overdueItems = items.filter((i) => i.state === 'overdue');
  const scheduledItems = items.filter((i) => i.state === 'scheduled');
  const clearedItems = items.filter((i) => i.state === 'cleared');

  return {
    items,
    dueItems,
    overdueItems,
    scheduledItems,
    clearedItems,
    topics: Array.from(topicMap.values()).sort((a, b) => b.overdue + b.due - (a.overdue + a.due)),
    counts: {
      total: items.length,
      due: dueItems.length,
      overdue: overdueItems.length,
      scheduled: scheduledItems.length,
      cleared: clearedItems.length
    }
  };
}

export interface ClearAttemptResult {
  ok: boolean;
  reason?: string;
  updatedError?: TestErrorEntry;
}

/**
 * Strict clearing rule (never auto-cleared):
 *  - Re-attempt must be marked correct & unassisted (`correct: true`).
 *  - Reflection must be at least 12 characters naming why the original mistake happened.
 */
export function recordMasteryAttempt(
  error: TestErrorEntry,
  attempt: { correct: boolean; reflection: string; date?: string }
): ClearAttemptResult {
  const date = attempt.date ?? new Date().toISOString().slice(0, 10);
  const reflection = attempt.reflection.trim();

  if (attempt.correct && reflection.length < 12) {
    return {
      ok: false,
      reason: 'Write one short sentence (at least 12 characters) explaining why the original mistake happened before clearing this item.'
    };
  }

  const newAttempt: MasteryAttempt = { date, correct: attempt.correct, reflection };
  const attempts = [...(error.attempts ?? []), newAttempt];
  const reviewCount = (error.reviewCount ?? 0) + 1;

  if (attempt.correct) {
    return {
      ok: true,
      updatedError: {
        ...error,
        status: 'cleared',
        clearedAt: date,
        reviewCount,
        nextReviewDate: addDaysIso(date, 10),
        attempts
      }
    };
  }

  return {
    ok: true,
    updatedError: {
      ...error,
      status: 'open',
      reviewCount,
      nextReviewDate: addDaysIso(date, 3),
      attempts
    }
  };
}

/** Reopen a cleared item back into the queue if it resurfaces in a new drill. */
export function reopenMasteryError(
  error: TestErrorEntry,
  todayIso: string = new Date().toISOString().slice(0, 10)
): TestErrorEntry {
  return {
    ...error,
    status: 'open',
    clearedAt: undefined,
    nextReviewDate: addDaysIso(todayIso, 3)
  };
}

/** Pick the top unresolved items (overdue/due first, then oldest open) for a drill or Sunday Session. */
export function pickDueMasteryErrors(
  profile: StudentProfile,
  limit = 3,
  todayIso: string = new Date().toISOString().slice(0, 10)
): MasteryQueueItem[] {
  const snap = buildMasteryQueue(profile.testErrorLog, todayIso);
  return [...snap.overdueItems, ...snap.dueItems, ...snap.scheduledItems].slice(0, limit);
}
