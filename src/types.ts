export type AppMode = 'student' | 'educator';

export type University = 'Oxford' | 'Cambridge' | 'Both';

export type EvidenceLevel = 'A' | 'B' | 'C' | 'D' | 'E';

export type QualificationSystem =
  | 'A Levels'
  | 'IB Diploma'
  | 'Scottish Highers / Advanced Highers'
  | 'Irish Leaving Certificate'
  | 'BTEC / T Level + A Level'
  | 'European Baccalaureate (EB)'
  | 'AP (US Curriculum)'
  | 'Canada (Provincial Diploma — OSSD / BC / Alberta / etc.)'
  | 'Brazil (ENEM / Ensino Médio)'
  | 'Mexico & Latin America (Bachillerato)'
  | 'China Gaokao (National Curriculum)'
  | 'China Gaokao + AP / A Levels / AST'
  | 'Hong Kong HKDSE'
  | 'Singapore-Cambridge A-Levels'
  | 'Japan (Upper Secondary / EJU / IB / A Levels)'
  | 'South Korea (CSAT / Suneung + AP / IB / A Levels)'
  | 'Taiwan (GSAT / AST + AP / IB / A Levels)'
  | 'Malaysia (STPM / UEC + A Levels / IB)'
  | 'Vietnam (High School Diploma + AP / IB / A Levels)'
  | 'India (CBSE / CISCE Class XII)'
  | 'India (State Board / NIOS + AP / A Levels / IB)'
  | 'Pakistan (HSSC / Intermediate)'
  | 'Bangladesh (HSC)'
  | 'Sri Lanka (A Levels — National / International)'
  | 'France (Baccalauréat)'
  | 'Germany (Abitur)'
  | 'Italy (Esame di Stato / Maturità)'
  | 'Spain (Bachillerato / EvAU)'
  | 'Netherlands (VWO)'
  | 'Switzerland (Matura / Maturité)'
  | 'Poland (Matura)'
  | 'Nordic Countries (Sweden / Norway / Denmark / Finland)'
  | 'Turkey (Lise Diploması / YKS)'
  | 'Middle East (Thanawiya Amma / Tawjihi / National)'
  | 'Nigeria / West Africa (WASSCE / NECO)'
  | 'Kenya / East Africa (KCSE)'
  | 'South Africa (NSC Matric)'
  | 'Australia (ATAR / Year 12)'
  | 'New Zealand (NCEA Level 3)'
  | 'Other International Qualification';

export type BudgetLevel = 'Free / Zero-cost only' | 'Low budget' | 'Moderate budget' | 'Flexible';

export type SchoolType =
  | 'UK State School'
  | 'UK Independent School'
  | 'Mainland China Bilingual / International School'
  | 'Mainland China National School'
  | 'International School (Outside China)'
  | 'Home-educated / Independent Candidate';

export interface SubjectGrade {
  subject: string;
  level: string;
  predictedOrAchieved: string;
  status: 'Predicted' | 'Achieved' | 'Studying' | 'Planned';
}

export interface EvidenceEntry {
  id: string;
  date: string;
  activity: string;
  initialQuestion: string;
  source: string;
  findings: string;
  difficultyAndFeedback: string;
  nextQuestion: string;
  linkedCourse: string;
}

export interface TestErrorEntry {
  id: string;
  date: string;
  testName: string;
  topic: string;
  errorType:
    | 'Missing knowledge'
    | 'Misreading'
    | 'Reasoning error'
    | 'Calculation slip'
    | 'Time management'
    | 'Unfamiliar format'
    | 'Anxiety / pacing';
  note: string;
  fixAction: string;
}

export interface TimedDrillEntry {
  id: string;
  date: string;
  testName: string;
  paperOrSection: string;
  durationMinutes: number;
  targetMinutes: number;
  rawScore: string;
  conditions: 'Untimed' | 'Timed (standard)' | 'Timed (+25% extra time)' | 'Partial section';
  reflection: string;
}

export interface UcasDraftSnapshot {
  id: string;
  savedAt: string;
  label: string;
  q1: string;
  q2: string;
  q3: string;
}

export interface UcasReviewChecks {
  q1: string[];
  q2: string[];
  q3: string[];
}

export interface EducatorAssignment {
  id: string;
  kind: 'module' | 'worksheet';
  refId: string;
  title: string;
  assignedDate: string;
  dueDate?: string;
  status: 'Assigned' | 'In progress' | 'Done';
  note?: string;
}

export interface InterviewObservation {
  id: string;
  date: string;
  subjectFamily: string;
  promptTitle: string;
  conditions: string;
  dimensions: {
    foundations: number;
    reasoning: number;
    evidence: number;
    adaptability: number;
    communication: number;
    reflection: number;
  };
  specificObservations: string;
  nextStep: string;
}

export interface PersonalStatementDraft {
  q1: string;
  q2: string;
  q3: string;
  aiUseDeclarationConfirmed: boolean;
  lastUpdated: string;
}

export interface UcasEvidenceMap {
  q1: string[];
  q2: string[];
  q3: string[];
}

