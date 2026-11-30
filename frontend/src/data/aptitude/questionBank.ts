export interface BankQuestion {
  id: string;
  categoryId: 'quantitative' | 'logical' | 'verbal' | 'data-interpretation' | 'puzzles';
  chapterId: string;
  topicId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  questionType: 'MCQ' | 'NUMERICAL' | 'ASSERTION_REASON' | 'DATA_INTERPRETATION' | 'PUZZLE';
  statement: string;
  options: { id: string; text: string }[];
  correctAnswer: string; // 'A', 'B', 'C', 'D' or direct numerical string
  explanation: string;
  shortcut: string;
  marks: number;
  negativeMarks: number;
  estimatedSeconds: number;
  verifiedSource: string;
  companyTags: string[];
}

export const APTITUDE_QUESTION_BANK: BankQuestion[] = [
  // =========================================================================
  // 1. QUANTITATIVE APTITUDE (Percentages, Profit/Loss, Time & Work, etc.)
  // =========================================================================
  {
    id: 'qb-quant-001',
    categoryId: 'quantitative',
    chapterId: 'percentages',
    topicId: 'percentages-core',
    difficulty: 'Beginner',
    questionType: 'MCQ',
    statement: 'A fruit seller had some apples. He sells 40% apples and still has 420 apples. How many apples did he have originally?',
    options: [
      { id: 'A', text: '588 apples' },
      { id: 'B', text: '600 apples' },
      { id: 'C', text: '672 apples' },
      { id: 'D', text: '700 apples' }
    ],
    correctAnswer: 'D',
    explanation: 'If 40% are sold, the remaining 420 apples represent (100 - 40)% = 60%. Original count = 420 / 0.60 = 700 apples.',
    shortcut: '60% = 420 -> 10% = 70 -> 100% = 700 apples.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 30,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 11)',
    companyTags: ['TCS', 'Infosys']
  },
  {
    id: 'qb-quant-002',
    categoryId: 'quantitative',
    chapterId: 'percentages',
    topicId: 'percentages-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'The price of sugar rises by 25%. By what percentage should a household reduce its consumption so that the total expenditure on sugar remains unchanged?',
    options: [
      { id: 'A', text: '15%' },
      { id: 'B', text: '20%' },
      { id: 'C', text: '25%' },
      { id: 'D', text: '30%' }
    ],
    correctAnswer: 'B',
    explanation: 'Using the product constancy rule: an increase of +1/4 in price requires a reduction of 1/(4+1) = 1/5 = 20% in consumption to keep expenditure constant.',
    shortcut: '+1/4 corresponds to -1/5 = 20%.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 11)',
    companyTags: ['Wipro', 'Cognizant']
  },
  {
    id: 'qb-quant-003',
    categoryId: 'quantitative',
    chapterId: 'percentages',
    topicId: 'percentages-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'A student multiplied a number by 3/5 instead of 5/3. What is the percentage error in the calculation?',
    options: [
      { id: 'A', text: '34%' },
      { id: 'B', text: '44%' },
      { id: 'C', text: '54%' },
      { id: 'D', text: '64%' }
    ],
    correctAnswer: 'D',
    explanation: 'Assume the number is 15. Expected = 15 * (5/3) = 25. Actual = 15 * (3/5) = 9. Error = 25 - 9 = 16. % Error = (16 / 25) * 100 = 64%.',
    shortcut: '[(5/3 - 3/5) / (5/3)] * 100 = (16/25) * 100 = 64%.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 35,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 11)',
    companyTags: ['Accenture', 'Capgemini']
  },
  {
    id: 'qb-quant-004',
    categoryId: 'quantitative',
    chapterId: 'profit-loss',
    topicId: 'profit-loss-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'A shopkeeper sells an article at a discount of 10% on the marked price and still makes a profit of 20%. If the cost price is $500, what is its marked price?',
    options: [
      { id: 'A', text: '$600.00' },
      { id: 'B', text: '$666.67' },
      { id: 'C', text: '$700.00' },
      { id: 'D', text: '$750.00' }
    ],
    correctAnswer: 'B',
    explanation: 'SP = 500 * 1.20 = $600. Since SP is 90% of MP: MP = 600 / 0.90 = $666.67.',
    shortcut: 'MP / CP = (100 + P) / (100 - D) = 120 / 90 = 4 / 3. MP = 500 * (4/3) = $666.67.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 30,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 12)',
    companyTags: ['TCS Digital', 'Infosys']
  },
  {
    id: 'qb-quant-005',
    categoryId: 'quantitative',
    chapterId: 'profit-loss',
    topicId: 'profit-loss-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'Two items are sold for $1,200 each. One is sold at a gain of 20% and the other at a loss of 20%. What is the overall percentage gain or loss on the entire transaction?',
    options: [
      { id: 'A', text: 'No profit, no loss' },
      { id: 'B', text: '2% loss' },
      { id: 'C', text: '4% loss' },
      { id: 'D', text: '4% gain' }
    ],
    correctAnswer: 'C',
    explanation: 'When SP1 = SP2 with gain x% and loss x%, there is always an overall loss given by (x/10)^2 %. Loss = (20/10)^2 = 4% loss.',
    shortcut: 'Loss % = (20/10)^2 = 4% loss.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 10,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 12)',
    companyTags: ['Amazon', 'Cognizant']
  },
  {
    id: 'qb-quant-006',
    categoryId: 'quantitative',
    chapterId: 'profit-loss',
    topicId: 'profit-loss-core',
    difficulty: 'Advanced',
    questionType: 'MCQ',
    statement: 'A dishonest dealer sells goods at cost price but uses a weight of 900 grams for a 1 kg weight. What is his percentage gain?',
    options: [
      { id: 'A', text: '10.00%' },
      { id: 'B', text: '11.11%' },
      { id: 'C', text: '12.50%' },
      { id: 'D', text: '15.00%' }
    ],
    correctAnswer: 'B',
    explanation: 'Gain % = [Error / (True - Error)] * 100 = (100 / 900) * 100 = 11.11%.',
    shortcut: 'Gain = (100/900)*100 = 1/9 = 11.11%.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 15,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 12)',
    companyTags: ['TCS', 'Wipro']
  },
  {
    id: 'qb-quant-007',
    categoryId: 'quantitative',
    chapterId: 'time-and-work',
    topicId: 'time-work-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'A can complete a project in 12 days and B in 18 days. If they work together for 4 days, what fraction of the work remains unfinished?',
    options: [
      { id: 'A', text: '1/3' },
      { id: 'B', text: '4/9' },
      { id: 'C', text: '5/9' },
      { id: 'D', text: '7/18' }
    ],
    correctAnswer: 'B',
    explanation: 'Total units = LCM(12, 18) = 36 units. Rate of A = 3, Rate of B = 2. Together = 5 units/day. In 4 days = 20 units. Remaining = 36 - 20 = 16 units. Fraction = 16 / 36 = 4/9.',
    shortcut: '1 - 4 * (5/36) = 1 - 20/36 = 16/36 = 4/9.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 30,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 17)',
    companyTags: ['Infosys', 'Capgemini']
  },
  {
    id: 'qb-quant-008',
    categoryId: 'quantitative',
    chapterId: 'time-and-work',
    topicId: 'time-work-core',
    difficulty: 'Advanced',
    questionType: 'MCQ',
    statement: 'A pipe can fill a cistern in 12 hours. Due to a leak in the bottom, it fills it in 15 hours. If the cistern is full, how much time will the leak take to empty it completely?',
    options: [
      { id: 'A', text: '45 hours' },
      { id: 'B', text: '50 hours' },
      { id: 'C', text: '60 hours' },
      { id: 'D', text: '75 hours' }
    ],
    correctAnswer: 'C',
    explanation: 'Work of leak in 1 hour = 1/12 - 1/15 = (5 - 4) / 60 = 1/60. The leak will empty the cistern in 60 hours.',
    shortcut: '(A * B) / (B - A) = (12 * 15) / (15 - 12) = 180 / 3 = 60 hours.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 16)',
    companyTags: ['TCS', 'Cognizant']
  },
  {
    id: 'qb-quant-009',
    categoryId: 'quantitative',
    chapterId: 'speed-distance',
    topicId: 'speed-distance-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'A train 240 m long passes a telegraph post in 16 seconds. How long will it take to pass a platform 420 m long?',
    options: [
      { id: 'A', text: '28 seconds' },
      { id: 'B', text: '36 seconds' },
      { id: 'C', text: '44 seconds' },
      { id: 'D', text: '52 seconds' }
    ],
    correctAnswer: 'C',
    explanation: 'Speed = 240 / 16 = 15 m/s. Distance to cross platform = 240 + 420 = 660 m. Time = 660 / 15 = 44 seconds.',
    shortcut: 'Total distance / speed = (240 + 420) / (240 / 16) = 660 / 15 = 44 sec.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 30,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 20)',
    companyTags: ['Amazon', 'Wipro']
  },
  {
    id: 'qb-quant-010',
    categoryId: 'quantitative',
    chapterId: 'interest',
    topicId: 'interest-core',
    difficulty: 'Advanced',
    questionType: 'MCQ',
    statement: 'The difference between simple interest and compound interest compounded annually on a sum for 2 years at 10% per annum is $65. What is the sum?',
    options: [
      { id: 'A', text: '$5,500' },
      { id: 'B', text: '$6,000' },
      { id: 'C', text: '$6,500' },
      { id: 'D', text: '$7,200' }
    ],
    correctAnswer: 'C',
    explanation: 'Difference for 2 years = P * (R/100)^2. 65 = P * (10/100)^2 = P * (1/100) => P = $6,500.',
    shortcut: '1% of P = 65 => P = $6,500.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 15,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 23)',
    companyTags: ['TCS Digital', 'Infosys']
  },

  // =========================================================================
  // 2. LOGICAL REASONING (Series, Coding-Decoding, Blood Relations, etc.)
  // =========================================================================
  {
    id: 'qb-log-001',
    categoryId: 'logical',
    chapterId: 'coding-decoding',
    topicId: 'coding-decoding-core',
    difficulty: 'Beginner',
    questionType: 'MCQ',
    statement: 'If in a certain language, "CLOUD" is coded as "DMPVE", how is "SIGHT" written in that code?',
    options: [
      { id: 'A', text: 'TJHIU' },
      { id: 'B', text: 'THJHI' },
      { id: 'C', text: 'TJJIU' },
      { id: 'D', text: 'UJIHV' }
    ],
    correctAnswer: 'A',
    explanation: 'Every letter is shifted forward by +1: C->D, L->M, O->P, U->V, D->E. S(+1)=T, I(+1)=J, G(+1)=H, H(+1)=I, T(+1)=U => TJHIU.',
    shortcut: 'Direct +1 shift on SIGHT gives TJHIU.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Logical Reasoning (Ch. 4)',
    companyTags: ['TCS', 'Infosys']
  },
  {
    id: 'qb-log-002',
    categoryId: 'logical',
    chapterId: 'coding-decoding',
    topicId: 'coding-decoding-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'If "MONKEY" is written as "XDJMNL", how will "TIGER" be written in that code?',
    options: [
      { id: 'A', text: 'SHFDQ' },
      { id: 'B', text: 'HFDSQ' },
      { id: 'C', text: 'RSAFD' },
      { id: 'D', text: 'QDFHS' }
    ],
    correctAnswer: 'D',
    explanation: 'Reverse order with -1 shift: Y-1=X, E-1=D, K-1=J, N-1=M, O-1=N, M-1=L. For TIGER from the end: R-1=Q, E-1=D, G-1=F, I-1=H, T-1=S => QDFHS.',
    shortcut: 'Last letter R - 1 = Q -> only option D starts with Q.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 25,
    verifiedSource: 'R.S. Aggarwal - Logical Reasoning (Ch. 4)',
    companyTags: ['Amazon', 'Wipro']
  },
  {
    id: 'qb-log-003',
    categoryId: 'logical',
    chapterId: 'blood-relations',
    topicId: 'blood-relations-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'Pointing to a photograph, a woman says: "He is the only son of the father-in-law of my husband\'s sister." How is the person in the photograph related to the woman\'s husband?',
    options: [
      { id: 'A', text: 'Brother' },
      { id: 'B', text: 'Brother-in-law' },
      { id: 'C', text: 'Son' },
      { id: 'D', text: 'Cousin' }
    ],
    correctAnswer: 'B',
    explanation: 'Husband\'s sister = Sister-in-law. Sister-in-law\'s father-in-law = Father of her husband. Only son of that father-in-law = Sister-in-law\'s husband. Sister-in-law\'s husband is the husband\'s brother-in-law.',
    shortcut: 'Husband\'s sister\'s husband = Brother-in-law.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 35,
    verifiedSource: 'R.S. Aggarwal - Logical Reasoning (Ch. 5)',
    companyTags: ['Cognizant', 'Capgemini']
  },
  {
    id: 'qb-log-004',
    categoryId: 'logical',
    chapterId: 'series',
    topicId: 'series-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'Find the next term in the sequence: 3, 7, 15, 31, 63, ?',
    options: [
      { id: 'A', text: '95' },
      { id: 'B', text: '111' },
      { id: 'C', text: '127' },
      { id: 'D', text: '128' }
    ],
    correctAnswer: 'C',
    explanation: 'The pattern is (term * 2) + 1: (3*2)+1=7; (7*2)+1=15; (15*2)+1=31; (31*2)+1=63; (63*2)+1=127. Alternatively, +4, +8, +16, +32, +64.',
    shortcut: '2^(n+1) - 1: for n=6, 2^7 - 1 = 127.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Logical Reasoning (Ch. 3)',
    companyTags: ['TCS', 'Infosys']
  },
  {
    id: 'qb-log-005',
    categoryId: 'logical',
    chapterId: 'direction-sense',
    topicId: 'direction-core',
    difficulty: 'Beginner',
    questionType: 'MCQ',
    statement: 'A person walks 10 meters North, turns right and walks 6 meters, then turns right again and walks 10 meters. How far and in what direction is the person from the starting point?',
    options: [
      { id: 'A', text: '6 meters East' },
      { id: 'B', text: '6 meters West' },
      { id: 'C', text: '10 meters East' },
      { id: 'D', text: '16 meters North-East' }
    ],
    correctAnswer: 'A',
    explanation: 'Start (0,0) -> North 10m to (0,10) -> Right (East) 6m to (6,10) -> Right (South) 10m to (6,0). Position (6,0) is 6 meters East of origin.',
    shortcut: 'North 10m cancels with South 10m. Net = 6m East.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Logical Reasoning (Ch. 8)',
    companyTags: ['Accenture', 'TCS']
  },

  // =========================================================================
  // 3. VERBAL ABILITY (Subject-Verb Agreement, Vocab, Error Spotting)
  // =========================================================================
  {
    id: 'qb-verb-001',
    categoryId: 'verbal',
    chapterId: 'spotting-errors',
    topicId: 'sva-core',
    difficulty: 'Beginner',
    questionType: 'MCQ',
    statement: 'Identify the part of the sentence containing an error:\n"The captain, along with his sailors, (A) / were drowned (B) / when the giant wave struck (C) / the fragile vessel. (D)"',
    options: [
      { id: 'A', text: 'Part (A)' },
      { id: 'B', text: 'Part (B)' },
      { id: 'C', text: 'Part (C)' },
      { id: 'D', text: 'Part (D)' }
    ],
    correctAnswer: 'B',
    explanation: 'When subjects are joined by "along with", the verb agrees with the first subject ("The captain", singular). Replace "were drowned" with "was drowned".',
    shortcut: 'Mentally delete [along with his sailors] -> The captain was drowned.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 25,
    verifiedSource: 'S.P. Bakshi - Objective General English (Spotting Errors)',
    companyTags: ['TCS Verbal', 'Infosys']
  },
  {
    id: 'qb-verb-002',
    categoryId: 'verbal',
    chapterId: 'spotting-errors',
    topicId: 'sva-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'Select the correct sentence:',
    options: [
      { id: 'A', text: 'Neither the teacher nor the students was present.' },
      { id: 'B', text: 'Neither the teacher nor the students were present.' },
      { id: 'C', text: 'Neither the teacher or the students were present.' },
      { id: 'D', text: 'Neither the teacher nor the students is present.' }
    ],
    correctAnswer: 'B',
    explanation: 'With "Neither...nor", the verb agrees with the proximate subject ("the students", plural). Plural verb "were" is correct.',
    shortcut: 'Look at the noun closest to the verb: "students" is plural -> "were".',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'S.P. Bakshi - Objective General English (Conjunctions)',
    companyTags: ['Wipro', 'Cognizant']
  },
  {
    id: 'qb-verb-003',
    categoryId: 'verbal',
    chapterId: 'vocabulary',
    topicId: 'vocab-core',
    difficulty: 'Intermediate',
    questionType: 'MCQ',
    statement: 'Choose the word that is most nearly OPPOSITE in meaning to the capitalized word: "EPHEMERAL"',
    options: [
      { id: 'A', text: 'Transient' },
      { id: 'B', text: 'Eternal' },
      { id: 'C', text: 'Fleeting' },
      { id: 'D', text: 'Ethereal' }
    ],
    correctAnswer: 'B',
    explanation: 'Ephemeral means lasting for a very short time (transient, fleeting). The exact antonym is Eternal (permanent, perpetual).',
    shortcut: 'Ephemeral = short-lived; Antonym = Eternal (forever).',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 15,
    verifiedSource: 'S.P. Bakshi - Objective General English (Antonyms)',
    companyTags: ['CAT', 'GRE', 'Amazon']
  },
  {
    id: 'qb-verb-004',
    categoryId: 'verbal',
    chapterId: 'idioms',
    topicId: 'idioms-core',
    difficulty: 'Beginner',
    questionType: 'MCQ',
    statement: 'What is the meaning of the idiom "To burn the candle at both ends"?',
    options: [
      { id: 'A', text: 'To be extremely frugal with finances' },
      { id: 'B', text: 'To work exhaustingly hard from early morning until late night' },
      { id: 'C', text: 'To indulge in dangerous laboratory experiments' },
      { id: 'D', text: 'To illuminate a room from multiple corners' }
    ],
    correctAnswer: 'B',
    explanation: '"To burn the candle at both ends" means to exhaust one\'s physical resources by working excessively without adequate rest.',
    shortcut: 'Burning both ends = double exhaustion = overworking.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'S.P. Bakshi - Objective General English (Idioms)',
    companyTags: ['TCS', 'Infosys']
  },

  // =========================================================================
  // 4. DATA INTERPRETATION (Pie Charts, Bar Graphs, Tables)
  // =========================================================================
  {
    id: 'qb-di-001',
    categoryId: 'data-interpretation',
    chapterId: 'pie-charts',
    topicId: 'pie-charts-core',
    difficulty: 'Beginner',
    questionType: 'DATA_INTERPRETATION',
    statement: 'In a company expense pie chart, the sector for Marketing has a central angle of 72 degrees. What percentage of total expenditure is spent on Marketing?',
    options: [
      { id: 'A', text: '15%' },
      { id: 'B', text: '20%' },
      { id: 'C', text: '25%' },
      { id: 'D', text: '30%' }
    ],
    correctAnswer: 'B',
    explanation: 'Percentage = (Angle in degrees / 360) * 100 = (72 / 360) * 100 = (1 / 5) * 100 = 20%.',
    shortcut: '72 / 3.6 = 20%.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 15,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 38 Pie Charts)',
    companyTags: ['TCS', 'Banking']
  },
  {
    id: 'qb-di-002',
    categoryId: 'data-interpretation',
    chapterId: 'pie-charts',
    topicId: 'pie-charts-core',
    difficulty: 'Intermediate',
    questionType: 'DATA_INTERPRETATION',
    statement: 'If a family with a monthly income of $90,000 allocates 108 degrees of their pie chart to Education, how much money is spent on Education each month?',
    options: [
      { id: 'A', text: '$24,000' },
      { id: 'B', text: '$27,000' },
      { id: 'C', text: '$30,000' },
      { id: 'D', text: '$32,500' }
    ],
    correctAnswer: 'B',
    explanation: '108 degrees / 360 degrees = 3/10 = 30%. Expenditure = 30% of $90,000 = $27,000.',
    shortcut: '108 deg = 30%. 0.30 * 90,000 = $27,000.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 20,
    verifiedSource: 'R.S. Aggarwal - Quantitative Aptitude (Ch. 38)',
    companyTags: ['Infosys', 'SBI PO']
  },

  // =========================================================================
  // 5. PUZZLES & BRAIN TEASERS
  // =========================================================================
  {
    id: 'qb-puz-001',
    categoryId: 'puzzles',
    chapterId: 'logic-grid-puzzles',
    topicId: 'logic-puzzles-core',
    difficulty: 'Intermediate',
    questionType: 'PUZZLE',
    statement: 'You have 9 visually identical coins, 8 of which have identical weight, and 1 counterfeit coin which is slightly heavier. What is the minimum number of weighings on a two-pan balance scale required to identify the heavy coin with 100% certainty?',
    options: [
      { id: 'A', text: '1 weighing' },
      { id: 'B', text: '2 weighings' },
      { id: 'C', text: '3 weighings' },
      { id: 'D', text: '4 weighings' }
    ],
    correctAnswer: 'B',
    explanation: 'Divide into 3 groups of 3 (A, B, C). Weigh A vs B: if balanced, heavy is in C; if one tilts down, heavy is in that group. From the suspect group of 3, weigh 1 vs 1: 1 coin remaining on table. Total = 2 weighings.',
    shortcut: '3^W >= 9 => 3^2 = 9 => 2 weighings.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 30,
    verifiedSource: 'Standard FAANG Interview Puzzles',
    companyTags: ['Google', 'Microsoft', 'Amazon']
  },
  {
    id: 'qb-puz-002',
    categoryId: 'puzzles',
    chapterId: 'logic-grid-puzzles',
    topicId: 'logic-puzzles-core',
    difficulty: 'Intermediate',
    questionType: 'PUZZLE',
    statement: 'You have a 3-liter jug and a 5-liter jug, and an unlimited water supply. Which of the following sequence of steps accurately measures exactly 4 liters in the 5-liter jug?',
    options: [
      { id: 'A', text: 'Fill 5L, pour into 3L (leaves 2L in 5L), empty 3L, pour 2L to 3L, fill 5L, pour 1L to top off 3L (leaves 4L in 5L)' },
      { id: 'B', text: 'Fill 3L, pour to 5L, fill 3L again, pour to 5L; exactly 4L left in 3L' },
      { id: 'C', text: 'Fill both halfway' },
      { id: 'D', text: 'Cannot be determined' }
    ],
    correctAnswer: 'A',
    explanation: 'Fill 5L -> pour to 3L (2L remains in 5L) -> empty 3L -> transfer 2L to 3L -> fill 5L -> pour 1L to fill 3L -> exactly 4L remains in 5L jug.',
    shortcut: '5 - 3 = 2L; 2L leaves 1L empty in 3L jug; 5 - 1 = 4L.',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 40,
    verifiedSource: 'Die Hard 3 Water Jug Problem',
    companyTags: ['Goldman Sachs', 'Morgan Stanley']
  }
];
