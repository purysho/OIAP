import {
  EnrichmentItem,
  GlossaryTerm,
  StudentProfile,
  SubjectPlaybook,
  WorkshopModule
} from '../types';

export interface LongitudinalStage {
  id: string;
  windowLabel: string;
  ukEquivalent: string;
  objectives: string[];
  outputs: string[];
  checklist: { id: string; text: string; priority: 'Mandatory' | 'High-value' | 'Exploration' }[];
}

export const LONGITUDINAL_STAGES: LongitudinalStage[] = [
  {
    id: 'stage-early',
    windowLabel: '4–6 years before entry',
    ukEquivalent: 'Years 7–9 (or international ages 11–14)',
    objectives: [
      'Explore subjects broadly with genuine curiosity',
      'Build reading enjoyment, note-taking habits, and numeracy/writing foundations',
      'Develop reflective discussion skills without admissions pressure'
    ],
    outputs: ['Interest journal', 'Small independent enquiry projects', 'Broad reading notes'],
    checklist: [
      { id: 'ck-early-1', text: 'Keep a simple curiosity log of 1 interesting question each month', priority: 'Exploration' },
      { id: 'ck-early-2', text: 'Practise reading one non-syllabus article or chapter and summarising its main claim', priority: 'High-value' },
      { id: 'ck-early-3', text: 'Establish balanced study, sleep, and non-academic hobbies', priority: 'Mandatory' }
    ]
  },
  {
    id: 'stage-qual',
    windowLabel: '2–3 years before entry',
    ukEquivalent: 'Years 10–11 (GCSE / IGCSE / MYP / Grade 9–10)',
    objectives: [
      'Select plausible degree families based on academic enjoyment and strength',
      'Choose A Level / IB / AP / school subjects aligned with official course prerequisites',
      'Flag missing required subjects early (e.g. Further Maths, Physics, Chemistry)'
    ],
    outputs: ['Subject-choice eligibility review', 'Course comparison sheet', 'First sustained project'],
    checklist: [
      { id: 'ck-qual-1', text: 'Verify required & recommended subjects for 2 target courses on official pages', priority: 'Mandatory' },
      { id: 'ck-qual-2', text: 'Confirm whether school offers Further Maths / HL Maths AA / practical science endorsements', priority: 'Mandatory' },
      { id: 'ck-qual-3', text: 'Complete one free supercurricular mini-project logged in the Evidence Journal', priority: 'High-value' }
    ]
  },
  {
    id: 'stage-deep',
    windowLabel: '1–2 years before entry',
    ukEquivalent: 'Year 12 / IB DP1 / Grade 11',
    objectives: [
      'Deepen independent subject knowledge beyond exam specifications',
      'Run baseline diagnostic on applicable admissions test (untimed first)',
      'Build authentic evidence of critical thinking, problem-solving, and academic English'
    ],
    outputs: ['Annotated reading notes (2–3 deep texts)', 'Baseline test diagnostic & error log', 'Written argument or solution portfolio'],
    checklist: [
      { id: 'ck-deep-1', text: 'Check Oxford vs Cambridge course content differences (remember the single-choice rule)', priority: 'Mandatory' },
      { id: 'ck-deep-2', text: 'Attempt 1 official specimen test paper untimed and classify every error type', priority: 'High-value' },
      { id: 'ck-deep-3', text: 'Record at least 4 deep reflections in the Evidence Journal', priority: 'High-value' },
      { id: 'ck-deep-4', text: 'Review English language requirements (target IELTS 6.5+ readiness before interview)', priority: 'High-value' }
    ]
  },
  {
    id: 'stage-apply',
    windowLabel: '6–12 months before application',
    ukEquivalent: 'Summer before Year 13 / IB DP2 / Grade 12',
    objectives: [
      'Confirm current-cycle requirements, test providers, and registration deadlines',
      'Complete student-authored 3-question UCAS Personal Statement drafts',
      'Coordinate school reference, predicted grades, and access arrangements'
    ],
    outputs: ['Verified application calendar', 'UAT-UK / LNAT / UCAT booking confirmation', 'Revised 3-question UCAS draft'],
    checklist: [
      { id: 'ck-app-1', text: 'Create UAT-UK / LNAT / UCAT account early and check access-arrangement deadlines', priority: 'Mandatory' },
      { id: 'ck-app-2', text: 'Book admissions test seat BEFORE mid/late September cutoff (separate from UCAS!)', priority: 'Mandatory' },
      { id: 'ck-app-3', text: 'Draft all 3 UCAS personal statement answers (min 350 chars each, max 4,000 total)', priority: 'Mandatory' },
      { id: 'ck-app-4', text: 'Confirm teacher reference timeline and predicted-grade process with school', priority: 'Mandatory' },
      { id: 'ck-app-5', text: 'Check if written work is required and prepare marked school essays early', priority: 'High-value' }
    ]
  },
  {
    id: 'stage-int',
    windowLabel: 'Application to interview & decision',
    ukEquivalent: 'October – January of final school year',
    objectives: [
      'Submit accurate UCAS form before 15 October (18:00 UK time)',
      'Sit October test calmly; practise thinking aloud on unfamiliar problems',
      'Maintain wellbeing, core schoolwork, and strong alternative university plans'
    ],
    outputs: ['Submitted UCAS & test sitting', '2–4 formative interview reflection logs', 'Alternative university choices plan'],
    checklist: [
      { id: 'ck-int-1', text: 'Submit UCAS application ahead of 15 October 18:00 UK time', priority: 'Mandatory' },
      { id: 'ck-int-2', text: 'Run quiet, device-tested check for online interviews (audio, lighting, pen/paper/tablet)', priority: 'High-value' },
      { id: 'ck-int-3', text: 'Complete 2–3 low-pressure academic discussion mocks using the 0–4 rubric', priority: 'High-value' },
      { id: 'ck-int-4', text: 'Finalise 4 other UCAS choices and backup international options', priority: 'Mandatory' }
    ]
  },
  {
    id: 'stage-post',
    windowLabel: 'Offer to matriculation',
    ukEquivalent: 'January – September before Year 1',
    objectives: [
      'Meet academic offer conditions (e.g. A Levels / IB / STEP) and English deadlines',
      'Arrange funding, fee status confirmation, student visa, and disability accommodations',
      'Transition calmly into independent undergraduate study'
    ],
    outputs: ['Conditional-offer checklist', 'Visa/finance timeline (31 July English cutoff)', 'Preparatory reading list'],
    checklist: [
      { id: 'ck-post-1', text: 'Confirm official English language test evidence deadline (31 July for Oxford/Cambridge)', priority: 'Mandatory' },
      { id: 'ck-post-2', text: 'Check student visa timing (UK Gov) and financial documentation', priority: 'Mandatory' },
      { id: 'ck-post-3', text: 'Submit college accommodation & accessibility support forms on time', priority: 'High-value' }
    ]
  }
];

