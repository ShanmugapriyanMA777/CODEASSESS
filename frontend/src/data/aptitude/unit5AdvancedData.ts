import {
  MasteryPracticeQuestion,
  MasteryTopic,
  makeSubTopic,
} from './masteryGuideTypes';

export const UNIT5_ADVANCED_TOPICS: MasteryTopic[] = [
  {
    id: 'surds-and-indices',
    unitId: 'unit-5',
    partLabel: 'Unit 5 · Quantitative Aptitude, Advanced Problems II',
    number: 1,
    title: '1. Surds and Indices',
    shortTitle: 'Surds & Indices',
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
SURDS AND INDICES
Quantitative Aptitude · Advanced Problems II
Prime Power Reduction • Fractional & Negative Indices • Conjugate Rationalisation • Nested √(a + 2√b) • Order Comparison
:::

### **1. Concept Explanation**

**Indices (exponents)** show repeated multiplication. In \`aⁿ\`, *a* is the **base** and *n* is the **index** or power.

**Surds** are irrational roots of rational numbers that cannot be simplified to rational form. For example, \`√2\`, \`∛5\` and \`⁴√7\` are surds, while \`√9 = 3\` is not. A surd is written as \`ⁿ√a = a^(1/n)\`, so surds are really fractional indices.

#### **KEY IDEAS**

1. **Laws of indices** let you combine powers with the same base, or the same power.
2. **Fractional index.** \`a^(m/n) = (ⁿ√a)ᵐ\`. The denominator is the root and the numerator is the power.
3. **Negative index.** \`a⁻ⁿ = 1/aⁿ\`. It means "reciprocal", not "negative number".
4. **Like surds** have the same irrational part (for example \`3√2\` and \`5√2\`) and can be added or subtracted.
5. **Conjugate surds** such as \`(a + √b)\` and \`(a − √b)\` have a rational product: \`a² − b\`.
6. **Rationalisation** removes surds from a denominator by multiplying by the conjugate.
7. **Comparing surds** is done by converting them to the same order (same root index).
8. **Equal bases.** If \`aˣ = aʸ\` (with \`a ≠ 0, 1, −1\`), then \`x = y\`.

#### **METHOD**

1. Reduce every number to prime-power form.
2. Apply the index laws to bring everything to a common base.
3. For surds, rationalise or convert to the same order.
4. Verify by substituting numerically.

:::callout
Golden Rule: Reduce composite bases to prime factors (8 = 2³, 27 = 3³, 125 = 5³) first, write nested surds in the 2√xy form before splitting square roots, and rationalise denominators with conjugates so telescoping sums cancel immediately!
:::

### **2. Important Formulas**

| Concept | Formula |
| --- | --- |
| Product law | \`aᵐ × aⁿ = aᵐ⁺ⁿ\` |
| Quotient law | \`aᵐ ÷ aⁿ = aᵐ⁻ⁿ\` |
| Power of a power | \`(aᵐ)ⁿ = aᵐⁿ\` |
| Power of a product | \`(ab)ⁿ = aⁿbⁿ\` |
| Power of a quotient | \`(a/b)ⁿ = aⁿ/bⁿ\` |
| Zero index | \`a⁰ = 1 (a ≠ 0)\` |
| Negative index | \`a⁻ⁿ = 1/aⁿ\` |
| Fractional index | \`a^(m/n) = ⁿ√(aᵐ)\` |
| Surd as index | \`ⁿ√a = a^(1/n)\` |
| Product of surds | \`ⁿ√a × ⁿ√b = ⁿ√(ab)\` |
| Quotient of surds | \`ⁿ√a ÷ ⁿ√b = ⁿ√(a/b)\` |
| Surd of a surd | \`ᵐ√(ⁿ√a) = ᵐⁿ√a\` |
| Conjugate product | \`(a + √b)(a − √b) = a² − b\` |
| Conjugate product of two surds | \`(√a + √b)(√a − √b) = a − b\` |
| Rationalising \`1/(√a + √b)\` | \`(√a − √b)/(a − b)\` |
| Rationalising \`1/(√a − √b)\` | \`(√a + √b)/(a − b)\` |
| Square root of \`a + √b\` | \`√(a + √b) = √x + √y\`, where \`x + y = a\` and \`4xy = b\` |
| Square root of \`a + 2√b\` | \`√(a + 2√b) = √x + √y\`, where \`x + y = a\` and \`xy = b\` |
| Sum of conjugate surds | \`(a + √b) + (a − √b) = 2a\` |
| Reciprocal identity | If \`x + 1/x = k\`, then \`x² + 1/x² = k² − 2\` |
| Equal indices | \`aˣ = aʸ ⇒ x = y\` |
| Equal powers | \`aˣ = bˣ (x ≠ 0) ⇒ a = b\` |

### **3. Shortcut Techniques and Tricks**

1. **Prime factorisation first.** Write \`8 = 2³\`, \`27 = 3³\`, \`36 = 6²\`, \`125 = 5³\` so the bases match.
2. **Factor out the common power.** In expressions like \`2^(x+3) − 2ˣ\`, take \`2ˣ\` common to get \`2ˣ(8 − 1)\`.
3. **Reciprocal of a conjugate.** If \`x = a + √b\`, then \`1/x = (a − √b)/(a² − b)\`. When \`a² − b = 1\`, \`1/x\` is simply \`a − √b\`.
4. **Telescoping rationalisation.** For \`1/(√n + √(n−1))\`, the rationalised form is \`√n − √(n−1)\`. A chain of these cancels in the middle.
5. **Comparing surds.** Take the LCM of the root indices, raise each number to the matching power, then compare the resulting radicands.
6. **Quick square root of \`a + b√c\`.** Find two numbers with sum = *a* and product = \`b²c/4\`. These become the numbers under the roots.
7. **Same value = *k* trick.** Set equal exponential powers to *k* and express each base as \`k^(1/x)\`, \`k^(1/y)\`, and so on.
8. **Identity chain.** For \`x + 1/x = k\`, use \`k² − 2\` for the square sum and \`k³ − 3k\` for the cube sum.
9. **Checking with decimals.** Use \`√2 ≈ 1.414\`, \`√3 ≈ 1.732\`, \`√5 ≈ 2.236\` to sanity-check your final answer.

### **4. Seven Solved Scenario-Based Examples**

#### **Example 1: Fractional and Negative Indices**

Simplify \`(27)^(2/3) × (16)^(−3/4)\`.

- \`27^(2/3) = (3³)^(2/3) = 3² = 9\`
- \`16^(−3/4) = (2⁴)^(−3/4) = 2⁻³ = 1/8\`
- Product = \`9 × 1/8\` = **9/8**

#### **Example 2: Equal Values of Powers**

If \`2ˣ = 3ʸ = 6⁻ᶻ\`, show that \`1/x + 1/y + 1/z = 0\`.

- Let \`2ˣ = 3ʸ = 6⁻ᶻ = k (k ≠ 1)\`.
- Then \`2 = k^(1/x)\`, \`3 = k^(1/y)\` and \`6 = k^(−1/z)\`.
- Since \`2 × 3 = 6\`: \`k^(1/x) × k^(1/y) = k^(−1/z)\`
- So \`1/x + 1/y = −1/z\`
- **1/x + 1/y + 1/z = 0** ✓

#### **Example 3: Rationalisation**

Simplify \`(√5 + √3)/(√5 − √3)\`.

- Multiply numerator and denominator by the conjugate \`(√5 + √3)\`.
- Numerator = \`(√5 + √3)² = 5 + 3 + 2√15 = 8 + 2√15\`
- Denominator = \`5 − 3 = 2\`
- Result = \`(8 + 2√15)/2\` = **4 + √15**

#### **Example 4: Square Root of a Surd Expression**

Find the square root of \`11 + 6√2\`.

- Write \`6√2\` as \`2√18\`, so the expression is \`11 + 2√18\`.
- Find \`x + y = 11\` and \`xy = 18\`. The numbers are 9 and 2.
- \`√(11 + 6√2) = √9 + √2\` = **3 + √2**
- Check: \`(3 + √2)² = 9 + 2 + 6√2 = 11 + 6√2\` ✓

#### **Example 5: Reciprocal Identity**

If \`x = 3 + 2√2\`, find \`x + 1/x\` and \`x² + 1/x²\`.

- \`1/x = 1/(3 + 2√2) = (3 − 2√2)/(9 − 8) = 3 − 2√2\`
- \`x + 1/x = (3 + 2√2) + (3 − 2√2)\` = **6**
- \`x² + 1/x² = 6² − 2\` = **34**

#### **Example 6: Exponential Equation**

Solve \`2^(x+3) − 2ˣ = 112\`.

- \`2ˣ × 2³ − 2ˣ = 112\`
- \`2ˣ(8 − 1) = 112\`
- \`2ˣ = 16 = 2⁴\`
- **x = 4**
- Check: \`2⁷ − 2⁴ = 128 − 16 = 112\` ✓

#### **Example 7: Comparing Surds**

Arrange \`√2\`, \`∛3\` and \`⁶√5\` in ascending order.

- The LCM of 2, 3 and 6 is 6.
- \`√2 = 2^(1/2) = 2^(3/6) = ⁶√8\`
- \`∛3 = 3^(1/3) = 3^(2/6) = ⁶√9\`
- \`⁶√5\` stays as it is.
- Comparing the radicands \`5 < 8 < 9\` gives **⁶√5 < √2 < ∛3**
- Check: \`1.308 < 1.414 < 1.442\` ✓

### **5. Common Mistakes and Tips**

#### **Common Mistakes**

- Adding indices when bases are added: \`aᵐ + aⁿ\` is NOT \`aᵐ⁺ⁿ\`.
- Multiplying the bases while adding powers, such as \`2³ × 3² = 6⁵\` (wrong).
- Treating \`a⁻ⁿ\` as a negative number instead of a reciprocal.
- Writing \`(a + b)² = a² + b²\` and \`(√a + √b)² = a + b\`. The cross term \`2√(ab)\` is missing.
- Rationalising with the wrong conjugate (changing the wrong sign).
- Comparing surds of different orders without converting them first.
- Assuming \`√(a + b) = √a + √b\`.
- Forgetting that \`a⁰ = 1\` only holds for \`a ≠ 0\`.

#### **Tips**

- Reduce all numbers to prime bases before applying any law.
- Rationalise denominators before adding or subtracting fractions with surds.
- For "find the square root of \`a + √b\`" questions, test the pair \`(x, y)\` by squaring back.
- Look for telescoping patterns when several rationalised terms appear.
- When bases differ and the exponents are the same, try the equal-power rule or factor out common terms.

### **6. Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq surds-and-indices|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (b) 1 | Terms rationalise to \`(√2 − 1) + (√3 − √2) + (2 − √3)\`, cancelling to \`2 − 1 = 1\`. |
| 2 | (b) 10 | \`1/x = √3 − √2 ⇒ x + 1/x = 2√3\`; \`x² + 1/x² = (2√3)² − 2 = 12 − 2 = 10\`. |
| 3 | (a) 7/8 | Numerator \`16(2ⁿ) − 2(2ⁿ) = 14(2ⁿ)\`; denominator \`16(2ⁿ)\`; ratio = \`14/16 = 7/8\`. |
| 4 | (b) ∛4 | In sixth-root form: \`√2 = ⁶√8\`, \`∛4 = ⁶√16\`, \`⁶√15\`; largest is \`∛4\`. |
| 5 | (b) 1 | \`a = cᶻ = (bʸ)ᶻ = aˣʸᶻ ⇒ xyz = 1\`. |
| 6 | (a) 2 + √3 | \`4√3 = 2√12\` with \`4 + 3 = 7\`, \`4 × 3 = 12 ⇒ √4 + √3 = 2 + √3\`. |
:::

### **7. Practice Exercises with Answers**

Select the correct option for each of the 10 Surds and Indices exercises below.

:::practice-mcq surds-and-indices|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | 25 | \`125^(2/3) = (5³)^(2/3) = 5² = 25\`. |
| 2 | 4 | \`2^(1/2) × 2^(3/2) = 2^(4/2) = 2² = 4\`. |
| 3 | (√7 + √5)/2 | Multiply by \`(√7 + √5)\`: denominator \`7 − 5 = 2\`. |
| 4 | 6√2 | \`5√2 + 3√2 − 2√2 = 6√2\`. |
| 5 | 4 | \`x = 2 + √3 ⇒ 1/x = 2 − √3 ⇒ x + 1/x = 4\`. |
| 6 | 3 + √5 | \`14 + 6√5 = 14 + 2√45\` with \`9 + 5 = 14\`, \`9×5 = 45 ⇒ √9 + √5 = 3 + √5\`. |
| 7 | x = 3 | \`3^(x+2) = 243 = 3⁵ ⇒ x + 2 = 5 ⇒ x = 3\`. |
| 8 | 1 | Exponents sum to \`(m² − n²) + (n² − l²) + (l² − m²) = 0 ⇒ a⁰ = 1\`. |
| 9 | ∛5 < √3 < ⁴√10 | Twelfth-root form: \`¹²√625 < ¹²√729 < ¹²√1000\`. |
| 10 | 5 | Telescoping rationalisation: \`(3+√8) − (√8+√7) + (√7+√6) − (√6+√5) + (√5+2) = 3 + 2 = 5\`. |
:::

**END OF STUDY MATERIAL**`,
  },
];

