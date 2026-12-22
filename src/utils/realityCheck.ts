import { StudentProfile } from '../types';
import { daysBetweenIso } from './masteryQueue';

/**
 * Reality Check — honest mirror of planned vs logged preparation hours
 * over the last 4 weeks, plus tasks deferred twice ("avoidance radar").
 *
 * Appears only when there are at least 14 days of dated activity so early
 * users never see misleading zero-hour numbers.
 */

export interface RealityCheckReport {
  hasEnoughData: boolean;
  daysSpan: number;
  plannedHoursPerWeek: number;
  estimatedLoggedHoursPerWeek: number;
  totalLoggedActivities: number;
  breakdown: {
    evidenceEntries: number;
    timedDrills: number;
    interviewSessions: number;
    errorReviews: number;
  };
  repeatedlyDeferred: string[];
  summary: string;
}

const MINUTES_PER_EVIDENCE = 45;
const MINUTES_PER_INTERVIEW = 25;
const MINUTES_PER_ERROR_REVIEW = 15;

export function buildRealityCheck(
  profile: StudentProfile,
  todayIso: string = new Date().toISOString().slice(0, 10)
): RealityCheckReport {
  const windowStartCutoff = 28; // 4 weeks

  const allDates: string[] = [];
  for (const ev of profile.evidenceJournal) if (ev.date) allDates.push(ev.date.slice(0, 10));
  for (const dr of profile.timedDrills ?? []) if (dr.date) allDates.push(dr.date.slice(0, 10));
  for (const iv of profile.interviewObservations) if (iv.date) allDates.push(iv.date.slice(0, 10));
  for (const dj of profile.dojoAttempts ?? []) if (dj.date) allDates.push(dj.date.slice(0, 10));
  for (const er of profile.testErrorLog) {
    if (er.date) allDates.push(er.date.slice(0, 10));
    for (const att of er.attempts ?? []) if (att.date) allDates.push(att.date.slice(0, 10));
  }
  for (const ws of profile.weeklySessions ?? []) if (ws.createdAt) allDates.push(ws.createdAt.slice(0, 10));

  const validDates = allDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  const daysSpan = validDates.length > 0 ? Math.max(0, daysBetweenIso(validDates[0], todayIso)) : 0;
  const hasEnoughData = daysSpan >= 14;

  const inWindow = (dateStr: string) => {
    if (!/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return false;
    const diff = daysBetweenIso(dateStr.slice(0, 10), todayIso);
    return diff >= 0 && diff <= windowStartCutoff;
  };

  const recentEvidence = profile.evidenceJournal.filter((ev) => inWindow(ev.date));
  const recentDrills = (profile.timedDrills ?? []).filter((dr) => inWindow(dr.date));
  const recentObs = profile.interviewObservations.filter((iv) => inWindow(iv.date));
  const recentDojo = (profile.dojoAttempts ?? []).filter((dj) => inWindow(dj.date));
  const recentAttempts = profile.testErrorLog.flatMap((er) =>
    (er.attempts ?? []).filter((a) => inWindow(a.date))
  );

  const drillMinutes = recentDrills.reduce((sum, dr) => sum + (dr.durationMinutes || 30), 0);
  const totalMinutes =
    recentEvidence.length * MINUTES_PER_EVIDENCE +
    drillMinutes +
    (recentObs.length + recentDojo.length) * MINUTES_PER_INTERVIEW +
    recentAttempts.length * MINUTES_PER_ERROR_REVIEW;

  const estimatedLoggedHoursPerWeek = Math.round((totalMinutes / 60 / 4) * 10) / 10;
  const plannedHoursPerWeek = profile.weeklyHoursAvailable || 0;

  const deferredSet = new Set<string>();
  for (const session of profile.weeklySessions ?? []) {
    for (const task of session.tasks) {
      if (task.deferredCount >= 2 && task.status !== 'done') {
        deferredSet.add(task.title);
      }
    }
  }
  const repeatedlyDeferred = Array.from(deferredSet);

  const totalLoggedActivities =
    recentEvidence.length +
    recentDrills.length +
    recentObs.length +
    recentDojo.length +
    recentAttempts.length;

  let summary = '';
  if (!hasEnoughData) {
    summary = 'Reality check unlocks after 14 days of dated activity so early numbers are never misleading.';
  } else if (profile.wellbeingCheck === 'Overloaded — reduce pace') {
    summary = `You planned ${plannedHoursPerWeek} hrs/week and logged roughly ${estimatedLoggedHoursPerWeek} hrs/week — your wellbeing guardrail takes priority, so keep the pace lighter.`;
  } else {
    summary = `You planned ${plannedHoursPerWeek} hrs/week; over the last 4 weeks you logged roughly ${estimatedLoggedHoursPerWeek} hrs/week across ${totalLoggedActivities} recorded session(s).`;
  }

  return {
    hasEnoughData,
    daysSpan,
    plannedHoursPerWeek,
    estimatedLoggedHoursPerWeek,
    totalLoggedActivities,
    breakdown: {
      evidenceEntries: recentEvidence.length,
      timedDrills: recentDrills.length,
      interviewSessions: recentObs.length + recentDojo.length,
      errorReviews: recentAttempts.length
    },
    repeatedlyDeferred,
    summary
  };
}
