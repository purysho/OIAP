import { CourseKit, KitConcept, KitSeedQuestion, ReasoningMove } from '../data/courseKits';
import { SocraticConceptState } from '../types';
import { addDaysIso } from './masteryQueue';

/**
 * Deterministic, offline Socratic Course Coach engine.
 *
 * No AI model, no network call, no ghostwriting:
 *  - Detects reasoning moves and known misconceptions from the student's typed answer.
 *  - Selects the next question (on track -> level up; partly there -> probe; stuck -> hint ladder).
 *  - Always explains WHY it chose that question ("because you mentioned ...").
 *  - Supports "I meant that" so the student's own phrasing is remembered locally.
 */

export interface MoveDetection {
  movesDetected: ReasoningMove[];
  matchedKeywords: string[];
  misconception: { label: string; probe: string; pattern: string } | null;
  confidence: 'on-track' | 'partly' | 'vague' | 'misconception';
  wordCount: number;
}

export interface SocraticStepResult {
  branch: 'level-up' | 'probe' | 'hint' | 'misconception' | 'define' | 'complete';
  nextQuestion: string;
  why: string;
  moveUsed: ReasoningMove | 'hint' | 'misconception';
  isHint: boolean;
  hintIndexUsed?: number;
  detection: MoveDetection;
}

const MOVE_PATTERNS: { move: ReasoningMove; pattern: RegExp }[] = [
  { move: 'define', pattern: /\b(?:define|means?|by\s+definition|unit|units|density|variable|metric|is\s+the\s+ratio)\b/i },
  { move: 'justify', pattern: /\b(?:because|therefore|since|thus|so\s+that|follows\s+that|implies|cancels|equat(?:e|ing))\b/i },
  { move: 'boundary', pattern: /\b(?:zero|infinity|limit|extreme|approaches|tends\s+to|when\s+.*=\s*0|edge\s+case|base\s+case)\b/i },
  { move: 'perturb', pattern: /\b(?:if\s+we\s+double|if\s+we\s+change|instead|what\s+if|suppose|salty|increase|decrease|half|twice)\b/i },
  { move: 'estimate', pattern: /\b(?:roughly|about|order\s+of\s+magnitude|assume|estimate|approx|kilowatt|megawatt|factor\s+of|\d+)\b/i },
  { move: 'connect', pattern: /\b(?:similar\s+to|like\s+when|analogous|also\s+applies|connects?|links?\s+to|same\s+idea)\b/i },
  { move: 'counterexample', pattern: /\b(?:counterexample|however|except|fails\s+when|disprove|contradiction|unless|but\s+if)\b/i },
  { move: 'structure', pattern: /\b(?:first|second|step\s+1|trade-?off|compare|on\s+one\s+hand|overall|split\s+into)\b/i }
];

export function detectMoves(
  answer: string,
  concept: KitConcept,
  customPhrases: string[] = []
): MoveDetection {
  const cleaned = answer.trim();
  const lower = cleaned.toLowerCase();
  const words = cleaned ? cleaned.split(/\s+/) : [];
  const wordCount = words.length;

  // Check misconception patterns first.
  let misconception: MoveDetection['misconception'] = null;
  for (const m of concept.misconceptions) {
    if (lower.includes(m.pattern.toLowerCase())) {
      misconception = m;
      break;
    }
  }

  const matchedKeywords = new Set<string>();
  for (const kw of concept.keywords) {
    if (lower.includes(kw.toLowerCase())) matchedKeywords.add(kw);
  }
  for (const cp of customPhrases) {
    if (cp.trim() && lower.includes(cp.trim().toLowerCase())) {
      matchedKeywords.add(cp.trim());
    }
  }

  const movesDetected: ReasoningMove[] = [];
  for (const rule of MOVE_PATTERNS) {
    if (rule.pattern.test(cleaned)) movesDetected.push(rule.move);
  }

  let confidence: MoveDetection['confidence'];
  if (misconception) {
    confidence = 'misconception';
  } else if (wordCount < 6) {
    confidence = 'vague';
  } else if (matchedKeywords.size >= 2 && movesDetected.length >= 2) {
    confidence = 'on-track';
  } else {
    confidence = 'partly';
  }

  return {
    movesDetected,
    matchedKeywords: Array.from(matchedKeywords),
    misconception,
    confidence,
    wordCount
  };
}

