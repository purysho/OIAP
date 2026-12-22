import { EvidenceEntry, StudentProfile, UcasDraftSnapshot } from '../types';

/**
 * Rule-based, read-only critique of the student's UCAS 3-question draft.
 *
 * Non-ghostwriting rule:
 *  - Reports evidence vs assertion, clichés/filler (with reasons, NEVER replacements),
 *    describe-don't-reflect paragraphs, unsupported claims, mechanics, and snapshot trend.
 *  - Never edits the draft, never rewrites a sentence, never suggests "say X instead".
 */

export interface ClicheFlag {
  question: 'q1' | 'q2' | 'q3';
  phrase: string;
  reason: string;
}

export interface ReflectionFlag {
  question: 'q1' | 'q2' | 'q3';
  paragraphIndex: number;
  preview: string;
  promptQuestion: string;
}

export interface QuestionCritique {
  question: 'q1' | 'q2' | 'q3';
  label: string;
  chars: number;
  words: number;
  sentences: number;
  paragraphs: number;
  avgSentenceWords: number;
  sentenceSpread: number;
  evidenceSignals: number;
  assertionOnlySentences: number;
  mappedEvidenceCount: number;
  meetsMinimum: boolean;
  cliches: ClicheFlag[];
  reflectionFlags: ReflectionFlag[];
  unsupportedHints: string[];
}

export interface StatementCritiqueReport {
  totalChars: number;
  remainingChars: number;
  overBudget: boolean;
  totalWords: number;
  totalEvidenceSignals: number;
  totalAssertionOnly: number;
  specificityScore: number; // 0–100 purely descriptive index (evidence signals / sentences)
  cliches: ClicheFlag[];
  reflectionFlags: ReflectionFlag[];
  unsupportedHints: string[];
  questions: QuestionCritique[];
  trend?: {
    previousLabel: string;
    previousSpecificity: number;
    deltaSpecificity: number;
    deltaChars: number;
    summary: string;
  };
  readOnlyNotice: string;
}

const CLICHE_RULES: { pattern: RegExp; phrase: string; reason: string }[] = [
  {
    pattern: /\bpassion\s+(?:for|about)\b|\bpassionate\s+about\b/i,
    phrase: 'passion for / passionate about',
    reason: 'Tells the reader how you feel rather than showing what you investigated or built.'
  },
  {
    pattern: /\bever\s+since\s+i\s+was\s+(?:a\s+child|young|little)\b/i,
    phrase: 'ever since I was a child',
    reason: 'Common opening that uses up characters without showing current academic thinking.'
  },
  {
    pattern: /\bfrom\s+a\s+young\s+age\b/i,
    phrase: 'from a young age',
    reason: 'Broad origin story rarely adds evidence of readiness for degree-level work.'
  },
  {
    pattern: /\bi\s+(?:was\s+taught|have\s+been\s+taught)\b/i,
    phrase: 'I was taught',
    reason: 'Passive phrasing hides your own agency, questions and independent follow-up.'
  },
  {
    pattern: /\bdelve(?:d|s|ing)?\s+into\b/i,
    phrase: 'delve into',
    reason: 'Vague filler verb — name the specific problem, method or source you worked through.'
  },
  {
    pattern: /\bfascinat(?:ed|ing|es)\b/i,
    phrase: 'fascinated / fascinating',
    reason: 'Asserts interest without identifying the tension, contradiction or puzzle that caught your attention.'
  },
  {
    pattern: /\bvast\s+array\s+of\b|\bplethora\s+of\b/i,
    phrase: 'vast array / plethora of',
    reason: 'Filler phrasing that sounds generic and spends characters needed for concrete evidence.'
  },
  {
    pattern: /\balways\s+wanted\s+to\b/i,
    phrase: 'always wanted to',
    reason: 'Assertion about intent rather than evidence of academic preparation.'
  },
  {
    pattern: /\bthinking\s+outside\s+the\s+box\b/i,
    phrase: 'thinking outside the box',
    reason: 'Cliché label — readers look for an actual example of unexpected reasoning instead.'
  }
];

