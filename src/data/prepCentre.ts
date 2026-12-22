/**
 * Prep Centre — unified data for all 9 preparation lanes (Phase 3 + Phase 6).
 *
 * Evidence honesty rule:
 *  - Never invent scholarships, fees, deadlines, venue claims or acceptance guarantees.
 *  - Unverified external programmes and venues carry `Verify current cycle page`
 *    and link strictly to official organiser/university pages.
 */

export type PrepLaneId =
  | 'tests'
  | 'quals'
  | 'reading'
  | 'future'
  | 'competitions'
  | 'research'
  | 'scholarships'
  | 'access'
  | 'mechanics';

export interface PrepLaneMeta {
  id: PrepLaneId;
  title: string;
  zhTitle: string;
  summary: string;
  explorationFriendly: boolean;
}

export const PREP_LANES: PrepLaneMeta[] = [
  {
    id: 'reading',
    title: 'Reading Ladders & Super-curricular',
    zhTitle: '延伸阅读梯队',
    summary: 'Ordered free starting points per subject family — one question at a time.',
    explorationFriendly: true
  },
  {
    id: 'future',
    title: 'Future Skills & Learning Habits',
    zhTitle: '未来技能与学习习惯',
    summary:
      'External labour-market context (WEF Future of Jobs Report 2027) — durable thinking habits, never admissions criteria.',
    explorationFriendly: true
  },
  {
    id: 'competitions',
    title: 'Competitions & Olympiads',
    zhTitle: '竞赛与奥林匹克',
    summary: 'Optional enrichment competitions; only worth entering when genuinely enjoyable.',
    explorationFriendly: true
  },
  {
    id: 'research',
    title: 'Research & Publishing',
    zhTitle: '研究与发表（诚实指南）',
    summary: 'Tiered guidance plus hard rules against pay-to-publish traps.',
    explorationFriendly: true
  },
  {
    id: 'access',
    title: 'Access & Outreach',
    zhTitle: '公益项目与夏校',
    summary: 'Free widening-participation, summer-school and mentoring routes.',
    explorationFriendly: true
  },
  {
    id: 'tests',
    title: 'Admissions Tests',
    zhTitle: '入学笔试中心',
    summary: 'Formats, sitting windows, syllabus checklists and mastery queue links.',
    explorationFriendly: false
  },
  {
    id: 'quals',
    title: 'School Quals & English',
    zhTitle: '校内课程与英语要求',
    summary: 'Subject-choice checkpoints, predicted grades and English-language evidence.',
    explorationFriendly: false
  },
  {
    id: 'scholarships',
    title: 'Scholarships & Funding',
    zhTitle: '奖学金与资助',
    summary: 'Official university and college funding directories — always verify live.',
    explorationFriendly: false
  },
  {
    id: 'mechanics',
    title: 'Application Mechanics',
    zhTitle: '申请流程细节',
    summary: 'College choice, references, access arrangements and extenuating circumstances.',
    explorationFriendly: false
  }
];

export interface PrepEntry {
  id: string;
  lane: Exclude<PrepLaneId, 'tests' | 'mechanics'>;
  title: string;
  organiser: string;
  subjectArea: string;
  eligibility: string;
  typicalWindow: string;
  costNote: string;
  description: string;
  officialUrl: string;
  verificationStatus: 'Verify current cycle page' | 'Official directory link';
  explorationOk: boolean;
  chinaNote?: string;
}

