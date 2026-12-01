import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT1_DEDUCTIVE_TOPICS: MasteryTopic[] = [
  {
    id: 'coding-logic',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 1,
    title: '1. Coding Logic (Coding-Decoding)',
    shortTitle: 'Coding Logic (Coding-Decoding)',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('1.1 What is tested'),
      makeSubTopic('1.2 Alphabet position table (memorise this)'),
      makeSubTopic('1.3 Types of coding'),
      makeSubTopic('1.4 Seven worked examples'),
      makeSubTopic('1.5 Tricks and tips'),
      makeSubTopic('1.6 Common traps'),
    ],
    markdown: `## **1. Coding Logic (Coding-Decoding)**

Logical reasoning tests whether you can draw correct conclusions from given information. **Deductive reasoning** moves from general rules to a specific certain conclusion: if the premises are true, the conclusion *must* be true.

### **1.1 What is tested**

A word, number or phrase is converted into a coded form by some hidden rule. You must discover the rule and apply it to a new input. Coding logic checks pattern detection, alphabet fluency and systematic thinking.

### **1.2 Alphabet position table (memorise this)**

| Letter | Position | Letter | Position |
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

**Opposite letter rule:** the letter at position *p* has an opposite (mirror) letter at position **27 − p**. So A↔Z, B↔Y, C↔X, and M↔N.

**Memory trick for positions:** **EJOTY** = E(5), J(10), O(15), T(20), Y(25). From any letter, count forward or backward from the nearest EJOTY letter.

### **1.3 Types of coding**

1. **Letter shifting:** every letter moves forward or backward by a fixed number (+1, +2, −3).
2. **Progressive shifting:** shifts change by a pattern (+1, +2, +3, +4...).
3. **Alternating shifting:** +2, −1, +2, −1...
4. **Opposite-letter (mirror) coding:** A→Z, B→Y.
5. **Reverse-order coding:** the word is written backwards, then coded.
6. **Letter-to-number coding:** letters replaced by positions or by arithmetic on positions.
7. **Substitution coding:** whole words replaced by other words or symbols (e.g. "sky" is called "water").
8. **Sentence coding:** find the code of each word by comparing sentences.
9. **Mathematical operator coding:** operators are swapped (+ means ×) and you evaluate.
10. **Matrix or table coding:** a letter's code is its row and column index.

### **1.4 Seven worked examples**

**Example 1 (basic fixed shift).** If CAT is coded as DBU, what is the code for DOG?

*Solution.* C→D, A→B, T→U: each letter moves **+1**. So D→E, O→P, G→H.

Answer: EPH

**Example 2 (fixed shift, larger).** If PEN is coded as RGP, find the code for BOOK.

*Solution.* P→R (+2), E→G (+2), N→P (+2). Rule: **+2**. B→D, O→Q, O→Q, K→M.

Answer: DQQM

**Example 3 (progressive shift).** If LOGIC is coded as MQJMH, how is BRAIN coded?

*Solution.* L→M (+1), O→Q (+2), G→J (+3), I→M (+4), C→H (+5). The shifts increase by 1 each position. Apply to BRAIN: B+1=C, R+2=T, A+3=D, I+4=M, N+5=S.

Answer: CTDMS

**Example 4 (opposite letters).** Write COMPUTER in mirror-letter code.

*Solution.* Use 27 − position: C(3)→24=X, O(15)→12=L, M(13)→14=N, P(16)→11=K, U(21)→6=F, T(20)→7=G, E(5)→22=V, R(18)→9=I.

Answer: XLNKFGVI

**Example 5 (sentence coding).** In a code language, 'sun rises early' = 'ka mo ti', 'early bird sings' = 'ti ra pu', and 'sun sings loud' = 'ka pu zu'. What is the code for 'rises'?

*Solution.* Sentences 1 and 2 share only the word *early*, and the shared code is *ti*, so early = ti. Sentences 1 and 3 share only *sun*, and the shared code is *ka*, so sun = ka. In sentence 1, the remaining code is *mo*, so **rises = mo**. (Bonus: sings = pu, bird = ra.)

Answer: mo

**Example 6 (letter to number).** If DOG is written as 4-15-7, how is BAT written, and what is the sum of the code?

*Solution.* Letter positions: B=2, A=1, T=20, giving **2-1-20**. Sum = **23**. (DOG's sum is 26.)

Answer: 2-1-20 (Sum = 23)

**Example 7 (operator coding).** In a certain code, '×' means '+', '+' means '−', '−' means '÷' and '÷' means '×'. Evaluate 12 × 8 + 6 − 3 ÷ 2.

*Solution.* Replace each symbol by its true meaning: 12 + 8 − 6 ÷ 3 × 2. By BODMAS, divide and multiply left to right first: 6 ÷ 3 = 2, then 2 × 2 = 4. Now 12 + 8 − 4 = 16.

Answer: 16

### **1.5 Tricks and tips**

- **Always compare position by position first.** Write the original and the code one under another and compute the difference for each letter. If all differences are the same, it is a fixed shift.
- If differences look random, check for **reverse order**, **mirror letters**, or **alternating signs**.
- For long words with progressive shifts, write the shift sequence above the letters (+1 +2 +3...).
- For **sentence coding**, the common word between two sentences must correspond to the common code. This is the master trick.
- For **mirror coding**, remember that a letter and its mirror always add up to **27** (A+Z, B+Y, ...).
- When letters go past Z, **wrap around**: Y + 3 = B (25 + 3 = 28 → 28 − 26 = 2).

### **1.6 Common traps**

- Forgetting to wrap around the alphabet.
- Applying a shift to the wrong direction (forward vs backward).
- In operator coding, not applying BODMAS after the swap.
- In sentence coding, assuming word order inside a code equals word order in the sentence (it often does not).`,
  },
  {
    id: 'directional-sense',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 2,
    title: '2. Directional Sense',
    shortTitle: 'Directional Sense',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('2.1 What is tested'),
      makeSubTopic('2.2 The compass and turns'),
      makeSubTopic('2.3 Core tools'),
      makeSubTopic('2.4 Seven worked examples'),
      makeSubTopic('2.5 Tricks and tips'),
      makeSubTopic('2.6 Common traps'),
    ],
    markdown: `## **2. Directional Sense**

### **2.1 What is tested**

A person or object moves through a series of turns and distances. You must find the final direction, the distance from the start, or the relative position of two points. This tests spatial visualisation and basic geometry.

### **2.2 The compass and turns**

The four **cardinal directions** are North (N), East (E), South (S) and West (W). The four **intercardinal directions** are North-East (NE), South-East (SE), South-West (SW) and North-West (NW).

| Facing | Right turn gives | Left turn gives | About-turn gives |
| --- | --- | --- | --- |
| North | East | West | South |
| East | South | North | West |
| South | West | East | North |
| West | North | South | East |

**Angle view:** measure directions clockwise from North: N=0°, E=90°, S=180°, W=270°. A **right turn (clockwise)** of θ adds θ. A **left turn (anticlockwise)** of θ subtracts θ.

### **2.3 Core tools**

- **Coordinate method:** treat the start as (0, 0). East is +x, West is −x, North is +y, South is −y. Track the coordinates after every move. This never fails.
- **Pythagoras:** straight-line distance = √(x² + y²). Common triples: **(3,4,5)**, **(5,12,13)**, **(8,15,17)**, **(7,24,25)**.
- **Shadow rule:** In the **morning** the sun is in the East, so shadows fall to the **West**. In the **evening** the sun is in the West, so shadows fall to the **East**. At noon the shadow is very short (points North in the northern hemisphere, depending on the sun's declination).

### **2.4 Seven worked examples**

**Example 1 (simple loop).** Rahul walks 10 m North, turns right and walks 5 m, then turns right again and walks 10 m. How far is he from the start, and in which direction?

*Solution.* Start (0,0). North 10 → (0,10). Right of North is East: 5 m → (5,10). Right of East is South: 10 m → (5,0). He is **5 m East** of the start.

Answer: 5 m East

**Example 2 (Pythagoras).** A man walks 6 km East and then 8 km North. What is his shortest distance from the start?

*Solution.* Position (6, 8). Distance = √(36 + 64) = √100 = **10 km** (North-East of the start).

Answer: 10 km (North-East)

**Example 3 (turning by angles).** A person faces North. He turns 135° clockwise and then 90° anticlockwise. Which direction does he face now?

*Solution.* Use angles from North: 0° + 135° = 135° (South-East). Then 135° − 90° = 45°. 45° is **North-East**.

Answer: North-East

**Example 4 (shadow).** One morning, Ravi stands facing a pole. His shadow falls to his left. Which direction is he facing?

*Solution.* In the morning, shadows fall West. His left is therefore West. If West is on his left, he faces **North** (facing North, left = West).

Answer: North

**Example 5 (multi-step with left turns).** A starts from a point and walks 4 km West, turns left and walks 3 km, turns left again and walks 4 km, then turns right and walks 2 km. How far is he from the start and in which direction?

*Solution.* Start (0,0). West 4 → (−4,0). Facing West, left is South: 3 km → (−4,−3). Facing South, left is East: 4 km → (0,−3). Facing East, right is South: 2 km → (0,−5). Distance = 5 km, direction **South** of the start.

Answer: 5 km South

**Example 6 (relative position of towns).** Town P is 12 km North of town Q. Town R is 5 km East of Q. Find the distance PR and the direction of P from R.

*Solution.* Place Q at (0,0), P at (0,12), R at (5,0). PR = √(5² + 12²) = **13 km**. P is to the left (West) and above (North) of R, so P is **North-West** of R.

Answer: 13 km, North-West

**Example 7 (two shadows).** At 5 pm, X and Y stand facing each other. X's shadow falls exactly to Y's right. Which direction is X facing?

*Solution.* In the evening, shadows fall East. X's shadow points East, and that is Y's right. If Y's right is East, Y faces **South**. X faces Y, so X faces **North**.

Answer: North

### **2.5 Tricks and tips**

- **Draw, do not imagine.** A quick sketch with coordinates removes almost all errors.
- **Memorise the right-turn cycle:** N → E → S → W → N. Left turns go backwards in this cycle.
- **Net displacement:** sum all East-West moves into one number and all North-South moves into another. Intermediate path length does not matter for the final distance.
- **Shadow shortcut:** morning = shadow West, evening = shadow East; the sun is always opposite to the shadow.
- **Compare direction of A from B:** the direction of A *from* B is the direction you look from B towards A. Reversing it gives the direction of B from A.

### **2.6 Common traps**

- Confusing "turns right" (relative to the *current* facing) with "goes East" (absolute).
- Adding the total path length instead of the net displacement.
- Forgetting that a left turn from West leads to South, not North.`,
  },
  {
    id: 'blood-relations',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 3,
    title: '3. Blood Relations',
    shortTitle: 'Blood Relations',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('3.1 What is tested'),
      makeSubTopic('3.2 Relationship dictionary'),
      makeSubTopic('3.3 Core method'),
      makeSubTopic('3.4 Coded blood-relation problems'),
      makeSubTopic('3.5 Seven worked examples'),
      makeSubTopic('3.6 Tricks and tips'),
      makeSubTopic('3.7 Common traps'),
    ],
    markdown: `## **3. Blood Relations**

### **3.1 What is tested**

You are given statements describing family relationships. You must work out how two persons are related. It is pure logical decoding of the family tree and tests careful reading and generational thinking.

### **3.2 Relationship dictionary**

| Relation | Meaning |
| --- | --- |
| Father's/Mother's father | Grandfather (paternal / maternal) |
| Father's/Mother's mother | Grandmother |
| Father's/Mother's brother | Uncle (paternal / maternal) |
| Father's/Mother's sister | Aunt (paternal / maternal) |
| Uncle's/Aunt's children | Cousins |
| Mother's/Father's son (other than self) | Brother |
| Brother's/Sister's son | Nephew |
| Brother's/Sister's daughter | Niece |
| Wife's/Husband's father | Father-in-law |
| Wife's/Husband's brother | Brother-in-law |
| Sister's husband | Brother-in-law |
| Son's wife | Daughter-in-law |
| Daughter's husband | Son-in-law |
| Wife's/Husband's sister | Sister-in-law |

### **3.3 Core method**

1. **Read from the person who is described to the person who is asked about.** Work in small steps.
2. **Draw a tree:** use a square for male, a circle for female, a horizontal line (=) for marriage, a vertical line for parent-child, and a horizontal line above siblings.
3. **Track generations:** parents are one level above, grandparents two levels above, children one level below.
4. **Do not assume gender** unless the statement tells you. Words like "cousin", "sibling" and "spouse" are gender-neutral.

### **3.4 Coded blood-relation problems**

In many tests, symbols represent relations. Example: A + B means A is the mother of B; A − B means A is the brother of B; A × B means A is the sister of B. Decode each symbol, draw the tree and determine the requested relation.

### **3.5 Seven worked examples**

**Example 1 (basic).** Pointing to a man, Sita says, "He is the son of my father's only sister." How is the man related to Sita?

*Solution.* Father's sister's son is a **cousin** (paternal cousin). The man is Sita's cousin.

Answer: Cousin

**Example 2 (chain of generations).** A is B's sister. C is B's mother. D is C's father. E is D's mother. How is A related to D?

*Solution.* A and B are siblings; C is their mother. D is C's father, i.e. the maternal grandfather of A and B. So A is D's **granddaughter** (A is female because she is called a sister). E is D's mother, the great-grandmother of A.

Answer: Granddaughter

**Example 3 (classic Arun problem).** Pointing to a lady, Arun said, "Her son is my son's maternal uncle." How is the lady related to Arun?

*Solution.* Arun's son's maternal uncle is the brother of Arun's wife. So the lady's son is Arun's wife's brother. The lady is the mother of Arun's wife's brother, which means she is Arun's wife's mother. Therefore the lady is Arun's **mother-in-law**.

Answer: Mother-in-law

**Example 4 (coded relations).** If P + Q means P is the mother of Q, and Q − R means Q is the brother of R, how is P related to R in P + Q − R?

*Solution.* P is the mother of Q. Q is the brother of R, so Q and R are siblings with the same mother. Hence P is the **mother of R**.

Answer: Mother

**Example 5 (family of six).** In a family of six persons A to F: A and B are a married couple (A is male). C is B's son. D is C's wife. E is A's only brother. F is E's daughter. How is F related to C?

*Solution.* A's only brother E is C's paternal uncle. F, E's daughter, is the daughter of C's uncle, i.e. C's **cousin** (female). Hence F is C's cousin sister.

Answer: Cousin

**Example 6 (long chain).** Priya is the daughter of the wife of the brother of the mother of Mohan. How is Priya related to Mohan?

*Solution.* Mohan's mother's brother is Mohan's maternal uncle. That uncle's wife is Mohan's maternal aunt. Her daughter is Mohan's **maternal cousin** (female).

Answer: Maternal cousin

**Example 7 (identify the uncle).** Rani says, "My mother is the only daughter of Anil's mother." How is Anil related to Rani?

*Solution.* Anil's mother has one daughter, who is Rani's mother. That daughter is Anil's sister. So Anil is the brother of Rani's mother, i.e. Rani's **maternal uncle**.

Answer: Maternal uncle

### **3.6 Tricks and tips**

- **Reduce from the end.** Start with the last link in the chain and simplify one step at a time ("mother's brother" becomes "maternal uncle", then "maternal uncle's wife" becomes "maternal aunt").
- **"Only" matters.** "Only daughter" ensures that the daughter is the sole female child, which often lets you conclude that a stated person is the sibling.
- **Use +/− tables** for coded problems: draw the tree after decoding each symbol, then read the relation.
- **Gender clues** such as "he", "sister", "father" are valuable. If gender is unknown, the answer may be "cannot be determined" or a neutral term like "cousin" or "sibling".
- **Pointing problems** ("pointing to a photograph...") usually hide a two-step relation. Always first convert "my father's son" into "brother (or myself)".

### **3.7 Common traps**

- Treating "my father's son" as always a brother; it can also be *myself* if I am male.
- Mixing maternal and paternal sides when naming uncles and aunts.
- Ignoring in-law relations after marriage links.`,
  },
  {
    id: 'objective-reasoning',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 4,
    title: '4. Objective Reasoning (Syllogisms, Conclusions, Assumptions and Arguments)',
    shortTitle: 'Objective Reasoning (Syllogisms & Logic)',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('4.1 What is tested'),
      makeSubTopic('4.2 Syllogism foundations'),
      makeSubTopic('4.3 Seven worked examples'),
      makeSubTopic('4.4 Tricks and tips'),
      makeSubTopic('4.5 Common traps'),
    ],
    markdown: `## **4. Objective Reasoning (Syllogisms, Conclusions, Assumptions and Arguments)**

### **4.1 What is tested**

Objective reasoning asks you to judge statements **only** on the basis of the information given, not on general knowledge or personal opinion. It includes four common formats:

1. **Syllogisms:** decide which conclusions follow from two or more premises.
2. **Statement and conclusion:** judge whether a conclusion logically follows from a statement.
3. **Statement and assumption:** find what the speaker silently takes for granted.
4. **Statement and argument:** decide whether an argument is strong (relevant and substantial) or weak.

### **4.2 Syllogism foundations**

Every categorical statement has one of four forms:

| Type | Form | Example |
| --- | --- | --- |
| A (universal affirmative) | All A are B | All birds are animals |
| E (universal negative) | No A is B | No bird is a fish |
| I (particular affirmative) | Some A are B | Some birds are black |
| O (particular negative) | Some A are not B | Some birds are not black |

**Valid conversions (what you may flip):**

- All A are B → **Some B are A** (partial conversion only; "All B are A" is NOT valid).
- No A is B → **No B is A**.
- Some A are B → **Some B are A**.
- Some A are not B → **no valid conversion**.

**Two-premise results (middle term is B):**

| Premise 1 | Premise 2 | Conclusion |
| --- | --- | --- |
| All A are B | All B are C | All A are C |
| All A are B | No B is C | No A is C |
| Some A are B | All B are C | Some A are C |
| Some A are B | No B is C | Some A are not C |
| No A is B | All B are C | Some C are not A (conclusion in the order C, A) |
| All A are B | Some B are C | **No definite conclusion** |
| Some A are B | Some B are C | **No definite conclusion** |
| No A is B | No B is C | **No definite conclusion** |

**Rules of thumb:**

- Two particular premises give no conclusion.
- Two negative premises give no conclusion.
- If one premise is negative, the conclusion must be negative.
- If one premise is particular, the conclusion must be particular.
- **Complementary pair rule:** if two conclusions share the same subject and predicate and are contradictory (Some A are C / No A is C, or All A are C / Some A are not C) and neither follows alone, then **"either I or II follows"**.
- **Venn diagram method:** draw a circle per term. "All A are B" puts circle A completely inside B. "No A is B" draws two separate circles. "Some A are B" draws overlapping circles. A conclusion follows only if it is true in *every possible diagram*.

### **4.3 Seven worked examples**

**Example 1.** Statements: All dogs are animals. All animals are living beings. Conclusions: I. All dogs are living beings. II. Some living beings are dogs.

*Solution.* From A+A we get "All dogs are living beings", so I follows. Converting I partially gives "Some living beings are dogs", so II also follows.

Answer: Both follow

**Example 2.** Statements: All pens are books. No book is a table. Conclusions: I. No pen is a table. II. Some tables are pens.

*Solution.* A + E gives "No pen is a table": I follows. II would contradict I (pens and tables do not overlap), so II does not follow.

Answer: Only I follows

**Example 3.** Statements: Some engineers are doctors. All doctors are teachers. Conclusions: I. Some engineers are teachers. II. All teachers are doctors.

*Solution.* I + A gives "Some engineers are teachers": I follows. II is a reverse of the second premise and is not valid.

Answer: Only I follows

**Example 4 (complementary pair).** Statements: Some A are B. Some B are C. Conclusions: I. Some A are C. II. No A is C.

*Solution.* I + I gives no definite conclusion, so neither follows alone. But "Some A are C" and "No A is C" are contradictory; exactly one must be true.

Answer: Either I or II follows

**Example 5 (statement and conclusion).** Statement: The government has increased fuel prices by 10%. Conclusions: I. Transport costs are likely to rise. II. People will stop using vehicles.

*Solution.* I is a reasonable, direct consequence of higher fuel prices. II is an extreme claim that cannot be derived.

Answer: Only I follows

**Example 6 (statement and assumption).** Statement: "Please carry an umbrella, it may rain today." Assumptions: I. An umbrella protects from rain. II. It will certainly rain today.

*Solution.* The advice only makes sense if an umbrella protects from rain, so I is implicit. The statement says "may rain", so II contradicts it.

Answer: Only I is implicit

**Example 7 (strong or weak argument).** Question: Should plastic bags be banned? Arguments: I. Yes, they take hundreds of years to decompose and harm marine life. II. No, because plastic is a man-made material.

*Solution.* I gives a relevant, substantial reason. II is true but irrelevant to the policy.

Answer: Only I is strong

### **4.4 Tricks and tips**

- Draw Venn diagrams for every syllogism until you are fluent; accuracy beats speed here.
- **"Definitely" cases only.** A conclusion that is merely *possible* does not follow in standard exam rules.
- Be suspicious of extreme words such as *all, never, only, always, certainly, will stop* in conclusions and assumptions. They are usually wrong unless the statement is equally strong.
- **Assumption test (negation test):** negate the assumption. If the statement collapses, the assumption was implicit.
- **Strong argument test:** is it (a) relevant to the issue, (b) based on facts or sound logic and (c) not a mere opinion or an emotional appeal?
- **Ignore real-world facts that are not mentioned.** If the premise says "All cats are tables", accept it for the question.

### **4.5 Common traps**

- Converting "All A are B" into "All B are A".
- Missing the complementary pair and marking both conclusions as "neither".
- Judging by real-world truth rather than by the given statements.`,
  },
  {
    id: 'selection-tables',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 5,
    title: '5. Selection Tables (Decision-Making and Eligibility Reasoning)',
    shortTitle: 'Selection Tables (Decision-Making)',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('5.1 What is tested'),
      makeSubTopic('5.2 Method'),
      makeSubTopic('5.3 Worked scenario'),
      makeSubTopic('5.4 Seven worked examples'),
      makeSubTopic('5.5 Tricks and tips'),
      makeSubTopic('5.6 Common traps'),
    ],
    markdown: `## **5. Selection Tables (Decision-Making and Eligibility Reasoning)**

### **5.1 What is tested**

A company or institution lists **eligibility conditions** and **special rules**. You are given the profile of each candidate and must decide the outcome (select, reject, refer or put on a waiting list). It tests careful reading and rule application, with no hidden mathematics.

### **5.2 Method**

1. **Number each condition** and write a shortcut such as "Edu", "Age", "Exp", "Test", "Int".
2. **Create a tick/cross grid** for every candidate against every condition.
3. **Check special rules in order.** The standard rule (all conditions met) comes first, followed by exceptions.
4. **Apply thresholds exactly.** "At least 60%" includes 60; "more than 60%" excludes it. "Not below 21" includes 21; "below 21" excludes it.
5. **Do not use outside knowledge.** If the data is missing, the answer is "Cannot be determined" or "Data inadequate".

### **5.3 Worked scenario**

A company recruits Software Engineers with these conditions. The candidate must:

- (i) Be an Engineering graduate with at least 60% marks.
- (ii) Be at least 21 and not more than 30 years of age as on 31 December 2026.
- (iii) Have at least 2 years of work experience.
- (iv) Have scored at least 50% in the written test and at least 40% in the interview.

**Special rules:**

- (a) If all conditions are satisfied, the candidate is **Selected**.
- (b) If all conditions except (iii) are satisfied and the candidate has at least 1 year of experience, the candidate is offered **Trainee** role.
- (c) If all conditions except (i) are satisfied and the candidate is a Science graduate with at least 65% marks, the case is **Referred to HOD**.
- (d) In every other case the candidate is **Not selected**.

### **5.4 Seven worked examples**

| # | Degree/Marks | Age | Experience | Test | Interview |
| --- | --- | --- | --- | --- | --- |
| 1 | Engineering, 72% | 25 | 3 yrs | 60% | 55% |
| 2 | Engineering, 65% | 29 | 1.5 yrs | 55% | 45% |
| 3 | Science, 70% | 24 | 2 yrs | 58% | 50% |
| 4 | Engineering, 58% | 26 | 3 yrs | 62% | 48% |
| 5 | Engineering, 80% | 31 | 5 yrs | 70% | 60% |
| 6 | Engineering, 62% | 22 | 0.5 yrs | 65% | 50% |
| 7 | Engineering, 90% | 27 | 4 yrs | 48% | 60% |

**Example 1.** Engineering, 72% passes (i); age 25 passes (ii); 3 years passes (iii); test 60 and interview 55 pass (iv). All satisfied.

Answer: Selected

**Example 2.** Degree and marks pass; age 29 passes; experience 1.5 years fails (iii), but is at least 1 year; test and interview pass. Rule (b) applies.

Answer: Trainee

**Example 3.** Only condition (i) fails. The candidate is a Science graduate with 70%, which is at least 65%. Rule (c) applies.

Answer: Referred to HOD

**Example 4.** Marks 58% fail (i), and the candidate is an Engineering graduate, so rule (c) does not apply.

Answer: Not selected

**Example 5.** Age 31 exceeds 30, failing (ii). No special rule covers age.

Answer: Not selected

**Example 6.** Experience is 0.5 years, below even the 1-year minimum of rule (b).

Answer: Not selected

**Example 7.** The test score of 48% is below 50%, failing (iv). No rule rescues it, despite excellent marks and experience.

Answer: Not selected

### **5.5 Tricks and tips**

- **Eliminate first on hard filters** such as age and marks that no special rule relaxes. This quickly shortens the list.
- **Check boundary values twice** (exactly 60%, exactly 30 years).
- **Read special rules for what they relax.** Each exception usually relaxes only one condition, so more than one failure usually means rejection.
- **Watch the reference date** for age conditions. Always compute age as on the stated date.
- **Do not mix "and" and "or".** Condition lists joined by "and" require all; "or" requires any.

### **5.6 Common traps**

- Using the wrong inequality ("more than" vs "at least").
- Applying a special rule when more than one condition fails.
- Using real-world logic such as "a Science graduate with high marks is surely good" when the rules do not say so.`,
  },
  {
    id: 'puzzles',
    unitId: 'unit-1',
    partLabel: 'Part A: Deductive Reasoning',
    number: 6,
    title: '6. Puzzles',
    shortTitle: 'Puzzles',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('6.1 What is tested'),
      makeSubTopic('6.2 Types of puzzles'),
      makeSubTopic('6.3 Master method'),
      makeSubTopic('6.4 Seven worked examples'),
      makeSubTopic('6.5 Tricks and tips'),
      makeSubTopic('6.6 Common traps'),
    ],
    markdown: `## **6. Puzzles**

### **6.1 What is tested**

Puzzles give several clues about a group of people or objects, and you must deduce arrangements, attributes or orders. They test systematic elimination and the ability to hold several constraints at once.

### **6.2 Types of puzzles**

- **Ranking/ordering:** tallest to shortest, first to last, oldest to youngest.
- **Linear arrangement:** persons in a row, facing north or south.
- **Circular arrangement:** persons around a table, facing the centre or outward.
- **Scheduling/days/months:** assigning tasks or subjects to days.
- **Floor puzzles:** a multi-storey building where each floor has an occupant.
- **Matrix/grid logic:** several attributes (profession, pet, colour) to match.
- **Truth-teller and liar puzzles.**
- **Age and number puzzles.**
- **Cryptarithms and digit puzzles.**

### **6.3 Master method**

1. **Summarise clues in symbols** (A > B means A is taller than B; A–B means adjacent).
2. **Place the most definite clue first** (fixed positions, extremes, absolutes).
3. **Process clues with the fewest possibilities** before open-ended ones.
4. **Use a grid for matching puzzles:** put a tick for a confirmed match and a cross for an elimination.
5. **Branch carefully:** if two cases arise, work out both, then check which survives later clues.
6. **Verify the final answer against *every* clue.**

### **6.4 Seven worked examples**

**Example 1 (ranking).** P is taller than Q. Q is taller than R. S is taller than P. Who is the shortest?

*Solution.* Combine: S > P > Q > R. The shortest is **R**.

Answer: R

**Example 2 (linear arrangement).** Five persons A, B, C, D, E sit in a row facing north. A sits at the extreme left. B sits two places to the right of A. C sits immediately to the left of D. Who sits in the middle?

*Solution.* Positions 1 to 5 from the left. A=1, B=3. The remaining positions are 2, 4, 5 for C, D, E. C is immediately left of D, so C and D must take adjacent places: only positions 4 and 5 work (C=4, D=5). Hence E=2. The order is A, E, B, C, D. The middle person (position 3) is **B**.

Answer: B

**Example 3 (circular arrangement).** Six persons A, B, C, D, E, F sit around a table facing the centre. D sits opposite A. B sits immediately to the left of A. C sits second to the right of A. E is not adjacent to A. Who sits opposite B?

*Solution.* Number seats clockwise 1 to 6 with A=1; D opposite means D=4. For someone facing the centre, the **left is clockwise** and the **right is anticlockwise**. So B (immediate left of A) is at seat 2. C (second to the right of A) is at seat 5 (1→6→5). The free seats are 3 and 6. Seat 6 is adjacent to A, so E=3 and F=6. Opposite B (seat 2) is seat 5, which is **C**.

Answer: C

**Example 4 (truth-teller and liar).** A says "B is a liar". B says "C is a liar". C says "A and B are both liars". Each is either a truth-teller or a liar. Who is truthful?

*Solution.* Suppose C is truthful. Then A and B are both liars, but A's statement "B is a liar" would then be true, a contradiction. So C is a liar. Then the statement "A and B are both liars" is false, so at least one of A, B is truthful. If A were truthful, B is a liar, and B's statement "C is a liar" would be false, contradicting C being a liar. So A is a liar, hence B is truthful. Check: B says C is a liar (true); A says B is a liar (false, consistent with A lying); C's statement is false (consistent). **Only B is truthful.**

Answer: Only B is truthful

**Example 5 (scheduling).** A professor teaches five subjects P, Q, R, S, T, one on each day from Monday to Friday. Q is taught on the day immediately after P. R is not taught on Monday. S is taught before P. T is taught on Friday. On which day is S taught?

*Solution.* T takes Friday, so P, Q, R, S fill Monday to Thursday. Who can take Monday? P cannot (S is before P), Q cannot (P is before Q), R cannot (given). So S is taught on **Monday**. (The remaining order is P, Q, R in Tue/Wed/Thu with P and Q consecutive: two possibilities, but S is fixed.)

Answer: Monday

**Example 6 (age puzzle).** Ram is twice as old as Shyam. Five years ago Ram was three times as old as Shyam. Find their present ages.

*Solution.* Let Shyam = S, Ram = 2S. Five years ago: 2S − 5 = 3(S − 5) → 2S − 5 = 3S − 15 → S = 10. Ram = 20. Check: 5 years ago, 15 and 5, ratio 3:1.

Answer: Ram 20, Shyam 10

**Example 7 (grid logic).** Three friends Anil, Binu and Chitra are a doctor, an engineer and a teacher (not necessarily in that order) and own a cat, a dog and a parrot. Clues: (1) Anil is not a doctor. (2) The engineer owns the dog. (3) Binu owns the parrot. (4) Chitra is not a teacher. (5) The teacher owns the parrot. Match everyone.

*Solution.* From (3) and (5), the parrot owner Binu is the teacher. Chitra is not the teacher (already used) and the remaining professions are doctor and engineer for Anil and Chitra. Anil is not a doctor, so Anil is the engineer (owns the dog by clue 2), and Chitra is the doctor, owning the cat.

Answer: Anil: engineer, dog | Binu: teacher, parrot | Chitra: doctor, cat

### **6.5 Tricks and tips**

- **Start where the information is richest:** extreme positions, fixed days, "opposite" pairs.
- **In circular puzzles, always fix facing direction first.** Facing the centre: left = clockwise. Facing outward: left = anticlockwise.
- **Write possibilities, not guesses.** If a clue gives two options, note both and keep working; later clues will remove one.
- **Use negative clues as eliminations in grids;** they are as valuable as positive ones.
- **Always do a final verification** by re-reading each clue against the finished arrangement.
- **Liar puzzles:** assume one person's status, follow consequences, and look for contradictions.

### **6.6 Common traps**

- Mixing up "immediately left" (adjacent) with "to the left" (anywhere on the left).
- Misreading "second to the right" as "two persons to the right" when counting from different starting points.
- Forgetting that "between A and B" excludes A and B themselves.`,
  },
];