export const UNIT5_PRACTICE_QUESTIONS: MasteryPracticeQuestion[] = [
  // ── SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ────────────────
  {
    id: 5001,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q1',
    question:
      'Find the value of 1/(√2 + 1) + 1/(√3 + √2) + 1/(2 + √3).',
    options: ['0', '1', '√2', '2'],
    correctAnswer: 1,
    explanation:
      'Rationalising each denominator gives (√2 − 1) + (√3 − √2) + (2 − √3). All middle surds cancel, leaving 2 − 1 = 1.',
  },
  {
    id: 5002,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q2',
    question: 'If x = √3 + √2, find x² + 1/x².',
    options: ['8', '10', '12', '14'],
    correctAnswer: 1,
    explanation:
      'Since 3 − 2 = 1, 1/x = √3 − √2 so x + 1/x = 2√3. Using k² − 2 gives x² + 1/x² = (2√3)² − 2 = 12 − 2 = 10.',
  },
  {
    id: 5003,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q3',
    question: 'Simplify (2ⁿ⁺⁴ − 2 × 2ⁿ) / (2 × 2ⁿ⁺³).',
    options: ['7/8', '1', '9/8', '2'],
    correctAnswer: 0,
    explanation:
      'Factor out 2ⁿ: numerator is 2ⁿ(16 − 2) = 14·2ⁿ, denominator is 2ⁿ(2 × 8) = 16·2ⁿ. Ratio = 14/16 = 7/8.',
  },
  {
    id: 5004,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q4',
    question: 'Which is the largest among √2, ∛4 and ⁶√15?',
    options: ['√2', '∛4', '⁶√15', 'All are equal'],
    correctAnswer: 1,
    explanation:
      'Convert to order LCM(2, 3, 6) = 6: √2 = ⁶√8, ∛4 = ⁶√16, and ⁶√15. Comparing radicands (16 > 15 > 8), ∛4 is largest.',
  },
  {
    id: 5005,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q5',
    question: 'If aˣ = b, bʸ = c and cᶻ = a, find xyz.',
    options: ['0', '1', 'abc', '−1'],
    correctAnswer: 1,
    explanation:
      'Substitute back successively: a = cᶻ = (bʸ)ᶻ = ((aˣ)ʸ)ᶻ = aˣʸᶻ. Comparing exponents gives xyz = 1.',
  },
  {
    id: 5006,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Advanced Placement · Q6',
    question: 'Simplify √(7 + 4√3).',
    options: ['2 + √3', '3 + √2', '4 + √3', '√7 + 2'],
    correctAnswer: 0,
    explanation:
      'Rewrite 7 + 4√3 as 7 + 2√12. Since 4 + 3 = 7 and 4 × 3 = 12, √(7 + 4√3) = √4 + √3 = 2 + √3.',
  },

  // ── SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ─────────────────────
  {
    id: 5007,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 1',
    question: 'Simplify (125)^(2/3).',
    options: ['15', '25', '35', '125'],
    correctAnswer: 1,
    explanation: 'Write 125 = 5³. Then (5³)^(2/3) = 5² = 25.',
  },
  {
    id: 5008,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 2',
    question: 'Simplify 2^(1/2) × 2^(3/2).',
    options: ['2', '2√2', '4', '8'],
    correctAnswer: 2,
    explanation: 'By product law aᵐ × aⁿ = aᵐ⁺ⁿ: 2^(1/2 + 3/2) = 2^(4/2) = 2² = 4.',
  },
  {
    id: 5009,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 3',
    question: 'Rationalise 1/(√7 − √5).',
    options: [
      '(√7 − √5)/2',
      '(√7 + √5)/2',
      '√7 + √5',
      '(√7 + √5)/12',
    ],
    correctAnswer: 1,
    explanation:
      'Multiply numerator and denominator by conjugate (√7 + √5): (√7 + √5) ÷ (7 − 5) = (√7 + √5)/2.',
  },
  {
    id: 5010,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 4',
    question: 'Simplify √50 + √18 − √8.',
    options: ['4√2', '5√2', '6√2', '8√2'],
    correctAnswer: 2,
    explanation:
      'Reduce to like surds: √50 = 5√2, √18 = 3√2, √8 = 2√2. Combining coefficients: (5 + 3 − 2)√2 = 6√2.',
  },
  {
    id: 5011,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 5',
    question: 'If x = 2 + √3, find x + 1/x.',
    options: ['2√3', '4', '6', '8'],
    correctAnswer: 1,
    explanation:
      'Since 2² − (√3)² = 4 − 3 = 1, 1/x = 2 − √3. Thus x + 1/x = (2 + √3) + (2 − √3) = 4.',
  },
  {
    id: 5012,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 6',
    question: 'Find the square root of 14 + 6√5.',
    options: ['2 + √5', '3 + √5', '√9 + √10', '5 + √3'],
    correctAnswer: 1,
    explanation:
      'Write 14 + 6√5 = 14 + 2√45. With 9 + 5 = 14 and 9 × 5 = 45, the square root is √9 + √5 = 3 + √5.',
  },
  {
    id: 5013,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 7',
    question: 'Solve 3^(x+2) = 243.',
    options: ['x = 2', 'x = 3', 'x = 4', 'x = 5'],
    correctAnswer: 1,
    explanation:
      'Express 243 as 3⁵. Equating indices with equal base 3 gives x + 2 = 5 ⇒ x = 3.',
  },
  {
    id: 5014,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 8',
    question:
      'Simplify (aᵐ/aⁿ)^(m+n) × (aⁿ/aˡ)^(n+l) × (aˡ/aᵐ)^(l+m).',
    options: ['0', '1', 'a', 'a^(m+n+l)'],
    correctAnswer: 1,
    explanation:
      'Combine exponents: a^(m² − n²) × a^(n² − l²) × a^(l² − m²) = a⁰ = 1.',
  },
  {
    id: 5015,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 9',
    question: 'Arrange √3, ∛5 and ⁴√10 in ascending order.',
    options: [
      '√3 < ∛5 < ⁴√10',
      '∛5 < √3 < ⁴√10',
      '⁴√10 < ∛5 < √3',
      '∛5 < ⁴√10 < √3',
    ],
    correctAnswer: 1,
    explanation:
      'Convert to order LCM(2, 3, 4) = 12: √3 = ¹²√(3⁶) = ¹²√729, ∛5 = ¹²√(5⁴) = ¹²√625, ⁴√10 = ¹²√(10³) = ¹²√1000. Ordering radicands gives ∛5 < √3 < ⁴√10.',
  },
  {
    id: 5016,
    unitId: 'unit-5',
    topicId: 'surds-and-indices',
    topicNumber: 1,
    topicTag: 'Unit 5 · Practice Exercises · Ex 10',
    question:
      'Find the value of 1/(3 − √8) − 1/(√8 − √7) + 1/(√7 − √6) − 1/(√6 − √5) + 1/(√5 − 2).',
    options: ['1', '3', '5', '9'],
    correctAnswer: 2,
    explanation:
      'Every denominator has a² − b² = 1, so rationalising gives (3 + √8) − (√8 + √7) + (√7 + √6) − (√6 + √5) + (√5 + 2) = 3 + 2 = 5.',
  },
];
