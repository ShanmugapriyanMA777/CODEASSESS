import { AptitudeChapter } from '../types';

export const PUZZLES_CHAPTERS: AptitudeChapter[] = [
  {
    id: 'logic-grid-puzzles',
    categoryId: 'puzzles',
    title: 'Logic Grids & Analytical Brain Teasers',
    description: 'Master grid cross-referencing, truth-lie paradoxes, counterfeit coin weighing, river crossing logic, and constraint elimination.',
    iconName: 'Puzzle',
    order: 1,
    totalQuestions: 20,
    estimatedHours: 2.5,
    lessons: [
      {
        id: 'logic-puzzles-core',
        chapterId: 'logic-grid-puzzles',
        categoryId: 'puzzles',
        title: 'Constraint Tables, Balance Scale Weighing, Truth/Lie & Classic Teasers',
        readTimeMinutes: 20,
        difficulty: 'Intermediate',
        marksWeightage: 'Heavy weightage in FAANG / Product-Based Technical Interviews',
        recommendedFor: ['Google', 'Microsoft', 'Amazon SDE', 'Goldman Sachs', 'Morgan Stanley'],
        introduction: 'Technical interview puzzles and analytical brain teasers assess structured algorithmic thinking, edge-case evaluation, and logical rigor. Rather than relying on guesswork, these challenges require structured matrix grids, binary search partitioning, and invariant state analysis.',
        learningObjectives: [
          'Construct analytical 2D logic grids with checkmarks (true) and crosses (false).',
          'Apply ternary search (dividing into 3 equal piles) to solve balance scale weighing puzzles in logarithmic weighings.',
          'Solve Knights and Knaves (Truth and Lie) paradoxes using proof by contradiction.',
          'Optimize state transitions in classic transport and river crossing challenges.',
          'Calculate invariant quantities in candle-burning, water-jug, and rope-measuring puzzles.'
        ],
        conceptualExplanation: [
          'The 2D Logic Grid Matrix: When matching multiple variables (e.g. 4 engineers, 4 programming languages, 4 city locations), create a grid. A positive match (check) immediately puts crosses in that entire row and column. Multiple indirect clues propagate through transitive logic.',
          'Balance Scale Weighing (Logarithmic Base 3): A standard two-pan balance scale has exactly 3 possible outcomes: Left tilts down, Right tilts down, or Perfectly balanced. Because each weighing yields 3 outcomes (trit of information), N weighings can distinguish up to 3^N states. To find 1 heavier counterfeit coin among M coins, minimum weighings = ceil(log3(M)).',
          'Truth and Lie Paradoxes: Assume an initial hypothesis (e.g. "Assume Person A is a Truth-teller"). Trace the logical consequences. If a contradiction arises (e.g. Person A saying "Both of us are liars", which is impossible for a truth-teller), the hypothesis is false, proving the opposite.',
          'State Invariants in Transport: In river crossing puzzles (Wolf, Goat, Cabbage), define valid states and transition operators. The boatman must always accompany the boat, and predator-prey pairs cannot be left unattended.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Balance Scale (Ternary Outcome)',
            definition: 'A weighing apparatus comparing two pans, yielding Left < Right, Left = Right, or Left > Right (3 distinct states).'
          },
          {
            term: 'Contradiction Proof',
            definition: 'A method of proof where an assumption is shown to lead to a logical impossibility, confirming its negation.'
          },
          {
            term: 'State Space Search',
            definition: 'Modeling a puzzle as nodes (configurations) and edges (permitted moves) to find the shortest path from start to goal.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Counterfeit Coin Weighing',
            description: 'Finding one odd (heavier or lighter) coin among N visually identical coins using minimum balance scale weighings.',
            examples: 'Find 1 heavy coin among 8 or 9 coins in 2 weighings; find 1 among 27 in 3 weighings.'
          },
          {
            title: 'Truth-Teller and Liar (Knights & Knaves)',
            description: 'Islands populated by inhabitants who either always tell the truth or always lie.',
            examples: 'A says "I am a liar" -> Paradox (neither can state it).'
          },
          {
            title: 'Measurement & Calibrated Timers',
            description: 'Measuring exact durations or volumes using irregular ropes, hourglasses, or uneven jugs.',
            examples: 'Measuring 45 minutes using two 60-minute burning ropes.'
          },
          {
            title: 'River Crossing Constraints',
            description: 'Transferring mutually incompatible entities across a river in a capacity-constrained boat.',
            examples: 'Farmer, wolf, goat, cabbage across river.'
          }
        ],
        importantFormulas: [
          {
            name: 'Balance Scale Capacity (Ternary Principle)',
            formula: 'Max Coins Distinguishable in W weighings = 3^W',
            explanation: 'Each balance scale test splits the sample into 3 equal piles: Left Pan, Right Pan, and Table.',
            whereUsed: 'Defective coin puzzles.'
          },
          {
            name: 'Water Jug Diophantine Solvability',
            formula: 'gcd(Jug_A, Jug_B) divides Target_Volume',
            explanation: 'A target volume can be measured if and only if it is a multiple of the greatest common divisor of the two jug sizes.',
            whereUsed: 'Water pouring puzzles.'
          }
        ],
        formulaExplanations: [
          'Proof of 3^W Weighing Principle: A balance scale has 3 physical states: tilt left (L > R), balance (L = R), tilt right (L < R). W independent weighings produce 3 * 3 * ... * 3 = 3^W unique signature combinations. If one coin out of M is known to be heavier, each coin produces a distinct outcome signature. Therefore, M <= 3^W.'
        ],
        solvedExamples: [
          {
            id: 'puz-sol-1',
            problemStatement: 'You have 9 visually identical gold coins. 8 of them have identical true weight, but 1 counterfeit coin is slightly heavier than the rest. You are provided with a two-pan balance scale without numeric weights. What is the minimum number of weighings required to identify the heavy coin with certainty?',
            givenInfo: [
              'Total coins = 9',
              '8 normal coins, 1 heavier counterfeit coin',
              'Balance scale with 3 states'
            ],
            requiredCalculation: 'Minimum number of weighings',
            formulaSelection: 'Ternary Partition: 3^W >= Total Coins',
            stepByStepSolution: [
              'Step 1: Divide the 9 coins into 3 equal groups of 3 coins each: Group A (3), Group B (3), Group C (3).',
              'Step 2: Weighing 1: Place Group A on the left pan and Group B on the right pan, leaving Group C on the table.',
              'Step 3: Outcome Case 1: If left pan tilts down, the heavy coin is in Group A. Case 2: If right pan tilts down, the heavy coin is in Group B. Case 3: If balanced, the heavy coin is in Group C.',
              'Step 4: After Weighing 1, we have narrowed the heavy coin down to exactly 3 candidate coins.',
              'Step 5: Weighing 2: Take the 3 suspect coins. Place 1 coin on the left pan, 1 coin on the right pan, and leave 1 on the table.',
              'Step 6: If one pan sinks, that coin is the heavy counterfeit. If they balance, the unchosen coin on the table is the counterfeit.',
              'Step 7: The heavy coin is identified with 100% certainty in 2 weighings.'
            ],
            shortcutMethod: 'Formula: 3^W >= 9 => 3^2 = 9. Exactly 2 weighings are required.',
            finalAnswer: '2 weighings',
            whyShortcutWorks: 'Each weighing partitions the candidate space into 3 equal thirds, matching the ternary branching factor of the scale.'
          },
          {
            id: 'puz-sol-2',
            problemStatement: 'You have two non-uniform ropes. Each rope takes exactly 60 minutes to burn completely from one end to the other. Because the ropes are non-uniform in density and thickness, they do not burn at a constant speed (e.g. half the rope might burn in 10 minutes and the rest in 50 minutes). How can you measure an exact duration of 45 minutes using only these two ropes and a lighter?',
            givenInfo: [
              'Two ropes, each burns in 60 minutes from end to end',
              'Non-uniform burning rate along their length'
            ],
            requiredCalculation: 'Measure exactly 45 minutes',
            formulaSelection: 'Simultaneous Dual-End Ignition & Sequential Timing',
            stepByStepSolution: [
              'Step 1: Key Insight: Lighting a rope from BOTH ends simultaneously causes the flame fronts to meet in the middle, burning the entire rope in exactly 60 / 2 = 30 minutes, regardless of density variations.',
              'Step 2: Action at T = 0: Light Rope 1 from BOTH ends simultaneously. At the exact same instant, light Rope 2 from ONE end only.',
              'Step 3: At T = 30 minutes: Rope 1 burns out completely. At this exact moment, exactly 30 minutes of burning time remains in Rope 2.',
              'Step 4: Action at T = 30 minutes: Immediately light the other end of Rope 2!',
              'Step 5: Since Rope 2 had 30 minutes of burn time remaining and is now burning from both ends, it will take 30 / 2 = 15 minutes to burn out completely.',
              'Step 6: When Rope 2 completely extinguishes: Total elapsed time = 30 minutes + 15 minutes = 45 minutes.'
            ],
            shortcutMethod: 'Rope 1 (both ends) + Rope 2 (one end) -> At 30m, light other end of Rope 2 -> 30 + 15 = 45 minutes.',
            finalAnswer: 'Light Rope 1 at both ends and Rope 2 at one end; when Rope 1 burns out (30m), light the other end of Rope 2. Total time = 45 minutes.',
            whyShortcutWorks: 'Burning from both ends doubles the consumption rate and halves the remaining burn time regardless of uneven density.'
          }
        ],
        tryYourself: {
          id: 'puz-try-1',
          problemStatement: 'You have a 3-liter jug and a 5-liter jug, and an unlimited supply of water from a tap. Neither jug has measurement markings. How can you measure exactly 4 liters of water?',
          options: [
            { id: 'A', text: 'Fill 5L, pour to 3L (2L left), empty 3L, pour 2L to 3L, fill 5L, pour 1L to 3L -> 4L left in 5L jug' },
            { id: 'B', text: 'Fill 3L twice into 5L, leaving 1L in 3L; not possible to get 4L' },
            { id: 'C', text: 'Fill half of 5L and half of 3L' },
            { id: 'D', text: 'None of these' }
          ],
          correctOption: 'A',
          hint: 'Fill 5L, pour into 3L to leave 2L. Move that 2L into the empty 3L jug, then fill 5L and pour 1L to top off 3L.',
          solution: 'Step 1: Fill 5L jug to brim (5L in 5L, 0L in 3L). Step 2: Pour from 5L into 3L until full (2L in 5L, 3L in 3L). Step 3: Empty 3L jug (2L in 5L, 0L in 3L). Step 4: Pour the 2L into 3L jug (0L in 5L, 2L in 3L). Step 5: Fill 5L jug to brim (5L in 5L, 2L in 3L). Step 6: Pour from 5L into 3L until 3L is full (needs 1L). Step 7: Exactly 5 - 1 = 4 liters remain in the 5L jug!',
          shortcut: '5 - 3 = 2L. Move 2L to 3L jug (capacity has 1L space). 5 - 1 = 4L.'
        },
        shortcutTechniques: [
          {
            title: 'Ternary Partition (Coins & Scales)',
            formulaOrRule: 'Always split coins into 3 equal piles: Pan A, Pan B, Table.',
            howToApply: 'Identifies the rogue group in 1 weighing, dividing problem size by 3.',
            mentalMathExample: '27 coins -> 3 piles of 9 -> 3 piles of 3 -> 3 piles of 1 (3 weighings).',
            timeSaved: 'Optimal O(log3 N) solution every time.'
          },
          {
            title: 'Dual-End Burning Acceleration',
            formulaOrRule: 'Lighting both ends of a time-calibrated fuse/rope halves its duration.',
            howToApply: 'Use as a stopwatch to create sub-intervals (30m, 15m, 7.5m).',
            mentalMathExample: '60m rope lit from both ends = 30m.',
            timeSaved: 'Instant standard answer in technical rounds.'
          }
        ],
        realLifeApplications: [
          'Fault Isolation in Distributed Systems: Binary and ternary search debugging across server clusters.',
          'State Machine Design: Validating safe operational transitions in robotics and automated guided vehicles (AGVs).',
          'Database Query Optimization: Pruning search trees using constraint satisfaction techniques.'
        ],
        commonMistakes: [
          {
            mistake: 'Dividing coins into 2 equal piles on a balance scale instead of 3 piles.',
            correction: 'A balance scale has 3 states, not 2. Leaving 1/3 on the table maximizes information gain per test.',
            tip: 'Always split into 3 groups.'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-puz-1',
            level: 'Intermediate',
            question: 'What is the minimum number of balance scale weighings needed to find 1 heavier counterfeit coin among 27 identical gold coins?',
            options: [
              { id: 'A', text: '3' },
              { id: 'B', text: '4' },
              { id: 'C', text: '5' },
              { id: 'D', text: '9' }
            ],
            correctOption: 'A',
            explanation: '3^W >= 27 => 3^3 = 27. Therefore, exactly 3 weighings are sufficient (divide 27 -> 9 -> 3 -> 1).',
            shortcut: '3^3 = 27 => 3 weighings.',
            companyTags: ['Google', 'Microsoft']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Puzzle Principles',
            formulas: [
              'Balance Scale Max Coins: 3^W',
              'Dual-end burning time: T / 2',
              'Water Jug: gcd(A, B) must divide target volume'
            ]
          }
        ],
        topicSummary: [
          'Use 2D logic grids to propagate constraints across multi-variable matching puzzles.',
          'Balance scales yield 3 states per test; divide items into 3 equal piles for optimal log3(N) speed.',
          'Dual-end ignition burns non-uniform ropes in half their standard duration.'
        ],
        faqs: [
          {
            question: 'What if you don\'t know whether the counterfeit coin is heavier or lighter?',
            answer: 'If the direction of defect (heavy vs light) is unknown, each coin has 2 states (heavy or light), so there are 2N possibilities. The formula becomes 3^W >= 2N + 1. For 12 coins, 3^3 = 27 > 25, so it can be solved in 3 weighings.'
          }
        ]
      }
    ]
  }
];
