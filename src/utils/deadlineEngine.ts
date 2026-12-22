import { CourseRule, StudentProfile } from '../types';
import { COURSE_RULES } from '../data/officialRules';

export interface PersonalisedDeadline {
  id: string;
  phase: string;
  isoDate: string; // Approximate or exact target date for sorting & ICS
  displayDate: string;
  detail: string;
  category: 'Mandatory' | 'Test registration' | 'Access / Bursary' | 'Interview & Decision' | 'Post-offer';
  confidence: 'Annual rule' | 'Baseline cycle — verify exact day';
  sourceUrl: string;
  isChinaSpecific?: boolean;
}

export function generateEntryYearDeadlines(profile: StudentProfile): {
  course: CourseRule | undefined;
  applicationYear: number;
  deadlines: PersonalisedDeadline[];
  isHistorical2027: boolean;
} {
  const course = COURSE_RULES.find((c) => c.id === profile.chosenCourseId);
  const entryNum = profile.entryYear === '2030+' ? 2030 : Number(profile.entryYear);
  const appYear = entryNum - 1; // Apply in Oct of year prior to entry
  const isHistorical2027 = entryNum === 2027;
  const isExactBaseline = appYear === 2026; // Verified 2026 dates for 2027 entry

  const conf: PersonalisedDeadline['confidence'] = isExactBaseline
    ? 'Annual rule'
    : 'Baseline cycle — verify exact day';

  const testLabel = course ? course.admissionsTest : 'Required admissions test';
  const upperTest = testLabel.toUpperCase();
  const needsLNAT = upperTest.includes('LNAT');
  const needsUCAT = upperTest.includes('UCAT');
  const needsUAT =
    upperTest.includes('ESAT') ||
    upperTest.includes('TMUA') ||
    upperTest.includes('TARA') ||
    Boolean(course?.testRegistrationRequired && !needsLNAT && !needsUCAT);
  const needsSTEP = upperTest.includes('STEP');
  const hasWrittenWork =
    Boolean(course?.writtenWork) &&
    !course?.writtenWork.toLowerCase().startsWith('none');

  const deadlines: PersonalisedDeadline[] = [
    {
      id: `dl-open-${appYear}`,
      phase: 'UCAS application opens',
      isoDate: `${appYear}-05-12`,
      displayDate: isExactBaseline ? `12 May ${appYear}` : `Mid-May ${appYear} (projected)`,
      detail: 'Start drafting your 3-question UCAS personal statement (4,000 chars total, min 350 per question). Verify official course & college rules.',
      category: 'Mandatory',
      confidence: conf,
      sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying/admissions-timeline'
    },
    {
      id: `dl-uat-acc-${appYear}`,
      phase: 'Test account & access arrangements open',
      isoDate: `${appYear}-06-01`,
      displayDate: isExactBaseline ? `1 June ${appYear}` : `Early June ${appYear} (projected)`,
      detail: profile.accessibilityNotes.trim()
        ? 'You noted accessibility / adjustment needs: submit access-arrangement requests as soon as the window opens.'
        : 'Create test account early if your course uses UAT-UK (ESAT, TMUA, TARA), LNAT, or UCAT. Bursary and access windows open first.',
      category: 'Access / Bursary',
      confidence: conf,
      sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/apply/how/science-engineering-admission-test'
    }
  ];

  if (needsUAT || profile.accessibilityNotes.trim()) {
    deadlines.push({
      id: `dl-access-${appYear}`,
      phase: 'UAT-UK access arrangements deadline',
      isoDate: `${appYear}-09-14`,
      displayDate: isExactBaseline ? `14 September ${appYear}` : `Mid-September ${appYear} (projected)`,
      detail: 'Final deadline to request extra time, rest breaks, or modified test formats for ESAT, TMUA, or TARA.',
      category: 'Access / Bursary',
      confidence: conf,
      sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/apply/how/science-engineering-admission-test'
    });
  }

  if (needsLNAT) {
    deadlines.push({
      id: `dl-lnat-${appYear}`,
      phase: 'LNAT registration deadline (Law)',
      isoDate: `${appYear}-09-15`,
      displayDate: isExactBaseline ? `15 September ${appYear}` : `Mid-September ${appYear} (projected)`,
      detail: 'Separate booking required via LNAT Consortium / Pearson VUE — roughly one month BEFORE the UCAS deadline.',
      category: 'Test registration',
      confidence: conf,
      sourceUrl: 'https://lnat.ac.uk/'
    });
  }

  if (needsUCAT) {
    deadlines.push({
      id: `dl-ucat-book-${appYear}`,
      phase: 'UCAT booking deadline (Medicine)',
      isoDate: `${appYear}-09-16`,
      displayDate: isExactBaseline ? `16 September ${appYear}` : `Mid-September ${appYear} (projected)`,
      detail: 'Book your UCAT seat separately before the mid-September cutoff.',
      category: 'Test registration',
      confidence: conf,
      sourceUrl: 'https://www.ucat.ac.uk/'
    });
    deadlines.push({
      id: `dl-ucat-sit-${appYear}`,
      phase: 'Final UCAT test day',
      isoDate: `${appYear}-09-24`,
      displayDate: isExactBaseline ? `24 September ${appYear}` : `Late September ${appYear} (projected)`,
      detail: 'UCAT must be sat before the late-September closing date.',
      category: 'Test registration',
      confidence: conf,
      sourceUrl: 'https://www.ucat.ac.uk/'
    });
  }

  if (needsUAT) {
    deadlines.push({
      id: `dl-uat-book-${appYear}`,
      phase: 'UAT-UK booking deadline (ESAT / TMUA / TARA)',
      isoDate: `${appYear}-09-28`,
      displayDate: isExactBaseline ? `28 September ${appYear}, 18:00 UK` : `Late September ${appYear} (projected)`,
      detail: `Separate registration required for ${testLabel}. Submitting UCAS does NOT register you for the test.`,
      category: 'Test registration',
      confidence: conf,
      sourceUrl: 'https://www.uat-uk.org/'
    });

    if (profile.isChinaPathway) {
      deadlines.push({
        id: `dl-uat-china-${appYear}`,
        phase: 'China / HK / Macau October test sitting',
        isoDate: `${appYear}-10-12`,
        displayDate: isExactBaseline ? `12–13 October ${appYear}` : `Mid-October ${appYear} (check China dates!)`,
        detail: 'Cambridge’s official ESAT page requires China, Hong Kong & Macau applicants to sit on the earlier subset of October dates. Re-verify immediately when booking opens in July.',
        category: 'Test registration',
        confidence: conf,
        isChinaSpecific: true,
        sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/apply/how/science-engineering-admission-test'
      });
    } else {
      deadlines.push({
        id: `dl-uat-sit-${appYear}`,
        phase: 'October UAT-UK sitting window',
        isoDate: `${appYear}-10-12`,
        displayDate: isExactBaseline ? `12–16 October ${appYear}` : `Mid-October ${appYear} (projected)`,
        detail: `Sit ${testLabel} at your booked Pearson VUE centre. October sitting is mandatory for Oxbridge.`,
        category: 'Test registration',
        confidence: conf,
        sourceUrl: 'https://www.uat-uk.org/'
      });
    }
  }

  deadlines.push({
    id: `dl-ucas-${appYear}`,
    phase: 'UCAS Oxbridge application deadline',
    isoDate: `${appYear}-10-15`,
    displayDate: `15 October ${appYear}, 18:00 UK`,
    detail: 'Strict annual deadline for Oxford, Cambridge, Medicine, and Veterinary Medicine. Remember: apply to Oxford OR Cambridge, not both.',
    category: 'Mandatory',
    confidence: 'Annual rule',
    sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying/guide-for-applicants/ucas-application'
  });

  if (hasWrittenWork) {
    deadlines.push({
      id: `dl-ww-${appYear}`,
      phase: 'Written work / portfolio submission',
      isoDate: `${appYear}-11-10`,
      displayDate: `Early November ${appYear} (verify college/faculty date)`,
      detail: `${course?.university} ${course?.title} notes: "${course?.writtenWork}". Check exact cover sheet, translation, and marking rules.`,
      category: 'Mandatory',
      confidence: 'Baseline cycle — verify exact day',
      sourceUrl: course?.officialUrl || 'https://www.ox.ac.uk/admissions/undergraduate'
    });
  }

  deadlines.push(
    {
      id: `dl-int-${appYear}`,
      phase: 'Academic interviews',
      isoDate: `${appYear}-12-07`,
      displayDate: `December ${appYear}`,
      detail: 'Shortlisted applicants attend online or in-person interviews (plus any college-set assessment at interview). Check local timezone if outside the UK.',
      category: 'Interview & Decision',
      confidence: 'Annual rule',
      sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying/admissions-timeline'
    },
    {
      id: `dl-dec-${entryNum}`,
      phase: 'Admissions decisions',
      isoDate: `${entryNum}-01-15`,
      displayDate: `January ${entryNum}`,
      detail: 'Colleges issue conditional offers, pool outcomes, or decisions. Keep strong alternative university options active.',
      category: 'Interview & Decision',
      confidence: 'Annual rule',
      sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/'
    }
  );

  if (needsSTEP) {
    deadlines.push({
      id: `dl-step-${entryNum}`,
      phase: 'STEP 2 & 3 exam sitting (Maths offer condition)',
      isoDate: `${entryNum}-06-15`,
      displayDate: `May–June ${entryNum}`,
      detail: 'Register through your school exams officer in spring. Normally forms part of a Cambridge Mathematics conditional offer.',
      category: 'Post-offer',
      confidence: 'Annual rule',
      sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/courses/mathematics-ba-mmath'
    });
  }

  if (profile.isChinaPathway || profile.englishProficiency.toLowerCase().includes('ielts')) {
    deadlines.push({
      id: `dl-eng-${entryNum}`,
      phase: 'English language evidence deadline',
      isoDate: `${entryNum}-07-31`,
      displayDate: `31 July ${entryNum}`,
      detail: 'Offer-holders must meet official English language conditions (e.g. Cambridge IELTS 7.5 overall, no band below 7.0) by 31 July.',
      category: 'Post-offer',
      confidence: 'Annual rule',
      sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/courses/admissions-requirements'
    });
  }

  deadlines.sort((a, b) => a.isoDate.localeCompare(b.isoDate));

  return { course, applicationYear: appYear, deadlines, isHistorical2027 };
}

function escapeICSText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Fold a single RFC 5545 content line so each physical line is at most 75 octets
 * (UTF-8), never splitting a multi-byte character or a surrogate pair.
 */
export function foldICSLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > limit) {
      chunks.push(current);
      current = char;
      currentBytes = charBytes;
      limit = 74; // continuation lines carry a leading single space (1 octet)
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current) chunks.push(current);

  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`)).join('\r\n');
}

export function buildICS(profileName: string, courseTitle: string, deadlines: PersonalisedDeadline[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OAIP//Oxbridge Admissions Intelligence Programme//EN',
    'CALSCALE:GREGORIAN'
  ];

  for (const dl of deadlines) {
    const dt = dl.isoDate.replace(/-/g, '');
    const safeSummary = escapeICSText(`${dl.phase} — ${courseTitle}`);
    const safeDesc = escapeICSText(`${dl.detail} (Source: ${dl.sourceUrl})`);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${dl.id}@oaip.local`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${safeSummary}`,
      `DESCRIPTION:${safeDesc} — Profile: ${escapeICSText(profileName)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldICSLine).join('\r\n');
}