export function selectNextSocraticStep(params: {
  answer: string;
  concept: KitConcept;
  seed: KitSeedQuestion;
  mode: 'practice' | 'mock' | 'review';
  probeIndex: number;
  hintsUsed: number;
  customPhrases?: string[];
}): SocraticStepResult {
  const { answer, concept, seed, mode, probeIndex, hintsUsed, customPhrases = [] } = params;
  const detection = detectMoves(answer, concept, customPhrases);
  const kwText =
    detection.matchedKeywords.length > 0
      ? detection.matchedKeywords.slice(0, 3).map((k) => `"${k}"`).join(', ')
      : 'no concept keywords yet';

  // 1. Known misconception -> targeted probe immediately
  if (detection.misconception) {
    return {
      branch: 'misconception',
      nextQuestion: detection.misconception.probe,
      why: `Matched a common misconception (${detection.misconception.label}) via "${detection.misconception.pattern}".`,
      moveUsed: 'misconception',
      isHint: false,
      detection
    };
  }

  // 2. Very short / vague answer -> ask to define (or offer hint in practice mode)
  if (detection.confidence === 'vague') {
    if (mode === 'practice' && hintsUsed < concept.hints.length) {
      return {
        branch: 'hint',
        nextQuestion: concept.hints[hintsUsed],
        why: `Your answer was very brief (${detection.wordCount} word(s)) — offering a nudge question.`,
        moveUsed: 'hint',
        isHint: true,
        hintIndexUsed: hintsUsed,
        detection
      };
    }
    const defineProbe = seed.probeLadder.find((p) => p.move === 'define') ?? seed.probeLadder[0];
    return {
      branch: 'define',
      nextQuestion: defineProbe
        ? defineProbe.question
        : `Start by defining the key quantity or assumption in "${seed.title}".`,
      why: `Your answer was brief (${detection.wordCount} word(s)) — asking you to define the starting point first.`,
      moveUsed: 'define',
      isHint: false,
      detection
    };
  }

  // 3. On track -> push one level up (next unused probe or transfer question)
  if (detection.confidence === 'on-track') {
    const nextProbe = seed.probeLadder[probeIndex];
    if (nextProbe) {
      return {
        branch: 'level-up',
        nextQuestion: nextProbe.question,
        why: `Strong footing — detected ${kwText} and reasoning move(s): ${detection.movesDetected.join(', ')}. Pushing with a ${nextProbe.move} probe.`,
        moveUsed: nextProbe.move,
        isHint: false,
        detection
      };
    }
    return {
      branch: 'complete',
      nextQuestion: seed.transferQuestion,
      why: `You covered the probe ladder (matched ${kwText}). Trying one transfer question to finish the round.`,
      moveUsed: 'connect',
      isHint: false,
      detection
    };
  }

  // 4. Partly there -> offer a hint in practice mode if no keywords matched, else next probe
  if (mode === 'practice' && detection.matchedKeywords.length === 0 && hintsUsed < concept.hints.length) {
    return {
      branch: 'hint',
      nextQuestion: concept.hints[hintsUsed],
      why: `No core terms for "${concept.label}" detected yet — offering nudge question ${hintsUsed + 1} of ${concept.hints.length}.`,
      moveUsed: 'hint',
      isHint: true,
      hintIndexUsed: hintsUsed,
      detection
    };
  }

  const probe = seed.probeLadder[probeIndex] ?? seed.probeLadder[seed.probeLadder.length - 1];
  if (probe) {
    return {
      branch: 'probe',
      nextQuestion: probe.question,
      why: `Partly there (matched ${kwText}). Probing deeper with a ${probe.move} question.`,
      moveUsed: probe.move,
      isHint: false,
      detection
    };
  }

  return {
    branch: 'complete',
    nextQuestion: seed.transferQuestion,
    why: 'All probes completed — try the transfer question and review the conditions checklist.',
    moveUsed: 'connect',
    isHint: false,
    detection
  };
}

/** Update per-concept mastery level & next review date (3 / 10 days). */
export function updateConceptMastery(
  existing: SocraticConceptState[],
  kit: CourseKit,
  conceptId: string,
  outcome: { demonstratedMoves: string[]; hintsUsed: number; todayIso?: string }
): SocraticConceptState[] {
  const today = outcome.todayIso ?? new Date().toISOString().slice(0, 10);
  const current = existing.find((s) => s.conceptId === conceptId);
  const prevLevel = current?.level ?? 0;

  let nextLevel: 0 | 1 | 2 | 3 = prevLevel;
  if (outcome.demonstratedMoves.length >= 2 && outcome.hintsUsed === 0) {
    nextLevel = Math.min(3, prevLevel + 1) as 0 | 1 | 2 | 3;
  } else if (outcome.demonstratedMoves.length === 0 && outcome.hintsUsed >= 2) {
    nextLevel = Math.max(0, prevLevel - 1) as 0 | 1 | 2 | 3;
  }

  const daysAhead = nextLevel >= 2 ? 10 : 3;
  const updated: SocraticConceptState = {
    conceptId,
    kitId: kit.id,
    level: nextLevel,
    lastPracticedAt: today,
    nextReviewDate: addDaysIso(today, daysAhead),
    customLexicon: current?.customLexicon ?? []
  };

  if (!current) return [...existing, updated];
  return existing.map((s) => (s.conceptId === conceptId ? updated : s));
}

/** Record a student's own phrasing ("I meant that") locally against a concept. */
export function addCustomLexiconPhrase(
  existing: SocraticConceptState[],
  kit: CourseKit,
  conceptId: string,
  phrase: string,
  todayIso: string = new Date().toISOString().slice(0, 10)
): SocraticConceptState[] {
  const cleaned = phrase.trim().toLowerCase();
  if (cleaned.length < 2) return existing;

  const current = existing.find((s) => s.conceptId === conceptId);
  if (!current) {
    return [
      ...existing,
      {
        conceptId,
        kitId: kit.id,
        level: 0,
        lastPracticedAt: todayIso,
        nextReviewDate: addDaysIso(todayIso, 3),
        customLexicon: [cleaned]
      }
    ];
  }
  const existingPhrases = current.customLexicon ?? [];
  if (existingPhrases.includes(cleaned)) return existing;
  return existing.map((s) =>
    s.conceptId === conceptId
      ? { ...s, customLexicon: [...existingPhrases, cleaned].slice(0, 20) }
      : s
  );
}

/** Pick the weakest or due concept in a kit ("surprise me" / spaced review). */
export function pickWeakestDueConcept(
  kit: CourseKit,
  progress: SocraticConceptState[],
  todayIso: string = new Date().toISOString().slice(0, 10)
): KitConcept {
  const scored = kit.concepts.map((concept) => {
    const state = progress.find((p) => p.conceptId === concept.id);
    const level = state?.level ?? 0;
    const isDue = !state || state.nextReviewDate <= todayIso;
    return { concept, level, isDue };
  });
  scored.sort((a, b) => {
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    return a.level - b.level;
  });
  return scored[0]?.concept ?? kit.concepts[0];
}
