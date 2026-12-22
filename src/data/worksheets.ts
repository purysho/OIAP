export type WorksheetBlock =
  | { type: 'intro'; text: string }
  | { type: 'fields'; label: string; lines: number }
  | { type: 'checklist'; title: string; items: string[] }
  | { type: 'table'; title?: string; columns: string[]; rows: string[][]; widths?: number[]; minRowHeight?: number }
  | { type: 'notes'; title: string; lines: number; hint?: string };

export interface WorksheetDefinition {
  id: string;
  title: string;
  purpose: string;
  timeEstimate: string;
  blocks: WorksheetBlock[];
}

export const WORKSHEETS: WorksheetDefinition[] = [
  {
    id: 'ws-01',
    title: 'Initial student questionnaire & consent record',
    purpose:
      'Use at the first advising session. Record only what is needed to plan support — never passport numbers, medical diagnoses, or unrelated personal data.',
    timeEstimate: '15–20 min',
    blocks: [
      {
        type: 'table',
        title: 'Student & context',
        columns: ['Item', 'Details'],
        widths: [0.34, 0.66],
        rows: [
          ['Student name', ''],
          ['School year & stage', ''],
          ['School & location', ''],
          ['Qualification system', ''],
          ['Intended entry year', ''],
          ['Target university & course', ''],
          ['Weekly prep hours available', ''],
          ['Wellbeing check-in', '']
        ],
        minRowHeight: 44
      },
      {
        type: 'checklist',
        title: 'Consent & working agreement',
        items: [
          'Student understands these notes stay local (in this browser or a printed pack) and are not uploaded automatically.',
          'Student agrees to share this worksheet with a parent/guardian or adviser where appropriate.',
          'Student knows they can ask for any note to be corrected or removed.',
          'Student has been told OAIP never writes UCAS statements or interview answers for them.',
          'Student has been signposted to a trusted adult for wellbeing or safeguarding concerns.'
        ]
      },
      { type: 'fields', label: 'What does the student most want help with this term?', lines: 3 },
      { type: 'notes', title: 'Adviser notes & agreed next step', lines: 3 }
    ]
  },
  {
    id: 'ws-02',
    title: 'Course comparison sheet (academic fit, required subjects, workload)',
    purpose:
      'Compare up to three realistic routes using official course pages. Apply to Oxford or Cambridge — never both in the same UCAS cycle.',
    timeEstimate: '25–30 min',
    blocks: [
      {
        type: 'table',
        title: 'Side-by-side comparison',
        columns: ['Criterion', 'Option A', 'Option B', 'Option C'],
        widths: [0.28, 0.24, 0.24, 0.24],
        rows: [
          ['University & course', '', '', ''],
          ['Typical offers (A Level / IB)', '', '', ''],
          ['Required subjects', '', '', ''],
          ['Recommended subjects', '', '', ''],
          ['Admissions test & sitting date', '', '', ''],
          ['Written work / portfolio', '', '', ''],
          ['Workload & structure (3–4 yrs)', '', '', ''],
          ['Best evidence I can show', '', '', ''],
          ['Official page checked on (date)', '', '', '']
        ],
        minRowHeight: 46
      },
      {
        type: 'checklist',
        title: 'Before finalising',
        items: [
          'Checked every course page on the official Oxford or Cambridge website this cycle.',
          'Confirmed whether my school can provide required subjects — or noted limitations.',
          'Confirmed test registration dates separately from the UCAS deadline.',
          'Listed strong alternative universities — do not rely on Oxbridge alone.'
        ]
      }
    ]
  },
  {
    id: 'ws-03',
    title: 'Prerequisite & qualification recognition checklist',
    purpose:
      'Use official course and international entry pages to check what is required — not what a forum or coaching blog claims. Record the date and link checked.',
    timeEstimate: '20 min',
    blocks: [
      {
        type: 'table',
        title: 'Requirement record',
        columns: ['Requirement', 'Official rule (quote or paraphrase)', 'My status', 'Action & deadline'],
        widths: [0.22, 0.34, 0.18, 0.26],
        rows: [
          ['Essential subject 1', '', '', ''],
          ['Essential subject 2', '', '', ''],
          ['Practical / portfolio requirement', '', '', ''],
          ['English language evidence', '', '', ''],
          ['Maths or STEP requirement', '', '', ''],
          ['International qualification check', '', '', '']
        ],
        minRowHeight: 66
      },
      {
        type: 'checklist',
        title: 'Evidence to collect',
        items: [
          'School letter explaining any subject the school does not offer.',
          'Predicted grade confirmation in the required subjects.',
          'English language test result or waived-status confirmation.',
          'Portable note of the official source URLs checked.',
          'Adviser check-in booked before the UCAS deadline.'
        ]
      }
    ]
  },
  {
    id: 'ws-04',
    title: 'Student Evidence Journal (reading, lectures, projects)',
    purpose:
      'Log genuine thinking while it is fresh. This journal is a learning tool — it is not submitted as a portfolio and must not be copied into your statement.',
    timeEstimate: '10 min per entry',
    blocks: [
      {
        type: 'table',
        title: 'Journal entries',
        columns: ['Date', 'Source / activity', 'What puzzled me', 'Key idea or surprise', 'Next question'],
        widths: [0.1, 0.2, 0.24, 0.26, 0.2],
        rows: [
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', '']
        ],
        minRowHeight: 108
      },
      {
        type: 'intro',
        text: 'Prefer free sources first: school library, university outreach talks, Isaac Physics, NRICH, public library, and free online lectures. Record the source name and date honestly.'
      },
      { type: 'fields', label: 'One reflection I want to discuss at my next session', lines: 3 }
    ]
  },
  {
    id: 'ws-05',
    title: 'Enrichment value & equity evaluation (free alternatives first)',
    purpose:
      'Evaluate an opportunity by what you will actually learn and reflect on — not by cost or prestige. Free, school-based alternatives come first.',
    timeEstimate: '15 min',
    blocks: [
      {
        type: 'table',
        title: 'Option under review',
        columns: ['Opportunity', 'Cost & time', 'What I would learn', 'Free / lower-cost alternative', 'Reflection prompt'],
        widths: [0.22, 0.14, 0.22, 0.2, 0.22],
        rows: [
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', '']
        ],
        minRowHeight: 92
      },
      {
        type: 'checklist',
        title: 'Before spending money',
        items: [
          'I can explain why the paid option is better than a free alternative.',
          'The cost does not strain family or school budgets.',
          'The weekly time fits within my healthy preparation hours.',
          'I could explain the impact honestly without exaggeration.',
          'The provider does not claim guaranteed admission or offer percentages.'
        ]
      }
    ]
  },
  {
    id: 'ws-06',
    title: 'Admissions test error-classification log',
    purpose:
      'Classify every mistake before adding timed drills. One error logged with a concrete fix is worth more than re-sitting a paper you already know.',
    timeEstimate: '20 min per paper',
    blocks: [
      {
        type: 'table',
        title: 'Error log',
        columns: ['Date', 'Test / paper', 'Topic', 'Error type', 'What went wrong', 'Fix action'],
        widths: [0.1, 0.14, 0.18, 0.16, 0.2, 0.22],
        rows: [
          ['', '', '', '', '', ''],
          ['', '', '', '', '', ''],
          ['', '', '', '', '', ''],
          ['', '', '', '', '', '']
        ],
        minRowHeight: 72
      },
      {
        type: 'checklist',
        title: 'Error types',
        items: [
          'Missing knowledge — I did not know the idea.',
          'Misreading — I skipped a condition or unit.',
          'Reasoning error — I chose a method that could not work.',
          'Calculation slip — my working was right but the arithmetic slipped.',
          'Time management — I spent too long on one question.',
          'Unfamiliar format — I had not seen the presentation before.',
          'Anxiety / pacing — stress changed my decisions.'
        ]
      },
      { type: 'fields', label: 'Pattern spotted after review', lines: 2 }
    ]
  },
  {
    id: 'ws-07',
    title: 'UCAS 3-question evidence inventory & feedback sheet',
    purpose:
      'One statement goes to all five UCAS choices: 4,000 characters total including spaces, with at least 350 characters per answer. Your own words only.',
    timeEstimate: '30 min',
    blocks: [
      {
        type: 'table',
        title: 'Question-by-question inventory',
        columns: ['Question', 'My raw evidence prompts', 'Feedback received', 'What I will change'],
        widths: [0.26, 0.3, 0.22, 0.22],
        rows: [
          ['Q1 — Why do you want to study this course or subject?', '', '', ''],
          ['Q2 — How have your qualifications and studies helped you to prepare?', '', '', ''],
          ['Q3 — What else have you done to prepare outside of education?', '', '', '']
        ],
        minRowHeight: 104
      },
      {
        type: 'checklist',
        title: 'Integrity and format check',
        items: [
          'Every claim is something I actually did, read or discussed.',
          'I named specific ideas and questions — not just titles.',
          'Each answer meets the 350-character minimum.',
          'The total is 4,000 characters or fewer, including spaces.',
          'No sentence was written for me by an AI tool or adviser.',
          'I have checked the UCAS AI-use declaration before submitting.'
        ]
      }
    ]
  },
  {
    id: 'ws-08',
    title: 'Teacher reference & predicted-grade coordination checklist',
    purpose:
      'Share accurate notes with your referee early. Advisers never fabricate praise or draft a reference on a teacher’s behalf.',
    timeEstimate: '20 min',
    blocks: [
      {
        type: 'table',
        title: 'Grade prediction request',
        columns: ['Subject', 'Predicted grade', 'Required for my course?', 'Basis for prediction', 'Confirmed by'],
        widths: [0.22, 0.16, 0.18, 0.28, 0.16],
        rows: [
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', '']
        ],
        minRowHeight: 48
      },
      {
        type: 'checklist',
        title: 'Information to give your referee',
        items: [
          'Target course(s) and universities, with exact UCAS course names.',
          'Subject achievements, rankings or assessment evidence.',
          'Short notes on reading, projects or competitions I actually completed.',
          'Any school limitation that affects my subject choices (do not exaggerate).',
          'Any genuine extenuating circumstances through official school channels.',
          'A polite request for my reference to be submitted before [date].'
        ]
      }
    ]
  },
  {
    id: 'ws-09',
    title: 'Written work cover-sheet & authenticity check',
    purpose:
      'Check your exact course and college rules first, as requirements vary. Submit only work you wrote independently that was marked by your teacher.',
    timeEstimate: '20 min',
    blocks: [
      {
        type: 'table',
        title: 'Submission checklist',
        columns: ['Requirement', 'Official rule I checked', 'Status', 'Date checked'],
        widths: [0.3, 0.32, 0.18, 0.2],
        rows: [
          ['Is written work or a portfolio required?', '', '', ''],
          ['Allowable edits & word / page limit', '', '', ''],
          ['Official cover sheet completed', '', '', ''],
          ['Translation rules if not in English', '', '', ''],
          ['Marking & authentication confirmed', '', '', ''],
          ['Submission portal & deadline', '', '', '']
        ],
        minRowHeight: 58
      },
      {
        type: 'checklist',
        title: 'Authenticity declaration (student)',
        items: [
          'I wrote this work independently.',
          'I can explain and discuss every part of the work.',
          'I have kept drafts and process notes and can bring them to interview if asked.',
          'My teacher can confirm the conditions under which the work was produced.',
          'I have followed the official rules on translation and editing.'
        ]
      }
    ]
  },
  {
    id: 'ws-10',
    title: '0–4 formative interview observation sheet',
    purpose:
      'Observe reasoning, evidence and adaptability — never accent, eye contact or extroversion. This is a developmental record, not a prediction of an offer.',
    timeEstimate: '20–30 min',
    blocks: [
      {
        type: 'table',
        title: 'Observation record',
        columns: ['Prompt / question', 'Conditions (time, hints)', 'Score 0–4', 'Specific observation', 'Next step'],
        widths: [0.24, 0.18, 0.1, 0.26, 0.22],
        rows: [
          ['', '', '', '', ''],
          ['', '', '', '', '']
        ],
        minRowHeight: 96
      },
      {
        type: 'checklist',
        title: 'Rubric (circle one per dimension)',
        items: [
          '0 — Not yet demonstrated / insufficient evidence',
          '1 — Emerging with substantial support',
          '2 — Developing with intermittent support',
          '3 — Consistent independent demonstration',
          '4 — Flexible transfer to novel situations'
        ]
      },
      { type: 'fields', label: 'One concrete habit to practise before the next discussion', lines: 2 }
    ]
  },
  {
    id: 'ws-11',
    title: 'International / China logistics & 31 July English cutoff tracker',
    purpose:
      'For applicants from mainland China 中国大陆, Hong Kong 香港 or Macau 澳门. Verify every date and rule on the official site before booking — sitting dates can differ from the UK.',
    timeEstimate: '20 min',
    blocks: [
      {
        type: 'table',
        title: 'Route checks',
        columns: ['Check', 'Rule or date to verify', 'My action', 'Done'],
        widths: [0.2, 0.36, 0.28, 0.16],
        rows: [
          [
            'Gaokao 高考 acceptance',
            'Oxford does not accept Gaokao alone; selected Cambridge colleges accept top 1–3% with ASTs or extra qualifications.',
            '',
            ''
          ],
          [
            'ESAT / TMUA October sitting',
            'China, Hong Kong & Macau applicants usually sit earlier October dates — confirm the current window and book in July.',
            '',
            ''
          ],
          ['Test centre & travel plan', 'Confirm the nearest Pearson VUE centre and allow travel time.', '', ''],
          ['UCAS deadline', '15 October, 18:00 UK time — check the local equivalent and submit early.', '', ''],
          ['English language evidence', 'Meet official conditions by 31 July (for example IELTS 7.5 overall for Cambridge).', '', '']
        ],
        minRowHeight: 74
      },
      {
        type: 'checklist',
        title: 'Before you travel to the test centre',
        items: [
          'Passport / ID matches my test booking exactly.',
          'Test centre address and arrival time are confirmed in writing.',
          'Any access arrangements are approved and recorded.',
          'Backup transport and accommodation plan agreed with family.',
          'Post-test documents stored safely for the application.'
        ]
      }
    ]
  },
  {
    id: 'ws-12',
    title: 'Wellbeing, rest & alternative university pathway review',
    purpose:
      'Preparation should fit alongside school, sleep and life. Pause optional extras if you feel overloaded — asking for help is a strength.',
    timeEstimate: '15 min',
    blocks: [
      {
        type: 'table',
        title: 'Alternative options beyond Oxbridge',
        columns: ['University', 'Course', 'Why it fits', 'Typical offer', 'Glad to study there?'],
        widths: [0.22, 0.22, 0.28, 0.14, 0.14],
        rows: [
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', ''],
          ['', '', '', '', '']
        ],
        minRowHeight: 48
      },
      {
        type: 'checklist',
        title: 'Weekly rhythm check',
        items: [
          'My preparation hours match the healthy hours I logged.',
          'I have at least one full rest day each week.',
          'I sleep at least 8 hours on most school nights.',
          'School exams come first when workloads clash.',
          'I can name one trusted adult I will talk to if stress or mood gets worse.',
          'Optional enrichment is paused until core work feels steady.'
        ]
      }
    ]
  }
];