export const PREP_ENTRIES: PrepEntry[] = [
  // Reading ladders
  {
    id: 'rd-maths-1',
    lane: 'reading',
    title: 'NRICH & STEP Support Programme',
    organiser: 'University of Cambridge',
    subjectArea: 'Mathematics',
    eligibility: 'Secondary & sixth-form students worldwide',
    typicalWindow: 'Year-round',
    costNote: 'Free',
    description: 'Graduated problem-solving tasks that build proof habits from curiosity to degree readiness.',
    officialUrl: 'https://nrich.maths.org/',
    verificationStatus: 'Official directory link',
    explorationOk: true
  },
  {
    id: 'rd-phys-1',
    lane: 'reading',
    title: 'Isaac Physics',
    organiser: 'University of Cambridge',
    subjectArea: 'Physics & Engineering',
    eligibility: 'Years 9–13 and international equivalents',
    typicalWindow: 'Year-round',
    costNote: 'Free',
    description: 'Self-marking physics and maths problems designed to stretch reasoning rather than memorisation.',
    officialUrl: 'https://isaacphysics.org/',
    verificationStatus: 'Official directory link',
    explorationOk: true
  },
  {
    id: 'rd-econ-1',
    lane: 'reading',
    title: 'CORE Econ — The Economy',
    organiser: 'CORE Economics Education',
    subjectArea: 'Economics & PPE',
    eligibility: 'Open to all learners',
    typicalWindow: 'Year-round',
    costNote: 'Free',
    description: 'Modern university-level introductory economics textbook with real data and policy debates.',
    officialUrl: 'https://www.core-econ.org/',
    verificationStatus: 'Official directory link',
    explorationOk: true
  },
  {
    id: 'rd-hum-1',
    lane: 'reading',
    title: 'Oxford Sparks & University Podcasts',
    organiser: 'University of Oxford',
    subjectArea: 'All subjects',
    eligibility: 'Open to all learners',
    typicalWindow: 'Year-round',
    costNote: 'Free',
    description: 'Short lectures and research explainers across sciences, social sciences and humanities.',
    officialUrl: 'https://podcasts.ox.ac.uk/',
    verificationStatus: 'Official directory link',
    explorationOk: true
  },
  {
    id: 'rd-law-1',
    lane: 'reading',
    title: 'UK Supreme Court Case Summaries',
    organiser: 'The Supreme Court of the United Kingdom',
    subjectArea: 'Law & Politics',
    eligibility: 'Open to all learners',
    typicalWindow: 'Year-round',
    costNote: 'Free',
    description: 'Concise official press summaries of real constitutional and private-law judgments.',
    officialUrl: 'https://www.supremecourt.uk/decided-cases/',
    verificationStatus: 'Official directory link',
    explorationOk: false
  },

  // Competitions & olympiads (optional)
  {
    id: 'cmp-ukmt',
    lane: 'competitions',
    title: 'UKMT Mathematical Challenges & Olympiads',
    organiser: 'UK Mathematics Trust',
    subjectArea: 'Mathematics',
    eligibility: 'Check school participation and international centre rules',
    typicalWindow: 'Check current cycle calendar',
    costNote: 'Low school entry fee (varies by country)',
    description: 'Optional problem-solving challenges useful for building untimed reasoning; never required for admission.',
    officialUrl: 'https://ukmt.org.uk/',
    verificationStatus: 'Verify current cycle page',
    explorationOk: true
  },
  {
    id: 'cmp-bpho',
    lane: 'competitions',
    title: 'British Physics Olympiad (BPhO)',
    organiser: 'University of Oxford / BPhO',
    subjectArea: 'Physics & Engineering',
    eligibility: 'School-entered; check international entry rules',
    typicalWindow: 'Check current cycle calendar',
    costNote: 'Varies by tier — confirm officially',
    description: 'Challenging multi-step physics problems. Enter only if you genuinely enjoy wrestling with them.',
    officialUrl: 'https://www.bpho.org.uk/',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false
  },
  {
    id: 'cmp-essay-ox',
    lane: 'competitions',
    title: 'Oxford & Cambridge College Essay Prizes',
    organiser: 'Individual Oxford & Cambridge colleges',
    subjectArea: 'Humanities, Social Sciences & STEM',
    eligibility: 'Varies by college (often Year 12 / international equivalent)',
    typicalWindow: 'Check individual college pages each spring',
    costNote: 'Free',
    description: 'Independent research essays set by individual colleges. Great raw material for your Evidence Journal.',
    officialUrl: 'https://www.ox.ac.uk/admissions/undergraduate',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false
  },

  // Research & publishing (honest directory — no pay-to-publish endorsements)
  {
    id: 'res-tier-1',
    lane: 'research',
    title: 'School / Internal Independent Write-up (Recommended starting tier)',
    organiser: 'Your own school or Evidence Journal',
    subjectArea: 'All subjects',
    eligibility: 'All ages',
    typicalWindow: 'Any time',
    costNote: 'Free',
    description: 'The safest, most respected way to start: pose a real question, test an idea, note what you doubted, and discuss it with a teacher.',
    officialUrl: 'https://www.ox.ac.uk/admissions/undergraduate/courses/admission-requirements/uk-qualifications',
    verificationStatus: 'Official directory link',
    explorationOk: true
  },
  {
    id: 'res-tier-2',
    lane: 'research',
    title: 'Peer-reviewed Student Research Journals (check editorial policy first)',
    organiser: 'Independent academic / non-profit journals',
    subjectArea: 'STEM & Humanities',
    eligibility: 'Check each journal’s age & authorship rules',
    typicalWindow: 'Rolling or seasonal',
    costNote: 'Confirm zero/low fee — reject "guaranteed publication" offers',
    description: 'Before submitting anywhere, verify real editorial review, named academic editors, and zero pay-for-authorship pricing.',
    officialUrl: 'https://www.cam.ac.uk/admissions/undergraduate',
    verificationStatus: 'Verify current cycle page',
    explorationOk: true
  },

  // Scholarships & funding (official directories only — zero fabricated schemes/amounts)
  {
    id: 'sch-ox-dir',
    lane: 'scholarships',
    title: 'Oxford Undergraduate Fees, Funding & Scholarships Directory',
    organiser: 'University of Oxford',
    subjectArea: 'All subjects',
    eligibility: 'Filter by fee status, nationality and college on the official page',
    typicalWindow: 'Check current cycle deadlines (often earlier than you expect)',
    costNote: 'Official directory',
    description: 'Authoritative source for central Oxford funding, college awards and eligibility rules.',
    officialUrl: 'https://www.ox.ac.uk/admissions/undergraduate/fees-and-funding/oxford-support',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false,
    chinaNote: 'Check country-specific eligibility and separate scholarship application deadlines directly on the official page.'
  },
  {
    id: 'sch-cam-dir',
    lane: 'scholarships',
    title: 'Cambridge Undergraduate Fees & Financial Support Directory',
    organiser: 'University of Cambridge',
    subjectArea: 'All subjects',
    eligibility: 'Filter by fee status (Home vs Overseas) and college',
    typicalWindow: 'Check current cycle deadlines',
    costNote: 'Official directory',
    description: 'Authoritative source for Cambridge Trust, college bursaries and overseas funding guidance.',
    officialUrl: 'https://www.undergraduate.study.cam.ac.uk/fees-and-finance/financial-support',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false,
    chinaNote: 'Overseas undergraduate funding is competitive and limited — never plan an application around unverified funding.'
  },

  // School qualifications & English checkpoints
  {
    id: 'ql-eng-ox',
    lane: 'quals',
    title: 'Oxford English Language Requirements',
    organiser: 'University of Oxford',
    subjectArea: 'All subjects',
    eligibility: 'Applicants whose first language is not English (exemptions apply)',
    typicalWindow: 'Verify exact test & score before offer deadline',
    costNote: 'Test fee if required',
    description: 'Check whether your schooling qualifies for a waiver; many applicants from English-medium schools do not need a separate test.',
    officialUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/for-international-students/ELR',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false
  },
  {
    id: 'ql-eng-cam',
    lane: 'quals',
    title: 'Cambridge English Language Requirements',
    organiser: 'University of Cambridge',
    subjectArea: 'All subjects',
    eligibility: 'Applicants whose first language is not English (exemptions apply)',
    typicalWindow: 'Verify exact test & score before offer deadline',
    costNote: 'Test fee if required',
    description: 'Check accepted English qualifications and exact band requirements directly on Cambridge’s official page.',
    officialUrl: 'https://www.undergraduate.study.cam.ac.uk/international-students/english-language-requirements',
    verificationStatus: 'Verify current cycle page',
    explorationOk: false
  },

  // Access & outreach
  {
    id: 'acc-ox-out',
    lane: 'access',
    title: 'Oxford Outreach & Widening Participation Programmes',
    organiser: 'University of Oxford',
    subjectArea: 'All subjects',
    eligibility: 'Depends on school type, region and age band — check officially',
    typicalWindow: 'Check each programme’s opening window',
    costNote: 'Free',
    description: 'Official summer schools, mentoring and subject taster programmes — often far more valuable than paid commercial courses.',
    officialUrl: 'https://www.ox.ac.uk/admissions/undergraduate/increasing-access',
    verificationStatus: 'Verify current cycle page',
    explorationOk: true
  },
  {
    id: 'acc-cam-out',
    lane: 'access',
    title: 'Cambridge Widening Participation & Outreach Events',
    organiser: 'University of Cambridge',
    subjectArea: 'All subjects',
    eligibility: 'Depends on school type, region and age band — check officially',
    typicalWindow: 'Check each programme’s opening window',
    costNote: 'Free',
    description: 'Official free webinars, residential schools and subject masterclasses run by colleges and faculties.',
    officialUrl: 'https://www.undergraduate.study.cam.ac.uk/events',
    verificationStatus: 'Verify current cycle page',
    explorationOk: true
  }
];