const EVIDENCE_MARKER =
  /\b(?:read|reads|reading|chapter|book|paper|article|lecture|essay|derived|proved|built|coded|implemented|tested|measured|calculated|analysed|analyzed|compared|modelled|modeled|visited|debated|solved|experiment|dataset|theorem|equation|case|judgment|judgement|statute|poem|archive|source|journal|notes|project|olympiad|problem\s+set|\d+%|\d{4})\b/i;

const REFLECTION_MARKER =
  /\b(?:because|therefore|however|although|yet|realised|realized|changed\s+my|questioned|surprised|doubted|limitation|assumption|flaw|trade-?off|why|whether|contrast|counterexample|failed|revised|reconsidered|disagreed|led\s+me\s+to)\b/i;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'have', 'been', 'were',
  'when', 'what', 'which', 'their', 'about', 'would', 'could', 'should', 'after',
  'before', 'during', 'through', 'between', 'because', 'while', 'where', 'there'
]);

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function extractJournalKeywords(entries: EvidenceEntry[]): Set<string> {
  const tokens = new Set<string>();
  for (const ev of entries) {
    const joined = `${ev.activity} ${ev.source} ${ev.findings} ${ev.linkedCourse}`.toLowerCase();
    for (const word of joined.match(/[a-z]{4,}/g) ?? []) {
      if (!STOP_WORDS.has(word)) tokens.add(word);
    }
  }
  return tokens;
}

function detectUnsupportedMentions(text: string, mappedEntries: EvidenceEntry[]): string[] {
  if (!text.trim()) return [];
  const hints: string[] = [];

  // Look for capitalised multi-word titles, quoted titles, or proper names inside sentences.
  const quoted = [...text.matchAll(/[“"‘']([^”"’']{4,40})[”"’']/g)].map((m) => m[1].trim());
  const journalKeywords = extractJournalKeywords(mappedEntries);

  for (const q of quoted) {
    const qWords = (q.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP_WORDS.has(w));
    const backed = qWords.length > 0 && qWords.some((w) => journalKeywords.has(w));
    if (!backed) {
      hints.push(`"${q}" is quoted or titled here, but no mapped Evidence Journal entry mentions it.`);
    }
  }

  // Flag concrete claims when zero Evidence Journal entries are mapped to the question.
  if (mappedEntries.length === 0 && EVIDENCE_MARKER.test(text)) {
    hints.push('This answer cites reading, projects or results, but zero Evidence Journal entries are mapped to it yet.');
  }

  return Array.from(new Set(hints)).slice(0, 4);
}

function critiqueOneQuestion(
  question: 'q1' | 'q2' | 'q3',
  label: string,
  text: string,
  mappedEntries: EvidenceEntry[]
): QuestionCritique {
  const trimmed = text.trim();
  const sentences = splitSentences(trimmed);
  const paragraphs = splitParagraphs(trimmed);
  const words = countWords(trimmed);
  const wordCounts = sentences.map((s) => countWords(s));
  const avgSentenceWords = wordCounts.length
    ? Math.round((wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length) * 10) / 10
    : 0;
  const sentenceSpread =
    wordCounts.length > 1 ? Math.max(...wordCounts) - Math.min(...wordCounts) : 0;

  let evidenceSignals = 0;
  let assertionOnlySentences = 0;
  for (const sentence of sentences) {
    if (EVIDENCE_MARKER.test(sentence)) {
      evidenceSignals += 1;
    } else if (countWords(sentence) >= 4) {
      assertionOnlySentences += 1;
    }
  }

  const cliches: ClicheFlag[] = [];
  for (const rule of CLICHE_RULES) {
    if (rule.pattern.test(trimmed)) {
      cliches.push({ question, phrase: rule.phrase, reason: rule.reason });
    }
  }

  const reflectionFlags: ReflectionFlag[] = [];
  paragraphs.forEach((para, idx) => {
    if (countWords(para) >= 25 && !REFLECTION_MARKER.test(para)) {
      reflectionFlags.push({
        question,
        paragraphIndex: idx + 1,
        preview: para.length > 72 ? `${para.slice(0, 72)}…` : para,
        promptQuestion: 'What changed in how you think here, or what assumption did you question?'
      });
    }
  });

  const unsupportedHints = detectUnsupportedMentions(trimmed, mappedEntries);

  return {
    question,
    label,
    chars: text.length,
    words,
    sentences: sentences.length,
    paragraphs: paragraphs.length,
    avgSentenceWords,
    sentenceSpread,
    evidenceSignals,
    assertionOnlySentences,
    mappedEvidenceCount: mappedEntries.length,
    meetsMinimum: text.length >= 350,
    cliches,
    reflectionFlags,
    unsupportedHints
  };
}

