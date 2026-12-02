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
    title: 'Unit 1: Logical Reasoning (24SD311)',
    shortTitle: 'Logical Reasoning',
    subtitle: '24SD311 Complete Study Material · 9 Topics + Flowcharts & Mind Maps',
    badge: 'Topics 1–9 · Practice Set A',
    description:
      'Complete 24SD311 Unit 1 curriculum: Deductive Reasoning, Blood Relations, Directional Sense, Puzzles, Selection Tables, Coding, Inductive Reasoning, Logical Word Sequence, and Data Sufficiency — with colourful mind maps, step-by-step flowcharts, worked examples, and Unit 1 Revision Sheet.',
    chapterRange: 'Topics 1–9',
    route: '/student/aptitude/unit-1',
  },
  {
    id: 'unit-2',
    unitNumber: 2,
    title: 'Unit 2: Quantitative Aptitude (Foundational)',
    shortTitle: 'Quant Foundational',
    subtitle: 'Part A: Basic Maths (10–13) & Part B: Applied Maths (14–16)',
    badge: 'Topics 10–16 · Practice Set B1–B7',
    description:
      'Build rock-solid number sense (Divisibility, HCF & LCM, Factors & Cyclicity, Decimals, Indices & Surds) and master commercial arithmetic (Profit & Loss, Simple Interest, Compound Interest) with mind maps and solving flowcharts.',
    chapterRange: 'Topics 10–16',
    route: '/student/aptitude/unit-2',
  },
  {
    id: 'unit-3',
    unitNumber: 3,
    title: 'Unit 3: Quantitative Aptitude (Moderate · Engg Math)',
    shortTitle: 'Engineering Maths',
    subtitle: 'Engineering Mathematics & Placement Core (Topics 17–21)',
    badge: 'Topics 17–21 · Practice Set B8–B12',
    description:
      'Conquer high-weightage placement topics combining multiple ideas: Logarithms, Permutations & Combinations, Probability (including Bayes), Advanced Number System (Fermat, Euler, Wilson), and Percentage Analysis.',
    chapterRange: 'Topics 17–21',
    route: '/student/aptitude/unit-3',
  },
];

export const GUIDE_OVERVIEW_STEPS = [
  'Visual Mind Map & Solving Flowchart: see the full topic structure at a glance.',
  'Concept and rules: what the topic tests + key tables and formulas.',
  'Worked examples & step-by-step analysis: graded from basic to placement level.',
  'Tricks, examination tips & shortcuts: save critical seconds in timed tests.',
  'Common traps & Interactive Practice Sets: spot and fix every frequent error.',
];

export const SUGGESTED_STUDY_PLAN: SuggestedPlanPhase[] = [
  {
    phase: 'Reasoning Core',
    duration: 'Weeks 1–3',
    focus: 'Unit 1 · 24SD311 Topics 1–9 (Deductive, Blood, Direction, Puzzles, Selection, Coding, Inductive, Sequence, DS)',
  },
  {
    phase: 'Foundation Math',
    duration: 'Weeks 4–5',
    focus: 'Unit 2 · Topics 10–16 (Divisibility, HCF/LCM, Numbers, Indices, Profit & Loss, SI, CI)',
  },
  {
    phase: 'Engineering Math',
    duration: 'Weeks 6–8',
    focus: 'Unit 3 · Topics 17–21 (Logarithms, P&C, Probability, Advanced Number System, Percentage)',
  },
  {
    phase: 'Mock Tests',
    duration: 'Weeks 9–10',
    focus: 'Timed Practice Sets A & B, error log review, explaining right & wrong options',
  },
];

export const GOLDEN_RULES: string[] = [
  'Accuracy before speed in the first month; speed comes automatically with pattern familiarity.',
  "Don't just read notes — practise each concept until you can explain why one answer is correct and why the other options are incorrect.",
  'Keep an error log: write down every mistake and its reason (concept gap, calculation slip, misread).',
  'Learn squares up to 30, cubes up to 15, tables up to 20, EJOTY alphabet anchors, and common fractions as percentages.',
  'Never spend more than 90 seconds on a single question in a real test; skip and return.',
];

