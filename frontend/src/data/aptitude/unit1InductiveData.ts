import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT1_INDUCTIVE_TOPICS: MasteryTopic[] = [
  {
    id: 'coding',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 6,
    title: '6. Coding (Coding-Decoding)',
    shortTitle: 'Coding',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('6.1 Meaning'),
      makeSubTopic('6.2 Alphabet positions'),
      makeSubTopic('6.3 Letter shifting'),
      makeSubTopic('6.4 Reverse alphabet coding'),
      makeSubTopic('6.5 Number coding'),
      makeSubTopic('6.6 Word coding'),
      makeSubTopic('6.7 Advanced coding types'),
      makeSubTopic('6.8 Example – Alternating shifts & extra examples'),
      makeSubTopic('6.9 Shortcuts & common traps'),
    ],
    markdown: `## **6. Coding (Coding-Decoding)**

### **6.1 Meaning**

Coding-decoding is a reasoning method in which a word, letter, number or sentence is transformed using a hidden rule. You must identify the exact transformation rule and apply it to a target word or number.

### **6.2 Alphabet positions**

| Letter | Number | Letter | Number |
| --- | --- | --- | --- |
| A | 1 | N | 14 |
| B | 2 | O | 15 |
| C | 3 | P | 16 |
| D | 4 | Q | 17 |
| E | 5 | R | 18 |
| F | 6 | S | 19 |
| G | 7 | T | 20 |
| H | 8 | U | 21 |
| I | 9 | V | 22 |
| J | 10 | W | 23 |
| K | 11 | X | 24 |
| L | 12 | Y | 25 |
| M | 13 | Z | 26 |

**Memory trick (EJOTY):** Memorise **E(5) – J(10) – O(15) – T(20) – Y(25)**. Count forward or backward from the nearest landmark! And counting *n*th from the right = \`(27 − n)\`th from the left.

### **6.3 Letter shifting**

Letters move forward or backward by a fixed or progressive shift:

- **Fixed forward (+1):** \`CAT → DBU\` (\`C+1=D, A+1=B, T+1=U\`), so \`DOG → EPH\`.
- **Fixed backward (−1):** \`DOG → CNF\`, so \`CAT → BZS\` (wrapping backward before A reaches Z).
- **Wrap-around forward rule:** \`Y + 3 = B\` (\`25 + 3 = 28 → 28 − 26 = 2 = B\`).

Answer: CAT → DBU gives DOG → EPH

### **6.4 Reverse alphabet coding**

Opposite letters are paired symmetrically from both ends of the alphabet:

| Letter | A | B | C | D | E | F | G | H | I | J | K | L | M |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Opposite | Z | Y | X | W | V | U | T | S | R | Q | P | O | N |

**Rule:** \`Original position + Reverse position = 27\`

**Example:** Code \`CAT\` using opposite letters: \`C(3)→X(24)\`, \`A(1)→Z(26)\`, \`T(20)→G(7)\` = **XZG**. For \`COMPUTER\` = **XLNKFGVI**.

Answer: CAT → XZG | COMPUTER → XLNKFGVI

### **6.5 Number coding**

Letters are replaced directly by their alphabet numbers (\`A=1 ... Z=26\`) or arithmetic combinations:

**Example:** \`DOG\` → \`D = 4\`, \`O = 15\`, \`G = 7\` = **4-15-7** (digit sum = 26). Similarly \`BAT\` = **2-1-20** (sum = 23).

Answer: 4-15-7 (DOG) and 2-1-20 (BAT)

### **6.6 Word coding**

A whole word is assigned a multi-digit or foreign code word; compare shared parts across lines!

**Example 1 (shared digit block):** If \`CAT = 123\`, \`BAT = 423\`, \`RAT = 723\`, then the common ending **AT** maps to **23**, while the first digit identifies C(1), B(4), R(7).

**Example 2 (sentence coding):** \`'sun rises early' = 'ka mo ti'\`, \`'early bird sings' = 'ti ra pu'\`, \`'sun sings loud' = 'ka pu zu'\`. Comparing (1) & (2) → \`early = ti\`. Comparing (1) & (3) → \`sun = ka\`. Remaining in (1) → **rises = mo**.

Answer: rises = mo

### **6.7 Advanced coding types**

- Letter rearrangement (anagrams / block swaps)
- Alphabet position addition (sum of positions or position × 2)
- Alphabet position subtraction
- Reverse order coding (reverse string first, then shift)
- Alternating letter shifts (\`+1, −1, +1, −1...\` or \`+2, −1...\`)
- Progressive shifts (\`+1, +2, +3, +4...\` — e.g. \`LOGIC → MQJMH\`, \`BRAIN → CTDMS\`)
- Vowel and consonant coding (shift vowels differently from consonants)
- Symbol coding & Sentence coding & Operator swap coding (\`+\` means \`×\`, apply BODMAS!)
- Matrix / table coding (row–column index pairs)

### **6.8 Example – Alternating shifts & extra examples**

**Example 1 (Alternating shifts +1, −1, +1, −1).** Encode \`ABCD\`:
- \`A + 1 → B\`
- \`B − 1 → A\`
- \`C + 1 → D\`
- \`D − 1 → C\`

Answer: BADC

**Example 2 (Progressive shift).** If \`LOGIC\` is \`MQJMH\` (\`+1, +2, +3, +4, +5\`), then \`BRAIN\` becomes **CTDMS**.

**Example 3 (Operator coding).** If \`'×'\` means \`'+'\`, \`'+'\` means \`'−'\`, \`'−'\` means \`'÷'\`, \`'÷'\` means \`'×'\`, evaluate \`12 × 8 + 6 − 3 ÷ 2\`:
Swap symbols first: \`12 + 8 − 6 ÷ 3 × 2\`. Apply BODMAS left-to-right: \`6 ÷ 3 = 2\`, \`2 × 2 = 4\`, then \`12 + 8 − 4 = 16\`.

Answer: 16

### **6.9 Shortcuts & common traps**

- **Always align original above code** letter by letter and write numeric differences (\`+1, +2...\` or \`27−p\`).
- **Word order in sentence coding is NOT aligned left-to-right** — always intersect two sentences to isolate common words.
- **Common trap:** Forgetting BODMAS after swapping operators, or forgetting alphabet wrap-around beyond Z / before A.`,
  },
  {
    id: 'inductive-reasoning',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 7,
    title: '7. Inductive Reasoning',
    shortTitle: 'Inductive Reasoning',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('7.1 Meaning'),
      makeSubTopic('7.2 Number series'),
      makeSubTopic('7.3 Alphabet series'),
      makeSubTopic('7.4 Alternating series'),
      makeSubTopic('7.5 Analogy'),
      makeSubTopic('7.6 Classification (Odd one out)'),
      makeSubTopic('7.7 Data pattern recognition & matrices'),
      makeSubTopic('7.8 Attack plan & common traps'),
    ],
    markdown: `## **7. Inductive Reasoning**

### **7.1 Meaning**

Inductive reasoning involves observing specific examples and identifying a general pattern or rule. Unlike deductive reasoning, an inductive conclusion is **probable rather than logically guaranteed**.

**Example:**
- The first three observed crows are black.
- The next five observed crows are black.
- We infer that crows are generally black. *(Inductive generalisation.)*

### **7.2 Number series**

**A. Addition series (AP):** \`2, 5, 8, 11, 14, ?\` → difference \`+3\` → **17**.

**B. Subtraction series:** \`50, 45, 40, 35, ?\` → difference \`−5\` → **30**.

**C. Multiplication series (GP):** \`2, 4, 8, 16, 32, ?\` → multiply by \`2\` → **64**.

**D. Division series:** \`128, 64, 32, 16, ?\` → divide by \`2\` → **8**.

**E. Square numbers:** \`1, 4, 9, 16, 25, ?\` → \`1², 2², 3², 4², 5²\` → next \`6² = 36\`.

**F. Cube numbers:** \`1, 8, 27, 64, ?\` → \`1³, 2³, 3³, 4³\` → next \`5³ = 125\`.

**G. Prime number series:** \`2, 3, 5, 7, 11, 13, ?\` → next prime = **17** *(a prime has exactly two positive factors: 1 and itself)*.

**H. Second-difference & ×a + b patterns:**
- \`2, 6, 12, 20, 30, ?\` → differences \`+4, +6, +8, +10\`, next \`+12\` → **42** (or \`n(n+1)\`).
- \`5, 11, 23, 47, ?\` → \`×2 + 1\` → \`47 × 2 + 1\` = **95**.

Answer: 17, 30, 64, 8, 36, 125, 17, 42, 95

### **7.3 Alphabet series**

**Example 1:** \`A, C, E, G, ?\` → positions \`1, 3, 5, 7\` → next \`9\` = **I**.

**Example 2 (Two-direction pairs):** \`AZ, CX, EV, GT, ?\` → first goes \`+2\` (\`A,C,E,G,I\`), second goes \`−2\` (\`Z,X,V,T,R\`) → **IR**.

**Example 3 (Progressive letter jump):** \`B, D, G, K, P, ?\` → positions \`2, 4, 7, 11, 16\` (\`+2, +3, +4, +5\`), next \`+6 = 22\` = **V**.

Answer: I | IR | V

### **7.4 Alternating series**

When numbers rise and fall unpredictably in a zig-zag, separate **odd positions** and **even positions** into two independent sequences:

**Example:** \`2, 10, 4, 20, 6, 30, ?\`
- Odd positions: \`2, 4, 6, ?\` (+2 each) → next is **8**.
- Even positions: \`10, 20, 30\` (+10 each).

Answer: 8

### **7.5 Analogy**

Analogy questions test whether you can replicate the exact relationship from pair 1 (\`A : B\`) onto pair 2 (\`C : ?\`):

- **Word analogy:** \`Doctor : Hospital :: Teacher : ?\` (Worker : Workplace) → **School**. \`Book : Library :: Painting : Art Gallery\`.
- **Number analogy:** \`6 : 36 :: 7 : 49\` (\`n²\`); \`3 : 27 :: 4 : 64\` (\`n³\`).
- **Letter analogy:** \`ACE : BDF :: GIK : HJL\` (\`+1\` per letter).

Answer: School | 49 | HJL

### **7.6 Classification (Odd one out)**

Identify the single item that breaks the group rule:
- **Numbers:** \`2, 4, 8, 16, 25\` → First four are powers of 2; **25** does not belong. \`3, 5, 7, 9, 11\` → **9** is composite, others are prime.
- **Words:** \`Apple, Mango, Potato, Banana\` → **Potato** is a vegetable/tuber, others are fruits.
- **Pairs:** \`8:64, 5:25, 9:81, 4:20\` → **4:20** is \`n×5\`, others are \`n²\`.

Answer: 25 | 9 | Potato | 4:20

### **7.7 Data pattern recognition & matrices**

Compare **rows, columns, differences, squares/cubes, and opposite sectors** systematically rather than reading numbers in isolation:

- **Matrix rows:** \`(2, 3, 6), (4, 5, 20), (6, 7, ?)\` → product \`a × b\` → **42**.
- **Pythagorean rows:** \`(3, 4, 25), (5, 12, 169), (6, 8, ?)\` → \`a² + b²\` = \`36 + 64\` = **100**.
- **Clock mirror time shortcut:** subtract time from \`11:60\`. Mirror image of \`8:20\` = \`11:60 − 8:20\` = **3:40**.
- **Rotation modulo 360°:** Arrow at North rotating \`135°\` clockwise 3 times = \`405° mod 360° = 45°\` = **North-East**.

### **7.8 Attack plan & common traps**

1. Check **growth speed** first: slow growth → differences (1st then 2nd); steady jump → ×ratio; fast blow-up → squares, cubes, or factorials (\`×1, ×2, ×3...\`); zig-zag → interleaved odd/even sequences.
2. **Wrong-number trap:** Always verify your candidate rule on *all* remaining clean terms before concluding (e.g., \`2, 3, 5, 7, 11, 14, 17\` → \`14\` breaks consecutive primes, should be \`13\`).
3. **Analogy trap:** Check direction (\`Worker : Tool\` vs \`Tool : Worker\`) and grammatical type (noun vs verb).`,
  },
  {
    id: 'logical-word-sequence',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 8,
    title: '8. Logical Word Sequence',
    shortTitle: 'Logical Word Sequence',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('8.1 Meaning'),
      makeSubTopic('8.2 Natural progression'),
      makeSubTopic('8.3 Life-cycle sequence'),
      makeSubTopic('8.4 Educational sequence'),
      makeSubTopic('8.5 Manufacturing sequence'),
      makeSubTopic('8.6 Recruitment sequence'),
      makeSubTopic('8.7 Ranking and size sequence'),
      makeSubTopic('8.8 How to solve word sequence questions & dictionary order'),
    ],
    markdown: `## **8. Logical Word Sequence**

### **8.1 Meaning**

Logical word sequence means arranging words (usually numbered 1 to 5) in a meaningful order based on their real-world relationship. The sequence may depend on time, biological development, hierarchy/size, process workflow, or dictionary/alphabetical order.

### **8.2 Natural progression**

Arrange: \`Seed, Flower, Fruit, Plant\`.

Correct order: **Seed → Plant → Flower → Fruit** *(adding Sapling gives Seed → Sapling → Plant → Flower → Fruit)*.

Answer: Seed → Plant → Flower → Fruit

### **8.3 Life-cycle sequence**

Arrange: \`Egg, Butterfly, Pupa, Caterpillar\`.

Correct biological metamorphosis order: **Egg → Caterpillar → Pupa → Butterfly**.

Answer: Egg → Caterpillar → Pupa → Butterfly

### **8.4 Educational sequence**

Arrange: \`College, Primary School, University, High School\`.

Correct general progression: **Primary School → High School → College → University**.

Answer: Primary School → High School → College → University

### **8.5 Manufacturing sequence**

Arrange: \`Packaging, Raw Material, Production, Distribution\`.

Correct industrial pipeline: **Raw Material → Production → Packaging → Distribution**. *(Similarly for e-commerce: Browsing → Selection → Order → Payment → Delivery.)*

Answer: Raw Material → Production → Packaging → Distribution

### **8.6 Recruitment sequence**

Arrange: \`Joining, Application, Interview, Job Offer, Selection\`.

Correct hiring workflow: **Application → Interview → Selection → Job Offer → Joining**.

Answer: Application → Interview → Selection → Job Offer → Joining

### **8.7 Ranking and size sequence**

Arrange ascending biological hierarchy: \`Atom, Cell, Organ, Organ System, Organism\`.

Correct order: **Atom → Cell → Organ → Organ System → Organism**. *(Similarly: Millimetre < Centimetre < Metre < Kilometre; Minute < Hour < Day < Month < Year; Infant → Child → Teenager → Adult → Old man.)*

Answer: Atom → Cell → Organ → Organ System → Organism

### **8.8 How to solve word sequence questions & dictionary order**

1. Understand the exact meaning of every word.
2. Identify the ordering principle (time, scale/hierarchy, cause→effect workflow, or strict alphabetical dictionary order).
3. **Lock the starting stage and ending stage first** — this immediately eliminates 2–3 MCQ options!
4. Arrange the middle stages by asking *"Which step must happen before this one?"*
5. Check whether ascending or descending order is requested!

**Dictionary order example:** Arrange \`1. Reason, 2. Reaction, 3. Real, 4. Reap, 5. Reality\`.
Compare letter by letter: \`REAC\` (Reaction) < \`REAL\` (Real — shorter prefix always beats Reality) < \`REALITY\` < \`REAP\` < \`REAS\` (Reason) → **2, 3, 5, 4, 1**.

*Important:* Some word sequence questions may have more than one plausible order unless direction/context is specified. Always choose the order best supported by the prompt and options.`,
  },
  {
    id: 'data-sufficiency',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 9,
    title: '9. Data Sufficiency',
    shortTitle: 'Data Sufficiency',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('9.1 Meaning'),
      makeSubTopic('9.2 Standard format'),
      makeSubTopic('9.3 Five standard answer patterns'),
      makeSubTopic('9.4 Solved example – Age'),
      makeSubTopic('9.5 Solved example – Direction'),
      makeSubTopic('9.6 Solved example – Number'),
      makeSubTopic('9.7 Types of data sufficiency questions'),
      makeSubTopic('9.8 Common mistakes & extra examples'),
    ],
    markdown: `## **9. Data Sufficiency**

### **9.1 Meaning**

Data sufficiency is the process of determining whether the information provided is **enough to reach a unique, definite answer** to a question. You are not primarily tested on arithmetic calculation speed; you are tested on logical judgement!

### **9.2 Standard format**

Every standard data sufficiency prompt has three parts:
- One main **Question** (value, ratio, or Yes/No question)
- **Statement I**
- **Statement II**

### **9.3 Five standard answer patterns**

| Option | Standard Meaning |
| --- | --- |
| A | Statement I alone is sufficient (while Statement II alone is not) |
| B | Statement II alone is sufficient (while Statement I alone is not) |
| C | Both statements together are sufficient, but neither alone is sufficient |
| D | Either statement alone is sufficient |
| E | Both statements together are insufficient |

*Tip:* Always check the option lettering in your actual exam paper, as some tests swap the order of C, D, or E!

### **9.4 Solved example – Age**

**Question:** What is Ravi's age?
- **Statement I:** Ravi is 5 years older than Kumar.
- **Statement II:** Kumar is 20 years old.

*Analysis:*
- **Statement I alone:** Gives only the age difference (\`R − K = 5\`); Kumar's age is unknown → **Insufficient**.
- **Statement II alone:** Gives Kumar's age (\`K = 20\`), but nothing about Ravi → **Insufficient**.
- **Both together:** \`Ravi = 20 + 5 = 25\` (a unique value!).

Answer: C (Both statements together are sufficient)

### **9.5 Solved example – Direction**

**Question:** In which direction is Ravi facing?
- **Statement I:** Ravi turns right from North.
- **Statement II:** Ravi is facing East.

*Analysis:*
- **Statement I alone:** Right turn from North = East → **Sufficient**.
- **Statement II alone:** Facing East is stated explicitly → **Sufficient**.

Answer: D (Either statement alone is sufficient)

### **9.6 Solved example – Number**

**Question:** Is integer X an even number?
- **Statement I:** X is divisible by 4.
- **Statement II:** X is divisible by 2.

*Analysis:*
- Every integer divisible by 4 is a multiple of 2, hence **definitely even** → Statement I alone is **Sufficient**.
- Every integer divisible by 2 is by definition **even** → Statement II alone is **Sufficient**.

Answer: D (Both statements individually are sufficient)

### **9.7 Types of data sufficiency questions**

- Age-based sufficiency
- Number-based sufficiency (\`x²\`, divisibility, parity)
- Direction-based sufficiency
- Blood relation sufficiency
- Ranking-based sufficiency
- Percentage, profit/loss, and ratio sufficiency
- Geometry-based sufficiency (area, perimeter, radius/diameter)
- Logical condition sufficiency

### **9.8 Common mistakes & extra examples**

**Example (Quadratic ± trap).** Is x positive? \`I. x² = 9.\` \`II. x³ = 27.\`
*Solution.* I gives \`x = +3\` or \`−3\` (Yes AND No → Insufficient!). II gives uniquely \`x = +3\` (Definitely Yes → Sufficient!). → **Answer: B**.

**Example (Non-unique pair trap).** Find \`x + y\`. \`I. x − y = 4.\` \`II. xy = 12.\`
*Solution.* Together \`(6, 2)\` gives \`6 + 2 = 8\`, AND \`(-2, -6)\` gives \`-2 + (-6) = -8\`. Two distinct values → **Answer: E**.

**Common mistakes to avoid:**
1. Doing heavy arithmetic when you can already see the equation has a unique solution.
2. **Combining Statement I and II too early** before testing II completely alone!
3. Assuming missing constraints (like assuming *x* must be positive or an integer when unstated).
4. Accepting two possible answers (\`±3\`, \`8 or −8\`) as "sufficient".
5. Treating a "sometimes Yes, sometimes No" statement as sufficient for a Yes/No question (a statement that always answers "Definitely No" *is* sufficient!).`,
  },
];