export const SUBJECT_PLAYBOOKS: SubjectPlaybook[] = [
  {
    id: 'pb-maths',
    family: 'Mathematics and statistics',
    focus: 'Proof, abstraction, multi-step problem solving, and communicating mathematical reasoning clearly.',
    prerequisiteSkills: ['Algebraic manipulation & inequalities', 'Proof by contradiction & induction', 'Sketching unfamiliar functions', 'Logical quantifiers (necessary vs sufficient)'],
    readingLadder: [
      'Foundation: How to Think Like a Mathematician (Kevin Houston — library/school copy)',
      'Intermediate: NRICH Underground Mathematics problem sets (free)',
      'Stretch: Official Oxford/Cambridge/TMUA/STEP specimen questions with self-written proofs'
    ],
    freeResources: ['Underground Mathematics (Cambridge)', 'STEP Support Programme (free online)', 'UAT-UK Official TMUA Specimen Papers'],
    originalPrompt: {
      title: 'Sketching without a calculator',
      prompt: 'Without differentiating first, sketch y = x² / (1 + x²). What happens as |x| grows very large, and how could you convince someone it never reaches 1?',
      initialHint: 'Rewrite the numerator as (1 + x²) − 1 and divide term by term.',
      extension: 'Now consider y = sin(x) / (1 + x²). How does the envelope change?',
      misconception: 'Assuming an asymptote means a curve can never cross a horizontal line in general (true here, not true for oscillating functions).'
    },
    alternativePathways: ['Warwick Mathematics', 'Imperial Mathematics', 'Durham / Edinburgh Mathematical Sciences']
  },
  {
    id: 'pb-cs',
    family: 'Computer science',
    focus: 'Discrete mathematics, algorithmic thinking, complexity intuition, and independently explained logic.',
    prerequisiteSkills: ['Strong maths fluency & proof basics', 'Graph/combinatorics intuition', 'Explaining an algorithm step by step without jargon'],
    readingLadder: [
      'Foundation: Bebras & UKMT combinatorics problems (free)',
      'Intermediate: Project Euler (early problems solved & explained cleanly)',
      'Stretch: CS Unplugged & MIT OpenCourseWare Discrete Mathematics notes (free)'
    ],
    freeResources: ['Isaac Computer Science (free UK resource)', 'CS Unplugged', 'UAT-UK Official TMUA Specimen Papers'],
    originalPrompt: {
      title: 'Worst-case vs average-case thinking',
      prompt: 'You have 9 identical-looking coins, one of which is slightly heavier. Using a balance scale, explain how to find it in at most 2 weighings. Can you generalise to N coins?',
      initialHint: 'Think about how many outcomes a single balance weighing can distinguish (left heavier, right heavier, balanced).',
      extension: 'If each weighing has 3 outcomes, what is the maximum number of coins solvable in k weighings?',
      misconception: 'Splitting into halves (binary search) instead of thirds, losing information from the balanced outcome.'
    },
    alternativePathways: ['Imperial Computing', 'Edinburgh Informatics', 'Manchester / Bristol Computer Science']
  },
  {
    id: 'pb-eng',
    family: 'Engineering',
    focus: 'Physics modelling, estimation, design trade-offs, dimensional analysis, and clear sketches.',
    prerequisiteSkills: ['Free-body diagrams & conservation laws', 'Calculus applied to physical rates', 'Order-of-magnitude estimation'],
    readingLadder: [
      'Foundation: I Want to Study Engineering (Cambridge free platform)',
      'Intermediate: Isaac Physics problem boards (free)',
      'Stretch: Official ESAT specimen papers (Maths 1, Maths 2, Physics)'
    ],
    freeResources: ['I Want to Study Engineering (free)', 'Isaac Physics (Cambridge)', 'UAT-UK Official ESAT Sample Papers'],
    originalPrompt: {
      title: 'Designing a simple cantilever',
      prompt: 'A wooden plank sticks out from a cliff edge so a person can stand on the end. What two completely different ways could it fail, and how would you double its strength using minimal extra material?',
      initialHint: 'Think about both the plank itself snapping and the whole plank tipping over.',
      extension: 'If weight is proportional to area and bending stiffness grows faster with depth than width, which dimension should you change?',
      misconception: 'Focusing only on material strength while ignoring static equilibrium / tipping moment.'
    },
    alternativePathways: ['Imperial Engineering', 'Manchester / Bristol / Southampton Engineering', 'TU Delft / ETH Zurich (check language)']
  },
  {
    id: 'pb-econ',
    family: 'Economics and management',
    focus: 'Mathematical modelling of incentives, empirical evidence critique, and policy trade-offs.',
    prerequisiteSkills: ['Calculus & optimisation', 'Reading graphs & spotting correlation vs causation', 'Structuring arguments with clear assumptions'],
    readingLadder: [
      'Foundation: CORE Econ free open-access textbook (core-econ.org)',
      'Intermediate: The Undercover Economist or short IFS / Bank of England explainers',
      'Stretch: Critique one policy brief — what assumption would overturn its conclusion?'
    ],
    freeResources: ['CORE Econ (free open textbook)', 'Bank of England Education', 'Institute for Fiscal Studies (IFS) public briefings'],
    originalPrompt: {
      title: 'Unintended effects of a cap',
      prompt: 'A city caps apartment rents at 20% below market price. Who gains immediately, who loses, and how might landlords and tenants respond five years later?',
      initialHint: 'Distinguish short-run redistribution from long-run supply and maintenance incentives.',
      extension: 'Would a direct housing voucher to low-income tenants create the same shortage? What trade-offs remain?',
      misconception: 'Treating supply as fixed over time or claiming a single policy has only winners.'
    },
    alternativePathways: ['LSE Economics', 'UCL Economics', 'Warwick Economics / MORSE']
  },
  {
    id: 'pb-law',
    family: 'Law',
    focus: 'Close textual reading, identifying hidden assumptions, counterarguments, and principled rule-making.',
    prerequisiteSkills: ['Parsing dense paragraphs accurately', 'Testing a rule against edge cases', 'Separating moral intuition from legal principle'],
    readingLadder: [
      'Foundation: Publicly available UK Supreme Court press summaries (free)',
      'Intermediate: Letters to a Law Student (Nick McBride — library copy)',
      'Stretch: Official LNAT sample tests (reading & essay structuring)'
    ],
    freeResources: ['UK Supreme Court Case Summaries', 'Official LNAT Practice Tests', 'Oxford Law outreach podcasts/pages'],
    originalPrompt: {
      title: 'No vehicles in the park',
      prompt: 'A town writes a rule: "No vehicles allowed in the park." Decide whether (a) a child’s bicycle, (b) an ambulance, and (c) a statue of a historic jeep violate the rule. Explain the principle behind your answer.',
      initialHint: 'Consider the tension between literal wording and the purpose behind the rule.',
      extension: 'Rewrite the rule in one sentence to handle all three cases—then try to break your own rule.',
      misconception: 'Listing personal opinions without articulating a consistent, generalisable test.'
    },
    alternativePathways: ['LSE Law', 'UCL Law', 'Durham / Bristol / King’s College London Law']
  },
  {
    id: 'pb-med',
    family: 'Medicine and related routes',
    focus: 'Scientific reasoning, ethical reflection, realistic understanding of healthcare work, and empathy.',
    prerequisiteSkills: ['Chemistry & Biology mechanisms', 'Data interpretation from clinical graphs', 'Balanced ethical analysis (autonomy, beneficence, fairness)'],
    readingLadder: [
      'Foundation: NHS / GMC ethical guidance summaries (free)',
      'Intermediate: Free virtual clinical insight programmes (Observe GP / BSMS)',
      'Stretch: Analyse one medical news headline against its underlying sample size & control group'
    ],
    freeResources: ['Observe GP (free RCGP virtual experience)', 'Brighton & Sussex Medical School Virtual Work Experience', 'Official UCAT Practice Materials'],
    originalPrompt: {
      title: 'Balancing patient choice and fairness',
      prompt: 'A patient refuses a standard, effective treatment based on information they found online, while another treatment is far more expensive with uncertain benefit. How should a doctor approach the conversation?',
      initialHint: 'Start by understanding the patient’s reasoning and values before debating facts.',
      extension: 'How does the reasoning change when healthcare resources are publicly funded and finite?',
      misconception: 'Giving an immediate authoritarian answer instead of exploring communication, consent, and evidence.'
    },
    alternativePathways: ['Imperial / UCL / King’s Medicine', 'Edinburgh / Manchester / Bristol Medicine', 'Biomedical Sciences']
  },
  {
    id: 'pb-hum',
    family: 'History, classics, archaeology & humanities',
    focus: 'Primary-source critique, historiography, close reading, and building nuanced arguments from incomplete evidence.',
    prerequisiteSkills: ['Asking who wrote a source, when, and why', 'Comparing conflicting interpretations', 'Clear, concise analytical prose'],
    readingLadder: [
      'Foundation: Free university podcast episodes or BBC In Our Time archive',
      'Intermediate: Compare two historians’ differing explanations of the same event',
      'Stretch: Analyse an unseen short primary source (letter, map, treaty, or poem)'
    ],
    freeResources: ['BBC Radio 4 In Our Time archive', 'OpenLearn (Open University free courses)', 'British Museum / Bodleian digital collections'],
    originalPrompt: {
      title: 'Reading a silence in the archive',
      prompt: 'Suppose almost all surviving letters from a past society were written by wealthy merchants. What can those letters reliably tell us—and what conclusions would be dangerous to draw?',
      initialHint: 'Think about what a merchant notices, assumes, and leaves out.',
      extension: 'What non-written evidence could help test or counterbalance those letters?',
      misconception: 'Dismissing a biased source as useless instead of extracting what it reveals about its author’s perspective.'
    },
    alternativePathways: ['Durham / Edinburgh / St Andrews / Exeter History & Humanities', 'LSE International History', 'UCL History']
  }
];

