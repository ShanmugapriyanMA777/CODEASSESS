import { TopicVisualSpec } from './masteryGuideTypes';

export const TOPIC_VISUAL_SPECS: Record<string, TopicVisualSpec> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 1: LOGICAL REASONING (24SD311 — TOPICS 1 TO 9)
  // ═══════════════════════════════════════════════════════════════════════════
  'deductive-reasoning': {
    topicId: 'deductive-reasoning',
    specialDiagram: 'venn_syllogism',
    specialDiagramTitle: 'Venn Diagram Visualizations: Types A, E, I & O',
    mindMap: {
      centerTitle: 'Deductive Reasoning',
      centerSubtitle: 'Premises → Valid Rules → Guaranteed Conclusion',
      branches: [
        {
          title: 'Fundamentals & Statuses',
          color: 'sky',
          items: [
            'Premise, Inference & Conclusion',
            'Truth vs Validity vs Soundness',
            'Definitely True / Possibly True / False',
            'Counterexample Method',
          ],
        },
        {
          title: 'Categorical Forms (AEIO)',
          color: 'violet',
          items: [
            'A: All A are B (Conv: Some B are A*)',
            'E: No A is B (Conv: No B is A)',
            'I: Some A are B (Conv: Some B are A)',
            'O: Some A are not B (Not convertible)',
          ],
        },
        {
          title: 'Contradiction & Either/Or',
          color: 'emerald',
          items: [
            'Contradictory pairs: A–O and E–I',
            'Contrary (A–E) vs Subcontrary (I–O)',
            'Same subject & predicate required',
            'Neither follows independently',
          ],
        },
        {
          title: 'Syllogism Patterns',
          color: 'indigo',
          items: [
            'Middle term links minor & major terms',
            'Valid: A+A, A+E, I+A, I+E, E+A',
            'No definite: A+I, I+I, E+E',
            'Mark X in intersections / boundary',
          ],
        },
        {
          title: 'Assumption & Argument',
          color: 'amber',
          items: [
            'Assumption: Unstated necessary link',
            'Negation test reverses proposed link',
            'Argument: Relevance & Logical strength',
            'Specificity & Practicality checks',
          ],
        },
        {
          title: 'Master Guardrails',
          color: 'rose',
          items: [
            'Accept unrealistic premises literally',
            'Two particulars or two negatives fail',
            'Check existence convention on Type A',
            'Avoid extreme claims (all/never/only)',
          ],
        },
      ],
    },
    flowchart: {
      title: '9.1 Master Syllogism Workflow & Deduction Pipeline',
      subtitle: 'Complete 7-step systematic solving workflow',
      steps: [
        {
          id: 's1',
          type: 'start',
          title: '1. Read All Statements Carefully',
          detail: 'Accept premises as given even if unrealistic; identify categories and repeated terms.',
          color: 'emerald',
        },
        {
          id: 's2',
          type: 'process',
          title: '2. Draw Universal Inclusions & Exclusions',
          detail: 'Sketch All A are B (A inside B) and No A is B (non-overlapping circles) first.',
          color: 'sky',
        },
        {
          id: 's3',
          type: 'process',
          title: '3. Add Particular Statements & Marked X Members',
          detail: 'Mark X in intersections (Some A are B) or outside (Some A are not B); place on boundary if ambiguous.',
          color: 'indigo',
        },
        {
          id: 's4',
          type: 'decision',
          title: '4. Test Each Conclusion Independently',
          detail: 'Is the conclusion true in every valid arrangement, or can you construct a counterexample?',
          color: 'amber',
          yesBranch: { label: 'ALWAYS TRUE → Follows', outcome: 'Definitely true in every arrangement: select it' },
          noBranch: { label: 'UNCERTAIN → Check Pair', outcome: 'Reject alone; check if A–O or E–I form Either/Or' },
        },
        {
          id: 's5',
          type: 'end',
          title: '5. Check Existence Convention & Select Answer',
          detail: 'Apply traditional vs modern existence rules and confirm assumptions/arguments via negation & criteria.',
          color: 'emerald',
        },
      ],
    },
  },

  'blood-relations': {
    topicId: 'blood-relations',
    specialDiagram: 'family_tree',
    specialDiagramTitle: 'Three-Generation Family Tree & Relationship Hierarchy',
    mindMap: {
      centerTitle: 'Blood Relations',
      centerSubtitle: 'Generation Levels + Family Tree Decoding',
      branches: [
        {
          title: 'Generation Map',
          color: 'indigo',
          items: ['+2: Grandfather / Grandmother', '+1: Father / Mother / Uncle / Aunt', '0: Siblings / Spouse / Cousin', '−1: Son / Daughter / Nephew / Niece'],
        },
        {
          title: 'Paternal vs Maternal',
          color: 'sky',
          items: ['Paternal: Father side', 'Maternal: Mother side', "Father's sister = Paternal Aunt", "Mother's brother = Maternal Uncle"],
        },
        {
          title: 'Question Formats',
          color: 'emerald',
          items: ['Direct statement chain', 'Indirect pointing / photograph', 'Coded symbols (+, −, ×, ÷)'],
        },
        {
          title: 'Tree Notation Keys',
          color: 'amber',
          items: ['[Square] = Male', '(Circle) = Female', 'Double line (=) = Married', 'Vertical line = Parent → Child'],
        },
        {
          title: 'Critical Guardrails',
          color: 'rose',
          items: ['Never guess gender', '"Only son/daughter" locks uniqueness', '"My father\'s son" may be myself'],
        },
      ],
    },
    flowchart: {
      title: 'Step-by-Step Blood Relation Family Tree Flowchart',
      subtitle: 'Decode direct, pointing, and coded chains without confusion',
      steps: [
        {
          id: 'b1',
          type: 'start',
          title: 'Identify Question Format',
          detail: 'Spot whether the prompt is a direct chain, "pointing to a photograph", or coded symbols.',
          color: 'emerald',
        },
        {
          id: 'b2',
          type: 'process',
          title: 'Break Chain from Speaker / Last Link',
          detail: 'Convert "my mother\'s only daughter" or "+/−" symbols one step at a time.',
          color: 'sky',
        },
        {
          id: 'b3',
          type: 'decision',
          title: 'Are All Genders Explicitly Stated?',
          detail: 'Check words like he/she, son/daughter, brother/sister. Watch gender-neutral cousin/spouse.',
          color: 'amber',
          yesBranch: { label: 'YES → Draw Node Signs', outcome: 'Mark [+] Male and (−) Female clearly on tree' },
          noBranch: { label: 'NO → Keep Neutral', outcome: 'Leave gender open; check if "Cannot be determined" fits' },
        },
        {
          id: 'b4',
          type: 'process',
          title: 'Map Generations Vertically',
          detail: 'Place grandparents (+2) at top, parents (+1) middle, siblings (0), children (−1) below.',
          color: 'violet',
        },
        {
          id: 'b5',
          type: 'end',
          title: 'Read Final Relation Direction',
          detail: 'Check carefully whether question asks "How is A related to B?" or "B to A".',
          color: 'emerald',
        },
      ],
    },
  },

  'directional-sense': {
    topicId: 'directional-sense',
    specialDiagram: 'compass_rose',
    specialDiagramTitle: '8-Point Compass Rose, Turn Angles & Morning/Evening Shadows',
    mindMap: {
      centerTitle: 'Directional Sense',
      centerSubtitle: 'Compass Coordinates + Turns + Pythagoras',
      branches: [
        {
          title: '8 Compass Directions',
          color: 'sky',
          items: ['Cardinal: N(0°), E(90°), S(180°), W(270°)', 'Intercardinal: NE(45°), SE(135°)', 'SW(225°), NW(315°)'],
        },
        {
          title: 'Turn Rules (Clockwise Cycle)',
          color: 'indigo',
          items: ['Right = +90° (Clockwise)', 'Left = −90° (Anticlockwise)', 'About-turn = 180° (Opposite)', 'N → E → S → W → N'],
        },
        {
          title: 'Distance & Displacement',
          color: 'emerald',
          items: ['Start at origin (0, 0)', 'Net E/W = x, Net N/S = y', 'Pythagoras: D = √(x² + y²)', 'Triples: (3,4,5), (5,12,13), (8,15,17)'],
        },
        {
          title: 'Shadow Time Rule',
          color: 'amber',
          items: ['Morning: Sun East → Shadow West', 'Evening: Sun West → Shadow East', 'Facing N: Left = West, Right = East'],
        },
      ],
    },
    flowchart: {
      title: 'Coordinate & Turn Resolution Flowchart',
      subtitle: 'Eliminates left/right spatial confusion in 4 steps',
      steps: [
        {
          id: 'd1',
          type: 'start',
          title: 'Fix Origin (0, 0) & Initial Facing',
          detail: 'Set East = +x, West = −x, North = +y, South = −y. Note initial compass angle.',
          color: 'emerald',
        },
        {
          id: 'd2',
          type: 'process',
          title: 'Trace Each Turn & Move',
          detail: 'Update facing angle first (+θ right, −θ left), then add distance to x or y.',
          color: 'sky',
        },
        {
          id: 'd3',
          type: 'decision',
          title: 'Question Asks Shortest Distance or Final Facing?',
          detail: 'Verify whether you need vector magnitude, compass bearing, or shadow orientation.',
          color: 'amber',
          yesBranch: { label: 'DISTANCE', outcome: 'Cancel opposite moves → D = √(x² + y²)' },
          noBranch: { label: 'DIRECTION / SHADOW', outcome: 'Compare (x, y) to (0,0) or apply Morning=West / Evening=East' },
        },
        {
          id: 'd4',
          type: 'end',
          title: 'Confirm Reference Point ("From Start")',
          detail: 'Check wording: "direction from start" vs "which direction is he facing now".',
          color: 'emerald',
        },
      ],
    },
  },

  puzzles: {
    topicId: 'puzzles',
    specialDiagram: 'puzzle_layouts',
    specialDiagramTitle: 'Puzzle Architectures: Linear, Circular (In vs Out) & Floor Stack',
    mindMap: {
      centerTitle: 'Puzzles',
      centerSubtitle: 'Constraint Satisfaction & Systematic Elimination',
      branches: [
        {
          title: '7 Puzzle Families',
          color: 'violet',
          items: ['Linear Row', 'Circular Table', 'Floor / Building', 'Scheduling (Days)', 'Ranking & Comparison', 'Matrix Distribution', 'Truth-Teller / Liar'],
        },
        {
          title: 'Circular Facing Rules',
          color: 'sky',
          items: ['Facing Centre: Left = Clockwise', 'Facing Centre: Right = Anticlockwise', 'Facing Outside: Left = Anticlockwise'],
        },
        {
          title: 'Priority Clue Order',
          color: 'emerald',
          items: ['1. Fixed positions first', '2. Adjacent pairs (A–B)', '3. Relative gaps (2nd right)', '4. Negative eliminations'],
        },
        {
          title: 'Case Branching & Checks',
          color: 'rose',
          items: ['Notice non-unique layouts', 'Branch max 2 cases in grid', 'Re-verify every clue at end'],
        },
      ],
    },
    flowchart: {
      title: 'Master Puzzle-Solving Flowchart',
      subtitle: 'Turn messy paragraphs into a clean verified arrangement',
      steps: [
        {
          id: 'p1',
          type: 'start',
          title: 'Identify Layout Skeleton',
          detail: 'Draw numbered slots: Row [1..N], Circle seats, Floor 1..5 tower, or Attribute Grid.',
          color: 'emerald',
        },
        {
          id: 'p2',
          type: 'process',
          title: 'Lock Direct / Definite Clues First',
          detail: 'Insert extremes, fixed days ("Science on Wed"), and exact floor/seat clues.',
          color: 'sky',
        },
        {
          id: 'p3',
          type: 'decision',
          title: 'Multiple Possibilities Remaining?',
          detail: 'Check whether a conditional clue creates 2 candidate placements.',
          color: 'amber',
          yesBranch: { label: 'YES → Split Case A / B', outcome: 'Track both mini-diagrams; drop whichever hits a contradiction' },
          noBranch: { label: 'NO → Fill Forced Slots', outcome: 'Apply negative eliminations to finish single grid' },
        },
        {
          id: 'p4',
          type: 'end',
          title: 'Cross-Verify All Original Clues',
          detail: 'Confirm every clue matches ("immediately left" vs "to the left", "between").',
          color: 'emerald',
        },
      ],
    },
  },

  'selection-tables': {
    topicId: 'selection-tables',
    specialDiagram: 'selection_gates',
    specialDiagramTitle: 'Boolean Condition Gates & Candidate Evaluation Pipeline',
    mindMap: {
      centerTitle: 'Selection Tables',
      centerSubtitle: 'Eligibility Filters + Exception Routing',
      branches: [
        {
          title: '5 Condition Gates',
          color: 'blue',
          items: ['AND (Both required)', 'OR (At least one)', 'NOT (Hard disbarment)', 'IF (Dependent rule)', 'Either-Or (1 of 2)'],
        },
        {
          title: 'Strict Cutoff Reading',
          color: 'amber',
          items: ['At least 60% → ≥ 60', 'More than 60% → > 60', 'Age as on reference date', 'Missing field → Data Inadequate'],
        },
        {
          title: 'Fast Screening Strategy',
          color: 'emerald',
          items: ['Check mandatory hard filters first', 'Build Tick (✓) / Cross (✕) Matrix', 'Apply exceptions strictly in order'],
        },
        {
          title: 'Possible Outcomes',
          color: 'violet',
          items: ['Selected', 'Trainee / Probation', 'Referred to HOD / Director', 'Waiting List / Rejected'],
        },
      ],
    },
    flowchart: {
      title: 'Candidate Screening & Exception Decision Flowchart',
      subtitle: 'Fast elimination workflow used in placement eligibility questions',
      steps: [
        {
          id: 'st1',
          type: 'start',
          title: 'Check Mandatory / Hard Filters First',
          detail: 'Verify Age, Degree, or NOT-conditions that have NO exception clause.',
          color: 'emerald',
        },
        {
          id: 'st2',
          type: 'decision',
          title: 'All Standard Criteria (i..iv) Satisfied?',
          detail: 'Verify AND / OR / Cutoff boundaries against candidate row.',
          color: 'amber',
          yesBranch: { label: 'ALL PASS → Selected', outcome: 'Candidate is SELECTED immediately' },
          noBranch: { label: 'FAIL COUNT ≥ 1', outcome: 'Count exact failed conditions' },
        },
        {
          id: 'st3',
          type: 'decision',
          title: 'Only ONE Condition Fails & Exception Matches?',
          detail: 'Check if special clause (e.g. Science ≥65% → HOD, Exp ≥1yr → Trainee) applies.',
          color: 'sky',
          yesBranch: { label: 'YES → Apply Exception', outcome: 'Route to Trainee / Referred to HOD / Waiting List' },
          noBranch: { label: 'NO → Reject / Missing?', outcome: 'Not Selected (or Data Inadequate if info missing)' },
        },
        {
          id: 'st4',
          type: 'end',
          title: 'Record Candidate Decision Status',
          detail: 'Verify exact wording matches option labels.',
          color: 'emerald',
        },
      ],
    },
  },

  coding: {
    topicId: 'coding',
    specialDiagram: 'coding_cipher',
    specialDiagramTitle: 'EJOTY Anchor Map & Opposite-Letter Mirror Symmetry (Sum = 27)',
    mindMap: {
      centerTitle: 'Coding-Decoding',
      centerSubtitle: 'Discover Hidden Mapping Rules & Apply Cleanly',
      branches: [
        {
          title: 'Alphabet Toolkit',
          color: 'sky',
          items: ['A=1 ... Z=26', 'EJOTY: E5 J10 O15 T20 Y25', 'Opposite sum = 27 (A↔Z)', 'Wrap-around: Z+1 = A'],
        },
        {
          title: 'Letter Ciphers',
          color: 'indigo',
          items: ['Fixed Shift (+1, +2, −1)', 'Progressive (+1, +2, +3...)', 'Alternating (+1, −1, +1, −1)', 'Reverse Order + Shift'],
        },
        {
          title: 'Number & Word Codes',
          color: 'emerald',
          items: ['Letter Position (DOG → 4-15-7)', 'Shared Substring (AT → 23)', 'Sentence Comparison Intersection'],
        },
        {
          title: 'Operator & Matrix',
          color: 'rose',
          items: ['Symbol Swap (+ means ×)', 'Apply strict BODMAS after swap', 'Matrix Row-Column Pairs'],
        },
      ],
    },
    flowchart: {
      title: 'Pattern Detection Flowchart for Coding-Decoding',
      subtitle: 'Diagnose any cipher rule in under 20 seconds',
      steps: [
        {
          id: 'c1',
          type: 'start',
          title: 'Write Original Word Above Code',
          detail: 'Align letters vertically and convert letters to positions (1–26) if unclear.',
          color: 'emerald',
        },
        {
          id: 'c2',
          type: 'decision',
          title: 'Position-by-Position Shift Constant or Progressive?',
          detail: 'Compare Δ for every position (e.g., all +1 or +1, +2, +3 or +1, −1).',
          color: 'amber',
          yesBranch: { label: 'YES → Apply Shift Rule', outcome: 'Add/subtract shift with wrap-around (mod 26)' },
          noBranch: { label: 'NO → Check Mirror / Reverse', outcome: 'Test Reverse string first OR Opposite letters (27 − pos)' },
        },
        {
          id: 'c3',
          type: 'process',
          title: 'Handle Words / Sentence / Operators',
          detail: 'For sentences: intersect common words. For operators: swap symbols then evaluate BODMAS.',
          color: 'indigo',
        },
        {
          id: 'c4',
          type: 'end',
          title: 'Encode Target Input & Sanity Check',
          detail: 'Verify every single character before selecting option.',
          color: 'emerald',
        },
      ],
    },
  },

  'inductive-reasoning': {
    topicId: 'inductive-reasoning',
    specialDiagram: 'series_ladder',
    specialDiagramTitle: 'Inductive Pattern Diagnostic Ladder (AP → GP → Powers → Interleaved)',
    mindMap: {
      centerTitle: 'Inductive Reasoning',
      centerSubtitle: 'Observe Specific Terms → Infer General Rule',
      branches: [
        {
          title: 'Number Series',
          color: 'sky',
          items: ['Addition / Subtraction (AP)', 'Multiplication / Division (GP)', '2nd Difference & ×a + b', 'Squares n², Cubes n³, Primes'],
        },
        {
          title: 'Alphabet & Interleaved',
          color: 'violet',
          items: ['Convert A..Z to 1..26', 'Progressive letter gaps', 'Zig-zag → Odd vs Even positions', 'Reverse pair (AZ, BY, CX)'],
        },
        {
          title: 'Analogy (A : B :: C : ?)',
          color: 'emerald',
          items: ['Worker : Workplace / Tool', 'Number Square / Cube (n², n³)', 'Letter Shift Match', 'Check Pair Direction!'],
        },
        {
          title: 'Classification & Matrices',
          color: 'amber',
          items: ['Odd One Out (Prime vs Composite)', 'Matrix Rows (a×b, a²+b²)', 'Clock Mirror: 11:60 − Time', 'Rotation: Angle mod 360°'],
        },
      ],
    },
    flowchart: {
      title: 'Series & Pattern Attack Flowchart',
      subtitle: 'Avoid random guessing — follow growth speed diagnostics',
      steps: [
        {
          id: 'i1',
          type: 'start',
          title: 'Inspect Growth Speed & Zig-Zag',
          detail: 'Do numbers grow slowly, double/triple rapidly, or jump up and down?',
          color: 'emerald',
        },
        {
          id: 'i2',
          type: 'decision',
          title: 'Does Series Zig-Zag or Alternate?',
          detail: 'Check if odd-indexed and even-indexed terms follow separate rules.',
          color: 'amber',
          yesBranch: { label: 'YES → Split Odd & Even', outcome: 'Solve positions (1,3,5...) & (2,4,6...) separately' },
          noBranch: { label: 'NO → Compute 1st Differences / Ratios', outcome: 'Slow growth → Δ₁, Δ₂; Fast → GP, ×a+b, n², n³, Primes' },
        },
        {
          id: 'i3',
          type: 'process',
          title: 'Test Squares, Cubes & Primes Nearby',
          detail: 'Check if terms sit right near n², n³±1, n(n+1), or consecutive primes.',
          color: 'sky',
        },
        {
          id: 'i4',
          type: 'end',
          title: 'Verify Rule Across ALL Clean Terms',
          detail: 'Confirm rule reproduces every term from start to end.',
          color: 'emerald',
        },
      ],
    },
  },

  'logical-word-sequence': {
    topicId: 'logical-word-sequence',
    specialDiagram: 'sequence_chains',
    specialDiagramTitle: '6 Real-World Ordering Chains (Natural, Life-Cycle, Workflow, Scale)',
    mindMap: {
      centerTitle: 'Logical Word Sequence',
      centerSubtitle: 'Arrange Items by Natural, Scale, Workflow or Lexical Order',
      branches: [
        {
          title: 'Life & Nature',
          color: 'emerald',
          items: ['Seed → Plant → Flower → Fruit', 'Egg → Caterpillar → Pupa → Butterfly', 'Infant → Child → Teen → Adult'],
        },
        {
          title: 'Workflow & Processes',
          color: 'sky',
          items: ['Raw Material → Production → Packaging → Distribution', 'Application → Interview → Selection → Offer → Joining', 'Disease → Symptoms → Diagnosis → Treatment'],
        },
        {
          title: 'Hierarchy & Scale',
          color: 'violet',
          items: ['Atom → Cell → Organ → System → Organism', 'mm < cm < m < km', 'Minute < Hour < Day < Month < Year'],
        },
        {
          title: 'Dictionary Order',
          color: 'amber',
          items: ['Compare letter by letter left→right', 'Shorter prefix wins (Real < Reality)', 'Check MCQ start/end numbers!'],
        },
      ],
    },
    flowchart: {
      title: 'Word Sequence Elimination Flowchart',
      subtitle: 'Lock extremes first to solve in under 15 seconds',
      steps: [
        {
          id: 'w1',
          type: 'start',
          title: 'Identify Ordering Basis',
          detail: 'Determine rule: Chronological/Process, Biological Size, or Dictionary Alphabetical.',
          color: 'emerald',
        },
        {
          id: 'w2',
          type: 'process',
          title: 'Lock First Item & Last Item Immediately',
          detail: 'Spot origin (Seed / Application / Atom) and end goal (Fruit / Joining / Organism).',
          color: 'sky',
        },
        {
          id: 'w3',
          type: 'decision',
          title: 'Prompt Asks Ascending or Descending / Dictionary?',
          detail: 'Double-check direction (smallest→largest vs largest→smallest).',
          color: 'amber',
          yesBranch: { label: 'DICTIONARY', outcome: 'Scan character index 1, 2, 3... shorter prefix precedes longer' },
          noBranch: { label: 'PROCESS / SIZE', outcome: 'Order dependencies ("what must happen before step X?")' },
        },
        {
          id: 'w4',
          type: 'end',
          title: 'Match Digit Sequence with Options',
          detail: 'Eliminate options missing your locked start/end digits.',
          color: 'emerald',
        },
      ],
    },
  },

  'data-sufficiency': {
    topicId: 'data-sufficiency',
    specialDiagram: 'ds_matrix',
    specialDiagramTitle: 'Data Sufficiency A–E Evaluation Decision Matrix',
    mindMap: {
      centerTitle: 'Data Sufficiency',
      centerSubtitle: 'Judge Uniqueness of Answer Without Over-Calculating',
      branches: [
        {
          title: '3-Part Prompt Structure',
          color: 'sky',
          items: ['1 Main Question', 'Statement I', 'Statement II'],
        },
        {
          title: 'Standard Patterns (A–E)',
          color: 'indigo',
          items: ['A: I alone sufficient', 'B: II alone sufficient', 'C: Both I & II needed together', 'D: Either I or II alone', 'E: Neither sufficient'],
        },
        {
          title: 'Yes / No Question Rule',
          color: 'emerald',
          items: ['Definitely YES → Sufficient', 'Definitely NO → Sufficient', 'Sometimes Yes/No → INSUFFICIENT'],
        },
        {
          title: 'Classic Exam Traps',
          color: 'rose',
          items: ['NEVER combine I & II early!', 'Watch x² = 9 → ±3 (two values)', 'Do not assume positive/integer'],
        },
      ],
    },
    flowchart: {
      title: 'Strict Independent Testing Flowchart (No Early Mixing)',
      subtitle: 'Prevents the #1 error of jumping to C when D or A/B is true',
      steps: [
        {
          id: 'ds1',
          type: 'start',
          title: 'Evaluate Statement I ALONE (Hide II)',
          detail: 'Does Statement I guarantee ONE unique value or a definite Yes/No?',
          color: 'emerald',
        },
        {
          id: 'ds2',
          type: 'decision',
          title: 'Is Statement I Sufficient Alone?',
          detail: 'Save result (I = PASS or FAIL), then COMPLETELY FORGET Statement I.',
          color: 'amber',
          yesBranch: { label: 'I = YES', outcome: 'Test II alone → YES means D · NO means A' },
          noBranch: { label: 'I = NO', outcome: 'Test II alone → YES means B · NO means Combine I + II' },
        },
        {
          id: 'ds3',
          type: 'decision',
          title: 'If Both Failed Alone: Combine I + II',
          detail: 'Check if n equations solve n unknowns cleanly without ± ambiguity.',
          color: 'sky',
          yesBranch: { label: 'UNIQUE', outcome: 'Answer: C (Both together sufficient)' },
          noBranch: { label: 'AMBIGUOUS / SHORT', outcome: 'Answer: E (Neither alone nor together)' },
        },
        {
          id: 'ds4',
          type: 'end',
          title: 'Verify Exam Option Convention',
          detail: 'Confirm A–E wording matches the prompt header before marking.',
          color: 'emerald',
        },
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 2: 24SD311 QUANTITATIVE APTITUDE — FOUNDATION (TOPICS 1 TO 6)
  // ═══════════════════════════════════════════════════════════════════════════
  divisibility: {
    topicId: 'divisibility',
    specialDiagram: 'quant_divisibility',
    specialDiagramTitle: 'Division Algorithm Bar & Divisibility Rules Matrix (2 to 12)',
    mindMap: {
      centerTitle: 'Divisibility',
      centerSubtitle: 'A = B × K · Zero Remainder Without Long Division',
      branches: [
        {
          title: 'Division Algorithm',
          color: 'sky',
          items: ['Dividend = Divisor × Q + R', '25 = 4 × 6 + 1 (R=1 ⇒ No)', '24 ÷ 6 = 4 (R=0 ⇒ Divisible)'],
        },
        {
          title: 'Trailing Digit Rules',
          color: 'indigo',
          items: ['2: Even last digit (0,2,4,6,8)', '4: Last 2 digits ÷ 4 (5316)', '8: Last 3 digits ÷ 8 (1232)', '5: Ends 0 or 5 · 10: Ends 0'],
        },
        {
          title: 'Digit Sum & 11 Rule',
          color: 'emerald',
          items: ['3: Sum of digits ÷ 3 (1236→12)', '9: Sum of digits ÷ 9 (729→18)', '11: Alt sum diff = 0 or 11k (121)'],
        },
        {
          title: 'Rule of 7 & Co-Primes',
          color: 'amber',
          items: ['7: Rest − 2×(last) → repeat (203)', '6: Both 2 & 3 (234)', '12: Both 3 & 4 Co-Prime! (312)'],
        },
        {
          title: 'Exam Problems & Traps',
          color: 'rose',
          items: ['45X ÷ 3 ⇒ min X = 0 (0,3,6,9)', '52X ÷ 9 ⇒ X = 2 (7+X=9)', 'Add to N = Divisor − Remainder (100÷7 ⇒ add 5)'],
        },
      ],
    },
    flowchart: {
      title: 'Divisibility, Missing-Digit & Remainder Flowchart',
      subtitle: 'Pick trailing checks first, then digit sums & co-prime composite pairs',
      steps: [
        {
          id: 'dv1',
          type: 'start',
          title: 'Inspect Divisor Structure',
          detail: 'Check whether divisor is a power of 2/5 (2,4,5,8,10), sum rule (3,9), 7/11, or composite (6,12).',
          color: 'emerald',
        },
        {
          id: 'dv2',
          type: 'process',
          title: 'Apply Direct Last-Digit / Digit-Sum Rule',
          detail: 'Trailing digits need no addition; 3 & 9 sum all digits; 11 alternates (Odd − Even).',
          color: 'sky',
        },
        {
          id: 'dv3',
          type: 'decision',
          title: 'Is Divisor Composite (6 or 12) OR Finding Smallest Add?',
          detail: 'Choose co-prime factor test vs remainder deficit calculation.',
          color: 'amber',
          yesBranch: { label: 'COMPOSITE → Co-Prime Split', outcome: '6 → (2, 3) · 12 → (3, 4) — NEVER test non-coprime (2, 6)!' },
          noBranch: { label: 'ADDITION / MISSING X', outcome: 'Missing X: align sum mod 3/9 · Smallest Add = Divisor − R' },
        },
        {
          id: 'dv4',
          type: 'end',
          title: 'Confirm Zero Remainder Condition',
          detail: 'Verify Dividend = Divisor × Quotient + 0 holds cleanly.',
          color: 'emerald',
        },
      ],
    },
  },

  hcf: {
    topicId: 'hcf',
    specialDiagram: 'quant_hcf',
    specialDiagramTitle: 'Factor Venn Overlap, Euclid Division Ladder & Tile Grid',
    mindMap: {
      centerTitle: 'HCF (GCD)',
      centerSubtitle: 'Largest Positive Integer Dividing All Given Numbers',
      branches: [
        {
          title: 'Method 1: Factor Listing',
          color: 'sky',
          items: ['12: {1,2,3,4,6,12}', '18: {1,2,3,6,9,18}', 'Common {1,2,3,6} → HCF = 6', 'Best for small integers'],
        },
        {
          title: 'Method 2: Prime Factorization',
          color: 'indigo',
          items: ['24 = 2³ × 3 · 36 = 2² × 3²', 'Pick SMALLEST common powers', 'HCF = 2² × 3 = 12', 'Multi-num (24,36,60) → 12'],
        },
        {
          title: 'Method 3: Division (Euclid)',
          color: 'emerald',
          items: ['Fastest for large numbers', '48 = 18×2 + 12', '18 = 12×1 + 6 → 12 = 6×2 + 0', 'Last non-zero rem = 6'],
        },
        {
          title: 'Real-Life Applications',
          color: 'amber',
          items: ['Identical fruit groups: (24,36)→12', 'Max rope pieces: (24,36,48)→12 m', 'Largest square tile: (120×180)→60 cm'],
        },
        {
          title: 'HCF Properties & Traps',
          color: 'rose',
          items: ['Co-prime HCF(15,16) = 1', 'HCF ≤ smallest number given', 'Never confuse with LCM (min vs max)'],
        },
      ],
    },
    flowchart: {
      title: 'Step-by-Step HCF Computation & Word-Problem Flowchart',
      subtitle: 'Pick Prime Power Min vs Euclidean Division in seconds',
      steps: [
        {
          id: 'hcf1',
          type: 'start',
          title: 'Spot HCF Trigger Words',
          detail: 'Look for "largest equal piece", "maximum groups", "greatest divisor", or "largest square tile".',
          color: 'emerald',
        },
        {
          id: 'hcf2',
          type: 'decision',
          title: 'Are Numbers Small/Medium OR Large Pair?',
          detail: 'Choose Prime Power Comparison vs Euclidean Repeated Division.',
          color: 'amber',
          yesBranch: { label: 'SMALL/MULTI → Prime Powers', outcome: 'Factorize each N; multiply ONLY common primes with SMALLEST exponents' },
          noBranch: { label: 'LARGE PAIR → Division Method', outcome: 'Divide larger by smaller (a = bq + r); shift divisor ← rem until r = 0' },
        },
        {
          id: 'hcf3',
          type: 'process',
          title: 'Interpret Word-Problem Items',
          detail: 'If splitting fruits/groups, compute items per group = Count ÷ HCF (e.g. 2 apples, 3 oranges).',
          color: 'sky',
        },
        {
          id: 'hcf4',
          type: 'end',
          title: 'Verify HCF Divides Every Input',
          detail: 'Confirm HCF ≤ min(inputs) and no remainder remains.',
          color: 'emerald',
        },
      ],
    },
  },

  lcm: {
    topicId: 'lcm',
    specialDiagram: 'quant_lcm',
    specialDiagramTitle: 'Coinciding Multiples Timeline, Division Ladder & HCF×LCM Identity',
    mindMap: {
      centerTitle: 'LCM',
      centerSubtitle: 'Smallest Positive Multiple Divisible by All Given Numbers',
      branches: [
        {
          title: 'Method 1: Listing Multiples',
          color: 'sky',
          items: ['4: 4, 8, 12, 16, 20, 24...', '6: 6, 12, 18, 24...', 'First shared match: 12'],
        },
        {
          title: 'Method 2: Prime Factorization',
          color: 'violet',
          items: ['12 = 2² × 3 · 18 = 2 × 3²', 'Take HIGHEST power of ALL primes', 'LCM = 2² × 3² = 36', 'Opposite of HCF!'],
        },
        {
          title: 'Method 3: Division Ladder',
          color: 'emerald',
          items: ['12, 18, 24 ÷ 2 → 6, 9, 12', '÷ 2 → 3, 9, 6 · ÷ 3 → 1, 3, 2...', 'Multiply divisors: 2×2×3×3 = 36'],
        },
        {
          title: 'HCF × LCM Relationship',
          color: 'amber',
          items: ['HCF × LCM = a × b', '6 × LCM = 12 × 18 ⇒ 36', 'Strict for TWO numbers only!'],
        },
        {
          title: 'Applications & HCF Diff',
          color: 'rose',
          items: ['Bells (6 & 8m) → 24 min', 'Signals (30,45,60s) → 180s = 3m', 'Least div by 4,6,10 → 60'],
        },
      ],
    },
    flowchart: {
      title: 'LCM & Coinciding-Event Solving Flowchart',
      subtitle: 'Distinguish HCF vs LCM cleanly and convert seconds to minutes',
      steps: [
        {
          id: 'lcm1',
          type: 'start',
          title: 'Spot LCM Trigger Words',
          detail: 'Look for "ring together again", "change simultaneously", "least number divisible by all".',
          color: 'emerald',
        },
        {
          id: 'lcm2',
          type: 'decision',
          title: 'Is This a 2-Number Problem With Known HCF?',
          detail: 'Example: HCF(12, 18) = 6, find LCM.',
          color: 'amber',
          yesBranch: { label: 'YES → Product Formula', outcome: 'Compute LCM = (a × b) / HCF immediately (warning: 2 numbers only!)' },
          noBranch: { label: 'NO → Prime Power / Ladder', outcome: 'Take HIGHEST power of ALL primes across 2+ numbers (e.g. 30,45,60 → 180)' },
        },
        {
          id: 'lcm3',
          type: 'process',
          title: 'Align Output Units Cleanly',
          detail: 'Convert 180 seconds → 3 minutes when time-interval options use minutes.',
          color: 'sky',
        },
        {
          id: 'lcm4',
          type: 'end',
          title: 'Verify LCM Is a Multiple of Every Input',
          detail: 'Confirm LCM ≥ max(inputs) and every given number divides it cleanly.',
          color: 'emerald',
        },
      ],
    },
  },

  'numbers-basics': {
    topicId: 'numbers-basics',
    specialDiagram: 'quant_number_system',
    specialDiagramTitle: 'Number Set Hierarchy (N⊂W⊂Z⊂Q⊂R), Parity Rules & Place Value',
    mindMap: {
      centerTitle: 'Number System',
      centerSubtitle: 'Classification, Parity, Primes, Remainders & Master Sums',
      branches: [
        {
          title: 'Taxonomy (N, W, Z, Q, I, R)',
          color: 'sky',
          items: ['N={1,2,3...} · W={0,1,2...}', 'Z={...,-2,-1,0,1,2...}', 'Q = p/q (0.5, 0.333...)', 'I: √2, √3, π (√9=3 is Rational!)'],
        },
        {
          title: 'Even & Odd Operations',
          color: 'emerald',
          items: ['Even=2n, Odd=2n+1', 'E+E=E, O+O=E, E+O=O', 'O×O=O, E×E=E, E×O=E'],
        },
        {
          title: 'Primes & Co-Primes',
          color: 'violet',
          items: ['2 = smallest & only even prime', '1 = neither prime nor composite', 'Co-prime HCF = 1 (8 & 15, 8 & 9)'],
        },
        {
          title: 'Consecutive & Place Value',
          color: 'amber',
          items: ['Int: n, n+1, n+2 (sum 72 ⇒ 23,24,25)', '5832 Face=8, Place=800', 'Even/Odd consecutive: +2 steps'],
        },
        {
          title: 'Modular Remainders',
          color: 'indigo',
          items: ['Always 0 ≤ r < d (29÷5 = 5R4)', 'A+B, A−B, AB mod m', '27×14 mod 5 ≡ 2×4 = 8 ≡ 3'],
        },
        {
          title: 'Master Series Formulas',
          color: 'rose',
          items: ['Sum 1..n = n(n+1)/2 (n=20→210)', 'First n odd = n² (n=10→100)', 'Even: n(n+1) · Avg: (First+Last)/2', 'Squares: n(n+1)(2n+1)/6'],
        },
      ],
    },
    flowchart: {
      title: 'Number System Classification, Remainder & Series Flowchart',
      subtitle: 'Route quickly between set properties, mod arithmetic, and series sums',
      steps: [
        {
          id: 'ns_f1',
          type: 'start',
          title: 'Identify Question Category',
          detail: 'Taxonomy (Rational vs Irrational), Prime/Co-prime check, Consecutive equation, Remainder, or Sum Sₙ.',
          color: 'emerald',
        },
        {
          id: 'ns_f2',
          type: 'decision',
          title: 'Remainder / Modulo Problem OR Series Sum / Consecutive?',
          detail: 'Avoid brute-force multiplication on remainders like 27 × 14 mod 5.',
          color: 'amber',
          yesBranch: { label: 'REMAINDER → Reduce First!', outcome: 'Replace A mod m, B mod m → multiply/add small remainders, keep 0 ≤ r < d' },
          noBranch: { label: 'SERIES / TAXONOMY', outcome: 'Pick n(n+1)/2, n², or algebra x+(x+1)+(x+2); simplify √9=3 before judging I!' },
        },
        {
          id: 'ns_f3',
          type: 'process',
          title: 'Check Boundary Traps',
          detail: 'Confirm 1 was NOT treated as prime, 0 NOT in N, and Face vs Place value distinction holds.',
          color: 'sky',
        },
        {
          id: 'ns_f4',
          type: 'end',
          title: 'Verify Parity & Answer Range',
          detail: 'Check parity (E/O table) or remainder bounds (0 ≤ r < divisor).',
          color: 'emerald',
        },
      ],
    },
  },

  'decimal-fractions': {
    topicId: 'decimal-fractions',
    specialDiagram: 'quant_decimal_fractions',
    specialDiagramTitle: 'Place-Value Scale, Fraction Anchor Bridge & Shift Mechanics',
    mindMap: {
      centerTitle: 'Decimal Fractions',
      centerSubtitle: 'Place Value, Exact Arithmetic & Recurring Bar Algebra',
      branches: [
        {
          title: 'Place Values & 3 Types',
          color: 'sky',
          items: ['0.583: Tenths(5), Hundredths(8), Thousandths(3)', 'Terminating: 0.5, 0.25, 1.75', 'Recurring: 0.333..., 0.2727...', 'Non-Rec: √2, π'],
        },
        {
          title: 'Fraction ↔ Decimal Chart',
          color: 'emerald',
          items: ['1/2=0.5, 1/4=0.25, 3/4=0.75', '1/5=0.2, 1/8=0.125, 3/8=0.375', '1/10=0.1, 1/20=0.05, 1/25=0.04'],
        },
        {
          title: 'Align vs Count (+/−/×)',
          color: 'indigo',
          items: ['+/−: Align dots (25.75+12.50=38.25)', '×: Multiply integers, sum dot places', '2.5×1.2→3.00 · 1.25×0.4→0.500'],
        },
        {
          title: 'Decimal Division & Compare',
          color: 'amber',
          items: ['÷: Multiply both by 10ⁿ to clear divisor', '4.8÷0.12 = 480÷12 = 40', 'Compare by padding zeros: 0.50 > 0.45'],
        },
        {
          title: 'Recurring Algebra',
          color: 'rose',
          items: ['0.333.. ⇒ 10x−x=3 ⇒ 1/3', '0.2727.. ⇒ 100x−x=27 ⇒ 3/11', 'Money: ₹125.50 + ₹75.25 = ₹200.75'],
        },
      ],
    },
    flowchart: {
      title: 'Decimal Operation & Recurring-Fraction Flowchart',
      subtitle: 'Zero decimal-point placement errors across ×, ÷, and bar conversions',
      steps: [
        {
          id: 'df1',
          type: 'start',
          title: 'Inspect Decimal Format',
          detail: 'Terminating arithmetic (+, −, ×, ÷), comparison, or non-terminating recurring bar (...).',
          color: 'emerald',
        },
        {
          id: 'df2',
          type: 'decision',
          title: 'Dividing by a Decimal OR Converting Recurring Decimal?',
          detail: 'Never divide directly with a decimal point left inside the divisor!',
          color: 'amber',
          yesBranch: { label: 'DIVIDE / RECURRING', outcome: 'Divide: ×10/100 to clear divisor dot · Recurring: solve 10ˣx − x (k digits ⇒ /9s)' },
          noBranch: { label: '+ / − / × / COMPARE', outcome: '+/− & Compare: align decimal points & pad 0s · ×: count sum of dot places' },
        },
        {
          id: 'df3',
          type: 'process',
          title: 'Simplify Resulting Fractions by HCF',
          detail: 'E.g. 0.625 = 625/1000 ÷ 125 = 5/8; 0.125 = 125/1000 = 1/8.',
          color: 'sky',
        },
        {
          id: 'df4',
          type: 'end',
          title: 'Verify Magnitude Estimate',
          detail: 'Sanity check: 4.8 ÷ 0.12 increases (≈40), while 1.25 × 0.4 shrinks (0.5).',
          color: 'emerald',
        },
      ],
    },
  },

  'powers-exponents': {
    topicId: 'powers-exponents',
    specialDiagram: 'quant_powers_exponents',
    specialDiagramTitle: 'Power Anatomy (2⁴=16), Powers-of-2 Chart & 9 Exponent Laws',
    mindMap: {
      centerTitle: 'Powers & Exponents',
      centerSubtitle: 'Repeated Multiplication, 9 Laws, Roots & Lookup Tables',
      branches: [
        {
          title: 'Anatomy & Basic Powers',
          color: 'sky',
          items: ['2⁴ = 2×2×2×2 = 16', 'Base = 2, Exponent = 4', '3⁴ = 81 · 10³ = 1000', '2³=8, 3³=27, 4²=16, 5²=25'],
        },
        {
          title: 'Core Combining Laws',
          color: 'indigo',
          items: ['aᵐ×aⁿ = aᵐ⁺ⁿ (2³×2⁵ = 2⁸=256)', 'aᵐ/aⁿ = aᵐ⁻ⁿ (3⁷/3⁴ = 3³=27)', '(aᵐ)ⁿ = aᵐⁿ ((2³)² = 64)', '(2⁴×2³)/2⁵ = 2² = 4'],
        },
        {
          title: 'Distribute, 0 & 1 Laws',
          color: 'emerald',
          items: ['(ab)ⁿ = aⁿbⁿ ((2×3)² = 36)', '(a/b)ⁿ = aⁿ/bⁿ ((2/3)² = 4/9)', 'a⁰ = 1 (25⁰=1, 0⁰ undefined)', 'a¹ = a (12¹ = 12)'],
        },
        {
          title: 'Negative & Fractional',
          color: 'amber',
          items: ['a⁻ⁿ = 1/aⁿ (5⁻² = 1/25)', '2⁻² + 3⁻¹ = 1/4 + 1/3 = 7/12', 'a^(1/n) = ⁿ√a (27^(1/3) = 3)', '81^(3/4) → 3³ = 27'],
        },
        {
          title: 'Speed Memory Tables',
          color: 'rose',
          items: ['Squares 1–20 (16²=256, 20²=400)', 'Cubes 1–10 (7³=343, 10³=1000)', 'Powers of 2: 2⁰=1 .. 2¹⁰=1024', 'Solve 5ˣ×5³=5⁸ ⇒ x=5'],
        },
      ],
    },
    flowchart: {
      title: 'Exponent Simplification & Equation Flowchart',
      subtitle: 'Apply the 9 Laws cleanly without negative/tower mistakes',
      steps: [
        {
          id: 'pe_1',
          type: 'start',
          title: 'Inspect Bases & Exponent Signs',
          detail: 'Check for matching bases, parentheses vs tower, negative signs, or fractional roots p/q.',
          color: 'emerald',
        },
        {
          id: 'pe_2',
          type: 'decision',
          title: 'Contains Negative or Fractional Exponents (e.g. 5⁻², 81^(3/4))?',
          detail: 'Handle reciprocal and root steps BEFORE combining across addition (+).',
          color: 'amber',
          yesBranch: { label: 'YES → Invert / Root First', outcome: 'a⁻ⁿ → 1/aⁿ (e.g. 2⁻²+3⁻¹ = 1/4+1/3) · a^(p/q) → (ⁿ√a)ᵖ (81^(1/4)=3 → 27)' },
          noBranch: { label: 'SAME BASE → Combine Powers', outcome: 'Add exponents for ×, subtract for ÷, multiply across parentheses (aᵐ)ⁿ' },
        },
        {
          id: 'pe_3',
          type: 'process',
          title: 'Equate Exponents if Solving Unknown x',
          detail: 'Once rewritten as aᶠ⁽ˣ⁾ = aᵍ, set f(x) = g cleanly (e.g. 5^(x+3) = 5⁸ ⇒ x = 5).',
          color: 'sky',
        },
        {
          id: 'pe_4',
          type: 'end',
          title: 'Confirm Edge Constraints & Tables',
          detail: 'Check a ≠ 0 for a⁰=1, 0⁰ undefined, and recall 2⁰..2¹⁰ / squares 1–20.',
          color: 'emerald',
        },
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 3: APPLIED & ENGINEERING MATHEMATICS
  // ═══════════════════════════════════════════════════════════════════════════
  'profit-and-loss': {
    topicId: 'profit-and-loss',
    specialDiagram: 'profit_price_flow',
    specialDiagramTitle: 'CP → Markup (MP) → Discount → SP & Multiplier Chain',
    mindMap: {
      centerTitle: 'Profit & Loss',
      centerSubtitle: 'CP Is Base for Profit/Loss · MP Is Base for Discount',
      branches: [
        { title: 'Base Pricing Chain', color: 'sky', items: ['CP (Cost) → +Markup → MP (Marked)', 'MP → −Discount → SP (Selling)', 'Profit/Loss % ALWAYS on CP!'] },
        { title: 'Successive Formulas', color: 'amber', items: ['2 Discounts: a + b − ab/100', 'Markup x%, Disc y%: x − y − xy/100', 'Chain Multipliers: ×1.4 × 0.75 = ×1.05'] },
        { title: 'Special Trade Rules', color: 'rose', items: ['Same SP at +x% & −x% ⇒ Net Loss x²/100%', 'False weight: (True−False)/False × 100'] },
        { title: 'Fraction Multipliers', color: 'emerald', items: ['+12.5% = ×9/8 (SP/CP)', '−20% = ×4/5', '+25% = ×5/4 · Assume CP=100'] },
      ],
    },
    flowchart: {
      title: 'CP / MP / SP Multiplier Solving Flowchart',
      subtitle: 'Eliminate long equations by chaining pricing multipliers',
      steps: [
        { id: 'pl1', type: 'start', title: 'Anchor CP (or Assume CP = 100)', detail: 'Use CP = 100 for percentage-only prompts; otherwise map CP, MP, SP.', color: 'emerald' },
        { id: 'pl2', type: 'process', title: 'Chain Markup & Discount Multipliers', detail: 'MP = CP × (1 + m/100) → SP = MP × (1 − d/100) = CP × (1 ± p/100).', color: 'sky' },
        { id: 'pl3', type: 'decision', title: 'Two Items Sold at Same SP (+x% and −x%)?', detail: 'Do NOT assume 0% no-loss!', color: 'amber', yesBranch: { label: 'YES → Always Net Loss', outcome: 'Net Loss % = x² / 100 % (e.g. ±10% ⇒ 1% loss)' }, noBranch: { label: 'NO → False Weight / Direct?', outcome: 'False weight gain % = (Error / False weight used) × 100' } },
        { id: 'pl4', type: 'end', title: 'Compute Target Value & Base Check', detail: 'Confirm profit % denominator is CP and discount % denominator is MP.', color: 'emerald' },
      ],
    },
  },

  'simple-interest': {
    topicId: 'simple-interest',
    specialDiagram: 'si_ci_growth',
    specialDiagramTitle: 'Simple Interest Linear Growth & R×T Interchangeability',
    mindMap: {
      centerTitle: 'Simple Interest',
      centerSubtitle: 'Interest Earned Only on Original Principal P',
      branches: [
        { title: 'Core Equations', color: 'sky', items: ['SI = (P × R × T) / 100', 'Amount A = P + SI = P(1 + RT/100)', 'Months/12 · Days/365'] },
        { title: 'Doubling & Multiplier', color: 'emerald', items: ['Double: R × T = 100', 'Triple: R × T = 200', 'n times: R = (n − 1)×100 / T'] },
        { title: 'Split & Borrow-Lend', color: 'amber', items: ['Borrow-Lend Gain = P(R₂−R₁)T/100', 'Equal Interest: P₁R₁T₁ = P₂R₂T₂', 'R and T are interchangeable!'] },
        { title: 'Two-Time Amounts', color: 'violet', items: ['A(t₂) − A(t₁) = SI for (t₂ − t₁) yrs', 'Find annual SI first → subtract to get P'] },
      ],
    },
    flowchart: {
      title: 'Simple Interest Problem-Solving Flowchart',
      subtitle: 'Quick path through doubling, two-amount, and split-sum prompts',
      steps: [
        { id: 'si1', type: 'start', title: 'Verify Interest Type & Time Unit', detail: 'Convert months (/12) or days (/365) to years cleanly.', color: 'emerald' },
        { id: 'si2', type: 'decision', title: 'Are Two Amounts at Times t₁ & t₂ Given?', detail: 'Example: ₹6,600 in 2 yrs & ₹7,500 in 5 yrs.', color: 'amber', yesBranch: { label: 'YES → Subtract Amounts', outcome: 'Annual SI = (A₂ − A₁)/(t₂ − t₁) → P = A₁ − t₁×SI_yr' }, noBranch: { label: 'NO → Direct / Doubling?', outcome: 'Doubling: RT = 100(n−1) · Split equal SI: P₁R₁T₁ = P₂R₂T₂' } },
        { id: 'si3', type: 'process', title: 'Distinguish SI vs Amount A', detail: 'Check carefully whether question asks Interest alone or Total Amount (P + SI).', color: 'sky' },
        { id: 'si4', type: 'end', title: 'Sanity Check Units', detail: 'Verify annual interest stays constant every year under SI.', color: 'emerald' },
      ],
    },
  },

  'compound-interest': {
    topicId: 'compound-interest',
    specialDiagram: 'si_ci_growth',
    specialDiagramTitle: 'Compound Multiplier Growth & CI − SI Difference Tree',
    mindMap: {
      centerTitle: 'Compound Interest',
      centerSubtitle: 'Interest Compounds on Principal + Prior Interest',
      branches: [
        { title: 'Compounding Formulas', color: 'indigo', items: ['Annual: A = P(1 + R/100)ⁿ', 'Half-yearly: (1 + R/200)²ⁿ', 'Quarterly: (1 + R/400)⁴ⁿ'] },
        { title: 'CI − SI Shortcut', color: 'emerald', items: ['2 Years: P(R/100)²', '3 Years: P(R/100)²(3 + R/100)', '2-Yr Effective Rate: 2R + R²/100'] },
        { title: 'Growth & Depreciation', color: 'amber', items: ['Growth: P(1 + R/100)ⁿ', 'Depreciation: P(1 − R/100)ⁿ', 'Rule of 72: Double ≈ 72/R yrs'] },
        { title: 'Powers & Instalments', color: 'rose', items: ['1.1²=1.21, 1.1³=1.331, 1.05²=1.1025', 'Sum ×k every T yrs ⇒ kⁿ in nT yrs', 'Loan L = x/(1+r) + x/(1+r)²'] },
      ],
    },
    flowchart: {
      title: 'Compound Interest Period & Difference Flowchart',
      subtitle: 'Pick exact compounding adjustment or 2-year effective shortcut',
      steps: [
        { id: 'ci1', type: 'start', title: 'Check Compounding Frequency', detail: 'Annual (k=1), Half-yearly (k=2), or Quarterly (k=4).', color: 'emerald' },
        { id: 'ci2', type: 'process', title: 'Scale Rate & Periods', detail: 'Divide rate by k (R/k) and multiply years by k (k×n). Never forget either half!', color: 'sky' },
        { id: 'ci3', type: 'decision', title: 'Compare CI vs SI or Exponential Growth?', detail: 'Check if finding 2/3-year difference, depreciation, or k-times tripling.', color: 'amber', yesBranch: { label: 'CI − SI OR k-TIMES', outcome: '2yr Diff = P(R/100)² · Growth: match powers (3¹=T₁, 3ⁿ=nT₁)' }, noBranch: { label: 'STANDARD / FRACTION TIME', outcome: 'Chain multipliers (×1.1ⁿ); fractional yr via SI on whole-yr A' } },
        { id: 'ci4', type: 'end', title: 'Subtract P for CI (Unless Amount Asked)', detail: 'Return CI = A − P cleanly.', color: 'emerald' },
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 3: ENGINEERING MATHEMATICS — MODERATE PROBLEMS (CHAPTERS 17 TO 21)
  // ═══════════════════════════════════════════════════════════════════════════
  logarithms: {
    topicId: 'logarithms',
    specialDiagram: 'log_identities',
    specialDiagramTitle: 'Logarithm Law Wheel, Base Change & Digit-Count Anchors',
    mindMap: {
      centerTitle: 'Logarithms',
      centerSubtitle: 'logₐ x = y ⇔ aʸ = x  (a > 0, a ≠ 1, x > 0)',
      branches: [
        { title: 'Fundamental Laws', color: 'sky', items: ['Product: log(mn) = log m + log n', 'Quotient: log(m/n) = log m − log n', 'Power: log(mⁿ) = n log m'] },
        { title: 'Base Change & Chains', color: 'indigo', items: ['logₐ m = logᵇ m / logᵇ a', 'Chain: logₐ b × logᵇ c = logₐ c', 'Base power: logₐᵏ m = (1/k) logₐ m'] },
        { title: 'Base-10 Benchmarks', color: 'emerald', items: ['log 2 ≈ 0.3010 · log 3 ≈ 0.4771', 'log 5 ≈ 0.6990 · log 7 ≈ 0.8451', 'Digits in N = ⌊log₁₀ N⌋ + 1'] },
        { title: 'Domain Guardrails', color: 'rose', items: ['Argument MUST be > 0!', 'Reject extraneous − roots', 'log(m+n) ≠ log m + log n'] },
      ],
    },
    flowchart: {
      title: 'Logarithm Equation & Digit Counting Flowchart',
      subtitle: 'Never lose marks on invalid negative roots',
      steps: [
        { id: 'l1', type: 'start', title: 'Note Domain Constraints First', detail: 'Every log argument > 0 and base > 0, ≠ 1.', color: 'emerald' },
        { id: 'l2', type: 'decision', title: 'Single Logarithm or Multiple Logs?', detail: 'Are we counting digits, simplifying chains, or solving log(A) + log(B) = C?', color: 'amber', yesBranch: { label: 'COMBINE TO SINGLE LOG', outcome: 'Collapse +/− to ×/÷ → convert logₐ X = Y into X = aʸ' }, noBranch: { label: 'COUNT DIGITS / COMPARE', outcome: 'Take log₁₀(aᵇ) = b log₁₀(a) → Digits = ⌊result⌋ + 1' } },
        { id: 'l3', type: 'process', title: 'Solve Algebraic Equation & Test Roots', detail: 'Substitute every solution back into original arguments to discard x ≤ 0.', color: 'indigo' },
        { id: 'l4', type: 'end', title: 'Output Valid Roots Only', detail: 'Keep only roots satisfying domain > 0.', color: 'emerald' },
      ],
    },
  },

  'permutations-and-combinations': {
    topicId: 'permutations-and-combinations',
    specialDiagram: 'pnc_decision_tree',
    specialDiagramTitle: 'Counting Model Selector: Permutation vs Combination vs Stars & Bars',
    mindMap: {
      centerTitle: 'Permutations & Combinations',
      centerSubtitle: 'Does Order Matter? Repetition Allowed? Restrictions?',
      branches: [
        { title: 'AND vs OR + Basic', color: 'sky', items: ['AND → Multiply (m × n)', 'OR → Add (m + n)', 'ⁿPᵣ = n!/(n−r)! (Order YES)', 'ⁿCᵣ = n!/[r!(n−r)!] (Order NO)'] },
        { title: 'Special Arrangements', color: 'violet', items: ['Identical items: n!/(p!q!r!)', 'Circular: (n − 1)!', 'Necklace/Garland: (n − 1)!/2', 'Repetition: nʳ'] },
        { title: 'Block & Complement Tricks', color: 'emerald', items: ['Together → Tie into 1 block × internal!', 'Never Together → Gaps or Total − Together', 'At least k → Total − Unwanted'] },
        { title: 'Stars & Bars / Board', color: 'amber', items: ['Non-neg sum=n: ⁿ⁺ʳ⁻¹Cᵣ₋₁', 'Positive sum=n: ⁿ⁻¹Cᵣ₋₁', '8×8 Rectangles: ⁹C₂² = 1296 · Squares: 204'] },
      ],
    },
    flowchart: {
      title: 'Combinatorics Decision Flowchart (Order vs Selection)',
      subtitle: 'Pick exact counting model before computing any factorial',
      steps: [
        { id: 'pc1', type: 'start', title: 'Translate Word Prompt', detail: 'Identify keywords: "arrange / rank / digits" vs "select / committee / handshake".', color: 'emerald' },
        { id: 'pc2', type: 'decision', title: 'Does Order of Items Matter?', detail: 'Swap two chosen items — does it create a different outcome?', color: 'amber', yesBranch: { label: 'YES → Permutation', outcome: 'Distinct: ⁿPᵣ · Identical: n!/(p!q!) · Circle: (n−1)!' }, noBranch: { label: 'NO → Combination', outcome: 'Use ⁿCᵣ; for identical distribution use Stars & Bars' } },
        { id: 'pc3', type: 'process', title: 'Handle Restrictions & "At Least" Clauses', detail: 'Fill restricted seats first; tie "together" items into 1 block; use Complement for "at least".', color: 'sky' },
        { id: 'pc4', type: 'end', title: 'Simplify & Divide Out Repeated Factorials', detail: 'Avoid double counting across overlapping committee subsets.', color: 'emerald' },
      ],
    },
  },

  probability: {
    topicId: 'probability',
    specialDiagram: 'probability_paths',
    specialDiagramTitle: 'Probability Space, Independent/Sequential & Bayes Tree Diagram',
    mindMap: {
      centerTitle: 'Probability',
      centerSubtitle: 'P(E) = Favourable / Total  (0 ≤ P ≤ 1)',
      branches: [
        { title: 'Sample Spaces', color: 'sky', items: ['n coins: 2ⁿ', '2 dice: 36 (Sums 2..12: 1..6..1)', 'Deck: 52 (4 suits × 13)'] },
        { title: 'Core Event Laws', color: 'emerald', items: ['Complement: P(≥1) = 1 − P(none)', 'Union: P(A∪B) = P(A)+P(B)−P(A∩B)', 'Binomial: ⁿCₖ pᵏ(1−p)ⁿ⁻ᵏ'] },
        { title: 'Sequential Draws', color: 'amber', items: ['With replacement → Independent', 'Without replacement → Shrinking pool', 'Use Combinations ⁿCᵣ directly!'] },
        { title: 'Conditional & Bayes', color: 'violet', items: ['P(A|B) = P(A∩B)/P(B)', 'Bayes: P(Bᵢ|A) = Branch Bᵢ / Total P(A)', 'Expected Value: Σ x·P(x)'] },
      ],
    },
    flowchart: {
      title: 'Probability & Bayes Theorem Flowchart',
      subtitle: 'Pick direct counting, complement, or weighted tree branches',
      steps: [
        { id: 'pr1', type: 'start', title: 'Identify Experiment & Independence', detail: 'Note coin/dice/card pool & "with replacement" vs "without replacement".', color: 'emerald' },
        { id: 'pr2', type: 'decision', title: 'Contains "At Least One" or "Given / Came From"?', detail: 'Check for complement trigger or reverse conditional probability.', color: 'amber', yesBranch: { label: 'AT LEAST / BAYES', outcome: 'At least 1 → 1 − P(none) · Bayes → P(Branch) / Total ΣBranches' }, noBranch: { label: 'DIRECT / UNION', outcome: 'All-at-once draws: use ⁿCᵣ/ᴺCᵣ · Union: subtract P(A∩B)' } },
        { id: 'pr3', type: 'process', title: 'Multiply Along Branches, Add Across Cases', detail: 'Verify every mutually exclusive scenario sums cleanly.', color: 'sky' },
        { id: 'pr4', type: 'end', title: 'Verify 0 ≤ P ≤ 1 & Reduce Fraction', detail: 'Confirm total probability appears in Bayes denominator.', color: 'emerald' },
      ],
    },
  },

  'number-system-advanced': {
    topicId: 'number-system-advanced',
    specialDiagram: 'modular_arithmetic',
    specialDiagramTitle: 'Remainder Theorem Selection: Negative Mod, Fermat, Euler & Wilson',
    mindMap: {
      centerTitle: 'Number System (Advanced)',
      centerSubtitle: 'Bases, Modular Congruences & Classic Remainder Theorems',
      branches: [
        { title: 'Base Conversions', color: 'sky', items: ['Dec → Base b: Divide & read UP', 'Base b → Dec: Σ digit × bⁿ', 'Binary ↔ Hex: group 4 bits'] },
        { title: 'Modular Theorems', color: 'indigo', items: ['Negative Mod: 17 ≡ −1 (mod 18)', 'Fermat: a^(p−1) ≡ 1 (mod p)', 'Euler: a^φ(n) ≡ 1 (mod n)', 'Wilson: (p−1)! ≡ −1 (mod p)'] },
        { title: 'Last Two Digits & Poly', color: 'emerald', items: ['7⁴ = 2401 ≡ 01 (mod 100)', 'Poly Remainder f(x)/(x−a) → f(a)', 'CRT: test multiples against mod 2'] },
        { title: 'Fast Divisibility Forms', color: 'amber', items: ['n³−n div by 6 · n⁵−n div by 30', 'p²−1 div by 24 (prime p>3)', 'Check coprime condition before Fermat!'] },
      ],
    },
    flowchart: {
      title: 'Remainder & Base Conversion Flowchart',
      subtitle: 'Choose negative remainders or Fermat/Euler reduction in 10 seconds',
      steps: [
        { id: 'ns1', type: 'start', title: 'Inspect Base a & Modulus n', detail: 'Check if a is close to a multiple of n (e.g. a = kn ± 1) or gcd(a, n) = 1.', color: 'emerald' },
        { id: 'ns2', type: 'decision', title: 'Can You Reduce Base to ±1 Near Modulus?', detail: 'Example: 17 mod 18 = −1, or 2³ = 8 ≡ 1 mod 7, or 7⁴ = 2401 ≡ 01 mod 100.', color: 'amber', yesBranch: { label: 'YES → Instant Collapse!', outcome: 'Replace base/block with ±1 → evaluate small remaining power' }, noBranch: { label: 'NO → Fermat / Euler / Split', outcome: 'Prime n: a^(n−1)≡1 · Factorial mod p: Wilson (−1) · Composite: split prime powers' } },
        { id: 'ns3', type: 'process', title: 'Keep Negative Results Normalized to [0, n−1]', detail: 'If modular answer is −r, convert to (n − r).', color: 'sky' },
        { id: 'ns4', type: 'end', title: 'Confirm Positive Remainder & Valid Digits', detail: 'Ensure final remainder satisfies 0 ≤ rem < n.', color: 'emerald' },
      ],
    },
  },

  percentage: {
    topicId: 'percentage',
    specialDiagram: 'percentage_base_flow',
    specialDiagramTitle: 'Base-Shift Reversal, Successive Multipliers & Expenditure Equilibrium',
    mindMap: {
      centerTitle: 'Percentage',
      centerSubtitle: 'Base Matters · Chain Multipliers · Fraction Anchors',
      branches: [
        { title: 'Base Comparison & Reversal', color: 'sky', items: ['A is +x% more than B ⇒ B is x/(100+x) less', 'A is −x% less ⇒ B is x/(100−x) more', 'Price +x% ⇒ Consump −x/(100+x)'] },
        { title: 'Successive Changes', color: 'amber', items: ['Net % = a + b + ab/100', '+20% then −20% = −4% (NOT 0!)', 'Chain: P × (1+r₁)(1+r₂)...'] },
        { title: 'Fraction Anchors', color: 'emerald', items: ['1/3=33⅓%, 1/6=16⅔%, 1/8=12.5%', '1/9=11¹⁄₉%, 1/12=8⅓%', 'Trick: x% of y = y% of x!'] },
        { title: 'Exam Scenarios', color: 'violet', items: ['Elections (Valid vs Polled votes)', 'Pass marks (Score + shortfall)', 'Weighted Mixture Averages'] },
      ],
    },
    flowchart: {
      title: 'Percentage Base & Multiplier Solving Flowchart',
      subtitle: 'Prevents the classic wrong-denominator trap',
      steps: [
        { id: 'pe1', type: 'start', title: 'Identify the Exact Base Quantity', detail: 'Value right after "than" or "of" goes in the denominator!', color: 'emerald' },
        { id: 'pe2', type: 'decision', title: 'Single Reversal or Multiple Sequential Changes?', detail: 'Compare "A is x% more than B" vs "rises 20% then falls 10%".', color: 'amber', yesBranch: { label: 'MULTIPLE → Chain Multipliers', outcome: 'Use ×1.2 × 0.9 or a + b + ab/100 (assume start = 100)' }, noBranch: { label: 'REVERSAL / EXPENSE', outcome: 'Up 1/n → Down 1/(n+1) · Down 1/n → Up 1/(n−1)' } },
        { id: 'pe3', type: 'process', title: 'Swap x% of y → y% of x When Helpful', detail: 'Convert awkward percentages (8% of 50 → 50% of 8) or map fractions.', color: 'sky' },
        { id: 'pe4', type: 'end', title: 'Check Percentage Points vs Relative %', detail: 'Confirm answer matches asked quantity (% change vs absolute count).', color: 'emerald' },
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 4: QUANTITATIVE APTITUDE, ADVANCED PROBLEMS I (PROBLEMS ON AGES)
  // ═══════════════════════════════════════════════════════════════════════════
  'problems-on-ages': {
    topicId: 'problems-on-ages',
    specialDiagram: 'ages_timeline',
    specialDiagramTitle: 'Past ↔ Present ↔ Future Timeline: Constant Difference & Ratio Shifts',
    mindMap: {
      centerTitle: 'Problems on Ages',
      centerSubtitle: 'Equal Shift (+t) · Constant Difference (A − B) · Ratio Unit k',
      branches: [
        {
          title: 'Three Core Invariants',
          color: 'sky',
          items: [
            'Everyone ages equally (+t years)',
            'Age difference (A − B) NEVER changes',
            'Ratios shift because +t adds equally',
            'Middle: A − B = C − A ⇒ 2A = B + C',
          ],
        },
        {
          title: 'Ratio Shift Formulas',
          color: 'indigo',
          items: [
            'Present a:b, after t yrs c:d ⇒ k = t(c−d)/(ad−bc)',
            'Present a:b, n yrs ago c:d ⇒ k = n(d−c)/(ad−bc)',
            'Cross-multiply (ak±t)/(bk±t) = c/d',
            '1 unit = difference ÷ |a − b| when diff equal',
          ],
        },
        {
          title: 'Group Total & Averages',
          color: 'emerald',
          items: [
            'Total = Average × Members',
            'm people after t yrs: Sum + m×t',
            'Replace 1 in m: New − Old = m × ΔAvg',
            'Birth year trap: exclude unborn child count!',
          ],
        },
        {
          title: 'Exam Speed & Traps',
          color: 'amber',
          items: [
            '"3 times as old" = 3x (NOT x + 3)',
            'Check signs: −n (ago) vs +t (hence)',
            'Back-substitute middle option to verify',
            'Build Past | Present | Future table',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Problems on Ages Solving Flowchart',
      subtitle: 'Pick Ratio-Unit k, Difference Alignment, or Group-Total Algebra',
      steps: [
        { id: 'ag1', type: 'start', title: 'Draw Past / Present / Future Columns', detail: 'Assign variables (ak, bk or x, y) cleanly to PRESENT ages first.', color: 'emerald' },
        { id: 'ag2', type: 'decision', title: 'Single Ratio + Time Shift OR Group Average?', detail: 'Distinguish two-person ratio equations from multi-member sum/average problems.', color: 'amber', yesBranch: { label: 'RATIO SHIFT → Use k / Difference', outcome: 'Set (ak±t)/(bk±t) = c/d or equalize |a−b| and |c−d| differences' }, noBranch: { label: 'GROUP / RELATION → Total = Avg×m', outcome: 'Shift total by m×t; subtract unborn baby years carefully at birth' } },
        { id: 'ag3', type: 'process', title: 'Verify Both Past & Future Conditions', detail: 'Check every clause ("times as old" vs "years older than") matches solved ages.', color: 'sky' },
        { id: 'ag4', type: 'end', title: 'Check Exact Target Asked', detail: 'Confirm whether question asks present age, age after t years, or sum/ratio.', color: 'emerald' },
      ],
    },
  },

  'speed-time-distance': {
    topicId: 'speed-time-distance',
    specialDiagram: 'std_motion_grid',
    specialDiagramTitle: 'Speed-Time-Distance Conversions, Relative Speed, Trains, Boats & Races',
    mindMap: {
      centerTitle: 'Speed, Time & Distance',
      centerSubtitle: 'D = S × T · Units Match First · Proportionality & Relative Motion',
      branches: [
        {
          title: 'Units & Proportionality',
          color: 'sky',
          items: [
            'km/h → m/s: × 5/18 · m/s → km/h: × 18/5',
            'Const D: S ∝ 1/T (Speed a/b ⇒ Time b/a)',
            'Round trip equal D: Avg = 2xy/(x+y)',
            'Late/Early D = [s₁s₂/(s₂−s₁)] × Δt(hrs)',
          ],
        },
        {
          title: 'Relative Speed & Tracks',
          color: 'indigo',
          items: [
            'Opposite directions: Add (S₁ + S₂)',
            'Same direction / Chase: Subtract (S₁ − S₂)',
            'Circular Track Meet: Track ÷ Rel Speed',
            'Races: "Beats by d m" vs "by t sec"',
          ],
        },
        {
          title: 'Trains & Crossings',
          color: 'emerald',
          items: [
            'Pole / standing person: Length_train ÷ S',
            'Platform / tunnel / bridge: (L + P) ÷ S',
            'Two trains crossing: (L₁ + L₂) ÷ S_rel',
            'Moving walker/train: use relative speed!',
          ],
        },
        {
          title: 'Boats & Streams',
          color: 'amber',
          items: [
            'Downstream = u + v · Upstream = u − v',
            'Still water u = (Down + Up) ÷ 2',
            'Stream speed v = (Down − Up) ÷ 2',
            'Round trip time T = D/(u+v) + D/(u−v)',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Speed, Time & Distance Solving Flowchart',
      subtitle: 'Pick unit scale, relative speed sign, and effective crossing distance cleanly',
      steps: [
        { id: 'std1', type: 'start', title: 'Align Units First (km & h OR m & s)', detail: 'Convert km/h × 5/18 → m/s (for metres/seconds) and minutes ÷ 60 → hours.', color: 'emerald' },
        { id: 'std2', type: 'decision', title: 'Single Object, Two Moving Objects, or Stream?', detail: 'Identify proportionality / round trip vs relative motion / train / boat model.', color: 'amber', yesBranch: { label: 'TWO MOVING → Relative Speed', outcome: 'Same dir: |S₁−S₂| · Opposite: S₁+S₂ · Trains sum L₁+L₂ · Boat: u±v' }, noBranch: { label: 'SINGLE → Constant D or T', outcome: 'Speed×(a/b) ⇒ Time×(b/a) · Equal D avg = 2xy/(x+y)' } },
        { id: 'std3', type: 'process', title: 'Verify Crossing Length & Time Delta Signs', detail: 'Include platform/second train length; add late+early min when signs differ.', color: 'sky' },
        { id: 'std4', type: 'end', title: 'Back-Check Distance = Speed × Time', detail: 'Verify output matches requested unit (km/h, m/s, km, or min/sec).', color: 'emerald' },
      ],
    },
  },

  'arithmetic-progression': {
    topicId: 'arithmetic-progression',
    specialDiagram: 'ap_progression_grid',
    specialDiagramTitle: 'Arithmetic Progression (AP): Linear nth Term, Symmetric Choice & Quadratic Sum',
    mindMap: {
      centerTitle: 'Arithmetic Progression (AP)',
      centerSubtitle: 'Constant d = aₙ − aₙ₋₁ · Linear Term · Quadratic Sum',
      branches: [
        {
          title: 'Core Term Formulas',
          color: 'sky',
          items: [
            'aₙ = a + (n − 1)d · End: l − (n − 1)d',
            'Count n = (l − a)/d + 1 (keep +1!)',
            'Jump terms: d = (aₘ − aₙ)/(m − n)',
            'k means in [a,b]: d = (b − a)/(k + 1)',
          ],
        },
        {
          title: 'Sum & Mean Identities',
          color: 'indigo',
          items: [
            'Sₙ = (n/2)[2a + (n − 1)d] = (n/2)(a + l)',
            'Odd n: Sₙ = n × (middle term)',
            'Equidistant: a₁ + aₙ = a₂ + aₙ₋₁',
            'Sₙ = An² + Bn ⇒ d = 2A, a = A + B',
          ],
        },
        {
          title: 'Symmetric Selection',
          color: 'emerald',
          items: [
            '3 terms: a − d, a, a + d (sum = 3a)',
            '4 terms: a ± d, a ± 3d (diff = 2d)',
            '5 terms: a, a ± d, a ± 2d (sum = 5a)',
            'Sum → a first, then Product → d!',
          ],
        },
        {
          title: 'Special Sums & Traps',
          color: 'amber',
          items: [
            'Σn = n(n+1)/2 · ΣOdd = n² · ΣEven = n(n+1)',
            'Decreasing AP can give TWO valid n!',
            'Multiples: find inside bounds first',
            'Don’t confuse aₙ (term) vs Sₙ (sum)',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Arithmetic Progression Solving Flowchart',
      subtitle: 'Pick direct formula, symmetric choice, or Sₙ − Sₙ₋₁ shortcut',
      steps: [
        { id: 'ap1', type: 'start', title: 'Identify a, d, n, l or Given Equations', detail: 'Find d directly from two terms using d = (aₘ − aₙ)/(m − n) without solving for a first.', color: 'emerald' },
        { id: 'ap2', type: 'decision', title: 'Sum Formula Given (Sₙ = An² + Bn) OR 3/4/5 Terms Sum+Product?', detail: 'Choose the quadratic coefficient trick or symmetric cancellation template.', color: 'amber', yesBranch: { label: 'Sₙ FORMULA / SYMMETRIC', outcome: 'Quadratic Sₙ: d=2A, a=A+B · 3/4/5 terms: pick a±d so d cancels' }, noBranch: { label: 'TERM / SUM / MULTIPLES', outcome: 'Use aₙ = a+(n−1)d, n = (l−a)/d + 1, or Sₙ = (n/2)(a+l)' } },
        { id: 'ap3', type: 'process', title: 'Check Negative Terms & Both Quadratic Roots', detail: 'In decreasing APs verify if zero-sum trailing terms permit two valid values of n.', color: 'sky' },
        { id: 'ap4', type: 'end', title: 'Plug Back into aₙ and Sₙ', detail: 'Confirm term counts (+1) and exact range endpoints for multiples.', color: 'emerald' },
      ],
    },
  },

  'ratio-and-proportion': {
    topicId: 'ratio-and-proportion',
    specialDiagram: 'ratio_proportion_grid',
    specialDiagramTitle: 'Ratio & Proportion: Unit Alignment, Proportionals, Componendo-Dividendo & Mixtures',
    mindMap: {
      centerTitle: 'Ratio & Proportion',
      centerSubtitle: 'a : b = a/b · ad = bc · Same Units & Constant Anchors',
      branches: [
        {
          title: 'Proportionals & Powers',
          color: 'sky',
          items: [
            'Mean proportional: √(ab) (b² = ac)',
            'Third: b²/a · Fourth: bc/a',
            'Compounded: (a:b)×(c:d) = ac : bd',
            'Duplicate: a²:b² · Triplicate: a³:b³',
          ],
        },
        {
          title: 'Linking & Componendo-Div.',
          color: 'indigo',
          items: [
            'Link A:B & B:C ⇒ equalize B (LCM)',
            '(a+b)/(a−b) = m/n ⇒ a/b = (m+n)/(m−n)',
            'Shares in a:b:c ⇒ N×a/(a+b+c)',
            'Equal units × Unit value (coins)',
          ],
        },
        {
          title: 'Direct vs Inverse Variation',
          color: 'emerald',
          items: [
            'Direct: y = kx ⇒ x₁/y₁ = x₂/y₂',
            'Inverse: xy = k ⇒ x₁y₁ = x₂y₂',
            'Workers × Days = Constant Work',
            'Speed : Time = a : b ⇔ b : a',
          ],
        },
        {
          title: 'Mixtures & Shifts',
          color: 'amber',
          items: [
            'Lock unchanged component (milk/acid)!',
            'Weighted mix = Σ fractionᵢ × qtyᵢ',
            'Sum S: 1 unit = S÷(a+b) · Diff d: d÷|a−b|',
            'Order & identical units come first!',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Ratio, Proportion & Mixture Solving Flowchart',
      subtitle: 'Pick unit-value scaling, B-linking, or invariant mixture locking',
      steps: [
        { id: 'rp1', type: 'start', title: 'Match Physical Units & Term Order', detail: 'Convert km/m, ₹/paise, hours/min cleanly before writing a : b.', color: 'emerald' },
        { id: 'rp2', type: 'decision', title: 'Chaining Ratios, Mixture Shift, or Variation?', detail: 'Identify whether terms chain across A:B:C, hold one ingredient constant, or vary inversely.', color: 'amber', yesBranch: { label: 'LINK / MIXTURE', outcome: 'Chain A:B & B:C by LCM(B) · Lock unchanged mixture component first' }, noBranch: { label: 'VARIATION / ALGEBRA', outcome: 'Inverse: x₁y₁ = x₂y₂ · Componendo-div: (x+y)/(x−y) = k ⇒ x/y' } },
        { id: 'rp3', type: 'process', title: 'Find Value of 1 Ratio Unit (k)', detail: 'Solve for k from sum, difference, coin value, or cross-product ad = bc.', color: 'sky' },
        { id: 'rp4', type: 'end', title: 'Scale Back & Recompute Ratio Check', detail: 'Verify every share/quantity reproduces original and shifted ratios.', color: 'emerald' },
      ],
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // UNIT 5: QUANTITATIVE APTITUDE – ADVANCED PROBLEMS II
  // ═══════════════════════════════════════════════════════════════════════════
  'surds-and-indices': {
    topicId: 'surds-and-indices',
    specialDiagram: 'surds_indices_grid',
    specialDiagramTitle: 'Surds & Indices: Prime Power Matching, Conjugate Rationalisation & Order Comparison',
    mindMap: {
      centerTitle: 'Surds & Indices',
      centerSubtitle: 'a^(m/n) = ⁿ√(aᵐ) · Conjugates · Equal-Base Exponents',
      branches: [
        {
          title: 'Core Laws of Indices',
          color: 'sky',
          items: [
            'aᵐ×aⁿ = aᵐ⁺ⁿ · aᵐ÷aⁿ = aᵐ⁻ⁿ',
            '(aᵐ)ⁿ = aᵐⁿ · a⁻ⁿ = 1/aⁿ (reciprocal)',
            'a^(m/n) = (ⁿ√a)ᵐ (den = root, num = power)',
            'aˣ = aʸ ⇒ x = y · aˣ = bˣ ⇒ a = b',
          ],
        },
        {
          title: 'Conjugates & Rationalising',
          color: 'indigo',
          items: [
            '(a+√b)(a−√b) = a² − b (rational!)',
            '1/(a+√b) = (a−√b)/(a²−b)',
            'Telescoping sum: √n − √(n−1) cancels!',
            'x + 1/x = k ⇒ x² + 1/x² = k² − 2',
          ],
        },
        {
          title: 'Nested Roots & Order',
          color: 'emerald',
          items: [
            '√(a + 2√b) = √x + √y (x+y=a, xy=b)',
            '√(a + b√c): use sum = a, prod = b²c/4',
            'Compare surds via LCM of root orders!',
            'ᵐ√(ⁿ√a) = ᵐⁿ√a · ⁿ√a×ⁿ√b = ⁿ√(ab)',
          ],
        },
        {
          title: 'Prime Base & Common Factor',
          color: 'amber',
          items: [
            'Reduce 8→2³, 27→3³, 125→5³ first',
            '2^(x+3) − 2ˣ ⇒ factor out 2ˣ(8−1)',
            'Chain 2ˣ = 3ʸ = 6⁻ᶻ = k ⇒ k^(1/x)...',
            'Warning: aᵐ+aⁿ ≠ aᵐ⁺ⁿ & √(a+b) ≠ √a+√b',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Surds & Indices Solving Flowchart',
      subtitle: 'Pick prime-base matching, conjugate cancellation, or LCM order raising',
      steps: [
        { id: 'si1', type: 'start', title: 'Inspect Form (Exponents vs Surds / Nested Root)', detail: 'Factor composite numbers to primes or write roots in fractional-power a^(1/n) form.', color: 'emerald' },
        { id: 'si2', type: 'decision', title: 'Denominator Surds OR Equal Powers OR Order Comparison?', detail: 'Route immediately to conjugate rationalisation, k-substitution, or LCM root scaling.', color: 'amber', yesBranch: { label: 'SURDS → Conjugate / Nested / LCM', outcome: 'Rationalise 1/(√n+√m) · Split √(a+2√b) · Raise to LCM(orders)' }, noBranch: { label: 'INDICES → Common Base / Factor Out', outcome: 'Equate exponents on same prime base or pull smallest 2ˣ outside' } },
        { id: 'si3', type: 'process', title: 'Check Cancellation & Missing Cross Terms', detail: 'Include 2√(ab) when squaring (√a+√b)²; keep reciprocal a⁻ⁿ = 1/aⁿ positive.', color: 'sky' },
        { id: 'si4', type: 'end', title: 'Sanity-Check Numerically (√2 ≈ 1.414, √3 ≈ 1.732)', detail: 'Substitute roots back into original equation or verify order inequality.', color: 'emerald' },
      ],
    },
  },

  'boats-and-streams': {
    topicId: 'boats-and-streams',
    specialDiagram: 'boats_streams_grid',
    specialDiagramTitle: 'Boats & Streams: Effective Speeds (u ± v), Time Ratio (n+1):(n−1) & Round-Trip Models',
    mindMap: {
      centerTitle: 'Boats & Streams',
      centerSubtitle: 'Downstream D = u + v · Upstream U = u − v (u > v)',
      branches: [
        {
          title: 'Core Effective Speeds',
          color: 'sky',
          items: [
            'D = u + v (with stream)',
            'U = u − v (against stream, u > v)',
            'u = (D + U) ÷ 2 (still water)',
            'v = (D − U) ÷ 2 (stream speed)',
          ],
        },
        {
          title: 'Round-Trip & Distance',
          color: 'indigo',
          items: [
            'Time T = d/(u+v) + d/(u−v) = 2ud/(u²−v²)',
            'Dist d = T(u²−v²)/(2u) = T·D·U/(D+U)',
            'Round-trip avg speed = (u² − v²)/u',
            'Never average D & U — avg is ALWAYS < u!',
          ],
        },
        {
          title: 'Time-Ratio Shortcut',
          color: 'emerald',
          items: [
            'If t_up = n × t_down (equal d):',
            'u : v = (n + 1) : (n − 1)',
            'n = 2 ⇒ u:v = 3:1 · n = 3 ⇒ u:v = 2:1',
            'v = u(n − 1)/(n + 1)',
          ],
        },
        {
          title: 'Exam Checks & Analogies',
          color: 'amber',
          items: [
            'Valid motion requires u > v always!',
            'Swimmers & airport walkways use same law',
            'Align units: min ÷ 60 → h · m/s × 18/5',
            'Verify solved u ± v against leg times',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Boats & Streams Solving Flowchart',
      subtitle: 'Extract D and U first or jump directly via (n+1):(n−1) / T·D·U/(D+U)',
      steps: [
        { id: 'bs1', type: 'start', title: 'Convert Units & Tag Leg Directions', detail: 'Separate Downstream (with current, u + v) and Upstream (against current, u − v).', color: 'emerald' },
        { id: 'bs2', type: 'decision', title: 'Both Leg Speeds Given, Total Round-Trip Time, or Time Ratio n?', detail: 'Select the direct closed-form shortcut instead of solving simultaneous fractions.', color: 'amber', yesBranch: { label: 'TIME RATIO / TOTAL T', outcome: 'Ratio t_up = n·t_down ⇒ u:v = (n+1):(n−1) · Round-trip T ⇒ d = T·D·U/(D+U)' }, noBranch: { label: 'DIRECT D & U LEGS', outcome: 'Compute D = d₁/t₁ and U = d₂/t₂ ⇒ u = (D+U)/2, v = (D−U)/2' } },
        { id: 'bs3', type: 'process', title: 'Check Average Speed Trap', detail: 'Use (u² − v²)/u for equal-distance round trips rather than (D + U)/2.', color: 'sky' },
        { id: 'bs4', type: 'end', title: 'Verify u > v & Leg Times', detail: 'Check v ≥ 0, u > v, and confirm d/(u+v) + d/(u−v) equals given time.', color: 'emerald' },
      ],
    },
  },

  'pipes-and-cisterns': {
    topicId: 'pipes-and-cisterns',
    specialDiagram: 'pipes_cisterns_grid',
    specialDiagramTitle: 'Pipes & Cisterns: LCM Capacity Units, Signed Rates (±), Leaks & Alternating Cycles',
    mindMap: {
      centerTitle: 'Pipes & Cisterns',
      centerSubtitle: 'Inlets (+) · Outlets (−) · Capacity = LCM(times) · Time = 1 ÷ Rate',
      branches: [
        {
          title: 'Signed Rates & Signs',
          color: 'sky',
          items: [
            'Inlet filling in x h ⇒ +1/x per h',
            'Outlet / Leak in y h ⇒ −1/y per h',
            'Net rate > 0 fills · < 0 empties · 0 constant',
            '2 inlets: xy/(x+y) · In+Out: xy/|x−y|',
          ],
        },
        {
          title: 'LCM Capacity & Staged',
          color: 'indigo',
          items: [
            'Pick Capacity = LCM(pipe times)',
            'Pipe rate = LCM ÷ time (zero fractions!)',
            'Closed midway: sum staged parts = 1',
            'n identical pipes ⇒ time = x / n',
          ],
        },
        {
          title: 'Leaks & Cistern Emptying',
          color: 'rose',
          items: [
            'Pipe x h alone, y h with leak (y > x):',
            'Leak alone empties in xy/(y − x) hours',
            'Opening all on full tank uses −|net rate|',
            'Delayed outlet removes excess > 1 filled',
          ],
        },
        {
          title: 'Alternating Pipes & Checks',
          color: 'emerald',
          items: [
            '2-hr cycle work = 1/x + 1/y (A then B)',
            'Count whole cycles ≤ Capacity, step remainder!',
            'Order matters on final partial hour!',
            '2 inlets ALWAYS faster than fastest pipe',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Pipes & Cisterns Solving Flowchart',
      subtitle: 'Pick LCM integer units, leak shortcut, or cycle-remainder stepping',
      steps: [
        { id: 'pc1', type: 'start', title: 'Set Capacity = LCM(Pipe Times) & Assign Signs', detail: 'Make every Inlet positive (+LCM/tᵢ) and every Outlet / Leak negative (−LCM/tⱼ).', color: 'emerald' },
        { id: 'pc2', type: 'decision', title: 'Steady Combined Flow, Staged Closing, or Alternating Turns?', detail: 'Distinguish simultaneous rates, delayed/midway pipes, or 2-hour cycle openings.', color: 'amber', yesBranch: { label: 'STAGED / ALTERNATING', outcome: 'Staged: run stage units, assign remainder · Alternate: count full cycles, step A then B' }, noBranch: { label: 'STEADY / LEAK', outcome: 'Div Capacity by Net Rate · Leak only: xy/(y−x) · Stop if Net Rate = 0' } },
        { id: 'pc3', type: 'process', title: 'Guard Partial Final Hour & Sign Direction', detail: 'In alternating turn, divide final shortfall ONLY by active pipe’s hourly units.', color: 'sky' },
        { id: 'pc4', type: 'end', title: 'Verify Total Contributions Equal 1 Tank', detail: 'Check Σ(tᵢ/Tᵢ) − Σ(tⱼ/Tⱼ) = 1 (or −1 when emptying full tank).', color: 'emerald' },
      ],
    },
  },

  'allegation-and-mixtures': {
    topicId: 'allegation-and-mixtures',
    specialDiagram: 'allegation_mixtures_grid',
    specialDiagramTitle: 'Allegation & Mixtures: Cross Rule (D − M) : (M − C), Anchor Constancy & Replacement x(1 − y/x)ⁿ',
    mindMap: {
      centerTitle: 'Allegation & Mixtures',
      centerSubtitle: 'Cheaper (C) < Mean (M) < Dearer (D) · Qty(C):Qty(D) = (D−M):(M−C)',
      branches: [
        {
          title: 'Cross Rule & Mean Price',
          color: 'sky',
          items: [
            'Cheaper (C) & Dearer (D) top; Mean (M) center',
            'Opposite diffs ⇒ Qty(C) : Qty(D) = (D−M) : (M−C)',
            'Weighted mean = (q₁p₁ + q₂p₂) / (q₁ + q₂)',
            'Check C < M < D; closer price gets more qty',
          ],
        },
        {
          title: 'CP Conversion & Water = 0',
          color: 'indigo',
          items: [
            'NEVER use SP as Mean M!',
            'CP = SP × 100/(100 + p%) or 100/(100 − l%)',
            'Pure water price & strength = 0 (pure = 100%)',
            'Concentrations mix cleanly via (s₂−m) : (m−s₁)',
          ],
        },
        {
          title: 'Anchor-Constant Dilution',
          color: 'rose',
          items: [
            'Fix whichever ingredient is NOT added',
            'Pure qty = Total × a/(a + b)',
            'Water added ⇒ New water = Milk × d/c',
            'Add = New − Old (milk stays unchanged!)',
          ],
        },
        {
          title: 'Repeated Replacement',
          color: 'emerald',
          items: [
            'Remove y of x & replace with water n times:',
            'Pure left = x × (1 − y/x)ⁿ',
            'Pure fraction remaining = (1 − y/x)ⁿ',
            'Water in vessel = x − Pure left',
          ],
        },
      ],
    },
    flowchart: {
      title: 'Allegation & Mixtures Solving Flowchart',
      subtitle: 'Pick Alligation Cross, Unchanged-Anchor Dilution, or Repeated Replacement',
      steps: [
        { id: 'am1', type: 'start', title: 'Identify Problem Type & Convert Selling Price', detail: 'Classify as Ratio Mixing (price/strength/vessels), Dilution (add milk/water), or Replacement; convert SP to CP if profit/loss is given.', color: 'emerald' },
        { id: 'am2', type: 'decision', title: 'Mixing Two Lots vs Single-Vessel Dilution / Replacement?', detail: 'Use Cross Alligation for two prices/concentrations, Anchor Constancy when adding one ingredient, or power formula for draw-and-replace.', color: 'amber', yesBranch: { label: 'CROSS ALLIGATION', outcome: 'Set C < M < D (water = 0) ⇒ Qty(C):Qty(D) = (D−M):(M−C), then scale to qty' }, noBranch: { label: 'DILUTION / REPLACE', outcome: 'Add ingredient ⇒ fix opposite anchor qty · Draw & Replace n× ⇒ x(1−y/x)ⁿ' } },
        { id: 'am3', type: 'process', title: 'Guard Order & Opposite Subtraction', detail: 'Match left cross (D − M) to Cheaper qty and right cross (M − C) to Dearer qty.', color: 'sky' },
        { id: 'am4', type: 'end', title: 'Verify Mean & Final Ratio Bounds', detail: 'Confirm (q₁C + q₂D)/(q₁ + q₂) = M, C < M < D, and final milk:water ratio matches target.', color: 'emerald' },
      ],
    },
  },
};
