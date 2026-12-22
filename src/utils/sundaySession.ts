import { StudentProfile, WeeklySession, WeeklyTask } from '../types';
import { resolveAgeBand } from './ageBand';
import { LONGITUDINAL_STAGES } from '../data/curriculum';
import { generateEntryYearDeadlines } from './deadlineEngine';
import { pickDueMasteryErrors } from './masteryQueue';
import { daysBetweenIso } from './masteryQueue';

/**
 * Deterministic weekly Sunday Session (10-minute planning ritual).
 * Proposes at most 3 concrete tasks, each with a one-line reason.
 * Surfaces any task deferred twice at the top.
 */

export function getIsoWeekKey(dateIso: string = new Date().toISOString().slice(0, 10)): string {
  const d = new Date(`${dateIso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '2026-W01';
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getCarryoverDeferredTasks(sessions: WeeklySession[]): WeeklyTask[] {
  const carried = new Map<string, WeeklyTask>();
  for (const session of sessions) {
    for (const task of session.tasks) {
      if (task.status === 'deferred' && task.deferredCount >= 2) {
        carried.set(task.title, task);
      }
    }
  }
  return Array.from(carried.values());
}

export function generateWeeklyTasks(
  profile: StudentProfile,
  todayIso: string = new Date().toISOString().slice(0, 10)
): WeeklyTask[] {
  const exploration = resolveAgeBand(profile.age, profile.schoolStage).band === 'exploration';
  const candidates: WeeklyTask[] = [];
  const existingSessions = profile.weeklySessions ?? [];
  const deferredTwice = getCarryoverDeferredTasks(existingSessions);

  // Surface any previously deferred-twice task first (max 1 slot so we never crowd out everything else).
  if (deferredTwice.length > 0) {
    const t = deferredTwice[0];
    candidates.push({
      ...t,
      id: `wt-carry-${Date.now()}`,
      status: 'open',
      reason: `You've moved this twice — shrink it to 15 minutes or ask for help.`
    });
  }

  if (exploration) {
    const earlyStage = LONGITUDINAL_STAGES[0];
    const nextUnchecked = earlyStage.checklist.find(
      (ck) => !profile.completedChecklistIds.includes(ck.id)
    );
    if (nextUnchecked) {
      candidates.push({
        id: 'wt-exp-check',
        title: nextUnchecked.text,
        reason: 'Next step on your 4–6 years before entry checklist — keep it light.',
        source: 'exploration',
        targetTab: 'roadmap',
        deferredCount: 0,
        status: 'open'
      });
    }
    candidates.push({
      id: 'wt-exp-journal',
      title: 'Log 1 interesting question or chapter in your Evidence Journal',
      reason: `${profile.evidenceJournal.length} reflection(s) saved so far — curiosity is the main habit right now.`,
      source: 'exploration',
      targetTab: 'roadmap',
      deferredCount: 0,
      status: 'open'
    });
    candidates.push({
      id: 'wt-exp-browse',
      title: 'Explore one free reading ladder or degree family',
      reason: 'Broad browsing helps you discover what genuinely pulls your attention.',
      source: 'exploration',
      targetTab: 'prep',
      deferredCount: 0,
      status: 'open'
    });
    return candidates.slice(0, 3);
  }

  // 1. Oldest overdue/due mastery error
  const dueErrors = pickDueMasteryErrors(profile, 1, todayIso);
  if (dueErrors.length > 0) {
    const item = dueErrors[0];
    const label =
      item.state === 'overdue'
        ? `Overdue by ${Math.abs(item.daysUntilDue)} day(s)`
        : item.state === 'due'
          ? 'Due today'
          : `Scheduled for ${item.dueDate}`;
    candidates.push({
      id: `wt-err-${item.error.id}`,
      title: `Re-attempt: ${item.error.testName} — ${item.error.topic}`,
      reason: `${label}. Your costliest habit here: ${item.error.errorType.toLowerCase()}.`,
      source: 'mastery',
      targetTab: 'application',
      deferredCount: 0,
      status: 'open'
    });
  }

  // 2. Nearest mandatory deadline inside 30 days
  const dl = generateEntryYearDeadlines(profile);
  const upcoming = dl.deadlines.find((d) => {
    if (!d.isoDate) return false;
    const diff = daysBetweenIso(todayIso, d.isoDate);
    return diff >= 0 && diff <= 30;
  });
  if (upcoming) {
    const diff = upcoming.isoDate ? daysBetweenIso(todayIso, upcoming.isoDate) : 0;
    candidates.push({
      id: `wt-dl-${upcoming.id}`,
      title: `Check deadline: ${upcoming.phase}`,
      reason: `Due in ${diff} day(s) (${upcoming.displayDate}). Confirm on the official page.`,
      source: 'deadline',
      targetTab: 'courses',
      deferredCount: 0,
      status: 'open'
    });
  }

  // 3. Missing evidence / draft gap
  const totalDraftChars =
    profile.personalStatement.q1.length +
    profile.personalStatement.q2.length +
    profile.personalStatement.q3.length;
  if (profile.evidenceJournal.length < 3) {
    candidates.push({
      id: 'wt-ev-log',
      title: 'Log 1 reflection in your Evidence Journal',
      reason: `Only ${profile.evidenceJournal.length} reflection(s) saved — concrete reading notes power both UCAS and interviews.`,
      source: 'evidence',
      targetTab: 'roadmap',
      deferredCount: 0,
      status: 'open'
    });
  } else if (totalDraftChars < 1050) {
    candidates.push({
      id: 'wt-ucas-draft',
      title: 'Draft or tighten one UCAS question response (target min 350 chars)',
      reason: `Currently ${totalDraftChars} / 4,000 characters drafted.`,
      source: 'evidence',
      targetTab: 'application',
      deferredCount: 0,
      status: 'open'
    });
  }

  // 4. Interview practice gap
  const dojoCount = (profile.dojoAttempts?.length ?? 0) + profile.interviewObservations.length;
  if (dojoCount < 2) {
    candidates.push({
      id: 'wt-dojo',
      title: 'Complete one Socratic prompt or Interview Dojo round',
      reason: `${dojoCount} interview session(s) logged so far — practising aloud closes the biggest feedback gap.`,
      source: 'checklist',
      targetTab: 'playbooks',
      deferredCount: 0,
      status: 'open'
    });
  }

  // 5. Fallback checklist item
  const fallbackCheck = LONGITUDINAL_STAGES.flatMap((s) => s.checklist).find(
    (c) => !profile.completedChecklistIds.includes(c.id)
  );
  if (fallbackCheck) {
    candidates.push({
      id: `wt-ck-${fallbackCheck.id}`,
      title: fallbackCheck.text,
      reason: `Next open roadmap item (${fallbackCheck.priority}).`,
      source: 'checklist',
      targetTab: 'roadmap',
      deferredCount: 0,
      status: 'open'
    });
  }

  return candidates.slice(0, 3);
}

