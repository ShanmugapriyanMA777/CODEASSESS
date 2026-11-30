import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleAptitudeQuestions = [
  // =========================================================================
  // 1. QUANTITATIVE APTITUDE
  // =========================================================================
  {
    category: 'QUANTITATIVE',
    subCategory: 'Percentages',
    difficulty: 'Easy',
    question: 'A fruit seller had some apples. He sells 40% apples and still has 420 apples. How many apples did he have originally?',
    options: [
      { id: 'A', text: '588 apples' },
      { id: 'B', text: '600 apples' },
      { id: 'C', text: '672 apples' },
      { id: 'D', text: '700 apples' },
    ],
    correctOption: 'D',
    explanation: 'If the fruit seller sells 40% of his apples, the remaining apples correspond to (100 - 40)% = 60%. Since 60% of original count = 420, Original count = 420 / 0.60 = 700 apples.',
    shortcutMethod: 'Remaining 60% = 420 -> Divide by 6: 10% = 70 -> Multiply by 10: 100% = 700.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Profit and Loss',
    difficulty: 'Medium',
    question: 'A shopkeeper sells an article at a discount of 10% on the marked price and still makes a profit of 20%. If the cost price of the article is $500, what is its marked price?',
    options: [
      { id: 'A', text: '$600' },
      { id: 'B', text: '$666.67' },
      { id: 'C', text: '$700' },
      { id: 'D', text: '$750' },
    ],
    correctOption: 'B',
    explanation: 'Selling Price (SP) = CP * (1 + Profit%) = 500 * 1.20 = $600. Since SP is 10% discount on Marked Price (MP): SP = MP * 0.90 => 600 = MP * 0.90 => MP = 600 / 0.90 = $666.67.',
    shortcutMethod: 'MP / CP = (100 + Profit%) / (100 - Discount%) = 120 / 90 = 4 / 3. MP = 500 * (4/3) = $666.67.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Time and Work',
    difficulty: 'Medium',
    question: 'A can complete a project in 12 days and B can complete it in 18 days. If they work together for 4 days, what fraction of the work remains unfinished?',
    options: [
      { id: 'A', text: '1/3' },
      { id: 'B', text: '4/9' },
      { id: 'C', text: '5/9' },
      { id: 'D', text: '7/18' },
    ],
    correctOption: 'B',
    explanation: "A's 1 day work = 1/12. B's 1 day work = 1/18. Combined 1 day work = 1/12 + 1/18 = (3 + 2)/36 = 5/36. In 4 days, completed work = 4 * (5/36) = 20/36 = 5/9. Remaining work = 1 - 5/9 = 4/9.",
    shortcutMethod: 'Total units = LCM(12, 18) = 36 units. Rate of A = 3 units/day, Rate of B = 2 units/day. Combined = 5 units/day. In 4 days = 20 units. Remaining = 16 units. Fraction = 16/36 = 4/9.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Speed, Time and Distance',
    difficulty: 'Medium',
    question: 'A train 240 m long passes a telegraph post in 16 seconds. How long will it take to pass a platform 420 m long?',
    options: [
      { id: 'A', text: '28 seconds' },
      { id: 'B', text: '36 seconds' },
      { id: 'C', text: '44 seconds' },
      { id: 'D', text: '52 seconds' },
    ],
    correctOption: 'C',
    explanation: 'Speed of the train = Length of train / Time = 240 / 16 = 15 m/s. To cross the platform, total distance = Length of train + Length of platform = 240 + 420 = 660 m. Time = 660 / 15 = 44 seconds.',
    shortcutMethod: 'Time to cross platform = (Total distance) / Speed = (240 + 420) / (240 / 16) = 660 / 15 = 44 sec.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Simple and Compound Interest',
    difficulty: 'Hard',
    question: 'The difference between simple interest and compound interest compounded annually on a certain sum of money for 2 years at 10% per annum is $65. What is the sum?',
    options: [
      { id: 'A', text: '$5,500' },
      { id: 'B', text: '$6,000' },
      { id: 'C', text: '$6,500' },
      { id: 'D', text: '$7,200' },
    ],
    correctOption: 'C',
    explanation: 'For 2 years, the difference between CI and SI is given by Difference = P * (R / 100)^2. Here, 65 = P * (10 / 100)^2 = P * (1/100) => P = 65 * 100 = $6,500.',
    shortcutMethod: 'Difference for 2 years = P * (r%)^2. Here (10%)^2 = 1% of Principal. 1% = $65 => 100% = $6,500.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Number System',
    difficulty: 'Easy',
    question: 'What is the unit digit in the product (784 * 618 * 917 * 463)?',
    options: [
      { id: 'A', text: '2' },
      { id: 'B', text: '4' },
      { id: 'C', text: '6' },
      { id: 'D', text: '8' },
    ],
    correctOption: 'A',
    explanation: 'Multiply only the unit digits: 4 * 8 = 32 (unit digit 2). Next, 2 * 7 = 14 (unit digit 4). Finally, 4 * 3 = 12 (unit digit 2). Hence the unit digit is 2.',
    shortcutMethod: 'Unit digits: (4 * 8 * 7 * 3) -> 32 * 21 -> 2 * 1 = 2.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Probability',
    difficulty: 'Medium',
    question: 'Two dice are tossed simultaneously. What is the probability of getting a total score of 7 or 11?',
    options: [
      { id: 'A', text: '7/36' },
      { id: 'B', text: '2/9' },
      { id: 'C', text: '5/18' },
      { id: 'D', text: '1/4' },
    ],
    correctOption: 'B',
    explanation: 'Total outcomes = 6 * 6 = 36. Outcomes with sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) -> 6 outcomes. Outcomes with sum 11: (5,6), (6,5) -> 2 outcomes. Total favorable = 6 + 2 = 8. Probability = 8/36 = 2/9.',
    shortcutMethod: 'Pairs summing to 7 = 6 pairs. Pairs summing to 11 = 2 pairs. Total = 8/36 = 2/9.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'QUANTITATIVE',
    subCategory: 'Ratio and Proportion',
    difficulty: 'Easy',
    question: 'If A : B = 3 : 4 and B : C = 8 : 9, then what is the ratio A : C?',
    options: [
      { id: 'A', text: '1 : 2' },
      { id: 'B', text: '2 : 3' },
      { id: 'C', text: '3 : 5' },
      { id: 'D', text: '4 : 5' },
    ],
    correctOption: 'B',
    explanation: '(A / C) = (A / B) * (B / C) = (3 / 4) * (8 / 9) = 24 / 36 = 2 / 3.',
    shortcutMethod: 'Multiply ratios directly: (3/4) * (8/9) = (3*8)/(4*9) = 24/36 = 2/3.',
    marks: 1.0,
    negativeMarks: 0.25,
  },

  // =========================================================================
  // 2. LOGICAL REASONING
  // =========================================================================
  {
    category: 'LOGICAL',
    subCategory: 'Coding-Decoding',
    difficulty: 'Easy',
    question: "If in a certain language, 'CLOUD' is coded as 'DMPVE', how is 'SIGHT' written in that code?",
    options: [
      { id: 'A', text: 'TJHIU' },
      { id: 'B', text: 'THJHI' },
      { id: 'C', text: 'TJJIU' },
      { id: 'D', text: 'UJIHV' },
    ],
    correctOption: 'A',
    explanation: 'Each letter is shifted by +1 position in the alphabet: C->D, L->M, O->P, U->V, D->E. Applying +1 to SIGHT: S+1=T, I+1=J, G+1=H, H+1=I, T+1=U -> TJHIU.',
    shortcutMethod: 'Direct +1 shift: S->T, I->J, G->H, H->I, T->U.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'LOGICAL',
    subCategory: 'Blood Relations',
    difficulty: 'Medium',
    question: "Pointing to a photograph, a woman says: 'He is the only son of the father-in-law of my husband's sister.' How is the person in the photograph related to the woman's husband?",
    options: [
      { id: 'A', text: 'Brother' },
      { id: 'B', text: 'Brother-in-law' },
      { id: 'C', text: 'Son' },
      { id: 'D', text: 'Cousin' },
    ],
    correctOption: 'B',
    explanation: "Break down the chain: Husband's sister = Sister-in-law. Sister-in-law's father-in-law = Father of sister-in-law's husband. Only son of that father-in-law = Sister-in-law's husband. Sister-in-law's husband is the husband's brother-in-law.",
    shortcutMethod: "Husband's sister's husband = Brother-in-law.",
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'LOGICAL',
    subCategory: 'Syllogisms',
    difficulty: 'Medium',
    question: 'Statements:\n1. All cars are vehicles.\n2. Some vehicles are electric.\nConclusions:\nI. Some electric items are cars.\nII. Some vehicles are cars.',
    options: [
      { id: 'A', text: 'Only conclusion I follows' },
      { id: 'B', text: 'Only conclusion II follows' },
      { id: 'C', text: 'Either I or II follows' },
      { id: 'D', text: 'Neither I nor II follows' },
    ],
    correctOption: 'B',
    explanation: 'From "All cars are vehicles", it directly implies "Some vehicles are cars" (Conclusion II). Since electric vehicles are only "some vehicles", they may or may not overlap with cars, so Conclusion I does not definitely follow.',
    shortcutMethod: 'Universal Affirmative (All A are B) always converts to Particular (Some B are A).',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'LOGICAL',
    subCategory: 'Direction Sense',
    difficulty: 'Easy',
    question: 'A person walks 10 meters North, turns right and walks 6 meters, then turns right again and walks 10 meters. How far and in what direction is the person from the starting point?',
    options: [
      { id: 'A', text: '6 meters East' },
      { id: 'B', text: '6 meters West' },
      { id: 'C', text: '10 meters East' },
      { id: 'D', text: '16 meters North-East' },
    ],
    correctOption: 'A',
    explanation: 'Starting at (0,0): Walking 10m North reaches (0, 10). Turning right (East) and walking 6m reaches (6, 10). Turning right (South) and walking 10m reaches (6, 0). The point (6,0) is 6 meters East of (0,0).',
    shortcutMethod: 'North 10m and South 10m cancel out. Net displacement is 6m East.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'LOGICAL',
    subCategory: 'Series Completion',
    difficulty: 'Medium',
    question: 'Find the next term in the series: 3, 7, 15, 31, 63, ?',
    options: [
      { id: 'A', text: '95' },
      { id: 'B', text: '111' },
      { id: 'C', text: '127' },
      { id: 'D', text: '128' },
    ],
    correctOption: 'C',
    explanation: 'The pattern is (term * 2) + 1: (3*2)+1=7; (7*2)+1=15; (15*2)+1=31; (31*2)+1=63; (63*2)+1=127. Alternatively, differences are powers of 2: +4, +8, +16, +32, +64 -> 63 + 64 = 127.',
    shortcutMethod: 'Formula: 2^(n+1) - 1. For n=6: 2^7 - 1 = 128 - 1 = 127.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'LOGICAL',
    subCategory: 'Seating Arrangement',
    difficulty: 'Hard',
    question: 'Six friends P, Q, R, S, T, and U are sitting in a circle facing the center. P is between Q and R. T is between S and U. R is to the immediate left of T. Who is sitting opposite to P?',
    options: [
      { id: 'A', text: 'Q' },
      { id: 'B', text: 'S' },
      { id: 'C', text: 'T' },
      { id: 'D', text: 'U' },
    ],
    correctOption: 'C',
    explanation: 'Arrange the 6 positions facing center: R is immediate left of T. T is between S and U. Since P is between Q and R, moving clockwise gives sequence: P, R, T, S (or U), ... In a circle of 6, position 1 is opposite to position 4. Working out the full circle gives T positioned directly across from P.',
    shortcutMethod: 'Draw a 6-node circle. Since R and T are adjacent and P is adjacent to R, opposite node to P is T.',
    marks: 1.0,
    negativeMarks: 0.25,
  },

  // =========================================================================
  // 3. VERBAL ABILITY
  // =========================================================================
  {
    category: 'VERBAL',
    subCategory: 'Spotting Errors',
    difficulty: 'Easy',
    question: "Identify the part of the sentence containing a grammatical error:\n(A) Neither the supervisor / (B) nor the technicians / (C) was present at / (D) the safety meeting.",
    options: [
      { id: 'A', text: 'Neither the supervisor' },
      { id: 'B', text: 'nor the technicians' },
      { id: 'C', text: 'was present at' },
      { id: 'D', text: 'the safety meeting' },
    ],
    correctOption: 'C',
    explanation: 'In "neither... nor" constructions, the verb must agree with the subject closest to it. Here, "technicians" is plural, so the verb should be "were present at", not "was present at".',
    shortcutMethod: 'Subject-Verb Proximity Rule: When using "neither... nor", match verb to the nearest subject ("technicians" -> plural "were").',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'VERBAL',
    subCategory: 'Synonyms and Antonyms',
    difficulty: 'Easy',
    question: "Choose the word that is most nearly OPPOSITE in meaning to 'METICULOUS':",
    options: [
      { id: 'A', text: 'Painstaking' },
      { id: 'B', text: 'Careless' },
      { id: 'C', text: 'Methodical' },
      { id: 'D', text: 'Prudent' },
    ],
    correctOption: 'B',
    explanation: "'Meticulous' means showing great attention to detail; very careful and precise. The opposite of meticulous is 'Careless' (or negligent). 'Painstaking' and 'Methodical' are synonyms.",
    shortcutMethod: 'Meticulous = detailed/precise. Antonym = Careless.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'VERBAL',
    subCategory: 'Sentence Completion',
    difficulty: 'Medium',
    question: 'The CEO delivered a _______ speech that successfully alleviated the employees’ anxieties regarding the upcoming merger.',
    options: [
      { id: 'A', text: 'discordant' },
      { id: 'B', text: 'reassuring' },
      { id: 'C', text: 'monotonous' },
      { id: 'D', text: 'provocative' },
    ],
    correctOption: 'B',
    explanation: 'Context clue: The speech "alleviated (reduced) the employees\' anxieties". The word describing something that eases anxiety is "reassuring".',
    shortcutMethod: 'Look at the effect ("alleviated anxieties") -> the speech must be calming/reassuring.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'VERBAL',
    subCategory: 'Para Jumbles',
    difficulty: 'Hard',
    question: 'Rearrange the sentences (P, Q, R, S) into a coherent paragraph:\nP: This transition requires substantial investment in transmission infrastructure.\nQ: Renewable energy adoption is accelerating globally.\nR: Consequently, grid operators are re-engineering power distribution networks.\nS: However, intermittent generation poses reliability challenges.',
    options: [
      { id: 'A', text: 'Q - S - P - R' },
      { id: 'B', text: 'Q - P - S - R' },
      { id: 'C', text: 'S - Q - R - P' },
      { id: 'D', text: 'P - Q - S - R' },
    ],
    correctOption: 'A',
    explanation: 'Q introduces the primary topic (Renewable energy adoption). S introduces the counterpoint/challenge (intermittent generation). P elaborates on what the transition requires (infrastructure). R concludes with the resulting action (Consequently, grid operators...). Logical order: Q - S - P - R.',
    shortcutMethod: 'Opening sentence must be independent: Q introduces the theme. S contrasts with "However". P follows with requirements. R closes with "Consequently".',
    marks: 1.0,
    negativeMarks: 0.25,
  },

  // =========================================================================
  // 4. DATA INTERPRETATION
  // =========================================================================
  {
    category: 'DATA_INTERPRETATION',
    subCategory: 'Tabular Data',
    difficulty: 'Medium',
    question: 'A company recorded quarterly revenue (in Millions): Q1: $40M, Q2: $50M, Q3: $45M, Q4: $60M. What is the percentage increase in revenue from Q1 to Q4?',
    options: [
      { id: 'A', text: '33.33%' },
      { id: 'B', text: '40.0%' },
      { id: 'C', text: '50.0%' },
      { id: 'D', text: '66.67%' },
    ],
    correctOption: 'C',
    explanation: 'Percentage Increase = [(Value_Q4 - Value_Q1) / Value_Q1] * 100 = [(60 - 40) / 40] * 100 = (20 / 40) * 100 = 50.0%.',
    shortcutMethod: 'Increase = 20 on base of 40 = 20/40 = 1/2 = 50%.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'DATA_INTERPRETATION',
    subCategory: 'Pie Chart Analysis',
    difficulty: 'Medium',
    question: 'A software company allocates its annual R&D budget ($12 Million) across 4 divisions: AI (45%), Cloud (25%), Security (20%), Mobile (10%). How much more budget does AI receive compared to Security?',
    options: [
      { id: 'A', text: '$1.8 Million' },
      { id: 'B', text: '$2.4 Million' },
      { id: 'C', text: '$3.0 Million' },
      { id: 'D', text: '$3.6 Million' },
    ],
    correctOption: 'C',
    explanation: 'Percentage difference between AI and Security = 45% - 20% = 25%. Difference in dollars = 25% of $12 Million = 0.25 * 12 = $3.0 Million.',
    shortcutMethod: 'Subtract percentages first: 45% - 20% = 25% = 1/4 of $12M = $3.0M.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'DATA_INTERPRETATION',
    subCategory: 'Bar Chart Interpretation',
    difficulty: 'Easy',
    question: 'In a campus recruitment drive, 5 colleges placed students as follows: College A: 120, College B: 150, College C: 90, College D: 180, College E: 60. What is the average number of students placed per college?',
    options: [
      { id: 'A', text: '110' },
      { id: 'B', text: '120' },
      { id: 'C', text: '125' },
      { id: 'D', text: '130' },
    ],
    correctOption: 'B',
    explanation: 'Total students placed = 120 + 150 + 90 + 180 + 60 = 600 students across 5 colleges. Average = 600 / 5 = 120 students.',
    shortcutMethod: 'Sum = 600. Divide by 5 = 120.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
  {
    category: 'DATA_INTERPRETATION',
    subCategory: 'Line Graph Analysis',
    difficulty: 'Hard',
    question: 'Monthly active users (MAU) of a product grew as follows: Jan: 200k, Feb: 250k, Mar: 300k, Apr: 450k. Which month recorded the highest percentage growth compared to its preceding month?',
    options: [
      { id: 'A', text: 'February' },
      { id: 'B', text: 'March' },
      { id: 'C', text: 'April' },
      { id: 'D', text: 'All months had equal percentage growth' },
    ],
    correctOption: 'C',
    explanation: 'Feb growth = (250-200)/200 = 50/200 = 25%. Mar growth = (300-250)/250 = 50/250 = 20%. Apr growth = (450-300)/300 = 150/300 = 50%. The highest percentage growth occurred in April with 50%.',
    shortcutMethod: 'Feb = 25%, Mar = 20%, Apr = 50%. April is the highest.',
    marks: 1.0,
    negativeMarks: 0.25,
  },
];

async function seedAptitude() {
  console.log('Seeding Aptitude Questions...');
  let seededCount = 0;

  for (const item of sampleAptitudeQuestions) {
    const existing = await prisma.aptitudeQuestion.findFirst({
      where: {
        question: item.question,
      },
    });

    if (!existing) {
      await prisma.aptitudeQuestion.create({
        data: {
          question: item.question,
          category: item.category,
          subCategory: item.subCategory,
          difficulty: item.difficulty,
          optionsJson: JSON.stringify(item.options),
          correctOption: item.correctOption,
          explanation: item.explanation,
          shortcutMethod: item.shortcutMethod,
          marks: item.marks,
          negativeMarks: item.negativeMarks,
          isPublished: true,
        },
      });
      seededCount++;
    }
  }

  console.log(`Successfully seeded ${seededCount} new Aptitude questions!`);
}

seedAptitude()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
