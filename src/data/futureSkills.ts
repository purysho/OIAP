import { StudentProfile } from '../types';

/**
 * Curated Future Skills context drawn from the World Economic Forum
 * "Future of Jobs Report 2027" (December 2026, survey May–September 2026).
 *
 * Evidence honesty rule:
 *  - Every figure is paired with its report page reference.
 *  - Treated strictly as external labour-market context — NEVER as Oxford or
 *    Cambridge admissions requirements, predictions, or offer probabilities.
 *  - No AI calls, no auto-tagging, no employability scoring.
 */

export type FutureSkillId =
  | 'ai-verification'
  | 'analytical-systems'
  | 'creative-thinking'
  | 'resilience-learning'
  | 'collaboration-leadership';

export const FUTURE_SKILL_IDS: readonly FutureSkillId[] = [
  'ai-verification',
  'analytical-systems',
  'creative-thinking',
  'resilience-learning',
  'collaboration-leadership'
] as const;

export const MAX_EVIDENCE_SKILL_TAGS = 3;

export interface FutureSkillCluster {
  id: FutureSkillId;
  label: string;
  zhLabel: string;
  headlineFigure: string;
  explorationNote: string;
  whyItMatters: string;
  reportRefs: string[];
  doesNotMean: string;
  evidencePrompt: string;
  explorationPrompt: string;
  tryThis: string[];
  oaipLinks: { tab: string; label: string }[];
  explorationSafe: true;
}

export const WEF_SOURCE = {
  title: 'Future of Jobs Report 2027',
  publisher: 'World Economic Forum',
  published: 'December 2026',
  surveyWindow: 'May–September 2026',
  url: 'https://www.weforum.org/reports/the-future-of-jobs-report-2027/',
  scopeNote:
    'Survey of 1,500+ employers with 500+ employees across 28 industries and 55 economies. It records employer expectations, not predictions, admissions criteria, or guarantees.'
} as const;

export const WHOLE_PICTURE_CALLOUT = {
  title: 'Read the whole picture',
  text:
    'Fastest-growing roles by percentage are mostly digital and energy-transition specialists, but absolute job gains are led by agricultural workers, construction trades, nurses, care and food roles. Skill priorities also vary sharply by industry and region — there is no single "future career" everyone should chase.',
  reportRefs: ['p. 25 (Figure 2.3)', 'pp. 46–47 (Figure 3.9)']
} as const;