export function getOrCreateCurrentSession(
  profile: StudentProfile,
  todayIso: string = new Date().toISOString().slice(0, 10)
): WeeklySession {
  const weekKey = getIsoWeekKey(todayIso);
  const existing = (profile.weeklySessions ?? []).find((s) => s.weekKey === weekKey);
  if (existing) return existing;
  return {
    id: `ws-${weekKey}`,
    weekKey,
    createdAt: todayIso,
    tasks: generateWeeklyTasks(profile, todayIso)
  };
}

export function updateTaskInSessions(
  sessions: WeeklySession[],
  session: WeeklySession,
  taskId: string,
  action: 'done' | 'defer' | 'reopen',
  todayIso: string = new Date().toISOString().slice(0, 10)
): WeeklySession[] {
  const updatedTasks: WeeklyTask[] = session.tasks.map((t) => {
    if (t.id !== taskId) return t;
    if (action === 'done') {
      return { ...t, status: 'done', completedAt: todayIso };
    }
    if (action === 'defer') {
      return { ...t, status: 'deferred', deferredCount: t.deferredCount + 1 };
    }
    return { ...t, status: 'open', completedAt: undefined };
  });

  const allDone = updatedTasks.length > 0 && updatedTasks.every((t) => t.status === 'done');
  const nextSession: WeeklySession = {
    ...session,
    tasks: updatedTasks,
    completedAt: allDone ? todayIso : undefined
  };

  const exists = sessions.some((s) => s.id === session.id);
  if (!exists) return [nextSession, ...sessions].slice(0, 12);
  return sessions.map((s) => (s.id === session.id ? nextSession : s));
}
