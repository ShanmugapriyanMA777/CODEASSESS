import {
  MasteryPracticeQuestion,
  MasteryTopic,
  makeSubTopic,
} from './masteryGuideTypes';

export const UNIT4_ADVANCED_TOPICS: MasteryTopic[] = [
  {
    id: 'problems-on-ages',
    unitId: 'unit-4',
    partLabel: 'Unit 4 · Quantitative Aptitude, Advanced Problems I',
    number: 1,
    title: '1. Problems on Ages',
    shortTitle: 'Problems on Ages',
    difficulty: 'Placement Core',
    subtopics: [
      makeSubTopic('1. Concept Explanation'),
      makeSubTopic('2. Important Formulas'),
      makeSubTopic('3. Shortcut Techniques and Tricks'),
      makeSubTopic('4. Seven Solved Scenario-Based Examples'),
      makeSubTopic('5. Common Mistakes and Tips'),
      makeSubTopic('6. Advanced Placement Practice Questions'),
      makeSubTopic('7. Practice Exercises with Answers'),
    ],
    markdown: `:::pdf-hero
PROBLEMS ON AGES
Quantitative Aptitude · Advanced Problems I
Constant Difference • Past & Future Ratio Shifts • Group Averages • 7 Solved Scenarios • 16 Practice MCQs
:::

### **1. Concept Explanation**

Age problems describe the ages of two or more people at different points in time (past, present, future) and ask you to find unknown ages. Every problem rests on three facts:

1. **Everyone ages equally.** After *t* years, each person's age increases by exactly *t*.
2. **The age difference between two people never changes.**
3. **Ratios do not stay constant.** If the ratio is 3:4 now, it will not be 3:4 later, because the same number is added to both ages.

#### **METHOD**

1. Assume the unknown ages as variables (*x*, *y*) or as ratio units (*3k*, *4k*).
2. Convert each statement into an equation.
3. Solve and verify against every condition.

:::callout
Golden Rule: Time shifts add or subtract equally for every living person, so the difference between any two people's ages stays locked forever even while their ratio changes.
:::

### **2. Important Formulas**

| Situation | Formula |
| --- | --- |
| Age after *n* years | Present age + *n* |
| Age *n* years ago | Present age − *n* |
| Ratio *a*:*b* | Ages = *ak* and *bk* |
| Age difference | Always constant |
| Ratio *a*:*b* now, *c*:*d* after *t* years | *k* = *t*(*c* − *d*) / (*ad* − *bc*) |
| Ratio *a*:*b* now, *c*:*d* *n* years ago | *k* = *n*(*d* − *c*) / (*ad* − *bc*) |
| Sum of ages of *m* people after *t* years | Present sum + *m* × *t* |
| Average age after *t* years (same group) | Present average + *t* |
| Replacement in a group of *m* | New member's age − Old member's age = *m* × (change in average) |
| Father's age when son was born | Father's age − Son's age |

### **3. Shortcut Techniques and Tricks**

1. **Ratio-unit method.** Write ages as *ak* and *bk*. This removes one variable.
2. **Difference method.** If the ratio is *a*:*b*, the difference of (*a* − *b*) units equals the actual age difference, so one unit = difference ÷ (*a* − *b*).
3. **Direct k formula.** Use the formula above when the present ratio and the ratio after or before *t* years are both given.
4. **Back-substitution.** With options, test them against the conditions, starting with the middle one.
5. **Total-age trick.** For groups, work with total age (average × number), not individual ages.
6. **"A is as much older than B as younger than C."** This means A is the average of B and C: *2A = B + C*.
7. **Group age shift.** For *m* people, total age rises by *m × t* over *t* years. Use this to find ages at an earlier time.

### **4. Seven Solved Scenario-Based Examples**

#### **Example 1: The Father and Son**

A father is 3 times as old as his son. After 12 years, he will be twice as old as his son. Find their present ages.

- Let son = *x*, father = *3x*.
- After 12 years: \`3x + 12 = 2(x + 12)\`
- \`3x + 12 = 2x + 24\`, so \`x = 12\`.
- **Son = 12 years, Father = 36 years.**
- Check: after 12 years, 48 and 24, and 48 = 2 × 24. ✓

#### **Example 2: Ratio Shift**

The present ages of Anita and Bala are in the ratio 5:7. After 6 years the ratio will be 3:4. Find their present ages.

- *a* = 5, *b* = 7, *c* = 3, *d* = 4, *t* = 6
- \`k = 6(3 − 4) / (5×4 − 7×3) = −6 / −1 = 6\`
- Ages: 5 × 6 = 30 and 7 × 6 = 42.
- **Anita = 30, Bala = 42.**
- Check: after 6 years, 36:48 = 3:4. ✓

#### **Example 3: Sum and Past Condition**

The sum of the present ages of a father and his son is 60. Six years ago, the father was 5 times as old as the son. Find the father's present age.

- \`F + S = 60\` and \`F − 6 = 5(S − 6)\`, so \`F = 5S − 24\`.
- Substituting: \`5S − 24 + S = 60\`, so \`6S = 84\` and \`S = 14\`.
- **Father = 46.**
- Check: six years ago, 40 and 8, and 40 = 5 × 8. ✓

#### **Example 4: Average Age of a Family**

The average age of 5 family members is 24 years. The youngest member is 8 years old. What was the average age of the family at the birth of the youngest member?

- Present total = 5 × 24 = 120.
- The youngest was not born 8 years ago, so remove 8 from the total.
- The other 4 members were each 8 years younger: 4 × 8 = 32.
- Total at that time = 120 − 8 − 32 = 80.
- Average = 80 ÷ 4 = **20 years.**

#### **Example 5: Three-Person Ratio**

The ages of A, B and C are in the ratio 3:4:5. Four years ago the sum of their ages was 60. Find C's present age.

- Present ages: *3k*, *4k*, *5k*. Sum = *12k*.
- Four years ago, the sum was \`12k − 3×4 = 12k − 12\`.
- \`12k − 12 = 60\`, so \`k = 6\`.
- **C = 5 × 6 = 30 years.**

#### **Example 6: The Middle Person**

A is as much older than B as he is younger than C. If the sum of the ages of B and C is 50 years, find A's age.

- \`A − B = C − A\`, so \`2A = B + C = 50\`.
- **A = 25 years.**

#### **Example 7: Past Half-Age Condition**

The present ages of two friends are in the ratio 3:4. Ten years ago, the elder's age was twice the younger's. Find the sum of their present ages.

- Present ages: *3k* and *4k*. Ten years ago: *3k − 10* and *4k − 10*.
- \`3k − 10 = (4k − 10) / 2\`, so \`6k − 20 = 4k − 10\` and \`k = 5\`.
- Ages: 15 and 20.
- **Sum = 35 years.**
- Check: ten years ago, 5 and 10. ✓

:::callout
Note: In Example 7, the 3k person was half the age of the 4k person ten years ago, so the younger friend was the one who was half.
:::

### **5. Common Mistakes and Tips**

#### **Common Mistakes**

- Adding the time shift to only one person.
- Applying the ratio *after* a shift to the *present* ages.
- Forgetting that a child may not have been born in a past scenario (Example 4).
- Mixing up "years ago" with "years hence" signs.
- Not verifying the answer against all conditions.
- Writing "3 times as old" as \`x + 3\` instead of \`3x\`.

#### **Tips**

- Use a table with columns for Present, Past and Future.
- "As old as" and "older than" are different. Read carefully.
- If the ratio is given, use ratio units. If the sum or difference is given, use variables.
- Always verify every equation against the original wording.

### **6. Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq problems-on-ages|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (c) 108 | k = 6(9−7)/(36−35) = 12, so ages are 48 and 60; sum = 108. |
| 2 | (c) 16 | Son = 8, Father = 32. Solve 32 + x = 2(8 + x), so x = 16. |
| 3 | (b) 32 | 8 × 36 = 288, minus 48 = 240. New total = 8 × 34 = 272, and 272 − 240 = 32. |
| 4 | (c) 8 | B = 8, A = 16. Solve (16 + x)/(8 + x) = 3/2, so x = 8. |
| 5 | (c) 49 | Youngest = 12, middle = 15, eldest = 24. Sum after 5 years = 29 + 20 = 49. |
| 6 | (b) 40 | From 2M = 7D − 25 and 4M = 9D + 25, D = 15 and M = 40. |
:::

### **7. Practice Exercises with Answers**

Select the correct option for each of the 10 age-problem exercises below.

:::practice-mcq problems-on-ages|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | A = 35, B = 20 | A + B = 55 and A − 5 = 2(B − 5) ⇒ 3B = 60 ⇒ B = 20, A = 35. |
| 2 | 30 and 50 | (3k + 10)/(5k + 10) = 2/3 ⇒ 9k + 30 = 10k + 20 ⇒ k = 10 ⇒ 30, 50. |
| 3 | 32 years | New total = 6 × 30 + 44 = 224; average = 224 ÷ 7 = 32 years. |
| 4 | Son = 10, Father = 40 | S + 30 + 5 = 3(S + 5) ⇒ 2S = 20 ⇒ S = 10, F = 40. |
| 5 | 34 years | 7k − 5k = 8 ⇒ k = 4 ⇒ ages 20 and 28; elder after 6 years = 34. |
| 6 | A = 18, B = 13 | (B + 5) − 8 = 2(B − 8) ⇒ B − 3 = 2B − 16 ⇒ B = 13, A = 18. |
| 7 | 30 years | 2k + 3k + 4k = 90 ⇒ k = 10 ⇒ R = 40 now ⇒ 30 years ten years ago. |
| 8 | 33 years | F = 3S + 3 and F + 3 = 2(S + 3) + 10 ⇒ S = 10, F = 33 years. |
| 9 | B = 15, A = 45 | 3B + 15 = 2(B + 15) ⇒ B = 15, A = 45. |
| 10 | 28 years | 4 × 22 − 3 × 20 = 88 − 60 = 28 years. |
:::

**END OF STUDY MATERIAL**`,
  },
];

