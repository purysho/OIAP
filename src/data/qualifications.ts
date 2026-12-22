export type QualificationRegion =
  | 'UK & Ireland'
  | 'International'
  | 'East & Southeast Asia'
  | 'South Asia'
  | 'Americas'
  | 'Europe'
  | 'Middle East & Africa'
  | 'Oceania';

export interface QualificationRule {
  system: string;
  region: QualificationRegion;
  countries: string;
  oxfordStatus: 'Generally accepted' | 'Not accepted alone' | 'Check official page';
  cambridgeStatus: 'Generally accepted' | 'Selected colleges / extras' | 'Not accepted alone' | 'Check official page';
  guidance: string;
  additionalCheck: string;
  verificationStatus: 'Verified (2026–27 baseline)' | 'Verify current cycle page';
  oxfordUrl: string;
  cambridgeUrl: string;
}

export const OXFORD_INTL_URL = 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/for-international-students/international-qualifications';
export const CAMBRIDGE_INTL_URL = 'https://www.undergraduate.study.cam.ac.uk/international-students/international-qualifications';

export const QUALIFICATION_REGIONS: QualificationRegion[] = [
  'UK & Ireland',
  'International',
  'East & Southeast Asia',
  'South Asia',
  'Americas',
  'Europe',
  'Middle East & Africa',
  'Oceania'
];

/**
 * Global qualification reference entries.
 * Only baseline UK/IB/Gaokao entries carry the existing 2026–27 baseline label;
 * every newly added international qualification is honestly marked
 * "Verify current cycle page" with links to Oxford and Cambridge official pages.
 */
