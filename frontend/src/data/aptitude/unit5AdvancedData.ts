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
  {
    id: 'boats-and-streams',
    unitId: 'unit-5',
    partLabel: 'Unit 5 · Quantitative Aptitude, Advanced Problems II',
    number: 2,
    title: '2. Boats and Streams',
    shortTitle: 'Boats & Streams',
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
BOATS AND STREAMS
Quantitative Aptitude · Advanced Problems II
Downstream (u + v) • Upstream (u − v) • Still-Water Speed • Time Ratio (n+1):(n−1) • Round-Trip Formula
:::

### **1. Concept Explanation**

Boats and Streams problems apply Speed, Time and Distance to a boat moving in flowing water. The stream either helps or opposes the boat.

#### **KEY TERMS**

- **Still water:** water with no current.
- **Speed of the boat in still water (*u*):** the speed the boat would have if the water were not flowing.
- **Speed of the stream (*v*):** the speed of the water current.
- **Downstream:** moving in the direction of the current.
- **Upstream:** moving against the current.

#### **KEY IDEAS**

1. **Downstream speed (*D*) = *u + v*.** The stream adds to the boat's speed.
2. **Upstream speed (*U*) = *u − v*.** The stream subtracts from it. For the boat to move upstream, *u* must be greater than *v*.
3. **Distance = Speed × Time** still holds, but you must use the correct effective speed (*D* or *U*).
4. **For the same distance,** time and speed are inversely proportional.
5. **The same method applies to swimmers, and to a person walking on a moving walkway.**

#### **METHOD**

1. Identify whether each leg is downstream or upstream.
2. Write the effective speed for each leg (*u + v* or *u − v*).
3. Use \`Distance = Speed × Time\` for each leg.
4. Solve for the unknown and verify.

:::callout
Golden Rule: Always find D = u + v and U = u − v first — then u = (D + U)/2 and v = (D − U)/2 immediately follow, and the average round-trip speed is (u² − v²)/u, NEVER (D + U)/2!
:::

### **2. Important Formulas**

| Concept | Formula |
| --- | --- |
| Downstream speed | \`D = u + v\` |
| Upstream speed | \`U = u − v\` |
| Speed in still water | \`u = (D + U) / 2\` |
| Speed of the stream | \`v = (D − U) / 2\` |
| Distance, speed, time | \`Distance = Speed × Time\` |
| Time for a round trip of distance *d* each way | \`d/(u + v) + d/(u − v) = 2ud / (u² − v²)\` |
| Distance of a round trip when total time *T* is given | \`d = T(u² − v²) / (2u)\` |
| Same, using *D* and *U* | \`d = T × D × U / (D + U)\` |
| Average speed over a round trip | \`(u² − v²) / u\` |
| Upstream time is *n* times downstream time (same distance) | \`u : v = (n + 1) : (n − 1)\` |
| Ratio of times for the same distance | \`Time downstream : Time upstream = U : D\` |
| Speed of the boat relative to the bank | \`u ± v\` |
| Speed of the stream when time ratio is given | \`v = u(n − 1)/(n + 1)\` |

### **3. Shortcut Techniques and Tricks**

1. **Find *D* and *U* first.** Almost every problem reduces to finding these two speeds. Then \`u = (D + U)/2\` and \`v = (D − U)/2\`.
2. **Use the time-ratio trick.** If the upstream time is *n* times the downstream time for the same distance, then \`u : v = (n + 1) : (n − 1)\`. For *n* = 2, \`u : v = 3 : 1\`. For *n* = 3, \`u : v = 2 : 1\`.
3. **Use the round-trip distance formula.** When the total time for going and returning is given, \`d = T × D × U / (D + U)\` saves setting up the equation.
4. **Do not average the speeds.** The average speed over a round trip is \`(u² − v²)/u\`, which is always less than *u*.
5. **Keep *v* out of the still-water answer.** The stream speed matters only for downstream and upstream legs.
6. **Convert units first.** Minutes to hours, m/s to km/h (multiply by \`18/5\`).
7. **Check that *u > v*.** If your answer gives \`v ≥ u\`, the boat could not go upstream, so recheck.
8. **Use the options.** In multiple-choice questions, test candidate values of *u* and *v* against both speeds.

### **4. Seven Solved Scenario-Based Examples**

#### **Example 1: Basic Speeds**

A boat's speed in still water is 15 km/h and the stream flows at 5 km/h. Find the time to go 60 km downstream and 60 km upstream.

- \`D = 15 + 5 = 20 km/h\` and \`U = 15 − 5 = 10 km/h\`
- Time downstream = \`60 ÷ 20\` = **3 hours**
- Time upstream = \`60 ÷ 10\` = **6 hours**

#### **Example 2: Finding u and v**

A boat goes 36 km downstream in 2 hours and returns the same distance upstream in 6 hours. Find the speed of the boat in still water and the speed of the stream.

- \`D = 36 ÷ 2 = 18 km/h\` and \`U = 36 ÷ 6 = 6 km/h\`
- \`u = (18 + 6)/2\` = **12 km/h**
- \`v = (18 − 6)/2\` = **6 km/h**
- Check: \`u + v = 18\` ✓ and \`u − v = 6\` ✓

#### **Example 3: Round-Trip Time**

A boat has a still-water speed of 8 km/h and the stream flows at 2 km/h. How long does it take to go 30 km downstream and come back?

- \`D = 10 km/h\` and \`U = 6 km/h\`
- Time down = \`30 ÷ 10 = 3 h\` and time up = \`30 ÷ 6 = 5 h\`
- Total time = **8 hours**
- Formula check: \`2 × 8 × 30 ÷ (64 − 4) = 480 ÷ 60 = 8\` ✓

#### **Example 4: Time Ratio**

A boat takes twice as long to go upstream as downstream over the same distance. If the stream flows at 4 km/h, find the boat's speed in still water.

- *n* = 2, so \`u : v = (2 + 1) : (2 − 1) = 3 : 1\`
- *v* = 4, so **u = 12 km/h**
- Check: \`D = 16\` and \`U = 8\`. The same distance takes half the time downstream ✓

#### **Example 5: Distance from Total Time**

A boat's speed in still water is 9 km/h and the stream flows at 3 km/h. It goes to a place and returns in 8 hours. How far is the place?

- \`D = 12 km/h\` and \`U = 6 km/h\`
- \`d = T × D × U / (D + U) = 8 × 12 × 6 ÷ 18\` = **32 km**
- Check: \`32/12 + 32/6 = 8/3 + 16/3 = 8 hours\` ✓

#### **Example 6: Two Legs with Different Distances**

A man rows 24 km downstream and 12 km upstream, taking 6 hours each time. Find his speed in still water and the speed of the stream.

- \`D = 24 ÷ 6 = 4 km/h\` and \`U = 12 ÷ 6 = 2 km/h\`
- \`u = (4 + 2)/2\` = **3 km/h**
- \`v = (4 − 2)/2\` = **1 km/h**

#### **Example 7: Average Speed**

A boat has a still-water speed of 10 km/h and the stream flows at 6 km/h. Find its average speed for a round trip.

- Average speed = \`(u² − v²)/u = (100 − 36)/10\` = **6.4 km/h**
- Check with \`d = 16 km\`: \`D = 16\` and \`U = 4\`, so times are 1 h and 4 h. Total 32 km in 5 h gives \`6.4 km/h\` ✓

### **5. Common Mistakes and Tips**

#### **Common Mistakes**

- Using the boat's still-water speed directly when the stream is present.
- Swapping downstream and upstream (adding when you should subtract).
- Averaging *D* and *U* to get the round-trip average speed. The correct average is \`(u² − v²)/u\`.
- Forgetting to convert minutes to hours.
- Mixing up the time ratio with the speed ratio. For the same distance they are inverse.
- Using the stream speed as the answer for *u*, or the reverse.
- Accepting an answer with \`v ≥ u\`.

#### **Tips**

- Write *D* and *U* at the very start of every problem.
- Remember: *u* is the average of *D* and *U*, and *v* is half their difference.
- Use the time-ratio trick for problems stated as "takes *n* times as long".
- Always verify by recomputing both times or both speeds.
- Treat swimmers and walkways exactly like boats.

### **6. Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq boats-and-streams|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (b) 10.5 km/h | \`D = 30 ÷ 2 = 15\`, \`U = 18 ÷ 3 = 6\`; \`u = (15 + 6)/2 = 10.5 km/h\`. |
| 2 | (b) 3 km | \`D = 9, U = 6, T = 50/60 = 5/6 h\`; \`d = (5/6) × 9 × 6 ÷ 15 = 3 km\`. |
| 3 | (c) 10 km/h | \`n = 3 ⇒ u : v = 4 : 2 = 2 : 1\`; with \`u = 20\`, \`v = 10 km/h\`. |
| 4 | (b) 3 hours | \`U = 36 ÷ 6 = 6 ⇒ u = 6 + 3 = 9 ⇒ D = 12\`; time = \`36 ÷ 12 = 3 hours\`. |
| 5 | (a) 1 km/h | \`D = 24 ÷ 4 = 6\`, \`U = 24 ÷ 6 = 4\`; \`v = (6 − 4)/2 = 1 km/h\`. |
| 6 | (b) 32/3 km/h | Average speed = \`(u² − v²)/u = (144 − 16)/12 = 128/12 = 32/3 km/h\`. |
:::

### **7. Practice Exercises with Answers**

Select the correct option for each of the 10 Boats and Streams exercises below.

:::practice-mcq boats-and-streams|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | Downstream = 14 km/h, upstream = 6 km/h | \`D = 10 + 4 = 14\`; \`U = 10 − 4 = 6\`. |
| 2 | u = 12 km/h, v = 4 km/h | \`u = (16 + 8)/2 = 12\`; \`v = (16 − 8)/2 = 4\`. |
| 3 | 3 hours | \`D = 8 + 2 = 10 km/h\`; \`30 ÷ 10 = 3 hours\`. |
| 4 | 5 hours | \`U = 8 − 2 = 6 km/h\`; \`30 ÷ 6 = 5 hours\`. |
| 5 | 5 hours | \`D = 12\`, \`U = 8\`; \`24/12 + 24/8 = 2 + 3 = 5 hours\`. |
| 6 | u = 5 km/h, v = 2 km/h | \`U = 15 ÷ 5 = 3\`, \`D = 21 ÷ 3 = 7 ⇒ u = 5, v = 2\`. |
| 7 | 6 km/h | \`n = 2 ⇒ u : v = 3 : 1\`; with \`v = 2\`, \`u = 6 km/h\`. |
| 8 | 48 km | \`D = 12, U = 8, T = 10 ⇒ d = 10 × 12 × 8 ÷ 20 = 48 km\`. |
| 9 | 3.2 km/h | Average speed = \`(25 − 9)/5 = 16/5 = 3.2 km/h\`. |
| 10 | 6 hours | \`u = 40 ÷ 5 = 8 ⇒ U = 8 − 2 = 6\`; \`36 ÷ 6 = 6 hours\`. |
:::

**END OF STUDY MATERIAL**`,
  },
  {
    id: 'pipes-and-cisterns',
    unitId: 'unit-5',
    partLabel: 'Unit 5 · Quantitative Aptitude, Advanced Problems II',
    number: 3,
    title: '3. Pipes and Cisterns',
    shortTitle: 'Pipes & Cisterns',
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
PIPES AND CISTERNS
Quantitative Aptitude · Advanced Problems II
Inlet (+1/x) & Outlet (−1/y) • LCM Capacity Method • Leaks xy/(y−x) • Staged Opening • Alternating Cycles
:::

### **1. Concept Explanation**

Pipes and Cisterns problems are an application of Time and Work. A **cistern** (tank) is filled or emptied by pipes, and the volume of the tank plays the role of the "work".

#### **KEY TERMS**

- **Inlet pipe:** a pipe that fills the cistern. Its work is positive.
- **Outlet pipe:** a pipe that empties the cistern. Its work is negative.
- **Leak:** an unintended outlet. It is treated exactly like an outlet pipe.

#### **KEY IDEAS**

1. **Rate of a pipe.** If a pipe fills a tank in *x* hours, it fills \`1/x\` of the tank in one hour.
2. **Inlets add, outlets subtract.** The net rate is the sum of the inlet rates minus the sum of the outlet rates.
3. **Time for a full tank = \`1 ÷ net rate\`.**
4. **If the net rate is negative,** the tank empties, and the time to empty is \`1 ÷ (magnitude of the net rate)\`.
5. **If the net rate is zero,** the level never changes.
6. **Pipes opened at different times** are handled by working out the part filled in each stage.

#### **METHOD**

1. Write the rate of each pipe as \`1/time\` (positive for inlets, negative for outlets).
2. Add the rates to get the net rate.
3. \`Time = 1 ÷ net rate\`, or use the part-filled method for staged problems.
4. Verify that the parts add up to 1 (a full tank).

:::callout
Golden Rule: Never add pipe times directly! Pick Capacity = LCM(times) so each pipe fills or empties integer units per hour, keep outlets negative, and verify staged fractions add up cleanly to 1!
:::

### **2. Important Formulas**

| Concept | Formula |
| --- | --- |
| Rate of an inlet filling in *x* hours | \`1/x\` per hour |
| Rate of an outlet emptying in *y* hours | \`−1/y\` per hour |
| Two inlets (*x* and *y* hours) together | Time = \`xy/(x + y)\` |
| Inlet (*x*) and outlet (*y*), with \`x < y\` | Time to fill = \`xy/(y − x)\` |
| Inlet (*x*) and outlet (*y*), with \`y < x\` | Time to empty = \`xy/(x − y)\` |
| Several pipes | Net rate = \`Σ(1/inlet) − Σ(1/outlet)\` |
| Time to fill | \`1 ÷ net rate\` |
| Part filled in *t* hours | \`t × net rate\` |
| Pipe fills in *x* hours, with a leak in *y* hours (\`y > x\`) | Leak empties a full tank in \`xy/(y − x)\` hours |
| *n* identical pipes, each filling in *x* hours | Together they take \`x/n\` hours |
| Alternate opening of A and B (1 hour each) | Work per 2-hour cycle = \`1/x + 1/y\` |
| Efficiency method | Capacity = LCM of the times; rate = \`LCM ÷ time\` |

### **3. Shortcut Techniques and Tricks**

1. **LCM (efficiency) method.** Take the LCM of all the times as the capacity. Each pipe's rate is \`LCM ÷ time\`, negative for outlets. This avoids fractions.
2. **Two-pipe shortcut.** Two inlets take \`xy/(x + y)\`. An inlet and an outlet take \`xy/(difference)\`.
3. **Leak trick.** If a pipe fills a tank in *x* hours but takes *y* hours with a leak, the leak alone empties the full tank in \`xy/(y − x)\` hours.
4. **Part-filled method.** For staged problems, find the part filled in each stage and subtract from 1 to get what remains.
5. **Alternate opening.** Find the work in one cycle, count the complete cycles, then handle the remainder separately.
6. **Sign check.** A positive net rate fills the tank, a negative net rate empties it, and zero means it never fills.
7. **Equal pipes.** *n* identical pipes take \`1/n\` of the time of one pipe.
8. **Sanity check.** Two inlets together must take less time than the faster one alone.

### **4. Seven Solved Scenario-Based Examples**

#### **Example 1: Two Inlets**

Pipe A fills a tank in 12 hours and pipe B fills it in 15 hours. How long will they take together?

- Rate = \`1/12 + 1/15 = 5/60 + 4/60 = 9/60 = 3/20\`
- Time = \`20/3\` = **6 h 40 min**
- Formula check: \`(12 × 15)/(12 + 15) = 180/27 = 20/3\` ✓

#### **Example 2: Inlet and Outlet**

A pipe fills a tank in 6 hours and an outlet empties the full tank in 8 hours. If both are opened together, how long will it take to fill the tank?

- Net rate = \`1/6 − 1/8 = 4/24 − 3/24 = 1/24\`
- **Time = 24 hours**
- Formula check: \`(6 × 8)/(8 − 6) = 24\` ✓

#### **Example 3: Three Pipes**

Pipes A and B fill a tank in 20 and 30 hours, and pipe C empties it in 40 hours. If all three are opened together, how long will the tank take to fill?

- LCM of 20, 30 and 40 = 120, so capacity = 120 units
- Rates: A = 6, B = 4, C = −3
- Net rate = \`6 + 4 − 3 = 7\` units/hour
- Time = \`120/7\` = **17 1/7 hours**

#### **Example 4: The Leak**

A pipe can fill a tank in 6 hours. Because of a leak, it takes 8 hours. How long will the leak take to empty the full tank?

- Leak rate = \`1/6 − 1/8 = 1/24\`
- **The leak empties the full tank in 24 hours.**
- Formula check: \`(6 × 8)/(8 − 6) = 24\` ✓

#### **Example 5: Pipe Closed Midway**

Pipes A and B fill a tank in 10 and 15 hours. Both are opened together, but A is closed after 4 hours. How long does the whole tank take to fill?

- Capacity = 30 units. A = 3 units/h and B = 2 units/h.
- In 4 hours, both fill \`4 × 5 = 20\` units.
- Remaining = 10 units, filled by B alone at 2 units/h, which takes 5 hours.
- Total time = \`4 + 5\` = **9 hours**
- Check: \`4/10 + 9/15 = 0.4 + 0.6 = 1\` ✓

#### **Example 6: Alternate Opening**

Pipes A and B fill a tank in 12 and 16 hours. They are opened alternately, A first, each for 1 hour. How long does the tank take to fill?

- Capacity = 48 units. A = 4 units/h and B = 3 units/h.
- One 2-hour cycle fills \`4 + 3 = 7\` units.
- After 6 cycles (12 hours): 42 units filled. Remaining = 6 units.
- In the 13th hour, A fills 4 units, leaving 2 units.
- In the 14th hour, B fills the last 2 units, taking \`2/3\` hour.
- Total time = \`13 + 2/3\` = **13 hours 40 minutes**

#### **Example 7: Zero Net Rate**

Two inlets fill a tank in 6 and 12 hours, and an outlet empties it in 4 hours. If all three are opened together, what happens?

- Net rate = \`1/6 + 1/12 − 1/4 = 2/12 + 1/12 − 3/12 = 0\`
- **The tank never fills.** Inflow exactly equals outflow, so the level stays constant.
- Always check the sign of the net rate before dividing.

### **5. Common Mistakes and Tips**

#### **Common Mistakes**

- Adding the times (\`12 + 15\`) instead of adding the rates.
- Treating an outlet as an inlet (wrong sign).
- Forgetting to take the reciprocal at the end (\`time = 1 ÷ rate\`).
- Giving a time when the net rate is negative or zero.
- Mishandling pipes closed midway. The parts must be added stage by stage.
- Ignoring the order in alternate-opening problems. The last hour may be partial.
- Mixing units (litres per minute with hours).

#### **Tips**

- Use the LCM method to avoid fractions.
- State the sign of every rate before adding.
- Use the part-filled method for staged problems.
- Verify that the parts filled add up to exactly 1.
- Sanity-check: two inlets together must take less time than the faster one alone.

### **6. Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq pipes-and-cisterns|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (b) 4 h | LCM = 60. Rates = \`6 + 5 + 4 = 15\`, so time = \`60 ÷ 15 = 4 h\`. |
| 2 | (b) 30 h | Leak time = \`(5 × 6)/(6 − 5) = 30 h\`. |
| 3 | (c) 15 h | LCM = 60. Rates = \`3 + 2 − 1 = 4\`, so time = \`60 ÷ 4 = 15 h\`. |
| 4 | (c) 15 h | A fills \`30/20 = 3/2\` over 30 h; B must empty \`1/2\` in 15 h ⇒ B opened after \`30 − 15 = 15 h\`. |
| 5 | (b) 10 h | C rate = \`(1/12 + 1/15) − 1/20 = 3/20 − 1/20 = 1/10\`, so C empties in \`10 h\`. |
| 6 | (d) 12 h | LCM = 120 (rates 5 and 3). Second runs 20 h (60 units); first supplies 60 units in \`60 ÷ 5 = 12 h\`. |
:::

### **7. Practice Exercises with Answers**

Select the correct option for each of the 10 Pipes and Cisterns exercises below.

:::practice-mcq pipes-and-cisterns|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | 4 h 48 min | \`(8 × 12)/(8 + 12) = 96/20 = 24/5 = 4 h 48 min\`. |
| 2 | 30 hours | \`(10 × 15)/(15 − 10) = 150/5 = 30 hours\`. |
| 3 | 2 h 40 min | LCM = 24 (rates 4, 3, 2; sum 9) ⇒ \`24/9 = 8/3 = 2 h 40 min\`. |
| 4 | 20 hours | \`(4 × 5)/(5 − 4) = 20 hours\`. |
| 5 | 12 hours | First 6 h fill \`7/10\`; second pipe fills \`3/10\` in 6 h ⇒ total 12 hours. |
| 6 | 10 hours | Remaining \`2/3\` takes twice the 5 h needed for \`1/3\` = 10 hours. |
| 7 | 4 h 48 min | Net rate = \`1/6 + 1/8 − 1/12 = 5/24\`; time = \`24/5 = 4 h 48 min\`. |
| 8 | 24 hours | LCM = 60 (rates 3 & 2); 5 units per 2-h cycle ⇒ 12 cycles = 24 hours. |
| 9 | 18 hours | One pipe alone takes \`12 × 3 = 36 h\`; 2 pipes take \`36 ÷ 2 = 18 hours\`. |
| 10 | 15 hours | Net empty rate = \`1/6 − 1/10 = 1/15\`; empties in 15 hours. |
:::

**END OF STUDY MATERIAL**`,
  },
  {
    id: 'allegation-and-mixtures',
    unitId: 'unit-5',
    partLabel: 'Unit 5 · Quantitative Aptitude, Advanced Problems II',
    number: 4,
    title: '4. Allegation and Mixtures',
    shortTitle: 'Allegation & Mixtures',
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
ALLEGATION AND MIXTURES
Quantitative Aptitude · Advanced Problems II
Cross Rule (D−M):(M−C) • Mean Price & CP Conversion • Anchor-Constancy Dilution • Replacement x(1−y/x)ⁿ
:::

### **1. Concept Explanation**

A **mixture** is formed by combining two or more ingredients of different quality, price or concentration. **Alligation** is a quick method for finding the ratio in which the ingredients must be mixed to get a required mean (average) value.

#### **KEY TERMS**

- **Cheaper (*C*):** the price or concentration of the lower-valued ingredient.
- **Dearer (*D*):** the price or concentration of the higher-valued ingredient.
- **Mean (*M*):** the price or concentration of the final mixture.

#### **KEY IDEAS**

1. **The mean always lies between the cheaper and the dearer value:** \`C < M < D\`.
2. **Alligation rule:** the ratio of the quantities is the ratio of the *opposite* differences.
3. **Mean price** is \`total cost ÷ total quantity\`, never the simple average of the prices unless the quantities are equal.
4. **The quantity that is not changed is your anchor.** In dilution problems, the pure ingredient stays constant while water is added.
5. **Replacement problems:** each time part of a mixture is removed and replaced, the pure content falls by the same fraction.
6. **Alligation works for anything averaged:** price, concentration, speed, profit percentage, and so on.

#### **METHOD**

1. Identify *C*, *D* and *M* (convert profit or loss to cost price if needed).
2. Apply \`(Cheaper quantity) : (Dearer quantity) = (D − M) : (M − C)\`.
3. Scale the ratio to the actual quantity given.
4. Verify by recomputing the mean.

:::callout
Golden Rule: Always convert Selling Price to Cost Price before putting M in the cross diagram! Write Cheaper (C) and Dearer (D) on top, subtract diagonally opposite from M so Qty(C) : Qty(D) = (D − M) : (M − C), and verify C < M < D.
:::

### **2. Important Formulas**

| Concept | Formula |
| --- | --- |
| Mean price of two lots | \`(q₁p₁ + q₂p₂) / (q₁ + q₂)\` |
| Alligation rule | \`Cheaper qty : Dearer qty = (D − M) : (M − C)\` |
| Cost price from selling price with profit \`p%\` | \`CP = SP × 100 / (100 + p)\` |
| Cost price from selling price with loss \`l%\` | \`CP = SP × 100 / (100 − l)\` |
| Pure water as an ingredient | Price or concentration of milk-in-water = \`0\` |
| Pure ingredient in a mixture of ratio \`a : b\` | \`a/(a + b)\` of the total |
| Water to add to change milk : water from \`a : b\` to \`c : d\` (milk fixed) | New water = \`milk × d/c\`; add \`(new water − old water)\` |
| Replacement: container of \`x\` units, \`y\` replaced, \`n\` times | Pure left = \`x(1 − y/x)ⁿ\` |
| Ratio of pure to total after \`n\` replacements | \`(1 − y/x)ⁿ\` |
| Mixing two solutions of strengths \`s₁\` and \`s₂\` to get \`m\` | \`Qty₁ : Qty₂ = (s₂ − m) : (m − s₁)\` |
| Equal quantities mixed | \`Mean = (p₁ + p₂) / 2\` |

### **3. Shortcut Techniques and Tricks**

1. **Cross method.** Write *C* and *D* on the top line and *M* in the middle. Subtract diagonally (\`D − M\` and \`M − C\`) to get the ratio directly.
2. **Check the range first.** If *M* is not between *C* and *D*, the data or the setup is wrong.
3. **Pure water is price 0** (or concentration 0%). Pure ingredient is 100%.
4. **Profit in alligation.** First convert the selling price into a cost price, then use that as *M*.
5. **Keep the constant constant.** In "add water" problems, fix the milk quantity, compute the water needed and subtract the water already there.
6. **Replacement trick.** The fraction of the original ingredient left is \`(1 − y/x)\` per operation, so multiply it *n* times.
7. **Scale the ratio last.** Find the ratio, then divide the given quantity by the matching ratio part.
8. **Equal quantities.** The mean is simply the average of the two values.
9. **Sanity check.** The ingredient closer to the mean is used in the larger quantity.

### **4. Seven Solved Scenario-Based Examples**

#### **Example 1: Mean Price**

20 kg of rice at ₹40/kg is mixed with 30 kg of rice at ₹50/kg. Find the price per kg of the mixture.

- Total cost = \`20 × 40 + 30 × 50 = 800 + 1500\` = ₹2,300
- Total quantity = 50 kg
- Mean price = \`2300 ÷ 50\` = **₹46/kg**
- The mean lies between 40 and 50 ✓

#### **Example 2: Basic Alligation**

In what ratio must rice at ₹36/kg be mixed with rice at ₹42/kg so that the mixture is worth ₹40/kg?

- *C* = 36, *D* = 42, *M* = 40
- Cheaper : Dearer = \`(42 − 40) : (40 − 36) = 2 : 4\` = **1 : 2**
- Check: \`(1 × 36 + 2 × 42)/3 = 120/3 = 40\` ✓

#### **Example 3: Adding Water**

A 60 litre mixture contains milk and water in the ratio 2 : 1. How much water must be added to make the ratio 1 : 2?

- Milk = 40 L and water = 20 L
- Milk stays 40 L. For a ratio of 1 : 2, water must be 80 L.
- Water to add = \`80 − 20\` = **60 litres**
- Check: \`40 : 80 = 1 : 2\` ✓

#### **Example 4: Replacement**

A container holds 50 litres of pure milk. 10 litres are removed and replaced with water. This is repeated once more. How much milk is left?

- Milk left = \`50 × (1 − 10/50)² = 50 × (4/5)² = 50 × 16/25\` = **32 litres**
- Step check: after the first operation, milk = 40 L. The second removal takes out \`10 × 40/50 = 8 L\` of milk, so \`40 − 8 = 32\` ✓
- Water in the container = \`50 − 32\` = 18 L

#### **Example 5: Profit on a Mixture**

A shopkeeper mixes tea at ₹300/kg and ₹400/kg in the ratio 3 : 2 and sells the mixture at ₹374/kg. Find his profit percentage.

- Cost price per kg = \`(3 × 300 + 2 × 400)/5 = (900 + 800)/5\` = ₹340
- Profit per kg = \`374 − 340\` = ₹34
- Profit % = \`34/340 × 100\` = **10%**

#### **Example 6: Concentration**

In what ratio must a 20% alcohol solution be mixed with a 50% alcohol solution to get a 30% solution?

- *C* = 20, *D* = 50, *M* = 30
- Ratio (20% : 50%) = \`(50 − 30) : (30 − 20) = 20 : 10\` = **2 : 1**
- Check: \`(2 × 20 + 1 × 50)/3 = 90/3 = 30\` ✓

#### **Example 7: Ratio from a Profit Condition**

A trader mixes sugar at ₹32/kg and ₹38/kg and sells the mixture at ₹39.60/kg, gaining 10%. Find the ratio of the two varieties.

- CP of the mixture = \`39.60 × 100/110\` = ₹36/kg, so *M* = 36
- Cheaper : Dearer = \`(38 − 36) : (36 − 32) = 2 : 4\` = **1 : 2**
- Check: \`(1 × 32 + 2 × 38)/3 = 108/3 = 36\` ✓ and \`36 × 1.10 = 39.60\` ✓

### **5. Common Mistakes and Tips**

#### **Common Mistakes**

- Subtracting in the wrong direction and swapping the ratio. The difference with the *dearer* value goes to the *cheaper* quantity.
- Using the selling price as the mean instead of converting it to the cost price.
- Taking the simple average of two prices when the quantities are unequal.
- In dilution problems, changing the milk quantity instead of keeping it fixed.
- Using \`x(1 − y/x)\` once when the operation was repeated *n* times.
- Forgetting that pure water has price 0 and concentration 0%.
- Giving the ratio in the wrong order (dearer : cheaper instead of cheaper : dearer).

#### **Tips**

- Label *C*, *D* and *M* clearly before subtracting.
- Always verify by recalculating the mean.
- Convert profit or loss to cost price first.
- State which ingredient each part of the ratio refers to.
- For replacements, track the pure ingredient only.

### **6. Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq allegation-and-mixtures|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (a) 1 : 2 | *C* = 0 (water), *D* = 12 (milk), *M* = 8. Water : milk = \`(12 − 8) : (8 − 0) = 4 : 8 = 1 : 2\`. |
| 2 | (c) 64.8 L | \`80 × (1 − 8/80)² = 80 × (9/10)² = 80 × 0.81 = 64.8 L\`. |
| 3 | (c) 15 L | Milk = 36 L, water = 9 L. For ratio 3 : 2, water = \`36 × 2/3 = 24 L\`, so add \`24 − 9 = 15 L\`. |
| 4 | (c) 20% | CP = \`(2 × 30 + 3 × 45)/5 = 195/5 = ₹39\`. Profit = \`7.80/39 × 100 = 20%\`. |
| 5 | (b) 2 : 1 | \`(40 − 30) : (30 − 25) = 10 : 5 = 2 : 1\`. Check: \`(2 × 25 + 40)/3 = 30\` ✓. |
| 6 | (a) 1 : 2 | Milk fractions: \`1/5\` (A), \`4/5\` (B), target \`3/5\`. A : B = \`(4/5 − 3/5) : (3/5 − 1/5) = 1 : 2\`. |
:::

### **7. Practice Exercises with Answers**

Select the correct option for each of the 10 Allegation and Mixtures exercises below.

:::practice-mcq allegation-and-mixtures|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | ₹75/kg | \`(5 × 60 + 15 × 80) ÷ 20 = 1500 ÷ 20 = ₹75/kg\`. |
| 2 | 1 : 2 | Sugar ₹40 : ₹55 = \`(55 − 50) : (50 − 40) = 5 : 10 = 1 : 2\`. |
| 3 | 15 litres | Initially milk = 21 L, water = 9 L. For 4 : 1, milk = \`9 × 4 = 36 L\` ⇒ add \`36 − 21 = 15 L\`. |
| 4 | 11.25 litres | \`20 × (1 − 5/20)² = 20 × (3/4)² = 20 × 9/16 = 11.25 litres\`. |
| 5 | 3 : 2 | 15% : 40% = \`(40 − 25) : (25 − 15) = 15 : 10 = 3 : 2\`. |
| 6 | 10% | CP = \`(2 × 100 + 3 × 150)/5 = ₹130\`; profit = \`₹13 ⇒ 13/130 × 100 = 10%\`. |
| 7 | 36 litres | \`64 × (1 − 16/64)² = 64 × (3/4)² = 64 × 9/16 = 36 litres\`. |
| 8 | 10 litres | Milk = 30 L, water = 20 L. For 1 : 1, water = 30 L ⇒ add \`30 − 20 = 10 litres\`. |
| 9 | 3 : 2 | CP = \`30 × 100/125 = ₹24\`. ₹20 : ₹30 = \`(30 − 24) : (24 − 20) = 6 : 4 = 3 : 2\`. |
| 10 | 10 kg | ₹50 : ₹70 = \`(70 − 55) : (55 − 50) = 3 : 1\`. With 30 kg of ₹50/kg, ₹70/kg needed = 10 kg. |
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

  // ── TOPIC 2 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 5017,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q1',
    question:
      'A boat goes 30 km downstream in 2 hours and 18 km upstream in 3 hours. Find the speed of the boat in still water.',
    options: ['9 km/h', '10.5 km/h', '12 km/h', '13.5 km/h'],
    correctAnswer: 1,
    explanation:
      'D = 30 ÷ 2 = 15 km/h and U = 18 ÷ 3 = 6 km/h. Still-water speed u = (D + U)/2 = (15 + 6)/2 = 10.5 km/h.',
  },
  {
    id: 5018,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q2',
    question:
      "A boat's still-water speed is 7.5 km/h and the stream flows at 1.5 km/h. It rows to a place and comes back in 50 minutes. How far is the place?",
    options: ['2 km', '3 km', '4 km', '5 km'],
    correctAnswer: 1,
    explanation:
      'D = 7.5 + 1.5 = 9 km/h and U = 7.5 − 1.5 = 6 km/h. Total time T = 50/60 = 5/6 h. Distance d = (5/6) × 9 × 6 ÷ (9 + 6) = 45/15 = 3 km.',
  },
  {
    id: 5019,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q3',
    question:
      "A boat takes three times as long to go upstream as downstream over the same distance. If the boat's still-water speed is 20 km/h, find the speed of the stream.",
    options: ['5 km/h', '8 km/h', '10 km/h', '12 km/h'],
    correctAnswer: 2,
    explanation:
      'For n = 3, u : v = (n + 1) : (n − 1) = 4 : 2 = 2 : 1. With u = 20 km/h, stream speed v = 10 km/h (D = 30, U = 10).',
  },
  {
    id: 5020,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q4',
    question:
      'A boat goes 36 km upstream in 6 hours. The stream flows at 3 km/h. How long will it take to go 36 km downstream?',
    options: ['2 hours', '3 hours', '4 hours', '5 hours'],
    correctAnswer: 1,
    explanation:
      'Upstream speed U = 36 ÷ 6 = 6 km/h. Hence u = 6 + 3 = 9 km/h and downstream speed D = 9 + 3 = 12 km/h. Time downstream = 36 ÷ 12 = 3 hours.',
  },
  {
    id: 5021,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q5',
    question:
      'A boat covers 24 km downstream in 4 hours and the same distance upstream in 6 hours. Find the speed of the stream.',
    options: ['1 km/h', '1.5 km/h', '2 km/h', '2.5 km/h'],
    correctAnswer: 0,
    explanation:
      'D = 24 ÷ 4 = 6 km/h and U = 24 ÷ 6 = 4 km/h. Stream speed v = (D − U)/2 = (6 − 4)/2 = 1 km/h.',
  },
  {
    id: 5022,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Advanced Placement · Q6',
    question:
      'A boat has a still-water speed of 12 km/h and the stream flows at 4 km/h. What is its average speed for a round trip?',
    options: ['10 km/h', '32/3 km/h', '11 km/h', '12 km/h'],
    correctAnswer: 1,
    explanation:
      'Round-trip average speed = (u² − v²)/u = (144 − 16)/12 = 128/12 = 32/3 km/h (≈ 10.67 km/h).',
  },

  // ── TOPIC 2 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 5023,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 1',
    question:
      "A boat's speed in still water is 10 km/h and the stream flows at 4 km/h. Find its downstream and upstream speeds.",
    options: [
      'Downstream = 12 km/h, upstream = 8 km/h',
      'Downstream = 14 km/h, upstream = 6 km/h',
      'Downstream = 16 km/h, upstream = 4 km/h',
      'Downstream = 15 km/h, upstream = 5 km/h',
    ],
    correctAnswer: 1,
    explanation:
      'Downstream D = u + v = 10 + 4 = 14 km/h and upstream U = u − v = 10 − 4 = 6 km/h.',
  },
  {
    id: 5024,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 2',
    question:
      'The downstream speed of a boat is 16 km/h and its upstream speed is 8 km/h. Find u and v.',
    options: [
      'u = 10 km/h, v = 6 km/h',
      'u = 12 km/h, v = 4 km/h',
      'u = 14 km/h, v = 2 km/h',
      'u = 8 km/h, v = 4 km/h',
    ],
    correctAnswer: 1,
    explanation:
      'u = (D + U)/2 = (16 + 8)/2 = 12 km/h and v = (D − U)/2 = (16 − 8)/2 = 4 km/h.',
  },
  {
    id: 5025,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 3',
    question:
      'A boat with still-water speed 8 km/h and stream speed 2 km/h goes 30 km downstream. How long does it take?',
    options: ['2.5 hours', '3 hours', '4 hours', '5 hours'],
    correctAnswer: 1,
    explanation: 'Downstream speed D = 8 + 2 = 10 km/h. Time = 30 ÷ 10 = 3 hours.',
  },
  {
    id: 5026,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 4',
    question:
      'A boat with still-water speed 8 km/h and stream speed 2 km/h goes 30 km upstream. How long does it take?',
    options: ['3 hours', '4 hours', '5 hours', '6 hours'],
    correctAnswer: 2,
    explanation: 'Upstream speed U = 8 − 2 = 6 km/h. Time = 30 ÷ 6 = 5 hours.',
  },
  {
    id: 5027,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 5',
    question:
      'A boat with still-water speed 10 km/h and stream speed 2 km/h goes 24 km each way. Find the total time for the round trip.',
    options: ['4 hours', '5 hours', '6 hours', '6.5 hours'],
    correctAnswer: 1,
    explanation:
      'D = 12 km/h and U = 8 km/h. Total time = 24/12 + 24/8 = 2 + 3 = 5 hours.',
  },
  {
    id: 5028,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 6',
    question:
      'A boat goes 15 km upstream in 5 hours and 21 km downstream in 3 hours. Find u and v.',
    options: [
      'u = 4 km/h, v = 1 km/h',
      'u = 5 km/h, v = 2 km/h',
      'u = 6 km/h, v = 2 km/h',
      'u = 5 km/h, v = 3 km/h',
    ],
    correctAnswer: 1,
    explanation:
      'U = 15 ÷ 5 = 3 km/h and D = 21 ÷ 3 = 7 km/h. Thus u = (7 + 3)/2 = 5 km/h and v = (7 − 3)/2 = 2 km/h.',
  },
  {
    id: 5029,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 7',
    question:
      "A boat takes twice as long upstream as downstream over the same distance. If the stream flows at 2 km/h, find the boat's still-water speed.",
    options: ['4 km/h', '6 km/h', '8 km/h', '10 km/h'],
    correctAnswer: 1,
    explanation:
      'For n = 2, u : v = (2 + 1) : (2 − 1) = 3 : 1. Given v = 2 km/h, still-water speed u = 3 × 2 = 6 km/h.',
  },
  {
    id: 5030,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 8',
    question:
      'A man rows at 10 km/h in still water and the stream flows at 2 km/h. He goes to a place and returns in 10 hours. How far is the place?',
    options: ['40 km', '45 km', '48 km', '50 km'],
    correctAnswer: 2,
    explanation:
      'D = 12 km/h, U = 8 km/h, T = 10 h. Using d = T × D × U / (D + U) = 10 × 12 × 8 ÷ 20 = 48 km (48/12 + 48/8 = 4 + 6 = 10 h).',
  },
  {
    id: 5031,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 9',
    question:
      'Find the average speed for a round trip if u = 5 km/h and v = 3 km/h.',
    options: ['3 km/h', '3.2 km/h', '3.5 km/h', '4 km/h'],
    correctAnswer: 1,
    explanation:
      'Round-trip average speed = (u² − v²)/u = (25 − 9)/5 = 16/5 = 3.2 km/h.',
  },
  {
    id: 5032,
    unitId: 'unit-5',
    topicId: 'boats-and-streams',
    topicNumber: 2,
    topicTag: 'Unit 5 · Practice Exercises · Ex 10',
    question:
      'A boat covers 40 km in 5 hours in still water. The stream flows at 2 km/h. How long will it take to go 36 km upstream?',
    options: ['4.5 hours', '5 hours', '6 hours', '7.2 hours'],
    correctAnswer: 2,
    explanation:
      'Still-water speed u = 40 ÷ 5 = 8 km/h. Upstream speed U = 8 − 2 = 6 km/h. Time = 36 ÷ 6 = 6 hours.',
  },

  // ── TOPIC 3 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 5033,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q1',
    question:
      'Pipes A, B and C can fill a tank in 10, 12 and 15 hours. All three are opened together. How long will they take to fill the tank?',
    options: ['3 h', '4 h', '5 h', '6 h'],
    correctAnswer: 1,
    explanation:
      'Taking Capacity = LCM(10, 12, 15) = 60 units, rates are A = 6, B = 5, C = 4. Total rate = 15 units/h, so time = 60 ÷ 15 = 4 h.',
  },
  {
    id: 5034,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q2',
    question:
      'A tank is filled by a pipe in 5 hours. Because of a leak at the bottom, it takes 6 hours. If the tank is full, how long will the leak take to empty it?',
    options: ['24 h', '30 h', '36 h', '40 h'],
    correctAnswer: 1,
    explanation:
      'Using the leak shortcut xy/(y − x) = (5 × 6)/(6 − 5) = 30 hours.',
  },
  {
    id: 5035,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q3',
    question:
      'Two pipes can fill a tank in 20 and 30 hours. A third pipe can empty it in 60 hours. If all three are opened together, how long will the tank take to fill?',
    options: ['10 h', '12 h', '15 h', '20 h'],
    correctAnswer: 2,
    explanation:
      'Using Capacity = LCM(20, 30, 60) = 60 units, rates are 3 + 2 − 1 = 4 units/h. Time = 60 ÷ 4 = 15 h.',
  },
  {
    id: 5036,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q4',
    question:
      'Pipe A fills a tank in 20 hours and pipe B empties it in 30 hours. A is opened first. After how many hours should B be opened so that the tank fills in exactly 30 hours?',
    options: ['6 h', '8 h', '15 h', '12 h'],
    correctAnswer: 2,
    explanation:
      'A runs all 30 hours and fills 30/20 = 3/2 of the tank. Pipe B must empty the extra 1/2, taking (1/2) ÷ (1/30) = 15 hours, so B opens after 30 − 15 = 15 h.',
  },
  {
    id: 5037,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q5',
    question:
      'A cistern has two inlets, A and B, filling it in 12 and 15 hours. A third pipe C empties it. When all are opened, the cistern fills in 20 hours. How long does C alone take to empty the full cistern?',
    options: ['8 h', '10 h', '12 h', '15 h'],
    correctAnswer: 1,
    explanation:
      'Combined inlet rate = 1/12 + 1/15 = 9/60 = 3/20. Since net rate = 1/20, C empties at 3/20 − 1/20 = 2/20 = 1/10 per hour ⇒ 10 h.',
  },
  {
    id: 5038,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Advanced Placement · Q6',
    question:
      'Two pipes fill a tank in 24 and 40 hours. Both are opened together, but the first is closed after some time and the tank is full in 20 hours in total. After how many hours was the first pipe closed?',
    options: ['6 h', '8 h', '10 h', '12 h'],
    correctAnswer: 3,
    explanation:
      'Capacity = LCM(24, 40) = 120 units (rates 5 and 3). The second runs all 20 h (20 × 3 = 60 units). First supplies remaining 60 units in 60 ÷ 5 = 12 h.',
  },

  // ── TOPIC 3 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 5039,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 1',
    question:
      'A pipe fills a tank in 8 hours and another fills it in 12 hours. How long will both take together?',
    options: ['4 h 20 min', '4 h 48 min', '5 h 12 min', '6 h'],
    correctAnswer: 1,
    explanation:
      'Together time = (8 × 12)/(8 + 12) = 96/20 = 24/5 hours = 4 h 48 min.',
  },
  {
    id: 5040,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 2',
    question:
      'An inlet fills a tank in 10 hours and an outlet empties it in 15 hours. How long to fill with both open?',
    options: ['20 hours', '25 hours', '30 hours', '35 hours'],
    correctAnswer: 2,
    explanation:
      'Net rate = 1/10 − 1/15 = 1/30 per hour (or (10 × 15)/(15 − 10) = 30), so the tank fills in 30 hours.',
  },
  {
    id: 5041,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 3',
    question:
      'Pipes A, B and C fill a tank in 6, 8 and 12 hours. Find the time with all three open.',
    options: ['2 h 20 min', '2 h 40 min', '3 h', '3 h 20 min'],
    correctAnswer: 1,
    explanation:
      'Capacity = LCM(6, 8, 12) = 24 units; rates = 4 + 3 + 2 = 9 units/h. Time = 24/9 = 8/3 hours = 2 h 40 min.',
  },
  {
    id: 5042,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 4',
    question:
      'A pipe fills a tank in 4 hours. Due to a leak, it takes 5 hours. How long will the leak take to empty the full tank?',
    options: ['15 hours', '18 hours', '20 hours', '24 hours'],
    correctAnswer: 2,
    explanation:
      'Leak empty time = xy/(y − x) = (4 × 5)/(5 − 4) = 20 hours.',
  },
  {
    id: 5043,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 5',
    question:
      'Two pipes fill a tank in 15 and 20 hours. Both are opened, and the first is closed after 6 hours. Find the total time to fill the tank.',
    options: ['10 hours', '12 hours', '14 hours', '15 hours'],
    correctAnswer: 1,
    explanation:
      'Capacity = 60 units (rates 4 and 3). First 6 h together = 6 × 7 = 42 units. Remaining 18 units take second pipe 18 ÷ 3 = 6 hours. Total = 6 + 6 = 12 hours.',
  },
  {
    id: 5044,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 6',
    question:
      'A pipe fills 1/3 of a tank in 5 hours. How long will it take to fill the rest?',
    options: ['8 hours', '10 hours', '12 hours', '15 hours'],
    correctAnswer: 1,
    explanation:
      'Remaining fraction is 2/3, which is twice 1/3. Since 1/3 takes 5 hours, the rest takes 2 × 5 = 10 hours.',
  },
  {
    id: 5045,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 7',
    question:
      'Two inlets fill a tank in 6 and 8 hours, and an outlet empties it in 12 hours. How long will it take with all three open?',
    options: ['4 h 15 min', '4 h 30 min', '4 h 48 min', '5 h 20 min'],
    correctAnswer: 2,
    explanation:
      'Net rate = 1/6 + 1/8 − 1/12 = (4 + 3 − 2)/24 = 5/24 per hour. Time = 24/5 = 4 h 48 min.',
  },
  {
    id: 5046,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 8',
    question:
      'Pipes A and B fill a tank in 20 and 30 hours. They are opened alternately for 1 hour each, starting with A. Find the time to fill the tank.',
    options: ['22 hours', '23 hours', '24 hours', '25 hours'],
    correctAnswer: 2,
    explanation:
      'Capacity = 60 units (A = 3, B = 2). Each 2-hour cycle fills 5 units, so 12 complete cycles take 12 × 2 = 24 hours.',
  },
  {
    id: 5047,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 9',
    question:
      'Three identical pipes fill a tank in 12 hours. How long would 2 of these pipes take?',
    options: ['15 hours', '16 hours', '18 hours', '24 hours'],
    correctAnswer: 2,
    explanation:
      'One pipe alone takes 3 × 12 = 36 hours. Two identical pipes together take 36 ÷ 2 = 18 hours.',
  },
  {
    id: 5048,
    unitId: 'unit-5',
    topicId: 'pipes-and-cisterns',
    topicNumber: 3,
    topicTag: 'Unit 5 · Practice Exercises · Ex 10',
    question:
      'A pipe fills a tank in 10 hours and another empties it in 6 hours. If the tank is full and both are opened, how long will it take to empty?',
    options: ['12 hours', '15 hours', '16 hours', '18 hours'],
    correctAnswer: 1,
    explanation:
      'Net emptying rate = 1/6 − 1/10 = (5 − 3)/30 = 2/30 = 1/15 per hour, so the full tank empties in 15 hours.',
  },

  // ── TOPIC 4 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 5049,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q1',
    question:
      'In what ratio must water be mixed with milk costing ₹12 per litre to get a mixture worth ₹8 per litre? (water : milk)',
    options: ['1 : 2', '2 : 1', '1 : 3', '3 : 1'],
    correctAnswer: 0,
    explanation:
      'Take C = 0 (water), D = 12 (milk), M = 8. By alligation, Water : Milk = (12 − 8) : (8 − 0) = 4 : 8 = 1 : 2.',
  },
  {
    id: 5050,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q2',
    question:
      'A vessel contains 80 litres of pure milk. 8 litres are removed and replaced with water, and the process is repeated once more. How much milk is left?',
    options: ['62.4 L', '64 L', '64.8 L', '66 L'],
    correctAnswer: 2,
    explanation:
      'Repeated replacement (n = 2): Milk left = 80 × (1 − 8/80)² = 80 × (9/10)² = 80 × 0.81 = 64.8 L.',
  },
  {
    id: 5051,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q3',
    question:
      'A mixture of 45 litres contains milk and water in the ratio 4 : 1. How much water must be added to make the ratio 3 : 2?',
    options: ['10 L', '12 L', '15 L', '18 L'],
    correctAnswer: 2,
    explanation:
      'Milk = 45 × 4/5 = 36 L and water = 9 L. Keeping milk constant at 36 L, new water for 3 : 2 is 36 × 2/3 = 24 L, so add 24 − 9 = 15 L.',
  },
  {
    id: 5052,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q4',
    question:
      'Rice at ₹30/kg and ₹45/kg is mixed in the ratio 2 : 3 and sold at ₹46.80/kg. Find the profit percentage.',
    options: ['10%', '15%', '20%', '25%'],
    correctAnswer: 2,
    explanation:
      'Mean CP = (2 × 30 + 3 × 45)/5 = 195/5 = ₹39/kg. Profit = 46.80 − 39 = ₹7.80, so Profit % = (7.80/39) × 100 = 20%.',
  },
  {
    id: 5053,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q5',
    question:
      'In what ratio must a 25% acid solution be mixed with a 40% acid solution to get a 30% solution? (25% : 40%)',
    options: ['1 : 2', '2 : 1', '3 : 2', '1 : 1'],
    correctAnswer: 1,
    explanation:
      'By alligation: (40 − 30) : (30 − 25) = 10 : 5 = 2 : 1. Check: (2 × 25 + 40)/3 = 30%.',
  },
  {
    id: 5054,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Advanced Placement · Q6',
    question:
      'Vessel A has milk and water in the ratio 1 : 4 and vessel B has them in the ratio 4 : 1. In what ratio must the contents of A and B be mixed to get milk and water in the ratio 3 : 2? (A : B)',
    options: ['1 : 2', '2 : 1', '1 : 1', '3 : 2'],
    correctAnswer: 0,
    explanation:
      'Milk fractions are 1/5 (A), 4/5 (B) and target 3/5. A : B = (4/5 − 3/5) : (3/5 − 1/5) = 1/5 : 2/5 = 1 : 2.',
  },

  // ── TOPIC 4 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 5055,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 1',
    question:
      'Find the mean price when 5 kg at ₹60/kg is mixed with 15 kg at ₹80/kg.',
    options: ['₹70/kg', '₹72/kg', '₹75/kg', '₹78/kg'],
    correctAnswer: 2,
    explanation:
      'Mean price = (5 × 60 + 15 × 80) ÷ (5 + 15) = (300 + 1200) ÷ 20 = 1500 ÷ 20 = ₹75/kg.',
  },
  {
    id: 5056,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 2',
    question:
      'In what ratio must sugar at ₹40/kg be mixed with sugar at ₹55/kg to get a mixture worth ₹50/kg?',
    options: ['1 : 2', '2 : 1', '1 : 3', '2 : 3'],
    correctAnswer: 0,
    explanation:
      'Cheaper (₹40) : Dearer (₹55) = (55 − 50) : (50 − 40) = 5 : 10 = 1 : 2.',
  },
  {
    id: 5057,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 3',
    question:
      'A 30 litre mixture contains milk and water in the ratio 7 : 3. How much milk must be added to make the ratio 4 : 1?',
    options: ['10 litres', '12 litres', '15 litres', '18 litres'],
    correctAnswer: 2,
    explanation:
      'Initially milk = 21 L and water = 9 L. Water stays constant at 9 L; for 4 : 1, milk must be 9 × 4 = 36 L ⇒ add 36 − 21 = 15 litres.',
  },
  {
    id: 5058,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 4',
    question:
      'A vessel contains 20 litres of pure milk. 5 litres are removed and replaced with water, and this is repeated once more. How much milk is left?',
    options: ['10 litres', '11.25 litres', '12.5 litres', '13.5 litres'],
    correctAnswer: 1,
    explanation:
      'Milk left = 20 × (1 − 5/20)² = 20 × (3/4)² = 20 × 9/16 = 11.25 litres.',
  },
  {
    id: 5059,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 5',
    question:
      'In what ratio must a 15% solution be mixed with a 40% solution to get a 25% solution? (15% : 40%)',
    options: ['2 : 3', '3 : 2', '3 : 5', '5 : 3'],
    correctAnswer: 1,
    explanation:
      'By alligation: (40 − 25) : (25 − 15) = 15 : 10 = 3 : 2.',
  },
  {
    id: 5060,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 6',
    question:
      'Tea at ₹100/kg and ₹150/kg is mixed in the ratio 2 : 3 and sold at ₹143/kg. Find the profit percentage.',
    options: ['8%', '10%', '12%', '15%'],
    correctAnswer: 1,
    explanation:
      'Mean CP = (2 × 100 + 3 × 150)/5 = 650/5 = ₹130/kg. Profit = 143 − 130 = ₹13, so Profit % = 13/130 × 100 = 10%.',
  },
  {
    id: 5061,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 7',
    question:
      'A container holds 64 litres of milk. 16 litres are replaced with water, and this is repeated once more. How much milk is left?',
    options: ['32 litres', '36 litres', '40 litres', '42 litres'],
    correctAnswer: 1,
    explanation:
      'Milk left = 64 × (1 − 16/64)² = 64 × (3/4)² = 64 × 9/16 = 36 litres.',
  },
  {
    id: 5062,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 8',
    question:
      'A 50 litre mixture has milk and water in the ratio 3 : 2. How much water must be added to make the ratio 1 : 1?',
    options: ['5 litres', '8 litres', '10 litres', '15 litres'],
    correctAnswer: 2,
    explanation:
      'Milk = 30 L and water = 20 L. Keeping milk constant at 30 L, a 1 : 1 ratio needs 30 L water ⇒ add 30 − 20 = 10 litres.',
  },
  {
    id: 5063,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 9',
    question:
      'A trader mixes grain at ₹20/kg and ₹30/kg and sells it at ₹30/kg, gaining 25%. In what ratio were they mixed? (₹20 : ₹30)',
    options: ['2 : 3', '3 : 2', '1 : 2', '4 : 3'],
    correctAnswer: 1,
    explanation:
      'First convert SP to CP: CP = 30 × 100/125 = ₹24/kg. Cheaper : Dearer = (30 − 24) : (24 − 20) = 6 : 4 = 3 : 2.',
  },
  {
    id: 5064,
    unitId: 'unit-5',
    topicId: 'allegation-and-mixtures',
    topicNumber: 4,
    topicTag: 'Unit 5 · Practice Exercises · Ex 10',
    question:
      'How many kg of rice at ₹70/kg must be mixed with 30 kg of rice at ₹50/kg to get a mixture worth ₹55/kg?',
    options: ['10 kg', '12 kg', '15 kg', '20 kg'],
    correctAnswer: 0,
    explanation:
      'Qty(₹50) : Qty(₹70) = (70 − 55) : (55 − 50) = 15 : 5 = 3 : 1. Since 3 parts = 30 kg, 1 part of ₹70/kg rice = 10 kg.',
  },
];
