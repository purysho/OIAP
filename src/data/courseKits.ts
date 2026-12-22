import { CourseRule } from '../types';

export type ReasoningMove =
  | 'define'
  | 'justify'
  | 'boundary'
  | 'perturb'
  | 'estimate'
  | 'connect'
  | 'counterexample'
  | 'structure';

export type KitDepth = 'Flagship' | 'Standard' | 'Engine-only';

export interface KitConcept {
  id: string;
  label: string;
  summary: string;
  keywords: string[];
  misconceptions: {
    pattern: string;
    label: string;
    probe: string;
  }[];
  hints: string[]; // Always nudging questions, never answers
  conditionsChecklist: string[]; // What a strong answer meets (not a model answer)
}

export interface KitSeedQuestion {
  id: string;
  conceptId: string;
  title: string;
  prompt: string;
  difficulty: 'Foundation' | 'Core' | 'Stretch';
  objectionCard: string; // "A critic would say X — respond"
  probeLadder: {
    move: ReasoningMove;
    question: string;
  }[];
  transferQuestion: string;
}

export interface CourseKit {
  id: string;
  playbookId: string;
  family: string;
  depth: KitDepth;
  lastReviewed: string;
  concepts: KitConcept[];
  seeds: KitSeedQuestion[];
}

export interface CourseKitSummary {
  kitId: string | null;
  playbookId: string;
  family: string;
  depth: KitDepth;
  conceptCount: number;
  seedCount: number;
  lastReviewed: string;
  label: string;
}

/**
 * Curated, original Socratic course kits.
 * Never reproduces real Oxford or Cambridge interview questions.
 * All hints are questions and nudges, never model answers.
 */