export const GLOBAL_QUALIFICATIONS: QualificationRule[] = [
  // UK & Ireland
  {
    system: 'A Levels',
    region: 'UK & Ireland',
    countries: 'UK & International British Schools',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Standard baseline qualification. Check exact required and recommended subjects for your chosen course.',
    additionalCheck: 'Confirm whether your exam board offers practical endorsements for science subjects.',
    verificationStatus: 'Verified (2026–27 baseline)',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Scottish Highers / Advanced Highers',
    region: 'UK & Ireland',
    countries: 'Scotland',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly; typically assessed via Highers plus Advanced Highers in relevant subjects.',
    additionalCheck: 'Verify course-specific Advanced Higher subject requirements on the official course page.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Irish Leaving Certificate',
    region: 'UK & Ireland',
    countries: 'Ireland',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Higher Level subjects are typically used for direct consideration; confirm exact grade profiles per course.',
    additionalCheck: 'Check whether required Maths/Science subjects must be taken at Higher Level.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'BTEC / T Level + A Level',
    region: 'UK & Ireland',
    countries: 'UK',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Acceptance varies strictly by course and college; vocational qualifications alone are rarely sufficient for competitive academic degrees.',
    additionalCheck: 'Contact your target admissions office early before relying on vocational subjects.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // International
  {
    system: 'IB Diploma',
    region: 'International',
    countries: 'Global',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Standard international baseline. Higher Level (HL) choices must match course-specific required subjects.',
    additionalCheck: 'Confirm Analysis & Approaches vs Applications & Interpretations rules for STEM/Economics.',
    verificationStatus: 'Verified (2026–27 baseline)',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'European Baccalaureate (EB)',
    region: 'International',
    countries: 'European Schools (EU & partner sites)',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly; confirm required overall percentage and specific written/oral subjects for your degree.',
    additionalCheck: 'Verify current-cycle percentage equivalents on Oxford and Cambridge country pages.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // East & Southeast Asia
  {
    system: 'China Gaokao (National Curriculum)',
    region: 'East & Southeast Asia',
    countries: 'Mainland China',
    oxfordStatus: 'Not accepted alone',
    cambridgeStatus: 'Selected colleges / extras',
    guidance: 'Oxford does not accept Gaokao alone. Selected Cambridge colleges consider Gaokao (top ~1–3% / 90%+ core subjects) and commonly recommend ASTs or extras.',
    additionalCheck: 'Check exact college rules and IELTS/English 31 July conditions early.',
    verificationStatus: 'Verified (2026–27 baseline)',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'China Gaokao + AP / A Levels / AST',
    region: 'East & Southeast Asia',
    countries: 'Mainland China',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Selected colleges / extras',
    guidance: 'Hybrid pathway combining Gaokao with recognised international qualifications (A Levels, IB, APs) or Cambridge-recognised ASTs.',
    additionalCheck: 'Confirm China/HK/Macau ESAT sitting windows and official test-centre rules.',
    verificationStatus: 'Verified (2026–27 baseline)',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Hong Kong HKDSE',
    region: 'East & Southeast Asia',
    countries: 'Hong Kong',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Widely considered across many UK universities; verify exact core and elective level requirements (including M1/M2 Maths for STEM) on official pages.',
    additionalCheck: 'Check whether your target course requires extended Mathematics (M1 or M2) and English language proof.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Singapore-Cambridge A-Levels',
    region: 'East & Southeast Asia',
    countries: 'Singapore',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly via H2 (and H3 where offered) subjects. Confirm exact H2 subject requirements for your target course.',
    additionalCheck: 'Check General Paper / Knowledge & Inquiry and English language exemption rules.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Japan (Upper Secondary / EJU / IB / A Levels)',
    region: 'East & Southeast Asia',
    countries: 'Japan',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'National Upper Secondary Diploma alone is typically not sufficient without additional recognised qualifications such as IB, A Levels, or APs.',
    additionalCheck: 'Verify current-cycle supplemental qualification rules and English proficiency requirements.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'South Korea (CSAT / Suneung + AP / IB / A Levels)',
    region: 'East & Southeast Asia',
    countries: 'South Korea',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Domestic high school graduation alone is generally insufficient; applicants normally pair CSAT/Suneung with recognised international qualifications (IB, A Levels, or APs).',
    additionalCheck: 'Check exact supplemental exam requirements and English test deadlines.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Taiwan (GSAT / AST + AP / IB / A Levels)',
    region: 'East & Southeast Asia',
    countries: 'Taiwan',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Verify whether your national qualification alone meets current entry criteria or whether IB, A Levels, or AP scores are required alongside it.',
    additionalCheck: 'Confirm English language test requirements and official transcript rules.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Malaysia (STPM / UEC + A Levels / IB)',
    region: 'East & Southeast Asia',
    countries: 'Malaysia',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'STPM and UEC acceptance varies by university and course; many applicants apply with A Levels or IB Diploma.',
    additionalCheck: 'Verify exact STPM/UEC recognition directly on official Oxford and Cambridge country pages.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Vietnam (High School Diploma + AP / IB / A Levels)',
    region: 'East & Southeast Asia',
    countries: 'Vietnam',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'The national Bằng Tốt Nghiệp Phổ Thông Trung Học alone is typically not sufficient; recognised international qualifications (A Levels, IB, APs) are normally expected.',
    additionalCheck: 'Check English proficiency deadlines and whether your school requires a recognised foundation alternative.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // South Asia
  {
    system: 'India (CBSE / CISCE Class XII)',
    region: 'South Asia',
    countries: 'India',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Class XII (CBSE / CISCE) is widely reviewed on official country pages; confirm exact subject and percentage requirements for your specific degree.',
    additionalCheck: 'Check whether your course expects Maths/Physics/Chemistry in Class XII and English test conditions.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'India (State Board / NIOS + AP / A Levels / IB)',
    region: 'South Asia',
    countries: 'India',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'State Board or NIOS qualifications alone may not meet direct entry requirements; verify whether supplemental A Levels, IB, or APs are needed.',
    additionalCheck: 'Confirm official recognition directly with your target admissions office before applying.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Pakistan (HSSC / Intermediate)',
    region: 'South Asia',
    countries: 'Pakistan',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'HSSC alone is typically not sufficient for direct entry without additional recognised qualifications such as A Levels, IB, or APs.',
    additionalCheck: 'Verify current-cycle country guidance on Oxford and Cambridge official pages.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Bangladesh (HSC)',
    region: 'South Asia',
    countries: 'Bangladesh',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'National HSC alone is generally not sufficient for direct entry; applicants commonly pair it with A Levels, IB, or consider alternative routes.',
    additionalCheck: 'Confirm official country guidance and English proficiency rules early.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Sri Lanka (A Levels — National / International)',
    region: 'South Asia',
    countries: 'Sri Lanka',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'International A Levels are widely accepted directly. For Sri Lankan national A Levels, verify current-cycle recognition rules directly.',
    additionalCheck: 'Confirm exam board equivalency and English language test requirements.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // Americas
  {
    system: 'AP (US Curriculum)',
    region: 'Americas',
    countries: 'United States & International US Schools',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'High School Diploma is normally paired with AP exams (and/or SAT/ACT depending on cycle rules) in relevant subjects.',
    additionalCheck: 'Verify exact AP count, Calculus AB vs BC rules, and whether SAT/ACT is accepted or required this cycle.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Canada (Provincial Diploma — OSSD / BC / Alberta / etc.)',
    region: 'Americas',
    countries: 'Canada',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Provincial Grade 12 diplomas (e.g. OSSD, BC Dogwood, Alberta, Quebec DEC) are assessed with province-specific grade and subject rules.',
    additionalCheck: 'Check exact provincial prerequisites and whether Calculus/Physics Grade 12 courses are required.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Brazil (ENEM / Ensino Médio)',
    region: 'Americas',
    countries: 'Brazil',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Ensino Médio / ENEM alone is typically not sufficient for direct entry; applicants usually present IB, A Levels, APs, or an approved pathway.',
    additionalCheck: 'Verify current-cycle country guidance and Portuguese/English transcript requirements.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Mexico & Latin America (Bachillerato)',
    region: 'Americas',
    countries: 'Mexico & Latin America',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'National Bachillerato qualifications are generally not sufficient alone; verify country-specific rules or consider IB, A Levels, or APs.',
    additionalCheck: 'Check your specific country entry on the official Oxford and Cambridge international pages.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // Europe
  {
    system: 'France (Baccalauréat)',
    region: 'Europe',
    countries: 'France & French International Schools',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly (including OIB/BFI where offered). Check exact overall mention/score and required Spécialités for your degree.',
    additionalCheck: 'Confirm whether Mathématiques Expertes or specific science Spécialités are needed.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Germany (Abitur)',
    region: 'Europe',
    countries: 'Germany',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly. Verify required overall grade and Leistungskurs / core subject expectations for your target course.',
    additionalCheck: 'Confirm official conversion notes for your Bundesland and English test exemption status.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Italy (Esame di Stato / Maturità)',
    region: 'Europe',
    countries: 'Italy',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly on official country pages; confirm exact score expectations and Liceo subject alignment.',
    additionalCheck: 'Check English proficiency proof requirements and any course-specific admissions tests.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Spain (Bachillerato / EvAU)',
    region: 'Europe',
    countries: 'Spain',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Recognised directly; verify exact overall average and whether EvAU/EBAU subject scores are required for your target degree.',
    additionalCheck: 'Check exact required Bachillerato track (Ciencias vs Humanidades) and English language rules.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Netherlands (VWO)',
    region: 'Europe',
    countries: 'Netherlands',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'VWO (pre-university track) is recognised directly; HAVO alone is not equivalent. Confirm exact subject profile (e.g. Wiskunde B).',
    additionalCheck: 'Verify current-cycle average grade requirements and English exemption policy.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Switzerland (Matura / Maturité)',
    region: 'Europe',
    countries: 'Switzerland',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Federal and canton-recognised Matura/Maturité certificates are widely accepted; verify exact grade averages and focus subjects.',
    additionalCheck: 'Confirm whether supplementary subjects or English tests are required.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Poland (Matura)',
    region: 'Europe',
    countries: 'Poland',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'Egzamin Maturalny (Extended level subjects) is recognised directly; verify exact extended subject count and percentage thresholds.',
    additionalCheck: 'Confirm English proficiency requirements and official translation steps.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Nordic Countries (Sweden / Norway / Denmark / Finland)',
    region: 'Europe',
    countries: 'Sweden, Norway, Denmark, Finland',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'National upper-secondary diplomas (e.g. Studentexamen, Vitnemål, STX, Ylioppilastutkinto) are recognised; verify exact country-specific grade and Maths/Science levels.',
    additionalCheck: 'Check individual country pages for exact required advanced subject levels.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Turkey (Lise Diploması / YKS)',
    region: 'Europe',
    countries: 'Turkey',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'National Lise Diploması alone is typically not sufficient for direct entry; verify whether IB, A Levels, APs, or supplemental exams are required.',
    additionalCheck: 'Confirm exact country guidance and English proficiency deadlines.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // Middle East & Africa
  {
    system: 'Middle East (Thanawiya Amma / Tawjihi / National)',
    region: 'Middle East & Africa',
    countries: 'Egypt, Jordan, Saudi Arabia, UAE & Gulf',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'National certificates alone are often not sufficient for direct entry; many applicants present A Levels, IB Diploma, or US APs alongside national qualifications.',
    additionalCheck: 'Check your exact country page for current-cycle acceptance and English language requirements.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Nigeria / West Africa (WASSCE / NECO)',
    region: 'Middle East & Africa',
    countries: 'Nigeria, Ghana & West Africa',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'WASSCE/NECO alone is typically not sufficient for direct entry; applicants commonly pair it with A Levels, IB, or apply via recognised pathway routes.',
    additionalCheck: 'Confirm current-cycle recognition rules and English language test requirements.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'Kenya / East Africa (KCSE)',
    region: 'Middle East & Africa',
    countries: 'Kenya & East Africa',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'KCSE alone is typically not sufficient for direct entry; applicants usually present A Levels, IB Diploma, or a recognised alternative qualification.',
    additionalCheck: 'Verify current-cycle guidance and English proficiency requirements early.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'South Africa (NSC Matric)',
    region: 'Middle East & Africa',
    countries: 'South Africa',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Acceptance of the National Senior Certificate varies by course and cycle; confirm exact subject and level expectations directly on official pages.',
    additionalCheck: 'Check whether supplemental qualifications (e.g. A Levels, APs, or IEB extras) are recommended.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // Oceania
  {
    system: 'Australia (ATAR / Year 12)',
    region: 'Oceania',
    countries: 'Australia',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'State Year 12 certificates (HSC, VCE, QCE, WACE, SACE, etc.) with ATAR are recognised directly; check exact required higher-level subjects per course.',
    additionalCheck: 'Confirm Specialist/Extension Maths rules for STEM and Economics courses.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },
  {
    system: 'New Zealand (NCEA Level 3)',
    region: 'Oceania',
    countries: 'New Zealand',
    oxfordStatus: 'Generally accepted',
    cambridgeStatus: 'Generally accepted',
    guidance: 'NCEA Level 3 (with Excellence/Merit endorsements and relevant approved subjects) is widely reviewed; verify exact current-cycle criteria.',
    additionalCheck: 'Check whether New Zealand Scholarship exams are recommended for competitive courses.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  },

  // Fallback
  {
    system: 'Other International Qualification',
    region: 'International',
    countries: 'Any other national system',
    oxfordStatus: 'Check official page',
    cambridgeStatus: 'Check official page',
    guidance: 'Verify country-specific qualification equivalence directly on the official Oxford and Cambridge international qualifications pages.',
    additionalCheck: 'Contact admissions teams well before October if unsure whether a supplemental qualification is needed.',
    verificationStatus: 'Verify current cycle page',
    oxfordUrl: OXFORD_INTL_URL,
    cambridgeUrl: CAMBRIDGE_INTL_URL
  }
];