export const RESEARCH_HARD_RULES: string[] = [
  'Publishing a paper is NOT a requirement for Oxford or Cambridge undergraduate admission.',
  'Never pay for authorship, "guaranteed publication", or rushed co-authored papers — tutors spot these easily.',
  'Pay-to-publish teen journals with minimal editorial review are a red flag and can undermine credibility.',
  'A genuine, small school write-up you can defend out loud beats a glossy published paper you barely understand.'
];

export const RESEARCH_WRITEUP_TEMPLATE = {
  fields: [
    { key: 'question', label: 'Question I wanted to answer' },
    { key: 'method', label: 'What I actually did or read' },
    { key: 'findings', label: 'What I found (including surprises)' },
    { key: 'doubts', label: 'Limitations and what I doubted' },
    { key: 'next', label: 'Next question I would investigate' }
  ]
};

export interface MechanicsChecklistItem {
  id: string;
  section: 'College choice' | 'Reference' | 'Access arrangements' | 'Extenuating circumstances' | 'Post-test timeline';
  text: string;
}

export const MECHANICS_CHECKLIST: MechanicsChecklistItem[] = [
  { id: 'mc-col-1', section: 'College choice', text: 'Decide between an open application and naming a specific college (remember pooling/reallocation exists).' },
  { id: 'mc-col-2', section: 'College choice', text: 'Confirm your chosen college actually offers your exact course and check any college-specific written work.' },
  { id: 'mc-ref-1', section: 'Reference', text: 'Ask your academic referee early and share your Evidence Journal (not a script) so they can write authentically.' },
  { id: 'mc-ref-2', section: 'Reference', text: 'Confirm predicted grades match the official entry requirements for your qualification system.' },
  { id: 'mc-acc-1', section: 'Access arrangements', text: 'Check deadlines for extra time or disability accommodations with both UCAS/universities and the test provider.' },
  { id: 'mc-ext-1', section: 'Extenuating circumstances', text: 'Record any serious disruption factually with your school so the right form is submitted on time if needed.' },
  { id: 'mc-post-1', section: 'Post-test timeline', text: 'Check college emails regularly after 15 October for written-work upload instructions or interview invitations.' },
  { id: 'mc-post-2', section: 'Post-test timeline', text: 'Keep all 4 alternative university choices active while preparing for Oxbridge.' }
];
