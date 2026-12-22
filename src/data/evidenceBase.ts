import { ClaimRecord, DisagreementRecord, ExpertLead } from '../types';

export const EXPERT_REGISTRY: ExpertLead[] = [
  {
    id: 'exp-01',
    name: 'Dr Matt Williams',
    theme: 'Oxford access, academic potential, interviews, course selection, supercurricular development',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. External role/corpus search unavailable in this sandbox turn; verify official profile & public talks before attributing claims.',
    suggestedSearchFocus: 'site:jesus.ox.ac.uk OR Oxford access outreach videos'
  },
  {
    id: 'exp-02',
    name: 'Mike Nicholson',
    theme: 'Institutional admissions strategy, selection, school outreach',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify current/former admissions directorship dates and public lectures.',
    suggestedSearchFocus: 'Cambridge/Oxford institutional admissions webinars'
  },
  {
    id: 'exp-03',
    name: 'Theo Boyce',
    theme: 'Coaching practice, application preparation, interview pedagogy',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify public corpus and note any commercial coaching incentives.',
    suggestedSearchFocus: 'Public workshops, articles, interview pedagogy'
  },
  {
    id: 'exp-04',
    name: 'Lucy Baehren',
    theme: 'Admissions officer perspective, international applicants',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify role dates and international guidance talks.',
    suggestedSearchFocus: 'Public admissions officer Q&As & international webinars'
  },
  {
    id: 'exp-05',
    name: 'Dr Kylie Murray',
    theme: 'Academic mentoring, humanities, independent intellectual development',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify college fellowship & humanities reading talks.',
    suggestedSearchFocus: 'Oxford humanities outreach & public lectures'
  },
  {
    id: 'exp-06',
    name: 'Thomas Moon',
    theme: 'Admissions statistics, course choice, international strategy',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Record commercial incentives alongside statistical claims.',
    suggestedSearchFocus: 'Published statistical analyses & methodological caveats'
  },
  {
    id: 'exp-07',
    name: 'Barry Webb',
    theme: 'Academic selection, humanities, admissions tutor perspective',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify institutional profile and publication dates.',
    suggestedSearchFocus: 'Admissions tutor interviews & humanities talks'
  },
  {
    id: 'exp-08',
    name: 'Alison Bissell',
    theme: 'STEM, interview demonstrations, academic preparation',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify public STEM interview demonstrations.',
    suggestedSearchFocus: 'Official mock interview recordings & STEM outreach'
  },
  {
    id: 'exp-09',
    name: 'Timothy Lingel',
    theme: 'Independent admissions coaching and application strategy',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify role & distinguish commercial judgement from official rules.',
    suggestedSearchFocus: 'Public guides & conflict-of-interest log'
  },
  {
    id: 'exp-10',
    name: 'Sarah Alakija',
    theme: 'UCAS, domestic and international applicant planning',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify current UCAS 3-question guidance alignment.',
    suggestedSearchFocus: 'UCAS advising talks & school outreach'
  },
  {
    id: 'exp-11',
    name: 'Matt Elliott',
    theme: 'Admissions data and examination preparation',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify data sources and denominators.',
    suggestedSearchFocus: 'Admissions data breakdowns & exam prep articles'
  },
  {
    id: 'exp-12',
    name: 'Loren Griffith',
    theme: 'International admissions and social-science preparation',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify credentials and subject scope.',
    suggestedSearchFocus: 'Social-science mentoring & international webinars'
  },
  {
    id: 'exp-13',
    name: 'Dr Tristen Naylor',
    theme: 'Academic mentoring, politics and related subjects',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify university profile and politics talks.',
    suggestedSearchFocus: 'Cambridge/Oxford politics outreach & lectures'
  },
  {
    id: 'exp-14',
    name: 'Matthew Carmody',
    theme: 'Published admissions guides and cycle-specific advice',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Check edition dates against 2026/27 test & UCAS reforms.',
    suggestedSearchFocus: 'Published guide editions & superseded claims audit'
  },
  {
    id: 'exp-15',
    name: 'Sandy Mill',
    theme: 'Cambridge outreach and school liaison',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify Cambridge college outreach materials.',
    suggestedSearchFocus: 'Cambridge school liaison & outreach webinars'
  },
  {
    id: 'exp-16',
    name: 'Jeni May',
    theme: 'Oxbridge guidance and school outreach (including China if verified)',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify China outreach provenance.',
    suggestedSearchFocus: 'School outreach & China admissions guidance'
  },
  {
    id: 'exp-17',
    name: 'Susan Fang',
    theme: 'International education advising, China context',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Seed lead from blueprint. Verify affiliation, public articles, and commercial disclosures.',
    suggestedSearchFocus: 'China international school advising talks'
  },
  {
    id: 'exp-18',
    name: 'Ilya (Ilya’s Cambridge Advice)',
    theme: 'Applicant-facing educational videos (Level E / lived experience)',
    verificationStatus: 'Pending live verification',
    evidenceNote: 'Treat applicant creator channels as lived experience (Level E), not universal procedural rules.',
    suggestedSearchFocus: 'Video provenance, entry cycle date & disclaimer check'
  }
];