export const UNIT4_PRACTICE_QUESTIONS: MasteryPracticeQuestion[] = [
  // ── SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ────────────────
  {
    id: 4001,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q1',
    question:
      'The present ages of Rahul and Rohit are in the ratio 4:5. Six years ago, the ratio was 7:9. What is the sum of their present ages?',
    options: ['90', '99', '108', '117'],
    correctAnswer: 2,
    explanation:
      'Using k = n(d − c)/(ad − bc) = 6(9 − 7)/(4×9 − 5×7) = 12/1 = 12. Ages are 4×12 = 48 and 5×12 = 60, so their sum is 48 + 60 = 108.',
  },
  {
    id: 4002,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q2',
    question:
      "A father is 4 times as old as his son. Five years ago he was 9 times as old. After how many years will the father be exactly twice the son's age?",
    options: ['12', '14', '16', '18'],
    correctAnswer: 2,
    explanation:
      'Let son = S, father = 4S. Five years ago: 4S − 5 = 9(S − 5) ⇒ 5S = 40 ⇒ S = 8, Father = 32. Solve 32 + x = 2(8 + x) ⇒ x = 16 years.',
  },
  {
    id: 4003,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q3',
    question:
      'The average age of a committee of 8 members is 36. A member aged 48 leaves and a new member joins, making the average 34. Find the age of the new member.',
    options: ['30', '32', '34', '36'],
    correctAnswer: 1,
    explanation:
      'Initial total = 8 × 36 = 288. After 48 leaves: 288 − 48 = 240. New total = 8 × 34 = 272. New member age = 272 − 240 = 32 years.',
  },
  {
    id: 4004,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q4',
    question:
      'A is twice as old as B. Four years ago, A was 3 times as old as B. After how many years will their ages be in the ratio 3:2?',
    options: ['4', '6', '8', '10'],
    correctAnswer: 2,
    explanation:
      'With A = 2B, four years ago 2B − 4 = 3(B − 4) ⇒ B = 8 and A = 16. Solving (16 + x)/(8 + x) = 3/2 gives 32 + 2x = 24 + 3x ⇒ x = 8 years.',
  },
  {
    id: 4005,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q5',
    question:
      'The sum of the ages of three siblings is 51. The eldest is twice the age of the youngest, and the middle one is 3 years older than the youngest. What will be the sum of the ages of the eldest and the middle sibling after 5 years?',
    options: ['44', '47', '49', '51'],
    correctAnswer: 2,
    explanation:
      'Let youngest = y. Then y + (y + 3) + 2y = 51 ⇒ 4y = 48 ⇒ y = 12. Middle = 15 and eldest = 24. After 5 years each adds 5, so sum = (24 + 5) + (15 + 5) = 49.',
  },
  {
    id: 4006,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q6',
    question:
      "Five years ago, the ratio of a mother's age to her daughter's age was 7:2. Five years hence, it will be 9:4. Find the mother's present age.",
    options: ['35', '40', '45', '50'],
    correctAnswer: 1,
    explanation:
      'Five years ago ratio 7:2 and 5 years hence ratio 9:4 spans 10 years, with +2 units in both terms (2 units = 10 ⇒ 1 unit = 5). Mother 5 years ago = 7×5 = 35, so present age = 40.',
  },

  // ── SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ─────────────────────
  {
    id: 4007,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 1',
    question:
      'The sum of the present ages of A and B is 55. Five years ago, A was twice as old as B. Find their present ages.',
    options: [
      'A = 30, B = 25',
      'A = 35, B = 20',
      'A = 40, B = 15',
      'A = 32, B = 23',
    ],
    correctAnswer: 1,
    explanation:
      'A + B = 55 and A − 5 = 2(B − 5) ⇒ A = 2B − 5. Substituting gives 3B − 5 = 55 ⇒ 3B = 60 ⇒ B = 20 and A = 35.',
  },
  {
    id: 4008,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 2',
    question:
      'The ages of two persons are in the ratio 3:5. After 10 years, the ratio will be 2:3. Find their present ages.',
    options: ['24 and 40', '30 and 50', '27 and 45', '18 and 30'],
    correctAnswer: 1,
    explanation:
      'Let ages = 3k and 5k. (3k + 10)/(5k + 10) = 2/3 ⇒ 9k + 30 = 10k + 20 ⇒ k = 10. Present ages are 30 and 50.',
  },
  {
    id: 4009,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 3',
    question:
      'The average age of 6 persons is 30. A person aged 44 joins them. Find the new average.',
    options: ['31 years', '32 years', '33 years', '34 years'],
    correctAnswer: 1,
    explanation:
      'Total of 6 persons = 6 × 30 = 180. With 44 added, new total = 224 across 7 persons ⇒ 224 ÷ 7 = 32 years.',
  },
  {
    id: 4010,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 4',
    question:
      'A father is 30 years older than his son. After 5 years, the father will be 3 times as old as the son. Find their present ages.',
    options: [
      'Son = 8, Father = 38',
      'Son = 10, Father = 40',
      'Son = 12, Father = 42',
      'Son = 15, Father = 45',
    ],
    correctAnswer: 1,
    explanation:
      'Father = S + 30. After 5 years: S + 35 = 3(S + 5) = 3S + 15 ⇒ 2S = 20 ⇒ Son = 10 and Father = 40.',
  },
  {
    id: 4011,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 5',
    question:
      "The ages of two sisters are in the ratio 5:7, and the difference is 8 years. Find the elder's age after 6 years.",
    options: ['28 years', '32 years', '34 years', '36 years'],
    correctAnswer: 2,
    explanation:
      'Difference of 7k − 5k = 2k = 8 ⇒ k = 4. Present ages are 20 and 28. Elder sister after 6 years = 28 + 6 = 34 years.',
  },
  {
    id: 4012,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 6',
    question:
      'A is 5 years older than B. Eight years ago, A was twice as old as B. Find their present ages.',
    options: [
      'A = 18, B = 13',
      'A = 20, B = 15',
      'A = 16, B = 11',
      'A = 22, B = 17',
    ],
    correctAnswer: 0,
    explanation:
      'A = B + 5. Eight years ago: (B + 5) − 8 = 2(B − 8) ⇒ B − 3 = 2B − 16 ⇒ B = 13 and A = 18.',
  },
  {
    id: 4013,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 7',
    question:
      "The ages of P, Q, R are in the ratio 2:3:4, and their total is 90. Find R's age 10 years ago.",
    options: ['20 years', '25 years', '30 years', '40 years'],
    correctAnswer: 2,
    explanation:
      '2k + 3k + 4k = 9k = 90 ⇒ k = 10. R is 4×10 = 40 now, so 10 years ago R was 40 − 10 = 30 years.',
  },
  {
    id: 4014,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 8',
    question:
      "A father's age is 3 years more than 3 times his son's. Three years hence, the father will be 10 years more than twice the son's age. Find the father's present age.",
    options: ['30 years', '33 years', '36 years', '39 years'],
    correctAnswer: 1,
    explanation:
      'F = 3S + 3. Three years hence: (3S + 3) + 3 = 2(S + 3) + 10 ⇒ 3S + 6 = 2S + 16 ⇒ S = 10, so Father = 3(10) + 3 = 33 years.',
  },
  {
    id: 4015,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 9',
    question:
      'A is 3 times as old as B. After 15 years, A will be twice as old as B. Find their present ages.',
    options: [
      'B = 10, A = 30',
      'B = 12, A = 36',
      'B = 15, A = 45',
      'B = 18, A = 54',
    ],
    correctAnswer: 2,
    explanation:
      'Let B = x and A = 3x. After 15 years: 3x + 15 = 2(x + 15) ⇒ 3x + 15 = 2x + 30 ⇒ x = 15. Thus B = 15 and A = 45.',
  },
  {
    id: 4016,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 10',
    question:
      "The average age of 3 brothers is 20. When their sister joins, the average becomes 22. Find the sister's age.",
    options: ['24 years', '26 years', '28 years', '30 years'],
    correctAnswer: 2,
    explanation:
      'Sum of 3 brothers = 3 × 20 = 60. New total for 4 siblings = 4 × 22 = 88. Sister age = 88 − 60 = 28 years.',
  },
];