export const ENRICHMENT_CATALOGUE: EnrichmentItem[] = [
  {
    id: 'enr-01',
    title: 'Underground Mathematics & STEP Support',
    type: 'Problem-solving platform',
    subjects: ['Mathematics', 'Computer science', 'Engineering'],
    cost: 'Free',
    chinaAccessible: 'Accessible',
    stage: '1–3 years before entry',
    url: 'https://undergroundmathematics.org/',
    description: 'Official Cambridge-hosted open resource for building deep conceptual problem-solving skills beyond routine school drills.',
    reflectionPrompt: 'Which problem forced you to abandon your first approach, and what clue changed your strategy?'
  },
  {
    id: 'enr-02',
    title: 'Isaac Physics & Isaac Computer Science',
    type: 'Interactive problem boards',
    subjects: ['Engineering', 'Physics', 'Computer science'],
    cost: 'Free',
    chinaAccessible: 'Accessible',
    stage: '1–3 years before entry',
    url: 'https://isaacphysics.org/',
    description: 'Free mastery-oriented problem sets developed in collaboration with Cambridge.',
    reflectionPrompt: 'Which assumption in your free-body diagram or equation caused your first error?'
  },
  {
    id: 'enr-03',
    title: 'CORE Econ Open-Access Textbook',
    type: 'Open courseware / textbook',
    subjects: ['Economics and management', 'PPE'],
    cost: 'Free',
    chinaAccessible: 'Accessible',
    stage: '1–2 years before entry',
    url: 'https://www.core-econ.org/',
    description: 'Data-led university introductory economics textbook used worldwide; completely free online.',
    reflectionPrompt: 'Pick one real-world data chart in Unit 1–4. What alternative explanation could also fit the trend?'
  },
  {
    id: 'enr-04',
    title: 'Observe GP & BSMS Virtual Work Experience',
    type: 'Free clinical insight',
    subjects: ['Medicine'],
    cost: 'Free',
    chinaAccessible: 'Check local access',
    stage: '6–18 months before application',
    url: 'https://www.rcgp.org.uk/become-a-gp/medical-students/observe-gp',
    description: 'Free virtual healthcare insight designed specifically for applicants without hospital placement connections.',
    reflectionPrompt: 'Which moment showed teamwork, uncertainty, or ethical tension—and what did you learn from it?'
  },
  {
    id: 'enr-05',
    title: 'UK Supreme Court Case Summaries',
    type: 'Primary legal reading',
    subjects: ['Law', 'Politics', 'Philosophy'],
    cost: 'Free',
    chinaAccessible: 'Accessible',
    stage: '6–24 months before entry',
    url: 'https://www.supremecourt.uk/decided-cases/',
    description: 'Short, official 2-page press summaries of real legal decisions with clear facts, issues, and reasoning.',
    reflectionPrompt: 'Write the strongest argument for the losing side. Where does the decisive legal test lie?'
  },
  {
    id: 'enr-06',
    title: 'Official UAT-UK Specimen Papers (ESAT, TMUA, TARA)',
    type: 'Assessment preparation',
    subjects: ['Engineering', 'Mathematics', 'Computer science', 'Economics', 'Psychology'],
    cost: 'Free',
    chinaAccessible: 'Accessible',
    stage: '6–12 months before application',
    url: 'https://www.uat-uk.org/',
    description: 'Authoritative free specimen and sample exams reflecting the real computer-based format.',
    reflectionPrompt: 'Log every missed question by error type (knowledge gap, misreading, timing, reasoning) rather than just counting total marks.'
  },
  {
    id: 'enr-07',
    title: 'Local Library & Independent Inquiry Project',
    type: 'Student-led research',
    subjects: ['All subjects'],
    cost: 'Free',
    chinaAccessible: 'Offline / local substitute available',
    stage: 'Any stage',
    url: 'https://www.ox.ac.uk/admissions/undergraduate',
    description: 'Formulate one genuinely curious question, read 2–3 credible sources, test or critique an idea, and write a 1-page reflection noting limits.',
    reflectionPrompt: 'What surprised you, and what flaw did you discover in your initial hypothesis?'
  },
  {
    id: 'enr-08',
    title: 'OpenLearn (Open University) Free Courses',
    type: 'MOOC / foundation course',
    subjects: ['History', 'English', 'Sciences', 'Law', 'Psychology'],
    cost: 'Free',
    chinaAccessible: 'Check local access',
    stage: '1–3 years before entry',
    url: 'https://www.open.edu/openlearn/',
    description: 'Self-paced university-level taster courses across humanities, STEM, and social sciences. Focus on notes and thinking, not certificates.',
    reflectionPrompt: 'Which concept felt harder than school work, and how did you break it down?'
  }
];

