import { StudentProfile } from '../types';
import {
  countVerifiedJournalEntries,
  getSkillPortfolioCoverage
} from '../data/futureSkills';

export interface PrintReportAppendix {
  heading: string;
  studentName: string;
  checklistSummary: string[];
  ucasSummary: string[];
  skillsSummary: string[];
  mappedEvidence: { question: 'Q1' | 'Q2' | 'Q3'; mappedCount: number; cues: string[] }[];
  recentErrors: string[];
  externalReviewsSummary: string[];
}

/**
 * Pure builder for the print-only progress appendix on the Overview report.
 * Kept free of JSX so UTF-8 / non-ASCII round-trip behaviour can be unit tested.
 */
export function buildPrintReportAppendix(profile: StudentProfile): PrintReportAppendix {
  const ps = profile.personalStatement;
  const totalChars = ps.q1.length + ps.q2.length + ps.q3.length;
  const evMap = profile.ucasEvidenceMap ?? { q1: [], q2: [], q3: [] };
  const wwDone = profile.writtenWorkChecklist?.length ?? 0;
  const refDone = profile.referenceChecklist?.length ?? 0;

  const mappedEvidence = (['q1', 'q2', 'q3'] as const).map((qKey) => {
    const linked = profile.evidenceJournal.filter((ev) => evMap[qKey].includes(ev.id));
    return {
      question: qKey.toUpperCase() as 'Q1' | 'Q2' | 'Q3',
      mappedCount: linked.length,
      cues: linked.map((ev) => `${ev.activity} — ${ev.findings}`)
    };
  });

  const recentErrors = profile.testErrorLog.slice(0, 5).map(
    (err) =>
      `${err.testName} · ${err.topic} (${err.errorType}, ${err.date}): ${err.note} — Fix: ${err.fixAction}`
  );

  const externalReviewsSummary = (profile.externalReviews ?? []).map(
    (r) =>
      `${r.reviewerName} (${r.reviewedAt}, draft hash ${r.lockedDraftHash}): ${r.comment}`
  );

  const masteryDueCount = profile.testErrorLog.filter((e) => e.status !== 'cleared').length;
  const skillCoverage = getSkillPortfolioCoverage(profile);
  const verifiedJournalCount = countVerifiedJournalEntries(profile);
  const skillsSummary = [
    `Future-skills evidence: ${skillCoverage
      .map((s) => `${s.label.split(' ')[0].replace(/[,&]+$/, '')} ${s.entryCount}`)
      .join(' · ')}`,
    `Journal entries with an AI/summary verification note: ${verifiedJournalCount}`
  ];

  return {
    heading: 'Detailed Progress Appendix (Printed Report)',
    studentName: profile.name,
    checklistSummary: [
      `Roadmap checklist items completed: ${profile.completedChecklistIds.length}`,
      `Written work & portfolio checklist: ${wwDone} / 5`,
      `Reference & predicted-grades checklist: ${refDone} / 5`,
      `Evidence Journal entries logged: ${profile.evidenceJournal.length}`,
      `Interview observations logged: ${profile.interviewObservations.length}`,
      `Active mastery-queue errors: ${masteryDueCount}`,
      `Locked external reviews: ${externalReviewsSummary.length}`
    ],
    ucasSummary: [
      `Total character count: ${totalChars} / 4,000`,
      `Q1: ${ps.q1.length} chars · Q2: ${ps.q2.length} chars · Q3: ${ps.q3.length} chars`,
      `AI-use declaration confirmed: ${ps.aiUseDeclarationConfirmed ? 'Yes' : 'Not yet'}`,
      `Last draft update: ${ps.lastUpdated || '—'}`
    ],
    skillsSummary,
    mappedEvidence,
    recentErrors,
    externalReviewsSummary
  };
}
