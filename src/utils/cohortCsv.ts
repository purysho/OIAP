import { StudentProfile } from '../types';
import { evaluateProfile } from './engine';

/**
 * Escapes a single CSV field and neutralises spreadsheet formula injection
 * (`=`, `+`, `-`, `@`, tab, CR) so exported student notes cannot run formulas
 * when opened in Excel or Numbers.
 */
export function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCohortCsv(profiles: StudentProfile[]): string {
  const headers = [
    'Student',
    'Sample',
    'Stage',
    'Location',
    'Entry Year',
    'Qualification',
    'Target Course',
    'Eligibility Status',
    'Journal Entries',
    'Timed Drills',
    'Test Errors',
    'Interview Observations',
    'UCAS Chars',
    'Assignments Done',
    'Assignments Total',
    'Wellbeing',
    'Educator Notes'
  ];

  const rows = profiles.map((p) => {
    const ev = evaluateProfile(p);
    const psTotal =
      p.personalStatement.q1.length +
      p.personalStatement.q2.length +
      p.personalStatement.q3.length;
    const assignments = p.educatorAssignments ?? [];
    const done = assignments.filter((a) => a.status === 'Done').length;
    const courseLabel = ev.course ? `${ev.course.university} ${ev.course.title}` : 'Not selected';

    return [
      p.name,
      p.isSyntheticSample ? 'Yes' : 'No',
      p.schoolStage,
      p.location,
      p.entryYear,
      p.qualificationSystem,
      courseLabel,
      ev.status,
      p.evidenceJournal.length,
      (p.timedDrills ?? []).length,
      p.testErrorLog.length,
      p.interviewObservations.length,
      psTotal,
      done,
      assignments.length,
      p.wellbeingCheck,
      p.educatorOverrideNotes
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prepend UTF-8 BOM so Excel renders Chinese characters cleanly.
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}