export const CLAIM_LEDGER: ClaimRecord[] = [
  {
    id: 'CLM-001',
    topic: 'UCAS Personal Statement',
    paraphrase: 'From 2026 entry onwards (including 2027/28), the UCAS personal statement uses three structured questions sharing a 4,000-character limit (including spaces), with a minimum of 350 characters per answer.',
    claimType: 'Procedural fact',
    institution: 'UCAS (Oxford & Cambridge)',
    entryYear: '2026+',
    evidenceLevel: 'A',
    sourceLabel: 'UCAS Official Personal Statement Guidance',
    sourceUrl: 'https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement/how-to-write-your-personal-statement',
    proposedAction: 'Retire single-essay templates. Allocate characters by strength of academic evidence across the three questions, not equal thirds.',
    equityNote: 'Structured questions help applicants without private advisers understand what universities look for.',
    verificationStatus: 'Verified'
  },
  {
    id: 'CLM-002',
    topic: 'Admissions Tests',
    paraphrase: 'Oxford transitioned selected courses to UAT-UK computer-based tests (ESAT, TARA, TMUA) delivered at Pearson VUE centres from 2026 for 2027 entry, alongside UCAT (Medicine) and LNAT (Law).',
    claimType: 'Procedural fact',
    institution: 'Oxford & Cambridge',
    entryYear: '2027/28',
    evidenceLevel: 'A',
    sourceLabel: 'Oxford UCAS Application Guide',
    sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying/guide-for-applicants/ucas-application',
    proposedAction: 'Register separately for required admissions tests before September deadlines. Submitting UCAS does not register a student for a test.',
    equityNote: 'Check bursary deadlines (e.g. September) and access-arrangement deadlines (June–September) early.',
    verificationStatus: 'Verified'
  },
  {
    id: 'CLM-003',
    topic: 'International / China Testing',
    paraphrase: 'Cambridge’s official ESAT page specifies an earlier subset of sitting dates for applicants from China, Hong Kong, and Macau (12 or 13 October in the 2026 cycle).',
    claimType: 'Procedural fact',
    institution: 'Cambridge',
    entryYear: '2027 (verify 2028)',
    evidenceLevel: 'A',
    sourceLabel: 'Cambridge ESAT Guidance',
    sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/apply/how/science-engineering-admission-test',
    proposedAction: 'Always confirm country-specific Pearson VUE sitting dates immediately upon registration opening in July.',
    equityNote: 'Prevents avoidable travel conflicts and missed registrations for East Asia-based applicants.',
    verificationStatus: 'Verified'
  },
  {
    id: 'CLM-004',
    topic: 'China Qualifications (Gaokao)',
    paraphrase: 'Oxford does not accept the Gaokao alone as an entrance qualification; Cambridge accepts Gaokao at select colleges with top 1–3% or 90%+ scores alongside recommended ASTs or additional international qualifications (A Levels, IB, 5+ APs at 5).',
    claimType: 'Procedural fact',
    institution: 'Oxford vs Cambridge',
    entryYear: '2027/28',
    evidenceLevel: 'A',
    sourceLabel: 'Cambridge International Entry Requirements',
    sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/international-students/international-entry-requirements',
    proposedAction: 'Flag Gaokao-only applicants immediately and map alternative qualification pathways (A Level/IB/AP) or college-specific checks.',
    equityNote: 'Protects students and families from investing in an ineligible application pathway.',
    verificationStatus: 'Conditional'
  },
  {
    id: 'CLM-005',
    topic: 'Holistic Assessment',
    paraphrase: 'Oxford evaluates academic achievements, admissions tests, written work, interviews, references, and personal statements together; no single readiness metric predicts an individual offer probability.',
    claimType: 'Procedural fact',
    institution: 'Oxford',
    entryYear: '2027/28',
    evidenceLevel: 'A',
    sourceLabel: 'Oxford Applying Overview',
    sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying',
    proposedAction: 'Display internal diagnostic indicators as developmental preparedness, never as an offer percentage.',
    equityNote: 'Reduces anxiety and misleading commercial claims about guaranteed admission.',
    verificationStatus: 'Verified'
  },
  {
    id: 'CLM-006',
    topic: 'English Language Requirements',
    paraphrase: 'Cambridge requires IELTS 7.5 overall (no band below 7.0) or C2 Proficiency 200 (min 185) / C1 Advanced 193 (min 185) for admission, and recommends equivalent to IELTS 6.5 (min 6.0) at interview stage.',
    claimType: 'Procedural fact',
    institution: 'Cambridge',
    entryYear: '2027/28',
    evidenceLevel: 'A',
    sourceLabel: 'Cambridge Entry Requirements',
    sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/apply/before/entry-requirements',
    proposedAction: 'Integrate academic English comprehension and discussion practice alongside subject study—focus on clarity, not accent imitation.',
    equityNote: 'Distinguishes clear academic communication from cultural or accent conformity.',
    verificationStatus: 'Verified'
  },
  {
    id: 'CLM-007',
    topic: 'Evidence & Metacognition',
    paraphrase: 'Retrieval practice, spaced repetition, self-explanation, and deliberate error classification support stronger long-term mastery than passive re-reading or high-volume timed mocks too early.',
    claimType: 'Evidence-informed strategy',
    institution: 'General / Both',
    entryYear: 'All cycles',
    evidenceLevel: 'C',
    sourceLabel: 'Cognitive learning science synthesis (OAIP design baseline)',
    sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate',
    proposedAction: 'Build untimed reasoning and error classification first before introducing strict timed exam simulations.',
    equityNote: 'Free, evidence-led methods accessible to every student without paid prep courses.',
    verificationStatus: 'Conditional'
  },
  {
    id: 'CLM-008',
    topic: 'Supercurriculars vs Paid Enrichment',
    paraphrase: 'Expensive summer schools, prestigious certificates, and unpaid internships are not prerequisites for admission. Depth of independent reflection on accessible academic material carries stronger evidence value.',
    claimType: 'Design principle',
    institution: 'Both',
    entryYear: 'All cycles',
    evidenceLevel: 'B',
    sourceLabel: 'OAIP Equity & Official Outreach Principles',
    sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/',
    proposedAction: 'Prioritise free university outreach, public lectures, libraries, and student-led inquiry projects logged in the Evidence Journal.',
    equityNote: 'Prevents resource-based disadvantage and certificate-collecting pressure.',
    verificationStatus: 'Verified'
  }
];

