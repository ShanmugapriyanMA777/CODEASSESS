import {
  MasteryUnitMeta,
  QuickRevisionRow,
  SuggestedPlanPhase,
  TenWeekPlanItem,
} from './masteryGuideTypes';

export const MASTERY_UNITS: MasteryUnitMeta[] = [
  {
    id: 'unit-1',
    unitNumber: 1,
    title: 'Unit 1: Logical Reasoning',
    shortTitle: 'Logical Reasoning',
    subtitle: 'Part A: Deductive (Ch 1–6) & Part B: Inductive (Ch 7–12)',
    badge: '12 Chapters · Practice Set A',
    description:
      'Draw certain conclusions from given premises (Coding Logic, Directional Sense, Blood Relations, Objective Reasoning, Selection Tables, Puzzles) and spot rules from patterns (Series, Matrices, Classification, Alphabetic, Word Sequence, Data Sufficiency).',
    chapterRange: 'Chapters 1–12',
    route: '/student/aptitude/unit-1',
  },
  {
    id: 'unit-2',
    unitId: 'unit-2',
    unitNumber: 2,
    title: 'Unit 2: Quantitative Aptitude (Foundational)',
    shortTitle: 'Quant Foundational',
    subtitle: 'Part A: Basic Maths (Ch 13–16) & Part B: Applied Maths (Ch 17–19)',
    badge: '7 Chapters · Practice Set B1–B7',
    description:
      'Build rock-solid number sense (Divisibility, HCF & LCM, Factors & Cyclicity, Decimals, Indices & Surds) and master commercial arithmetic (Profit & Loss, Simple Interest, Compound Interest).',
    chapterRange: 'Chapters 13–19',
    route: '/student/aptitude/unit-2',
  } as MasteryUnitMeta & { unitId?: string },
  {
    id: 'unit-3',
    unitNumber: 3,
    title: 'Unit 3: Quantitative Aptitude (Moderate · Engg Math)',
    shortTitle: 'Engineering Maths',
    subtitle: 'Engineering Mathematics & Placement Core (Ch 20–24)',
    badge: '5 Chapters · Practice Set B8–B12',
    description:
      'Conquer higher-weightage placement topics that combine two or three concepts: Logarithms, Permutations & Combinations, Probability (including Bayes), Advanced Number System (Fermat, Euler, Wilson), and Percentage Analysis.',
    chapterRange: 'Chapters 20–24',
    route: '/student/aptitude/unit-3',
  },
];

export const GUIDE_OVERVIEW_STEPS = [
  'Concept and definitions: what the topic really tests.',
  'Core formulas and rules: the toolkit you must memorise.',
  'Seven worked examples: graded from basic to advanced, each solved step by step.',
  'Tricks and shortcuts: methods that save time in a timed test.',
  'Common traps: where students lose marks.',
];

export const SUGGESTED_STUDY_PLAN: SuggestedPlanPhase[] = [
  {
    phase: 'Foundation',
    duration: 'Weeks 1–2',
    focus: 'Unit 2 (number sense, HCF/LCM, profit, interest)',
  },
  {
    phase: 'Core skill',
    duration: 'Weeks 3–5',
    focus: 'Unit 3 (logs, P&C, probability, percentages)',
  },
  {
    phase: 'Reasoning',
    duration: 'Weeks 6–8',
    focus: 'Unit 1 (deductive and inductive reasoning)',
  },
  {
    phase: 'Mock tests',
    duration: 'Weeks 9–10',
    focus: 'Timed sectional tests, error log review',
  },
];

export const GOLDEN_RULES: string[] = [
  'Accuracy before speed in the first month; speed comes automatically with pattern familiarity.',
  'Keep an error log: write down every mistake and its reason (concept gap, calculation slip, misread).',
  'Learn squares up to 30, cubes up to 15, tables up to 20, and common fractions as percentages.',
  'Never spend more than 90 seconds on a single question in a real test; skip and return.',
  'Use elimination: in multiple-choice questions, options often let you reject answers without solving fully.',
];

