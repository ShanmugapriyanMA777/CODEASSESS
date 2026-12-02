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
      centerSubtitle: 'General Rule → Guaranteed Specific Conclusion',
      branches: [
        {
          title: 'Core Components',
          color: 'sky',
          items: ['Premise (Given Facts)', 'Inference (Reasoning)', 'Conclusion (Result)', 'Validity (Logical Follow)'],
        },
        {
          title: '4 Statement Types (AEIO)',
          color: 'violet',
          items: ['Type A: All A are B', 'Type E: No A is B', 'Type I: Some A are B', 'Type O: Some A are not B'],
        },
        {
          title: 'Question Patterns',
          color: 'emerald',
          items: ['Syllogisms', 'Statement & Conclusion', 'Statement & Assumption', 'Statement & Argument', 'Cause & Effect'],
        },
        {
          title: 'Golden Conversion Rules',
          color: 'amber',
          items: ['All A are B ⇏ All B are A', 'Some A are B ⇔ Some B are A', 'No A is B ⇔ No B is A', 'Complementary Either/Or Pairs'],
        },
        {
          title: 'Exam Traps to Avoid',
          color: 'rose',
          items: ['Never use outside knowledge', 'Check existence assumption', 'Beware extreme words (only, always)'],
        },
      ],
    },
    flowchart: {
      title: 'Step-by-Step Deductive & Syllogism Solving Flowchart',
      subtitle: 'Zero-guess Venn + Rule verification pipeline',
      steps: [
        {
          id: 's1',
          type: 'start',
          title: 'Read Premises Literally',
          detail: 'Accept every given statement as 100% true — ignore real-world knowledge.',
          color: 'emerald',
        },
        {
          id: 's2',
          type: 'process',
          title: 'Classify Forms & Draw Venn Circles',
          detail: 'Tag each statement (A / E / I / O) and draw minimum-overlap + alternative Venn diagrams.',
          color: 'sky',
        },
        {
          id: 's3',
          type: 'decision',
          title: 'True in EVERY Possible Diagram?',
          detail: 'Does the conclusion hold even in boundary/alternate valid Venn layouts?',
          color: 'amber',
          yesBranch: { label: 'YES → Follows', outcome: 'Conclusion DEFINITELY follows!' },
          noBranch: { label: 'NO → Check Pair', outcome: 'Reject alone; check for Complementary Pair (Either/Or)' },
        },
        {
          id: 's4',
          type: 'process',
          title: 'Apply Complementary & Negation Tests',
          detail: 'For Assumptions: negate to test collapse. For Syllogisms: verify (Some+No) or (All+Some not).',
          color: 'indigo',
        },
        {
          id: 's5',
          type: 'end',
          title: 'Select Valid Conclusion / Argument',
          detail: 'Confirm only conclusions directly backed by premises or strong relevant arguments.',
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
  // UNIT 2: QUANTITATIVE APTITUDE — FOUNDATIONAL (CHAPTERS 10 TO 16)
  // ═══════════════════════════════════════════════════════════════════════════
  divisibility: {
    topicId: 'divisibility',
    specialDiagram: 'quant_divisibility',
    specialDiagramTitle: 'Divisibility Rules Quick-Lookup Chart (Co-Prime Split)',
    mindMap: {
      centerTitle: 'Divisibility',
      centerSubtitle: 'Test Factors Instantly Without Long Division',
      branches: [
        { title: 'Trailing Digits Rules', color: 'sky', items: ['2: Even last digit', '4: Last 2 digits ÷ 4', '8: Last 3 digits ÷ 8', '5/10/25: End digits'] },
        { title: 'Digit Sum Rules', color: 'emerald', items: ['3: Sum of digits ÷ 3', '9: Sum of digits ÷ 9', 'Mod-9 Arithmetic Check'] },
        { title: 'Alternating & Osculators', color: 'amber', items: ['11: (Odd − Even places from right) = 0 or 11k', '7: Rest − 2×(last digit)', '13: Rest + 4×(last digit)'] },
        { title: 'Composite Divisors', color: 'violet', items: ['Use CO-PRIME pairs only!', '6 → (2, 3) · 12 → (3, 4)', '15 → (3, 5) · NOT (2, 6) for 12'] },
      ],
    },
    flowchart: {
      title: 'Divisibility & Missing-Digit Solving Flowchart',
      subtitle: 'Pick trailing checks first, then digit sums & co-prime splits',
      steps: [
        { id: 'dv1', type: 'start', title: 'Inspect Divisor Structure', detail: 'Check if divisor d is prime, power of 2/5, 3/9/11, or composite.', color: 'emerald' },
        { id: 'dv2', type: 'decision', title: 'Is Divisor Composite (e.g. 6, 12, 15, 72)?', detail: 'Factor d into co-prime integers with HCF = 1.', color: 'amber', yesBranch: { label: 'YES → Co-Prime Split', outcome: 'Split 12→(3,4), 72→(8,9), 88→(8,11)' }, noBranch: { label: 'NO → Direct Rule', outcome: 'Apply trailing digits (4,8,25) or digit sum (3,9) or 11 rule' } },
        { id: 'dv3', type: 'process', title: 'Solve Bounded Digits First', detail: 'Use trailing conditions (last digit/2 digits) to restrict variables before digit sum.', color: 'sky' },
        { id: 'dv4', type: 'end', title: 'Verify Boundary (Smallest / Largest N-Digit)', detail: 'Largest: 99..9 − rem. Smallest: 100..0 + (d − rem).', color: 'emerald' },
      ],
    },
  },

  'hcf-and-lcm': {
    topicId: 'hcf-and-lcm',
    specialDiagram: 'hcf_lcm_tree',
    specialDiagramTitle: 'HCF vs LCM Remainder Patterns & Fraction Rules',
    mindMap: {
      centerTitle: 'HCF & LCM',
      centerSubtitle: 'Highest Common Factor vs Least Common Multiple',
      branches: [
        { title: 'Core Methods', color: 'sky', items: ['Prime Power: HCF=Min, LCM=Max', 'Euclid Algorithm: HCF(a,b)=HCF(b, a%b)', 'HCF × LCM = a × b (2 numbers only)'] },
        { title: 'Word Problem Clues', color: 'emerald', items: ['Largest / Tile side / Cut equal → HCF', 'Smallest / Bells ring together → LCM'] },
        { title: 'Remainder Formulas', color: 'amber', items: ['Divides a,b,c w/ r1,r2,r3 → HCF(a−r1, b−r2, c−r3)', 'Same rem r on div by a,b,c → LCM + r', 'Short by r → LCM − r'] },
        { title: 'Fractions', color: 'violet', items: ['HCF = HCF(num)/LCM(den)', 'LCM = LCM(num)/HCF(den)', 'Reduce fractions to lowest terms first'] },
      ],
    },
    flowchart: {
      title: 'HCF vs LCM Word-Problem Selector Flowchart',
      subtitle: 'Never confuse LCM and HCF on remainder questions',
      steps: [
        { id: 'h1', type: 'start', title: 'Read Problem Objective', detail: 'Are we dividing numbers (largest divisor / tile size) or finding a common multiple?', color: 'emerald' },
        { id: 'h2', type: 'decision', title: 'Need Largest Divisor OR Smallest Common Multiple?', detail: 'Look for keywords: "divides X and Y" (HCF) vs "when divided by X, Y" (LCM).', color: 'amber', yesBranch: { label: 'LARGEST DIVISOR (HCF)', outcome: 'Subtract remainders first → compute HCF(a−r1, b−r2)' }, noBranch: { label: 'COMMON MULTIPLE (LCM)', outcome: 'Find LCM(a, b, c) first → add r (or subtract shortfall k)' } },
        { id: 'h3', type: 'process', title: 'Check Extra Divisibility Constraint', detail: 'If multiple + r must divide by d (e.g. 60k+3 ≡ 0 mod 7), test smallest k ≥ 1.', color: 'indigo' },
        { id: 'h4', type: 'end', title: 'Sanity Verify', detail: 'HCF always divides all inputs and divides LCM; remainder < divisor.', color: 'emerald' },
      ],
    },
  },

  'numbers-basics': {
    topicId: 'numbers-basics',
    specialDiagram: 'numbers_cyclicity',
    specialDiagramTitle: 'Unit-Digit Cyclicity Wheels & Factor Counting Formulas',
    mindMap: {
      centerTitle: 'Numbers Basics',
      centerSubtitle: 'Primes, Factors, Unit Cyclicity & Trailing Zeros',
      branches: [
        { title: 'Number Taxonomy', color: 'sky', items: ['Prime (2 only even; 1 is neither)', 'Co-prime: HCF = 1', 'Perfect Numbers: 6, 28, 496'] },
        { title: 'Factor Formulas (pᵃqᵇrᶜ)', color: 'emerald', items: ['Count = (a+1)(b+1)(c+1)', 'Sum = [(pᵃ⁺¹−1)/(p−1)] × ...', 'Odd factors ⇔ Perfect square'] },
        { title: 'Unit-Digit Cyclicity', color: 'amber', items: ['Cycle 1: 0, 1, 5, 6', 'Cycle 2: 4 (4,6) & 9 (9,1)', 'Cycle 4: 2, 3, 7, 8'] },
        { title: 'Series & Factorial Zeros', color: 'violet', items: ['Sum 1..n = n(n+1)/2', 'Sum n odd = n²', 'Zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ...'] },
      ],
    },
    flowchart: {
      title: 'Factor Count & Unit-Digit Power Flowchart',
      subtitle: 'Compute large power unit digits and divisor counts rapidly',
      steps: [
        { id: 'n1', type: 'start', title: 'Identify Problem Goal', detail: 'Prime check, Factor count/sum, Unit digit of a^k, or Zeros in n!.', color: 'emerald' },
        { id: 'n2', type: 'decision', title: 'Finding Unit Digit of Large Power?', detail: 'Look ONLY at last digit d of the base and power k.', color: 'amber', yesBranch: { label: 'YES → Reduce k mod L', outcome: 'Find cycle length L ∈ {1,2,4}; if k % L == 0 take LAST item!' }, noBranch: { label: 'NO → Prime Factorise N', outcome: 'Express N = pᵃqᵇrᶜ; test primes up to √N for primality' } },
        { id: 'n3', type: 'process', title: 'Apply Exact Counting Identity', detail: 'Divisors = Π(aᵢ+1); Factorial trailing zeros count powers of 5 (not 2).', color: 'sky' },
        { id: 'n4', type: 'end', title: 'Verify Common Edge Cases', detail: 'Confirm 1 was not counted as prime & mod=0 mapped to cycle end.', color: 'emerald' },
      ],
    },
  },

  'decimals-and-powers': {
    topicId: 'decimals-and-powers',
    specialDiagram: 'indices_surds',
    specialDiagramTitle: 'Recurring Decimals, Indices Laws & Surd Rationalisation',
    mindMap: {
      centerTitle: 'Decimals, Indices & Surds',
      centerSubtitle: 'Fractional Conversions + Exponent Algebra + Root Ordering',
      branches: [
        { title: 'Recurring Decimals', color: 'emerald', items: ['Pure: 0.abab.. = ab/99', 'Mixed: (Whole − NonRep) / (9s then 0s)', '0.21717.. = (217−2)/990 = 43/198'] },
        { title: 'Laws of Indices', color: 'sky', items: ['aᵐ × aⁿ = aᵐ⁺ⁿ', '(aᵐ)ⁿ = aᵐⁿ ≠ a^(mⁿ)', 'a⁰ = 1, a⁻ⁿ = 1/aⁿ', 'aˣ = aʸ ⇒ x = y'] },
        { title: 'Surds & Rationalising', color: 'amber', items: ['√a × √b = √(ab)', '1/(√a − √b) = (√a + √b)/(a − b)', 'Compare roots via LCM power'] },
        { title: 'Key Anchors', color: 'rose', items: ['(a+b)ⁿ ≠ aⁿ + bⁿ', '1/8 = 0.125, 1/7 = 0.142857..', 'Shift decimals in pairs for √'] },
      ],
    },
    flowchart: {
      title: 'Indices, Surds & Recurring Decimal Flowchart',
      subtitle: 'Simplify expressions and order radical terms systematically',
      steps: [
        { id: 'ip1', type: 'start', title: 'Identify Expression Type', detail: 'Repeating decimal, exponential equation, or surd comparison/rationalisation.', color: 'emerald' },
        { id: 'ip2', type: 'decision', title: 'Comparing Mixed Surds (e.g. √2, ³√3, ⁴√5)?', detail: 'Find LCM of the root indices.', color: 'amber', yesBranch: { label: 'YES → Raise to LCM Power', outcome: 'Raise every term to power LCM(2,3,4)=12 and compare integers' }, noBranch: { label: 'NO → Match Bases / 9s-0s', outcome: 'Indices: rewrite to same prime base; Decimals: use 9s first, 0s after' } },
        { id: 'ip3', type: 'process', title: 'Rationalise Conjugates Cleanly', detail: 'Multiply numerator & denominator by (√a ± √b) to clear square roots.', color: 'indigo' },
        { id: 'ip4', type: 'end', title: 'Reduce Fraction / Decimal Places', detail: 'Count total decimal places carefully; verify power stacking vs parentheses.', color: 'emerald' },
      ],
    },
  },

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
};
