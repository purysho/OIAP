export interface InterviewQuestion {
  id: string;
  playbookId: string;
  title: string;
  difficulty: 'Foundation' | 'Core' | 'Stretch';
  suggestedMinutes: number;
  prompt: string;
  hint: string;
  extension: string;
}

/**
 * Original, non-confidential thinking-aloud prompts for formative interview practice.
 * Never claims to reproduce real Oxford or Cambridge interview questions.
 */
export const INTERVIEW_QUESTION_BANK: InterviewQuestion[] = [
  // Mathematics and statistics (pb-maths)
  {
    id: 'iq-maths-1',
    playbookId: 'pb-maths',
    title: 'Factorials ending in zeros',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'How many trailing zeros does 100! have when written in base 10? Explain how you know you have not missed or double-counted any.',
    hint: 'Each trailing zero comes from a factor of 10 = 2 × 5. Which prime factor is rarer?',
    extension: 'Can you generalise this to the number of trailing zeros in n! written in base 12?'
  },
  {
    id: 'iq-maths-2',
    playbookId: 'pb-maths',
    title: 'Sketching x^(1/x)',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'Without a calculator, sketch y = x^(1/x) for x > 0. Identify its behaviour near 0, its maximum, and its limit as x → ∞.',
    hint: 'Take natural logarithms first: ln(y) = ln(x) / x.',
    extension: 'Use your sketch to compare 3^4 and 4^3, and more generally π^e versus e^π.'
  },
  {
    id: 'iq-maths-3',
    playbookId: 'pb-maths',
    title: 'Fair dice average vs median',
    difficulty: 'Core',
    suggestedMinutes: 10,
    prompt: 'You roll a fair six-sided die repeatedly and record the running mean. Intuitively, does the sum of rolls stay close to its expected value?',
    hint: 'Distinguish between the variance of the mean and the variance of the sum.',
    extension: 'What happens to the probability that two independent players have the exact same number of heads after n fair coin tosses as n grows?'
  },
  {
    id: 'iq-maths-4',
    playbookId: 'pb-maths',
    title: 'Infinite chessboard tiling',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'Remove two opposite corners from an 8×8 chessboard. Can the remaining 62 squares be tiled by 2×1 dominoes? What if you remove one black and one white square anywhere?',
    hint: 'Think about invariants—what stays fixed every time you place a single domino?',
    extension: 'What about tiling a 10×10 board with 4×1 straight tetrominoes?'
  },

  // Computer science (pb-cs)
  {
    id: 'iq-cs-1',
    playbookId: 'pb-cs',
    title: 'Finding a heavy coin',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'You have 9 identical-looking coins; one is slightly heavier. Using a balance scale, what is the fewest weighings guaranteed to find it?',
    hint: 'Each weighing has three outcomes, not two.',
    extension: 'How many weighings are needed for 3^k coins? What if you do not know whether the odd coin is heavier or lighter?'
  },
  {
    id: 'iq-cs-2',
    playbookId: 'pb-cs',
    title: 'Sorting with two stacks',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'You are given numbers arriving one by one and can only push them onto a stack and pop to output. Which permutations of 1, 2, 3 cannot be produced?',
    hint: 'Try tracing every sequence of push and pop operations for three items.',
    extension: 'For general n, can you state a forbidden three-element pattern that prevents stack sorting?'
  },
  {
    id: 'iq-cs-3',
    playbookId: 'pb-cs',
    title: 'Designing a fair queue',
    difficulty: 'Core',
    suggestedMinutes: 10,
    prompt: 'A café has one barista taking orders that range from 30 seconds to 10 minutes. Compare first-come-first-served with shortest-job-first.',
    hint: 'State clearly what metric you are optimising—average wait time or worst-case wait time?',
    extension: 'How would you modify shortest-job-first so a 10-minute order is never starved indefinitely?'
  },
  {
    id: 'iq-cs-4',
    playbookId: 'pb-cs',
    title: 'Graph colouring timetable',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'A school wants to schedule exams so no student has two exams at once. How would you model this as a graph and find a valid schedule?',
    hint: 'What should represent a vertex, and when should two vertices share an edge?',
    extension: 'Why is a greedy colouring order sometimes wasteful, and can you construct an example where it uses more slots than needed?'
  },

  // Engineering (pb-eng)
  {
    id: 'iq-eng-1',
    playbookId: 'pb-eng',
    title: 'Floating ice cube',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'An ice cube floats in a glass of pure water filled right to the brim. Does the water level rise, fall, or stay the same as it melts?',
    hint: 'Compare the volume of water displaced by the ice with the volume of water produced when it melts.',
    extension: 'What changes if the ice cube contains a trapped steel ball bearing, or floats in salty seawater?'
  },
  {
    id: 'iq-eng-2',
    playbookId: 'pb-eng',
    title: 'Estimating city power demand',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'Estimate the total electrical power used by a city of 1 million people at 7pm on a winter evening. State every assumption clearly.',
    hint: 'Start with a single household, then add lighting, transport, and commercial load.',
    extension: 'Which single assumption creates the widest uncertainty in your estimate, and how would you check it quickly?'
  },
  {
    id: 'iq-eng-3',
    playbookId: 'pb-eng',
    title: 'Bending a ruler',
    difficulty: 'Core',
    suggestedMinutes: 10,
    prompt: 'Why is a plastic ruler much easier to bend flat than edgeways, and how does this idea explain the shape of an I-beam?',
    hint: 'Consider how far material lies from the neutral bending axis.',
    extension: 'If you double the height of a rectangular beam while keeping width fixed, roughly how does its bending stiffness change?'
  },
  {
    id: 'iq-eng-4',
    playbookId: 'pb-eng',
    title: 'Boiling water on a mountain',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'Why does boiling pasta take longer at high altitude, and how does a pressure cooker solve the problem?',
    hint: 'Connect ambient air pressure to the temperature at which water boils.',
    extension: 'What safety trade-offs and material stresses must an engineer account for in the lid seal?'
  },

  // Economics and management (pb-econ)
  {
    id: 'iq-econ-1',
    playbookId: 'pb-econ',
    title: 'Should buses be free?',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'A city proposes making all public buses free to cut traffic congestion. What arguments support this, and what unintended effects could arise?',
    hint: 'Ask who currently drives and whether fare price is the main barrier.',
    extension: 'Compare free buses with a congestion charge whose revenue funds faster bus lanes.'
  },
  {
    id: 'iq-econ-2',
    playbookId: 'pb-econ',
    title: 'Why are concert tickets resold?',
    difficulty: 'Core',
    suggestedMinutes: 10,
    prompt: 'If a pop star sells out an arena in 2 minutes and tickets immediately resell at triple the price, why did the organiser not charge more initially?',
    hint: 'Think beyond single-concert profit—consider brand loyalty, fairness norms, and future demand.',
    extension: 'Would banning resale eliminate the shortage, or shift it to another form of rationing?'
  },
  {
    id: 'iq-econ-3',
    playbookId: 'pb-econ',
    title: 'Measuring school quality',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'A government ranks schools purely by average exam score and rewards the top 10%. What problems does this incentive create?',
    hint: 'Separate school value-added from student intake and selection effects.',
    extension: 'How would you design a fairer evaluation metric without making it impossible to verify?'
  },
  {
    id: 'iq-econ-4',
    playbookId: 'pb-econ',
    title: 'Automation and wages',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'Does labour-saving technology always reduce total employment in an economy? Walk through both short-run and long-run channels.',
    hint: 'Distinguish between tasks displaced, prices falling, and complementary new roles created.',
    extension: 'Which groups bear the adjustment cost, and how do policy choices affect inequality?'
  },

  // Law (pb-law)
  {
    id: 'iq-law-1',
    playbookId: 'pb-law',
    title: 'No vehicles in the park',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'A sign reads "No vehicles in the park." Should an ambulance, a child’s bicycle, or a statue of a historic tank be allowed?',
    hint: 'Separate the literal wording of a rule from its underlying purpose.',
    extension: 'How would you redraft the rule so it is clear enough to enforce yet fair in emergencies?'
  },
  {
    id: 'iq-law-2',
    playbookId: 'pb-law',
    title: 'Keeping a promise under surprise',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'A neighbour agrees to fix your leaking roof for £200, discovers unexpected rot, and says they will stop unless paid £500. Should the law enforce the new agreement?',
    hint: 'Weigh certainty of bargains against genuine changes in circumstances and fairness.',
    extension: 'Does your answer change if the neighbour simply had a better-paid job elsewhere?'
  },
  {
    id: 'iq-law-3',
    playbookId: 'pb-law',
    title: 'Strict liability vs fault',
    difficulty: 'Core',
    suggestedMinutes: 10,
    prompt: 'When a cyclist hits a pedestrian, should compensation require proving carelessness, or should the cyclist pay regardless of fault?',
    hint: 'Consider deterrence, fairness, and how people insure against accidents.',
    extension: 'Why might the law apply a different standard to a commercial factory storing toxic chemicals?'
  },
  {
    id: 'iq-law-4',
    playbookId: 'pb-law',
    title: 'Free speech vs privacy',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'A newspaper plans to publish private medical details of a public official. What criteria should a court use to decide whether to allow publication?',
    hint: 'Distinguish what the public is curious about from what serves the public interest.',
    extension: 'How should the rule adapt when the official resigns before publication?'
  },

  // Medicine and related routes (pb-med)
  {
    id: 'iq-med-1',
    playbookId: 'pb-med',
    title: 'Why do we get a fever?',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'If a high temperature feels miserable and uses energy, why has evolution preserved fever as a response to infection?',
    hint: 'Think about how both pathogens and host immune cells respond to higher temperatures.',
    extension: 'When might lowering a fever help a patient, and when might leaving it alone be reasonable?'
  },
  {
    id: 'iq-med-2',
    playbookId: 'pb-med',
    title: 'False positives in screening',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'A screening test is 99% accurate for a rare disease affecting 1 in 1,000 people. If someone tests positive, are they likely to have the disease?',
    hint: 'Work with a concrete population of 10,000 people rather than percentages alone.',
    extension: 'Why might screening everyone for a rare disease cause harm even when the test itself is painless?'
  },
  {
    id: 'iq-med-3',
    playbookId: 'pb-med',
    title: 'Allocating one spare ventilator',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'Two patients urgently need the last ventilator. What ethical principles should guide a hospital’s decision, and what should not?',
    hint: 'Compare utilitarian benefit, clinical urgency, fairness, and transparent process.',
    extension: 'How does having a written triage policy before a crisis differ from deciding ad hoc at the bedside?'
  },
  {
    id: 'iq-med-4',
    playbookId: 'pb-med',
    title: 'Placebo and trial design',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'Why are clinical trials randomised and double-blinded? When would giving a placebo group no active treatment be unethical?',
    hint: 'Separate natural recovery, expectation effects, and observer bias.',
    extension: 'How do researchers test a new cancer drug when an effective standard therapy already exists?'
  },

  // History, classics, archaeology & humanities (pb-hum)
  {
    id: 'iq-hum-1',
    playbookId: 'pb-hum',
    title: 'What makes a source reliable?',
    difficulty: 'Foundation',
    suggestedMinutes: 8,
    prompt: 'You find a diary written by a wealthy merchant during a famine. Is it a reliable source for historians? Explain what it can and cannot tell you.',
    hint: 'Ask who wrote it, for what audience, and what experiences are absent from the page.',
    extension: 'How can a heavily biased source still be extremely valuable evidence?'
  },
  {
    id: 'iq-hum-2',
    playbookId: 'pb-hum',
    title: 'Why do empires fall?',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'Historians often debate whether major empires collapse from internal strain or external shocks. How would you test those explanations against each other?',
    hint: 'Look at the interaction between structural weakness and immediate triggers.',
    extension: 'What does comparing two different regions or centuries reveal that a single case study cannot?'
  },
  {
    id: 'iq-hum-3',
    playbookId: 'pb-hum',
    title: 'Preserving or returning artefacts',
    difficulty: 'Core',
    suggestedMinutes: 12,
    prompt: 'Should ancient artefacts held in major global museums be returned to their countries of origin? Build the strongest argument for both sides.',
    hint: 'Consider provenance, public access, conservation capacity, and cultural identity.',
    extension: 'Are there middle-ground arrangements beyond an all-or-nothing choice?'
  },
  {
    id: 'iq-hum-4',
    playbookId: 'pb-hum',
    title: 'Change vs continuity',
    difficulty: 'Stretch',
    suggestedMinutes: 15,
    prompt: 'Think of a historical event often labelled a "revolution". What stayed surprisingly unchanged for ordinary people five years later?',
    hint: 'Look beyond political headlines to daily economic, legal, or social structures.',
    extension: 'When does a label like "revolution" clarify understanding, and when does it mislead?'
  }
];
