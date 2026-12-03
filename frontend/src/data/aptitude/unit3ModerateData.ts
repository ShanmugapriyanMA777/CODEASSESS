import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT3_MODERATE_TOPICS: MasteryTopic[] = [
  {
    id: 'logarithms',
    unitId: 'unit-3',
    partLabel: 'Engineering Mathematics',
    number: 17,
    title: '17. Logarithms',
    shortTitle: 'Logarithms',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('17.1 What is tested'),
      makeSubTopic('17.2 Definition and laws'),
      makeSubTopic('17.3 Seven worked examples'),
      makeSubTopic('17.4 Tricks and tips'),
      makeSubTopic('17.5 Common traps'),
    ],
    markdown: `## **17. Logarithms**

Unit 3 moves from arithmetic to the mathematics that engineering students use most: logarithms, counting, probability, deeper number theory and percentage analysis. Problems here usually combine two or three ideas, so the focus is on choosing the right tool and structuring the solution.

### **17.1 What is tested**

Evaluating and simplifying logarithmic expressions, solving logarithmic and exponential equations, using the change of base formula, and using logarithms to count digits or compare very large numbers.

### **17.2 Definition and laws**

**Definition:** \`logₐ x = y\` means \`aʸ = x\`, where a > 0, a ≠ 1 and x > 0.

| Law | Statement |
| --- | --- |
| Product | logₐ(mn) = logₐ m + logₐ n |
| Quotient | logₐ(m/n) = logₐ m − logₐ n |
| Power | logₐ(mⁿ) = n · logₐ m |
| Base change | logₐ m = logᵇ m / logᵇ a (any convenient base b) |
| Reciprocal | logₐ b × logᵇ a = 1 |
| Chain | logₐ b × logᵇ c = logₐ c |
| Base power | logₐᵏ m = (1/k) logₐ m |
| Identities | logₐ a = 1; logₐ 1 = 0; a^(logₐ x) = x |

**Common logarithms (base 10) to remember:** log 2 ≈ 0.3010, log 3 ≈ 0.4771, log 5 = 1 − log 2 ≈ 0.6990, log 7 ≈ 0.8451, log 10 = 1.

**Characteristic and mantissa:** for a number N, log₁₀ N = (integer part, the characteristic) + (decimal part, the mantissa). The number of digits in N (when N ≥ 1) = **characteristic + 1**.

### **17.3 Seven worked examples**

**Example 1.** Find log₂ 64.

*Solution.* 2⁶ = 64, so the answer is **6**.

Answer: 6

**Example 2.** If logₓ 81 = 4, find x.

*Solution.* x⁴ = 81 = 3⁴, so **x = 3**.

Answer: 3

**Example 3 (product law).** Simplify log 25 + log 4 (base 10).

*Solution.* log(25 × 4) = log 100 = **2**.

Answer: 2

**Example 4 (chain rule).** Evaluate log₃ 5 × log₅ 81.

*Solution.* By the chain rule, log₃ 5 × log₅ 81 = log₃ 81 = **4**.

Answer: 4

**Example 5 (digits).** Given log 2 = 0.3010, find the number of digits in 2⁵⁰.

*Solution.* log 2⁵⁰ = 50 × 0.3010 = 15.05. The characteristic is 15, so the number has 15 + 1 = **16 digits**.

Answer: 16 digits

**Example 6 (equation).** Solve log₂(x + 3) + log₂(x − 3) = 4.

*Solution.* log₂[(x + 3)(x − 3)] = 4 → x² − 9 = 2⁴ = 16 → x² = 25 → x = ±5. Both logarithm arguments must be positive, so x > 3. Hence **x = 5** (reject −5).

Answer: x = 5

**Example 7 (exponential equation).** Given log 2 = 0.3010 and log 5 = 0.6990, solve 2ˣ = 5.

*Solution.* Take logs: x log 2 = log 5, so x = 0.6990/0.3010 ≈ **2.322**.

Answer: 2.322

### **17.4 Tricks and tips**

- **Always check the domain.** Every argument of a logarithm must be positive and the base must be positive and not 1. Rejecting invalid roots is a classic exam trap.
- **Convert to exponent form** when the equation has a single logarithm: \`logₐ x = y → x = aʸ\`.
- Combine logs on each side to a single logarithm, then equate arguments (if the bases are equal).
- **Useful identity:** \`a^(logᵇ c) = c^(logᵇ a)\`. Example: 5^(log₂ 7) = 7^(log₂ 5).
- **Digit count:** digits in N = \`⌊log₁₀ N⌋ + 1\`. Number of zeros after the decimal point in 1/N (for N > 1) = \`⌊log₁₀ N⌋\`.
- **Comparing large numbers:** compare logarithms instead. For 3¹⁰⁰ vs 2¹⁵⁰: 100 log 3 = 47.71, 150 log 2 = 45.15, so 3¹⁰⁰ is larger.
- **Log 6, 12, 15 etc. from the basics:** log 6 = log 2 + log 3 = 0.7781; log 15 = log 3 + log 5 = 1.1761.

### **17.5 Common traps**

- Writing log(m + n) = log m + log n (false; the product law is log(mn)).
- Forgetting to reject extraneous roots.
- Mixing natural logarithms (base e) with common logarithms (base 10) in the same calculation.`,
  },
  {
    id: 'permutations-and-combinations',
    unitId: 'unit-3',
    partLabel: 'Engineering Mathematics',
    number: 18,
    title: '18. Permutations and Combinations',
    shortTitle: 'Permutations & Combinations',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('18.1 What is tested'),
      makeSubTopic('18.2 Fundamental principles'),
      makeSubTopic('18.3 Seven worked examples'),
      makeSubTopic('18.4 Tricks and tips'),
      makeSubTopic('18.5 Common traps'),
    ],
    markdown: `## **18. Permutations and Combinations**

### **18.1 What is tested**

Counting the number of ways to select (**combination**) or arrange (**permutation**) objects under given conditions. The skill is translating the story into a model: is order important? Are repetitions allowed? Are there restrictions?

### **18.2 Fundamental principles**

- **Multiplication principle (AND):** if one task can be done in m ways and a second in n ways, both together can be done in \`m × n\` ways.
- **Addition principle (OR):** if the tasks are mutually exclusive alternatives, add the ways: \`m + n\`.
- **Factorial:** \`n! = n(n − 1)...2·1\`, with \`0! = 1\`.
- **Permutation (order matters):** \`ⁿPᵣ = n!/(n − r)!\`.
- **Combination (order does not matter):** \`ⁿCᵣ = n!/[r!(n − r)!]\`. Also \`ⁿCᵣ = ⁿCₙ₋ᵣ\`, \`ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ\`.
- **Permutations with identical objects:** \`n!/(p! q! r!...)\` where p, q, r are the counts of identical items.
- **Circular arrangement of n distinct objects:** \`(n − 1)!\`. For a necklace or garland (flip allowed): \`(n − 1)!/2\`.
- **Permutations with repetition allowed:** \`nʳ\` (r positions, n choices each).
- **Stars and bars:** the number of non-negative integer solutions of x₁ + x₂ + ... + xᵣ = n is \`ⁿ⁺ʳ⁻¹Cᵣ₋₁\`. For positive solutions use \`ⁿ⁻¹Cᵣ₋₁\`.
- **Derangements (no object in its original place):** D₁ = 0, D₂ = 1, D₃ = 2, D₄ = 9, D₅ = 44.

### **18.3 Seven worked examples**

**Example 1 (permutation).** How many 3-digit numbers can be formed from the digits 1 to 5 with no repetition?

*Solution.* ⁵P₃ = 5 × 4 × 3 = **60**.

Answer: 60

**Example 2 (identical letters).** How many arrangements are there of the letters of MATHEMATICS?

*Solution.* 11 letters, with M, A and T each repeated twice. Ways = 11!/(2! 2! 2!) = 39,916,800/8 = **4,989,600** (49,89,600).

Answer: 4,989,600

**Example 3 (at least).** A committee of 5 is to be chosen from 6 men and 4 women, with at least 2 women. In how many ways?

*Solution.* Total = ¹⁰C₅ = 252. Subtract the bad cases: 0 women = ⁶C₅ = 6; 1 woman = ⁴C₁ × ⁶C₄ = 4 × 15 = 60. Valid = 252 − 66 = **186**.

Answer: 186

**Example 4 (circular).** In how many ways can 6 persons sit around a round table? How many if two particular persons must sit together?

*Solution.* Any arrangement: (6 − 1)! = **120**. Two together: treat them as one unit, giving 5 units, so (5 − 1)! = 24 arrangements, and the pair can swap places in 2! = 2 ways: 24 × 2 = **48**.

Answer: 120 (any), 48 (together)

**Example 5 (vowels together).** In how many ways can the letters of LEADER be arranged so that the vowels are always together?

*Solution.* Vowels: E, A, E (E repeated). Treat them as one block. Units: block, L, D, R, giving 4 units, so 4! = 24 arrangements. Inside the block: 3!/2! = 3. Total = 24 × 3 = **72**.

Answer: 72

**Example 6 (handshakes and diagonals).** (a) Ten people each shake hands once with every other person. How many handshakes? (b) How many diagonals does a 12-sided polygon have?

*Solution.* (a) ¹⁰C₂ = **45**. (b) Pairs of vertices = ¹²C₂ = 66; subtract the 12 sides: 66 − 12 = **54**.

Answer: (a) 45 handshakes, (b) 54 diagonals

**Example 7 (stars and bars).** How many non-negative integer solutions are there to x + y + z = 10? How many positive solutions?

*Solution.* Non-negative: ¹⁰⁺³⁻¹C₃₋₁ = ¹²C₂ = **66**. Positive: ⁹C₂ = **36**.

Answer: Non-negative: 66, Positive: 36

### **18.4 Tricks and tips**

- **Ask: order or no order?** "Select, choose, form a committee, pick" means combination. "Arrange, seat, form numbers, rank" means permutation.
- **"At least" and "at most" problems:** compute the complement (total minus the unwanted cases).
- **"Together" problems:** glue the items as one block and multiply by the internal arrangements.
- **"Never together" problems:** (total arrangements) − (arrangements with them together), or place the other objects first and insert the restricted objects in the gaps.
- **Fixed positions in circular arrangements:** fix one object first to remove rotational symmetry.
- **Chessboard results:** rectangles in an 8×8 board = ⁹C₂ × ⁹C₂ = 36² = **1,296**. Squares = 1² + 2² + ... + 8² = **204**.
- **Number-forming problems:** handle restricted positions first (for example, the first digit cannot be 0, the last digit must be even for an even number).

### **18.5 Common traps**

- Using permutation when order is irrelevant (or the other way around).
- Forgetting to divide by the factorials of repeated items.
- Double counting in "at least" problems by adding overlapping cases.`,
  },
  {
    id: 'probability',
    unitId: 'unit-3',
    partLabel: 'Engineering Mathematics',
    number: 19,
    title: '19. Probability',
    shortTitle: 'Probability',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('19.1 What is tested'),
      makeSubTopic('19.2 Core ideas and formulas'),
      makeSubTopic('19.3 Seven worked examples'),
      makeSubTopic('19.4 Tricks and tips'),
      makeSubTopic('19.5 Common traps'),
    ],
    markdown: `## **19. Probability**

### **19.1 What is tested**

Probability measures how likely an event is. Problems use coins, dice, cards, bags of coloured balls, committees, and "at least one" events. At the advanced end you meet conditional probability and Bayes' theorem.

### **19.2 Core ideas and formulas**

- **Classical definition:** \`P(E) = (number of favourable outcomes)/(total number of equally likely outcomes)\`. \`0 ≤ P(E) ≤ 1\`.
- **Complement:** \`P(not E) = 1 − P(E)\`. Use it for "at least one" problems.
- **Addition rule:** \`P(A or B) = P(A) + P(B) − P(A and B)\`. For mutually exclusive events, P(A and B) = 0.
- **Multiplication rule (independent events):** \`P(A and B) = P(A) × P(B)\`.
- **Conditional probability:** \`P(A | B) = P(A and B)/P(B)\`. So \`P(A and B) = P(B) × P(A | B)\`.
- **Total probability and Bayes' theorem:** if B₁, B₂ partition the sample space, \`P(Bᵢ | A) = P(Bᵢ) P(A | Bᵢ) / Σ P(Bⱼ) P(A | Bⱼ)\`.
- **Binomial probability:** in *n* independent trials with success probability *p*, \`P(exactly k successes) = ⁿCₖ pᵏ (1 − p)ⁿ⁻ᵏ\`.
- **Odds in favour** = \`P(E) : P(not E)\`.

**Standard sample spaces:**

| Experiment | Total outcomes |
| --- | --- |
| One coin | 2 |
| n coins | 2ⁿ |
| One die | 6 |
| Two dice | 36 |
| One card from a deck | 52 (13 in each of 4 suits; 4 kings, 4 aces, 12 face cards) |

**Sum of two dice:** the number of ways to get sums 2 to 12 are **1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1**.

### **19.3 Seven worked examples**

**Example 1 (two dice).** Two dice are thrown. Find the probability that the sum is 8.

*Solution.* Favourable outcomes: (2,6), (3,5), (4,4), (5,3), (6,2) = 5. Probability = **5/36**.

Answer: 5/36

**Example 2 (addition rule).** A card is drawn from a pack of 52. Find the probability that it is a king or a heart.

*Solution.* P(king) = 4/52, P(heart) = 13/52, P(king of hearts) = 1/52. P = 4/52 + 13/52 − 1/52 = 16/52 = **4/13**.

Answer: 4/13

**Example 3 (without replacement).** A bag has 5 red and 3 blue balls. Two balls are drawn without replacement. Find the probability that both are red.

*Solution.* ⁵C₂/⁸C₂ = 10/28 = **5/14**. (Or 5/8 × 4/7 = 20/56 = 5/14.)

Answer: 5/14

**Example 4 (coins).** Three fair coins are tossed. Find the probability of at least two heads.

*Solution.* Favourable: HHH, HHT, HTH, THH = 4 out of 8. Probability = **1/2**.

Answer: 1/2

**Example 5 (at least one).** A die is rolled 4 times. Find the probability of getting at least one six.

*Solution.* P(no six in four rolls) = (5/6)⁴ = 625/1296. P(at least one) = 1 − 625/1296 = **671/1296 ≈ 0.518**.

Answer: 671/1296 (≈ 0.518)

**Example 6 (conditional / sequential).** Two cards are drawn without replacement from a standard pack. Find the probability that both are aces.

*Solution.* P = 4/52 × 3/51 = 12/2652 = **1/221**.

Answer: 1/221

**Example 7 (Bayes).** Machine A produces 60% of the items and machine B produces 40%. The defect rates are 2% for A and 5% for B. An item picked at random is found defective. What is the probability that it came from B?

*Solution.* P(D) = 0.6 × 0.02 + 0.4 × 0.05 = 0.012 + 0.020 = 0.032. P(B | D) = 0.020/0.032 = **0.625 = 5/8**.

Answer: 5/8 (0.625)

### **19.4 Tricks and tips**

- **"At least one" means 1 minus "none".** This is the most useful shortcut in the chapter.
- **With replacement** keeps the probabilities the same each draw (independent). **Without replacement** changes them.
- **Probability with combinations:** choose all objects at once and use ⁿCᵣ in numerator and denominator; it avoids sequence errors.
- **Binomial check:** 5 tosses, exactly 3 heads = ⁵C₃/2⁵ = 10/32 = 5/16.
- **Symmetry:** the probability that a particular person among n in a random queue stands in a given position is 1/n.
- **Tree diagrams** keep multi-stage and Bayes problems organised: multiply along branches, add across branches.
- **Expected value:** E = Σ (value × probability). For one die, E = 3.5.

### **19.5 Common traps**

- Treating events as independent when drawing without replacement.
- Adding probabilities of events that are not mutually exclusive without subtracting the overlap.
- In Bayes problems, forgetting that the answer needs the *total probability* in the denominator.`,
  },
  {
    id: 'number-system-advanced',
    unitId: 'unit-3',
    partLabel: 'Engineering Mathematics',
    number: 20,
    title: '20. Number System (Advanced)',
    shortTitle: 'Number System (Advanced)',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('20.1 What is tested'),
      makeSubTopic('20.2 Core tools'),
      makeSubTopic('20.3 Seven worked examples'),
      makeSubTopic('20.4 Tricks and tips'),
      makeSubTopic('20.5 Common traps'),
    ],
    markdown: `## **20. Number System (Advanced)**

### **20.1 What is tested**

This chapter extends the basics in Unit 2 with number bases, remainder theorems, last-digit and last-two-digit techniques, and congruence reasoning. These are favourite topics for engineering-placement tests.

### **20.2 Core tools**

- **Base conversion:** to convert decimal to base *b*, divide repeatedly by *b* and read remainders from bottom to top. To convert from base *b* to decimal, multiply each digit by its place value bⁿ.
- **Remainder arithmetic:** (a + b) mod n, (a × b) mod n and aᵏ mod n can be done term by term. Use negative remainders: \`17 ≡ −1 (mod 18)\`.
- **Fermat's little theorem:** if p is prime and gcd(a, p) = 1, then \`a^(p−1) ≡ 1 (mod p)\`.
- **Euler's theorem:** if gcd(a, n) = 1, then \`a^φ(n) ≡ 1 (mod n)\`, where \`φ(n) = n ∏ (1 − 1/p)\` over prime factors p of n.
- **Wilson's theorem:** if p is prime, \`(p − 1)! ≡ −1 (mod p)\`.
- **Remainder theorem for polynomials:** the remainder of f(x) divided by (x − a) is \`f(a)\`.
- **Chinese-remainder style problems:** list numbers satisfying one condition and test them against the other.
- **Cyclicity:** the last digit of powers repeats (see Chapter 12). For the last two digits, the cycle can be found using powers close to 100 (for example 7⁴ = 2401 ≡ 01).

### **20.3 Seven worked examples**

**Example 1 (decimal to binary).** Convert 156 to binary.

*Solution.* 156 = 128 + 16 + 8 + 4, so bits for 2⁷, 2⁴, 2³, 2² are 1. Binary = **10011100**.

Answer: 10011100

**Example 2 (octal to decimal).** Convert 345 in base 8 to decimal.

*Solution.* 3×64 + 4×8 + 5 = 192 + 32 + 5 = **229**.

Answer: 229

**Example 3 (negative remainder).** Find the remainder when 17²³ is divided by 18.

*Solution.* 17 ≡ −1 (mod 18), so 17²³ ≡ (−1)²³ = −1 ≡ **17 (mod 18)**.

Answer: 17

**Example 4 (Fermat).** Find the remainder when 3¹⁰⁰ is divided by 7.

*Solution.* 7 is prime, so 3⁶ ≡ 1 (mod 7). 100 = 6 × 16 + 4, so 3¹⁰⁰ ≡ 3⁴ = 81. 81 − 77 = **4**.

Answer: 4

**Example 5 (last two digits).** Find the last two digits of 7¹⁰⁰.

*Solution.* 7² = 49, 7⁴ = 2401 ≡ 01 (mod 100). So 7¹⁰⁰ = (7⁴)²⁵ ≡ 1. The last two digits are **01**.

Answer: 01

**Example 6 (Wilson).** Find the remainder when 10! is divided by 11.

*Solution.* 11 is prime, so 10! ≡ −1 (mod 11) ≡ **10**.

Answer: 10

**Example 7 (two remainder conditions).** Find the smallest number that leaves remainder 2 when divided by 5 and remainder 3 when divided by 7.

*Solution.* Numbers that leave remainder 2 on division by 5: 2, 7, 12, 17, 22, ... Test remainder mod 7: 2→2, 7→0, 12→5, 17→3 ✓. The smallest is **17**.

Answer: 17

### **20.4 Tricks and tips**

- **Use −1 whenever the base is one less than the modulus** (17 mod 18, 9 mod 10, 99 mod 100). Powers collapse immediately.
- **For modulus n composite,** split into prime-power factors, solve each and combine.
- **Last digit of aᵏ:** reduce the exponent modulo the cycle length (4 for 2, 3, 7, 8; 2 for 4, 9) and map 0 to the cycle length.
- **Sum of digits (mod 9):** a number is congruent to its digit sum modulo 9. Use it to check multiplication and division quickly.
- **Divisibility of expressions:** n³ − n is always divisible by 6; n⁵ − n by 30; n² − 1 is divisible by 24 for any prime n > 3.
- **Hexadecimal:** digits 0–9 and A–F (A = 10 ... F = 15). Binary-to-hex conversion groups bits in fours.

### **20.5 Common traps**

- Applying Fermat's theorem when the base and the modulus share a factor.
- Forgetting to reduce the exponent modulo the *correct* cycle length.
- Making arithmetic slips when converting between bases (read remainders from bottom to top).`,
  },
  {
    id: 'percentage',
    unitId: 'unit-3',
    partLabel: 'Engineering Mathematics',
    number: 21,
    title: '21. Percentage',
    shortTitle: 'Percentage',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('21.1 What is tested'),
      makeSubTopic('21.2 Core formulas'),
      makeSubTopic('21.3 Seven worked examples'),
      makeSubTopic('21.4 Tricks and tips'),
      makeSubTopic('21.5 Common traps'),
    ],
    markdown: `## **21. Percentage**

### **21.1 What is tested**

"Per cent" means "per hundred". Problems involve percentage of a quantity, percentage change, successive changes, population and election problems, expenditure and consumption, and mixtures. Percentage is the language of data interpretation, profit and loss, and almost every word problem.

### **21.2 Core formulas**

- \`x% of y = (x/100) × y = y% of x\`.
- \`Percentage change = (change/original) × 100\`.
- **If A is x% more than B**, then B is less than A by \`[x/(100 + x)] × 100 %\`.
- **If A is x% less than B**, then B is more than A by \`[x/(100 − x)] × 100 %\`.
- **Successive changes of a% and b%:** net change = \`a + b + ab/100\` (use signs: − for decrease).
- **Price up by x%, consumption must fall by** \`[x/(100 + x)] × 100 %\` to keep expenditure the same.
- **Population or value after n changes:** \`P × (1 + r₁)(1 + r₂)...\`
- **Product / area changes:** if one dimension changes by a% and another by b%, product changes by \`a + b + ab/100 %\`.

**Fraction anchors:** 1/2 = 50%, 1/3 = 33⅓%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16⅔%, 1/8 = 12.5%, 1/9 = 11¹⁄₉%, 1/10 = 10%, 1/12 = 8⅓%.

### **21.3 Seven worked examples**

**Example 1.** Find 35% of 240.

*Solution.* 0.35 × 240 = **84**.

Answer: 84

**Example 2 (reverse percentage).** A's salary is 25% more than B's. By what percentage is B's salary less than A's?

*Solution.* 25/(100 + 25) × 100 = 25/125 × 100 = **20%**.

Answer: 20%

**Example 3 (consumption).** The price of sugar rises by 20%. By what percentage must a family reduce consumption to keep the expenditure unchanged?

*Solution.* 20/120 × 100 = **16⅔%**.

Answer: 16⅔%

**Example 4 (successive changes).** A price is increased by 20% and then decreased by 20%. Find the net change.

*Solution.* 20 − 20 + (20)(−20)/100 = −4. A **4% decrease** overall.

Answer: 4% decrease

**Example 5 (election).** In an election, 10% of the votes polled were invalid. The winner got 55% of the valid votes and won by 2,700 votes over the only other candidate. How many votes were polled?

*Solution.* The margin is 55% − 45% = 10% of valid votes = 2,700, so valid votes = 27,000. Polled votes = 27,000/0.9 = **30,000**.

Answer: 30,000

**Example 6 (passing marks).** A student needs 40% to pass. He scores 160 and fails by 20 marks. Find the maximum marks.

*Solution.* Passing marks = 160 + 20 = 180 = 40% of T, so T = 180/0.4 = **450**.

Answer: 450

**Example 7 (weighted).** In a class, 60% are boys. 40% of the boys and 30% of the girls play cricket. What percentage of the class plays cricket?

*Solution.* 0.6 × 0.4 + 0.4 × 0.3 = 0.24 + 0.12 = 0.36 = **36%**.

Answer: 36%

### **21.4 Tricks and tips**

- **Use multipliers:** +20% is ×1.2, −25% is ×0.75. Chain them for successive changes.
- **x% of y equals y% of x.** Choose the easier one: 8% of 50 = 50% of 8 = 4.
- **Percentage points vs percentage:** a rise from 20% to 25% is 5 percentage points but a 25% relative increase.
- **Base matters:** "A is 25% more than B" uses B as base; "B is x% less than A" uses A as base.
- **Assume 100** (or 1000 for tricky decimals) as the starting value in change problems.
- **Mixture and alloy problems** reduce to weighted percentages: the final percentage lies between the two components' percentages.

### **21.5 Common traps**

- Using the wrong base in a reverse-percentage question.
- Treating a 20% rise followed by a 20% fall as no net change.
- Confusing percentage points with percentage change.`,
  },
  {
    id: 'profit-and-loss',
    unitId: 'unit-3',
    partLabel: 'Applied Arithmetic (Bonus Placement Modules)',
    number: 14,
    title: '14. Profit and Loss',
    shortTitle: 'Profit and Loss',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('14.1 What is tested'),
      makeSubTopic('14.2 Core formulas'),
      makeSubTopic('14.3 Seven worked examples'),
      makeSubTopic('14.4 Tricks and tips'),
      makeSubTopic('14.5 Common traps'),
    ],
    markdown: `## **14. Profit and Loss**

### **14.1 What is tested**

Buying, selling, marking up, discounting and dishonest-dealer problems. The whole topic rests on one idea: **percentages are always taken on the cost price (CP) unless the question says otherwise, and discounts are always taken on the marked price (MP)**.

### **14.2 Core formulas**

- \`Profit = SP − CP\`; \`Loss = CP − SP\`.
- \`Profit % = (Profit / CP) × 100\`; \`Loss % = (Loss / CP) × 100\`.
- \`SP = CP × (100 + P%)/100\` for a profit; \`SP = CP × (100 − L%)/100\` for a loss.
- \`CP = SP × 100/(100 + P%)\` or \`SP × 100/(100 − L%)\`.
- \`Discount = MP − SP\`; \`Discount % = (Discount / MP) × 100\`; \`SP = MP × (100 − D%)/100\`.
- **Successive discounts of a% and b%:** single equivalent = \`a + b − ab/100\`.
- **Same selling price, one profit of x% and one loss of x%:** net loss = \`x²/100 %\`.
- **Dishonest weights:** gain % = \`[(true weight − false weight)/false weight] × 100\` when sold at cost price.
- **Mark-up and discount:** if goods are marked x% above CP and a discount of y% is given, net profit % = \`x − y − xy/100\`.

### **14.3 Seven worked examples**

**Example 1 (basic).** An article is bought for ₹500 and sold for ₹575. Find the profit percentage.

*Solution.* Profit = 75. Profit % = 75/500 × 100 = **15%**.

Answer: 15%

**Example 2 (find CP).** A man sells a watch for ₹640 at a loss of 20%. Find the cost price.

*Solution.* SP = 80% of CP, so CP = 640 × 100/80 = **₹800**.

Answer: ₹800

**Example 3 (marked price).** A shopkeeper marks an item at ₹1,500 and offers a 20% discount, still earning a 20% profit. Find the cost price.

*Solution.* SP = 80% of 1500 = 1200. CP = 1200 × 100/120 = **₹1,000**.

Answer: ₹1,000

**Example 4 (successive discounts).** Find the single discount equivalent to successive discounts of 20% and 10%.

*Solution.* 20 + 10 − (20×10)/100 = 30 − 2 = **28%**.

Answer: 28%

**Example 5 (two articles).** Two articles are sold at ₹1,980 each. One gains 10% and the other loses 10%. Find the overall gain or loss.

*Solution.* Net loss = x²/100 = 10²/100 = **1% loss** (CP total = 1800 + 2200 = 4000 vs SP = 3960 → ₹40 loss).

Answer: 1% loss (₹40)

**Example 6 (false weight).** A shopkeeper uses a 900 g weight instead of 1 kg and sells at cost price. Find the gain percentage.

*Solution.* Gain = 100/900 × 100 = **11.11%**.

Answer: 11.11%

**Example 7 (mark-up and discount).** A shopkeeper marks goods 40% above cost and allows a 25% discount. Find the profit percentage.

*Solution.* Take CP = 100. MP = 140. SP = 140 × 0.75 = 105. Profit = **5%**.

Answer: 5%

### **14.4 Tricks and tips**

- **Assume CP = 100** in percentage-only problems.
- **Multiplier method:** +20% means ×1.2; −25% discount means ×0.75. Chain them: ×1.4 × 0.75 = ×1.05.
- **Same SP at ±x%:** loss is always \`x²/100 %\`.

### **14.5 Common traps**

- Computing profit percentage on SP instead of CP.
- Adding successive discounts directly (20% + 10% is not 30%).`,
  },
  {
    id: 'simple-interest',
    unitId: 'unit-3',
    partLabel: 'Applied Arithmetic (Bonus Placement Modules)',
    number: 15,
    title: '15. Simple Interest',
    shortTitle: 'Simple Interest',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('15.1 What is tested'),
      makeSubTopic('15.2 Core formulas'),
      makeSubTopic('15.3 Seven worked examples'),
      makeSubTopic('15.4 Tricks and tips'),
      makeSubTopic('15.5 Common traps'),
    ],
    markdown: `## **15. Simple Interest**

### **15.1 What is tested**

Interest is earned on the original principal only: direct computation, finding rate/time/principal, doubling sums, splitting sums between two rates and borrow-and-lend gain.

### **15.2 Core formulas**

- \`SI = P × R × T / 100\` (\`R\` in % p.a., \`T\` in years).
- \`Amount A = P + SI = P(1 + RT/100)\`.
- Months: \`T = months/12\`; Days: \`T = days/365\`.
- Sum becomes *n* times in *T* years: \`R = (n − 1) × 100 / T\`.
- Equal interest split: \`P₁R₁T₁ = P₂R₂T₂\`.

### **15.3 Seven worked examples**

**Example 1.** Find SI on ₹8,000 at 7.5% p.a. for 3 years → \`8000 × 7.5 × 3 / 100 = ₹1,800\`.

Answer: ₹1,800

**Example 2 (two amounts).** A sum amounts to ₹6,600 in 2 yrs and ₹7,500 in 5 yrs at SI. Extra 3 yrs = 900 → SI/yr = 300 → P = 6600 − 600 = **₹6,000**, Rate = **5%**.

Answer: Sum = ₹6,000, Rate = 5%

**Example 3 (doubling/tripling).** Sum doubles in 8 years → triples in **16 years**.

Answer: 16 years

**Example 4 (borrow & lend).** Borrow ₹5,000 at 6%, lend at 8.5% for 4 years → Gain = \`5000 × 2.5 × 4 / 100 = ₹500\`.

Answer: ₹500

**Example 5 (splitting).** ₹15,000 split at 5% (4 yrs) and 8% (5 yrs) gives equal interest → \`20x = 40(15000−x)\` → **₹10,000 and ₹5,000**.

Answer: ₹10,000 and ₹5,000

**Example 6.** SI on ₹2,500 for 4 years is ₹1,000 → Rate = **10%**.

Answer: 10%

**Example 7.** Years for ₹4,000 to earn ₹1,440 at 6% → \`1440×100/(4000×6) = 6 years\`.

Answer: 6 years

### **15.4 Tricks and tips**

- **R × T interchangeability:** 5% for 4 yrs equals 4% for 5 yrs.
- **Doubling rule at SI:** \`R × T = 100\`.

### **15.5 Common traps**

- Forgetting to convert months to years (/12).
- Treating total Amount as Interest.`,
  },
  {
    id: 'compound-interest',
    unitId: 'unit-3',
    partLabel: 'Applied Arithmetic (Bonus Placement Modules)',
    number: 16,
    title: '16. Compound Interest',
    shortTitle: 'Compound Interest',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('16.1 What is tested'),
      makeSubTopic('16.2 Core formulas'),
      makeSubTopic('16.3 Seven worked examples'),
      makeSubTopic('16.4 Tricks and tips'),
      makeSubTopic('16.5 Common traps'),
    ],
    markdown: `## **16. Compound Interest**

### **16.1 What is tested**

Yearly, half-yearly & quarterly compounding, CI − SI differences, growth/depreciation and equal instalments.

### **16.2 Core formulas**

- **Annual:** \`A = P(1 + R/100)ⁿ\`, \`CI = A − P\`.
- **Half-yearly:** \`A = P(1 + R/200)^(2n)\` · **Quarterly:** \`A = P(1 + R/400)^(4n)\`.
- **CI − SI (2 years)** = \`P(R/100)²\` · **CI − SI (3 years)** = \`P(R/100)²(3 + R/100)\`.
- **Depreciation:** \`V = P(1 − R/100)ⁿ\`.

### **16.3 Seven worked examples**

**Example 1.** CI on ₹10,000 at 10% for 2 years → \`10000 × 1.1² − 10000 = ₹2,100\`.

Answer: ₹2,100

**Example 2 (half-yearly).** CI on ₹8,000 at 10% for 1.5 yrs half-yearly → \`8000 × 1.05³ − 8000 = ₹1,261\`.

Answer: ₹1,261

**Example 3 (difference CI − SI).** Difference at 5% for 2 years is ₹25 → \`P(0.05)² = 25\` → **₹10,000**.

Answer: ₹10,000

**Example 4 (growth).** Population 50,000 grows 10%/yr for 3 yrs → \`50000 × 1.331 = 66,550\`.

Answer: 66,550

**Example 5 (depreciation).** Machine ₹1,00,000 depreciates 10%/yr for 2 yrs → **₹81,000**.

Answer: ₹81,000

**Example 6 (tripling).** Sum triples in 3 years → becomes 27 = 3³ times in \`3 × 3 = 9 years\`.

Answer: 9 years

**Example 7 (instalments).** Loan ₹2,100 in 2 equal annual instalments at 10% → **₹1,210**.

Answer: ₹1,210

### **16.4 Tricks and tips**

- Memorise \`1.1² = 1.21\`, \`1.1³ = 1.331\`, \`1.05² = 1.1025\`, \`1.2² = 1.44\`, \`1.2³ = 1.728\`.

### **16.5 Common traps**

- Returning Amount A when CI is asked, or forgetting R/2 and 2n for half-yearly.`,
  },
];