export interface StudentProfile {
  id: string;
  isSyntheticSample: boolean;
  name: string;
  age: string;
  schoolStage: string;
  entryYear: '2027' | '2028' | '2029' | '2030+';
  location: string;
  isChinaPathway: boolean;
  schoolType: SchoolType;
  qualificationSystem: QualificationSystem;
  subjects: SubjectGrade[];
  englishProficiency: string;
  targetUniversity: University;
  chosenCourseId: string;
  alternativeCourseIds: string[];
  proficiencyLevel: 'Exploring' | 'Developing foundations' | 'Progressing steadily' | 'Strong academic baseline';
  timelineWindow: '3 months (Urgent)' | '6 months' | '12 months' | '18 months' | '24 months' | '36+ months';
  weeklyHoursAvailable: number;
  budgetLevel: BudgetLevel;
  contextualNotes: string;
  accessibilityNotes: string;
  wellbeingCheck: 'Balanced' | 'Slightly stretched' | 'Overloaded — reduce pace' | 'Not yet checked';
  educatorOverrideNotes: string;
  completedChecklistIds: string[];
  evidenceJournal: EvidenceEntry[];
  testErrorLog: TestErrorEntry[];
  interviewObservations: InterviewObservation[];
  personalStatement: PersonalStatementDraft;
  ucasEvidenceMap?: UcasEvidenceMap;
  writtenWorkChecklist?: string[];
  referenceChecklist?: string[];
  timedDrills?: TimedDrillEntry[];
  ucasDraftHistory?: UcasDraftSnapshot[];
  ucasReviewChecks?: UcasReviewChecks;
  educatorAssignments?: EducatorAssignment[];
  updatedAt: string;
}

export interface CourseRule {
  id: string;
  university: 'Oxford' | 'Cambridge';
  title: string;
  subjectFamily: string;
  degree: string;
  duration: string;
  typicalALevel: string;
  typicalIB: string;
  requiredSubjects: string[];
  recommendedSubjects: string[];
  admissionsTest: string;
  testRegistrationRequired: boolean;
  writtenWork: string;
  chinaNote: string;
  officialUrl: string;
  verificationStatus: 'Verified (2026–27 baseline)' | 'Check college specifics' | 'Verify current cycle page';
  verifiedDate: string;
  notes: string;
}

export interface AdmissionTestInfo {
  id: string;
  name: string;
  provider: string;
  usedBy: string;
  courses: string;
  format: string;
  registrationWindow: string;
  sittingWindow: string;
  chinaNote: string;
  officialUrl: string;
  status: 'Active for 2027/28 cycle' | 'Check provider updates';
}

export interface CycleMilestone {
  id: string;
  phase: string;
  dateLabel: string;
  cycle: string;
  detail: string;
  sourceUrl: string;
  authority: EvidenceLevel;
}

export interface ExpertLead {
  id: string;
  name: string;
  theme: string;
  verificationStatus: 'Pending live verification' | 'Verified public role' | 'Needs provenance check';
  evidenceNote: string;
  suggestedSearchFocus: string;
}

export interface ClaimRecord {
  id: string;
  topic: string;
  paraphrase: string;
  claimType: 'Procedural fact' | 'Evidence-informed strategy' | 'Expert judgement' | 'Design principle' | 'Disputed advice';
  institution: string;
  entryYear: string;
  evidenceLevel: EvidenceLevel;
  sourceLabel: string;
  sourceUrl: string;
  proposedAction: string;
  equityNote: string;
  verificationStatus: 'Verified' | 'Conditional' | 'Pending source review';
}

export interface DisagreementRecord {
  id: string;
  issue: string;
  competingViews: string;
  officialConstraints: string;
  resolution: 'Supported' | 'Conditional' | 'Unresolved' | 'Superseded';
  actionableGuidance: string;
}

export interface SubjectPlaybook {
  id: string;
  family: string;
  focus: string;
  prerequisiteSkills: string[];
  readingLadder: string[];
  freeResources: string[];
  originalPrompt: {
    title: string;
    prompt: string;
    initialHint: string;
    extension: string;
    misconception: string;
  };
  alternativePathways: string[];
}

export interface EnrichmentItem {
  id: string;
  title: string;
  type: string;
  subjects: string[];
  cost: 'Free' | 'Low cost' | 'Paid (optional)';
  chinaAccessible: 'Accessible' | 'Check local access' | 'Offline / local substitute available';
  stage: string;
  url: string;
  description: string;
  reflectionPrompt: string;
}

export interface WorkshopModule {
  code: string;
  title: string;
  outcome: string;
  audience: string;
  duration: string;
  stageTag: string;
}

export interface GlossaryTerm {
  en: string;
  zh: string;
  explanation: string;
}

export interface OAIPState {
  version: string;
  mode: AppMode;
  activeProfileId: string;
  profiles: StudentProfile[];
  educatorName: string;
  lastSavedAt: string;
  lastBackupAt?: string;
  language?: 'en' | 'zh';
}