export const FORMULA_SHEET_ROWS: QuickRevisionRow[] = [
  {
    no: 10,
    unitId: 'unit-2',
    topic: 'Divisibility',
    mainSkill: 'Rule-based factor testing without long division',
    trick: '11: alternate digit sum; 7: double last digit and subtract; co-prime pairs for composite divisors',
  },
  {
    no: 11,
    unitId: 'unit-2',
    topic: 'HCF and LCM',
    mainSkill: 'Prime factorisation, remainders and coinciding events',
    trick: 'HCF × LCM = product of two numbers; remainder problems use HCF(differences) or LCM ± r',
  },
  {
    no: 12,
    unitId: 'unit-2',
    topic: 'Numbers Basics',
    mainSkill: 'Divisor count, factor sum, cyclicity & factorial zeros',
    trick: 'N = pᵃqᵇ: factors (a+1)(b+1); trailing zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ...',
  },
  {
    no: 13,
    unitId: 'unit-2',
    topic: 'Decimals, Indices & Surds',
    mainSkill: 'Recurring fractions, exponent laws & surd rationalisation',
    trick: 'Mixed recurring: (whole − non-rep)/(9s then 0s); compare roots by raising to LCM power',
  },
  {
    no: 14,
    unitId: 'unit-2',
    topic: 'Profit and loss',
    mainSkill: 'Cost price vs marked price multipliers & false weights',
    trick: 'SP = CP(100 ± %)/100; successive discount a + b − ab/100; same SP, ±x%: loss x²/100 %',
  },
  {
    no: 15,
    unitId: 'unit-2',
    topic: 'Simple interest',
    mainSkill: 'Linear interest & doubling/tripling rate-time balance',
    trick: 'SI = PRT/100; doubling when RT = 100',
  },
  {
    no: 16,
    unitId: 'unit-2',
    topic: 'Compound interest',
    mainSkill: 'Compounding intervals, growth/depreciation & instalments',
    trick: 'A = P(1 + R/100)ⁿ; CI − SI (2 years) = P(R/100)²',
  },
  {
    no: 17,
    unitId: 'unit-3',
    topic: 'Logarithms',
    mainSkill: 'Logarithm laws, base change & counting digits',
    trick: 'log(mn) = log m + log n; logₐ b × logᵇ a = 1; digits = ⌊log N⌋ + 1',
  },
  {
    no: 18,
    unitId: 'unit-3',
    topic: 'P and C',
    mainSkill: 'Ordered arrangements vs unordered selections',
    trick: 'ⁿPᵣ = n!/(n−r)!; ⁿCᵣ = n!/[r!(n−r)!]; circular (n−1)!; repeated items n!/(p!q!)',
  },
  {
    no: 19,
    unitId: 'unit-3',
    topic: 'Probability',
    mainSkill: 'Independent vs conditional events & Bayes theorem',
    trick: 'P(E) = favourable/total; at least one = 1 − none; Bayes with total probability',
  },
  {
    no: 20,
    unitId: 'unit-3',
    topic: 'Number system (Adv.)',
    mainSkill: 'Modular arithmetic, base conversions & remainder theorems',
    trick: 'Fermat: a^(p−1) ≡ 1 (mod p); Wilson: (p−1)! ≡ −1 (mod p); use −1 remainders',
  },
  {
    no: 21,
    unitId: 'unit-3',
    topic: 'Percentage',
    mainSkill: 'Base comparison, successive change & weighted ratios',
    trick: 'A is x% more than B: B is x/(100+x) less; successive a + b + ab/100',
  },
];

