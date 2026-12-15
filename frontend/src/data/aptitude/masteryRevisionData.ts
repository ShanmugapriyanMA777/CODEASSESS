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
    title: 'Unit 2: Quantitative Aptitude – Foundation (24SD311)',
    shortTitle: 'Unit 2 · Quant Foundation',
    subtitle: '24SD311 Complete Study Material · Topics 1–6 + Flowcharts, Mind Maps & Diagrams',
    badge: 'Topics 1–6 · Unit 2 Practice Exam',
    description:
      'Complete 24SD311 Unit 2 Foundation syllabus: Divisibility, HCF (GCD), LCM, Numbers – Number System, Decimal Fractions, and Powers – Exponents & Indices — with colourful mind maps, flowcharts, visual diagrams, Complete Revision Formula Sheet & Unit 2 Practice Examination.',
    chapterRange: 'Topics 1–6',
    route: '/student/aptitude/unit-2',
  },
  {
    id: 'unit-3',
    unitNumber: 3,
    title: 'Unit 3: Applied & Engineering Mathematics',
    shortTitle: 'Engineering Maths',
    subtitle: 'Applied Commercial Math & Placement Core (Topics 14–21)',
    badge: 'Topics 14–21 · Practice Set B',
    description:
      'Conquer commercial arithmetic (Profit & Loss, SI, CI) and placement core topics: Logarithms, Permutations & Combinations, Probability (Bayes), Advanced Number System (Fermat, Euler, Wilson), and Percentage Analysis.',
    chapterRange: 'Topics 14–21',
    route: '/student/aptitude/unit-3',
  },
  {
    id: 'unit-4',
    unitNumber: 4,
    title: 'Unit 4: Quantitative Aptitude – Advanced Problems I',
    shortTitle: 'Unit 4 · Quant Advanced I',
    subtitle: 'Ages, Speed-Time-Distance, AP & Ratio and Proportion · 64 Interactive MCQs',
    badge: 'Topics 1–4 · 64 Interactive MCQs',
    description:
      'Quantitative Aptitude, Advanced Problems I: Problems on Ages, Speed, Time & Distance, Arithmetic Progression (AP), and Ratio & Proportion — 28 scenario examples & 64 interactive MCQs.',
    chapterRange: 'Topics 1–4',
    route: '/student/aptitude/unit-4',
  },
  {
    id: 'unit-5',
    unitNumber: 5,
    title: 'Unit 5: Quantitative Aptitude – Advanced Problems II',
    shortTitle: 'Unit 5 · Quant Advanced II',
    subtitle: 'Surds & Indices, Boats & Streams, Pipes & Cisterns, Allegation & Mixtures · 64 Interactive MCQs',
    badge: 'Topics 1–4 · 64 Interactive MCQs',
    description:
      'Quantitative Aptitude, Advanced Problems II: Surds & Indices, Boats & Streams, Pipes & Cisterns, and Allegation & Mixtures — 28 scenario examples & 64 interactive MCQs.',
    chapterRange: 'Topics 1–4',
    route: '/student/aptitude/unit-5',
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
    focus: 'Unit 2 · 24SD311 Foundation Topics 1–6 (Divisibility, HCF, LCM, Number System, Decimal Fractions, Powers)',
  },
  {
    phase: 'Engineering & Applied Math',
    duration: 'Weeks 6–8',
    focus: 'Unit 3 · Topics 14–21 (Profit & Loss, SI, CI, Logarithms, P&C, Probability, Modular Math, Percentage)',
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
    no: 1,
    unitId: 'unit-2',
    topic: '1. Divisibility',
    mainSkill: 'Last-digit, digit-sum, alternate-sum & co-prime composite tests (2 to 12)',
    trick: '2: even last digit · 3: digit sum ÷ 3 · 4: last 2 digits ÷ 4 · 5: 0/5 · 6: 2 & 3 · 8: last 3 digits · 9: sum ÷ 9 · 10: ends 0 · 11: alt digit diff ÷ 11',
  },
  {
    no: 2,
    unitId: 'unit-2',
    topic: '2. HCF (GCD)',
    mainSkill: 'Factor listing, Prime factorisation (lowest common powers) & Division method',
    trick: 'HCF = Greatest common divisor; equal grouping / max rope piece / largest square tile',
  },
  {
    no: 3,
    unitId: 'unit-2',
    topic: '3. LCM',
    mainSkill: 'Listing multiples, Prime factorisation (highest powers) & Division ladder',
    trick: 'LCM = Smallest common multiple; HCF × LCM = a × b (2 numbers); coinciding bells / traffic signals',
  },
  {
    no: 4,
    unitId: 'unit-2',
    topic: '4. Number System',
    mainSkill: 'Taxonomy (N, W, Z, Q, I, R), Parity, Primes, Remainders & Series Sums',
    trick: 'Sₙ = n(n+1)/2 · Odd sum = n² · Even sum = n(n+1) · Squares = n(n+1)(2n+1)/6 · 0 ≤ r < d',
  },
  {
    no: 5,
    unitId: 'unit-2',
    topic: '5. Decimal Fractions',
    mainSkill: 'Place values, Fraction ↔ Decimal conversion, Operations & Recurring bar algebra',
    trick: '0.75 = 75/100 = 3/4 · Align points (+/−) · Sum decimal places (×) · Scale ×10ⁿ (÷) · 0.2727.. = 27/99 = 3/11',
  },
  {
    no: 6,
    unitId: 'unit-2',
    topic: '6. Powers & Exponents',
    mainSkill: '9 Exponent Laws, Fractional Roots, Squares (1–20), Cubes (1–10) & Powers of 2',
    trick: 'aᵐ×aⁿ = aᵐ⁺ⁿ · aᵐ/aⁿ = aᵐ⁻ⁿ · (aᵐ)ⁿ = aᵐⁿ · a⁰ = 1 · a⁻ⁿ = 1/aⁿ · a^(1/n) = ⁿ√a · 2¹⁰ = 1024',
  },
  {
    no: 14,
    unitId: 'unit-3',
    topic: 'Profit and loss',
    mainSkill: 'Cost price vs marked price multipliers & false weights',
    trick: 'SP = CP(100 ± %)/100; successive discount a + b − ab/100; same SP, ±x%: loss x²/100 %',
  },
  {
    no: 15,
    unitId: 'unit-3',
    topic: 'Simple interest',
    mainSkill: 'Linear interest & doubling/tripling rate-time balance',
    trick: 'SI = PRT/100; doubling when RT = 100',
  },
  {
    no: 16,
    unitId: 'unit-3',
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
  {
    no: 22,
    unitId: 'unit-4',
    topic: '1. Problems on Ages',
    mainSkill: 'Constant age difference, past/future ratio shifts & group averages',
    trick: 'k = t(c − d)/(ad − bc) · 2A = B + C · New − Old = m × ΔAvg · "3 times" = 3x',
  },
  {
    no: 23,
    unitId: 'unit-4',
    topic: '2. Speed, Time and Distance',
    mainSkill: 'Unit conversions, equal-D average, relative speed, trains, boats & races',
    trick: '×5/18 → m/s · Avg = 2xy/(x+y) · Opp: S₁+S₂ · Same: S₁−S₂ · Boat: u=(D+U)/2, v=(D−U)/2',
  },
  {
    no: 24,
    unitId: 'unit-4',
    topic: '3. Arithmetic Progression (AP)',
    mainSkill: 'nth term, finite sums, equidistant pairs, symmetric selection & multiples',
    trick: 'aₙ = a+(n−1)d · n = (l−a)/d + 1 · Sₙ = (n/2)(a+l) · Sₙ = An²+Bn ⇒ d=2A, a=A+B',
  },
  {
    no: 25,
    unitId: 'unit-4',
    topic: '4. Ratio and Proportion',
    mainSkill: 'Linking ratios, proportionals, componendo-dividendo, variation & mixtures',
    trick: 'Mean √(ab) · 3rd b²/a · 4th bc/a · (x+y)/(x−y) = k ⇒ x/y = (k+1)/(k−1) · Lock unchanged mixture part',
  },
  {
    no: 26,
    unitId: 'unit-5',
    topic: '1. Surds and Indices',
    mainSkill: 'Index laws, conjugate rationalisation, nested roots √(a+2√b) & order comparison',
    trick: 'a⁻ⁿ = 1/aⁿ · √(a+2√b) = √x+√y (x+y=a, xy=b) · x+1/x = k ⇒ x²+1/x² = k²−2 · LCM orders to compare',
  },
  {
    no: 27,
    unitId: 'unit-5',
    topic: '2. Boats and Streams',
    mainSkill: 'Downstream/upstream effective speeds, time ratio (n+1):(n−1) & round-trip distance',
    trick: 'u=(D+U)/2, v=(D−U)/2 · d = T·D·U/(D+U) · Avg = (u²−v²)/u · t_up = n·t_down ⇒ u:v = (n+1):(n−1)',
  },
  {
    no: 28,
    unitId: 'unit-5',
    topic: '3. Pipes and Cisterns',
    mainSkill: 'LCM capacity units, signed inlet/outlet rates, leaks, staged & alternating pipes',
    trick: 'Cap = LCM(times) · 2 inlets: xy/(x+y) · Leak: xy/(y−x) · Sum staged parts = 1 · Never add times!',
  },
  {
    no: 29,
    unitId: 'unit-5',
    topic: '4. Allegation and Mixtures',
    mainSkill: 'Alligation cross ratio, CP conversion, constant-anchor dilution & n-step replacement',
    trick: 'Qty(C):Qty(D) = (D−M):(M−C) · CP = SP·100/(100+p) · Water = ₹0 · Replace n× ⇒ x(1−y/x)ⁿ',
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
    scope: '24SD311 Foundation (Topics 1–6)',
    details: 'Build arithmetic mastery: Divisibility (2–12), HCF (Euclid), LCM (events), Number System (N/W/Z/Q/I, Sums), Decimals & Exponents.',
  },
  {
    weeks: 'Step 4 (Unit 3)',
    scope: 'Applied & Engg Maths (Topics 14–21)',
    details: 'Master Profit & Loss, SI/CI, Logarithms, P&C counting models, Bayes Probability trees, Modular remainders & Base shifts.',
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