export const COURSE_KITS: CourseKit[] = [
  {
    id: 'kit-eng',
    playbookId: 'pb-eng',
    family: 'Engineering & Physical Sciences',
    depth: 'Flagship',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'eng-conservation',
        label: 'Conservation & equilibrium',
        summary: 'Tracking energy, mass, momentum or buoyancy before algebra.',
        keywords: ['conserve', 'conservation', 'energy', 'momentum', 'balance', 'equilibrium', 'buoyancy', 'displaced', 'weight', 'mass', 'force', 'net force'],
        misconceptions: [
          { pattern: 'heavier falls faster', label: 'Mass confusion in free fall', probe: 'In a vacuum, what cancels out when you equate gravitational force with m × a?' },
          { pattern: 'ice is bigger', label: 'Volume vs mass confusion', probe: 'When ice melts, does its mass change or only its density and volume?' },
          { pattern: 'level rises', label: 'Floating displacement slip', probe: 'How much liquid weight does a floating object displace compared with its own weight?' }
        ],
        hints: [
          'What physical quantity stays unchanged before and after the event?',
          'Draw a quick free-body picture mentally: which two forces must cancel if nothing accelerates?'
        ],
        conditionsChecklist: [
          'Names the conserved quantity or equilibrium condition explicitly',
          'Separates mass/weight from volume/density',
          'Checks a limiting or boundary case (e.g. zero density or very large mass)'
        ]
      },
      {
        id: 'eng-scaling',
        label: 'Scaling & dimensional reasoning',
        summary: 'How outputs change when length, area, speed or load doubles.',
        keywords: ['scale', 'scaling', 'double', 'square', 'cube', 'ratio', 'dimension', 'unit', 'units', 'proportional', 'order of magnitude', 'area', 'volume'],
        misconceptions: [
          { pattern: 'linearly with size', label: 'Assuming linear scaling', probe: 'If you double every edge length, how do area and volume change relative to each other?' }
        ],
        hints: [
          'What are the units of every term on both sides of your relation?',
          'If you double the characteristic length L, what power of L multiplies this quantity?'
        ],
        conditionsChecklist: [
          'Checks units or dimensions before accepting a formula',
          'Distinguishes linear, area (L²) and volume (L³) scaling',
          'Identifies which term dominates at very small or very large scale'
        ]
      },
      {
        id: 'eng-estimation',
        label: 'Fermi estimation & assumptions',
        summary: 'Building transparent order-of-magnitude estimates with stated bounds.',
        keywords: ['assume', 'assumption', 'estimate', 'roughly', 'about', 'household', 'per person', 'factor of', 'uncertainty', 'range', 'bound', 'kilowatt', 'megawatt'],
        misconceptions: [
          { pattern: 'exact answer', label: 'False precision', probe: 'Which assumption moves your answer by a factor of 2 or more, making extra decimal places meaningless?' }
        ],
        hints: [
          'Can you break the big number into two or three smaller numbers you actually know?',
          'Which single assumption contributes the widest uncertainty?'
        ],
        conditionsChecklist: [
          'States every assumption explicitly with units',
          'Checks whether the final order of magnitude feels physically plausible',
          'Names the assumption with the largest uncertainty and a sanity check'
        ]
      },
      {
        id: 'eng-feedback',
        label: 'Dynamics, damping & stability',
        summary: 'Whether a small nudge grows, decays or oscillates.',
        keywords: ['oscillate', 'damping', 'stable', 'unstable', 'perturbation', 'feedback', 'restore', 'spring', 'frequency', 'friction', 'drag', 'steady state'],
        misconceptions: [
          { pattern: 'stops immediately', label: 'Ignoring inertia', probe: 'If velocity is non-zero when it reaches equilibrium, what carries it past that point?' }
        ],
        hints: [
          'If you nudge the system slightly away from equilibrium, does the net force push back or pull further away?',
          'What happens to the motion if friction or drag approaches zero?'
        ],
        conditionsChecklist: [
          'Distinguishes restoring vs destabilising feedback',
          'Considers limiting cases (zero damping vs heavy damping)',
          'Links energy loss to decay in amplitude'
        ]
      },
      {
        id: 'eng-materials',
        label: 'Stiffness, stress & failure modes',
        summary: 'Comparing tension, compression, bending and buckling.',
        keywords: ['stress', 'strain', 'tension', 'compression', 'bending', 'buckle', 'buckling', 'stiff', 'beam', 'cross-section', 'torque', 'moment'],
        misconceptions: [
          { pattern: 'solid is always stronger', label: 'Ignoring geometry in bending', probe: 'Where does the highest bending stress live in a beam — at the centreline or at the outer faces?' }
        ],
        hints: [
          'Is this member mainly under tension, compression or bending?',
          'How would a hollow tube compare with a solid rod of the same mass?'
        ],
        conditionsChecklist: [
          'Identifies the primary loading mode (tension/compression/bending)',
          'Distinguishes stiffness from strength',
          'Explains why geometry (e.g. hollow vs solid) matters'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-eng-1',
        conceptId: 'eng-conservation',
        title: 'Melting ice with a trapped weight',
        difficulty: 'Foundation',
        prompt: 'An ice cube with a small steel bearing frozen inside floats in a glass of water filled to the brim. What happens to the water level when the ice melts and the bearing sinks?',
        objectionCard: 'A critic says: "The total mass inside the glass never changed, so the water level cannot change." Respond.',
        probeLadder: [
          { move: 'define', question: 'While the bearing is still trapped in ice, what volume of water is being displaced?' },
          { move: 'justify', question: 'Compare the density of steel with water: does sinking displace more or less volume than floating?' },
          { move: 'boundary', question: 'Imagine replacing the steel bearing with a tiny featherweight speck — then a very dense lead ball. What happens in each extreme?' },
          { move: 'perturb', question: 'What if the water were salty instead of fresh?' }
        ],
        transferQuestion: 'Why does a submarine adjust its buoyancy with ballast tanks rather than changing its outer volume?'
      },
      {
        id: 'seed-eng-2',
        conceptId: 'eng-estimation',
        title: 'Winter evening demand for a city',
        difficulty: 'Core',
        prompt: 'Estimate the electrical power needed by a city of 1 million people at 7pm on a winter evening. Talk through every assumption.',
        objectionCard: 'A critic says: "You forgot industrial and transport loads, so your estimate is useless." How do you judge whether those terms change the order of magnitude?',
        probeLadder: [
          { move: 'define', question: 'What units are you working in — energy (kWh) or power (kW)?' },
          { move: 'estimate', question: 'Start with one typical household at 7pm. Which two appliances dominate?' },
          { move: 'perturb', question: 'If half the homes switched to electric heat pumps tomorrow, how does your estimate move?' },
          { move: 'boundary', question: 'What sanity check against a known power station output could confirm your order of magnitude?' }
        ],
        transferQuestion: 'How would your estimate method change for a hot summer afternoon instead of a winter evening?'
      }
    ]
  },
  {
    id: 'kit-maths',
    playbookId: 'pb-maths',
    family: 'Mathematics and statistics',
    depth: 'Flagship',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'maths-invariant',
        label: 'Invariants & parity',
        summary: 'Finding quantities that never change under an allowed step.',
        keywords: ['invariant', 'parity', 'even', 'odd', 'black', 'white', 'modulo', 'mod', 'colour', 'coloring', 'sum', 'stays the same', 'unchanged'],
        misconceptions: [
          { pattern: 'count is even', label: 'Necessary vs sufficient confusion', probe: 'Having an even number of squares is necessary — why is it not sufficient by itself?' }
        ],
        hints: [
          'Pick one quantity and watch what happens to it each time you perform a single allowed move.',
          'Does the starting configuration match the target configuration under that quantity?'
        ],
        conditionsChecklist: [
          'Defines the invariant precisely',
          'Shows every allowed move preserves (or predicts) the invariant',
          'Distinguishes a necessary condition from a sufficient one'
        ]
      },
      {
        id: 'maths-calculus',
        label: 'Curve sketching & asymptotics',
        summary: 'Extracting turning points, limits and behaviour near singularities.',
        keywords: ['log', 'ln', 'derivative', 'differentiate', 'maximum', 'minimum', 'stationary', 'limit', 'infinity', 'asymptote', 'tends to', 'increasing', 'decreasing', 'zero'],
        misconceptions: [
          { pattern: '0^0 is 0', label: 'Uncritical limit evaluation', probe: 'Rewrite x^(1/x) as exp(ln(x)/x). Where does ln(x)/x head as x → 0+?' }
        ],
        hints: [
          'Would taking natural logarithms turn an awkward power into a quotient you can differentiate?',
          'What happens as x approaches 0 from the right, and separately as x → ∞?'
        ],
        conditionsChecklist: [
          'Checks domain, positivity and continuity first',
          'Finds and classifies stationary points cleanly',
          'States both boundary limits (near 0 and at infinity)'
        ]
      },
      {
        id: 'maths-proof',
        label: 'Proof structure & edge cases',
        summary: 'Building airtight logical steps, checking quantifiers and counterexamples.',
        keywords: ['suppose', 'assume', 'contradiction', 'induction', 'base case', 'counterexample', 'if and only if', 'necessary', 'sufficient', 'for all', 'exists', 'therefore', 'prove'],
        misconceptions: [
          { pattern: 'works for a few', label: 'Generalising from examples', probe: 'Three examples build intuition — what logical step covers infinitely many cases at once?' }
        ],
        hints: [
          'Test the smallest possible case first (n = 0, 1 or 2). Does your statement still hold?',
          'If your claim were false, what would the simplest counterexample look like?'
        ],
        conditionsChecklist: [
          'States assumptions and quantifiers explicitly',
          'Checks base or edge cases',
          'Avoids hidden division by zero or unstated assumptions'
        ]
      },
      {
        id: 'maths-prob',
        label: 'Probability & expectation',
        summary: 'Separating expected value, variance, independence and conditioning.',
        keywords: ['expectation', 'expected', 'variance', 'independent', 'conditional', 'mean', 'median', 'distribution', 'probability', 'given that', 'random', 'converge'],
        misconceptions: [
          { pattern: 'sum stays close', label: 'Law of large numbers slip', probe: 'Does the standard deviation of a sum of n dice shrink or grow as n gets larger?' }
        ],
        hints: [
          'Compare the scaling of the sample mean (divided by n) with the scaling of the raw sum.',
          'Are these events truly independent, or does one change the probability of the next?'
        ],
        conditionsChecklist: [
          'Distinguishes the mean from the sum as n grows',
          'Checks independence before multiplying probabilities',
          'States the sample space or conditioning event clearly'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-maths-1',
        conceptId: 'maths-calculus',
        title: 'Comparing π^e and e^π without a calculator',
        difficulty: 'Core',
        prompt: 'Without a calculator, explain which is larger: π^e or e^π, and how you could be completely sure.',
        objectionCard: 'A critic says: "You only checked the derivative at one point — how do you know there is no second turning point further along?" Respond.',
        probeLadder: [
          { move: 'define', question: 'What single function of x lets you compare a^b and b^a by comparing f(a) with f(b)?' },
          { move: 'justify', question: 'Differentiate ln(x)/x. Where is it strictly positive and where is it strictly negative?' },
          { move: 'boundary', question: 'What happens to your function as x → 0+ and as x → ∞?' },
          { move: 'counterexample', question: 'Does the same ordering hold for 2^3 versus 3^2? Why or why not?' }
        ],
        transferQuestion: 'For which pairs of positive numbers a < b is it true that a^b > b^a?'
      },
      {
        id: 'seed-maths-2',
        conceptId: 'maths-invariant',
        title: 'Removing squares from a board',
        difficulty: 'Stretch',
        prompt: 'You remove one black square and one white square from an 8×8 chessboard. Can the remaining 62 squares always be tiled by 2×1 dominoes?',
        objectionCard: 'A critic says: "Your proof shows the colours balance, but doesn’t that only prove it might work?" Respond.',
        probeLadder: [
          { move: 'define', question: 'What is the difference between proving impossibility and proving existence?' },
          { move: 'justify', question: 'If you draw a single closed cycle visiting every square once, what happens when you cut it at two differently coloured squares?' },
          { move: 'boundary', question: 'Does your argument still work on a 6×6 board? On a 7×7 board?' },
          { move: 'perturb', question: 'What if you remove two black squares and two white squares instead?' }
        ],
        transferQuestion: 'Can you state a necessary condition for tiling a 10×10 board with 4×1 straight tiles?'
      }
    ]
  },
  {
    id: 'kit-econ',
    playbookId: 'pb-econ',
    family: 'Economics and management',
    depth: 'Flagship',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'econ-incentives',
        label: 'Incentives & trade-offs',
        summary: 'Opportunity cost, marginal decisions and unintended responses.',
        keywords: ['incentive', 'opportunity cost', 'marginal', 'trade-off', 'tradeoff', 'substitute', 'elasticity', 'unintended', 'price', 'cost', 'benefit'],
        misconceptions: [
          { pattern: 'people will just pay', label: 'Ignoring behavioural response', probe: 'If a tax or cap changes the price, how might buyers or suppliers adjust their behaviour?' }
        ],
        hints: [
          'What is the next best alternative given up here?',
          'Who bears the cost in practice — is it the same group the rule targets?'
        ],
        conditionsChecklist: [
          'Identifies opportunity cost and marginal trade-off',
          'Predicts at least one realistic behavioural response or substitution',
          'Separates intended goal from likely side effect'
        ]
      },
      {
        id: 'econ-causality',
        label: 'Correlation vs causation',
        summary: 'Confounders, reverse causality and natural experiments.',
        keywords: ['correlation', 'causation', 'causal', 'confounder', 'reverse', 'selection', 'bias', 'experiment', 'control', 'counterfactual', 'data', 'evidence'],
        misconceptions: [
          { pattern: 'proves that', label: 'Overclaiming from observational data', probe: 'Could a third hidden variable be driving both series, or could the arrow point the other way?' }
        ],
        hints: [
          'What would the counterfactual look like — what would have happened without the policy?',
          'Name one plausible confounding factor that differs between the two groups.'
        ],
        conditionsChecklist: [
          'Distinguishes association from causal effect',
          'Names a plausible confounder or reverse-causality story',
          'Proposes a simple way to test or isolate the effect'
        ]
      },
      {
        id: 'econ-externalities',
        label: 'Market failure & distribution',
        summary: 'Externalities, public goods, incidence and equity vs efficiency.',
        keywords: ['externality', 'public good', 'monopoly', 'equity', 'efficiency', 'subsidy', 'tax', 'regulation', 'deadweight', 'distribution', 'poor', 'wealth'],
        misconceptions: [
          { pattern: 'ban it completely', label: 'Ignoring optimal level vs zero', probe: 'Is the socially desirable level of an activity with a negative externality always zero?' }
        ],
        hints: [
          'Separate the efficiency question (size of the pie) from the equity question (who gets what).',
          'Compare a price tool (tax/subsidy) with a quantity rule (cap/ban) here.'
        ],
        conditionsChecklist: [
          'Names the specific market failure (if any)',
          'Separates efficiency effects from distributional effects',
          'Compares two distinct policy instruments and their weaknesses'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-econ-1',
        conceptId: 'econ-incentives',
        title: 'Making city buses completely free',
        difficulty: 'Core',
        prompt: 'A city decides to make all public buses free to reduce traffic congestion. Walk through the trade-offs and likely side effects.',
        objectionCard: 'A critic says: "Free buses clearly help low-income commuters, so congestion doesn’t matter." How do you keep efficiency and equity separate?',
        probeLadder: [
          { move: 'define', question: 'Who pays for free buses if riders do not?' },
          { move: 'justify', question: 'Would new riders mainly come from cars, or from walking and cycling?' },
          { move: 'perturb', question: 'Compare spending the same budget on more frequent buses instead of zero fares.' },
          { move: 'boundary', question: 'What happens to service quality if buses become overcrowded at peak hours?' }
        ],
        transferQuestion: 'How would you test whether the policy actually reduced car trips rather than simply coinciding with higher fuel prices?'
      }
    ]
  },
  {
    id: 'kit-cs',
    playbookId: 'pb-cs',
    family: 'Computer science',
    depth: 'Standard',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'cs-complexity',
        label: 'Data structures & complexity',
        summary: 'Modelling problems cleanly and analysing worst-case vs average cost.',
        keywords: ['stack', 'queue', 'graph', 'vertex', 'edge', 'greedy', 'complexity', 'big o', 'log', 'worst case', 'average', 'starvation', 'fair', 'invariant'],
        misconceptions: [
          { pattern: 'greedy is always optimal', label: 'Greedy assumption', probe: 'Can you construct a tiny counterexample where choosing the locally best option traps you later?' }
        ],
        hints: [
          'State clearly which metric you are optimising: average wait, worst-case wait, or fairness?',
          'Try tracing the smallest tricky example by hand.'
        ],
        conditionsChecklist: [
          'Defines the model/data structure precisely',
          'States the metric being optimised',
          'Tests an edge case or counterexample'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-cs-1',
        conceptId: 'cs-complexity',
        title: 'Fairness in a single-barista queue',
        difficulty: 'Core',
        prompt: 'A café serves orders taking 30 seconds to 10 minutes with one barista. Compare first-come-first-served with shortest-job-first.',
        objectionCard: 'A critic says: "Shortest-job-first lowers average wait time, so it is unambiguously better." Respond.',
        probeLadder: [
          { move: 'define', question: 'What metric makes FCFS look better than SJF?' },
          { move: 'perturb', question: 'How could a constant stream of 30-second orders affect one 10-minute order?' },
          { move: 'structure', question: 'Design one simple rule change to prevent indefinite starvation.' }
        ],
        transferQuestion: 'Where does the same trade-off appear inside an operating system scheduler?'
      }
    ]
  },
  {
    id: 'kit-law',
    playbookId: 'pb-law',
    family: 'Law',
    depth: 'Standard',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'law-rules',
        label: 'Principles vs rigid rules',
        summary: 'Balancing certainty, discretion, precedent and hard edge cases.',
        keywords: ['rule', 'principle', 'precedent', 'certainty', 'discretion', 'exception', 'fairness', 'harm', 'intent', 'negligence', 'burden', 'distinguish', 'counterexample'],
        misconceptions: [
          { pattern: 'common sense tells us', label: 'Skipping legal principle', probe: 'How would you phrase that intuition as a rule a stranger could apply consistently tomorrow?' }
        ],
        hints: [
          'Push your rule to a borderline example: where does it stop feeling fair?',
          'Who should have the burden of proof when facts are unclear?'
        ],
        conditionsChecklist: [
          'States a clear general principle',
          'Tests the principle on a hard borderline case',
          'Weighs legal certainty against individual fairness'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-law-1',
        conceptId: 'law-rules',
        title: 'Strict rule vs flexible principle',
        difficulty: 'Core',
        prompt: 'A park rule says "No vehicles in the park." Should an ambulance, a child’s bicycle, or a mobility scooter be allowed? Justify a principled test.',
        objectionCard: 'A critic says: "Once you allow exceptions, the rule stops giving people certainty." Respond.',
        probeLadder: [
          { move: 'define', question: 'What purpose does the rule seem designed to protect?' },
          { move: 'boundary', question: 'Give one case that sits squarely inside your test and one that barely fails it.' },
          { move: 'justify', question: 'Who should decide the edge cases — a written list or a decision-maker?' }
        ],
        transferQuestion: 'How does this resemble the tension between strict statutory wording and purposive interpretation?'
      }
    ]
  },
  {
    id: 'kit-med',
    playbookId: 'pb-med',
    family: 'Medicine and related routes',
    depth: 'Standard',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'med-triage',
        label: 'Evidence, uncertainty & ethics',
        summary: 'Separating clinical evidence, patient autonomy, harm and fair allocation.',
        keywords: ['autonomy', 'consent', 'harm', 'benefit', 'triage', 'equity', 'evidence', 'placebo', 'bias', 'trial', 'confounder', 'uncertainty', 'risk'],
        misconceptions: [
          { pattern: 'always save the youngest', label: 'Single-principle shortcut', probe: 'Which competing ethical principle does that rule override, and when would you reconsider it?' }
        ],
        hints: [
          'Name the two values in tension before picking a side.',
          'What evidence would change your mind about this treatment?'
        ],
        conditionsChecklist: [
          'Names at least two competing ethical or scientific principles',
          'Acknowledges uncertainty in evidence or outcomes',
          'Considers the patient’s perspective alongside population benefit'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-med-1',
        conceptId: 'med-triage',
        title: 'Evaluating a surprising new treatment',
        difficulty: 'Core',
        prompt: 'A small observational study reports that patients taking a new supplement recover 20% faster than patients who did not. What questions do you ask before trusting it?',
        objectionCard: 'A critic says: "The supplement is harmless, so why wait for a bigger trial?" Respond.',
        probeLadder: [
          { move: 'define', question: 'What is the difference between an observational study and a randomised controlled trial?' },
          { move: 'justify', question: 'Name one way patients who chose the supplement might already differ from those who did not.' },
          { move: 'boundary', question: 'What opportunity cost exists even for a physically harmless treatment?' }
        ],
        transferQuestion: 'How would you explain a 20% relative risk reduction versus an absolute risk reduction to a patient?'
      }
    ]
  },
  {
    id: 'kit-hum',
    playbookId: 'pb-hum',
    family: 'History, classics, archaeology & humanities',
    depth: 'Standard',
    lastReviewed: '2026-12-22',
    concepts: [
      {
        id: 'hum-sources',
        label: 'Source criticism & causation',
        summary: 'Interrogating provenance, bias, silences and multi-factor explanation.',
        keywords: ['source', 'bias', 'author', 'audience', 'context', 'provenance', 'silence', 'missing', 'interpretation', 'evidence', 'cause', 'short-term', 'long-term', 'primary'],
        misconceptions: [
          { pattern: 'bias means it is useless', label: 'Dismissing biased sources', probe: 'If a source is clearly biased, what can it still tell a careful historian accurately?' }
        ],
        hints: [
          'Who wrote this, for whom, and what were they trying to achieve?',
          'Whose voice is completely missing from this record?'
        ],
        conditionsChecklist: [
          'Considers author, audience and purpose without discarding biased sources',
          'Notes what is absent or silenced in the evidence',
          'Weighs competing explanations rather than picking a single cause'
        ]
      }
    ],
    seeds: [
      {
        id: 'seed-hum-1',
        conceptId: 'hum-sources',
        title: 'Using a biased primary source',
        difficulty: 'Core',
        prompt: 'You find a diary written by a wealthy merchant during a crisis. A classmate says it is too biased to use as evidence. How do you respond?',
        objectionCard: 'A critic says: "If you only study elites, you are writing an incomplete history." How do you triangulate?',
        probeLadder: [
          { move: 'define', question: 'What is the difference between a source’s reliability for facts and its value for attitudes?' },
          { move: 'justify', question: 'What kinds of claims can this diary support well, and what claims can it not?' },
          { move: 'connect', question: 'What second type of evidence would you pair with it to test its perspective?' }
        ],
        transferQuestion: 'How does the same reasoning apply to reading a modern social-media archive 100 years from now?'
      }
    ]
  }
];

