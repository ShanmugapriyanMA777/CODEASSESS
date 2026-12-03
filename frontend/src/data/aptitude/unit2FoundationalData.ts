import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

// Complete 24SD311 Unit 2: Quantitative Aptitude – Foundation (Pages 1–36)
export const UNIT2_FOUNDATIONAL_TOPICS: MasteryTopic[] = [
  {
    id: 'divisibility',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 1,
    title: '1. Divisibility',
    shortTitle: 'Divisibility',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('1.1 What is divisibility?'),
      makeSubTopic('1.2 Important division terminology'),
      makeSubTopic('1.3 Divisibility rules (Rules 1 to 11)'),
      makeSubTopic('1.4 Divisibility rules revision table'),
      makeSubTopic('1.5 Divisibility-based examination problems'),
      makeSubTopic('1.6 Important applications'),
    ],
    markdown: `## **1. Divisibility**

### **1.1 What is divisibility?**

Divisibility is a mathematical concept used to determine whether one number can be divided by another number without leaving a remainder.

A number **A** is divisible by another number **B** if:

\\[ A = B \\times K \\]

where **K** is an integer. In simple terms, if the remainder is zero, the number is divisible.

**Example 1:** Is 24 divisible by 6?

\\[ 24 \\div 6 = 4 \\]

Remainder = 0. Therefore, 24 is divisible by 6.

Answer: Yes — 24 is divisible by 6 (Remainder = 0)

**Example 2:** Is 25 divisible by 4?

\\[ 25 \\div 4 = 6 \\text{ remainder } 1 \\]

Remainder is not zero. Therefore, 25 is not divisible by 4.

Answer: No — 25 is not divisible by 4 (Remainder = 1)

### **1.2 Important division terminology**

Consider:

\\[ 25 \\div 4 = 6\\text{R}1 \\]

| Term | Value | Meaning |
| --- | --- | --- |
| Dividend | 25 | Number being divided |
| Divisor | 4 | Number dividing |
| Quotient | 6 | Whole-number result |
| Remainder | 1 | Remaining value |

The division algorithm is:

\\[ \\text{Dividend} = \\text{Divisor} \\times \\text{Quotient} + \\text{Remainder} \\]

For our example:

\\[ 25 = 4 \\times 6 + 1 \\]

### **1.3 Divisibility rules (Rules 1 to 11)**

These rules help you identify divisibility without performing complete division.

#### Rule 1: Divisibility by 2
A number is divisible by 2 if its last digit is **0, 2, 4, 6 or 8**.
- 124 – Divisible.
- 356 – Divisible.
- 789 – Not divisible.
- 1000 – Divisible.
- **Reason:** Every integer ending in an even digit is an even number.

#### Rule 2: Divisibility by 3
A number is divisible by 3 if the **sum of its digits** is divisible by 3.

**Example 3:** Is 1236 divisible by 3?
1. Add the digits: \`1 + 2 + 3 + 6 = 12\`
2. Check whether 12 is divisible by 3: \`12 ÷ 3 = 4\`

Answer: Yes

#### Rule 3: Divisibility by 4
A number is divisible by 4 if the number formed by its **last two digits** is divisible by 4.

**Example 4:** Is 5316 divisible by 4?
- Last two digits = 16. Since \`16 ÷ 4 = 4\`, 5316 is divisible by 4.

Answer: Yes

#### Rule 4: Divisibility by 5
A number is divisible by 5 if its last digit is either **0 or 5**.
- 125 – Yes · 340 – Yes · 789 – No · 1005 – Yes.

#### Rule 5: Divisibility by 6
A number is divisible by 6 if it is divisible by **both 2 and 3**.

**Example 5:** Is 234 divisible by 6?
- Last digit is 4, so divisible by 2.
- Digit sum = \`2 + 3 + 4 = 9\`, divisible by 3.
- Therefore, 234 is divisible by 6.

Answer: Yes

#### Rule 6: Divisibility by 7
A useful osculator rule:
- Take the last digit.
- Double it.
- Subtract the result from the remaining number.
- Repeat if necessary.

**Example 6:** Is 203 divisible by 7?
- Last digit = 3. Remaining number = 20.
- Calculate: \`20 − (3 × 2) = 20 − 6 = 14\`.
- 14 is divisible by 7. Therefore, 203 is divisible by 7.

Answer: Yes

#### Rule 7: Divisibility by 8
A number is divisible by 8 if the number formed by its **last three digits** is divisible by 8.

**Example 7:** Is 1232 divisible by 8?
- Last three digits = 232. Since \`232 ÷ 8 = 29\`, 1232 is divisible by 8.

Answer: Yes

#### Rule 8: Divisibility by 9
A number is divisible by 9 if the **sum of its digits** is divisible by 9.

**Example 8:** Is 729 divisible by 9?
- Sum of digits: \`7 + 2 + 9 = 18\`, and \`18 ÷ 9 = 2\`. Therefore, 729 is divisible by 9.

Answer: Yes

#### Rule 9: Divisibility by 10
A number is divisible by 10 if its last digit is **0**.
- Examples: 100, 250, 4500.

#### Rule 10: Divisibility by 11
Subtract the sum of alternate digits from the sum of the remaining alternate digits. If the difference is **0 or a multiple of 11**, the number is divisible by 11.

**Example 9:** Is 121 divisible by 11?

\\[ (1 + 1) - 2 = 0 \\]

Answer: Yes — Therefore, 121 is divisible by 11.

#### Rule 11: Divisibility by 12
A number is divisible by 12 if it is divisible by **both 3 and 4** (co-prime factors).

**Example 10:** Check 312 for divisibility by 12.
- Digit sum = \`3 + 1 + 2 = 6\`, divisible by 3.
- Last two digits = 12, divisible by 4.
- Therefore, 312 is divisible by 12.

Answer: Yes

### **1.4 Divisibility rules revision table**

| Number | Divisibility condition |
| --- | --- |
| 2 | Last digit is even |
| 3 | Sum of digits divisible by 3 |
| 4 | Last two digits divisible by 4 |
| 5 | Last digit 0 or 5 |
| 6 | Divisible by 2 and 3 |
| 7 | Double last digit and subtract |
| 8 | Last three digits divisible by 8 |
| 9 | Sum of digits divisible by 9 |
| 10 | Last digit is 0 |
| 11 | Alternating digit-sum difference is a multiple of 11 |
| 12 | Divisible by 3 and 4 |

### **1.5 Divisibility-based examination problems**

**Example 1:** Find the smallest digit to replace X so that 45X is divisible by 3.
- For divisibility by 3: \`4 + 5 + X = 9 + X\`
- Possible digits: \`X = 0, 3, 6, 9\`
- Since the question asks for the smallest digit:

Answer: X = 0

**Example 2:** Find the missing digit in 52X so that the number is divisible by 9.
- Sum of digits: \`5 + 2 + X = 7 + X\`
- The digit sum must be a multiple of 9: \`7 + X = 9\`

Answer: X = 2

**Example 3:** Find the smallest number that must be added to 100 to make it divisible by 7.
- Divide 100 by 7: \`100 ÷ 7 = 14 remainder 2\`
- Remainder is 2, so we need to add: \`7 − 2 = 5\`

Answer: 5

Shortcut / Tip: For composite divisors like 12, always split into co-prime factors (3 × 4), never non-coprime factors (like 2 × 6). For smallest number to add when remainder is r (r ≠ 0), simply add **(Divisor − r)**!

### **1.6 Important applications**

Divisibility rules are useful for:
- Finding missing digits in examination numbers (like 45X or 52X).
- Finding the smallest number to add to reach the next multiple.
- Finding the smallest number to subtract (equals the remainder itself).
- Identifying factors quickly without full division.
- Simplifying fractions into lowest terms.
- Solving HCF and LCM questions accurately.`,
  },
  {
    id: 'hcf',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 2,
    title: '2. HCF – Highest Common Factor',
    shortTitle: 'HCF (GCD)',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('2.1 What is HCF?'),
      makeSubTopic('2.2 Understanding factors'),
      makeSubTopic('2.3 Methods of finding HCF'),
      makeSubTopic('2.4 HCF of more than two numbers'),
      makeSubTopic('2.5 Applications of HCF'),
      makeSubTopic('2.6 Important HCF properties'),
    ],
    markdown: `## **2. HCF – Highest Common Factor**

### **2.1 What is HCF?**

**HCF** stands for **Highest Common Factor**. It is the largest positive integer that divides two or more numbers exactly without leaving a remainder. It is also called **GCD (Greatest Common Divisor)**.

**Example:** Find the HCF of 12 and 18.
- Factors of 12: \`1, 2, 3, 4, 6, 12\`
- Factors of 18: \`1, 2, 3, 6, 9, 18\`
- Common factors: \`1, 2, 3, 6\`
- Highest common factor: \`6\`

Answer: HCF = 6

### **2.2 Understanding factors**

A **factor** is a number that divides another number exactly without leaving a remainder.

**Example:** Factors of 20
- Factors of 20: \`1, 2, 4, 5, 10, 20\`
- Because:
  - \`20 = 1 × 20\`
  - \`20 = 2 × 10\`
  - \`20 = 4 × 5\`

### **2.3 Methods of finding HCF**

There are three important methods for computing HCF.

#### Method 1: Factor listing method
This method is suitable for small numbers.

**Example:** Find the HCF of 16 and 24.
- Factors of 16: \`1, 2, 4, 8, 16\`
- Factors of 24: \`1, 2, 3, 4, 6, 8, 12, 24\`
- Common factors: \`1, 2, 4, 8\` → Highest common factor = **8**.

Answer: 8

#### Method 2: Prime factorization method
Prime factorization means expressing a number as a product of prime numbers.

**Example:** Find the HCF of 24 and 36.
1. Prime factorize 24: \`24 = 2 × 2 × 2 × 3 = 2³ × 3\`
2. Prime factorize 36: \`36 = 2 × 2 × 3 × 3 = 2² × 3²\`
3. Identify common prime factors with the **smallest powers**:
   - Common 2: \`2²\`
   - Common 3: \`3¹\`
4. Multiply: \`HCF = 2² × 3 = 4 × 3 = 12\`

| Number | Prime factors |
| --- | --- |
| 24 | \`2³ × 3\` |
| 36 | \`2² × 3²\` |

Common factors with smallest powers:

\\[ \\text{HCF} = 2^2 \\times 3 = 12 \\]

Answer: HCF = 12

#### Method 3: Division method (Euclidean Division)
This is one of the fastest methods for larger numbers.

**Example:** Find the HCF of 48 and 18.
1. Step 1: \`48 = 18 × 2 + 12\`
2. Step 2: \`18 = 12 × 1 + 6\`
3. Step 3: \`12 = 6 × 2 + 0\`

When the remainder becomes zero, the **last non-zero remainder** is the HCF.

Answer: HCF = 6

### **2.4 HCF of more than two numbers**

**Example:** Find the HCF of 24, 36 and 60.
- Prime factorization:
  - \`24 = 2³ × 3\`
  - \`36 = 2² × 3²\`
  - \`60 = 2² × 3 × 5\`
- Common prime factors with smallest powers: \`2² × 3\` (note: 5 is not common to 24 and 36)

Answer: HCF = 12

### **2.5 Applications of HCF**

#### Type 1: Dividing objects into equal groups
**Example:** There are 24 apples and 36 oranges. They must be divided into identical groups without any fruit remaining. Find the maximum number of groups.

\\[ \\text{HCF}(24, 36) = 12 \\]

- Maximum number of groups: **12 groups**.
- Each group contains:
  - Apples = \`24 / 12 = 2\`
  - Oranges = \`36 / 12 = 3\`

Answer: 12 groups (2 apples & 3 oranges per group)

#### Type 2: Cutting ropes into maximum equal lengths
**Example:** Three ropes measure 24 m, 36 m and 48 m. Find the maximum possible equal length of each piece.

\\[ \\text{HCF}(24, 36, 48) = 12 \\]

Answer: 12 metres

#### Type 3: Largest tile size
**Example:** A floor measures 120 cm × 180 cm. Find the largest square tile that can cover the floor without cutting.

\\[ \\text{HCF}(120, 180) = 60 \\]

Answer: 60 cm × 60 cm

### **2.6 Important HCF properties**

- If two numbers have no common prime factor, their HCF is 1 (**co-prime numbers**).
  - **Example:** \`HCF(15, 16) = 1\` (even though 15 and 16 are both composite!).
- The HCF of two or more numbers is always less than or equal to the smallest of the given numbers.
- The HCF always divides every given number AND always divides their LCM.
- Shortcut / Tip: Whenever a word problem asks for **"maximum equal size", "largest divisor", "greatest container", or "identical groups with zero leftover"**, immediately apply **HCF**.`,
  },
  {
    id: 'lcm',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 3,
    title: '3. LCM – Least Common Multiple',
    shortTitle: 'LCM (Multiple)',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('3.1 What is LCM?'),
      makeSubTopic('3.2 Methods of finding LCM'),
      makeSubTopic('3.3 HCF and LCM relationship'),
      makeSubTopic('3.4 Applications of LCM'),
      makeSubTopic('3.5 Difference between HCF and LCM'),
    ],
    markdown: `## **3. LCM – Least Common Multiple**

### **3.1 What is LCM?**

**LCM** stands for **Least Common Multiple**. It is the smallest positive number that is exactly divisible by two or more given numbers.

**Example:** Find the LCM of 4 and 6.
- Multiples of 4: \`4, 8, 12, 16, 20, 24, ...\`
- Multiples of 6: \`6, 12, 18, 24, 30, ...\`
- Common multiples: \`12, 24, 36, ...\`
- Smallest common multiple = **12**.

Answer: LCM = 12

### **3.2 Methods of finding LCM**

#### Method 1: Listing multiples
**Example:** Find LCM of 5 and 10.
- Multiples of 5: \`5, 10, 15, 20, ...\`
- Multiples of 10: \`10, 20, 30, ...\`

Answer: 10

#### Method 2: Prime factorization method
**Example:** Find LCM of 12 and 18.
- Prime factors:
  - \`12 = 2² × 3\`
  - \`18 = 2 × 3²\`
- For LCM, take the **highest power of every prime factor**:

\\[ \\text{LCM} = 2^2 \\times 3^2 = 4 \\times 9 = 36 \\]

Answer: LCM = 36

**Important difference:**
- **HCF:** Take the **lowest** powers of **common** prime factors.
- **LCM:** Take the **highest** powers of **all** prime factors.

#### Method 3: Division method
**Example:** Find LCM of 12, 18 and 24.

| Divisor | 12 | 18 | 24 |
| --- | --- | --- | --- |
| 2 | 6 | 9 | 12 |
| 2 | 3 | 9 | 6 |
| 3 | 1 | 3 | 3 |
| 3 | 1 | 1 | 1 |

Multiply all divisors:

\\[ 2 \\times 2 \\times 3 \\times 3 = 36 \\]

Answer: LCM = 36

### **3.3 HCF and LCM relationship**

For **two** positive integers:

\\[ \\text{HCF} \\times \\text{LCM} = \\text{Product of the two numbers} \\]

**Example:** Find the LCM of 12 and 18 when HCF is known to be 6.
- Set up the identity: \`6 × LCM = 12 × 18\`
- Solve for LCM:

\\[ \\text{LCM} = \\frac{216}{6} = 36 \\]

Answer: 36

Shortcut / Tip: Remember that \`HCF × LCM = Product\` holds strictly for **two numbers**, not generally for three or more numbers!

### **3.4 Applications of LCM**

#### Type 1: Repeated events
**Example:** A bell rings every 6 minutes and another rings every 8 minutes. If they ring together now, when will they ring together again?

\\[ \\text{LCM}(6, 8) = 24 \\]

Answer: After 24 minutes

#### Type 2: Traffic lights
**Example:** Three traffic signals change every 30, 45 and 60 seconds. When will they change together again?
- Prime factorize each period:
  - \`30 = 2 × 3 × 5\`
  - \`45 = 3² × 5\`
  - \`60 = 2² × 3 × 5\`
- Highest powers of all primes: \`LCM = 2² × 3² × 5 = 4 × 9 × 5 = 180\` seconds.

Answer: After 180 seconds or 3 minutes

#### Type 3: Smallest number divisible by several numbers
**Example:** Find the smallest number divisible by 4, 6 and 10.

\\[ \\text{LCM}(4, 6, 10) = 60 \\]

Answer: 60

### **3.5 Difference between HCF and LCM**

| HCF | LCM |
| --- | --- |
| Highest Common Factor | Least Common Multiple |
| Largest common divisor | Smallest common multiple |
| Usually used for maximum equal grouping | Usually used for repeated / coinciding events |
| Takes smallest powers of common primes | Takes highest powers of all primes |`,
  },
  {
    id: 'numbers-basics',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 4,
    title: '4. Numbers – Number System',
    shortTitle: 'Numbers – Number System',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('4.1 What is a number system?'),
      makeSubTopic('4.2 Classification of numbers'),
      makeSubTopic('4.3 Even and odd numbers'),
      makeSubTopic('4.4 Prime and composite numbers'),
      makeSubTopic('4.5 Co-prime numbers'),
      makeSubTopic('4.6 Consecutive numbers'),
      makeSubTopic('4.7 Place value and face value'),
      makeSubTopic('4.8 Remainder concept'),
      makeSubTopic('4.9 Important number-system formulas'),
    ],
    markdown: `## **4. Numbers – Number System**

### **4.1 What is a number system?**

A number system is a way of classifying and representing numbers according to their mathematical properties.

In aptitude, number-system questions involve:
- Natural numbers & Whole numbers.
- Integers, Rational numbers & Irrational numbers.
- Real numbers.
- Prime and composite numbers.
- Even and odd numbers.
- Factors, multiples, remainders & consecutive numbers.

### **4.2 Classification of numbers**

#### A. Natural numbers
Natural numbers are counting numbers:

\\[ N = \\{1, 2, 3, 4, 5, 6, \\ldots\\} \\]

- Examples: 1, 5, 10, 100.
- **Important:** Zero is generally not included in natural numbers.

#### B. Whole numbers
Whole numbers include zero and all natural numbers:

\\[ W = \\{0, 1, 2, 3, 4, 5, \\ldots\\} \\]

- Examples: 0, 1, 25, 100.

#### C. Integers
Integers include positive numbers, negative numbers and zero:

\\[ Z = \\{\\ldots, -3, -2, -1, 0, 1, 2, 3, \\ldots\\} \\]

- Positive integer: +5 · Negative integer: −10 · Zero: 0.
- Fractions and decimal values such as \`2.5\` are **not** integers.

#### D. Rational numbers
A rational number is a number that can be expressed as \`p / q\` where \`p\` and \`q\` are integers and \`q ≠ 0\`.
- Examples: \`1/2\`, \`3/4\`, \`−5/2\`.
- Terminating decimals and repeating decimals are **rational**:
  - \`0.5 = 1/2\`
  - \`0.3333... = 1/3\`

#### E. Irrational numbers
Irrational numbers **cannot** be expressed as a ratio of two integers. Their decimal expansion is non-terminating and non-repeating.
- Examples: \`√2\`, \`√3\`, \`π\`.
- **Note:** \`√9 = 3\`, so \`√9\` is **rational**, not irrational!

#### F. Real numbers
Real numbers include both rational and irrational numbers:

\\[ R = Q \\cup I \\]

Where \`Q\` = Rational numbers and \`I\` = Irrational numbers.

| Set | Examples | Key Property |
| --- | --- | --- |
| Natural Numbers (\`N\`) | 1, 2, 3, ... | Positive counting numbers |
| Whole Numbers (\`W\`) | 0, 1, 2, 3, ... | Includes 0 |
| Integers (\`Z\`) | −3, −2, −1, 0, 1, 2 | Signed whole values |
| Rational (\`Q\`) | 1/2, 3, 0.75, 0.333... | Exact ratio \`p/q\` (\`q ≠ 0\`) |
| Irrational (\`I\`) | √2, √3, π | Non-terminating, non-repeating |
| Real Numbers (\`R\`) | All \`Q\` and \`I\` | Complete continuous number line |

### **4.3 Even and odd numbers**

- **Even numbers:** Numbers divisible by 2. General form: \`2n\`. Examples: \`2, 4, 6, 8, 10, 12\`.
- **Odd numbers:** Numbers not divisible by 2. General form: \`2n + 1\`. Examples: \`1, 3, 5, 7, 9, 11\`.

| Operation | Result | Quick Example |
| --- | --- | --- |
| Even + Even | Even | \`4 + 6 = 10\` |
| Odd + Odd | Even | \`5 + 7 = 12\` |
| Even + Odd | Odd | \`4 + 5 = 9\` |
| Even × Even | Even | \`4 × 2 = 8\` |
| Odd × Odd | Odd | \`3 × 5 = 15\` |
| Even × Odd | Even | \`4 × 3 = 12\` |

### **4.4 Prime and composite numbers**

- **Prime numbers:** A prime number has **exactly two positive factors**: \`1\` and the number itself.
  - Examples: \`2, 3, 5, 7, 11, 13, 17, 19\`.
  - **2** is the smallest prime number and the **only even prime number**.
  - **1 is neither prime nor composite**.
- **Composite numbers:** Has more than two positive factors.
  - 4 (1, 2, 4) · 6 (1, 2, 3, 6) · 8 (1, 2, 4, 8) · 9 (1, 3, 9).

### **4.5 Co-prime numbers**

Two numbers are **co-prime** if their **HCF is 1**.
- **Example:** 8 and 15 → Factors of 8: \`1, 2, 4, 8\`, Factors of 15: \`1, 3, 5, 15\` → Common factor = \`1\` → Co-prime!
- **Important:** Co-prime numbers need **not** both be prime (8 and 9 are both composite, yet co-prime).

### **4.6 Consecutive numbers**

Consecutive numbers follow one another in order: \`1, 2, 3, 4, 5\` or \`10, 11, 12, 13\`.
- Three consecutive integers: \`n, n + 1, n + 2\`
- Three consecutive even numbers: \`n, n + 2, n + 4\` (n even)
- Three consecutive odd numbers: \`n, n + 2, n + 4\` (n odd)

**Example 1 (Solved example):** The sum of three consecutive integers is 72. Find the numbers.
- Let the numbers be \`x, x + 1, x + 2\`.
- \`x + (x + 1) + (x + 2) = 72\` → \`3x + 3 = 72\` → \`3x = 69\` → \`x = 23\`.

Answer: 23, 24, 25

### **4.7 Place value and face value**

Consider the number **5832**:

| Digit | Face value | Place value |
| --- | --- | --- |
| 5 | 5 | 5000 |
| 8 | 8 | 800 |
| 3 | 3 | 30 |
| 2 | 2 | 2 |

- **Face value:** The actual digit itself.
- **Place value:** The value of the digit according to its position in the number.

### **4.8 Remainder concept**

When a number is divided by another number, the remaining value is called the **remainder**. Example: \`29 ÷ 5 = 5 remainder 4\`.

The remainder must always satisfy:

\\[ 0 \\le r < d \\]

where \`r\` is the remainder and \`d\` is the positive divisor.

**Important remainder rules (Modular Arithmetic):**
If \`A ≡ a (mod m)\` and \`B ≡ b (mod m)\`, then:
- \`A + B ≡ a + b (mod m)\`
- \`A − B ≡ a − b (mod m)\`
- \`A × B ≡ a × b (mod m)\`

**Example 2:** Find the remainder when \`27 × 14\` is divided by 5.
- \`27 ≡ 2 (mod 5)\` and \`14 ≡ 4 (mod 5)\`.
- Multiply remainders: \`2 × 4 = 8\`, and \`8 mod 5 = 3\`.

Answer: 3

### **4.9 Important number-system formulas**

| Concept | Formula |
| --- | --- |
| First n natural numbers sum | \`n(n + 1) / 2\` |
| First n even numbers sum | \`n(n + 1)\` |
| First n odd numbers sum | \`n²\` |
| Sum of first n squares | \`n(n + 1)(2n + 1) / 6\` |
| Sum of first n cubes | \`[n(n + 1) / 2]²\` |
| Average of consecutive integers | \`(First + Last) / 2\` |

**Example 3 (Solved example):** Sum of first 20 natural numbers

\\[ S = \\frac{n(n + 1)}{2} = \\frac{20 \\times 21}{2} = 210 \\]

Answer: 210

**Example 4 (Solved example):** Sum of first 10 odd numbers

\\[ S = n^2 = 10^2 = 100 \\]

Answer: 100

Shortcut / Tip: To test if n is prime, divide only by primes up to \`√n\`. Remember also that \`2\` is the ONLY even prime, and \`1\` is neither prime nor composite!`,
  },
  {
    id: 'decimal-fractions',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 5,
    title: '5. Decimal Fractions',
    shortTitle: 'Decimal Fractions',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('5.1 What is a decimal fraction?'),
      makeSubTopic('5.2 Types of decimals'),
      makeSubTopic('5.3 Conversion of fractions into decimals'),
      makeSubTopic('5.4 Conversion of decimals into fractions'),
      makeSubTopic('5.5 Addition of decimal fractions'),
      makeSubTopic('5.6 Subtraction of decimal fractions'),
      makeSubTopic('5.7 Multiplication of decimals'),
      makeSubTopic('5.8 Division of decimal fractions'),
      makeSubTopic('5.9 Comparing decimals'),
      makeSubTopic('5.10 Recurring decimals into fractions'),
      makeSubTopic('5.11 Decimal aptitude applications'),
    ],
    markdown: `## **5. Decimal Fractions**

### **5.1 What is a decimal fraction?**

A **decimal fraction** is a number represented using a decimal point (whose denominator is implicitly a power of 10). The decimal point separates the whole-number portion from the fractional portion.

**Example:** \`25.75\`
- **25** = Whole-number part.
- **.75** = Fractional decimal part.

| Position after decimal point | Place value |
| --- | --- |
| First digit | Tenths (\`1/10\`) |
| Second digit | Hundredths (\`1/100\`) |
| Third digit | Thousandths (\`1/1000\`) |
| Fourth digit | Ten-thousandths (\`1/10000\`) |

**Example:** \`0.583\` → \`5\` tenths + \`8\` hundredths + \`3\` thousandths.

### **5.2 Types of decimals**

#### A. Terminating decimals
A decimal that ends after a finite number of digits: \`0.5\`, \`0.25\`, \`1.75\`.

#### B. Non-terminating recurring decimals
Decimals that continue indefinitely while repeating a fixed digit pattern: \`0.3333...\`, \`0.272727...\`.

#### C. Non-terminating non-recurring decimals
Decimals that continue indefinitely without repeating a fixed pattern (irrational numbers):
- \`π = 3.14159265...\`
- \`√2 = 1.41421356...\`

### **5.3 Conversion of fractions into decimals**

To convert a fraction into a decimal, divide the numerator by the denominator.

**Example 1:** Convert \`3/4\` into a decimal.
- \`3 ÷ 4 = 0.75\`

Answer: 0.75

| Fraction | Decimal | Fraction | Decimal |
| --- | --- | --- | --- |
| \`1/2\` | 0.5 | \`3/8\` | 0.375 |
| \`1/4\` | 0.25 | \`1/10\` | 0.1 |
| \`3/4\` | 0.75 | \`1/20\` | 0.05 |
| \`1/5\` | 0.2 | \`1/25\` | 0.04 |
| \`1/8\` | 0.125 | \`1/100\` | 0.01 |

### **5.4 Conversion of decimals into fractions**

Steps:
1. Remove the decimal point.
2. Place the number over 10, 100, 1000, etc., depending on the count of decimal places.
3. Simplify numerator and denominator by their HCF.

**Example 2:** Convert \`0.75\` into a fraction.
- Two decimal places: \`0.75 = 75/100\`. Divide top and bottom by 25 → \`3/4\`.

Answer: 3/4

**Example 3:** Convert \`0.125\` into a fraction.
- Three decimal places: \`0.125 = 125/1000\`. Divide top and bottom by 125 → \`1/8\`.

Answer: 1/8

### **5.5 Addition of decimal fractions**

**Important rule:** Align the decimal points vertically before adding.

**Example 4:** Evaluate \`25.75 + 12.50\`.
- Align points: \`25.75\` + \`12.50\` = \`38.25\`.

Answer: 38.25

### **5.6 Subtraction of decimal fractions**

**Example 5:** Evaluate \`15.75 − 8.25\`.
- Align decimal points: \`15.75 − 8.25 = 7.50\`.

Answer: 7.50

### **5.7 Multiplication of decimals**

Steps:
1. Ignore decimal points initially.
2. Multiply the whole numbers.
3. Count total decimal places across both numbers.
4. Insert the decimal point from the right in the result.

**Example 6:** Evaluate \`2.5 × 1.2\`.
- Ignore points: \`25 × 12 = 300\`. Total decimal places = \`1 + 1 = 2\` → \`3.00 = 3\`.

Answer: 3

**Example 7:** Evaluate \`1.25 × 0.4\`.
- Multiply integers: \`125 × 4 = 500\`. Total decimal places = \`2 + 1 = 3\` → \`0.500 = 0.5\`.

Answer: 0.5

### **5.8 Division of decimal fractions**

When the divisor contains a decimal, multiply both the dividend and divisor by the same power of 10 to make the divisor a whole integer.

**Example 8:** Evaluate \`12.5 ÷ 0.5\`.
- Multiply both by 10: \`125 ÷ 5 = 25\`.

Answer: 25

**Example 9:** Evaluate \`4.8 ÷ 0.12\`.
- Multiply both by 100: \`480 ÷ 12 = 40\`.

Answer: 40

### **5.9 Comparing decimals**

To compare decimal numbers, pad with trailing zeros to equalize decimal places.

**Example 10:** Compare \`0.5\` and \`0.45\`.
- Write \`0.5\` as \`0.50\`. Since \`0.50 > 0.45\`, **0.5 > 0.45**.
- **Remember:** Adding zeros to the right of a terminating decimal does not change its value.

### **5.10 Recurring decimals into fractions**

**Example 11 (1 repeating digit):** Convert \`x = 0.3333...\` to a fraction.
1. Multiply by 10: \`10x = 3.3333...\`
2. Subtract the original equation: \`10x − x = 3\` → \`9x = 3\`

\\[ x = \\frac{3}{9} = \\frac{1}{3} \\]

Answer: x = 1/3

**Example 12 (2 repeating digits):** Convert \`x = 0.272727...\` to a fraction.
1. Multiply by 100: \`100x = 27.272727...\`
2. Subtract: \`99x = 27\`

\\[ x = \\frac{27}{99} = \\frac{3}{11} \\]

Answer: x = 3/11

### **5.11 Decimal aptitude applications**

Decimals appear across Money calculations, Measurements, Average calculations, Percentage conversions, Profit & Loss, Time & Distance, and Fractions & Ratios.

**Example 13:** A person buys an item for ₹125.50 and another item for ₹75.25. Find the total cost.
- Align decimal points: \`125.50 + 75.25 = ₹200.75\`.

Answer: ₹200.75

Shortcut / Tip: To convert a pure repeating decimal fast, put the repeating block over as many **9s** as repeating digits (\`0.2727... = 27/99 = 3/11\`). To divide by \`0.5\` or \`0.12\`, always clear the divisor's decimal point first!`,
  },
  {
    id: 'powers-exponents',
    unitId: 'unit-2',
    partLabel: 'Unit 2: Quantitative Aptitude – Foundation',
    number: 6,
    title: '6. Powers – Exponents and Indices',
    shortTitle: 'Powers & Exponents',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('6.1 What are powers?'),
      makeSubTopic('6.2 Basic powers'),
      makeSubTopic('6.3 Laws of exponents (Rules 1 to 9)'),
      makeSubTopic('6.4 Complete exponent formula sheet'),
      makeSubTopic('6.5 Solved examination problems'),
      makeSubTopic('6.6 Squares, cubes and important values'),
      makeSubTopic('6.7 Powers of 2'),
    ],
    markdown: `## **6. Powers – Exponents and Indices**

### **6.1 What are powers?**

Powers are a mathematical method of expressing repeated multiplication of the same number.

**Example:**

\\[ 2 \\times 2 \\times 2 \\times 2 = 2^4 = 16 \\]

- **Base:** \`2\` (the factor being multiplied)
- **Exponent / Power:** \`4\` (number of times the base is multiplied)
- **Value:** \`16\`

**Understanding an exponent:**

\\[ 3^4 = 81 \\quad (3 = \\text{Base},\\ 4 = \\text{Exponent},\\ 3 \\times 3 \\times 3 \\times 3 = 81) \\]

### **6.2 Basic powers**

| Expression | Expansion | Answer |
| --- | --- | --- |
| \`2²\` | \`2 × 2\` | 4 |
| \`2³\` | \`2 × 2 × 2\` | 8 |
| \`2⁴\` | \`2 × 2 × 2 × 2\` | 16 |
| \`3²\` | \`3 × 3\` | 9 |
| \`3³\` | \`3 × 3 × 3\` | 27 |
| \`4²\` | \`4 × 4\` | 16 |
| \`5²\` | \`5 × 5\` | 25 |
| \`10³\` | \`10 × 10 × 10\` | 1000 |

### **6.3 Laws of exponents (Rules 1 to 9)**

#### Rule 1: Multiplication with the same base
When multiplying powers with the same base, add the exponents: \`aᵐ × aⁿ = aᵐ⁺ⁿ\`
- **Example:** \`2³ × 2⁴ = 2^(3+4) = 2⁷ = 128\`.

#### Rule 2: Division with the same base
When dividing powers with the same base (\`a ≠ 0\`), subtract the exponents: \`aᵐ / aⁿ = aᵐ⁻ⁿ\`
- **Example:** \`5⁶ / 5² = 5^(6−2) = 5⁴ = 625\`.

#### Rule 3: Power raised to another power
Multiply the exponents: \`(aᵐ)ⁿ = a^(mn)\`
- **Example:** \`(2³)² = 2^(3×2) = 2⁶ = 64\`.

#### Rule 4: Power of a product
Distribute the exponent across multiplied factors: \`(ab)ⁿ = aⁿ bⁿ\`
- **Example:** \`(2 × 3)² = 2² × 3² = 4 × 9 = 36\`.

#### Rule 5: Power of a quotient
Where \`b ≠ 0\`: \`(a/b)ⁿ = aⁿ / bⁿ\`
- **Example:** \`(2/3)² = 2² / 3² = 4/9\`.

#### Rule 6: Zero exponent
Any non-zero number raised to the power zero equals 1: \`a⁰ = 1\` (\`a ≠ 0\`).
- **Examples:** \`25⁰ = 1\`, \`100⁰ = 1\`.
- **Important:** \`0⁰\` is not covered by this rule and is treated as undefined in elementary mathematics.

#### Rule 7: Negative exponent
A negative exponent means taking the reciprocal: \`a⁻ⁿ = 1 / aⁿ\`
- **Examples:** \`2⁻³ = 1/2³ = 1/8\`; \`5⁻² = 1/25\`.

#### Rule 8: Exponent of 1
\`a¹ = a\` · Example: \`12¹ = 12\`.

#### Rule 9: Fractional exponents
A fractional exponent represents a root: \`a^(1/n) = ⁿ√a\`
- **Examples:** \`16^(1/2) = √16 = 4\`, \`27^(1/3) = ³√27 = 3\`.
- **Two-step example:** \`81^(3/4)\` → First \`81^(1/4) = 3\`, then \`3³ = 27\`.
- *Note:* For real-valued results, an even root of a negative number is not real.

### **6.4 Complete exponent formula sheet**

| Law | Formula |
| --- | --- |
| Same-base multiplication | \`aᵐ × aⁿ = aᵐ⁺ⁿ\` |
| Same-base division | \`aᵐ / aⁿ = aᵐ⁻ⁿ\` |
| Power of a power | \`(aᵐ)ⁿ = aᵐⁿ\` |
| Power of a product | \`(ab)ⁿ = aⁿbⁿ\` |
| Power of a quotient | \`(a/b)ⁿ = aⁿ/bⁿ\` |
| Zero power | \`a⁰ = 1 (a ≠ 0)\` |
| Negative power | \`a⁻ⁿ = 1/aⁿ\` |
| Power of one | \`a¹ = a\` |
| Fractional power | \`a^(1/n) = ⁿ√a\` |

### **6.5 Solved examination problems**

**Example 1 (Simplification):** Simplify \`2³ × 2⁵\`.
- Using the multiplication rule: \`= 2^(3+5) = 2⁸ = 256\`.

Answer: 256

**Example 2 (Division):** Simplify \`3⁷ / 3⁴\`.
- Subtract exponents: \`= 3^(7−4) = 3³ = 27\`.

Answer: 27

**Example 3 (Mixed powers):** Simplify \`(2⁴ × 2³) / 2⁵\`.
- First add the numerator exponents: \`= 2⁷ / 2⁵\`.
- Subtract denominator exponent: \`= 2^(7−5) = 2² = 4\`.

Answer: 4

**Example 4 (Negative powers):** Simplify \`2⁻² + 3⁻¹\`.
- Rewrite negative exponents: \`= 1/2² + 1/3 = 1/4 + 1/3\`.
- LCM of 4 and 3 = 12: \`= 3/12 + 4/12 = 7/12\`.

Answer: 7/12

**Example 5 (Find missing exponent):** Solve \`5ˣ × 5³ = 5⁸\`.
- Same-base multiplication: \`5^(x+3) = 5⁸\` → Equate exponents: \`x + 3 = 8\` → \`x = 5\`.

Answer: x = 5

### **6.6 Squares, cubes and important values**

Memorize these values for aptitude examinations:

**Squares (1–20)**

| Number | Square | Number | Square |
| --- | --- | --- | --- |
| 1 | 1 | 11 | 121 |
| 2 | 4 | 12 | 144 |
| 3 | 9 | 13 | 169 |
| 4 | 16 | 14 | 196 |
| 5 | 25 | 15 | 225 |
| 6 | 36 | 16 | 256 |
| 7 | 49 | 17 | 289 |
| 8 | 64 | 18 | 324 |
| 9 | 81 | 19 | 361 |
| 10 | 100 | 20 | 400 |

**Cubes (1–10)**

| Number | Cube | Number | Cube |
| --- | --- | --- | --- |
| 1 | 1 | 6 | 216 |
| 2 | 8 | 7 | 343 |
| 3 | 27 | 8 | 512 |
| 4 | 64 | 9 | 729 |
| 5 | 125 | 10 | 1000 |

### **6.7 Powers of 2**

These are particularly useful in aptitude and computer science:

| Power | Value | Power | Value |
| --- | --- | --- | --- |
| \`2⁰\` | 1 | \`2⁶\` | 64 |
| \`2¹\` | 2 | \`2⁷\` | 128 |
| \`2²\` | 4 | \`2⁸\` | 256 |
| \`2³\` | 8 | \`2⁹\` | 512 |
| \`2⁴\` | 16 | \`2¹⁰\` | 1024 |
| \`2⁵\` | 32 | | |

Shortcut / Tip: Watch out for parentheses! \`(2³)² = 2^(3×2) = 2⁶ = 64\`, whereas \`2^(3²) = 2⁹ = 512\`. Also \`(a + b)ⁿ ≠ aⁿ + bⁿ\`.`,
  },
];