export const WORKSHOP_MODULES: WorkshopModule[] = [
  { code: 'M01', title: 'Understanding Oxbridge', outcome: 'Explain course-led selection, uncertainty, myths, and alternative pathways', audience: 'All students & parents', duration: '45 min', stageTag: 'Foundation' },
  { code: 'M02', title: 'Choosing a degree', outcome: 'Compare Oxford & Cambridge curricula and justify authentic subject fit', audience: 'Years 10–12', duration: '60 min', stageTag: 'Foundation' },
  { code: 'M03', title: 'Qualification planning', outcome: 'Verify official subject requirements and flag missing prerequisites early', audience: 'Years 9–11 & advisers', duration: '60 min', stageTag: 'Planning' },
  { code: 'M04', title: 'Academic habits & metacognition', outcome: 'Build retrieval, spacing, and reflection routines that respect wellbeing', audience: 'All stages', duration: '45 min', stageTag: 'Skills' },
  { code: 'M05', title: 'Reading beyond the curriculum', outcome: 'Critically read, question, and compare unfamiliar academic material', audience: 'Years 11–12', duration: '60 min', stageTag: 'Skills' },
  { code: 'M06', title: 'Research and independent projects', outcome: 'Formulate a feasible question, evaluate sources, and document honestly', audience: 'Years 10–12', duration: '60 min', stageTag: 'Skills' },
  { code: 'M07', title: 'Enrichment decisions', outcome: 'Select accessible high-value learning instead of credential collecting', audience: 'Students & parents', duration: '45 min', stageTag: 'Equity' },
  { code: 'M08', title: 'Argument and evidence', outcome: 'Construct, critique, and revise reasoned claims using counterarguments', audience: 'Humanities & Social Sci', duration: '60 min', stageTag: 'Skills' },
  { code: 'M09', title: 'Quantitative and data reasoning', outcome: 'Interpret graphs, assumptions, and unfamiliar multi-step problems', audience: 'STEM & Economics', duration: '60 min', stageTag: 'Skills' },
  { code: 'M10', title: 'Academic English expression', outcome: 'Explain subject ideas clearly in written and spoken English', audience: 'International / EAL', duration: '60 min', stageTag: 'International' },
  { code: 'M11', title: 'Admissions test orientation', outcome: 'Confirm applicable UAT-UK / LNAT / UCAT tests and booking deadlines', audience: 'Applicants', duration: '45 min', stageTag: 'Application' },
  { code: 'M12', title: 'Test practice and error analysis', outcome: 'Classify errors systematically before adding timed pressure', audience: 'Applicants', duration: '60 min', stageTag: 'Application' },
  { code: 'M13', title: 'Application calendar & coordination', outcome: 'Manage UCAS, test bookings, references, and school deadlines', audience: 'Applicants & advisers', duration: '45 min', stageTag: 'Application' },
  { code: 'M14', title: 'UCAS 3-question personal statement', outcome: 'Develop authentic, student-authored answers within 4,000 chars', audience: 'Applicants', duration: '90 min', stageTag: 'Application' },
  { code: 'M15', title: 'Written work and portfolios', outcome: 'Verify course-specific cover sheets and genuine process documentation', audience: 'Applicable courses', duration: '45 min', stageTag: 'Application' },
  { code: 'M16', title: 'Interview foundations', outcome: 'Think aloud, tolerate uncertainty, and respond productively to hints', audience: 'Applicants', duration: '60 min', stageTag: 'Interview' },
  { code: 'M17', title: 'Subject interview laboratories', outcome: 'Practise original unfamiliar prompts in low-pressure academic dialogue', audience: 'Applicants', duration: '75 min', stageTag: 'Interview' },
  { code: 'M18', title: 'Formative mock & reflection', outcome: 'Observe 0–4 internal rubric dimensions and choose next steps', audience: 'Applicants & coaches', duration: '60 min', stageTag: 'Interview' },
  { code: 'M19', title: 'International & China logistics', outcome: 'Plan qualifications, Gaokao limits, English tests, test dates & visas', audience: 'International / China', duration: '60 min', stageTag: 'International' },
  { code: 'M20', title: 'Wellbeing and alternative pathways', outcome: 'Protect rest, manage uncertainty, and build strong backup plans', audience: 'All students & parents', duration: '45 min', stageTag: 'Wellbeing' },
  { code: 'M21', title: 'Offer conditions & transition', outcome: 'Meet 31 July English cutoffs, visa steps, and university readiness', audience: 'Offer-holders', duration: '45 min', stageTag: 'Transition' }
];