/** Map any of the 64 course routes to the best matching kit ID. */
export function resolvePlaybookIdForCourse(course: Pick<CourseRule, 'subjectFamily' | 'title'>): string {
  const f = `${course.subjectFamily} ${course.title}`.toLowerCase();
  if (/computer science|computing/.test(f)) return 'pb-cs';
  if (/mathematics|maths|statistics/.test(f)) return 'pb-maths';
  if (/engineering|physics|chemical|materials|earth|natural sciences|astronomy/.test(f)) return 'pb-eng';
  if (/economics|management|finance|ppe|land economy/.test(f)) return 'pb-econ';
  if (/\blaw\b|jurisprudence/.test(f)) return 'pb-law';
  if (/medicine|veterinary|biomedical|biochemistry|biological|psychology|neuroscience/.test(f)) return 'pb-med';
  return 'pb-hum';
}

export function getCourseKitByPlaybook(playbookId: string): CourseKit | undefined {
  return COURSE_KITS.find((k) => k.playbookId === playbookId);
}

/** Honest kit depth indicator per course route (never claims a kit that does not exist). */
export function getCourseKitSummary(course: Pick<CourseRule, 'subjectFamily' | 'title'>): CourseKitSummary {
  const playbookId = resolvePlaybookIdForCourse(course);
  const kit = getCourseKitByPlaybook(playbookId);
  if (!kit) {
    return {
      kitId: null,
      playbookId,
      family: course.subjectFamily,
      depth: 'Engine-only',
      conceptCount: 0,
      seedCount: 0,
      lastReviewed: '—',
      label: 'Engine-only — generic Socratic moves'
    };
  }
  return {
    kitId: kit.id,
    playbookId: kit.playbookId,
    family: kit.family,
    depth: kit.depth,
    conceptCount: kit.concepts.length,
    seedCount: kit.seeds.length,
    lastReviewed: kit.lastReviewed,
    label: `${kit.depth} kit · ${kit.concepts.length} concept(s)`
  };
}
