import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT1_INDUCTIVE_TOPICS: MasteryTopic[] = [
  {
    id: 'coding-patterns-series',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 7,
    title: '7. Coding Patterns and Number Series',
    shortTitle: 'Coding Patterns & Number Series',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('7.1 What is tested'),
      makeSubTopic('7.2 The catalogue of series rules'),
      makeSubTopic('7.3 The attack plan'),
      makeSubTopic('7.4 Seven worked examples'),
      makeSubTopic('7.5 Tricks and tips'),
      makeSubTopic('7.6 Common traps'),
    ],
    markdown: `## **7. Coding Patterns and Number Series**

**Inductive reasoning** is about **spotting the rule from examples**. You are shown a sequence, a pattern or a set of items and must work out what comes next, what does not belong or what is missing. The key skill is to test hypotheses quickly: try the simplest rule first (add, multiply, square), then move to combined rules.

### **7.1 What is tested**

A series of numbers follows a hidden rule. You must find the missing term, the wrong term or the next term. Coding patterns are a close cousin: a few input-output pairs are given and you must find the rule that connects them.

### **7.2 The catalogue of series rules**

| Rule | Example | Next terms |
| --- | --- | --- |
| Arithmetic progression (constant difference) | 4, 9, 14, 19 | 24, 29 |
| Geometric progression (constant ratio) | 3, 6, 12, 24 | 48, 96 |
| Second difference constant | 2, 6, 12, 20, 30 | 42, 56 |
| Squares / cubes | 1, 4, 9, 16 / 1, 8, 27, 64 | 25 / 125 |
| Squares ± constant | 2, 5, 10, 17 (n²+1) | 26 |
| Primes | 2, 3, 5, 7, 11 | 13, 17 |
| Fibonacci type (sum of previous two) | 1, 2, 3, 5, 8, 13 | 21, 34 |
| ×a + b | 5, 11, 23, 47 (×2+1) | 95 |
| Alternating (two interleaved series) | 2, 5, 4, 10, 8, 20 | 16 |
| n(n+1), n(n−1), n³±n | 2, 6, 12, 20 | 30 |
| Multiplying by increasing numbers | 1, 2, 6, 24, 120 (×1,×2,×3,×4,×5) | 720 |

### **7.3 The attack plan**

1. **Look at the differences** between consecutive terms. If constant, it is an AP. If the differences themselves form a pattern, go to second differences.
2. **Look at the ratios.** If constant, it is a GP. If the ratios increase by 1, it is a factorial-type series.
3. **Compare with squares, cubes and primes.** Memorise squares to 30 and cubes to 15 so that matches jump out.
4. **Check for two interleaved series** if the terms zig-zag in size.
5. **Try ×a + b** when the series roughly doubles or triples with a small constant added.
6. **For wrong-number series**, find the pattern from the clean terms and replace the one that breaks it.

### **7.4 Seven worked examples**

**Example 1 (GP).** Find the next term: 3, 6, 12, 24, ?

*Solution.* Ratio = 2 each time. 24 × 2 = **48**.

Answer: 48

**Example 2 (second difference).** 2, 6, 12, 20, 30, ?

*Solution.* Differences: 4, 6, 8, 10. These increase by 2, so the next difference is 12. 30 + 12 = **42**. (Also n(n+1): 1×2, 2×3, ... 6×7 = 42.)

Answer: 42

**Example 3 (cubes).** 1, 8, 27, 64, ?

*Solution.* 1³, 2³, 3³, 4³, so the next is 5³ = **125**.

Answer: 125

**Example 4 (×a + b).** 5, 11, 23, 47, ?

*Solution.* 5×2+1 = 11, 11×2+1 = 23, 23×2+1 = 47, so 47×2+1 = **95**.

Answer: 95

**Example 5 (alternating series).** 2, 5, 4, 10, 8, 20, ?

*Solution.* Odd positions: 2, 4, 8 (doubling). Even positions: 5, 10, 20 (doubling). The 7th term continues the odd series: 8 × 2 = **16**.

Answer: 16

**Example 6 (wrong number).** 2, 3, 5, 7, 11, 14, 17. Find the wrong term.

*Solution.* The terms are consecutive primes: 2, 3, 5, 7, 11, 13, 17. The wrong term is **14** (it should be 13).

Answer: 14 (should be 13)

**Example 7 (coding pattern).** If 3 → 10, 4 → 17, 5 → 26, what does 6 map to?

*Solution.* 3²+1 = 10, 4²+1 = 17, 5²+1 = 26. So 6²+1 = **37**.

Answer: 37

### **7.5 Tricks and tips**

- **Growth speed tells you the rule:** slow growth suggests addition, doubling suggests ×2 or ×2+k, rapid growth suggests squares, cubes or factorials.
- **Write terms of squares and cubes alongside the series.** Many series are n² ± n or n³ ± n.
- **Wrap-up check:** apply the discovered rule to the first term. If it reproduces *all* the given terms, you have the correct rule.
- **Fractions and decimals:** convert them to a common form before looking for the pattern.
- **Mixed operations:** differences like +1, +2, +4, +8 point to powers of 2.

### **7.6 Common traps**

- Accepting the first rule that fits only the first two or three terms.
- Ignoring interleaved patterns when the series zigzags.
- Arithmetic slips with larger squares and cubes.`,
  },
  {
    id: 'pattern-recognition',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 8,
    title: '8. Pattern Recognition',
    shortTitle: 'Pattern Recognition',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('8.1 What is tested'),
      makeSubTopic('8.2 Common pattern families'),
      makeSubTopic('8.3 Seven worked examples'),
      makeSubTopic('8.4 Mirror and water images: quick rules'),
      makeSubTopic('8.5 Tricks and tips'),
    ],
    markdown: `## **8. Pattern Recognition**

### **8.1 What is tested**

You see numbers, letters or figures arranged in a grid, triangle, circle or sequence and must find the relationship that links the elements. In printed exams the patterns are drawn; here we describe them in words, using the same logic.

### **8.2 Common pattern families**

- **Row-wise and column-wise relations in matrices:** the third element is the sum, product, square sum or difference of the first two.
- **Triangle and circle patterns:** the apex or the centre is a function of the surrounding numbers.
- **Rotation and reflection:** an object turns by a fixed angle at each step.
- **Growth patterns:** dots or squares increase by a rule (triangular numbers 1, 3, 6, 10, 15).
- **Mirror and water images:** a mirror image reverses left and right; a water image reverses top and bottom.

### **8.3 Seven worked examples**

**Example 1 (row product).** Rows: (2, 3, 6), (4, 5, 20), (6, 7, ?).

*Solution.* 2×3 = 6, 4×5 = 20, so 6×7 = **42**.

Answer: 42

**Example 2 (squares).** Rows: (3, 4, 25), (5, 12, 169), (6, 8, ?).

*Solution.* 3²+4² = 25, 5²+12² = 169. So 6²+8² = 36+64 = **100**.

Answer: 100

**Example 3 (triangles).** Triangle 1 has top 8 and bottom numbers 3 and 5. Triangle 2 has top 11 and bottom 4 and 7. Triangle 3 has bottom 6 and 9. Find the top.

*Solution.* Top = sum of bottom numbers: 3+5 = 8, 4+7 = 11. So 6+9 = **15**.

Answer: 15

**Example 4 (consecutive products).** 12 (3, 4), 30 (5, 6), ? (7, 8).

*Solution.* 3×4 = 12, 5×6 = 30. 7×8 = **56**.

Answer: 56

**Example 5 (letter pairs).** AZ, BY, CX, ?

*Solution.* The first letter moves forward (A, B, C, D) and the second moves backward (Z, Y, X, W). The next is **DW**.

Answer: DW

**Example 6 (rotation).** An arrow points North. At every step it rotates 135° clockwise. In which direction does it point after 3 steps?

*Solution.* Total rotation = 3 × 135° = 405°. Subtract 360°: 45° clockwise from North, which is **North-East**.

Answer: North-East

**Example 7 (growth pattern).** Pattern of dots: 1, 3, 6, 10, 15, ?

*Solution.* Differences 2, 3, 4, 5 (next 6). So 15 + 6 = **21**. These are triangular numbers n(n+1)/2.

Answer: 21

### **8.4 Mirror and water images: quick rules**

- **Mirror image of a clock time:** subtract the time from **11:60**. Example: mirror image of 4:15 is 11:60 − 4:15 = **7:45**.
- **Mirror image of letters and words:** the order of characters reverses and each letter is flipped left-to-right. Symmetric letters **(A, H, I, M, O, T, U, V, W, X, Y)** look the same.
- **Water image:** the figure is flipped top-to-bottom. Letters symmetric about the horizontal axis **(B, C, D, E, H, I, K, O, X)** stay unchanged.

### **8.5 Tricks and tips**

- Test **row-wise, column-wise and diagonal relations** in that order for every matrix.
- Check **simple operations first** (sum, product, difference), then squares and cubes, then combinations (a² + b, a × b − a).
- For **circle problems**, check whether opposite numbers or adjacent numbers are related.
- **Rotation questions:** reduce the total rotation modulo 360° (or 8 steps of 45°).`,
  },
  {
    id: 'analytical-classification',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 9,
    title: '9. Analytical and Classification Pattern Recognition',
    shortTitle: 'Analytical & Classification',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('9.1 What is tested'),
      makeSubTopic('9.2 Types'),
      makeSubTopic('9.3 Seven worked examples'),
      makeSubTopic('9.4 Tricks and tips'),
      makeSubTopic('9.5 Common traps'),
    ],
    markdown: `## **9. Analytical and Classification Pattern Recognition**

### **9.1 What is tested**

These questions ask you to classify items by a common property (**odd one out**), to find **analogies** (A is to B as C is to ?) or to identify which element does not follow the group pattern. They test conceptual thinking more than calculation.

### **9.2 Types**

- **Odd one out (classification):** all but one share a property.
- **Analogy:** the relationship in the first pair must be copied to the second pair. Common relations: object-function, part-whole, cause-effect, worker-tool, number-square or cube, letter-shift.
- **Odd pair or odd number-group.**
- **Series classification:** which term does not belong?

### **9.3 Seven worked examples**

**Example 1 (numbers).** Find the odd one out: 3, 5, 7, 9, 11.

*Solution.* 3, 5, 7 and 11 are prime. **9** is composite (3 × 3).

Answer: 9

**Example 2 (words).** Find the odd one out: Apple, Mango, Potato, Banana.

*Solution.* Apple, mango and banana are fruits. **Potato** is a vegetable (a tuber).

Answer: Potato

**Example 3 (word analogy).** Book : Library :: Painting : ?

*Solution.* A book is stored in a library. A painting is displayed in an **art gallery (or museum)**.

Answer: Art gallery / Museum

**Example 4 (number analogy).** 6 : 36 :: 7 : ?

*Solution.* 6² = 36, so 7² = **49**.

Answer: 49

**Example 5 (letter analogy).** ACE : BDF :: GIK : ?

*Solution.* Each letter moves forward by 1: G→H, I→J, K→L.

Answer: HJL

**Example 6 (classification).** Odd one out: 16, 25, 36, 48, 49.

*Solution.* 16 = 4², 25 = 5², 36 = 6², 49 = 7². **48** is not a perfect square.

Answer: 48

**Example 7 (odd pair).** Which pair is different: 8:64, 5:25, 9:81, 4:20?

*Solution.* In 8:64, 5:25 and 9:81, the second number is the square of the first. In 4:20, 4² = 16, not 20 (the second is 4 × 5). **4:20** is the odd pair.

Answer: 4:20

### **9.4 Tricks and tips**

- **State the relationship in one sentence** before you look at the options: "A is the place where B is kept".
- **Check both directions of the relationship** (worker : tool and tool : worker are different).
- **For number groups, test:** parity (even/odd), primes, squares, multiples, digit sum.
- **For word classification, test** category, function, material and origin.
- **Eliminate options with the wrong grammatical category** (noun vs verb) at once.

### **9.5 Common traps**

- Choosing an option that fits a surface similarity but not the exact relationship.
- Ignoring digit-level properties (for example, digit sum or reversed digits).
- Forgetting that more than one classification may exist; pick the one that isolates a single item.`,
  },
  {
    id: 'alphabetic-reasoning',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 10,
    title: '10. Alphabetic Reasoning',
    shortTitle: 'Alphabetic Reasoning',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('10.1 What is tested'),
      makeSubTopic('10.2 Essential tools'),
      makeSubTopic('10.3 Seven worked examples'),
      makeSubTopic('10.4 Tricks and tips'),
      makeSubTopic('10.5 Common traps'),
    ],
    markdown: `## **10. Alphabetic Reasoning**

### **10.1 What is tested**

Questions use the position of letters in the alphabet to build series, ask for the letter at a given shift, or test rearrangement of letters of a word.

### **10.2 Essential tools**

- **Position table:** A=1 ... Z=26. Opposite letter = 27 − position.
- **Left-right position:** the *n*th letter from the right = **(27 − n)**th letter from the left.
- **EJOTY landmarks:** E5, J10, O15, T20, Y25.
- **Vowels:** A, E, I, O, U.
- **Letter series types:** constant shift, alternating shift, progressive shift (+1, +2, +3 ...), two interleaved series.

### **10.3 Seven worked examples**

**Example 1 (two-direction series).** AZ, CX, EV, GT, ?

*Solution.* First letters: A, C, E, G (+2). Second letters: Z, X, V, T (−2). Next: I and R.

Answer: IR

**Example 2 (counting in the alphabet).** Which letter is the 7th to the right of the 12th letter from the left?

*Solution.* The 12th letter is L. Moving 7 places right: 12 + 7 = 19, which is **S**.

Answer: S

**Example 3 (left and right).** Which letter is 5th to the left of the 10th letter from the right of the alphabet?

*Solution.* 10th from the right = position 27 − 10 = 17 = Q. 5th to the left of Q = position 12 = **L**.

Answer: L

**Example 4 (reverse pairs).** ZA, YB, XC, WD, ?

*Solution.* The first letter decreases (Z, Y, X, W, V) and the second increases (A, B, C, D, E).

Answer: VE

**Example 5 (progressive shift).** B, D, G, K, P, ?

*Solution.* Positions 2, 4, 7, 11, 16. Differences: 2, 3, 4, 5. The next is +6, giving 22, which is **V**.

Answer: V

**Example 6 (rearrangement).** In the word PLANET, if letters are arranged alphabetically, how many letters keep their original positions?

*Solution.* Original: P L A N E T. Alphabetical: A E L N P T. Compare by position: P/A, L/E, A/L, **N/N**, E/P, **T/T**. The 4th (N) and 6th (T) match.

Answer: 2 letters (N and T)

**Example 7 (grouped series).** AB, DE, GH, JK, ?

*Solution.* The first letters A, D, G, J go up by 3, so the next is M. Each group is two consecutive letters: **MN**.

Answer: MN

### **10.4 Tricks and tips**

- **Convert letters to numbers** for any series and use the number series tools (differences, ratios).
- **Remember the complement rule (27 − p)** for "from the right" questions.
- **Use landmarks.** To find the 18th letter, count back 8 from Z or use T(20) minus 2 = R.
- **For "how many pairs" questions**, write the word, mark each letter's alphabet position and test each adjacent pair systematically.
- **For vowel/consonant questions**, mark vowels first; the problem often reduces to counting.

### **10.5 Common traps**

- Mixing "from the left" and "from the right" in the alphabet.
- Forgetting that wrapping beyond Z requires subtracting 26.
- Counting the starting letter itself when counting positions.`,
  },
  {
    id: 'logical-word-sequence',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 11,
    title: '11. Logical Word Sequence',
    shortTitle: 'Logical Word Sequence',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('11.1 What is tested'),
      makeSubTopic('11.2 Ordering principles'),
      makeSubTopic('11.3 Seven worked examples'),
      makeSubTopic('11.4 Tricks and tips'),
    ],
    markdown: `## **11. Logical Word Sequence**

### **11.1 What is tested**

You are given a list of words (often numbered) and must arrange them in the most meaningful or logical order. The ordering principle may be natural sequence, size, time, process or dictionary order.

### **11.2 Ordering principles**

- **Natural or life-cycle order:** seed → sapling → plant → flower → fruit.
- **Increasing or decreasing size, quantity or value.**
- **Time-based:** second, minute, hour, day, week, month, year.
- **Process or workflow:** browse → select → order → pay → deliver.
- **Dictionary order:** compare letter by letter from the left; a shorter word comes before the longer word that begins with it.
- **Hierarchy:** country → state → district → city → street.

### **11.3 Seven worked examples**

**Example 1.** Arrange: 1. Seed 2. Plant 3. Flower 4. Fruit 5. Sapling.

*Solution.* Seed → Sapling → Plant → Flower → Fruit.

Answer: 1, 5, 2, 3, 4

**Example 2.** Arrange: 1. Child 2. Adult 3. Infant 4. Old man 5. Teenager.

*Solution.* Infant, Child, Teenager, Adult, Old man.

Answer: 3, 1, 5, 2, 4

**Example 3 (dictionary).** Arrange: 1. Reason 2. Reaction 3. Real 4. Reap 5. Reality.

*Solution.* Compare the first four letters: REAC (reaction), REAL (real, reality), REAP (reap), REAS (reason). Real comes before Reality because it is a prefix. Order: Reaction, Real, Reality, Reap, Reason.

Answer: 2, 3, 5, 4, 1

**Example 4 (time units).** Arrange in ascending order of duration: 1. Month 2. Day 3. Year 4. Hour 5. Minute.

*Solution.* Minute < Hour < Day < Month < Year.

Answer: 5, 4, 2, 1, 3

**Example 5 (process).** Arrange: 1. Order 2. Delivery 3. Payment 4. Selection 5. Browsing.

*Solution.* Browsing → Selection → Order → Payment → Delivery.

Answer: 5, 4, 1, 3, 2

**Example 6 (medical sequence).** Arrange: 1. Treatment 2. Disease 3. Diagnosis 4. Symptoms 5. Recovery.

*Solution.* Disease → Symptoms → Diagnosis → Treatment → Recovery.

Answer: 2, 4, 3, 1, 5

**Example 7 (alphabetical).** Arrange alphabetically: 1. Table 2. Chair 3. Desk 4. Bench 5. Lamp.

*Solution.* Bench, Chair, Desk, Lamp, Table.

Answer: 4, 2, 3, 5, 1

### **11.4 Tricks and tips**

- **Find the first and last items first.** The beginning (birth, seed, start) and end (death, fruit, finish) are usually obvious.
- **Use the options.** Compare the first element across answer choices to eliminate quickly.
- **Dictionary order:** go letter by letter and be strict; do not rely on first impressions.
- **Ask "what comes before this?"** for each word to detect hidden dependencies.`,
  },
  {
    id: 'data-sufficiency',
    unitId: 'unit-1',
    partLabel: 'Part B: Inductive Reasoning',
    number: 12,
    title: '12. Data Sufficiency',
    shortTitle: 'Data Sufficiency',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('12.1 What is tested'),
      makeSubTopic('12.2 Standard answer options'),
      makeSubTopic('12.3 Method'),
      makeSubTopic('12.4 Seven worked examples'),
      makeSubTopic('12.5 Tricks and tips'),
      makeSubTopic('12.6 Common traps'),
    ],
    markdown: `## **12. Data Sufficiency**

### **12.1 What is tested**

A question is given with two statements. You do **not** solve the problem fully; you decide whether the data given is **sufficient** to answer it. This is a favourite in placement tests because it checks logical judgement without heavy calculation.

### **12.2 Standard answer options**

| Option | Meaning |
| --- | --- |
| A | Statement I alone is sufficient; Statement II alone is not |
| B | Statement II alone is sufficient; Statement I alone is not |
| C | Both statements together are needed; neither is sufficient alone |
| D | Either statement alone is sufficient |
| E | Neither alone nor together is sufficient |

### **12.3 Method**

1. **Study the question first.** Decide exactly what value, ratio or yes/no answer is required.
2. **Evaluate Statement I alone** (ignore II completely). Is a single, definite answer possible?
3. **Evaluate Statement II alone** (forget I).
4. **If neither works alone, combine them.**
5. **Yes/No questions:** a statement is sufficient only if it gives a *definite* yes or a *definite* no; "sometimes yes, sometimes no" is insufficient.
6. **Do not solve to the final number** if you can already see a unique answer exists.

### **12.4 Seven worked examples**

**Example 1.** What is x? I. 2x + 3 = 11. II. x² = 16.

*Solution.* I gives x = 4, a unique value. II gives x = 4 or −4, not unique.

Answer: A

**Example 2.** Is x positive? I. x² = 9. II. x³ = 27.

*Solution.* I gives x = 3 or −3, insufficient. II gives x = 3, definitely positive.

Answer: B

**Example 3.** What is the area of a rectangle? I. The perimeter is 28. II. The length is 3 more than the breadth.

*Solution.* I alone: l + b = 14, many pairs. II alone: no numbers. Together: l + b = 14 and l − b = 3 give l = 8.5, b = 5.5 and area 46.75.

Answer: C

**Example 4.** How many students are in the class? I. Boys are 60% of the class. II. There are 12 girls.

*Solution.* I gives only a percentage. II gives only a count of girls. Together: girls are 40%, so 40% of N = 12, N = 30.

Answer: C

**Example 5.** What is the speed of a train? I. It covers 120 km in 2 hours. II. It covers 60 km in 1 hour.

*Solution.* Each statement alone gives 60 km/h (assuming uniform speed).

Answer: D

**Example 6.** Is n divisible by 6? I. n is divisible by 3. II. n is divisible by 4.

*Solution.* I alone: n could be 3 (no) or 6 (yes), insufficient. II alone: n could be 4 (no) or 12 (yes), insufficient. Together, n is divisible by 12, hence by 6.

Answer: C

**Example 7.** What is the value of x + y? I. x − y = 4. II. xy = 12.

*Solution.* I alone: infinitely many pairs. II alone: infinitely many pairs. Together: x(x − 4) = 12 gives x = 6 or x = −2, so (6, 2) with sum 8 or (−2, −6) with sum −8. Two values, so not sufficient.

Answer: E

### **12.5 Tricks and tips**

- **Never combine early.** Always test each statement alone first; that is where most marks are lost.
- **Quadratic and ± traps:** statements containing squares or even powers often hide a second solution.
- **Count unknowns and independent equations.** To fix *n* unknowns you generally need *n* independent equations (but not always, so check for ± and inequalities).
- **Yes/No questions** need a consistent answer; "maybe" means insufficient.
- **Watch the units** and what is actually asked (area vs perimeter, speed vs distance).

### **12.6 Common traps**

- Assuming a unique solution when a quadratic gives two.
- Using real-world assumptions not stated (for example, that numbers are positive or integers).
- Solving fully when a quick count of conditions is enough, wasting time.`,
  },
];