export const FORMULA_SHEET_ROWS: QuickRevisionRow[] = [
  {
    no: 1,
    unitId: 'unit-2',
    topic: 'Divisibility',
    mainSkill: 'Rule-based factor testing without long division',
    trick: '11: alternate digit sum; 7: double last digit and subtract; 8: last three digits',
  },
  {
    no: 2,
    unitId: 'unit-2',
    topic: 'HCF and LCM',
    mainSkill: 'Prime factorisation, remainders and coinciding events',
    trick: 'HCF × LCM = product of two numbers; remainder problems use HCF of differences or LCM ± r',
  },
  {
    no: 3,
    unitId: 'unit-2',
    topic: 'Factors & Number Basics',
    mainSkill: 'Divisor count, factor sum, cyclicity & factorial zeros',
    trick: 'N = pᵃqᵇ: factors (a+1)(b+1); trailing zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ...',
  },
  {
    no: 4,
    unitId: 'unit-2',
    topic: 'Profit and loss',
    mainSkill: 'Cost price vs marked price multipliers & false weights',
    trick: 'SP = CP(100 ± %)/100; successive discount a + b − ab/100; same SP, ±x%: loss x²/100 %',
  },
  {
    no: 5,
    unitId: 'unit-2',
    topic: 'Simple interest',
    mainSkill: 'Linear interest & doubling/tripling rate-time balance',
    trick: 'SI = PRT/100; doubling when RT = 100',
  },
  {
    no: 6,
    unitId: 'unit-2',
    topic: 'Compound interest',
    mainSkill: 'Compounding intervals, growth/depreciation & instalments',
    trick: 'A = P(1 + R/100)ⁿ; CI − SI (2 years) = P(R/100)²',
  },
  {
    no: 7,
    unitId: 'unit-3',
    topic: 'Logarithms',
    mainSkill: 'Logarithm laws, base change & counting digits',
    trick: 'log(mn) = log m + log n; logₐ b × logᵇ a = 1; digits = ⌊log N⌋ + 1',
  },
  {
    no: 8,
    unitId: 'unit-3',
    topic: 'P and C',
    mainSkill: 'Ordered arrangements vs unordered selections',
    trick: 'ⁿPᵣ = n!/(n−r)!; ⁿCᵣ = n!/[r!(n−r)!]; circular (n−1)!; repeated items n!/(p!q!)',
  },
  {
    no: 9,
    unitId: 'unit-3',
    topic: 'Probability',
    mainSkill: 'Independent vs conditional events & Bayes theorem',
    trick: 'P(E) = favourable/total; at least one = 1 − none; Bayes with total probability',
  },
  {
    no: 10,
    unitId: 'unit-3',
    topic: 'Number system (Adv.)',
    mainSkill: 'Modular arithmetic, base conversions & remainder theorems',
    trick: 'Fermat: a^(p−1) ≡ 1 (mod p); Wilson: (p−1)! ≡ −1 (mod p); use −1 remainders',
  },
  {
    no: 11,
    unitId: 'unit-3',
    topic: 'Percentage',
    mainSkill: 'Base comparison, successive change & weighted ratios',
    trick: 'A is x% more than B: B is x/(100+x) less; successive a + b + ab/100',
  },
];

export const REASONING_TOOLKIT_ROWS: QuickRevisionRow[] = [
  {
    no: 1,
    unitId: 'unit-1',
    topic: 'Coding-decoding',
    mainSkill: 'Identify fixed, progressive or mirror letter rules',
    trick: 'Compare letter positions; check +n, −n, mirror (27 − p), progressive shifts',
  },
  {
    no: 2,
    unitId: 'unit-1',
    topic: 'Directions',
    mainSkill: 'Track turns, net displacement and shadows',
    trick: 'Draw coordinates; net displacement; shadows: morning West, evening East',
  },
  {
    no: 3,
    unitId: 'unit-1',
    topic: 'Blood relations',
    mainSkill: 'Decode family generations and coded symbols',
    trick: 'Draw a tree; solve from the last link; mind "only"',
  },
  {
    no: 4,
    unitId: 'unit-1',
    topic: 'Syllogisms',
    mainSkill: 'Evaluate conclusions, assumptions & strong arguments',
    trick: 'Venn diagrams; complementary-pair rule',
  },
  {
    no: 5,
    unitId: 'unit-1',
    topic: 'Selection tables',
    mainSkill: 'Check eligibility criteria & relaxation exceptions',
    trick: 'Number the conditions; hard filters first; check boundaries',
  },
  {
    no: 6,
    unitId: 'unit-1',
    topic: 'Puzzles',
    mainSkill: 'Synthesise multi-constraint arrangements & truth logic',
    trick: 'Fixed clues first; case branches; verify against every clue',
  },
  {
    no: 7,
    unitId: 'unit-1',
    topic: 'Series and patterns',
    mainSkill: 'Spot AP/GP, polynomial, matrix and rotation rules',
    trick: 'Differences, ratios, squares/cubes, interleaving',
  },
  {
    no: 8,
    unitId: 'unit-1',
    topic: 'Alphabetic reasoning',
    mainSkill: 'Left/right alphabet shifts & position rearrangements',
    trick: 'Convert to numbers; 27 − p for opposites',
  },
  {
    no: 9,
    unitId: 'unit-1',
    topic: 'Data sufficiency',
    mainSkill: 'Decide if statements uniquely answer a prompt',
    trick: 'Test I alone, II alone, then both; watch ± solutions',
  },
];

export const TEN_WEEK_MASTERY_PLAN: TenWeekPlanItem[] = [
  {
    weeks: 'Weeks 1–2',
    scope: 'Unit 2, Chapters 13 to 16',
    details: 'Memorise tables, squares, cubes and fraction-percentage equivalents. Do 20 problems per day.',
  },
  {
    weeks: 'Weeks 3–4',
    scope: 'Unit 2, Chapters 17 to 19',
    details: 'Practise profit and interest problems with the multiplier method.',
  },
  {
    weeks: 'Weeks 5–6',
    scope: 'Unit 3, Chapters 20 to 24',
    details: 'Spend extra time on P&C and probability; they need the most practice to master modelling.',
  },
  {
    weeks: 'Weeks 7–8',
    scope: 'Unit 1, all reasoning topics',
    details: 'Do two timed sets of 20 questions per day and review every error.',
  },
  {
    weeks: 'Weeks 9–10',
    scope: 'Full-length mock tests',
    details: '60 questions in 60 minutes, then analyse by topic and by type of mistake.',
  },
];

export const EXAM_HALL_TIPS: string[] = [
  'First pass: solve every question you can do in under a minute; mark the rest.',
  'Second pass: attempt the medium questions using elimination.',
  'Third pass: attempt the hardest ones only if time remains.',
  'Use the options to back-solve: substitute option values into the question.',
  'Keep a calm, steady pace. One missed question costs less than the five you miss by rushing.',
];