export const BILINGUAL_GLOSSARY: GlossaryTerm[] = [
  { en: 'Supercurricular', zh: '超课程学术拓展', explanation: 'Independent academic exploration directly linked to your intended degree subject (reading, problem sets, lectures), distinct from general hobbies.' },
  { en: 'Predicted grades', zh: '预估成绩', explanation: 'Grades your school submits on UCAS estimating what you are likely to achieve in final exams.' },
  { en: 'Conditional offer', zh: '有条件录取', explanation: 'An offer confirmed once you meet stated academic grades and (where applicable) English language scores by 31 July.' },
  { en: 'Open application', zh: '开放式申请（不指定学院）', explanation: 'Applying without naming a specific college; the university allocates your application fairly to a college.' },
  { en: 'Pooling / Reallocation', zh: '调剂池机制', explanation: 'Process allowing strong applicants who miss out at their first-choice college to be considered and made an offer by another college.' },
  { en: 'Contextual admissions', zh: '背景考量录取', explanation: 'Considering academic achievement alongside school, geographic, and personal circumstances—never gaming or inventing hardship.' },
  { en: 'UAT-UK (ESAT / TMUA / TARA)', zh: '英国大学入学考试局机考', explanation: 'Computer-based admissions tests booked separately from UCAS and sat at Pearson VUE centres (including China).' },
  { en: 'Written work', zh: '书面作业（学术论文样本）', explanation: 'Existing marked school essays requested by certain humanities courses—must follow official authenticity rules.' },
  { en: 'Reasonable adjustments', zh: '合理便利安排（残障/神经多样性支持）', explanation: 'Official exam or interview accommodations (e.g. extra time, rest breaks) requested before published deadlines.' },
  { en: 'Fee status', zh: '学费身份（本地生/国际生）', explanation: 'Determined by UK residence and legal status rules (see UKCISA), distinct from nationality alone.' }
];

