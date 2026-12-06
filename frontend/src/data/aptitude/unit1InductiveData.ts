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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–4. How Coding Works & Alphabet Positions'),
      makeSubTopic('5–7. Forward, Backward & Alternating Shifts'),
      makeSubTopic('8–9. Opposite Mirror Letters & Rearrangement'),
      makeSubTopic('10–11. Letter-to-Number & Arithmetic Codes'),
      makeSubTopic('12–13. Word Substitution & Sentence Coding'),
      makeSubTopic('14–16. Position Rules, Mixed Operations & Detection'),
      makeSubTopic('17. Common Coding Traps'),
      makeSubTopic('18–20. Worked Examples & Final Revision'),
    ],
    markdown: `:::pdf-hero
CODING
Complete 20-Page Aptitude Study Guide
Letter shifts, mirror opposites, number & word codes
:::

### **Overview & Learning Roadmap**

:::steps
Understand
Represent
Apply clues
Verify
caption: A repeatable method for solving reasoning questions
:::

:::callout
Coding-decoding questions hide a rule that transforms a word, letter, number or sentence into a coded form. The task is to identify the pattern and apply it consistently to a new input.
:::

Detailed concepts • visual diagrams • worked examples • practice and revision

#### **2. Learning Roadmap**

This guide builds the topic from its basic language to exam-level application. Work through the concepts in order, draw the suggested representations, and attempt the practice items before checking the explanations.

| Learning stage | What to master |
| --- | --- |
| Foundation | Understand the terms, symbols and question structure |
| Representation | Choose a table, sequence, diagram or logical expression |
| Application | Apply each clue or condition consistently |
| Verification | Check edge cases, exceptions and alternative possibilities |
| Exam practice | Solve mixed questions accurately under time limits |

:::steps
Read
Extract
Organise
Deduce
Check
caption: Do not skip the verification stage
:::

:::callout
Study tip: Keep a separate rough-work area for diagrams and a final answer area for the conclusion.
:::

### **3–4. How Coding Works & Alphabet Positions**

#### **3. How coding-decoding works**

A code is a transformation rule. The rule may shift letters, reverse order, replace letters with opposites, change positions into numbers, or combine multiple operations.

Compare the original and coded forms carefully. Start with the simplest possible rule and test it on every character. A pattern that explains only one letter is not enough.

#### **4. Alphabet positions**

The English alphabet can be numbered A=1, B=2, …, Z=26. This converts letter problems into arithmetic. Keep the sequence visible when working with unfamiliar letters.

:::steps
Input
Transform
Check pattern
Output
caption: Coding-decoding workflow
:::

| Letter | Position | Mirror |
| --- | --- | --- |
| A | 1 | Z |
| B | 2 | Y |
| C | 3 | X |
| M | 13 | N |
| Z | 26 | A |

**Useful anchors:** A=1, E=5, J=10, M=13, T=20, Z=26. Reverse conversion turns a number back into its letter.

### **5–7. Forward, Backward & Alternating Shifts**

#### **5. Forward letter shifts**

A forward shift of +k moves each letter k places ahead. For example, with +2: A→C, B→D and Y→A. The alphabet wraps around after Z.

Use modular arithmetic if helpful: \`new position = ((old position − 1 + k) mod 26) + 1\`. For small shifts, a written alphabet strip is often faster.

#### **6. Backward letter shifts**

A backward shift moves letters towards A. With −3, D→A, E→B and A→X. Wrap around at the beginning of the alphabet.

Do not confuse the direction of the shift with the direction of the alphabet on the page. State the shift as + or − and test two letters before coding the whole word.

#### **7. Variable and alternating shifts**

Some codes use different shifts for successive positions, such as +1, +2, +1, +2. Others use a growing pattern such as +1, +2, +3, +4.

Write the shift sequence beneath the letters. If the coded differences are 1, 2, 1, 2, the rule may alternate; verify it across the full word and another example if supplied.

### **8–9. Opposite Mirror Letters & Rearrangement**

#### **8. Opposite or mirror letters**

The alphabet mirror pairs are A↔Z, B↔Y, C↔X, …, M↔N. Their positions add to 27. This is also called reverse alphabet coding.

To find the mirror letter, calculate \`27 − alphabet position\`. Example: H=8, so its mirror is 19=S. Check that applying the operation twice returns the original letter.

#### **9. Reverse order and rearrangement**

A word may be coded by reversing its letters, swapping pairs, or arranging letters by a positional rule. Separate character substitution from character rearrangement.

**Example:** TABLE reversed is ELBAT. If the code changes letters and also reverses order, perform the operations in a clearly stated sequence.

### **10–11. Letter-to-Number & Arithmetic Codes**

#### **10. Letter-to-number codes**

A word may be represented by alphabet positions, their sum, product, difference or a sequence. CAT becomes 3-1-20; its position sum is 24.

Check whether the code preserves individual positions or compresses the word into one number. Repeated letters and word length can help distinguish the methods.

#### **11. Number and arithmetic codes**

Numbers may be transformed by adding digits, reversing digits, multiplying by a constant, or applying a rule to each digit. Compare several input-output pairs to identify the operation.

Test common operations first: +n, −n, ×n, ÷n, reverse, digit sum, square/cube, and alternating operations. Avoid complex rules when a simple one fits all examples.

### **12–13. Word Substitution & Sentence Coding**

#### **12. Word-based substitution codes**

A word code may replace each word with a symbol or another word based on meaning, category or a shared key. Use the examples to identify repeated mappings.

If the same original word appears in two coded sentences, its code should normally be consistent. Use overlap to decode a mapping table.

#### **13. Sentence coding and common words**

In sentence coding, compare two statements that share a word. The common code token is a candidate for the common word. Repeated comparisons build a word-to-code dictionary.

Do not assign a code by position alone if the order may change. Confirm with at least two overlapping statements.

### **14–16. Position Rules, Mixed Operations & Detection**

#### **14. Position-based and alternating rules**

Some questions use first/last letters, odd/even positions, or alternate letters. For example, odd-position letters may move forward one step while even-position letters move backward one step.

Index positions from 1, not 0, unless the problem defines another convention. Label the positions above the word to avoid an off-by-one error.

#### **15. Mixed operations**

A code can combine a shift, reversal and mirror mapping. Identify the order of operations by tracing one character or a short example.

Keep an operation pipeline: original word → letter shift → mirror replacement → reverse order. Reversing the order of operations may produce a different result.

#### **16. Detecting the rule efficiently**

Compare lengths first. Equal lengths suggest substitution or rearrangement; a different length may indicate compression or expansion. Then compare first, last and repeated letters.

Use a difference table for alphabet shifts. If no uniform shift appears, test mirror mapping, alternating shifts, reverse order and position-based rules.

### **17. Common Coding Traps**

Typical traps include forgetting Z-to-A wraparound, mixing A=0 with A=1, assuming a single shift when shifts alternate, and failing to check the full example.

Write the alphabet convention at the top of your rough work. Verify the discovered rule on every character, not just the first and last.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

### **18–20. Worked Examples & Final Revision**

#### **18. Worked example: uniform shift**

If CAT is coded as FDW, each letter moves forward three places: C→F, A→D, T→W. Therefore DOG becomes GRJ using the same +3 rule. Check wraparound separately: with +3, X→A, Y→B and Z→C.

#### **19. Worked example: mirror code**

Using opposite alphabet letters, BAD becomes YZW: B↔Y, A↔Z, D↔W. The rule is position-wise mirror substitution, not reversal of the word. To decode YZW, mirror each letter again and recover BAD. Mirror coding is self-inverse.

#### **20. Worked example: number code**

If a word is coded as the sum of alphabet positions, DOG = 4+15+7 = 26. CAT = 3+1+20 = 24. Apply the same sum rule to the target word. Be careful: a single total loses letter order. Different words can have the same sum, so the code may not uniquely identify a word.

:::callout
**Final revision:** 1) If +1 coding is used, code MIND. 2) Find mirror of G. 3) Decode a word shifted backward by 2 if its code is JGNNQ *(i.e., JGNNQ shifted backward by 2 gives the original word)*. 4) Find alphabet-position sum of BAT. 5) Reverse TRAIN.
**Answers:** 1) NJOE. 2) T. 3) HELLO. 4) 2+1+20=23. 5) NIART.
:::`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–4. Induction Meaning & First Differences'),
      makeSubTopic('5–6. Second Differences & Multiplication Patterns'),
      makeSubTopic('7–9. Squares, Cubes, Primes & Alternating Series'),
      makeSubTopic('10–11. Alphabet & Mixed Letter-Number Series'),
      makeSubTopic('12–14. Analogies: Relationship, Verbal & Number'),
      makeSubTopic('15–17. Classification, Word & Visual Patterns'),
      makeSubTopic('18. Common Series Traps'),
      makeSubTopic('19–20. Worked Examples & Final Revision'),
    ],
    markdown: `:::pdf-hero
INDUCTIVE REASONING
Complete 20-Page Aptitude Study Guide
Number & alphabet series, analogy & classification
:::

### **Overview & Learning Roadmap**

:::steps
Understand
Represent
Apply clues
Verify
caption: A repeatable method for solving reasoning questions
:::

:::callout
Inductive reasoning identifies a general pattern from examples and uses it to predict the next item or classify a new item. Aptitude questions commonly use number series, alphabet series, analogies and odd-one-out classification.
:::

Detailed concepts • visual diagrams • worked examples • practice and revision

#### **2. Learning Roadmap**

This guide builds the topic from its basic language to exam-level application. Work through the concepts in order, draw the suggested representations, and attempt the practice items before checking the explanations.

| Learning stage | What to master |
| --- | --- |
| Foundation | Understand the terms, symbols and question structure |
| Representation | Choose a table, sequence, diagram or logical expression |
| Application | Apply each clue or condition consistently |
| Verification | Check edge cases, exceptions and alternative possibilities |
| Exam practice | Solve mixed questions accurately under time limits |

:::steps
Read
Extract
Organise
Deduce
Check
caption: Do not skip the verification stage
:::

:::callout
Study tip: Keep a separate rough-work area for diagrams and a final answer area for the conclusion.
:::

### **3–4. Induction Meaning & First Differences**

#### **3. What induction means**

Inductive reasoning moves from observed examples to a likely rule. Unlike a deductive proof, an inductive pattern is a best-supported explanation rather than a guarantee that no other rule exists.

In tests, choose the simplest consistent rule that explains all given terms. Do not invent a complicated pattern when a basic difference or relationship works.

#### **4. Number series: first differences**

Calculate the difference between consecutive terms. A constant first difference indicates an arithmetic progression. Example: 5, 9, 13, 17 has a difference of +4.

:::steps
Observe terms
Test pattern
Validate
Predict
caption: Pattern discovery workflow
:::

| Pattern type | What to inspect |
| --- | --- |
| Arithmetic | First differences |
| Quadratic | Second differences |
| Geometric | Ratios |
| Alternating | Odd/even positions |
| Alphabet | Letter positions |

If first differences are not constant, calculate second differences. Constant second differences often indicate a quadratic pattern.

### **5–6. Second Differences & Multiplication Patterns**

#### **5. Second differences and higher patterns**

For 2, 5, 10, 17, 26, first differences are 3, 5, 7, 9; second differences are 2, 2, 2. The next first difference is 11, so the next term is 37.

Organise differences in rows. This makes growing patterns visible and reduces mental arithmetic mistakes.

#### **6. Multiplication and division patterns**

Some series multiply or divide by a constant: 3, 6, 12, 24. Others alternate operations, such as ×2, +3, ×2, +3.

Test ratios when differences do not work. Also inspect whether the operation changes by a predictable sequence.

### **7–9. Squares, Cubes, Primes & Alternating Series**

#### **7. Squares, cubes and familiar sequences**

Recognise perfect squares (1, 4, 9, 16), cubes (1, 8, 27, 64), triangular numbers (1, 3, 6, 10) and factorials (1, 2, 6, 24).

A series may be one more or one less than a familiar sequence: 2, 5, 10, 17 may be n²+1. Check the term index before deciding.

#### **8. Prime numbers and composites**

Prime numbers have exactly two positive factors. A prime series may be 2, 3, 5, 7, 11, 13. Composite patterns may involve products or factor counts.

Do not assume every irregular series is prime-based. Verify each term and inspect whether the question asks for the next prime, a prime gap or another operation.

#### **9. Alternating and interleaved series**

Odd and even positions may form two independent sequences. For example, 2, 10, 4, 20, 6, 30 contains odd-position terms 2, 4, 6 and even-position terms 10, 20, 30.

Split the sequence into two rows and solve each separately. This is especially useful when a single difference pattern seems inconsistent.

### **10–11. Alphabet & Mixed Letter-Number Series**

#### **10. Alphabet series**

Convert letters to positions A=1 through Z=26. Then inspect numerical differences, reverse order, alternate shifts or cyclic wraparound.

**Example:** B, E, H, K advances by +3, so the next letter is N. Check whether the sequence uses one-based alphabet positions consistently.

#### **11. Mixed letter-number series**

A mixed series may alternate letters and numbers or use a letter position to generate a number. Decode each component separately before combining the rules.

Look for parallel patterns: A1, C3, E5 may advance two letters and two numbers. Do not treat the full token as one indivisible symbol.

### **12–14. Analogies: Relationship, Verbal & Number**

#### **12. Analogy: relationship mapping**

An analogy has the form A:B :: C:?. Identify the relationship between A and B, then apply the same relationship to C.

Relationships may be function, part-whole, tool-user, cause-effect, degree, synonym-antonym, category-member or sequence. State the relationship in words before choosing an answer.

#### **13. Verbal analogies**

For word analogies, check whether the pair has the same grammatical role and direction. Example: Bird:Nest :: Bee:Hive. The relationship is animal to dwelling.

Direction matters: author writes a book, but a book is written by an author. Reversing the pair changes the relationship.

#### **14. Number analogies**

Number analogies use arithmetic or mathematical properties. Example: 3:9 :: 5:25 may represent squaring. Other pairs may use multiplication plus a constant.

Test the same operation on both sides. Avoid selecting an option that merely shares one numerical feature.

### **15–17. Classification, Word & Visual Patterns**

#### **15. Classification and odd one out**

Classification asks which item does not share the defining property of the others. The property may be numerical, alphabetical, semantic or structural.

Find a rule that groups three or more items and isolates one. A good explanation identifies the common category rather than only describing the odd item.

#### **16. Alphabet and word classification**

Words may be grouped by letter count, vowel count, alphabetical order, repeated letters, syllables or meaning. Check all options before settling on a category.

Do not overfit a rare feature. Prefer the most natural and consistent classification rule.

#### **17. Visual and symbolic patterns**

Some inductive questions use shapes, rotations, shading or repeated symbols. Track one feature at a time: number, orientation, position, size or fill.

Make a small feature table across the figures. If one property cycles every three steps, look for a repeating sequence.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

### **18. Common Series Traps**

Common errors include checking only addition, overlooking alternating subsequences, miscounting alphabet positions and ignoring wraparound from Z to A.

Use a fixed order: differences → ratios → second differences → familiar sequences → alternating terms → alphabet positions. This is a search strategy, not a rigid rule.

### **19–20. Worked Examples & Final Revision**

#### **19. Worked example: number pattern**

Find the next term: 4, 9, 16, 25, 36, ?. These are squares 2², 3², 4², 5², 6²; next is 7² = 49.

An alternative check is the difference sequence 5, 7, 9, 11; next difference 13 gives 49. Two views support the same result.

#### **20. Worked example: analogy and classification**

Hand: Glove :: Foot: Sock. The relationship is body part to covering. For 2, 3, 5, 9, the odd one out may be 9 because the others are prime; explain the selected property clearly.

Classification questions can sometimes allow more than one conceivable rule. Choose the standard, simplest property that best separates the options.

:::callout
**Final revision:** 1) 7, 14, 28, 56, ? · 2) C, F, I, L, ? · 3) 1, 4, 9, 16, ? · 4) Puppy:Dog :: Kitten:? · 5) Find the odd one: 8, 27, 64, 100.
**Answers:** 1) 112 (×2). 2) O (+3). 3) 25 (squares). 4) Cat (young one to adult). 5) 100, because 8, 27, 64 are cubes (2³, 3³, 4³), while 100 is not.
:::`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–4. Meaning & Chronological Order'),
      makeSubTopic('5–8. Natural, Butterfly, Plant & Human Stages'),
      makeSubTopic('9–10. Workflow, Manufacturing & Service Processes'),
      makeSubTopic('11–12. Scale, Magnitude & Hierarchy Order'),
      makeSubTopic('13–14. Lexical & Dictionary Order with Prefixes'),
      makeSubTopic('15–17. Ranking, Cause-Effect & Construction'),
      makeSubTopic('18. Common Ordering Traps'),
      makeSubTopic('19–20. Worked Examples & Final Revision'),
    ],
    markdown: `:::pdf-hero
LOGICAL WORD SEQUENCE
Complete 20-Page Aptitude Study Guide
Natural, life-cycle, workflow, scale & lexical order
:::

### **Overview & Learning Roadmap**

:::steps
Understand
Represent
Apply clues
Verify
caption: A repeatable method for solving reasoning questions
:::

:::callout
Logical word-sequence questions test whether words or events can be placed in a meaningful order. The order may be chronological, developmental, procedural, hierarchical, quantitative or alphabetical.
:::

Detailed concepts • visual diagrams • worked examples • practice and revision

#### **2. Learning Roadmap**

This guide builds the topic from its basic language to exam-level application. Work through the concepts in order, draw the suggested representations, and attempt the practice items before checking the explanations.

| Learning stage | What to master |
| --- | --- |
| Foundation | Understand the terms, symbols and question structure |
| Representation | Choose a table, sequence, diagram or logical expression |
| Application | Apply each clue or condition consistently |
| Verification | Check edge cases, exceptions and alternative possibilities |
| Exam practice | Solve mixed questions accurately under time limits |

:::steps
Read
Extract
Organise
Deduce
Check
caption: Do not skip the verification stage
:::

:::callout
Study tip: Keep a separate rough-work area for diagrams and a final answer area for the conclusion.
:::

### **3–4. Meaning & Chronological Order**

#### **3. Meaning of logical word sequence**

A sequence is an ordered arrangement in which each item has a clear position relative to the others. The task is to identify the principle of order, not simply to memorise a familiar list.

Read all items first and identify what kind of relationship they share: time, growth, process, size, rank, dependency or dictionary order.

#### **4. Chronological order**

Chronological order places events by time, from earliest to latest or latest to earliest. Dates, historical events and stages of a person's life may be arranged this way.

:::steps
Identify relation
Choose direction
Arrange
Verify
caption: Logical ordering method
:::

| Order type | Typical clue |
| --- | --- |
| Chronological | earlier / later |
| Workflow | before / after / next |
| Scale | smallest / largest |
| Lexical | dictionary order |
| Life cycle | developmental stage |

Check whether the question asks ascending or descending time. Words such as before, after, earlier and later determine the direction.

### **5–8. Natural, Butterfly, Plant & Human Stages**

#### **5. Natural and life-stage sequences**

Natural sequences may describe seed to plant, egg to larva to pupa to adult, or infancy to childhood to adolescence to adulthood.

Identify whether the items represent stages of one entity. Some stages may overlap in real life; use the conventional sequence expected by the question.

#### **6. Life cycle: butterfly example**

A typical butterfly life cycle is egg → larva (caterpillar) → pupa (chrysalis) → adult butterfly. The order follows biological development.

Do not confuse the adult insect with the pupa. The pupa is the transformation stage between larva and adult.

#### **7. Plant growth sequence**

A simplified plant sequence is seed → germination → seedling → mature plant → flowering/fruiting → seed production. Questions may omit intermediate stages.

Use the biological progression rather than the physical size of the words. If the sequence includes fruit and seed, remember that fruit develops after flowering and contains seeds.

#### **8. Human life stages**

A common broad sequence is infancy → childhood → adolescence → adulthood → old age. More detailed lists may include newborn, toddler, school age and retirement.

Use the exact level of detail supplied. If the question uses 'birth, adulthood, childhood, old age', rearrange those terms without adding missing stages.

### **9–10. Workflow, Manufacturing & Service Processes**

#### **9. Workflow and process order**

Workflow questions arrange tasks in the order they must be performed. For example: identify a problem → plan → execute → test → review.

Look for dependency words: before, after, once, only when, and finally. A task that depends on another cannot occur earlier than its prerequisite.

#### **10. Manufacturing and service processes**

A manufacturing sequence might be raw material → processing → assembly → inspection → packaging → dispatch. Service workflows may use registration → verification → approval → delivery.

Distinguish mandatory order from a typical order. The question's wording controls; real-world processes can vary by organisation.

### **11–12. Scale, Magnitude & Hierarchy Order**

#### **11. Scale and magnitude order**

Words may be arranged by increasing size, intensity, quantity or scope. Example: millimetre → centimetre → metre → kilometre.

Be clear whether the sequence is smallest to largest or largest to smallest. Use units or definitions to compare items objectively.

#### **12. Hierarchy and category order**

A hierarchy moves from broad to specific or from lower to higher rank. Example: organism → animal → mammal → primate → human.

Some hierarchies are taxonomic; others are organisational, such as employee → supervisor → manager → director. Identify the intended hierarchy before ordering.

### **13–14. Lexical & Dictionary Order with Prefixes**

#### **13. Lexical and dictionary order**

Lexical order is alphabetical order as in a dictionary. Compare the first letter; if equal, compare the second, then the third, and so on.

**Example:** CAR, CART, CASE. CAR comes before CART because it is a complete prefix of CART; CART comes before CASE because the third letters R and S determine the order.

#### **14. Dictionary order with prefixes**

When one word is a prefix of another, the shorter complete word comes first: ART before ARTIST. If letters differ, the earlier alphabet letter decides.

Ignore case differences unless specified. Punctuation and spaces are normally handled by the question's stated convention.

### **15–17. Ranking, Cause-Effect & Construction**

#### **15. Ranking and order of merit**

Words such as bronze, silver and gold may be ordered by rank. Other lists may use novice → intermediate → advanced → expert.

Check whether the sequence is from lowest to highest or highest to lowest. Do not assume the order from the way the terms are presented.

#### **16. Cause and effect sequence**

A causal sequence places a cause before its effect: rainfall → water accumulation → flooding (in a simplified example). Some items may represent intermediate links.

Do not reverse cause and consequence. Ask which event must happen first for the next event to occur.

#### **17. Spatial and construction sequences**

Some questions describe how an object is built or assembled. Arrange foundational components before dependent components, or place steps in the correct physical order.

Look for prerequisite relationships: a roof is generally supported by walls, and walls by a foundation. Use the conventional construction sequence when no special context is given.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

### **18. Common Ordering Traps**

Traps include mixing two ordering principles, assuming every sequence is chronological, confusing lexical order with semantic order and overlooking prefix words.

Write the chosen principle in one phrase before arranging the terms. If the principle cannot explain every item, reconsider it.

### **19–20. Worked Examples & Final Revision**

#### **19. Worked example: workflow**

Arrange: testing, deployment, coding, requirement analysis, design. A typical sequence is requirement analysis → design → coding → testing → deployment.

Reason: requirements define the need; design plans the solution; coding implements it; testing checks it; deployment releases it.

#### **20. Worked example: lexical order**

Arrange: PLANE, PLAN, PLANT, PLATE. Compare the shared prefix PLA: PLAN is a prefix of PLANE, so PLAN comes first. Then PLANE, PLANT, PLATE by the next differing letters.

Check one letter at a time rather than relying on how the words sound. Dictionary order is a character-by-character comparison.

:::callout
**Final revision:** 1) Arrange: adult, egg, pupa, larva. 2) Arrange: metre, millimetre, kilometre, centimetre. 3) Arrange workflow: review, execute, plan, identify. 4) Dictionary order: DOG, DO, DOT, DOLL.
**Answers:** 1) Egg → larva → pupa → adult. 2) Millimetre → centimetre → metre → kilometre. 3) Identify → plan → execute → review. 4) DO → DOG → DOLL → DOT.
:::`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–5. Evaluation Process & Unique Answers'),
      makeSubTopic('6–9. Statements I, II, Together & Conventions'),
      makeSubTopic('10–13. Arithmetic, Algebra, Inequalities & Geometry'),
      makeSubTopic('14–16. Comparisons, Ratios & Time/Age/Motion'),
      makeSubTopic('17–18. Logical Conditions & Common Traps'),
      makeSubTopic('19–20. Worked Examples & Final Revision'),
    ],
    markdown: `:::pdf-hero
DATA SUFFICIENCY
Complete 20-Page Aptitude Study Guide
Evaluate Statement I alone vs Statement II alone
:::

### **Overview & Learning Roadmap**

:::steps
Understand
Represent
Apply clues
Verify
caption: A repeatable method for solving reasoning questions
:::

:::callout
Data Sufficiency questions ask whether the information provided is enough to answer a question. You are not necessarily required to calculate the answer; you must decide whether the data uniquely determines it.
:::

Detailed concepts • visual diagrams • worked examples • practice and revision

#### **2. Learning Roadmap**

This guide builds the topic from its basic language to exam-level application. Work through the concepts in order, draw the suggested representations, and attempt the practice items before checking the explanations.

| Learning stage | What to master |
| --- | --- |
| Foundation | Understand the terms, symbols and question structure |
| Representation | Choose a table, sequence, diagram or logical expression |
| Application | Apply each clue or condition consistently |
| Verification | Check edge cases, exceptions and alternative possibilities |
| Exam practice | Solve mixed questions accurately under time limits |

:::steps
Read
Extract
Organise
Deduce
Check
caption: Do not skip the verification stage
:::

:::callout
Study tip: Keep a separate rough-work area for diagrams and a final answer area for the conclusion.
:::

### **3–5. Evaluation Process & Unique Answers**

#### **3. What data sufficiency tests**

The central task is to judge sufficiency, not to solve for its own sake. A statement is sufficient if it provides enough information to determine one unique answer to the question.

A statement may be sufficient even when you do not compute the final value. It may also contain many facts and still be insufficient if multiple answers remain possible.

#### **4. The standard evaluation process**

Read the question first and identify exactly what must be determined. Evaluate Statement I alone, reset your assumptions, evaluate Statement II alone, then combine them only if required.

:::steps
Question
Statement I
Statement II
Together
caption: Independent sufficiency checks
:::

| Label | Decision test |
| --- | --- |
| Sufficient | One unique answer is forced |
| Insufficient | Two or more answers remain possible |
| I alone | Ignore Statement II |
| II alone | Ignore Statement I |

Do not use Statement II while judging Statement I. Treat each statement independently unless the answer option asks whether both together are sufficient.

#### **5. Unique answer versus possible answer**

A statement is sufficient when all values consistent with it produce the same answer to the question. If two or more different answers remain possible, it is insufficient.

**Example:** 'x is an integer greater than 2' is insufficient to determine x because many values fit. 'x=5' is sufficient.

### **6–9. Statements I, II, Together & Conventions**

#### **6. Statement I alone**

Temporarily ignore Statement II. Use only the question and Statement I. Decide whether the required answer is uniquely determined.

After evaluating Statement I, record S or I (sufficient or insufficient). Then mentally clear the working before moving to Statement II.

#### **7. Statement II alone**

Evaluate Statement II independently in the same way. Do not carry over a fact discovered in Statement I.

This independent reset is essential. Combining facts too early can make an insufficient statement appear sufficient.

#### **8. Both statements together**

If neither statement is sufficient alone, combine them and check whether they jointly determine one answer. If even together multiple possibilities remain, both are insufficient.

Use the combined data only after the two individual tests. This order prevents accidental contamination.

#### **9. Common answer-option conventions**

Many tests use five choices: I alone; II alone; both together but neither alone; each alone; or even together not sufficient. Read the option set because wording can vary.

Do not memorise option letters across different test providers. Memorise the logical categories and match them to the options shown.

### **10–13. Arithmetic, Algebra, Inequalities & Geometry**

#### **10. Sufficiency in arithmetic**

For arithmetic questions, determine whether the statement fixes the requested quantity. A single equation may be enough for one unknown but not enough for two unknowns.

**Example:** x+y=10 is insufficient to determine x, but it is sufficient to determine x+y. Sufficiency depends on the exact question.

#### **11. Sufficiency in algebra**

Count independent equations and unknowns, but do not rely on counting alone. Equations may be dependent or may allow multiple solutions.

**Example:** x²=9 gives x=3 or x=−3. It is insufficient to determine x, but sufficient to determine |x|=3.

#### **12. Sufficiency in inequalities**

An inequality may determine a sign or range without fixing an exact value. If the question asks whether x is positive, x>0 is sufficient even though x is not numerically known.

Match the data to the requested property. A statement need not reveal every detail; it only needs to answer the actual question.

#### **13. Sufficiency in geometry**

A diagram may not be drawn to scale. Use only stated facts and valid geometric theorems. A picture that looks like a right angle does not prove it is 90°.

Determine whether the statement fixes the requested length, angle or relationship. If different valid shapes satisfy the facts with different answers, the data is insufficient.

### **14–16. Comparisons, Ratios & Time/Age/Motion**

#### **14. Sufficiency in comparisons**

For questions such as 'Is A greater than B?', the statement is sufficient if it guarantees yes or guarantees no. If the statement allows both outcomes, it is insufficient.

**Example:** A−B=4 is sufficient to answer yes. A+B=10 alone is insufficient because A and B can take many values.

#### **15. Sufficiency in ratios and percentages**

A ratio may determine relative quantities without determining absolute values. If the question asks for the ratio, it may be sufficient; if it asks for an exact amount, additional data may be needed.

**Example:** A:B=2:3 is sufficient to determine A/B but not the value of A unless a total or one quantity is also known.

#### **16. Sufficiency in time, age and motion**

Age problems often use differences or sums; motion problems may need speed, time and distance relationships. Check whether the statement determines the requested quantity, not merely one component.

If the question asks for average speed, total distance and total time may be needed. A speed for only one part of a journey may be insufficient.

### **17–18. Logical Conditions & Common Traps**

#### **17. Sufficiency in logical conditions**

Some questions ask whether a conclusion is true. A statement is sufficient if the conclusion follows necessarily. If it is merely likely or possible, it is not sufficient.

Use counterexamples: try to construct two situations that satisfy the statement but give different answers. If you can, the statement is insufficient.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

#### **18. Common data-sufficiency traps**

Common traps include solving more than asked, combining statements prematurely, assuming unstated restrictions, treating a possible value as unique and trusting a diagram's appearance.

Use the counterexample test whenever unsure. Two valid cases with different answers prove insufficiency.

### **19–20. Worked Examples & Final Revision**

#### **19. Worked example: one variable**

**Question:** What is x? **I.** x+3=8. **II.** 2x=10.

Statement I alone gives x=5, so sufficient. Statement II alone also gives x=5, so sufficient. Each statement independently determines the unique value. The correct category is 'each statement alone is sufficient'.

#### **20. Worked example: insufficient alone, sufficient together**

**Question:** What are x and y? **I.** x+y=12. **II.** x−y=4.

Each alone permits many pairs. Together, adding equations gives 2x=16, so x=8 and y=4. Both together are sufficient.

This illustrates why two independent equations can determine two unknowns, while either equation alone cannot.

:::callout
**Final revision:** Q1: Is n even? I. n is divisible by 4. II. n is an integer. · Q2: What is x? I. x²=16. II. x>0. · Q3: Is A>B? I. A−B=−2. II. A+B=20.
**Answers:** Q1 Statement I alone is sufficient; II alone is not. Q2 Together, x²=16 and x>0 give x=4; neither alone uniquely gives x (I allows ±4, II allows many positives). Q3 Statement I alone is sufficient and answers no; II alone is insufficient.
:::`,
  },
];
