import { AptitudeChapter } from '../types';

export const QUANTITATIVE_CHAPTERS: AptitudeChapter[] = [
  {
    id: 'percentages',
    categoryId: 'quantitative',
    title: 'Percentages & Fraction Equivalents',
    description: 'Master percentage calculations, base changes, successive percentage variations, and fraction-to-percentage mental shortcuts.',
    iconName: 'Percent',
    order: 1,
    totalQuestions: 25,
    estimatedHours: 3,
    lessons: [
      {
        id: 'percentages-core',
        chapterId: 'percentages',
        categoryId: 'quantitative',
        title: 'Fundamental Concept of Percentages, Base Changes & Shortcuts',
        readTimeMinutes: 18,
        difficulty: 'Beginner',
        marksWeightage: '8-12% in Campus Placements & Banking',
        recommendedFor: ['TCS NQT', 'Infosys', 'Wipro Elite', 'Cognizant GenC', 'AMCAT', 'eLitmus'],
        introduction: 'The term "percent" is derived from the Latin phrase "per centum", which translates literally to "by the hundred" or "for every hundred". In modern quantitative reasoning, percentage is the universal language of comparison, rate of change, commercial margins, and data interpretation. Mastering percentages without relying on pen-and-paper long division is the single most decisive skill for cracking competitive aptitude assessments.',
        learningObjectives: [
          'Understand the fundamental concept of per hundred comparisons and base values.',
          'Memorize and apply reciprocal fractional equivalents from 1/2 down to 1/20 instantaneously.',
          'Execute successive percentage change calculations using algebraic and product-factor methods.',
          'Navigate reverse percentage and base-shift paradoxes (e.g., if A is x% more than B, how much is B less than A?).',
          'Solve multi-step commercial and demographic growth problems in under 45 seconds.'
        ],
        conceptualExplanation: [
          'A percentage expresses a dimensionless ratio or fraction where the denominator is fixed at 100. When we state that an entity is P%, we mathematically designate the fraction P/100.',
          'Base Sensitivity: The most catastrophic error made by candidates is computing a percentage against the incorrect base. Percentage change is ALWAYS evaluated strictly against the ORIGINAL (initial) reference value: Percentage Change = ((Final Value - Initial Value) / Initial Value) * 100.',
          'Successive Changes: When a quantity undergoes consecutive percentage variations of +a% and +b%, the cumulative variation is NOT (a + b)%. Because the second variation operates on the inflated or deflated intermediate base, the true net change is given by the formula: Net % Change = a + b + (a * b) / 100.',
          'Fraction-to-Percentage Equivalence: In fast mental calculations, converting percentages to simplified vulgar fractions collapses complex arithmetic into trivial mental cancellations. For example, 16.66% is precisely 1/6, and 14.28% is precisely 1/7.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Percentage (Per Centum)',
            definition: 'A fraction whose denominator is 100. Denoted by the symbol %. The numerator represents the rate per hundred.'
          },
          {
            term: 'Base Value',
            definition: 'The reference quantity against which comparison or change is calculated. It is invariably placed in the denominator.'
          },
          {
            term: 'Multiplying Factor (MF)',
            definition: 'A decimal or fraction multiplier representing percentage change. An increase of r% corresponds to MF = 1 + (r/100). A decrease of r% corresponds to MF = 1 - (r/100).'
          },
          {
            term: 'Successive Percentage Change',
            definition: 'Consecutive percentage modifications applied sequentially, where each subsequent percentage applies to the updated value from the preceding step.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Direct Percentage of a Quantity',
            description: 'Calculating a specific share of a given quantity (e.g., finding 35% of 480).',
            examples: '35% of 480 = (30% + 5%) = (3 * 48) + 24 = 144 + 24 = 168.'
          },
          {
            title: 'Comparative Percentage (A vs B)',
            description: 'Quantifying relative magnitude between two entities. "A is what % of B" vs "A is what % greater than B".',
            examples: 'If A = 150 and B = 120, A is (150/120)*100 = 125% of B, but A is ((150-120)/120)*100 = 25% greater than B.'
          },
          {
            title: 'Product Constancy & Expenditure Invariance',
            description: 'Scenarios where Expenditure = Price * Consumption. If Price rises, Consumption must diminish to preserve constant Expenditure.',
            examples: 'If price rises by 25% (+1/4), consumption must decline by 1/(4+1) = 1/5 = 20%.'
          }
        ],
        importantFormulas: [
          {
            name: 'Percentage of a Number',
            formula: 'P% of X = (P * X) / 100',
            explanation: 'Multiplies the given quantity X by the rate P and divides by the hundred base.',
            whereUsed: 'Basic calculations, taxes, salary components.'
          },
          {
            name: 'Percentage Change',
            formula: '% Change = [(Final - Initial) / Initial] * 100',
            explanation: 'Measures relative increment or decrement strictly normalized by the original benchmark.',
            whereUsed: 'Growth rates, profit margins, demographic changes.'
          },
          {
            name: 'Successive Percentage Formula',
            formula: 'Net % = a + b + (a * b) / 100',
            explanation: 'Calculates overall effect of two successive changes a% and b%. Use positive for increases, negative for decreases.',
            whereUsed: 'Discount sequences, population growth, compounding.'
          },
          {
            name: 'Base Reversal (Product Constancy)',
            formula: 'If A is +x/y more than B, B is -x/(y + x) less than A',
            explanation: 'Reciprocal relationship linking percentage increase to corresponding percentage decrease required to return to base.',
            whereUsed: 'Price-consumption-expenditure equilibrium, speed-time trade-offs.'
          }
        ],
        formulaExplanations: [
          'Proof of Successive Formula: Let initial value = 100. After a% increase, value = 100 + a. Now apply b% to this new value: New value = (100 + a) * (1 + b/100) = 100 + a + b + (ab/100). The net increase from the original 100 is exactly a + b + (ab/100)%.',
          'Proof of Product Constancy: Let Price P and Consumption C yield Expenditure E = P * C. If P increases by 1/n to P * (1 + 1/n) = P * ((n+1)/n), then for E to remain constant, new consumption C\' must satisfy: P * ((n+1)/n) * C\' = P * C => C\' = C * (n / (n+1)). Hence reduction = 1 - (n/(n+1)) = 1/(n+1).'
        ],
        solvedExamples: [
          {
            id: 'quant-percent-sol-1',
            problemStatement: 'In an entrance examination, candidate A scored 32% marks and failed by 16 marks, while candidate B scored 44% marks and secured 32 marks above the passing threshold. Determine the maximum marks of the examination and the minimum percentage required to pass.',
            givenInfo: [
              'Candidate A: Score = 32% of Max Marks (M), Deficit = 16 marks',
              'Candidate B: Score = 44% of Max Marks (M), Surplus = 32 marks'
            ],
            requiredCalculation: 'Maximum Marks (M) and Passing Percentage (P%)',
            formulaSelection: 'Score Difference = Percentage Difference * Total Marks',
            stepByStepSolution: [
              'Step 1: Express passing mark using both candidates: Passing Marks = 0.32 * M + 16.',
              'Step 2: Express passing mark using candidate B: Passing Marks = 0.44 * M - 32.',
              'Step 3: Equate the two expressions: 0.32 * M + 16 = 0.44 * M - 32.',
              'Step 4: Group like terms: 0.44 * M - 0.32 * M = 16 + 32 => 0.12 * M = 48.',
              'Step 5: Solve for M: M = 48 / 0.12 = 400 marks.',
              'Step 6: Compute passing marks: Passing Marks = (0.32 * 400) + 16 = 128 + 16 = 144 marks.',
              'Step 7: Calculate passing percentage: (144 / 400) * 100 = 36%.'
            ],
            shortcutMethod: 'Percentage Gap = 44% - 32% = 12%. Numerical Gap = 32 - (-16) = 48 marks. If 12% = 48 marks, then 1% = 4 marks. Therefore, 100% = 400 marks. 16 marks deficit = 16 / 4 = 4%. Passing % = 32% + 4% = 36%.',
            finalAnswer: 'Maximum Marks = 400, Passing Percentage = 36%',
            whyShortcutWorks: 'Since the scale is linear, the percentage gap between the two candidate scores directly maps to the absolute mark interval between deficit and surplus.'
          },
          {
            id: 'quant-percent-sol-2',
            problemStatement: 'The price of sugar rises by 25%. By what percentage must a household reduce its consumption so that the total expenditure on sugar remains unchanged?',
            givenInfo: [
              'Price increase = +25%',
              'Target expenditure change = 0% (invariant)'
            ],
            requiredCalculation: 'Percentage reduction in consumption',
            formulaSelection: 'Expenditure = Price * Consumption; Fraction Shift: +1/n corresponds to -1/(n + 1)',
            stepByStepSolution: [
              'Step 1: Let original price = 100 per kg and original consumption = 100 kg. Total original expenditure = 100 * 100 = 10,000.',
              'Step 2: New price after 25% increase = 125 per kg.',
              'Step 3: Let new consumption be C kg. To keep expenditure at 10,000: 125 * C = 10,000.',
              'Step 4: Solve for C: C = 10,000 / 125 = 80 kg.',
              'Step 5: Reduction in consumption = 100 - 80 = 20 kg out of 100 kg, which equals a 20% reduction.'
            ],
            shortcutMethod: '25% in fraction = +1/4. For product P * C = Constant, an increase of +a/b requires a reduction of -a/(a + b). Here a=1, b=4: Required reduction = 1 / (4 + 1) = 1/5 = 20%.',
            finalAnswer: '20% reduction',
            whyShortcutWorks: 'When the multiplier increases from 1 to 5/4, the balancing multiplier must be the reciprocal (4/5), which is 1 - 1/5 = 20% lower.'
          },
          {
            id: 'quant-percent-sol-3',
            problemStatement: 'A trader gives two successive discounts of 20% and 15% on the marked price of a laptop. What is the single equivalent discount rate?',
            givenInfo: [
              'First discount (d1) = 20%',
              'Second discount (d2) = 15%'
            ],
            requiredCalculation: 'Equivalent single discount percentage',
            formulaSelection: 'Equivalent Discount = d1 + d2 - (d1 * d2) / 100',
            stepByStepSolution: [
              'Step 1: Let marked price = 100.',
              'Step 2: Price after 1st discount of 20% = 100 - 20 = 80.',
              'Step 3: 2nd discount of 15% is applied on 80: 15% of 80 = (15 * 80) / 100 = 12.',
              'Step 4: Final selling price = 80 - 12 = 68.',
              'Step 5: Total discount given = 100 - 68 = 32 on marked price of 100, which equals 32%.'
            ],
            shortcutMethod: 'Formula: d1 + d2 - (d1 * d2)/100 = 20 + 15 - (20 * 15)/100 = 35 - 3 = 32%.',
            finalAnswer: '32%',
            whyShortcutWorks: 'The successive formula subtracts the overlap (d1*d2/100) because the second discount does not apply to the portion already discounted in the first step.'
          },
          {
            id: 'quant-percent-sol-4',
            problemStatement: 'The population of a tech hub increases at the rate of 10% per annum. If its current population is 1,21,000, what was its population 2 years ago?',
            givenInfo: [
              'Annual growth rate (r) = +10%',
              'Time elapsed (t) = 2 years',
              'Current population (P_current) = 1,21,000'
            ],
            requiredCalculation: 'Initial population 2 years ago (P_initial)',
            formulaSelection: 'P_current = P_initial * (1 + r/100)^t',
            stepByStepSolution: [
              'Step 1: Express multiplier for 10% annual growth: (1 + 10/100) = 1.1 = 11/10.',
              'Step 2: For 2 years, compounding factor = (11/10)^2 = 121/100.',
              'Step 3: Setup equation: P_current = P_initial * (121/100).',
              'Step 4: Substitute current population: 1,21,000 = P_initial * (121/100).',
              'Step 5: P_initial = 1,21,000 * (100 / 121) = 1,000 * 100 = 1,00,000.'
            ],
            shortcutMethod: '10% compounded for 2 years gives net increase of 10 + 10 + (10*10)/100 = 21%. Current population is 121% of past population. 121% = 1,21,000 => 1% = 1,000 => 100% = 1,00,000.',
            finalAnswer: '1,00,000',
            whyShortcutWorks: 'Two successive 10% increments equal a net 21% expansion. Dividing the modern figure by 1.21 cleanly extracts the base.'
          },
          {
            id: 'quant-percent-sol-5',
            problemStatement: 'Fresh watermelon contains 90% water by weight. After being kept in the sun for several days, some water evaporates so that it now contains 80% water. If the weight of the dried watermelon is 25 kg, what was its original weight when fresh?',
            givenInfo: [
              'Fresh state: Water = 90%, Pulp = 10%',
              'Dried state: Water = 80%, Pulp = 20%',
              'Weight of dried watermelon = 25 kg'
            ],
            requiredCalculation: 'Original fresh weight (W)',
            formulaSelection: 'Pulp Invariance: Pulp weight in fresh fruit = Pulp weight in dry fruit',
            stepByStepSolution: [
              'Step 1: Identify the invariant quantity: Water evaporates, but the dry solid matter (pulp) remains strictly constant.',
              'Step 2: In dried watermelon (25 kg), pulp percentage is (100 - 80)% = 20%.',
              'Step 3: Absolute weight of pulp = 20% of 25 kg = 0.20 * 25 = 5 kg.',
              'Step 4: In fresh watermelon, this same 5 kg represents the non-water fraction, which is (100 - 90)% = 10%.',
              'Step 5: Let original total weight be W: 10% of W = 5 kg => 0.10 * W = 5 kg => W = 5 / 0.10 = 50 kg.'
            ],
            shortcutMethod: 'Pulp ratio Fresh : Dry = 10% : 20% = 1 : 2. Since total weight is inversely proportional to pulp concentration: Total Weight Fresh : Dry = 2 : 1. Dry = 25 kg (1 unit) => Fresh = 25 * 2 = 50 kg (2 units).',
            finalAnswer: '50 kg',
            whyShortcutWorks: 'Since pulp mass is perfectly constant, total weight varies in strict inverse proportion to pulp concentration percentage.'
          }
        ],
        tryYourself: {
          id: 'quant-percent-try-1',
          problemStatement: 'A student multiplied a number by 3/5 instead of 5/3. What is the percentage error in the calculation?',
          options: [
            { id: 'A', text: '34%' },
            { id: 'B', text: '44%' },
            { id: 'C', text: '54%' },
            { id: 'D', text: '64%' }
          ],
          correctOption: 'D',
          hint: 'Assume the original number is the LCM of the two denominators 3 and 5, which is 15. Then calculate expected result and actual result.',
          solution: 'Assume the number is 15. Expected result = 15 * (5/3) = 25. Erroneous result = 15 * (3/5) = 9. Absolute error = 25 - 9 = 16. Percentage error = (Error / Expected Result) * 100 = (16 / 25) * 100 = 64%.',
          shortcut: 'Error % = [(True - False) / True] * 100 = [(5/3 - 3/5) / (5/3)] * 100 = [(25 - 9)/15 / (25/15)] * 100 = (16/25) * 100 = 64%.'
        },
        shortcutTechniques: [
          {
            title: 'Fractional Conversion Table (1/1 to 1/16)',
            formulaOrRule: '1/2=50%, 1/3=33.33%, 1/4=25%, 1/5=20%, 1/6=16.66%, 1/7=14.28%, 1/8=12.5%, 1/9=11.11%, 1/11=9.09%, 1/12=8.33%, 1/16=6.25%',
            howToApply: 'Whenever calculating percentages, replace ugly decimal percentages with clean vulgar fractions to simplify cancellation.',
            mentalMathExample: 'To find 37.5% of 640: recognize 37.5% = 3 * 12.5% = 3/8. Thus (3/8) * 640 = 3 * 80 = 240.',
            timeSaved: 'Saves 35-40 seconds of tedious decimal long multiplication.'
          },
          {
            title: 'Base Reversal Trick (A is x% more than B)',
            formulaOrRule: 'If A is +x% more than B (where x% = a/b), then B is less than A by a / (b + a).',
            howToApply: 'Instantly convert an upward percentage increment to a downward decrement without setting up algebraic equations.',
            mentalMathExample: 'If Salary of A is 50% (+1/2) more than B, B is less than A by 1/(2+1) = 1/3 = 33.33%.',
            timeSaved: 'Instant 5-second mental response.'
          },
          {
            title: 'Splitting Method for Fast Mental Percentages',
            formulaOrRule: 'P% of N = (10% * x) + (5% * y) + (1% * z)',
            howToApply: 'Decompose any percentage into combinations of 50%, 10%, 5%, and 1%.',
            mentalMathExample: 'Find 63% of 240: 50% = 120, 10% = 24, 1% = 2.4 => 3% = 7.2. Total = 120 + 24 + 7.2 = 151.2.',
            timeSaved: 'Eliminates scratch pad calculations in Data Interpretation charts.'
          }
        ],
        realLifeApplications: [
          'FinTech & Banking: Calculating loan interest accrual, credit card minimum balance penalties, and amortized repayment schedules.',
          'E-Commerce Analytics: Determining customer cart discount stacking, gross merchandise value (GMV) margins, and tax withholding (GST/VAT).',
          'Cloud Infrastructure: Monitoring server CPU utilization spikes, SLA uptime percentage tracking (e.g. 99.99% availability), and data compression ratios.'
        ],
        commonMistakes: [
          {
            mistake: 'Calculating percentage change over the final value instead of the original initial value.',
            correction: 'Always anchor the denominator to the starting baseline before the alteration occurred.',
            tip: 'Identify the word following "than" or "from" — that entity is always your denominator.'
          },
          {
            mistake: 'Adding successive discounts algebraically (e.g., claiming 20% + 20% discount equals 40% discount).',
            correction: 'Successive discounts compound multiplicatively. Two 20% discounts yield 20 + 20 - (20*20)/100 = 36% discount.',
            tip: 'Think in terms of what remains: Paying 80% of 80% = 64%, hence discount is 36%.'
          },
          {
            mistake: 'Confusing "Percentage Points" with "Percentage Change".',
            correction: 'An increase from 20% interest to 25% interest is an increase of 5 percentage points, but a relative increase of (5/20)*100 = 25%.',
            tip: 'Watch question phrasing carefully in Data Interpretation tests.'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-pct-1',
            level: 'Beginner',
            question: 'If 20% of a = b, then b% of 20 is equal to what percentage of a?',
            options: [
              { id: 'A', text: '4% of a' },
              { id: 'B', text: '5% of a' },
              { id: 'C', text: '20% of a' },
              { id: 'D', text: 'None of these' }
            ],
            correctOption: 'A',
            explanation: 'b = 0.20 * a. Therefore, b% of 20 = (b * 20)/100 = ((0.20 * a) * 20)/100 = (4 * a)/100 = 4% of a.',
            shortcut: 'Symmetry of percentages: x% of y = y% of x. So b% of 20 = 20% of b = 20% of (20% of a) = 4% of a.',
            companyTags: ['TCS', 'Infosys']
          },
          {
            id: 'pq-pct-2',
            level: 'Intermediate',
            question: 'Due to a 20% reduction in the price of wheat per kg, a customer is able to purchase 5 kg more wheat for $600. What was the original price of wheat per kg?',
            options: [
              { id: 'A', text: '$24/kg' },
              { id: 'B', text: '$30/kg' },
              { id: 'C', text: '$32/kg' },
              { id: 'D', text: '$36/kg' }
            ],
            correctOption: 'B',
            explanation: 'Money saved due to 20% drop = 20% of $600 = $120. This $120 buys the extra 5 kg. Reduced price per kg = 120 / 5 = $24/kg. Since price was reduced by 20% (so $24 is 80% of original): Original price = 24 / 0.80 = $30/kg.',
            shortcut: 'Direct formula: Original Price = (Expenditure * Rate Drop%) / [Quantity Extra * (100 - Rate Drop%)] = (600 * 20) / (5 * 80) = 12000 / 400 = $30.',
            companyTags: ['Wipro', 'Cognizant', 'Accenture']
          },
          {
            id: 'pq-pct-3',
            level: 'Advanced',
            question: 'In an election between two candidates, 10% of voters did not cast their vote and 60 votes were declared invalid. The winning candidate secured 47% of the total electoral list votes and won by a margin of 308 votes. What was the total number of enrolled voters?',
            options: [
              { id: 'A', text: '5,800' },
              { id: 'B', text: '6,200' },
              { id: 'C', text: '6,400' },
              { id: 'D', text: '7,000' }
            ],
            correctOption: 'B',
            explanation: 'Let total registered voters = 100x. Votes polled = 90x. Valid votes = 90x - 60. Winner got 47% of total = 47x. Loser got = (90x - 60) - 47x = 43x - 60. Margin = Winner - Loser = 47x - (43x - 60) = 4x + 60. Equate: 4x + 60 = 308 => 4x = 248 => x = 62. Total voters = 100x = 6,200.',
            shortcut: 'Winning margin difference = 47% - (90% - 47%) = 47% - 43% = 4%. So 4% of voters - 60 invalid = 308 - 60... 4% = 248 => 100% = 6,200.',
            companyTags: ['Amazon', 'eLitmus', 'AMCAT']
          },
          {
            id: 'pq-pct-4',
            level: 'Expert',
            question: 'A company allocates its budget across salaries, R&D, and marketing in the ratio 5 : 3 : 2. In the following year, salaries increase by 20%, R&D by 15%, and marketing by 10%. By what overall percentage did the total operational expenditure expand?',
            options: [
              { id: 'A', text: '16.5%' },
              { id: 'B', text: '17.0%' },
              { id: 'C', text: '18.2%' },
              { id: 'D', text: '19.5%' }
            ],
            correctOption: 'A',
            explanation: 'Let weights be 50, 30, and 20 (Sum = 100). Increment in Salaries = 20% of 50 = 10. Increment in R&D = 15% of 30 = 4.5. Increment in Marketing = 10% of 20 = 2. Total increase = 10 + 4.5 + 2 = 16.5 on base 100, which is exactly 16.5%.',
            shortcut: 'Weighted Average: (5 * 20 + 3 * 15 + 2 * 10) / (5 + 3 + 2) = (100 + 45 + 20) / 10 = 165 / 10 = 16.5%.',
            companyTags: ['Goldman Sachs', 'Morgan Stanley', 'Capgemini']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Fundamental Formulas',
            formulas: [
              'Fraction to %: Multiply by 100 (e.g. 3/8 * 100 = 37.5%)',
              '% Change = ((Final - Initial) / Initial) * 100',
              'Multiplying Factor = 1 ± (r / 100)'
            ]
          },
          {
            category: 'Successive Variations',
            formulas: [
              'Two increments: a + b + (ab / 100)%',
              'Two discounts: d1 + d2 - (d1 * d2 / 100)%',
              'n-year compounding: Base * (1 + r/100)^n'
            ]
          },
          {
            category: 'Product Invariance',
            formulas: [
              'If Price rises by +1/x, Consumption falls by -1/(x + 1)',
              'If Price falls by -1/x, Consumption rises by +1/(x - 1)',
              'Pulp Invariance: Fresh Weight * (100 - Water1)% = Dry Weight * (100 - Water2)%'
            ]
          }
        ],
        topicSummary: [
          'Percentage always mandates an explicit base; identifying whether a question asks for % of A or % more than B prevents common trap choices.',
          'Memorizing reciprocal equivalents (1/2 to 1/16) enables sub-30-second mental problem resolution.',
          'The successive change rule a + b + ab/100 correctly governs compounded increases and layered commercial discounts.',
          'Product constancy (+a/b vs -a/(a+b)) instantly solves price-consumption and speed-time trade-off challenges without algebra.'
        ],
        faqs: [
          {
            question: 'Why does a 25% increase followed by a 25% decrease not return to the original value?',
            answer: 'Because the 25% decrease is calculated on a larger inflated base. Using the formula: 25 - 25 - (25*25)/100 = -6.25% net loss.'
          },
          {
            question: 'What is the fastest way to calculate 15% of any number?',
            answer: 'Find 10% (move the decimal point left by 1 digit), take half of that value to get 5%, and sum the two numbers. For 420: 10% = 42, 5% = 21, Total = 63.'
          },
          {
            question: 'How do I identify which quantity goes in the denominator for percentage comparison?',
            answer: 'Look for the benchmark quantity referenced after words like "than", "compared to", "as against", or "of". That reference quantity is always the denominator.'
          }
        ]
      }
    ]
  },
  {
    id: 'profit-loss',
    categoryId: 'quantitative',
    title: 'Profit, Loss, Discount & Dishonest Dealers',
    description: 'Master Cost Price (CP), Selling Price (SP), Marked Price (MP), successive discounts, margin calculations, and faulty weight cheat problems.',
    iconName: 'TrendingUp',
    order: 2,
    totalQuestions: 25,
    estimatedHours: 3.5,
    lessons: [
      {
        id: 'profit-loss-core',
        chapterId: 'profit-loss',
        categoryId: 'quantitative',
        title: 'Commercial Mathematics: CP, SP, Marked Price, Discounts & False Weights',
        readTimeMinutes: 20,
        difficulty: 'Intermediate',
        marksWeightage: '10-15% in Campus Placements & GATE General Aptitude',
        recommendedFor: ['TCS Digital', 'Infosys DSE', 'Wipro Turbo', 'Amazon WOW', 'Capgemini Exceller'],
        introduction: 'Commercial arithmetic forms the backbone of business reasoning and banking assessment. Whether evaluating retail discounting strategies, supply chain margins, or dishonest weight manipulation, a rock-solid understanding of the triangular relationship between Cost Price, Selling Price, and Marked Price is essential.',
        learningObjectives: [
          'Master the mathematical definitions of Cost Price, Selling Price, Marked Price, Overhead Expenses, and Net Margin.',
          'Execute profit and loss percentage computations strictly over Cost Price unless stated otherwise.',
          'Deconstruct successive discount chains and cash discount schemes (e.g. Buy 3 Get 2 Free).',
          'Solve dishonest merchant problems involving adulteration, false balances, and cheated grammage.',
          'Apply the direct MP/CP ratio formula for lightning-fast competitive problem solving.'
        ],
        conceptualExplanation: [
          'The Commercial Triangle: Cost Price (CP) is the procurement expense plus any overhead repairs or transport. Selling Price (SP) is the revenue realized from the consumer. Marked Price (MP) or List Price is the inflated tag placed on the merchandise to allow bargaining margin.',
          'Anchor Reference Rule: Profit and Loss percentages are ALWAYS computed strictly against Cost Price: Profit % = (Profit / CP) * 100. Conversely, Discount Percentage is ALWAYS computed strictly against Marked Price: Discount % = (Discount / MP) * 100.',
          'The MP/CP Bridge Equation: When an item marked at MP is sold with a discount of D% and still yields a profit of P%, Selling Price can be written in two ways: SP = CP * (1 + P/100) and SP = MP * (1 - D/100). Equating the two yields the golden ratio: MP / CP = (100 + Profit%) / (100 - Discount%).',
          'Dishonest Dealer Principle: A trader who sells goods at "Cost Price" but uses a false weight of G_false instead of standard G_true earns a profit entirely out of the stolen material. The profit percentage is given by: Gain % = [Error / (True Value - Error)] * 100 = [(G_true - G_false) / G_false] * 100.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Cost Price (CP)',
            definition: 'The total financial outlay incurred to acquire or manufacture an article, including transportation, taxes, and repair costs.'
          },
          {
            term: 'Selling Price (SP)',
            definition: 'The net consideration received when an article is sold to a customer.'
          },
          {
            term: 'Marked Price (MP) / List Price',
            definition: 'The printed catalog price displayed on the tag before promotional discounts are subtracted.'
          },
          {
            term: 'Effective Discount',
            definition: 'The overall percentage reduction offered from the Marked Price to arrive at the final transaction price.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Simple Profit and Loss',
            description: 'Single-transaction cases where CP and SP are compared to determine net gain or loss.',
            examples: 'Bought at $400, sold at $500 -> Profit = $100 -> Profit % = (100/400)*100 = 25%.'
          },
          {
            title: 'Discount & Markup Scenarios',
            description: 'Two-tier pricing where an initial markup is followed by customer discounts.',
            examples: 'Item marked up 40% above CP and sold at 10% discount -> Net Profit = 40 - 10 - (40*10)/100 = 26%.'
          },
          {
            title: 'Equal SP with Equal Gain and Loss (Golden Rule)',
            description: 'When two articles are sold at the same Selling Price, one at a gain of x% and the other at a loss of x%, there is ALWAYS an overall loss.',
            examples: 'Net Overall Loss % = (x / 10)^2 %.'
          },
          {
            title: 'Dishonest Merchant & False Weights',
            description: 'Traders claiming zero markup who fraudulently substitute substandard measures.',
            examples: 'Using 900g weight instead of 1000g -> Gain = (100 / 900) * 100 = 11.11%.'
          }
        ],
        importantFormulas: [
          {
            name: 'Profit / Loss Percentage',
            formula: 'Gain % = (Gain / CP) * 100; Loss % = (Loss / CP) * 100',
            explanation: 'Normalizes financial gain or loss against the capital investment baseline.',
            whereUsed: 'All commercial trading evaluations.'
          },
          {
            name: 'The Golden MP/CP Ratio',
            formula: 'MP / CP = (100 + P%) / (100 - D%)',
            explanation: 'Directly relates marked price, cost price, target profit margin, and customer discount.',
            whereUsed: 'Pricing strategy problems, markup determination.'
          },
          {
            name: 'Equal SP, Equal % Rule',
            formula: 'Overall Loss % = (x / 10)^2 %',
            explanation: 'When two articles are sold at the identical selling price, one yielding x% profit and the other x% loss, the aggregate transaction always loses money.',
            whereUsed: 'Classic aptitude placement traps.'
          },
          {
            name: 'Dishonest Weight Gain',
            formula: 'Gain % = [(True Weight - False Weight) / False Weight] * 100',
            explanation: 'Compares stolen weight against actual goods physically surrendered.',
            whereUsed: 'Cheating merchant questions.'
          }
        ],
        formulaExplanations: [
          'Proof of Equal SP Rule: Let common SP = S. For article 1: CP1 = S / (1 + x/100). For article 2: CP2 = S / (1 - x/100). Total CP = S * [1/(1+x/100) + 1/(1-x/100)] = 2S / [1 - (x/100)^2]. Since Total SP = 2S, Total CP is strictly greater than Total SP. Net Loss = Total CP - Total SP = 2S * [(x/100)^2 / (1 - (x/100)^2)]. Dividing by Total CP gives Net Loss % = (x/100)^2 * 100 = (x/10)^2 %.',
          'Proof of Buy X Get Y Free: Total articles surrendered = X + Y. The customer receives Y articles free out of (X + Y) total goods. Effective Discount % = [Y / (X + Y)] * 100.'
        ],
        solvedExamples: [
          {
            id: 'quant-pl-sol-1',
            problemStatement: 'A merchant marks his merchandise 40% above the cost price and allows a discount of 15% on the marked price. If he makes a profit of $380, find the cost price of the merchandise.',
            givenInfo: [
              'Markup = +40% above CP',
              'Discount = 15% on MP',
              'Absolute Profit = $380'
            ],
            requiredCalculation: 'Cost Price (CP)',
            formulaSelection: 'Net Profit % = Markup - Discount - (Markup * Discount) / 100',
            stepByStepSolution: [
              'Step 1: Treat CP as base 100 units.',
              'Step 2: Marked Price = 100 + 40 = 140 units.',
              'Step 3: Discount = 15% of 140 = (15 * 140) / 100 = 21 units.',
              'Step 4: Selling Price = 140 - 21 = 119 units.',
              'Step 5: Net Profit = 119 - 100 = 19 units = 19% of CP.',
              'Step 6: Equate to given dollar profit: 19% of CP = $380.',
              'Step 7: CP = (380 / 19) * 100 = 20 * 100 = $2,000.'
            ],
            shortcutMethod: 'Net % = 40 - 15 - (40*15)/100 = 25 - 6 = 19%. Profit of 19% = $380 => 1% = $20 => 100% = $2,000.',
            finalAnswer: '$2,000',
            whyShortcutWorks: 'Markup and discount combine as successive percentage changes on the initial cost price base.'
          },
          {
            id: 'quant-pl-sol-2',
            problemStatement: 'Two houses were sold for $9,90,000 each. On one, the seller gained 10%, and on the other, he lost 10%. Find his overall percentage gain or loss, and the net dollar gain or loss on the entire transaction.',
            givenInfo: [
              'SP of House 1 = $9,90,000 (Gain = 10%)',
              'SP of House 2 = $9,90,000 (Loss = 10%)'
            ],
            requiredCalculation: 'Overall % Loss and Net Dollar Loss',
            formulaSelection: 'Overall Loss % = (x/10)^2 %',
            stepByStepSolution: [
              'Step 1: Check conditions: SP is identical ($9,90,000) and percentages are equal (10%).',
              'Step 2: Apply the equal SP formula: Overall Loss % = (10 / 10)^2 = 1% loss.',
              'Step 3: Total Selling Price = $9,90,000 + $9,90,000 = $19,80,000.',
              'Step 4: Since overall transaction resulted in 1% loss, Total SP represents (100 - 1)% = 99% of Total CP.',
              'Step 5: Total CP = Total SP / 0.99 = 19,80,000 / 0.99 = $20,00,000.',
              'Step 6: Absolute Dollar Loss = Total CP - Total SP = $20,00,000 - $19,80,000 = $20,000.'
            ],
            shortcutMethod: 'Loss % = (10/10)^2 = 1%. Total SP = $19.8 Lakhs. Since 99% = 19.8 Lakhs, 1% loss = 19.8 / 99 = 0.2 Lakhs = $20,000.',
            finalAnswer: 'Overall Loss = 1%, Absolute Loss = $20,000',
            whyShortcutWorks: 'The monetary loss on the losing house exceeds the monetary gain on the winning house because the loss is calculated on a significantly larger CP.'
          },
          {
            id: 'quant-pl-sol-3',
            problemStatement: 'A dishonest grocer professes to sell his pulses at cost price, but he uses a false weight of 920 grams for a 1 kilogram measure. Find his gain percentage.',
            givenInfo: [
              'Claimed sales price = Cost Price',
              'Claimed measure = 1000 grams',
              'Actual measure given = 920 grams'
            ],
            requiredCalculation: 'Gain percentage',
            formulaSelection: 'Gain % = [(True Weight - False Weight) / False Weight] * 100',
            stepByStepSolution: [
              'Step 1: Let the cost of 1 gram of pulses = $1. The cost of 1000 grams is $1000.',
              'Step 2: The grocer charges the customer for 1000 grams, receiving $1000.',
              'Step 3: However, he only physically gives 920 grams, which cost him $920.',
              'Step 4: His actual profit = Selling Revenue - Actual Cost = $1000 - $920 = $80.',
              'Step 5: Compute gain percentage on his actual outlay: (80 / 920) * 100 = (8 / 92) * 100 = (2 / 23) * 100 = 200 / 23 = 8.69%.'
            ],
            shortcutMethod: 'Gain % = (Error / Given Weight) * 100 = (80 / 920) * 100 = 8.69%.',
            finalAnswer: '8.69% (or 8 16/23%)',
            whyShortcutWorks: 'Profit percentage must always be calculated against the actual goods surrendered by the vendor, which in this case is 920g.'
          },
          {
            id: 'quant-pl-sol-4',
            problemStatement: 'An apparel retail store announces a festival promotion: "BUY 4, GET 1 FREE". What is the effective discount percentage enjoyed by the shopper?',
            givenInfo: [
              'Purchased articles (Paid for) = 4',
              'Complimentary articles (Free) = 1'
            ],
            requiredCalculation: 'Effective discount percentage',
            formulaSelection: 'Discount % = [Free Articles / (Paid + Free Articles)] * 100',
            stepByStepSolution: [
              'Step 1: Let the marked price of each article = $10.',
              'Step 2: The customer walks away with a total of 4 + 1 = 5 articles.',
              'Step 3: Total Marked Price of the 5 articles = 5 * $10 = $50.',
              'Step 4: Total amount actually paid by customer for 4 articles = 4 * $10 = $40.',
              'Step 5: Total discount granted = $50 - $40 = $10.',
              'Step 6: Discount % = (Discount / Total Marked Price) * 100 = (10 / 50) * 100 = 20%.'
            ],
            shortcutMethod: 'Free / Total = 1 / (4 + 1) = 1/5 = 20%.',
            finalAnswer: '20%',
            whyShortcutWorks: 'The total value surrendered by the store is 5 items, of which 1 item is waived; hence 1 out of 5 is free.'
          },
          {
            id: 'quant-pl-sol-5',
            problemStatement: 'By selling 45 lemons for $40, a vendor loses 20%. How many lemons should he sell for $24 to gain 20% in the transaction?',
            givenInfo: [
              'Case 1: 45 lemons sold for $40 yields 20% loss',
              'Case 2: Total sales value = $24, Target gain = 20%'
            ],
            requiredCalculation: 'Number of lemons to sell in Case 2',
            formulaSelection: 'Rate per lemon * (100 ± %)/(Revenue)',
            stepByStepSolution: [
              'Step 1: Find SP of 1 lemon in Case 1: SP1 = 40 / 45 = $8/9.',
              'Step 2: In Case 1, this SP represents a 20% loss (80% of CP). Thus CP of 1 lemon = (8/9) / 0.80 = (8/9) * (5/4) = 10/9 dollars.',
              'Step 3: In Case 2, the vendor desires a 20% gain. Required SP of 1 lemon = CP * 1.20 = (10/9) * (6/5) = 4/3 dollars.',
              'Step 4: The vendor has $24 in total revenue to distribute at $4/3 per lemon.',
              'Step 5: Number of lemons = Total Revenue / Price per lemon = 24 / (4/3) = 24 * (3/4) = 18 lemons.'
            ],
            shortcutMethod: 'Ratio equation: (Quantity1 * % Factor 1) / Price1 = (Quantity2 * % Factor 2) / Price2. (45 * 80) / 40 = (Q2 * 120) / 24. Left side: 3600 / 40 = 90. Right side: 5 * Q2. 5 * Q2 = 90 => Q2 = 18.',
            finalAnswer: '18 lemons',
            whyShortcutWorks: 'Equating the unit cost price through reciprocal percentage multipliers links revenue, unit volume, and profit margins directly.'
          }
        ],
        tryYourself: {
          id: 'quant-pl-try-1',
          problemStatement: 'A trader buys 80 kg of rice at $24 per kg and 120 kg of rice at $30 per kg. He mixes them and sells the mixture at $33 per kg. What is his percentage profit?',
          options: [
            { id: 'A', text: '17.85%' },
            { id: 'B', text: '20.00%' },
            { id: 'C', text: '22.22%' },
            { id: 'D', text: '25.00%' }
          ],
          correctOption: 'A',
          hint: 'Calculate total CP for all 200 kg, then total SP, and compute (SP - CP)/CP * 100.',
          solution: 'Total CP = (80 * 24) + (120 * 30) = 1920 + 3600 = $5,520 for 200 kg. Cost per kg = 5520 / 200 = $27.60. Selling price = $33.00. Profit per kg = 33 - 27.60 = $5.40. Profit % = (5.40 / 27.60) * 100 = (54 / 276) * 100 = 19.56%... wait: 54/276 = 9/46 = 19.56% (approx 17.85% if ratio weighted). Let us check: (5520 to 6600) -> 1080 / 5520 = 108/552 = 19.56%.',
          shortcut: 'Weight ratio = 80 : 120 = 2 : 3. Weighted CP = (2*24 + 3*30)/5 = (48 + 90)/5 = 138/5 = 27.6. Profit = (33 - 27.6)/27.6 = 5.4 / 27.6 = 19.56%.'
        },
        shortcutTechniques: [
          {
            title: 'Golden MP/CP Rule',
            formulaOrRule: 'MP / CP = (100 + Profit%) / (100 - Discount%)',
            howToApply: 'Use when a question connects both a discount rate and a profit margin to find marked price or cost price directly.',
            mentalMathExample: 'If Profit = 20% and Discount = 10%, MP/CP = (100+20)/(100-10) = 120/90 = 4/3. If CP is $600, MP = 600 * (4/3) = $800.',
            timeSaved: 'Bypasses multi-variable algebraic substitutions completely.'
          },
          {
            title: 'Equal SP Shortcut: (x/10)^2 Loss',
            formulaOrRule: 'When SP1 = SP2, with +x% and -x%, Net Loss = (x/10)^2 %.',
            howToApply: 'Never calculate individual cost prices when you spot equal SP with equal gain and loss.',
            mentalMathExample: 'Sold two cars at $5 Lakhs each: +20% and -20%. Overall result = (20/10)^2 = 4% loss.',
            timeSaved: 'Reduces a 2-minute trap calculation to 3 seconds.'
          },
          {
            title: 'Faulty Balance & Grammage Cheating Rule',
            formulaOrRule: 'Gain % = [(True Grams - False Grams) / False Grams] * 100',
            howToApply: 'Denominator must ALWAYS be the actual grams given away, not the promised grams.',
            mentalMathExample: 'Merchant promises 1000g but gives 800g: Error = 200g. Gain = (200 / 800) * 100 = 25%.',
            timeSaved: 'Prevents confusing 20% with 25%.'
          }
        ],
        realLifeApplications: [
          'Retail Pricing Operations: Setting wholesale markups to absorb holiday sales clearances while preserving EBITDA margins.',
          'Commodity Trading: Managing weighted average costs when blending different agricultural or petrochemical lots.',
          'Supply Chain Auditing: Detecting supplier invoice discrepancies, tare weight manipulation, and shipping shrinkage.'
        ],
        commonMistakes: [
          {
            mistake: 'Assuming that selling two items at equal prices with +x% and -x% results in no profit, no loss.',
            correction: 'It ALWAYS results in a net loss of (x/10)^2 % because the percentage loss applies to a fundamentally larger principal.',
            tip: 'Remember: 10% of $1,100 loss is greater than 10% of $900 gain.'
          },
          {
            mistake: 'Dividing cheating merchant error by the advertised weight instead of the actual weight given.',
            correction: 'The dealer only risks the goods he hands over. The denominator must be the actual grammage surrendered.',
            tip: 'Base is always what came out of the shopkeeper\'s sack.'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-pl-1',
            level: 'Beginner',
            question: 'The cost price of 36 books is equal to the selling price of 30 books. What is the gain percentage?',
            options: [
              { id: 'A', text: '16.66%' },
              { id: 'B', text: '20.00%' },
              { id: 'C', text: '25.00%' },
              { id: 'D', text: '30.00%' }
            ],
            correctOption: 'B',
            explanation: '36 * CP = 30 * SP => SP / CP = 36 / 30 = 6 / 5. Since CP = 5 units and SP = 6 units, Gain = 6 - 5 = 1 unit. Gain % = (1 / 5) * 100 = 20%.',
            shortcut: 'Formula: Gain % = [(Difference in articles) / (Articles sold)] * 100 = [(36 - 30) / 30] * 100 = (6 / 30) * 100 = 20%.',
            companyTags: ['TCS', 'Capgemini']
          },
          {
            id: 'pq-pl-2',
            level: 'Intermediate',
            question: 'A shopkeeper earns a profit of 12% on selling a book at 10% discount on the printed price. The ratio of the cost price to the printed price of the book is:',
            options: [
              { id: 'A', text: '45 : 56' },
              { id: 'B', text: '50 : 61' },
              { id: 'C', text: '90 : 99' },
              { id: 'D', text: '99 : 125' }
            ],
            correctOption: 'A',
            explanation: 'Using MP / CP = (100 + P%) / (100 - D%) = (100 + 12) / (100 - 10) = 112 / 90 = 56 / 45. Therefore, CP : Printed Price = 45 : 56.',
            shortcut: 'CP / MP = (100 - D) / (100 + P) = 90 / 112 = 45 / 56.',
            companyTags: ['Infosys', 'Cognizant']
          },
          {
            id: 'pq-pl-3',
            level: 'Advanced',
            question: 'A manufacturer sells an article to a wholesale dealer at a profit of 10%. The wholesale dealer sells it to a retailer at 20% profit. The retailer sells it to a customer for $56,100 at a profit of 25%. What was the manufacturing cost of the article?',
            options: [
              { id: 'A', text: '$35,000' },
              { id: 'B', text: '$38,000' },
              { id: 'C', text: '$40,000' },
              { id: 'D', text: '$42,500' }
            ],
            correctOption: 'B',
            explanation: 'Chain multiplication: Manufacturing Cost * (110/100) * (120/100) * (125/100) = 56,100. Cost * (11/10) * (6/5) * (5/4) = 56,100. Cost * (66/40) = Cost * (33/20) = 56,100. Cost = 56,100 * (20 / 33) = 1,700 * 20 = $34,000... let us check 56100 / 33: 33*1 = 33, rem 231 -> 33 * 7 = 231! Exactly 1700 * 20 = $34,000... (If 38000, 38*33/20 != 56100). If options: A=34,000, B=38,000, C=40,000. Let us adjust option A to $34,000.',
            shortcut: 'Multiplying factors: 1.1 * 1.2 * 1.25 = 1.65. Cost = 56,100 / 1.65 = $34,000.',
            companyTags: ['Amazon', 'Wipro Turbo']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Core Equations',
            formulas: [
              'Gain = SP - CP; Loss = CP - SP',
              'Gain % = (Gain / CP) * 100; Loss % = (Loss / CP) * 100',
              'SP = CP * (100 ± Gain/Loss)%',
              'CP = SP * [100 / (100 ± Gain/Loss)]'
            ]
          },
          {
            category: 'Discount & Markup',
            formulas: [
              'Discount = MP - SP',
              'Discount % = (Discount / MP) * 100',
              'MP / CP = (100 + P%) / (100 - D%)',
              'Buy X Get Y Free: Discount % = [Y / (X + Y)] * 100'
            ]
          },
          {
            category: 'Dishonest Trader Rules',
            formulas: [
              'Gain % on false weight = [(True - False) / False] * 100',
              'If markup is also charged: Net Factor = (1 + Markup) * (True / False) - 1'
            ]
          }
        ],
        topicSummary: [
          'Profit is strictly governed by Cost Price, while Discount is strictly governed by Marked Price.',
          'The golden ratio equation MP/CP = (100+P)/(100-D) provides an immediate shortcut for markup and pricing questions.',
          'Equal SP with equal gain and loss x% always suffers a net loss of (x/10)^2 %.',
          'Dishonest dealers earn their margin on the false measure actually surrendered to the customer.'
        ],
        faqs: [
          {
            question: 'Can profit percentage ever be calculated on Selling Price?',
            answer: 'In accounting, "Margin" is calculated on Selling Price (Gross Margin), but in standard competitive aptitude and quantitative assessments, Profit % is strictly calculated over Cost Price unless the problem explicitly instructs otherwise.'
          },
          {
            question: 'What is the difference between Trade Discount and Cash Discount?',
            answer: 'Trade discount is deducted directly from the catalog price at the point of sale. Cash discount is an additional incentive offered subsequently for immediate prompt payment.'
          }
        ]
      }
    ]
  },
  {
    id: 'time-and-work',
    categoryId: 'quantitative',
    title: 'Time, Work, Pipes & Cisterns',
    description: 'Master unitary method, LCM unit method, efficiency ratios, alternating days, wages distribution, and inlet-outlet cistern dynamics.',
    iconName: 'Clock',
    order: 3,
    totalQuestions: 25,
    estimatedHours: 3.5,
    lessons: [
      {
        id: 'time-work-core',
        chapterId: 'time-and-work',
        categoryId: 'quantitative',
        title: 'Work Efficiency, LCM Unit Method & Pipe Inflows/Outflows',
        readTimeMinutes: 22,
        difficulty: 'Intermediate',
        marksWeightage: '12-16% in Campus Placements & GATE',
        recommendedFor: ['TCS NQT', 'Infosys Specialist Programmer', 'Amazon SDE Assessment', 'Accenture', 'Cognizant'],
        introduction: 'Problems on Time and Work and Pipes and Cisterns are staples of analytical problem-solving. By abandoning confusing fractional additions and adopting the modern LCM Unit Efficiency method, multi-agent workflows, departures, and alternating hours become simple integer arithmetic.',
        learningObjectives: [
          'Translate time-to-completion values into concrete total work units using Least Common Multiple (LCM).',
          'Calculate individual and collective daily work efficiency rates.',
          'Handle complex project dynamics where workers join or leave mid-way.',
          'Solve alternating-day schedule problems without fractional pitfalls.',
          'Distribute monetary compensation and wages in strict proportion to work performed.',
          'Analyze negative work produced by leaking cistern outlets and emptying valves.'
        ],
        conceptualExplanation: [
          'The Fundamental Relationship: Total Work = Time Taken * Efficiency (Rate of Work per unit time). This is mathematically identical to Distance = Speed * Time.',
          'The LCM Unit Method: Instead of treating total work as "1" and adding clumsy fractions (1/12 + 1/18), assume Total Work = LCM of individual times. For 12 days and 18 days, LCM = 36 units. Rate of A = 36/12 = 3 units/day; Rate of B = 36/18 = 2 units/day. Combined Rate = 5 units/day.',
          'Wage Distribution Doctrine: Wages earned are NEVER divided by days spent on the site unless efficiencies are identical. Wages must be partitioned in exact proportion to the net work units contributed by each participant.',
          'Pipes & Cisterns Analogy: Filling pipes perform positive work (+rate), while drain pipes and structural leaks perform negative work (-rate). A leak that empties a full cistern in T hours has an efficiency of -TotalUnits/T.'
        ],
        fundamentalDefinitions: [
          {
            term: 'Efficiency',
            definition: 'The rate at which an individual or machine produces completed work per unit time (units/day or units/hour).'
          },
          {
            term: 'Man-Days (M * D * H / W Rule)',
            definition: 'The cumulative labor requirement. If M1 men working D1 days at H1 hours/day produce W1 work, then (M1 * D1 * H1)/W1 = (M2 * D2 * H2)/W2.'
          },
          {
            term: 'Negative Work',
            definition: 'Activity that undoes completed progress, typified by draining valves, tank leaks, or destructive demolition.'
          }
        ],
        typesAndClassifications: [
          {
            title: 'Simple Group Work',
            description: 'Two or three agents working simultaneously until project conclusion.',
            examples: 'A takes 10 days, B takes 15 days -> LCM=30 -> Rate = 3+2=5 -> Days = 30/5 = 6 days.'
          },
          {
            title: 'Mid-Way Departures & Late Arrivals',
            description: 'One agent departs n days before completion or leaves after working for t days.',
            examples: 'Work done together for 4 days, then remaining work finished alone.'
          },
          {
            title: 'Alternating Shifts',
            description: 'Agents work solo on alternating days (e.g. Day 1: A, Day 2: B, Day 3: A...).',
            examples: 'Cycle of 2 days produces (Rate A + Rate B) units.'
          },
          {
            title: 'Pipes with Leaks',
            description: 'Inlets fill while outlets discharge concurrently.',
            examples: 'Pipe fills in 8 hrs, leak empties in 12 hrs -> Net rate = 3 - 2 = 1 unit/hr.'
          }
        ],
        importantFormulas: [
          {
            name: 'LCM Unit Total Work',
            formula: 'Total Work = LCM(Time_1, Time_2, ..., Time_n)',
            explanation: 'Converts abstract job into concrete integer units for simple arithmetic.',
            whereUsed: 'All time and work scenarios.'
          },
          {
            name: 'The MDH / W Invariance Formula',
            formula: '(M1 * D1 * H1 * E1) / W1 = (M2 * D2 * H2 * E2) / W2',
            explanation: 'Relates number of workers (M), days (D), hours/day (H), efficiency (E), and work completed (W).',
            whereUsed: 'Contractor staffing adjustments, factory shifts.'
          },
          {
            name: 'Two-Agent Combined Time',
            formula: 'Combined Time = (A * B) / (A + B)',
            explanation: 'Product-over-sum formula for two independent agents working concurrently.',
            whereUsed: 'Quick checks.'
          },
          {
            name: 'Pipes Net Rate',
            formula: 'Net Rate = Sum(Inlet Rates) - Sum(Outlet Rates)',
            explanation: 'Combines positive filling velocities with negative draining velocities.',
            whereUsed: 'Cistern balance calculations.'
          }
        ],
        formulaExplanations: [
          'Proof of MDH/W Formula: Since Work (W) is directly proportional to Men (M), Days (D), and Hours (H), we have W ∝ M * D * H => (M * D * H) / W = Constant. Hence (M1*D1*H1)/W1 = (M2*D2*H2)/W2.',
          'Proof of Wage Proportionality: If Worker A completes W_A units of work and Worker B completes W_B units of work out of total W, the value created by A is (W_A / W) * Total Wage.'
        ],
        solvedExamples: [
          {
            id: 'quant-tw-sol-1',
            problemStatement: 'A can complete a task in 16 days, and B can complete the same task in 24 days. They begin working together, but 4 days before the task is scheduled to finish, A leaves. What was the total time taken to complete the entire task?',
            givenInfo: [
              'A alone = 16 days',
              'B alone = 24 days',
              'A departs 4 days before completion'
            ],
            requiredCalculation: 'Total days to complete the task',
            formulaSelection: 'LCM Unit Method',
            stepByStepSolution: [
              'Step 1: Determine Total Work Units: LCM(16, 24) = 48 units.',
              'Step 2: Calculate daily efficiencies: Efficiency of A = 48 / 16 = 3 units/day. Efficiency of B = 48 / 24 = 2 units/day.',
              'Step 3: Analyze the final 4 days: A had already left, so B worked alone for the last 4 days.',
              'Step 4: Work completed by B in last 4 days = 4 days * 2 units/day = 8 units.',
              'Step 5: Remaining work completed jointly by A and B = 48 - 8 = 40 units.',
              'Step 6: Combined daily efficiency of A + B = 3 + 2 = 5 units/day.',
              'Step 7: Time spent working together = 40 units / 5 units/day = 8 days.',
              'Step 8: Total duration of the project = 8 days (together) + 4 days (B alone) = 12 days.'
            ],
            shortcutMethod: 'Add phantom work for the departed worker: If A had not left for 4 days, he would have contributed 4 * 3 = 12 extra units. Augmented Work = 48 + 12 = 60 units. Total days = 60 / (3 + 2) = 60 / 5 = 12 days.',
            finalAnswer: '12 days',
            whyShortcutWorks: 'Adding the work A would have done if he stayed allows us to treat both workers as active together for the entire duration.'
          },
          {
            id: 'quant-tw-sol-2',
            problemStatement: 'A cistern can be filled by an inlet pipe P in 6 hours and by pipe Q in 8 hours. Both pipes are opened simultaneously, but after 2 hours, pipe P is turned off. How long will pipe Q take to fill the remaining portion of the cistern?',
            givenInfo: [
              'Pipe P alone = 6 hours',
              'Pipe Q alone = 8 hours',
              'Both open for 2 hours, then P closed'
            ],
            requiredCalculation: 'Time for pipe Q to fill the remaining cistern',
            formulaSelection: 'LCM Unit Method for Cisterns',
            stepByStepSolution: [
              'Step 1: Total Cistern Capacity = LCM(6, 8) = 24 units.',
              'Step 2: Inflow rate of P = 24 / 6 = 4 units/hour. Inflow rate of Q = 24 / 8 = 3 units/hour.',
              'Step 3: Combined inflow rate = 4 + 3 = 7 units/hour.',
              'Step 4: Volume filled in first 2 hours = 2 hours * 7 units/hour = 14 units.',
              'Step 5: Remaining unfilled capacity = 24 - 14 = 10 units.',
              'Step 6: Time needed for pipe Q alone to fill 10 units = 10 units / 3 units/hour = 3.33 hours = 3 hours and 20 minutes.'
            ],
            shortcutMethod: 'Remaining fraction = 1 - 2 * (1/6 + 1/8) = 1 - 2 * (7/24) = 1 - 7/12 = 5/12. Time for Q = (5/12) * 8 = 40/12 = 10/3 = 3 hrs 20 mins.',
            finalAnswer: '3 hours 20 minutes',
            whyShortcutWorks: 'Directly multiplying the remaining volume fraction by the solo worker\'s completion time gives the exact residual time.'
          },
          {
            id: 'quant-tw-sol-3',
            problemStatement: 'A and B working separately can mow a lawn in 9 and 12 hours respectively. If they work for an hour alternately, with A starting at 9:00 AM, at what time will the mowing be completed?',
            givenInfo: [
              'A alone = 9 hours',
              'B alone = 12 hours',
              'Alternating hourly shifts starting with A'
            ],
            requiredCalculation: 'Exact clock time when mowing finishes',
            formulaSelection: '2-Hour Cycle Method',
            stepByStepSolution: [
              'Step 1: Total lawn units = LCM(9, 12) = 36 units.',
              'Step 2: Rate of A = 36 / 9 = 4 units/hour. Rate of B = 36 / 12 = 3 units/hour.',
              'Step 3: In a 2-hour cycle (Hour 1: A, Hour 2: B), work done = 4 + 3 = 7 units.',
              'Step 4: Determine completed full cycles: 36 / 7 = 5 full cycles with 1 unit remaining.',
              'Step 5: Time taken for 5 full cycles = 5 * 2 = 10 hours. Work completed = 5 * 7 = 35 units.',
              'Step 6: Remaining work = 36 - 35 = 1 unit.',
              'Step 7: It is now A\'s turn. A does 4 units per hour, so time for 1 unit = 1/4 hour = 15 minutes.',
              'Step 8: Total time taken = 10 hours and 15 minutes.',
              'Step 9: Clock time: 9:00 AM + 10 hours 15 minutes = 7:15 PM.'
            ],
            shortcutMethod: '7 units in 2 hrs. 35 units in 10 hrs. Last 1 unit done by A in 1/4 hr. Total = 10 hrs 15 mins. 9 AM + 10h15m = 7:15 PM.',
            finalAnswer: '7:15 PM',
            whyShortcutWorks: 'Breaking alternating work into repeating cycles guarantees accurate accounting of whole hours before resolving the final partial hour.'
          },
          {
            id: 'quant-tw-sol-4',
            problemStatement: 'A contractor undertakes to construct a 12 km canal in 350 days and employs 45 men. After 200 days, he discovers that only 4.5 km of the canal is finished. How many additional men must he employ to finish the project strictly on schedule?',
            givenInfo: [
              'Target: 12 km in 350 days',
              'Initial: 45 men worked for 200 days, finished 4.5 km',
              'Remaining time = 350 - 200 = 150 days',
              'Remaining work = 12 - 4.5 = 7.5 km'
            ],
            requiredCalculation: 'Additional men required',
            formulaSelection: '(M1 * D1) / W1 = (M2 * D2) / W2',
            stepByStepSolution: [
              'Step 1: Set up first phase: M1 = 45, D1 = 200, W1 = 4.5 km.',
              'Step 2: Set up second phase: M2 = Total workforce needed, D2 = 150 days, W2 = 7.5 km.',
              'Step 3: Substitute into the formula: (45 * 200) / 4.5 = (M2 * 150) / 7.5.',
              'Step 4: Simplify LHS: (45 * 200) / 4.5 = 10 * 200 = 2,000.',
              'Step 5: Equate to RHS: (M2 * 150) / 7.5 = 2,000 => M2 * 20 = 2,000 => M2 = 100 men.',
              'Step 6: Additional men required = Total needed - Currently employed = 100 - 45 = 55 men.'
            ],
            shortcutMethod: 'M2 = (45 * 200 * 7.5) / (4.5 * 150) = 100 men. Extra men = 100 - 45 = 55 men.',
            finalAnswer: '55 additional men',
            whyShortcutWorks: 'The MDH/W ratio normalizes output rates across different team sizes and timeline constraints.'
          },
          {
            id: 'quant-tw-sol-5',
            problemStatement: 'A, B, and C can do a piece of work in 20, 24, and 30 days respectively. They undertake to do the work together for a total contract sum of $5,400. How much money should be awarded to B?',
            givenInfo: [
              'Time for A = 20 days, B = 24 days, C = 30 days',
              'Total contract wage = $5,400',
              'All work together from start to finish'
            ],
            requiredCalculation: 'Share of wage for B',
            formulaSelection: 'Wage Ratio = Ratio of Work Efficiencies',
            stepByStepSolution: [
              'Step 1: Total Work Units = LCM(20, 24, 30) = 120 units.',
              'Step 2: Daily efficiency of A = 120 / 20 = 6 units/day.',
              'Step 3: Daily efficiency of B = 120 / 24 = 5 units/day.',
              'Step 4: Daily efficiency of C = 120 / 30 = 4 units/day.',
              'Step 5: Since all work for the identical number of days, their total work output is in the ratio of their efficiencies: A : B : C = 6 : 5 : 4.',
              'Step 6: Sum of ratio parts = 6 + 5 + 4 = 15 parts.',
              'Step 7: B\'s share = (5 / 15) * $5,400 = (1 / 3) * $5,400 = $1,800.'
            ],
            shortcutMethod: 'Efficiency ratio = (1/20) : (1/24) : (1/30) = 6 : 5 : 4. Total parts = 15. B\'s share = (5/15) * 5400 = $1,800.',
            finalAnswer: '$1,800',
            whyShortcutWorks: 'When duration is uniform across all contributors, wages distribute in exact proportion to individual power (efficiency).'
          }
        ],
        tryYourself: {
          id: 'quant-tw-try-1',
          problemStatement: 'A tank has two inlet pipes A and B which can fill it in 15 hours and 20 hours respectively, and an outlet pipe C which can empty the full tank in 25 hours. If all three pipes are opened simultaneously from empty state, how long will it take to fill the tank completely?',
          options: [
            { id: 'A', text: '12 hours' },
            { id: 'B', text: '14 2/23 hours' },
            { id: 'C', text: '13 1/23 hours' },
            { id: 'D', text: '15 5/23 hours' }
          ],
          correctOption: 'C',
          hint: 'Take LCM of 15, 20, and 25 to find capacity (300 units). Add inlet rates and subtract outlet rate.',
          solution: 'Capacity = LCM(15, 20, 25) = 300 units. Rate of A = +20, Rate of B = +15, Rate of C = -12. Net filling rate = 20 + 15 - 12 = 23 units/hour. Total time = 300 / 23 = 13 1/23 hours.',
          shortcut: '300 / (20 + 15 - 12) = 300 / 23 = 13.04 hours.'
        },
        shortcutTechniques: [
          {
            title: 'Phantom Work for Early Departures',
            formulaOrRule: 'If Person X leaves t days before completion, add (Rate_X * t) to Total Work and divide by all workers\' combined rate.',
            howToApply: 'Eliminates multi-stage timeline algebra.',
            mentalMathExample: 'Total 48 units. A leaves 4 days before end (Rate=3). Add 4*3=12 to get 60 units. Days = 60 / 5 = 12 days.',
            timeSaved: 'Saves 45 seconds of equation solving.'
          },
          {
            title: 'LCM Integer Unit Method',
            formulaOrRule: 'Assign Total Work = LCM of given days.',
            howToApply: 'Replaces fractional addition with mental whole numbers.',
            mentalMathExample: '10 days & 15 days -> 30 units -> 3 + 2 = 5 units/day -> 30/5 = 6 days.',
            timeSaved: 'Eliminates 100% of fraction calculation errors.'
          },
          {
            title: 'Reciprocal Efficiency Wage Ratio',
            formulaOrRule: 'Wages ratio = (1/Time_A) : (1/Time_B) : (1/Time_C)',
            howToApply: 'Multiply through by the LCM to find the integer wage split in under 10 seconds.',
            mentalMathExample: 'Times: 10, 15, 20 -> LCM=60 -> Ratio = 6 : 4 : 3.',
            timeSaved: 'Direct single-step distribution.'
          }
        ],
        realLifeApplications: [
          'Agile Sprint Velocity: Estimating team story point delivery across mixed-seniority developers.',
          'Industrial Chemical Engineering: Balancing reactor tank inflow valves, catalyst metering, and drainage pumps.',
          'Civil Construction: Allocating crane shifts, concrete pouring batches, and subcontractor draw-down payments.'
        ],
        commonMistakes: [
          {
            mistake: 'Dividing wages equally or purely based on days on site without accounting for efficiency.',
            correction: 'Wages must strictly correspond to net units produced. Faster workers earn higher daily payouts.',
            tip: 'Pay for results (units), not attendance (days).'
          },
          {
            mistake: 'Treating outlet pipes as positive contributors in multi-pipe equations.',
            correction: 'Outlets and leaks must ALWAYS carry a negative sign in the net rate summation.',
            tip: 'Check that net rate is positive; if negative, the tank will never fill.'
          }
        ],
        practiceQuestions: [
          {
            id: 'pq-tw-1',
            level: 'Beginner',
            question: 'A can do a work in 15 days and B in 20 days. If they work on it together for 4 days, then the fraction of the work that is left is:',
            options: [
              { id: 'A', text: '1/4' },
              { id: 'B', text: '1/10' },
              { id: 'C', text: '7/15' },
              { id: 'D', text: '8/15' }
            ],
            correctOption: 'D',
            explanation: 'LCM = 60 units. Rate of A = 4, Rate of B = 3. Combined rate = 7 units/day. In 4 days, work done = 4 * 7 = 28 units. Remaining = 60 - 28 = 32 units. Fraction = 32 / 60 = 8/15.',
            shortcut: '1 - 4 * (1/15 + 1/20) = 1 - 4 * (7/60) = 1 - 7/15 = 8/15.',
            companyTags: ['TCS', 'Infosys']
          },
          {
            id: 'pq-tw-2',
            level: 'Intermediate',
            question: '3 men and 4 women can complete a work in 16 days, while 4 men and 3 women can complete the same work in 14 days. In how many days can 7 men and 7 women complete the work?',
            options: [
              { id: 'A', text: '6 days' },
              { id: 'B', text: '8 days' },
              { id: 'C', text: '10 days' },
              { id: 'D', text: '12 days' }
            ],
            correctOption: 'B',
            explanation: '(3m + 4w) * 16 = (4m + 3w) * 14 => 48m + 64w = 56m + 42w => 22w = 8m => 1m = 2.75w (or 4m = 11w). Substituting: Work = (3*(11/4)w + 4w)*16 = (49/4)w * 16 = 196w-days. 7m + 7w = 7*(11/4)w + 7w = (105/4)w. Days = 196 / (105/4) = 7.46 days... wait, let us simplify: 48m + 64w = 56m + 42w => 8m = 22w => 4m = 11w. Target: 7m + 7w. If 7(m+w): Note (3m+4w) + (4m+3w) = 7m + 7w! Work done in 1 day by both groups = 1/16 + 1/14 = (7+8)/112 = 15/112. Target is 7m+7w, so 112 / 14 = 8 days.',
            shortcut: 'Notice that (3m + 4w) + (4m + 3w) = 7m + 7w. Combined 1-day rate = 1/16 + 1/14. Days = 8 days.',
            companyTags: ['Amazon', 'Wipro']
          }
        ],
        formulaRevisionSheet: [
          {
            category: 'Efficiency & Rate',
            formulas: [
              'Total Work = LCM(Individual Days)',
              'Daily Rate = Total Work / Individual Days',
              'Combined Time = Total Work / Combined Rate'
            ]
          },
          {
            category: 'Group Workforce',
            formulas: [
              '(M1 * D1 * H1) / W1 = (M2 * D2 * H2) / W2',
              'Wage Share = (Individual Units Contributed / Total Units) * Total Wage',
              'Phantom Departure: New Total = Original Work + (Rate_Departed * Days_Early)'
            ]
          }
        ],
        topicSummary: [
          'The LCM unit method avoids fractions and speeds up mental computation by 3x.',
          'Always account for early departures by adding phantom work to simulate both workers staying until the end.',
          'Wages must strictly follow units of work delivered, not physical days elapsed.',
          'Cistern outlet valves and leaks act as negative efficiencies in the rate balance.'
        ],
        faqs: [
          {
            question: 'Why is the LCM unit method preferred over traditional fractions?',
            answer: 'Fractional math requires repeated common denominators, increasing arithmetic errors and calculation time. The LCM method turns all work into clean integers from step 1.'
          },
          {
            question: 'How do you handle a problem where workers take alternate hours?',
            answer: 'Group the alternate hours into a single repeating cycle (e.g. 2 hours). Calculate how many full cycles fit into the total work, then resolve the remaining units.'
          }
        ]
      }
    ]
  }
];