const emptyPS = {
  q1: '',
  q2: '',
  q3: '',
  aiUseDeclarationConfirmed: false,
  lastUpdated: '2026-12-22'
};

export const INITIAL_SYNTHETIC_PROFILES: StudentProfile[] = [
  {
    id: 'stu-mei',
    isSyntheticSample: true,
    name: 'Mei Lin (Sample — China A-Level Engineering)',
    age: '16',
    schoolStage: 'Year 12 / Grade 11 (Bilingual School)',
    entryYear: '2028',
    location: 'Shanghai, China',
    isChinaPathway: true,
    schoolType: 'Mainland China Bilingual / International School',
    qualificationSystem: 'A Levels',
    subjects: [
      { subject: 'Mathematics', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Further Mathematics', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Physics', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Chemistry', level: 'A Level', predictedOrAchieved: 'A', status: 'Studying' }
    ],
    englishProficiency: 'IELTS 6.5 (preparing for 7.5+)',
    targetUniversity: 'Cambridge',
    chosenCourseId: 'cam-eng',
    alternativeCourseIds: ['ox-eng', 'cam-natsci'],
    proficiencyLevel: 'Strong academic baseline',
    timelineWindow: '12 months',
    weeklyHoursAvailable: 6,
    budgetLevel: 'Low budget',
    contextualNotes: 'Parents focused on prestige competitions; prefers evidence-led guidance explaining why depth beats certificate collecting.',
    accessibilityNotes: '',
    wellbeingCheck: 'Balanced',
    educatorOverrideNotes: 'Confirm China/HK/Macau ESAT sitting dates as soon as July 2027 UAT-UK booking opens.',
    completedChecklistIds: ['ck-qual-1', 'ck-qual-2'],
    evidenceJournal: [
      {
        id: 'ev-mei-1',
        date: '2026-11-18',
        activity: 'Isaac Physics mechanics problem board',
        initialQuestion: 'Why does a bicycle stay upright more easily when moving faster?',
        source: 'Isaac Physics & MIT open lecture note',
        findings: 'Explored gyroscopic precession vs steering geometry and discovered simple intuition missed the trail/caster effect.',
        difficultyAndFeedback: 'Initial free-body diagram omitted lateral friction; redrew with teacher feedback.',
        nextQuestion: 'How would I test stability sensitivity using a simple ruler model?',
        linkedCourse: 'Cambridge Engineering'
      }
    ],
    testErrorLog: [
      {
        id: 'err-mei-1',
        date: '2026-12-05',
        testName: 'ESAT Specimen (Maths 1)',
        topic: 'Inequalities & sketching',
        errorType: 'Time management',
        note: 'Spent 4 minutes algebraically solving a quadratic inequality that could be sketched in 20 seconds.',
        fixAction: 'Practise 5 rapid graph-sketch checks before algebraic expansion.'
      }
    ],
    interviewObservations: [],
    personalStatement: {
      ...emptyPS,
      q1: 'I want to study Engineering because I enjoy turning physical questions into testable models. Last term, while working through a mechanics problem on why bicycles stay stable when moving, I realised my initial explanation focused only on gyroscopic force and ignored steering geometry. Tracing the trade-off between trail angle and rider feedback showed me that real engineering sits where idealised physics meets messy human constraints.',
      lastUpdated: '2026-12-10'
    },
    updatedAt: '2026-12-22'
  },
  {
    id: 'stu-jamie',
    isSyntheticSample: true,
    name: 'Jamie Patel (Sample — UK State Maths)',
    age: '16',
    schoolStage: 'Year 12 (UK State Sixth Form)',
    entryYear: '2028',
    location: 'Birmingham, UK',
    isChinaPathway: false,
    schoolType: 'UK State School',
    qualificationSystem: 'A Levels',
    subjects: [
      { subject: 'Mathematics', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Physics', level: 'A Level', predictedOrAchieved: 'A', status: 'Predicted' },
      { subject: 'Economics', level: 'A Level', predictedOrAchieved: 'A', status: 'Predicted' }
    ],
    englishProficiency: 'Fluent / Native',
    targetUniversity: 'Oxford',
    chosenCourseId: 'ox-maths',
    alternativeCourseIds: ['ox-cs', 'cam-maths'],
    proficiencyLevel: 'Developing foundations',
    timelineWindow: '12 months',
    weeklyHoursAvailable: 5,
    budgetLevel: 'Free / Zero-cost only',
    contextualNotes: 'School does not offer Further Mathematics on timetable; exploring free AMSP / self-study support and contextual guidance.',
    accessibilityNotes: '',
    wellbeingCheck: 'Slightly stretched',
    educatorOverrideNotes: 'Flagged: verify school limitation note for Further Maths in reference and check AMSP free support.',
    completedChecklistIds: ['ck-qual-1', 'ck-deep-1'],
    evidenceJournal: [],
    testErrorLog: [],
    interviewObservations: [],
    personalStatement: { ...emptyPS },
    updatedAt: '2026-12-22'
  },
  {
    id: 'stu-wei',
    isSyntheticSample: true,
    name: 'Wei Zhang (Sample — China Gaokao Only)',
    age: '17',
    schoolStage: 'Senior High Grade 2 (Gaokao Track)',
    entryYear: '2028',
    location: 'Chengdu, China',
    isChinaPathway: true,
    schoolType: 'Mainland China National School',
    qualificationSystem: 'China Gaokao (National Curriculum)',
    subjects: [
      { subject: 'Mathematics', level: 'Gaokao', predictedOrAchieved: '142/150', status: 'Predicted' },
      { subject: 'Physics', level: 'Gaokao', predictedOrAchieved: '92/100', status: 'Predicted' },
      { subject: 'English', level: 'Gaokao', predictedOrAchieved: '136/150', status: 'Predicted' }
    ],
    englishProficiency: 'IELTS 6.0 (building academic speaking)',
    targetUniversity: 'Oxford',
    chosenCourseId: 'ox-eng',
    alternativeCourseIds: ['cam-eng'],
    proficiencyLevel: 'Strong academic baseline',
    timelineWindow: '12 months',
    weeklyHoursAvailable: 4,
    budgetLevel: 'Low budget',
    contextualNotes: 'Family unsure whether Gaokao alone qualifies for Oxford or Cambridge.',
    accessibilityNotes: '',
    wellbeingCheck: 'Slightly stretched',
    educatorOverrideNotes: 'CRITICAL ELIGIBILITY FLAG: Oxford does not accept Gaokao alone. Discuss A Level / IB / AP+Cambridge college rules urgently.',
    completedChecklistIds: [],
    evidenceJournal: [],
    testErrorLog: [],
    interviewObservations: [],
    personalStatement: { ...emptyPS },
    updatedAt: '2026-12-22'
  },
  {
    id: 'stu-amara',
    isSyntheticSample: true,
    name: 'Amara Osei (Sample — Low-Budget Medicine)',
    age: '17',
    schoolStage: 'Year 12',
    entryYear: '2028',
    location: 'London, UK',
    isChinaPathway: false,
    schoolType: 'UK State School',
    qualificationSystem: 'A Levels',
    subjects: [
      { subject: 'Chemistry', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Biology', level: 'A Level', predictedOrAchieved: 'A*', status: 'Predicted' },
      { subject: 'Psychology', level: 'A Level', predictedOrAchieved: 'A', status: 'Predicted' }
    ],
    englishProficiency: 'Fluent / Native',
    targetUniversity: 'Oxford',
    chosenCourseId: 'ox-med',
    alternativeCourseIds: ['cam-med', 'ox-bio'],
    proficiencyLevel: 'Progressing steadily',
    timelineWindow: '12 months',
    weeklyHoursAvailable: 6,
    budgetLevel: 'Free / Zero-cost only',
    contextualNotes: 'No family contacts in hospitals; using Observe GP & community volunteering.',
    accessibilityNotes: 'Requests quiet space and extra processing pause in timed oral discussions.',
    wellbeingCheck: 'Balanced',
    educatorOverrideNotes: 'Confirm UCAT access arrangements application window early.',
    completedChecklistIds: ['ck-qual-1', 'ck-qual-3'],
    evidenceJournal: [],
    testErrorLog: [],
    interviewObservations: [],
    personalStatement: { ...emptyPS },
    updatedAt: '2026-12-22'
  },
  {
    id: 'stu-leo',
    isSyntheticSample: true,
    name: 'Leo Carter (Sample — Early Explorer)',
    age: '13',
    schoolStage: 'Year 8 (Early Secondary)',
    entryYear: '2030+',
    location: 'Toronto, Canada',
    isChinaPathway: false,
    schoolType: 'International School (Outside China)',
    qualificationSystem: 'IB Diploma',
    subjects: [
      { subject: 'Mathematics', level: 'MYP', predictedOrAchieved: '7/7', status: 'Studying' },
      { subject: 'History', level: 'MYP', predictedOrAchieved: '6/7', status: 'Studying' },
      { subject: 'English', level: 'MYP', predictedOrAchieved: '6/7', status: 'Studying' }
    ],
    englishProficiency: 'Fluent / Native',
    targetUniversity: 'Both',
    chosenCourseId: 'ox-ppe',
    alternativeCourseIds: ['cam-hsps', 'ox-law'],
    proficiencyLevel: 'Exploring',
    timelineWindow: '36+ months',
    weeklyHoursAvailable: 2,
    budgetLevel: 'Moderate budget',
    contextualNotes: 'Curiosity-first phase. Do NOT start test drilling yet.',
    accessibilityNotes: '',
    wellbeingCheck: 'Balanced',
    educatorOverrideNotes: 'Keep focus on broad reading enjoyment, healthy habits, and exploring degree families.',
    completedChecklistIds: ['ck-early-1', 'ck-early-3'],
    evidenceJournal: [],
    testErrorLog: [],
    interviewObservations: [],
    personalStatement: { ...emptyPS },
    updatedAt: '2026-12-22'
  }
];
