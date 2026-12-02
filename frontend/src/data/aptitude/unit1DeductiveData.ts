import { MasteryTopic, makeSubTopic } from './masteryGuideTypes';

export const UNIT1_DEDUCTIVE_TOPICS: MasteryTopic[] = [
  {
    id: 'deductive-reasoning',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 1,
    title: '1. Deductive Reasoning',
    shortTitle: 'Deductive Reasoning',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('1.1 Meaning'),
      makeSubTopic('1.2 Components of deductive reasoning'),
      makeSubTopic('1.3 Four fundamental types of statements'),
      makeSubTopic('1.4 Important rules'),
      makeSubTopic('1.5 Different question patterns'),
      makeSubTopic('1.6 Solved example'),
      makeSubTopic('1.7 Statement and assumption example'),
      makeSubTopic('1.8 Statement and argument example'),
      makeSubTopic('1.9 Two-premise syllogism chart & extra examples'),
      makeSubTopic('1.10 Tricks and common traps'),
    ],
    markdown: `## **1. Deductive Reasoning**

*Course 24SD311 · Aptitude and Coding Skills–1 — Complete Detailed Study Material.* Deductive reasoning checks whether you can draw **logically guaranteed conclusions** strictly from stated premises, without bringing in outside assumptions.

### **1.1 Meaning**

Deductive reasoning is a logical thinking process in which we use given facts or statements to arrive at a conclusion. It moves from a **general rule** to a **specific conclusion**.

**Example:**

- All humans need oxygen.
- Ravi is a human.
- Therefore, Ravi needs oxygen.

The conclusion is obtained strictly using the information provided. If the premises are true, the conclusion *must* be true.

### **1.2 Components of deductive reasoning**

| Component | Explanation |
| --- | --- |
| Premise | Information given in the question |
| Inference | Logical understanding of the premises |
| Conclusion | Result obtained from the premises |
| Validity | Whether the conclusion logically follows |

### **1.3 Four fundamental types of statements**

These four categorical statement forms are the foundation of all syllogism questions:

| Code | Name | Standard Form | Example | Exact Meaning |
| --- | --- | --- | --- | --- |
| Type A | Universal affirmative | All A are B | All doctors are educated | Every doctor belongs to the educated category |
| Type E | Universal negative | No A is B | No fish is a bird | There is no common member between the two groups |
| Type I | Particular affirmative | Some A are B | Some students are athletes | At least one student is an athlete |
| Type O | Particular negative | Some A are not B | Some students are not programmers | At least one student does not belong to the programmer category |

### **1.4 Important rules**

1. **All A are B** does *not* mean **All B are A**. (Valid partial conversion: *Some B are A*.)
2. **Some A are B** can be reversed cleanly to **Some B are A**.
3. **No A is B** can be reversed cleanly to **No B is A**.
4. **Some A are not B** cannot automatically be reversed.
5. Every conclusion must be supported strictly by the given information.
6. **Do not use outside knowledge.** Even if a premise says "All cats are tables", treat it as 100% true for that question.

### **1.5 Different question patterns**

- **Syllogisms** (2 or more premises with 2 or 3 conclusions)
- **Statement and conclusion** (cause-effect / direct consequence)
- **Statement and assumption** (silent unstated prerequisite)
- **Statement and argument** (strong vs weak policy/reasoned claim)
- **Cause and effect**
- **Logical deductions**

### **1.6 Solved example**

**Statements:**

- All computers are machines.
- All machines require energy.
- Some energy-consuming devices are portable.

**Conclusions:**

- I. All computers require energy.
- II. All portable devices are computers.
- III. Some machines are computers.

**Analysis:**

- **Conclusion I** follows through the transitive chain between computers → machines → require energy (\`A + A = A\`).
- **Conclusion II** does **not** follow ("some portable" is unlinked to "computers", and we cannot jump from "some" to "all").
- **Conclusion III** depends on whether the existence of computers is established; under the usual modern logical interpretation, universal statements alone do not establish existence (whereas classical/Aristotelian exam papers treat "Some B are A" as following from "All A are B").

**Important examination tip:** Be careful with the existence assumption in syllogisms. Follow the convention used by your question paper.

### **1.7 Statement and assumption example**

**Statement:** "The government introduced free online courses to improve students' technical skills."

**Possible assumptions:**

- Students need opportunities to improve technical skills.
- Online courses can help students learn.

*Analysis:* Negate either statement ("students do not need opportunities" or "online courses cannot help learn") and the original policy collapses. Therefore **both are reasonable underlying assumptions**.

Answer: Both assumptions I and II are implicit

### **1.8 Statement and argument example**

**Question:** Should colleges conduct placement training?

- **Argument 1:** Yes, because it helps students prepare for employment.
- **Argument 2:** No, because students should not learn anything outside their syllabus.

*Analysis:* Argument 1 gives a direct, practical, relevant reason aligned with college career outcomes. Argument 2 is weak and narrow-minded.

Answer: Only Argument 1 is strong

### **1.9 Two-premise syllogism chart & extra examples**

| Premise 1 | Premise 2 | Definite Conclusion |
| --- | --- | --- |
| All A are B (A) | All B are C (A) | All A are C (A) |
| All A are B (A) | No B is C (E) | No A is C (E) |
| Some A are B (I) | All B are C (A) | Some A are C (I) |
| Some A are B (I) | No B is C (E) | Some A are not C (O) |
| No A is B (E) | All B are C (A) | Some C are not A (O in C→A order) |
| All A are B (A) | Some B are C (I) | No definite conclusion |
| Some A are B (I) | Some B are C (I) | No definite conclusion |
| No A is B (E) | No B is C (E) | No definite conclusion |

**Example (Complementary pair — Either / Or).** Statements: Some A are B. Some B are C. Conclusions: I. Some A are C. II. No A is C.

*Solution.* Neither follows alone (\`I + I\` gives no definite conclusion). However, "Some A are C" (\`I\`) and "No A is C" (\`E\`) form a contradictory complementary pair covering every Venn diagram case.

Answer: Either Conclusion I or II follows

**Example (All + No).** Statements: All pens are books. No book is a table. Conclusions: I. No pen is a table. II. Some tables are pens.

*Solution.* \`A + E\` gives "No pen is a table", so Conclusion I follows. Conclusion II contradicts I.

Answer: Only Conclusion I follows

### **1.10 Tricks and common traps**

- **Rules of thumb:** Two particular premises (\`I + I\`, \`I + O\`, \`O + O\`) give no definite conclusion. Two negative premises (\`E + E\`, \`E + O\`, \`O + E\`) give no definite conclusion. If one premise is negative, the conclusion must be negative; if one premise is particular, the conclusion must be particular.
- **Negation test for assumptions:** Negate an assumption — if it destroys the logic of the speaker's statement, it is genuinely implicit.
- **Avoid extreme words:** Words like *only, always, never, all, every, will completely stop* in conclusions/assumptions are usually false traps unless the premise states them equally strongly.
- **Common trap:** Converting "All A are B" into "All B are A", or missing complementary \`Some / No\` and \`All / Some not\` pairs and marking "neither follows".`,
  },
  {
    id: 'blood-relations',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 2,
    title: '2. Blood Relations',
    shortTitle: 'Blood Relations',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('2.1 Meaning'),
      makeSubTopic('2.2 Basic relationship terminology'),
      makeSubTopic('2.3 Understanding generations'),
      makeSubTopic('2.4 Paternal and maternal relationships'),
      makeSubTopic('2.5 Direct relationship questions'),
      makeSubTopic('2.6 Indirect relationship questions'),
      makeSubTopic('2.7 Photograph-based questions'),
      makeSubTopic('2.8 Coded blood relations'),
      makeSubTopic('2.9 Important solving strategy'),
      makeSubTopic('2.10 Additional worked examples & common traps'),
    ],
    markdown: `## **2. Blood Relations**

### **2.1 Meaning**

Blood relation reasoning is the process of identifying family relationships using the information given in a question. These problems involve parents, siblings, grandparents, children, in-laws and extended family members.

### **2.2 Basic relationship terminology**

| Term | Exact Meaning |
| --- | --- |
| Father | Male parent |
| Mother | Female parent |
| Son | Male child |
| Daughter | Female child |
| Brother | Male sibling |
| Sister | Female sibling |
| Husband | Male spouse |
| Wife | Female spouse |
| Uncle | Parent's brother (or aunt's husband) |
| Aunt | Parent's sister (or uncle's wife) |
| Nephew | Sibling's son |
| Niece | Sibling's daughter |
| Grandfather | Parent's father |
| Grandmother | Parent's mother |
| Cousin | Child of an aunt or uncle |
| Father-in-law / Mother-in-law | Spouse's father / spouse's mother |
| Brother-in-law / Sister-in-law | Spouse's sibling or sibling's spouse |

### **2.3 Understanding generations**

Blood relations become much easier when you divide family members cleanly into generation levels:

- **+2 Generations above:** Grandfather / Grandmother (Grandparents)
- **+1 Generation above:** Father / Mother / Uncle / Aunt (Parents & in-laws)
- **0 Same generation:** Self / Spouse / Brother / Sister / Cousin (Siblings & cousins)
- **−1 Generation below:** Son / Daughter / Nephew / Niece (Children)
- **−2 Generations below:** Grandson / Granddaughter (Grandchildren)

### **2.4 Paternal and maternal relationships**

**Paternal side (Father's family):**

- Father's father = **Paternal grandfather**
- Father's mother = **Paternal grandmother**
- Father's brother = **Paternal uncle**
- Father's sister = **Paternal aunt**

**Maternal side (Mother's family):**

- Mother's father = **Maternal grandfather**
- Mother's mother = **Maternal grandmother**
- Mother's brother = **Maternal uncle**
- Mother's sister = **Maternal aunt**

### **2.5 Direct relationship questions**

**Example:** A is the father of B. B is the brother of C. How is A related to C?

*Step-by-step solution:*

1. Step 1: A is the father of B.
2. Step 2: B and C are siblings.
3. Step 3: Therefore, A is also the father of C.

Answer: Father

### **2.6 Indirect relationship questions**

**Example:** Ravi says, "The woman standing there is the daughter of my mother's only daughter." Assume Ravi is male and his mother has only one daughter. How is the woman related to Ravi?

*Step-by-step solution:*

1. Step 1: My mother's only daughter = Ravi's sister (since Ravi is male).
2. Step 2: The woman's mother = Ravi's sister. So the woman is Ravi's sister's daughter.

Answer: Niece

### **2.7 Photograph-based questions**

**Example:** Pointing to a photograph, Arun says: "The person in this photograph is the son of my father's father."

*Step-by-step solution:*

1. Step 1: Arun's father's father = Arun's paternal grandfather.
2. Step 2: Grandfather's son could be **Arun's father** OR **Arun's father's brother (uncle)** (unless the clue says "*only* son").

Therefore, without additional information, the exact relationship cannot be uniquely determined.

Answer: Father or Uncle (Cannot be uniquely determined)

### **2.8 Coded blood relations**

Sometimes relationships are represented by mathematical or custom symbols.

**Example:**
- \`A + B\` means A is the father of B.
- \`A − B\` means A is the sister of B.
- \`A × B\` means A is the mother of B.

**Question:** Find the relationship in \`P + Q − R\`.

*Interpretation:*
- \`P + Q\` → P is the father of Q (male parent, generation +1).
- \`Q − R\` → Q is the sister of R (female sibling, generation 0).
- Therefore, Q and R share the same father P, so P is also the father of R.

Answer: P is R's father

### **2.9 Important solving strategy**

- **Identify the person from whose perspective the question is asked** ("of A" vs "to B").
- **Find the first concrete link** ("my" / named person) and reduce backwards from the end of long phrases.
- **Move one relationship at a time** rather than jumping 3 links mentally.
- **Record gender wherever known** (Square \`[M]\` for male, Circle \`(F)\` for female, \`=\` for marriage, vertical line for parent-child).
- **Draw a family tree** immediately if the question involves more than 3 people.
- **Never assume a person's gender without evidence.** Names alone or gender-neutral words (*cousin, sibling, spouse, parent*) do not prove gender in standard aptitude exams.

### **2.10 Additional worked examples & common traps**

**Example (Classic mother-in-law chain).** Pointing to a lady, Arun said, "Her son is my son's maternal uncle." How is the lady related to Arun?

*Solution.* Arun's son's maternal uncle is the brother of Arun's wife. So the lady's son is Arun's wife's brother. The mother of Arun's wife's brother is Arun's wife's mother.

Answer: Mother-in-law

**Example (Family of six).** A and B are a married couple (A is male). C is B's son. D is C's wife. E is A's only brother. F is E's daughter. How is F related to C?

*Solution.* E is C's paternal uncle. F is the daughter of C's uncle, hence C's cousin.

Answer: Cousin

**Example (Identify the uncle).** Rani says, "My mother is the only daughter of Anil's mother." How is Anil related to Rani?

*Solution.* Anil's mother has only one daughter, who is Rani's mother. That daughter is Anil's sister, making Anil the brother of Rani's mother.

Answer: Maternal uncle

**Shortcut / Common traps:**
- **"Only" matters:** "Only daughter" guarantees no other female sibling exists; "only son" guarantees no brother exists.
- **Common trap:** Treating "my father's son" as always a brother — if the speaker is male and has no brothers, "my father's son" is **myself**!`,
  },
  {
    id: 'directional-sense',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 3,
    title: '3. Directional Sense',
    shortTitle: 'Directional Sense',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('3.1 Meaning'),
      makeSubTopic('3.2 Four main directions'),
      makeSubTopic('3.3 Left and right turns'),
      makeSubTopic('3.4 Turning angles'),
      makeSubTopic('3.5 Solved question'),
      makeSubTopic('3.6 Distance calculation'),
      makeSubTopic('3.7 Advanced concepts & shadow rules'),
      makeSubTopic('3.8 Extra worked examples & common traps'),
    ],
    markdown: `## **3. Directional Sense**

### **3.1 Meaning**

Directional sense reasoning tests your ability to understand movement, directions, turns and distances. You must determine the final facing direction, shortest displacement, or relative position of a person or town after a series of movements.

### **3.2 Four main directions**

**Cardinal directions:** North (Up, 0°), East (Right, 90°), South (Down, 180°), West (Left, 270°).

**Intermediate (intercardinal) directions:**
- **North-East (NE):** halfway between North and East (45°)
- **North-West (NW):** halfway between North and West (315°)
- **South-East (SE):** halfway between South and East (135°)
- **South-West (SW):** halfway between South and West (225°)

### **3.3 Left and right turns**

| Facing direction | Left turn (Anticlockwise 90°) | Right turn (Clockwise 90°) | About-turn (180°) |
| --- | --- | --- | --- |
| North | West | East | South |
| South | East | West | North |
| East | North | South | West |
| West | South | North | East |

*Golden rule:* Left and right always depend on the direction the person is **currently facing**, never fixed left/right on your paper!

### **3.4 Turning angles**

| Movement | Angle |
| --- | --- |
| Quarter turn | 90° |
| Half turn | 180° |
| Three-quarter turn | 270° |
| Full turn | 360° |

*Angle shortcut:* Measure clockwise from North (\`N = 0°, E = 90°, S = 180°, W = 270°\`). Add clockwise angles (\`+θ\`) and subtract anticlockwise angles (\`−θ\`), then wrap modulo \`360°\`.

### **3.5 Solved question**

**Problem:** A person walks 10 metres North, turns right and walks 5 metres, then turns right and walks 10 metres. Where is the person now?

*Solution:*

- Step 1: Move 10 m North → coordinates \`(0, +10)\`.
- Step 2: Turn right = East, move 5 m → coordinates \`(+5, +10)\`.
- Step 3: Turn right = South, move 10 m → coordinates \`(+5, 0)\`.

The 10 m northward and 10 m southward movements cancel out cleanly.

Answer: 5 metres East of the starting point

### **3.6 Distance calculation**

When a person moves in two perpendicular directions (net horizontal displacement \`x\` and net vertical displacement \`y\`), use **Pythagoras' theorem**:

\`D = √(x² + y²)\`

**Example:** Walk 6 km North and 8 km East.
- \`D = √(6² + 8²)\`
- \`D = √(36 + 64) = √100\`
- \`D = 10 km\` (North-East of the start)

*Memorise Pythagorean triples:* **(3, 4, 5)**, **(5, 12, 13)**, **(8, 15, 17)**, **(7, 24, 25)**, **(6, 8, 10)**.

Answer: 10 km (North-East)

### **3.7 Advanced concepts & shadow rules**

- Final facing direction after multiple turns
- Shortest straight-line distance from starting point (\`√(x² + y²)\`, not total distance walked)
- Minimum distance between two moving people
- **Shadow-based direction questions**
- Clockwise and anticlockwise angular movement (\`135°\`, \`225°\`)
- Multiple turns combining cardinal & intermediate directions

**Shadow questions rule:** In the usual Northern Hemisphere convention, the **Sun rises in the East in the morning** (so every shadow falls to the **West**), and the **Sun is in the West in the evening** (so every shadow falls to the **East**).

### **3.8 Extra worked examples & common traps**

**Example (Morning shadow).** One morning, Ravi stands facing a pole. His shadow falls to his left. Which direction is he facing?

*Solution.* In the morning, all shadows fall **West**. So Ravi's left = West. When facing **North**, your left hand points West.

Answer: North

**Example (Two people evening shadow).** At 5 pm, X and Y stand facing each other. X's shadow falls exactly to Y's right. Which direction is X facing?

*Solution.* In the evening, shadows fall **East**. So Y's right = East → Y faces **South**. Because X faces Y directly, X faces **North**.

Answer: North

**Example (Turning angles).** A person faces North, turns 135° clockwise, then 90° anticlockwise. Final direction?

*Solution.* \`0° + 135° − 90° = 45°\` clockwise from North = **North-East**.

Answer: North-East

**Common traps:**
- Confusing "turns right" (relative to current facing) with "goes East" (absolute compass direction).
- Adding total path length (\`10 + 5 + 10 = 25 m\`) instead of straight-line net displacement (\`5 m\`).
- Confusing the direction *A is from B* (look from B towards A) with the direction *B is from A*.`,
  },
  {
    id: 'puzzles',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 4,
    title: '4. Puzzles',
    shortTitle: 'Puzzles',
    difficulty: 'Moderate',
    subtopics: [
      makeSubTopic('4.1 Meaning'),
      makeSubTopic('4.2 Major types of puzzles'),
      makeSubTopic('4.3 Linear arrangement'),
      makeSubTopic('4.4 Circular arrangement'),
      makeSubTopic('4.5 Floor puzzles'),
      makeSubTopic('4.6 Scheduling puzzles'),
      makeSubTopic('4.7 How to solve complicated puzzles'),
      makeSubTopic('4.8 Extra worked examples (Truth-Liar, Age & Grid)'),
      makeSubTopic('4.9 Common traps'),
    ],
    markdown: `## **4. Puzzles**

### **4.1 Meaning**

Puzzles are problems that require you to arrange information logically according to a set of conditions. They test analytical ability, systematic elimination, deduction, and holding multiple constraints together accurately.

### **4.2 Major types of puzzles**

| Type | Main Concept Tested |
| --- | --- |
| Linear arrangement | People or objects in a straight row (single or parallel rows) |
| Circular arrangement | People seated around a circle facing inward or outward |
| Floor puzzle | Multi-storey building residents (numbered bottom 1 to top N) |
| Scheduling puzzle | Assigning events, exams or subjects to days/months/slots |
| Ranking puzzle | Comparing heights, ranks or test scores (\`> / <\`) |
| Comparison puzzle | Ordering ages, weights or quantities |
| Distribution puzzle | Matching people with professions, cities, colours or pets (Grid logic) |

### **4.3 Linear arrangement**

**Example:** Five students A, B, C, D and E sit in a row.
Conditions:
- A sits to the left of B.
- C sits to the right of B.
- D sits at the extreme left.
- E sits at the extreme right.

**One valid arrangement (Left to Right):** \`D — A — B — C — E\`

*Crucial note:* Notice that conditions do not always produce a *unique* arrangement. Never claim uniqueness unless every pair and gap is forced by the clues.

Answer: D, A, B, C, E (Middle = B)

### **4.4 Circular arrangement**

In circular arrangements, **always determine whether people face the centre or outside first**:

| Facing Direction | Left Turn Leads | Right Turn Leads |
| --- | --- | --- |
| Facing the Centre (Inward) | **Clockwise** | **Anticlockwise** |
| Facing Outside (Outward) | **Anticlockwise** | **Clockwise** |

**Example:** Six persons A, B, C, D, E, F sit around a table facing the centre. D sits opposite A. B sits immediately to the left of A. C sits second to the right of A. E is not adjacent to A. Who sits opposite B?

*Solution.* Fix A = Seat 1 (clockwise 1..6). Opposite A is D = Seat 4. Left of A (facing centre = clockwise) puts B = Seat 2. Second to the right of A (anticlockwise 1 → 6 → 5) puts C = Seat 5. Remaining seats are 3 and 6; E is not adjacent to A (so E ≠ 6) → E = Seat 3, F = Seat 6. Opposite B (Seat 2) is Seat 5 = **C**.

Answer: C

### **4.5 Floor puzzles**

**Example:** Five people A, B, C, D and E live on different floors of a five-storey building.
- A lives above B.
- C lives below B.
- D lives above A.
- E lives below C.

Combining the strict chain: \`E (Floor 1) → C (Floor 2) → B (Floor 3) → A (Floor 4) → D (Floor 5)\`.

Answer: E (bottom) → C → B → A → D (top)

### **4.6 Scheduling puzzles**

**Example:** Five subjects are taught from Monday to Friday.
- Mathematics is before English.
- Science is on Wednesday.
- Programming is on Friday.
- English is after Science.

*Solution.* Place fixed slots first (**Wednesday = Science**, **Friday = Programming**). Since English is after Science (Wed) and before Friday, **Thursday = English**. Mathematics must come before English, occupying Monday or Tuesday (with the fifth subject taking the remaining slot).

### **4.7 How to solve complicated puzzles**

1. **Read all clues once** to list every entity and attribute.
2. **Summarise clues in compact symbols** (\`A > B\`, \`A–B\`, \`A ≠ 3\`).
3. **Mark fixed positions first** (extremes, fixed days, opposite seats, exact floor numbers).
4. **Process restrictive / negative clues before open-ended ones.**
5. **Create a grid or table** (use ticks ✓ and crosses ✕ for distribution puzzles).
6. **Branch cleanly** when a clue gives 2 cases — test both until later clues eliminate one.
7. **Re-verify the final arrangement against *every* single clue.**

### **4.8 Extra worked examples (Truth-Liar, Age & Grid)**

**Example (Truth-teller and liar).** A says "B is a liar". B says "C is a liar". C says "A and B are both liars". Each person is either a truth-teller or a liar. Who is truthful?

*Solution.* If C were truthful, both A and B would be liars, making A's statement ("B is a liar") true — contradiction! So **C is a liar**. Since "A and B are both liars" is false, at least one of A or B is truthful. If A were truthful, B is a liar, making B's statement ("C is a liar") false — contradicting C being a liar. Hence **A is a liar** and **B is the only truth-teller**.

Answer: Only B is truthful

**Example (Age puzzle).** Ram is twice as old as Shyam. Five years ago Ram was three times as old as Shyam. Find their present ages.

*Solution.* \`2S − 5 = 3(S − 5) → 2S − 5 = 3S − 15 → S = 10\`, so \`Ram = 20\`. Check: 5 years ago, 15 and 5 (3:1).

Answer: Ram 20, Shyam 10

**Example (Grid distribution).** Three friends Anil, Binu, Chitra are doctor, engineer, teacher and own cat, dog, parrot. (1) Anil is not a doctor. (2) Engineer owns dog. (3) Binu owns parrot. (4) Chitra is not a teacher. (5) Teacher owns parrot.

*Solution.* By (3) and (5), Binu is **teacher** with **parrot**. By (1), Anil is not doctor (and teacher is taken), so Anil is **engineer** with **dog**. Thus Chitra is **doctor** with **cat**.

Answer: Anil: Engineer/Dog · Binu: Teacher/Parrot · Chitra: Doctor/Cat

### **4.9 Common traps**

- Mixing up **"immediately left"** (adjacent seat) with **"to the left"** (anywhere on the left side).
- Forgetting that **"between A and B"** excludes A and B themselves.
- Assuming people face the centre in a circular puzzle without checking whether some face outward.`,
  },
  {
    id: 'selection-tables',
    unitId: 'unit-1',
    partLabel: '24SD311 · Unit 1: Logical Reasoning',
    number: 5,
    title: '5. Selection Tables',
    shortTitle: 'Selection Tables',
    difficulty: 'Foundational',
    subtopics: [
      makeSubTopic('5.1 Meaning'),
      makeSubTopic('5.2 Understanding conditions'),
      makeSubTopic('5.3 Solved selection table'),
      makeSubTopic('5.4 Decision tables'),
      makeSubTopic('5.5 Important shortcut & exception rules'),
      makeSubTopic('5.6 Software Engineer worked scenario (7 cases)'),
      makeSubTopic('5.7 Common traps'),
    ],
    markdown: `## **5. Selection Tables**

### **5.1 Meaning**

Selection table reasoning involves selecting, rejecting, referring or wait-listing people or objects according to listed eligibility rules. This is also called **decision-making** or **eligibility-based reasoning** in placement tests.

### **5.2 Understanding conditions**

There are **five important condition types** that govern every rule table:

| Condition Type | Logical Rule | Example |
| --- | --- | --- |
| 1. AND condition | Both/all conditions must be satisfied | Candidate must know C **AND** Python |
| 2. OR condition | At least one condition must be satisfied | Candidate must know Java **OR** Python |
| 3. NOT condition | Condition must *not* occur (hard disqualifier) | Candidates with disciplinary records are **not** eligible |
| 4. IF condition | Conditional rule triggered only when premise holds | **If** candidate is a fresher, extra aptitude test is compulsory |
| 5. Either-or condition | One of two stated alternatives must be met | Candidate must have **either** a CS degree **or** approved certification |

### **5.3 Solved selection table**

A company is selecting software developers with these conditions:
- Must have a **Degree** (\`Yes\`)
- Must know **Java OR Python** (\`Yes\`)
- Must have **at least 2 years** of experience (\`>= 2 yrs\`)
- Must have **Good communication** skills

| Candidate | Degree | Java | Python | Experience | Communication | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| A | Yes | Yes | No | 3 years | Good | **Selected** (all met) |
| B | Yes | No | Yes | 1 year | Good | Rejected (fails experience) |
| C | Yes | Yes | Yes | 4 years | Good | **Selected** (all met) |
| D | No | Yes | No | 3 years | Good | Rejected (fails degree) |
| E | Yes | No | Yes | 3 years | Good | **Selected** (all met) |

Answer: A, C and E are Selected

### **5.4 Decision tables**

A clean decision matrix typically tracks:
- Candidate name / ID
- Qualification & Marks % (watch cutoff date!)
- Age as on reference date
- Work experience (years / months)
- Skills & Special conditions / Exceptions
- Final decision status (*Selected / Trainee / Referred to HOD / Waiting list / Not selected / Data inadequate*)

### **5.5 Important shortcut & exception rules**

- **Check mandatory "hard filter" conditions first** (e.g., Degree or Age without any exception clause). If a candidate fails a mandatory condition with no exception rule, reject them immediately without checking the remaining columns!
- **Apply boundaries strictly:** "At least 60%" includes \`60\` (\`≥ 60\`); "More than 60%" excludes \`60\` (\`> 60\`).
- **Exception rule scope:** Most exception clauses relax *only one specific condition* when all other conditions pass. If 2+ conditions fail, the exception cannot save the candidate.

### **5.6 Software Engineer worked scenario (7 cases)**

Conditions for Software Engineer:
- \`(i)\` Engineering graduate with ≥ 60% marks
- \`(ii)\` Age 21–30 years as on 31 Dec 2026
- \`(iii)\` Experience ≥ 2 years
- \`(iv)\` Written test ≥ 50% AND Interview ≥ 40%

*Exceptions:* **(a)** All met → Selected. **(b)** Only (iii) fails & Exp ≥ 1 yr → **Trainee**. **(c)** Only (i) fails & Science graduate ≥ 65% → **Referred to HOD**. **(d)** Else → **Not selected**.

| # | Profile Summary | Decision | Why |
| --- | --- | --- | --- |
| 1 | Engg 72%, Age 25, 3 yrs, Test 60%, Int 55% | **Selected** | Satisfies (i)–(iv) |
| 2 | Engg 65%, Age 29, 1.5 yrs, Test 55%, Int 45% | **Trainee** | Only (iii) fails, Exp ≥ 1 yr → Rule (b) |
| 3 | Science 70%, Age 24, 2 yrs, Test 58%, Int 50% | **Referred to HOD** | Only (i) fails, Science ≥ 65% → Rule (c) |
| 4 | Engg 58%, Age 26, 3 yrs, Test 62%, Int 48% | **Not selected** | Fails (i) and not Science graduate |
| 5 | Engg 80%, Age 31, 5 yrs, Test 70%, Int 60% | **Not selected** | Age 31 > 30; no exception covers age |
| 6 | Engg 62%, Age 22, 0.5 yrs, Test 65%, Int 50% | **Not selected** | Exp 0.5 yr < 1 yr even for Rule (b) |
| 7 | Engg 90%, Age 27, 4 yrs, Test 48%, Int 60% | **Not selected** | Test 48% < 50%, fails (iv) |

### **5.7 Common traps**

- Missing missing-data rules: if a column says nothing about Age/Degree and no default is given, mark **Cannot be determined / Data inadequate**, not Selected.
- Confusing **"more than 60%"** (\`> 60\`) with **"at least 60%"** (\`≥ 60\`).
- Applying an exception rule when more than one condition failed.`,
  },
];
