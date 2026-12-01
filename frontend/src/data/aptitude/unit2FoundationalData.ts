import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT2_FOUNDATIONAL_TOPICS: MasteryTopic[] = [
  {
    id: 'divisibility',
    unitId: 'unit-2',
    partLabel: 'Part A: Basic Mathematics',
    number: 13,
    title: '13. Divisibility',
    shortTitle: 'Divisibility',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('13.1 What is tested'),
      makeSubTopic('13.2 Divisibility rules'),
      makeSubTopic('13.3 Seven worked examples'),
      makeSubTopic('13.4 Tricks and tips'),
      makeSubTopic('13.5 Common traps'),
    ],
    markdown: `## **13. Divisibility**

Unit 2 builds the number sense on which every later quantitative topic depends. A student who is fast with divisibility, factors, powers and percentages-as-fractions will finish a quantitative section in half the time of a student who computes everything from scratch.

### **13.1 What is tested**

You are asked whether a number is divisible by another, to find a missing digit that makes a number divisible, or to find the largest or smallest number satisfying a divisibility condition. The aim is to decide **without long division**.

### **13.2 Divisibility rules**

| Divisor | Rule |
| --- | --- |
| 2 | Last digit is even (0, 2, 4, 6, 8) |
| 3 | Sum of digits is divisible by 3 |
| 4 | Last two digits form a number divisible by 4 |
| 5 | Last digit is 0 or 5 |
| 6 | Divisible by both 2 and 3 |
| 7 | Double the last digit and subtract it from the rest; repeat. If the result is 0 or a multiple of 7, divisible |
| 8 | Last three digits form a number divisible by 8 |
| 9 | Sum of digits is divisible by 9 |
| 10 | Last digit is 0 |
| 11 | (Sum of digits at odd places) − (sum at even places) is 0 or a multiple of 11 |
| 12 | Divisible by both 3 and 4 |
| 13 | Multiply the last digit by 4 and add it to the rest; repeat. If a multiple of 13, divisible |
| 15 | Divisible by both 3 and 5 |
| 25 | Last two digits are 00, 25, 50 or 75 |

**Composite divisors rule:** a number is divisible by a composite number if it is divisible by each of its **co-prime** factors. For example, divisible by 12 means divisible by 3 and 4 (co-prime). Do **not** test 12 by checking 2 and 6, because they are not co-prime.

### **13.3 Seven worked examples**

**Example 1.** Is 52,416 divisible by 12?

*Solution.* Divisible by 4: last two digits 16, and 16 ÷ 4 = 4, yes. Divisible by 3: digit sum 5+2+4+1+6 = 18, yes. 3 and 4 are co-prime, so **yes, divisible by 12**.

Answer: Yes

**Example 2.** Is 286,572 divisible by 11?

*Solution.* Digits from the right: 2, 7, 5, 6, 8, 2. Odd places: 2 + 5 + 8 = 15. Even places: 7 + 6 + 2 = 15. Difference = 0, so **yes**. (Check: 11 × 26,052 = 286,572.)

Answer: Yes

**Example 3.** Is 3,451 divisible by 7?

*Solution.* 345 − 2×1 = 343. Then 34 − 2×3 = 28. 28 is a multiple of 7, so **yes** (3,451 = 7 × 493).

Answer: Yes

**Example 4.** Find the digit x so that 5x72 is divisible by 9.

*Solution.* Digit sum = 5 + x + 7 + 2 = 14 + x. The next multiple of 9 after 14 is 18, so **x = 4**. (5472 = 9 × 608.)

Answer: x = 4

**Example 5.** Find the digit x so that 76x54 is divisible by 11.

*Solution.* From the right, odd places: 4, x, 7, sum = 11 + x. Even places: 5, 6, sum = 11. Difference = x. It must be 0 or 11, and as a digit **x = 0**. (76054 = 11 × 6914.)

Answer: x = 0

**Example 6.** Is 314,528 divisible by 8?

*Solution.* Last three digits are 528. 528 ÷ 8 = 66.

Answer: Yes

**Example 7.** Find the largest 4-digit number divisible by 13.

*Solution.* 9999 ÷ 13 = 769 remainder 2 (13 × 769 = 9997). The largest 4-digit multiple of 13 is **9997**.

Answer: 9997

### **13.4 Tricks and tips**

- **Largest n-digit number divisible by d:** take the largest n-digit number, divide by d and subtract the remainder.
- **Smallest n-digit number divisible by d:** take the smallest n-digit number, divide by d; if the remainder is r ≠ 0, add (d − r).
- **Sum and difference rule:** if two numbers are divisible by d, so are their sum and difference.
- **Product rule:** the product of *k* consecutive integers is divisible by k!. For example, n(n+1)(n+2) is always divisible by 6.
- **Digit-sum test is a check:** the digit sum of a product equals the digit sum of the product of the digit sums (modulo 9). It is a fast way to catch arithmetic mistakes.

### **13.5 Common traps**

- Using non-co-prime factors for composite divisors (testing 2 and 6 for 12).
- Forgetting that 0 counts as a multiple of 11 for the alternating sum.
- Misplacing odd/even positions: always count from the right (units digit is position 1).`,
  },
  {
    id: 'hcf-and-lcm',
    unitId: 'unit-2',
    partLabel: 'Part A: Basic Mathematics',
    number: 14,
    title: '14. HCF and LCM',
    shortTitle: 'HCF and LCM',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('14.1 What is tested'),
      makeSubTopic('14.2 Methods and formulas'),
      makeSubTopic('14.3 Seven worked examples'),
      makeSubTopic('14.4 Tricks and tips'),
      makeSubTopic('14.5 Common traps'),
    ],
    markdown: `## **14. HCF and LCM**

### **14.1 What is tested**

- **HCF (Highest Common Factor / GCD)** is the largest number that divides all given numbers exactly.
- **LCM (Least Common Multiple)** is the smallest number that is a multiple of all given numbers.

Typical problems: direct computation, finding an unknown number, remainder problems, rings/bells/events that coincide again, and tile or rope cutting.

### **14.2 Methods and formulas**

- **Prime factorisation:** HCF takes the *lowest* power of each common prime; LCM takes the *highest* power of every prime present.
- **Euclid's algorithm:** HCF(a, b) = HCF(b, a mod b); repeat until the remainder is 0.
- **Product formula (two numbers):** \`HCF × LCM = a × b\`.
- **Fractions:** \`HCF of fractions = HCF(numerators) / LCM(denominators)\`. \`LCM of fractions = LCM(numerators) / HCF(denominators)\` (fractions in lowest terms).
- **Co-prime numbers:** HCF = 1 and LCM = product.
- **Remainder patterns:**
  - Largest number that divides a, b, c leaving remainders r1, r2, r3: **HCF of (a − r1), (b − r2), (c − r3)**.
  - Smallest number that leaves the **same** remainder r when divided by a, b, c: **LCM(a, b, c) + r**.
  - Smallest number that leaves remainder (d − r) pattern "short by r" each time: **LCM(a, b, c) − r**.

### **14.3 Seven worked examples**

**Example 1.** Find the HCF and LCM of 12, 18 and 24.

*Solution.* 12 = 2²·3, 18 = 2·3², 24 = 2³·3. HCF = 2¹·3¹ = **6**. LCM = 2³·3² = **72**.

Answer: HCF = 6, LCM = 72

**Example 2.** The HCF of two numbers is 12 and their LCM is 360. If one number is 72, find the other.

*Solution.* Other = (HCF × LCM) / 72 = (12 × 360)/72 = **60**.

Answer: 60

**Example 3.** Find the largest number that divides 245 and 1029 leaving a remainder of 5 in each case.

*Solution.* Subtract the remainder: 240 and 1024. 240 = 2⁴·3·5 and 1024 = 2¹⁰. HCF = 2⁴ = **16**. It is greater than the remainder 5, so the answer is 16.

Answer: 16

**Example 4.** Find the smallest number which when divided by 6, 8 and 12 leaves a remainder of 5 each time.

*Solution.* LCM(6, 8, 12) = 24. Number = 24 + 5 = **29**.

Answer: 29

**Example 5 (events).** Three bells ring at intervals of 12, 15 and 20 minutes. They ring together at 8:00 a.m. When will they next ring together?

*Solution.* LCM(12, 15, 20) = 60 minutes. They ring together again at **9:00 a.m.**

Answer: 9:00 a.m.

**Example 6 (fractions).** Find the HCF and LCM of 2/3, 8/9 and 16/81.

*Solution.* HCF = HCF(2, 8, 16) / LCM(3, 9, 81) = **2/81**. LCM = LCM(2, 8, 16) / HCF(3, 9, 81) = **16/3**.

Answer: HCF = 2/81, LCM = 16/3

**Example 7 (combined condition).** Find the least number which leaves a remainder 3 when divided by 4, 5 and 6 and is exactly divisible by 7.

*Solution.* LCM(4, 5, 6) = 60, so the numbers are 60k + 3. We need 60k + 3 ≡ 0 (mod 7). Since 60 ≡ 4 (mod 7), we need 4k + 3 ≡ 0, i.e., 4k ≡ 4, so k ≡ 1 (mod 7). Take k = 1: the number is **63**. Check: 63 = 7 × 9; 63 ÷ 4, 5, 6 leave remainder 3.

Answer: 63

### **14.4 Tricks and tips**

- **Euclid's algorithm for big numbers.** Example: HCF(1071, 462). 1071 = 2×462 + 147; 462 = 3×147 + 21; 147 = 7×21 + 0. **HCF = 21**. It needs no factorisation.
- **Largest / greatest** wording points to **HCF**; **smallest / least / together again** points to **LCM**.
- **Tiles and ropes:** the side of the largest square tile that exactly covers a rectangle of length l and breadth b is HCF(l, b); the number of tiles = (l × b)/(side²).
- **Three numbers in ratio a:b:c with HCF h:** the numbers are ah, bh, ch and the LCM is h × LCM(a, b, c).
- **Sanity check:** HCF always divides LCM, and LCM is always a multiple of the largest number.

### **14.5 Common traps**

- Using LCM when the problem needs HCF (and vice versa).
- Forgetting to add or subtract the remainder at the end.
- Applying the product formula HCF × LCM = product to *three* numbers (it works only for two).`,
  },
  {
    id: 'numbers-basics',
    unitId: 'unit-2',
    partLabel: 'Part A: Basic Mathematics',
    number: 15,
    title: '15. Numbers (Classification, Factors, Cyclicity and Remainders)',
    shortTitle: 'Numbers (Factors & Cyclicity)',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('15.1 Classification'),
      makeSubTopic('15.2 Essential formulas'),
      makeSubTopic('15.3 Seven worked examples'),
      makeSubTopic('15.4 Tricks and tips'),
      makeSubTopic('15.5 Common traps'),
    ],
    markdown: `## **15. Numbers (Classification, Factors, Cyclicity and Remainders)**

### **15.1 Classification**

- **Natural numbers** (1, 2, 3 ...), **whole numbers** (0, 1, 2 ...), **integers** (... −2, −1, 0, 1, 2 ...), **rational** (p/q) and **irrational** (√2, π).
- **Prime numbers:** exactly two factors (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, ...). 2 is the only even prime.
- **Composite numbers:** more than two factors. 1 is neither prime nor composite.
- **Co-prime numbers:** HCF = 1 (they need not be prime themselves, such as 8 and 15).
- **Perfect numbers:** equal to the sum of proper divisors (6, 28, 496).

### **15.2 Essential formulas**

If N = pᵃ × qᵇ × rᶜ (prime factorisation):

- **Number of factors** = (a + 1)(b + 1)(c + 1).
- **Sum of factors** = [(p^(a+1) − 1)/(p − 1)] × [(q^(b+1) − 1)/(q − 1)] × ...
- **Number of ways to write N as a product of two factors** = (number of factors)/2 (if N is not a perfect square).
- **Sum of first n natural numbers** = n(n+1)/2; of **first n odd numbers** = n²; of **first n even numbers** = n(n+1).
- **Sum of squares** = n(n+1)(2n+1)/6; **sum of cubes** = [n(n+1)/2]².
- **Trailing zeros in n!** = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ...

**Unit-digit cycles (cyclicity):**

| Last digit of base | Cycle of unit digits | Length |
| --- | --- | --- |
| 0, 1, 5, 6 | stays the same | 1 |
| 2 | 2, 4, 8, 6 | 4 |
| 3 | 3, 9, 7, 1 | 4 |
| 4 | 4, 6 | 2 |
| 7 | 7, 9, 3, 1 | 4 |
| 8 | 8, 4, 2, 6 | 4 |
| 9 | 9, 1 | 2 |

### **15.3 Seven worked examples**

**Example 1.** Find the number of factors of 360.

*Solution.* 360 = 2³ × 3² × 5¹. Factors = (3+1)(2+1)(1+1) = 4 × 3 × 2 = **24**.

Answer: 24

**Example 2.** Find the sum of all factors of 60.

*Solution.* 60 = 2² × 3 × 5. Sum = (1+2+4)(1+3)(1+5) = 7 × 4 × 6 = **168**.

Answer: 168

**Example 3 (unit digit).** Find the unit digit of 7¹²³.

*Solution.* The cycle for 7 is 7, 9, 3, 1 (length 4). 123 mod 4 = 3, so the third entry of the cycle: **3**.

Answer: 3

**Example 4 (trailing zeros).** How many zeros are at the end of 100!?

*Solution.* ⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = **24**.

Answer: 24

**Example 5 (remainder).** Find the remainder when 2¹⁰⁰ is divided by 7.

*Solution.* 2³ = 8 ≡ 1 (mod 7). 100 = 3 × 33 + 1, so 2¹⁰⁰ = (2³)³³ × 2 ≡ 1 × 2 = **2**.

Answer: 2

**Example 6 (counting multiples).** How many numbers between 100 and 300 are divisible by 7?

*Solution.* The first multiple above 100 is 105 and the last below 300 is 294. Count = (294 − 105)/7 + 1 = 27 + 1 = **28**.

Answer: 28

**Example 7 (primality).** Is 391 a prime number?

*Solution.* √391 ≈ 19.8, so test primes up to 19. 391 ÷ 17 = 23 exactly (17 × 23 = 391). **Composite, not prime.**

Answer: No (Composite: 17 × 23)

### **15.4 Tricks and tips**

- **Prime test:** a number n is prime if no prime up to √n divides it.
- **Square detection:** a number has an odd number of factors if and only if it is a perfect square.
- **Perfect square endings:** squares end only in 0, 1, 4, 5, 6, 9, never in 2, 3, 7, 8.
- **Consecutive numbers:** the product of two consecutive integers is always even; the product of three is divisible by 6.
- **Last two digits of large powers:** use cyclicity with period 20 for many bases; for example, any number ending in 1 raised to any power ends in 1.
- **Divisibility of aⁿ − bⁿ:** aⁿ − bⁿ is always divisible by (a − b); and aⁿ + bⁿ is divisible by (a + b) when n is odd.

### **15.5 Common traps**

- Treating 1 as a prime number.
- Using the cycle length incorrectly: when the exponent is a multiple of the cycle length, take the *last* entry of the cycle, not the first.
- Forgetting that the number of trailing zeros depends on the factor 5, not 2.`,
  },
  {
    id: 'decimals-and-powers',
    unitId: 'unit-2',
    partLabel: 'Part A: Basic Mathematics',
    number: 16,
    title: '16. Decimals and Powers (Indices, Surds and Recurring Decimals)',
    shortTitle: 'Decimals, Indices & Surds',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('16.1 What is tested'),
      makeSubTopic('16.2 Laws of indices'),
      makeSubTopic('16.3 Recurring decimals to fractions'),
      makeSubTopic('16.4 Surds'),
      makeSubTopic('16.5 Seven worked examples'),
      makeSubTopic('16.6 Tricks and tips'),
      makeSubTopic('16.7 Common traps'),
    ],
    markdown: `## **16. Decimals and Powers (Indices, Surds and Recurring Decimals)**

### **16.1 What is tested**

Conversions between decimals and fractions, recurring decimals, laws of indices, surds and rationalisation, and comparison of powers and roots. These are building blocks for logarithms, compound interest and all algebra.

### **16.2 Laws of indices**

For a, b > 0 and real m, n:

- aᵐ × aⁿ = a^(m+n); aᵐ ÷ aⁿ = a^(m−n)
- (aᵐ)ⁿ = a^(mn); (ab)ⁿ = aⁿbⁿ; (a/b)ⁿ = aⁿ/bⁿ
- a⁰ = 1; a^(−n) = 1/aⁿ; a^(1/n) = n-th root of a
- If aˣ = aʸ (a ≠ 0, 1, −1), then x = y

### **16.3 Recurring decimals to fractions**

- **Pure recurring** (all digits repeat): 0.abab... = ab/99 (as many 9s as repeating digits). Example: 0.363636... = 36/99 = 4/11.
- **Mixed recurring** (some non-repeating digits first): value = (whole digit string − non-repeating part) / (9s for repeating digits followed by 0s for non-repeating digits).

### **16.4 Surds**

- √a × √b = √(ab); √a / √b = √(a/b).
- Rationalising: 1/(√a − √b) = (√a + √b)/(a − b).
- (a + √b)(a − √b) = a² − b.

### **16.5 Seven worked examples**

**Example 1.** Convert 0.363636... to a fraction.

*Solution.* Two digits repeat: 36/99 = **4/11**.

Answer: 4/11

**Example 2 (mixed recurring).** Express 0.2171717... as a fraction.

*Solution.* The digits are 2 (non-repeating) then 17 (repeating). Numerator = 217 − 2 = 215. Denominator = 990 (two 9s for the repeating part, one 0 for the non-repeating digit). Value = 215/990 = **43/198**.

Answer: 43/198

**Example 3 (decimal arithmetic).** Evaluate 2.5 × 0.04 ÷ 0.5.

*Solution.* 2.5 × 0.04 = 0.1. 0.1 ÷ 0.5 = **0.2**.

Answer: 0.2

**Example 4 (indices).** Simplify (3ⁿ⁺¹ + 3ⁿ)/3ⁿ⁻¹.

*Solution.* Numerator = 3ⁿ(3 + 1) = 4·3ⁿ. Dividing by 3ⁿ⁻¹ = 4 × 3ⁿ/3ⁿ⁻¹ = 4 × 3 = **12**.

Answer: 12

**Example 5 (comparing roots).** Arrange √2, ³√3 and ⁴√5 in ascending order.

*Solution.* The LCM of the root indices 2, 3, 4 is 12. Raise each to the power 12: (√2)¹² = 2⁶ = 64; (³√3)¹² = 3⁴ = 81; (⁴√5)¹² = 5³ = 125. Order: **√2 < ³√3 < ⁴√5**.

Answer: √2 < ³√3 < ⁴√5

**Example 6 (exponent equations).** Solve 9ˣ = 27ˣ⁻¹.

*Solution.* 3²ˣ = 3³ˣ⁻³, so 2x = 3x − 3, hence **x = 3**.

Answer: x = 3

**Example 7 (rationalisation).** Evaluate 1/(√3 + √2) + 1/(√3 − √2).

*Solution.* 1/(√3 + √2) = √3 − √2 and 1/(√3 − √2) = √3 + √2 (because 3 − 2 = 1). Sum = **2√3**.

Answer: 2√3

### **16.6 Tricks and tips**

- **Count decimal places:** when multiplying decimals, multiply as integers and place the decimal point so that total decimal places equal the sum of the factors' decimal places.
- Multiplying and dividing by powers of 10 just shifts the decimal point.
- **Compare surds** by raising to a common power (the LCM of the indices).
- **Square roots of decimals:** √0.0049 = 0.07 (shift decimals in pairs), √1.44 = 1.2.
- **Memorise frequently used decimals:** 1/2 = 0.5, 1/4 = 0.25, 1/8 = 0.125, 1/5 = 0.2, 1/3 = 0.333..., 1/6 = 0.1666..., 1/7 = 0.142857 (repeating), 1/9 = 0.111...
- **Negative exponents** often turn a daunting expression into a simple fraction; always rewrite them first.

### **16.7 Common traps**

- Forgetting that (a + b)ⁿ ≠ aⁿ + bⁿ.
- Mis-handling the denominator of mixed recurring decimals (9s first, then 0s).
- Treating a^(mⁿ) as (aᵐ)ⁿ; they differ: 2^(3²) = 2⁹ = 512, but (2³)² = 64.`,
  },
  {
    id: 'profit-and-loss',
    unitId: 'unit-2',
    partLabel: 'Part B: Applied Mathematics',
    number: 17,
    title: '17. Profit and Loss',
    shortTitle: 'Profit and Loss',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('17.1 What is tested'),
      makeSubTopic('17.2 Core formulas'),
      makeSubTopic('17.3 Seven worked examples'),
      makeSubTopic('17.4 Tricks and tips'),
      makeSubTopic('17.5 Common traps'),
    ],
    markdown: `## **17. Profit and Loss**

### **17.1 What is tested**

Buying, selling, marking up, discounting and dishonest-dealer problems. The whole topic rests on one idea: **percentages are always taken on the cost price (CP) unless the question says otherwise, and discounts are always taken on the marked price (MP)**.

### **17.2 Core formulas**

- \`Profit = SP − CP\`; \`Loss = CP − SP\`.
- \`Profit % = (Profit / CP) × 100\`; \`Loss % = (Loss / CP) × 100\`.
- \`SP = CP × (100 + P%)/100\` for a profit; \`SP = CP × (100 − L%)/100\` for a loss.
- \`CP = SP × 100/(100 + P%)\` or \`SP × 100/(100 − L%)\`.
- \`Discount = MP − SP\`; \`Discount % = (Discount / MP) × 100\`; \`SP = MP × (100 − D%)/100\`.
- **Successive discounts of a% and b%:** single equivalent = \`a + b − ab/100\`.
- **Same selling price, one profit of x% and one loss of x%:** net loss = \`x²/100 %\`.
- **Dishonest weights:** gain % = \`[(true weight − false weight)/false weight] × 100\` when sold at cost price.
- **Mark-up and discount:** if goods are marked x% above CP and a discount of y% is given, net profit % = \`x − y − xy/100\`.

**Fraction-percentage table for fast work:** 1/2 = 50%, 1/3 = 33.33%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/10 = 10%, 1/11 = 9.09%, 1/12 = 8.33%, 1/16 = 6.25%.

### **17.3 Seven worked examples**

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

*Solution.* 20 + 10 − (20×10)/100 = 30 − 2 = **28%**. (Check: 100 → 80 → 72, which is 28% less.)

Answer: 28%

**Example 5 (two articles).** Two articles are sold at ₹1,980 each. One gains 10% and the other loses 10%. Find the overall gain or loss.

*Solution.* CP of the first = 1980/1.1 = 1800. CP of the second = 1980/0.9 = 2200. Total CP = 4000, total SP = 3960. Loss = 40, which is **1% loss** (matches x²/100 = 100/100).

Answer: 1% loss (₹40)

**Example 6 (false weight).** A shopkeeper uses a 900 g weight instead of 1 kg and sells at cost price. Find the gain percentage.

*Solution.* He gives 900 g but charges for 1000 g. Gain = 100/900 × 100 = **11.11%**.

Answer: 11.11%

**Example 7 (mark-up and discount).** A shopkeeper marks goods 40% above cost and allows a 25% discount. Find the profit percentage.

*Solution.* Take CP = 100. MP = 140. SP = 140 × 0.75 = 105. Profit = **5%**.

Answer: 5%

### **17.4 Tricks and tips**

- **Assume CP = 100** (or 1000) in percentage-only problems; the answer will not change.
- **Multiplier method:** profit of 20% means ×1.2; discount of 10% means ×0.9. Chain them: marked up 40%, then discounted 25% gives ×1.4 × 0.75 = ×1.05.
- **Profit and loss on a fixed SP:** if two items have the same SP, one at +x% and one at −x%, the loss is x²/100 percent regardless of SP.
- **Ratio method:** if profit on A is p% and on B is q%, with a given overall profit, use alligation (mixture) to find the CP ratio.
- **Dishonest dealer** who also uses a false weight and a mark-up: combine multipliers.
- **Percentage-to-fraction conversion** shortens calculations: a 12.5% profit means SP = 9/8 of CP.

### **17.5 Common traps**

- Computing profit percentage on SP instead of CP.
- Adding successive discounts directly (20% + 10% is not 30%).
- Applying the discount on cost price rather than on marked price.`,
  },
  {
    id: 'simple-interest',
    unitId: 'unit-2',
    partLabel: 'Part B: Applied Mathematics',
    number: 18,
    title: '18. Simple Interest',
    shortTitle: 'Simple Interest',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('18.1 What is tested'),
      makeSubTopic('18.2 Core formulas'),
      makeSubTopic('18.3 Seven worked examples'),
      makeSubTopic('18.4 Tricks and tips'),
      makeSubTopic('18.5 Common traps'),
    ],
    markdown: `## **18. Simple Interest**

### **18.1 What is tested**

Interest is earned on the original principal only. Problems cover direct computation, finding the rate, time or principal, money that doubles or triples, splitting sums between two rates and borrow-and-lend gain.

### **18.2 Core formulas**

- \`SI = P × R × T / 100\` (R in % per annum, T in years).
- \`Amount A = P + SI = P(1 + RT/100)\`.
- For months, use \`T = months/12\`; for days, \`T = days/365\`.
- If a sum becomes *n* times itself in *T* years at simple interest, then \`R = (n − 1) × 100 / T\`.
- **Borrow and lend:** annual gain = \`P × (difference in rates)/100\`.
- **Equal interest problems:** \`P₁ R₁ T₁ = P₂ R₂ T₂\`.

### **18.3 Seven worked examples**

**Example 1.** Find the simple interest on ₹8,000 at 7.5% per annum for 3 years.

*Solution.* SI = 8000 × 7.5 × 3/100 = **₹1,800**.

Answer: ₹1,800

**Example 2 (two amounts).** A sum amounts to ₹6,600 in 2 years and ₹7,500 in 5 years at simple interest. Find the sum and the rate.

*Solution.* The extra 3 years produce 7500 − 6600 = 900, so SI per year = 300. SI for 2 years = 600, so P = 6600 − 600 = **₹6,000**. Rate = 300/6000 × 100 = **5%**.

Answer: Sum = ₹6,000, Rate = 5%

**Example 3 (doubling and tripling).** A sum doubles in 8 years at simple interest. In how many years will it triple?

*Solution.* Doubling means SI = P in 8 years, so annual SI = P/8. Tripling needs SI = 2P, taking 2P ÷ (P/8) = **16 years**.

Answer: 16 years

**Example 4 (borrow and lend).** A man borrows ₹5,000 at 6% and lends it at 8.5% for 4 years. Find his gain.

*Solution.* Gain per year = 5000 × 2.5/100 = 125. For 4 years: **₹500**.

Answer: ₹500

**Example 5 (splitting).** ₹15,000 is divided into two parts, one lent at 5% for 4 years and the other at 8% for 5 years, so that the interest on both is equal. Find the parts.

*Solution.* Let the first part be x. x × 5 × 4 = (15000 − x) × 8 × 5 → 20x = 40(15000 − x) → 60x = 600000 → x = 10,000. The parts are **₹10,000 and ₹5,000**. (Check: 2,000 each.)

Answer: ₹10,000 and ₹5,000

**Example 6 (find rate).** The SI on ₹2,500 for 4 years is ₹1,000. Find the rate.

*Solution.* R = 1000 × 100/(2500 × 4) = **10%**.

Answer: 10%

**Example 7 (find time).** In how many years will ₹4,000 earn ₹1,440 as interest at 6% p.a.?

*Solution.* T = 1440 × 100/(4000 × 6) = **6 years**.

Answer: 6 years

### **18.4 Tricks and tips**

- **Rate and time are interchangeable:** 5% for 4 years gives the same SI as 4% for 5 years or 10% for 2 years. Only the product R × T matters.
- **Doubling rule at SI:** R × T = 100 for a sum to double. For tripling, R × T = 200.
- When two amounts at different times are given, subtract them to find the interest for the extra period, then back-calculate the principal.
- Equal annual instalments at SI need care: each instalment earns interest for the remaining years.
- **Percentages of increase by SI:** if interest for T years is x% of the principal, then R = x/T.

### **18.5 Common traps**

- Forgetting to convert months to years.
- Treating "amount" as interest, or using amount in place of principal.
- Using simple-interest logic where the question says compound.`,
  },
  {
    id: 'compound-interest',
    unitId: 'unit-2',
    partLabel: 'Part B: Applied Mathematics',
    number: 19,
    title: '19. Compound Interest',
    shortTitle: 'Compound Interest',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('19.1 What is tested'),
      makeSubTopic('19.2 Core formulas'),
      makeSubTopic('19.3 Seven worked examples'),
      makeSubTopic('19.4 Tricks and tips'),
      makeSubTopic('19.5 Common traps'),
    ],
    markdown: `## **19. Compound Interest**

### **19.1 What is tested**

Interest is added to the principal at regular intervals and then earns interest itself. Problems include yearly, half-yearly and quarterly compounding, differences between compound and simple interest, growth and depreciation, and equal instalments.

### **19.2 Core formulas**

- **Amount** \`A = P(1 + R/100)ⁿ\` (annual compounding). \`CI = A − P\`.
- **Half-yearly:** \`A = P(1 + R/200)^(2n)\`. **Quarterly:** \`A = P(1 + R/400)^(4n)\`.
- **Different rates in successive years:** \`A = P(1 + R₁/100)(1 + R₂/100)(1 + R₃/100)\`.
- **CI − SI for 2 years** = \`P(R/100)²\`. **For 3 years** = \`P(R/100)²(3 + R/100)\`.
- **Depreciation:** \`V = P(1 − R/100)ⁿ\`. Population growth: same as compound interest.
- **Doubling time (Rule of 72):** \`years ≈ 72/R\` for compound interest at R% per annum.
- **Equal instalments (annual compounding):** if a loan L is repaid in equal annual instalments x, then \`L = x/(1+r) + x/(1+r)² + ...\` where r = R/100.
- **Compound effective rate for 2 years:** \`Rₑ = 2R + R²/100\` (as a percentage).

### **19.3 Seven worked examples**

**Example 1.** Find the compound interest on ₹10,000 at 10% p.a. for 2 years.

*Solution.* A = 10000 × 1.1² = 12,100. CI = **₹2,100**.

Answer: ₹2,100

**Example 2 (half-yearly).** Find the CI on ₹8,000 at 10% p.a. for 1½ years, compounded half-yearly.

*Solution.* Rate per half-year = 5%, number of periods = 3. A = 8000 × 1.05³ = 8000 × 1.157625 = 9,261. CI = **₹1,261**.

Answer: ₹1,261

**Example 3 (difference CI − SI).** The difference between CI and SI on a sum at 5% for 2 years is ₹25. Find the sum.

*Solution.* P(5/100)² = 25 → P × 0.0025 = 25 → P = **₹10,000**.

Answer: ₹10,000

**Example 4 (growth).** The population of a town is 50,000 and grows 10% annually. Find it after 3 years.

*Solution.* 50000 × 1.1³ = 50000 × 1.331 = **66,550**.

Answer: 66,550

**Example 5 (depreciation).** A machine costing ₹1,00,000 depreciates at 10% per year. Find its value after 2 years.

*Solution.* V = 100000 × 0.9² = 100000 × 0.81 = **₹81,000**.

Answer: ₹81,000

**Example 6 (multiplication of sum).** A sum triples in 3 years at compound interest. In how many years will it become 27 times?

*Solution.* (1 + r)³ = 3. For 27 times, (1 + r)ⁿ = 27 = 3³ = [(1 + r)³]³ = (1 + r)⁹. So **n = 9 years**.

Answer: 9 years

**Example 7 (instalments).** A loan of ₹2,100 is to be repaid in two equal annual instalments at 10% compound interest. Find the instalment.

*Solution.* Let the instalment be x. x/1.1 + x/1.21 = 2100 → x(1.1 + 1)/1.21 = 2100 → x × 2.1/1.21 = 2100 → x = 1.21 × 1000 = **₹1,210**. (Check: 1210/1.1 = 1100 and 1210/1.21 = 1000, total 2,100.)

Answer: ₹1,210

### **19.4 Tricks and tips**

- **Two-year compound shortcut:** 10% p.a. for 2 years gives an effective **21%** (2×10 + 100/100). So CI on 10,000 is 2,100 directly.
- **Successive multiplier method:** chain multipliers (1.1 × 1.1 × 1.1) instead of expanding binomials.
- **Half-yearly and quarterly:** halve or quarter the rate and double or quadruple the periods. Do not forget either half.
- **Time with fractions:** for 2¾ years at annual compounding, compute the whole years by CI and the fractional part by SI on the amount.
- **Memorise key powers:** 1.05² = 1.1025, 1.1² = 1.21, 1.1³ = 1.331, 1.2² = 1.44, 1.2³ = 1.728.
- **CI − SI memory:** for two years the difference equals interest on the first year's interest.

### **19.5 Common traps**

- Forgetting to subtract the principal when asked for compound *interest* (as opposed to amount).
- Using R instead of R/2 for half-yearly compounding (or n instead of 2n).
- Applying the 2-year CI − SI formula to 3-year problems.`,
  },
];