// Exact 24SD311 Page 19: UNIT 1 – FORMULA AND SHORTCUT REVISION SHEET
export const REASONING_TOOLKIT_ROWS: QuickRevisionRow[] = [
  {
    no: 1,
    unitId: 'unit-1',
    topic: 'Deductive Reasoning',
    mainSkill: 'Categorical logic, assumptions, arguments & validity',
    trick: 'All, Some, No, Some not',
  },
  {
    no: 2,
    unitId: 'unit-1',
    topic: 'Blood Relations',
    mainSkill: 'Generation levels, pointing & coded relationships',
    trick: 'Draw a family tree',
  },
  {
    no: 3,
    unitId: 'unit-1',
    topic: 'Directional Sense',
    mainSkill: 'Turns, angles, shadows & net shortest distance',
    trick: 'Use compass and Pythagoras theorem',
  },
  {
    no: 4,
    unitId: 'unit-1',
    topic: 'Puzzles',
    mainSkill: 'Linear, circular, floor & scheduling constraints',
    trick: 'Fix definite positions first',
  },
  {
    no: 5,
    unitId: 'unit-1',
    topic: 'Selection Tables',
    mainSkill: 'AND / OR / NOT / IF / Either-or eligibility filters',
    trick: 'Check mandatory conditions first',
  },
  {
    no: 6,
    unitId: 'unit-1',
    topic: 'Coding',
    mainSkill: 'Letter shifts, mirror opposites, number & word codes',
    trick: 'A = 1 to Z = 26 (Original + Reverse = 27)',
  },
  {
    no: 7,
    unitId: 'unit-1',
    topic: 'Inductive Reasoning',
    mainSkill: 'Number & alphabet series, analogy & classification',
    trick: 'Find differences and patterns',
  },
  {
    no: 8,
    unitId: 'unit-1',
    topic: 'Logical Word Sequence',
    mainSkill: 'Natural, life-cycle, workflow, scale & lexical order',
    trick: 'Identify natural progression',
  },
  {
    no: 9,
    unitId: 'unit-1',
    topic: 'Data Sufficiency',
    mainSkill: 'Evaluate Statement I alone vs Statement II alone',
    trick: 'Test statements separately before combining',
  },
];

export const TEN_WEEK_MASTERY_PLAN: TenWeekPlanItem[] = [
  {
    weeks: 'Step 1 (Unit 1)',
    scope: 'Topics 1–5 (Deductive Core)',
    details: 'Master Syllogism Venn diagrams, 3-generation Blood Relation trees, Compass coordinates, Puzzle grids & Selection filters.',
  },
  {
    weeks: 'Step 2 (Unit 1)',
    scope: 'Topics 6–9 (Coding & Inductive)',
    details: 'Memorise A=1..Z=26 & 27−pos rule, Number/Alphabet series ladders, Word sequences & Data Sufficiency A–E patterns.',
  },
  {
    weeks: 'Step 3 (Unit 2)',
    scope: 'Topics 10–16 (Foundational Quant)',
    details: 'Build arithmetic speed: Divisibility rules, HCF/LCM, Factors & Cyclicity, Surds, Profit multipliers, SI & CI.',
  },
  {
    weeks: 'Step 4 (Unit 3)',
    scope: 'Topics 17–21 (Engg Maths)',
    details: 'Focus extra time on P&C counting models, Bayes Probability trees, Logarithms, Modular remainders & Base shifts.',
  },
  {
    weeks: 'Step 5 (Revision)',
    scope: 'Full Mock Tests & Error Log',
    details: 'Solve 30–50 placement-level Qs per topic until you can explain why every option is right or wrong.',
  },
];

export const EXAM_HALL_TIPS: string[] = [
  'First pass: solve every question you can do in under a minute; mark the rest.',
  'Second pass: attempt the medium questions using elimination and diagrams.',
  'Third pass: attempt the hardest ones only if time remains.',
  'Use options to back-solve or rule out impossible start/end items.',
  'Keep a calm, steady pace. Practise explaining why an answer is right and why others are wrong.',
];