export const FUTURE_SKILL_CLUSTERS: FutureSkillCluster[] = [
  {
    id: 'ai-verification',
    label: 'AI, data & verification literacy',
    zhLabel: 'AI、数据与核验素养',
    headlineFigure:
      'AI literacy: 53% core in 2027 · 82% expect growth by 2032 · 33% hard to hire',
    explorationNote: 'Practise checking whether a claim or summary matches its original source.',
    whyItMatters:
      'Employers cite AI literacy and AI/automation/data application as the top two core skills for 2027 and the fastest-growing through 2032. The durable habit is understanding what tools can and cannot do, then verifying outputs against real evidence.',
    reportRefs: ['p. 36 (Figure 3.3)', 'p. 43 (Figure 3.6)', 'p. 49 (Figure 3.10)'],
    doesNotMean:
      'Programming is cited as core by 13% of employers (down from 17%) and 24% expect its use to fall (pp. 36–37, 43). The lesson is verifying and applying outputs carefully, not collecting syntax for its own sake.',
    evidencePrompt:
      'Log one time you checked a statistic, summary or AI output against the original source and caught an error or caveat.',
    explorationPrompt:
      'Find one fun fact in a summary or video, check the original page, and note whether it matched.',
    tryThis: [
      'Pick one number in a news article and trace it back to the primary table or page.',
      'Write one sentence explaining what a tool or model could NOT tell you from the data.'
    ],
    oaipLinks: [
      { tab: 'roadmap', label: 'Evidence Journal' },
      { tab: 'playbooks', label: 'Interview Dojo' }
    ],
    explorationSafe: true
  },
  {
    id: 'analytical-systems',
    label: 'Analytical & systems thinking',
    zhLabel: '分析与系统思维',
    headlineFigure: '45% core in 2027 · fastest-growing & hard to hire',
    explorationNote: 'Break a big question into smaller parts and spot how changing one part affects another.',
    whyItMatters:
      'Analytical and systems thinking sits inside the top four core skills for 2027 and rises across almost every sector. It is the habit of defining terms, testing assumptions and checking edge cases before jumping to conclusions.',
    reportRefs: ['p. 36 (Figure 3.3)', 'p. 43 (Figure 3.6)', 'p. 49 (Figure 3.10)'],
    doesNotMean:
      'On its own it is not a degree subject or a substitute for core school knowledge — it is built by wrestling with real problems.',
    evidencePrompt:
      'Record a problem where your first assumption failed and explain which boundary case changed your mind.',
    explorationPrompt:
      'Take an everyday question (like traffic or water levels) and list three things that affect it.',
    tryThis: [
      'State your units and assumptions before solving a multi-step problem.',
      'Ask "what happens if this input doubles or drops to zero?" before accepting an answer.'
    ],
    oaipLinks: [
      { tab: 'playbooks', label: 'Interview Dojo' },
      { tab: 'application', label: 'Mastery Queue' }
    ],
    explorationSafe: true
  },
  {
    id: 'creative-thinking',
    label: 'Creative thinking',
    zhLabel: '创造性思维',
    headlineFigure: '42% core in 2027 · scarce in hiring pools & valued when noticed',
    explorationNote: 'Generate a second explanation or try arguing against your own first idea.',
    whyItMatters:
      'Employers rank creative thinking fifth among core skills and note it is comparatively scarce in hiring pools. Peer-recognition data also shows it is less often named, yet highly valued when someone actually spots it.',
    reportRefs: ['p. 36 (Figure 3.3)', 'p. 43 (Figure 3.6)', 'p. 49 (Figure 3.10)', 'p. 54 (Box 3.4)'],
    doesNotMean:
      'It is not just "artistic talent". It includes proposing alternatives, spotting unexpected links, and questioning your own first draft.',
    evidencePrompt:
      'Note a draft or argument where you tested a competing explanation and improved your own question.',
    explorationPrompt:
      'Think of two completely different ways to explain something you learned this week.',
    tryThis: [
      'After writing a first idea, add one honest sentence starting with "A critic would say…".',
      'Connect one concept from a book or lesson to a different subject you enjoy.'
    ],
    oaipLinks: [
      { tab: 'application', label: 'Statement Critique' },
      { tab: 'playbooks', label: 'Interview Dojo' }
    ],
    explorationSafe: true
  },
  {
    id: 'resilience-learning',
    label: 'Agility, resilience & self-directed learning',
    zhLabel: '韧性与自主学习',
    headlineFigure:
      'Resilience 46% · Curiosity 39% core · 40% of core skills expected to shift in 5 years',
    explorationNote: 'Build calm, repeatable study habits with real rest days — curiosity lasts longer than cramming.',
    whyItMatters:
      'Employers still expect roughly two in five core skills to change within five years, so learning how to learn matters as much as what you know today. Surveyed coaching data also highlights burnout as the clearest negative predictor of skill development.',
    reportRefs: ['pp. 35–36 (Figures 3.1, 3.3)', 'p. 43 (Figure 3.6)', 'p. 62 (Box 3.6)'],
    doesNotMean:
      'Do not turn labour-market change into constant pressure. Rest, belonging and protected learning time are positive predictors of growth (p. 62).',
    evidencePrompt:
      'Log a mistake or setback that slowed you down, what you adjusted, and what small next step worked.',
    explorationPrompt:
      'Write down one thing that puzzled you this week and one small step you took to explore it.',
    tryThis: [
      'Pick three realistic tasks in Sunday Session instead of an endless to-do list.',
      'Protect at least one full rest day each week so curiosity does not turn into burnout.'
    ],
    oaipLinks: [
      { tab: 'overview', label: 'Sunday Session' },
      { tab: 'overview', label: 'Reality Check' }
    ],
    explorationSafe: true
  },
  {
    id: 'collaboration-leadership',
    label: 'Collaboration & leadership',
    zhLabel: '协作与领导力',
    headlineFigure: 'Both 39% core in 2027 · top-10 fastest-growing skills',
    explorationNote: 'Practise listening carefully, sharing credit, and explaining a surprise to someone at home.',
    whyItMatters:
      'Both collaboration and leadership sit in the top ten core and fastest-growing skills. In workplace peer-recognition data, everyday reliability, teamwork and mutual support are the most common pairings, while leadership carries the highest median award premium.',
    reportRefs: ['p. 36 (Figure 3.3)', 'p. 43 (Figure 3.6)', 'p. 49 (Figure 3.10)', 'p. 54 (Box 3.4)'],
    doesNotMean:
      'It does not mean "being in charge" or collecting titles. Everyday dependability, listening and helping others move forward count just as much.',
    evidencePrompt:
      'Record one discussion or review where someone else’s feedback changed how you approached a task.',
    explorationPrompt:
      'Explain one surprising idea you learned to a friend or family member and note what question they asked.',
    tryThis: [
      'Share a snapshot with a teacher or peer using the file-based Review Handoff.',
      'After a group task, note one moment you listened first before suggesting a solution.'
    ],
    oaipLinks: [
      { tab: 'application', label: 'Review Handoff' },
      { tab: 'playbooks', label: 'Interview Dojo' }
    ],
    explorationSafe: true
  }
];

export interface SkillCoverageItem {
  clusterId: FutureSkillId;
  label: string;
  entryCount: number;
  latestDate: string | null;
}

/** Formative coverage of student-chosen journal tags — never an employability score. */
export function getSkillPortfolioCoverage(profile: Pick<StudentProfile, 'evidenceJournal'>): SkillCoverageItem[] {
  return FUTURE_SKILL_CLUSTERS.map((cluster) => {
    const matching = profile.evidenceJournal.filter(
      (ev) => Array.isArray(ev.skillTags) && ev.skillTags.includes(cluster.id)
    );
    const dates = matching
      .map((ev) => ev.date)
      .filter((d): d is string => Boolean(d))
      .sort();
    return {
      clusterId: cluster.id,
      label: cluster.label,
      entryCount: matching.length,
      latestDate: dates.length > 0 ? dates[dates.length - 1] : null
    };
  });
}

export function countVerifiedJournalEntries(profile: Pick<StudentProfile, 'evidenceJournal'>): number {
  return profile.evidenceJournal.filter(
    (ev) => typeof ev.verifiedNote === 'string' && ev.verifiedNote.trim().length > 0
  ).length;
}