export const DISAGREEMENT_REGISTER: DisagreementRecord[] = [
  {
    id: 'DIS-01',
    issue: 'College choice and "gaming" admissions odds',
    competingViews: 'Some applicant forums advise picking "less popular" colleges to raise offer probability; official admissions guidance notes pooling/reallocation mechanisms balance applicant strength across colleges.',
    officialConstraints: 'Both universities operate moderation/pooling systems specifically to avoid strong applicants missing out due to college choice.',
    resolution: 'Conditional',
    actionableGuidance: 'Choose a college primarily for course availability, accommodation, teaching environment, and personal fit—or submit an open application. Do not promise an odds boost from raw college statistics.'
  },
  {
    id: 'DIS-02',
    issue: 'Breadth vs depth of supercurricular reading',
    competingViews: 'Some coaching guides suggest reading 8–10 books; admissions tutors consistently emphasise engaging critically with 2–3 substantial texts or papers.',
    officialConstraints: 'No official book quota exists. Interviews probe thinking and response to unfamiliar ideas, not memorised bibliographies.',
    resolution: 'Supported',
    actionableGuidance: 'Depth wins over list length. A student who can critique one chapter, identify assumptions, and ask follow-up questions outperforms one who name-drops ten summaries.'
  },
  {
    id: 'DIS-03',
    issue: 'Role of paid tutoring, olympiad medals & summer schools',
    competingViews: 'Commercial marketing often implies competitive medals or fee-paying summer courses are expected; university outreach stresses they are neither required nor proof of degree readiness.',
    officialConstraints: 'Contextual assessment explicitly considers school resources and opportunities available to each applicant.',
    resolution: 'Supported',
    actionableGuidance: 'Never recommend paid programmes as mandatory. Always provide free or local alternatives first (open courseware, official specimen papers, independent problem-solving).'
  },
  {
    id: 'DIS-04',
    issue: 'Old single personal statement vs new 3-question UCAS format',
    competingViews: 'Older guides, videos, and books still teach a single 47-line essay structure with intro/body/conclusion; UCAS replaced this from 2026 entry with three structured questions.',
    officialConstraints: 'UCAS enforces 350 characters minimum per answer and 4,000 characters total including spaces.',
    resolution: 'Superseded',
    actionableGuidance: 'Flag any advice predating 2026 as historical. Use OAIP’s 3-question planner and allocate characters based on strongest academic evidence.'
  },
  {
    id: 'DIS-05',
    issue: 'Volume of mock interviews',
    competingViews: 'Some coaching models schedule 10–15 scripted mocks; educators warn excessive mocks can encourage rehearsed, brittle answers and crowd out core syllabus learning.',
    officialConstraints: 'Interviewers look for authentic reasoning, adaptability to hints, and intellectual curiosity—not scripted polish.',
    resolution: 'Conditional',
    actionableGuidance: 'Use low-pressure academic discussions early and reserve 2–4 well-spaced formative mocks focused on unfamiliar thinking-aloud tasks and reflection.'
  }
];