function calcSpecificity(qs: QuestionCritique[]): number {
  const totalSentences = qs.reduce((s, q) => s + q.sentences, 0);
  const totalEvidence = qs.reduce((s, q) => s + q.evidenceSignals, 0);
  if (totalSentences === 0) return 0;
  return Math.round((totalEvidence / totalSentences) * 100);
}

const QUESTION_LABELS: Record<'q1' | 'q2' | 'q3', string> = {
  q1: 'Q1: Why this subject?',
  q2: 'Q2: How have your qualifications helped?',
  q3: 'Q3: Super-curricular / outside school'
};

export function critiquePersonalStatement(
  profile: StudentProfile,
  previousSnapshot?: UcasDraftSnapshot
): StatementCritiqueReport {
  const ps = profile.personalStatement;
  const evMap = profile.ucasEvidenceMap ?? { q1: [], q2: [], q3: [] };
  const keys: ('q1' | 'q2' | 'q3')[] = ['q1', 'q2', 'q3'];

  const questions = keys.map((key) => {
    const mapped = profile.evidenceJournal.filter((ev) => evMap[key].includes(ev.id));
    return critiqueOneQuestion(key, QUESTION_LABELS[key], ps[key] ?? '', mapped);
  });

  const totalChars = ps.q1.length + ps.q2.length + ps.q3.length;
  const totalWords = questions.reduce((s, q) => s + q.words, 0);
  const totalEvidenceSignals = questions.reduce((s, q) => s + q.evidenceSignals, 0);
  const totalAssertionOnly = questions.reduce((s, q) => s + q.assertionOnlySentences, 0);
  const specificityScore = calcSpecificity(questions);

  const cliches = questions.flatMap((q) => q.cliches);
  const reflectionFlags = questions.flatMap((q) => q.reflectionFlags);
  const unsupportedHints = questions.flatMap((q) =>
    q.unsupportedHints.map((hint) => `${q.question.toUpperCase()}: ${hint}`)
  );

  let trend: StatementCritiqueReport['trend'];
  const history = profile.ucasDraftHistory ?? [];
  const compareTo = previousSnapshot ?? (history.length > 0 ? history[0] : undefined);
  if (compareTo) {
    const prevQuestions = keys.map((key) => {
      const mapped = profile.evidenceJournal.filter((ev) => evMap[key].includes(ev.id));
      return critiqueOneQuestion(key, QUESTION_LABELS[key], compareTo[key] ?? '', mapped);
    });
    const prevSpecificity = calcSpecificity(prevQuestions);
    const prevChars = compareTo.q1.length + compareTo.q2.length + compareTo.q3.length;
    const deltaSpecificity = specificityScore - prevSpecificity;
    const deltaChars = totalChars - prevChars;
    const direction =
      deltaSpecificity > 0
        ? `Specificity is up by ${deltaSpecificity} points`
        : deltaSpecificity < 0
          ? `Specificity is down by ${Math.abs(deltaSpecificity)} points`
          : 'Specificity is unchanged';
    trend = {
      previousLabel: compareTo.label || compareTo.savedAt.slice(0, 10),
      previousSpecificity: prevSpecificity,
      deltaSpecificity,
      deltaChars,
      summary: `${direction} compared with "${compareTo.label || compareTo.savedAt.slice(0, 10)}".`
    };
  }

  return {
    totalChars,
    remainingChars: 4000 - totalChars,
    overBudget: totalChars > 4000,
    totalWords,
    totalEvidenceSignals,
    totalAssertionOnly,
    specificityScore,
    cliches,
    reflectionFlags,
    unsupportedHints,
    questions,
    trend,
    readOnlyNotice:
      'Feedback only: this panel analyses your own text with transparent rules. It never rewrites sentences or supplies wording.'
  };
}
