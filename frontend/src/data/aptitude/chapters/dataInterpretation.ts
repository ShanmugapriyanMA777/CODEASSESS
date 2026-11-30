import { AptitudeChapter } from '../types';

export const DATA_INTERPRETATION_CHAPTERS: AptitudeChapter[] = [
  {
    id: 'pie-charts',
    categoryId: 'data-interpretation',
    title: 'Pie Charts & Angle-Percentage Conversions',
    description: 'Master central angles (360 degrees = 100%), sector shares, ratio comparisons, and multi-layered circular charts.',
    iconName: 'PieChart',
    order: 1,
    totalQuestions: 20,
    estimatedHours: 2.5,
    lessons: [
      {
        id: 'pie-charts-core',
        chapterId: 'pie-charts',
        categoryId: 'data-interpretation',
        title: 'Central Angle Transformation, Sector Percentages & Fast Ratios',
        readTimeMinutes: 18,
        difficulty: 'Intermediate',
        marksWeightage: '10-15% in Banking, SSC, CAT & Campus Placements',
        recommendedFor: ['TCS NQT', 'Infosys DI', 'SBI PO', 'IBPS PO', 'CAT Data Interpretation'],
        introduction: 'A Pie Chart represents numerical proportions as sectors of a circular disk. The total quantity corresponds to the complete circle, which measures 360 degrees central angle or 100% total frequency. Data Interpretation questions test your ability to convert between central degrees and percentage values, compute cross-sector ratios, and solve multi-chart problems without lengthy arithmetic.',
        learningObjectives: [
          'Master instantaneous conversion between central angle degrees and percentages (1% = 3.6 degrees).',
          'Calculate cross-category ratios directly from sector angles without converting to absolute totals.',
          'Execute percentage difference and growth comparisons between sector shares.',
          'Analyze paired pie charts (e.g. Total Revenue vs Total Operating Cost).',
          'Avoid calculating redundant absolute numbers when questions only ask for ratios or percentages.'
        ],
        conceptualExplanation: [
          'The Geometry of the Pie Chart: The entire disk represents 360 degrees of arc at the center, matching 100% of the total dataset. Therefore: 100% = 360 degrees => 1% = 3.6 degrees => 10% = 36 degrees.',
          'Degree to Percentage Conversion: Value (%) = (Central Angle in degrees / 360) * 100 = Angle / 3.6.',
          'Percentage to Degree Conversion: Central Angle (degrees) = (Percentage Value / 100) * 360 = Percentage * 3.6.',
          'The Golden DI Shortcut: When a question asks for the ratio of two sectors, or what percentage one sector is of another, DO NOT calculate the absolute values! The ratio of their absolute values is strictly equal to the ratio of their central angles or percentage values: Value_A / Value_B = Angle_A / Angle_B.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Central Angle',
            definition: 'The angle subtended at the center of the circle by the arcs defining the sector boundaries.'
          },
          {
            term: 'Sector',
            definition: 'A pie-shaped slice enclosed by two radii and the connecting arc, representing a discrete category.'
          },
          {
            term: 'Base Totals',
            definition: 'The global absolute quantity (e.g. Total Students = 18,000) that corresponds to 360 degrees or 100%.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Single Degree-Based Chart',
            description: 'All sectors labeled in central angle degrees summing to 360 degrees.',
            examples: 'Food = 72 deg (20%), Rent = 54 deg (15%), Savings = 108 deg (30%).'
          },
          {
            title: 'Single Percentage-Based Chart',
            description: 'All sectors labeled in percentage proportions summing to 100%.',
            examples: 'Engineering = 40%, Science = 25%, Arts = 20%, Commerce = 15%.'
          },
          {
            title: 'Dual / Comparative Pie Charts',
            description: 'Two separate pie charts showing different bases (e.g. 2024 vs 2025 revenue distribution).',
            examples: 'Year 1 (Total = $50M) vs Year 2 (Total = $80M).'
          }
        ],
        importantFormulas: [
          {
            name: 'Angle to Percentage Conversion',
            formula: 'Percentage (%) = (Angle in Degrees / 360) * 100 = Angle / 3.6',
            explanation: 'Divides degrees by 3.6 to obtain percentage share.',
            whereUsed: 'Sector data conversion.'
          },
          {
            name: 'Percentage to Angle Conversion',
            formula: 'Central Angle (degrees) = Percentage * 3.6',
            explanation: 'Multiplies percentage by 3.6 to calculate central angle.',
            whereUsed: 'Angle distribution questions.'
          },
          {
            name: 'Sector Absolute Value',
            formula: 'Absolute Value = (Angle / 360) * Total Value = (% / 100) * Total Value',
            explanation: 'Maps relative sector slice to true population count.',
            whereUsed: 'Finding absolute numbers.'
          },
          {
            name: 'Direct Ratio Invariance',
            formula: 'Quantity_1 / Quantity_2 = Angle_1 / Angle_2 = %_1 / %_2',
            explanation: 'Eliminates base total when comparing relative proportions.',
            whereUsed: 'Comparison questions.'
          }
        ],
        formulaExplanations: [
          'Proof of Angle to % Conversion: A full circle contains 360 degrees and corresponds to 100%. Therefore, 1 degree = (100 / 360)% = (1 / 3.6)% = 5/18%. To convert degrees to percentage, multiply by 5/18 or divide by 3.6.',
          'Proof of Direct Ratio Invariance: Quantity_A = (Angle_A / 360) * Total. Quantity_B = (Angle_B / 360) * Total. Dividing gives Quantity_A / Quantity_B = [(Angle_A / 360) * Total] / [(Angle_B / 360) * Total] = Angle_A / Angle_B. The base total cancels out.'
        ],
        solvedExamples: [
          {
            id: 'di-pie-sol-1',
            problemStatement: 'A pie chart shows the monthly expenditure of a software engineer whose monthly income is $1,44,000. The central angles are: Rent = 90 degrees, Food = 72 degrees, Investments = 108 degrees, Entertainment = 54 degrees, Miscellaneous = 36 degrees. What is the amount spent on Investments, and by what percentage is the spending on Investments greater than on Food?',
            givenInfo: [
              'Total Monthly Income = $1,44,000',
              'Investments Angle = 108 degrees',
              'Food Angle = 72 degrees'
            ],
            requiredCalculation: 'Absolute dollars spent on Investments, and % difference over Food',
            formulaSelection: 'Value = (Angle / 360) * Total; % Difference = [(Angle_Inv - Angle_Food) / Angle_Food] * 100',
            stepByStepSolution: [
              'Step 1: Calculate Investments amount: (108 / 360) * $1,44,000.',
              'Step 2: Simplify 108 / 360: divide both by 36 -> 3 / 10 = 30%.',
              'Step 3: Investment amount = 0.30 * 1,44,000 = $43,200.',
              'Step 4: Calculate relative percentage difference between Investments and Food.',
              'Step 5: DO NOT calculate food in dollars! Work directly with angles.',
              'Step 6: Angle of Investments = 108 degrees. Angle of Food = 72 degrees.',
              'Step 7: Excess angle = 108 - 72 = 36 degrees.',
              'Step 8: Percentage greater than Food = (Excess Angle / Food Angle) * 100 = (36 / 72) * 100 = (1 / 2) * 100 = 50%.'
            ],
            shortcutMethod: 'Investments = 108 deg = 30% of 1,44,000 = $43,200. Excess over Food = (108 - 72) / 72 = 36 / 72 = 50%.',
            finalAnswer: 'Investments = $43,200, Spending on Investments is 50% greater than on Food',
            whyShortcutWorks: 'Working directly with degrees bypasses calculating Food dollars, saving 45 seconds of arithmetic.'
          },
          {
            id: 'di-pie-sol-2',
            problemStatement: 'In an academic institution with 3,600 students, the distribution of students enrolled in various clubs is: Coding = 35%, Robotics = 20%, AI & ML = 25%, Debate = 12%, Music = 8%. What is the central angle corresponding to the AI & ML club, and what is the ratio of students in Coding to those in Music?',
            givenInfo: [
              'Total Students = 3,600',
              'AI & ML = 25%',
              'Coding = 35%',
              'Music = 8%'
            ],
            requiredCalculation: 'Central angle for AI & ML, and Ratio Coding : Music',
            formulaSelection: 'Angle = % * 3.6; Direct Ratio = %_1 : %_2',
            stepByStepSolution: [
              'Step 1: Convert AI & ML percentage to central angle: Angle = 25% * 3.6 degrees.',
              'Step 2: 25 * 3.6 = (100 / 4) * 3.6 = 360 / 4 = 90 degrees.',
              'Step 3: Calculate ratio of Coding to Music directly from percentages: Coding % : Music % = 35% : 8% = 35 : 8.',
              'Step 4: Confirm with absolute numbers: Coding = 35% of 3600 = 1260. Music = 8% of 3600 = 288. 1260 / 288 = 35 / 8.'
            ],
            shortcutMethod: '25% of 360 deg = 90 deg. Ratio Coding : Music = 35 : 8 directly.',
            finalAnswer: 'Central Angle = 90 degrees, Ratio = 35 : 8',
            whyShortcutWorks: 'Percentages share a common base; their ratio is identical to the ratio of absolute counts.'
          }
        ],
        tryYourself: {
          id: 'di-pie-try-1',
          problemStatement: 'In a company expense pie chart, the sector for R&D has a central angle of 54 degrees. If total company expenditure is $8,00,000, what is the expenditure on R&D?',
          options: [
            { id: 'A', text: '$1,00,000' },
            { id: 'B', text: '$1,20,000' },
            { id: 'C', text: '$1,40,000' },
            { id: 'D', text: '$1,50,000' }
          ],
          correctOption: 'B',
          hint: '54 / 360 = 54 / (36 * 10) = 1.5 / 10 = 15%.',
          solution: 'Angle = 54 degrees. Percentage = 54 / 3.6 = 15%. Expenditure = 15% of $8,00,000 = $1,20,000.',
          shortcut: '(54 / 360) * 800000 = (3 / 20) * 800000 = 3 * 40000 = $1,20,000.'
        },
        shortcutTechniques: [
          {
            title: 'Divide by 3.6 Rule',
            formulaOrRule: 'Degrees to % = Angle / 3.6. % to Degrees = % * 3.6.',
            howToApply: 'Use 10% = 36 deg and 5% = 18 deg as mental anchors.',
            mentalMathExample: '72 deg = 2 * 36 deg = 2 * 10% = 20%.',
            timeSaved: 'Instant 2-second conversion.'
          },
          {
            title: 'Direct Angle Comparison (No Dollar/Count Conversion)',
            formulaOrRule: 'Always calculate ratios, percentages, and differences directly using sector angles.',
            howToApply: 'Never convert to absolute counts unless the question explicitly asks for a dollar or unit answer.',
            mentalMathExample: 'Sector A (90 deg) vs Sector B (60 deg) -> Ratio = 90:60 = 3:2.',
            timeSaved: 'Saves 60+ seconds per question set.'
          }
        ],
        realLifeApplications: [
          'Budgetary Financial Reporting: Communicating municipal tax allocations and corporate capital budgets.',
          'Market Share Analytics: Visualizing mobile OS distributions (Android vs iOS) and cloud provider market capture.',
          'Election Coverage: Presenting voting shares and legislative seat proportions.'
        ],
        commonMistakes: [
          {
            mistake: 'Calculating absolute numbers for all categories when the question only asks for a ratio or percentage.',
            correction: 'Angles and percentages already contain the necessary relative proportions.',
            tip: 'If question asks for "%", "ratio", or "fraction", ignore the total population count entirely.'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-di-1',
            level: 'Beginner',
            question: 'If the central angle of a sector is 108 degrees, what percentage of the total circle does it represent?',
            options: [
              { id: 'A', text: '25%' },
              { id: 'B', text: '30%' },
              { id: 'C', text: '33.33%' },
              { id: 'D', text: '35%' }
            ],
            correctOption: 'B',
            explanation: 'Percentage = (108 / 360) * 100 = (3 / 10) * 100 = 30%.',
            shortcut: '108 / 3.6 = 30%.',
            companyTags: ['TCS', 'Infosys']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Conversions',
            formulas: [
              '360 degrees = 100%',
              '1 degree = (5/18)% = 0.277%',
              '1% = 3.6 degrees',
              'Sector Value = (Angle / 360) * Total'
            ]
          }
        ],
        topicSummary: [
          '360 degrees matches 100% of the data; 36 degrees = 10%, 18 degrees = 5%, 90 degrees = 25%.',
          'Ratios and percentage comparisons should be solved directly from angles or percentages without calculating absolute values.',
          'Dual pie charts with different base totals require scaling each sector by its chart\'s specific total.'
        ],
        faqs: [
          {
            question: 'Can you compare sectors from two different pie charts directly by their angles?',
            answer: 'NO! You can only compare angles directly if both charts share the exact same base total. If Chart A total is $100M and Chart B is $500M, a 30-degree sector in Chart B is much larger in absolute terms.'
          }
        ]
      }
    ]
  }
];
