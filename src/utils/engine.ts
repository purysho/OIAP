import { COURSE_RULES } from '../data/officialRules';
import { GLOBAL_QUALIFICATIONS } from '../data/qualifications';
import { CourseRule, StudentProfile } from '../types';

export interface EligibilityCheckResult {
  status: 'Confirmed baseline' | 'At risk — action needed' | 'Unverified / check college';
  summary: string;
  missingRequired: string[];
  missingRecommended: string[];
  qualificationFlag: string | null;
  testFlag: string;
  decisionTrace: {
    step: string;
    label: string;
    detail: string;
    priority: 'Mandatory' | 'Urgent verification' | 'High-value' | 'Optional';
  }[];
  readinessBands: {
    dimension: string;
    status: 'On track' | 'Developing' | 'Needs evidence' | 'Action needed';
    detail: string;
  }[];
  course: CourseRule | undefined;
}

function normaliseSubject(s: string): string {
  const lower = s.toLowerCase().trim();
  if (lower.includes('further math')) return 'further mathematics';
  if (lower === 'maths' || lower.includes('math')) return 'mathematics';
  if (lower.includes('english lit')) return 'english literature';
  return lower;
}

export function evaluateProfile(profile: StudentProfile): EligibilityCheckResult {
  const course = COURSE_RULES.find((c) => c.id === profile.chosenCourseId);
  if (!course) {
    return {
      status: 'Unverified / check college',
      summary: 'Select a target course in Profile & Goals or Courses & Eligibility to run official rules checks.',
      missingRequired: [],
      missingRecommended: [],
      qualificationFlag: null,
      testFlag: 'Unknown until course is selected.',
      decisionTrace: [],
      readinessBands: [],
      course: undefined
    };
  }

  const taken = profile.subjects.map((s) => normaliseSubject(s.subject));
  const missingRequired = course.requiredSubjects.filter(
    (req) => !taken.some((t) => t.includes(normaliseSubject(req)) || normaliseSubject(req).includes(t))
  );
  const missingRecommended = course.recommendedSubjects.filter(
    (rec) => !taken.some((t) => t.includes(normaliseSubject(rec)) || normaliseSubject(rec).includes(t))
  );

  let qualificationFlag: string | null = null;
  const qualRule = GLOBAL_QUALIFICATIONS.find((q) => q.system === profile.qualificationSystem);
  if (profile.qualificationSystem === 'China Gaokao (National Curriculum)') {
    if (course.university === 'Oxford') {
      qualificationFlag =
        'Oxford does not accept the Gaokao alone as an entrance qualification. Transitioning to A Levels, IB, or an alternative university pathway is required.';
    } else {
      qualificationFlag =
        'Cambridge accepts Gaokao only at selected colleges (top 1–3% or 90%+ in 3 core subjects) and commonly recommends ASTs or additional international qualifications (A Levels, IB, or 5+ APs at 5). Verify exact college rules.';
    }
  } else if (qualRule) {
    const uniStatus = course.university === 'Oxford' ? qualRule.oxfordStatus : qualRule.cambridgeStatus;
    if (
      uniStatus !== 'Generally accepted' ||
      qualRule.verificationStatus !== 'Verified (2026–27 baseline)'
    ) {
      qualificationFlag = `${qualRule.guidance} ${qualRule.additionalCheck} (${qualRule.verificationStatus}).`;
    }
  } else if (profile.qualificationSystem === 'Other International Qualification') {
    qualificationFlag = 'Verify country-specific qualification equivalence directly on the official Oxford/Cambridge admissions pages.';
  }

  const testFlag = course.testRegistrationRequired
    ? `${course.admissionsTest} — separate advance registration required (typically September before the 15 Oct UCAS deadline).`
    : course.admissionsTest;

  let status: EligibilityCheckResult['status'] = 'Confirmed baseline';
  let summary = `Your listed subjects match the verified baseline requirements for ${course.university} ${course.title}. Always re-verify exact ${profile.entryYear}-entry rules once published.`;

  if (qualificationFlag && profile.qualificationSystem === 'China Gaokao (National Curriculum)' && course.university === 'Oxford') {
    status = 'At risk — action needed';
    summary = `Qualification eligibility risk: Gaokao alone is not accepted for ${course.university} ${course.title}. Review alternative qualifications or universities urgently.`;
  } else if (missingRequired.length > 0) {
    status = 'At risk — action needed';
    summary = `Missing required subject(s) for ${course.university} ${course.title}: ${missingRequired.join(', ')}. Check remediation, school availability, or related degrees.`;
  } else if (course.verificationStatus !== 'Verified (2026–27 baseline)' || qualificationFlag) {
    status = 'Unverified / check college';
    summary = `No missing mandatory subjects found, but check college/cycle-specific rules noted below before finalising.`;
  }

  const decisionTrace: EligibilityCheckResult['decisionTrace'] = [
    {
      step: '1',
      label: 'Entry cycle & university rule',
      detail: `Target: ${course.university} ${course.title} (${profile.entryYear} entry). Remember: you can apply to EITHER Oxford OR Cambridge in one undergraduate cycle, not both.`,
      priority: 'Mandatory'
    },
    {
      step: '2',
      label: qualificationFlag ? 'Qualification eligibility alert' : 'Qualification baseline check',
      detail: qualificationFlag ?? `${profile.qualificationSystem} is widely recognised. Check exact typical grades (${course.typicalALevel} / IB ${course.typicalIB}).`,
      priority: qualificationFlag ? 'Urgent verification' : 'High-value'
    },
    {
      step: '3',
      label: missingRequired.length > 0 ? 'Missing required subject(s)' : 'Required subjects met',
      detail:
        missingRequired.length > 0
          ? `Required: ${missingRequired.join(', ')}. Flag school availability or explore courses without this requirement.`
          : course.requiredSubjects.length > 0
            ? `All mandatory subjects present (${course.requiredSubjects.join(', ')}).${missingRecommended.length > 0 ? ` Recommended but not yet listed: ${missingRecommended.join(', ')} (contextualised if unavailable at school).` : ''}`
            : `No mandatory A-Level subjects specified. Focus on strong essay/analytical preparation.`,
      priority: missingRequired.length > 0 ? 'Urgent verification' : 'High-value'
    },
    {
      step: '4',
      label: 'Admissions test & registration',
      detail: testFlag,
      priority: course.testRegistrationRequired ? 'Mandatory' : 'Optional'
    },
    {
      step: '5',
      label: 'Timeline & workload pacing',
      detail:
        profile.timelineWindow === '3 months (Urgent)'
          ? 'Urgent triage mode: prioritise deadlines, official specimen tests, and student-authored UCAS 3-question drafts.'
          : `${profile.timelineWindow} window with ~${profile.weeklyHoursAvailable} hrs/week available. Build untimed depth before speed.`,
      priority: profile.timelineWindow === '3 months (Urgent)' ? 'Urgent verification' : 'High-value'
    },
    {
      step: '6',
      label: 'Access, budget & equity',
      detail:
        profile.budgetLevel === 'Free / Zero-cost only' || profile.budgetLevel === 'Low budget'
          ? 'Prioritising free official outreach, open courseware, libraries, and student-led projects — no paid programmes required.'
          : 'Core official free resources remain the recommended baseline; paid enrichment is strictly optional.',
      priority: 'High-value'
    }
  ];

  const psLen = profile.personalStatement.q1.length + profile.personalStatement.q2.length + profile.personalStatement.q3.length;
  const psReady =
    profile.personalStatement.q1.length >= 350 &&
    profile.personalStatement.q2.length >= 350 &&
    profile.personalStatement.q3.length >= 350 &&
    psLen <= 4000;

  const readinessBands: EligibilityCheckResult['readinessBands'] = [
    {
      dimension: 'Official Eligibility',
      status: status === 'Confirmed baseline' ? 'On track' : status === 'At risk — action needed' ? 'Action needed' : 'Developing',
      detail: missingRequired.length > 0 ? `Missing ${missingRequired.join(', ')}` : qualificationFlag ? 'Check qualification rules' : 'Baseline subjects aligned'
    },
    {
      dimension: 'Evidence of Curiosity',
      status: profile.evidenceJournal.length >= 3 ? 'On track' : profile.evidenceJournal.length >= 1 ? 'Developing' : 'Needs evidence',
      detail: `${profile.evidenceJournal.length} reflection(s) logged in Evidence Journal`
    },
    {
      dimension: 'Admissions Test Prep',
      status: !course.testRegistrationRequired
        ? 'On track'
        : profile.testErrorLog.length >= 3
          ? 'On track'
          : profile.testErrorLog.length >= 1
            ? 'Developing'
            : 'Needs evidence',
      detail: course.testRegistrationRequired
        ? `${profile.testErrorLog.length} error-log reflection(s) recorded`
        : 'No pre-registration test listed'
    },
    {
      dimension: 'UCAS 3-Question Draft',
      status: psReady ? 'On track' : psLen > 0 ? 'Developing' : 'Needs evidence',
      detail: `${psLen} / 4,000 characters drafted (min 350 per answer)`
    },
    {
      dimension: 'Academic Discussion',
      status: profile.interviewObservations.length >= 2 ? 'On track' : profile.interviewObservations.length === 1 ? 'Developing' : 'Needs evidence',
      detail: `${profile.interviewObservations.length} formative observation(s) logged (0–4 internal scale)`
    },
    {
      dimension: 'Wellbeing & Capacity',
      status:
        profile.wellbeingCheck === 'Balanced'
          ? 'On track'
          : profile.wellbeingCheck === 'Slightly stretched'
            ? 'Developing'
            : profile.wellbeingCheck === 'Overloaded — reduce pace'
              ? 'Action needed'
              : 'Needs evidence',
      detail: `${profile.wellbeingCheck} · ${profile.weeklyHoursAvailable} hrs/wk`
    }
  ];

  return {
    status,
    summary,
    missingRequired,
    missingRecommended,
    qualificationFlag,
    testFlag,
    decisionTrace,
    readinessBands,
    course
  };
}
