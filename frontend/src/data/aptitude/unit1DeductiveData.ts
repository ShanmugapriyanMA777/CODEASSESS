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
      makeSubTopic('Overview, Learning Outcomes & Contents'),
      makeSubTopic('Unit 1 – Fundamentals of Deductive Reasoning'),
      makeSubTopic('Unit 2 – Four Types of Categorical Statements'),
      makeSubTopic('Unit 3 – Conversion, Contradiction and Obversion'),
      makeSubTopic('Unit 4 – Syllogism and Middle-Term Relationships'),
      makeSubTopic('Unit 5 – Three-Statement Syllogisms'),
      makeSubTopic('Unit 6 – Either/Or Conclusions'),
      makeSubTopic('Unit 7 – Statement and Assumption'),
      makeSubTopic('Unit 8 – Statement and Argument'),
      makeSubTopic('Unit 9 – Master Solving Strategies'),
      makeSubTopic('Unit 10 – Comprehensive Placement Practice'),
      makeSubTopic('Unit 11 – Answer Key and Final Revision'),
    ],
    markdown: `:::pdf-hero
DEDUCTIVE REASONING
Complete Detailed Study Material
Concepts • Logical Rules • Venn Diagrams • Solved Examples • Placement Practice
:::

### **Overview, Learning Outcomes & Contents**

#### **PURPOSE OF THIS MATERIAL**

A structured classroom-style resource for understanding deductive reasoning and applying it accurately in placement aptitude examinations. It develops the concepts in the supplied study material and adds explanatory diagrams, worked examples, solving methods and practice questions.

#### **LEARNING OUTCOMES**

- Understand premises, inferences, conclusions, validity and counterexamples.
- Recognise A, E, I and O categorical statements and their relationships.
- Apply conversion and contradiction rules carefully.
- Solve syllogisms using middle terms and Venn diagrams.
- Evaluate Either/Or conclusions, assumptions and arguments.

#### **CONTENTS**

| Unit | Topic |
| --- | --- |
| 1 | Fundamentals of Deductive Reasoning |
| 2 | Four Types of Categorical Statements |
| 3 | Conversion, Contradiction and Obversion Rules |
| 4 | Syllogism and Middle-Term Relationships |
| 5 | Three-Statement Syllogisms |
| 6 | Either/Or Conclusions |
| 7 | Statement and Assumption |
| 8 | Statement and Argument |
| 9 | Master Solving Strategies |
| 10 | Comprehensive Placement Practice |
| 11 | Answer Key and Final Revision |

:::callout
How to use this guide: Read the concept, study the diagram, work through the solved example, and then attempt the practice questions without looking at the answer key.
:::

### **Unit 1 – Fundamentals of Deductive Reasoning**

#### **1.1 Introduction**

Deductive reasoning is a method of logical thinking in which a conclusion is derived from one or more given premises by applying logical rules. It moves from accepted information to a conclusion that must follow if the premises are true and the reasoning is valid.

**Example:** Every member of a particular class has an identity card. Arun belongs to that class. Therefore, Arun has an identity card. The conclusion is guaranteed by the premises; it is not a guess.

#### **1.2 The parts of an argument**

| Part | Meaning | Example |
| --- | --- | --- |
| Premise 1 | A given statement or fact | All mammals are animals. |
| Premise 2 | Another given statement | All dogs are mammals. |
| Conclusion | The result derived from premises | All dogs are animals. |

#### **The reasoning chain**

:::chain
All dogs are mammals
All mammals are animals
Therefore, all dogs are animals
:::

#### **1.3 Truth, validity and soundness**

Truth asks whether a statement matches reality. Validity asks whether the conclusion follows logically from the premises. Soundness means the argument is valid and its premises are actually true.

A question may deliberately use unrealistic premises. Accept them as given and test the logical relationship. For example, from “All cars can fly” and “All flying things can swim,” the conclusion “All cars can swim” is valid within that imaginary system, even though the first premise is factually false.

#### **1.4 Three possible conclusion statuses**

| Status | Meaning | Exam treatment |
| --- | --- | --- |
| Definitely true | True in every arrangement satisfying the premises | Follows |
| Possibly true | True in some arrangements but false in others | Does not follow |
| Definitely false | Contradicts the premises in every valid arrangement | Does not follow |

:::callout
Key principle: A conclusion follows only when no valid arrangement can make it false. A conclusion that is merely possible must not be selected.
:::

#### **1.5 Counterexample method**

To test an uncertain conclusion, try to create an arrangement in which all premises remain true but the conclusion becomes false. If you can do this, the conclusion does not follow.

**Example:** All engineers are graduates. Some graduates are teachers. Conclusion: Some engineers are teachers. Imagine the teachers are a separate group of graduates, with no engineers among them. Both premises remain true but the conclusion is false. Therefore, it does not follow.

#### **1.6 Reliable solving habits**

- Use only information given in the question.
- Do not add assumptions about the real world.
- Separate what is guaranteed from what is merely possible.
- Test uncertain conclusions with a counterexample or Venn diagram.

### **Unit 2 – Four Types of Categorical Statements**

Categorical statements describe relationships between two groups. The four standard forms are A, E, I and O. These letters come from traditional categorical logic.

#### **2.1 Type A – Universal Affirmative**

Form: All A are B. Every member of category A belongs to category B. It does not say that every B is an A.

:::venn TYPE_A

**Example:** All engineers are graduates. Every engineer is included in the graduate category. Graduates may also include teachers, doctors and other people.

**What follows:** All A are B. Under traditional existence assumptions, some B are A. **What does not follow:** All B are A, some B are not A, or some A are not B.

**Worked check:** “All laptops are electronic devices.” “All electronic devices are laptops” does not follow, because phones and televisions may also be electronic devices.

#### **2.2 Type E – Universal Negative**

Form: No A is B. No member of A belongs to B. The two categories have no common members.

:::venn TYPE_E

**Example:** No fish is a bird. This can be reversed as “No bird is a fish.” E statements are simply convertible.

**What follows:** No B is A. **What does not follow:** A claim about a third category unless another premise establishes it.

#### **2.3 Type I – Particular Affirmative**

Form: Some A are B. At least one member belongs to both categories. “Some” means one or more; it does not mean “some but not all.”

:::venn TYPE_I

**Example:** Some students are athletes. The same overlap can be described as “Some athletes are students.” This is a valid conversion.

**Important:** “Some A are B” does not establish “Some A are not B.” It is possible that every A is also B.

#### **2.4 Type O – Particular Negative**

Form: Some A are not B. At least one member of A lies outside B.

:::venn TYPE_O

**Example:** Some students are not programmers. At least one student is outside the programmer category. This does not tell us whether some programmers are not students.

#### **2.5 Comparison table**

| Type | Standard form | Quantity | Quality |
| --- | --- | --- | --- |
| A | All A are B | Universal | Affirmative |
| E | No A is B | Universal | Negative |
| I | Some A are B | Particular | Affirmative |
| O | Some A are not B | Particular | Negative |

#### **2.6 Existence convention**

:::callout
Traditional categorical syllogism exercises sometimes treat universal statements as implying that the subject class exists. This permits “All A are B” to yield “Some B are A.” In modern predicate logic, a universal statement alone does not prove that any A exists. Follow the convention specified by the examination or question set.
:::

### **Unit 3 – Conversion, Contradiction and Obversion**

#### **3.1 Conversion**

Conversion means interchanging the subject and predicate while preserving logical meaning. Its validity depends on the statement type.

| Type | Original | Conversion | Rule |
| --- | --- | --- | --- |
| A | All A are B | Some B are A* | By limitation |
| E | No A is B | No B is A | Simple conversion |
| I | Some A are B | Some B are A | Simple conversion |
| O | Some A are not B | No valid direct conversion | Not convertible |

*A conversion by limitation assumes that A exists.

- **A example:** All doctors are educated. It is invalid to say all educated people are doctors. Under traditional existence assumptions, the weaker statement “Some educated people are doctors” is valid.
- **E example:** No teacher is a criminal. Therefore, no criminal is a teacher.
- **I example:** Some students are athletes. Therefore, some athletes are students.
- **O example:** Some employees are not managers. We cannot reverse this into “Some managers are not employees.”

#### **3.2 Contradictory propositions**

Two propositions are contradictory when exactly one must be true and the other false. They cannot both be true and cannot both be false.

| Pair | First proposition | Contradictory proposition |
| --- | --- | --- |
| A–O | All A are B | Some A are not B |
| E–I | No A is B | Some A are B |

Why A and O contradict: if every A is inside B, there cannot be even one A outside B. Why E and I contradict: if A and B have no common member, there cannot be even one member shared by them.

#### **3.3 Square of opposition**

| Traditional relation | Pair | Meaning |
| --- | --- | --- |
| Contradictory | A–O; E–I | Exactly one is true. |
| Contrary | A–E | Cannot both be true; may both be false. |
| Subcontrary | I–O | Cannot both be false in traditional logic. |
| Subalternation | A–I; E–O | Truth flows downward with existence assumptions. |

#### **3.4 Do not confuse contrary with contradictory**

“All A are B” and “No A is B” cannot both be true, but they can both be false if some A are B and some A are not B. Therefore, they are contrary, not contradictory, and do not form the standard Either/Or pair.

### **Unit 4 – Syllogism and Middle-Term Relationships**

#### **4.1 Meaning of syllogism**

A syllogism is a structured argument in which premises establish relationships between categories and a conclusion is tested against those relationships. A standard categorical syllogism uses three terms.

#### **4.2 The three terms**

| Term | Role | Example |
| --- | --- | --- |
| Minor term | Subject of the conclusion | Engineers |
| Major term | Predicate of the conclusion | Educated people |
| Middle term | Connects premises; absent from conclusion | Graduates |

**Example:** All engineers are graduates. All graduates are educated. Therefore, all engineers are educated. “Graduates” is the middle term because it appears in both premises and links engineers to educated people.

:::chain
Engineers are inside Graduates
Graduates are inside Educated people
Engineers are inside Educated people
:::

#### **4.3 Why two “some” statements cannot automatically be joined**

Some doctors are teachers. Some teachers are singers. The doctors who are teachers may be different people from the teachers who are singers. The two overlaps need not share a member. Therefore, “Some doctors are singers” does not follow.

#### **4.4 Eight useful patterns**

| Pattern | Example | Result and explanation |
| --- | --- | --- |
| A + A | All dogs are mammals. All mammals are animals. | All dogs are animals; the inclusion chain is valid. |
| A + E | All pens are books. No book is a table. | No pen is a table; pens are inside books, and books exclude tables. |
| I + A | Some students are athletes. All athletes are fit. | Some students are fit; the identified student-athletes must be fit. |
| I + E | Some students are athletes. No athlete is lazy. | Some students are not lazy; student-athletes cannot be lazy. |
| E + A | No cat is a dog. All dogs are animals. | Some animals are not cats, if dogs exist. |
| A + I | All dogs are animals. Some animals are pets. | No definite dog–pet relationship; pets may be non-dogs. |
| I + I | Some doctors are teachers. Some teachers are singers. | No definite doctor–singer relationship; the teacher groups may differ. |
| E + E | No cat is a dog. No dog is a lion. | No definite cat–lion relationship; both being outside dogs says nothing about their mutual overlap. |

These are illustrative patterns, not a complete catalogue of every valid syllogistic form. The position of the middle term and exact wording matter. Use a diagram or formal checking for unfamiliar arrangements.

#### **4.5 Four practical rules**

- Two particular premises generally do not establish a definite relationship between the outer terms.
- Two negative premises do not establish a definite relationship between the outer terms.
- In a valid traditional categorical syllogism, a negative premise requires a negative conclusion.
- A particular premise cannot justify a universal conclusion.

#### **4.6 Venn diagram method**

A Venn diagram uses circles to represent categories. The overlap represents members shared by categories. A marked X represents at least one known member. For “All A are B,” draw A inside B; for “No A is B,” draw non-overlapping circles; for “Some A are B,” mark X in the intersection; for “Some A are not B,” mark X in A outside B.

Draw universal relationships first, then add particular information. When a particular statement could occupy more than one region, place the X on the boundary between the possible regions unless another premise determines its exact location.

### **Unit 5 – Three-Statement Syllogisms**

#### **5.1 What makes these questions difficult?**

Three-statement problems introduce more categories and more possible relationships. The main danger is connecting categories simply because they appear in the same question. A relationship must be established by the premises; it cannot be invented.

#### **5.2 Fully worked example**

**Statements:** (1) All computers are machines. (2) All machines require energy. (3) Some energy-consuming devices are portable.

**Conclusions:** I. All computers require energy. II. All portable devices are computers. III. Some machines are computers.

**Step 1 – Chain the universal statements:** Computers ⊂ Machines ⊂ Energy consumers. Therefore, conclusion I follows.

:::chain
Computers
Machines
Energy consumers
:::

**Step 2 – Interpret the third statement:** only some energy consumers are portable. It does not say that all portable devices are computers. Conclusion II does not follow.

**Step 3 – Conclusion III:** under the traditional existence convention, if computers exist, some machines are computers because all computers are machines. Conclusion III follows.

:::callout
Answer: I and III follow under the traditional existence convention.
:::

#### **5.3 Advanced example**

**Statements:** All programmers are graduates. Some graduates are managers. No manager is unemployed.

**Conclusion I:** Some programmers are managers. This does not follow. The graduates who are managers may be different from the programmers.

**Conclusion II:** Some graduates are not unemployed. This follows: the graduates who are managers cannot be unemployed.

**Conclusion III:** No programmer is unemployed. This does not follow. The premises do not say that all programmers are managers.

Answer: Only conclusion II follows.

#### **5.4 Step-by-step algorithm**

:::chain
List every category and repeated term
Draw universal inclusions and exclusions
Add particular members and restrictions
Test each conclusion independently
Use counterexamples for uncertain conclusions
Check the exam’s existence convention
:::

#### **5.5 Checklist**

- Identify the exact subject and predicate of each conclusion.
- Check whether premises connect those categories directly or through a valid chain.
- Do not join two different “some” groups.
- Respect every negative restriction.
- Try a counterexample when a conclusion is uncertain.

### **Unit 6 – Either/Or Conclusions**

#### **6.1 Meaning**

An Either/Or case occurs when two conclusions form a contradictory pair, neither follows independently, and exactly one must be true. The alternatives cover all logical possibilities.

#### **6.2 Three required conditions**

- Both conclusions must concern the same subject and predicate relationship.
- They must be contradictory: A–O or E–I.
- Neither conclusion should already follow independently from the premises.

#### **6.3 Worked example – A and O**

**Statements:** Some students are teachers. Some teachers are singers.

**Conclusions:** I. All students are singers. II. Some students are not singers.

The premises do not establish whether all students are singers. They also do not establish that some students are outside the singer category. Conclusion I is A-type and conclusion II is O-type. They are contradictory. Since neither follows alone, either I or II follows.

#### **6.4 Worked example – E and I**

Suppose the premises do not determine whether engineers overlap with managers. The conclusions “Some engineers are managers” and “No engineer is a manager” form an I–E contradictory pair. If neither is independently established, one of them must hold.

#### **6.5 Pairs that are not Either/Or**

| Pair | Why it fails or succeeds |
| --- | --- |
| All A are B / Some A are not B | Contradictory; can form Either/Or. |
| No A is B / Some A are B | Contradictory; can form Either/Or. |
| Some A are B / Some A are not B | Both can be true; not contradictory. |
| All A are B / No A is B | Both can be false; contrary, not contradictory. |
| Some A are B / All A are B | Not contradictory. |

#### **6.6 Examination method**

First test each conclusion separately. If one follows, choose that conclusion rather than Either/Or. If neither follows, compare the two forms. Confirm that the subject and predicate match and that the pair is A–O or E–I. Do not apply Either/Or merely because two conclusions look opposite.

### **Unit 7 – Statement and Assumption**

#### **7.1 Meaning of an assumption**

An assumption is an unstated belief, condition or idea that a speaker accepts while making a statement, recommendation or decision. The task is to identify what the speaker is taking for granted, not what might be true in general.

#### **7.2 Worked example**

**Statement:** “Students should use online learning platforms to improve their programming skills.”

**Assumption 1:** Online platforms provide programming-related learning resources. This supports the recommendation and is implicit.

**Assumption 2:** Every student will become a software engineer. This is not required by the recommendation.

**Assumption 3:** Students can access the internet. This is a practical condition for using an online platform and is a reasonable implicit assumption.

#### **7.3 The negation test**

Identify a possible assumption, reverse it, and ask whether the original statement’s reasoning still makes sense. If denying the assumption destroys a necessary link in the argument, the assumption is likely implicit. The test is a reasoning aid, not a mechanical guarantee.

:::chain
Read the statement and identify its objective
Identify the unstated condition supporting the objective
Negate the proposed assumption
Check whether the reasoning still works
Decide whether the assumption is necessary
:::

#### **7.4 Detailed examples**

**Example A:** “Carry an umbrella because it may rain.” Assumption: An umbrella provides protection from rain. If umbrellas did not protect from rain, the advice would lose its purpose. The assumption is implicit.

**Example B:** “The company reduced the price to attract more customers.” Assumption: Price may influence customers’ purchasing decisions. If price had no influence, the stated strategy would have no rationale. The assumption is implicit.

**Example C:** “The company launched a new phone at a low price.” Assumption: All customers will buy it. This is not implicit; the launch can make sense even if many customers do not buy it.

#### **7.5 Common traps**

- Extreme claims such as everyone, nobody, always or never often go beyond the statement.
- A launch or proposal does not guarantee future success.
- A related fact may not be necessary for the argument.
- Repeating the statement is not the same as identifying its hidden premise.

#### **7.6 Placement question**

**Statement:** To reduce traffic congestion, the government should encourage people to use public transportation.

- **I:** Public transportation can reduce the number of private vehicles on roads. This supports the objective and is implicit.
- **II:** Every citizen owns a private vehicle. This is unnecessary and not implicit.
- **III:** People may choose public transportation if it is convenient and accessible. This is a practical condition supporting the recommendation.

Answer: I and III are implicit.

### **Unit 8 – Statement and Argument**

#### **8.1 Meaning**

A statement-and-argument question asks whether a reason provides logical support for or against a proposal. A strong argument is relevant, logical and sufficiently substantial. A weak argument is irrelevant, vague, unsupported or based mainly on personal preference.

#### **8.2 Four evaluation criteria**

| Criterion | Question to ask | Strong example |
| --- | --- | --- |
| Relevance | Does it address the proposal? | A reason about learning for a classroom policy. |
| Logical strength | Does it genuinely support or oppose the proposal? | A clear cause-and-effect relationship. |
| Specificity | Does it give a meaningful reason? | A concrete benefit or risk, not merely “it is good.” |
| Practicality | Is it realistic and implementable? | A proposal that considers resources and constraints. |

#### **8.3 Strong argument example**

**Question:** Should plastic bags be banned? **Argument:** Yes, because plastic waste contributes to environmental pollution and can harm wildlife. This is relevant and gives a specific reason supporting the proposal.

#### **8.4 Weak argument example**

**Question:** Should plastic bags be banned? **Argument:** No, because I personally like plastic bags. This is based on individual preference and does not provide a sufficiently strong public-policy reason.

#### **8.5 Balanced evaluation**

Not every argument opposing a proposal is weak. A relevant concern can be strong even if it disagrees with the proposal. For example, in a question about allowing phones in classrooms, educational access may support permission, while distraction may support restrictions. Evaluate the quality of the reason, not whether you personally agree with its position.

#### **8.6 Worked examples**

- **Example 1:** Should colleges introduce practical laboratory sessions? Argument: Practical sessions help students apply theoretical knowledge. This is strong because it directly explains an educational benefit.
- **Example 2:** Should colleges introduce practical laboratory sessions? Argument: Students should wear uniforms. This is weak because it is unrelated to laboratory learning.
- **Example 3:** Should schools provide free education to economically disadvantaged students? Argument: Access to education can improve employment opportunities and social mobility. This is relevant and substantial.

#### **8.7 Important caution**

Some aptitude tests use simplified conventions for strong and weak arguments. In real policy decisions, a good evaluation may also require evidence, costs, alternatives and unintended consequences. For examinations, apply the stated criteria consistently.

### **Unit 9 – Master Solving Strategies**

#### **9.1 Syllogism workflow**

:::chain
Read all statements carefully
Identify categories and repeated terms
Draw universal inclusions and exclusions
Add particular statements and marked members
Test each conclusion independently
Use counterexamples where needed
Check existence convention and select the answer
:::

#### **9.2 Common mistakes and corrections**

| Common mistake | Correct approach |
| --- | --- |
| Reversing “All A are B” | Do not reverse directly; A may be only part of B. |
| Treating “some” as “some but not all” | Some means at least one and may include all. |
| Joining two different overlaps | Check whether the same members are involved. |
| Using real-world knowledge | Accept the premises as given. |
| Treating possible as definite | A conclusion must hold in every valid arrangement. |
| Ignoring negative premises | Respect every exclusion or non-overlap. |
| Choosing Either/Or too quickly | Verify contradiction and independence. |
| Assuming existence automatically | Check the examination’s convention. |

#### **9.3 Time-management strategy**

For a timed test, read the premises once to identify categories, then sketch only the relationships needed. Do not redraw the diagram for every conclusion. Evaluate conclusions one at a time and use a counterexample only when the result is uncertain. For assumption or argument questions, identify the objective first and test whether the proposed reason is necessary or relevant.

#### **9.4 Final self-check**

- Can I explain why the conclusion must be true?
- Can I create a valid counterexample?
- Have I reversed a universal statement incorrectly?
- Have I confused an assumption with a prediction?
- Have I judged an argument by logic rather than personal opinion?

### **Unit 10 – Comprehensive Placement Practice**

Attempt each question before checking the answer key. Unless stated otherwise, use the traditional existence convention only where the question or examination requires it.

**Q1. All programmers are graduates. All graduates are employees. Which conclusion follows?**
- **A.** All employees are programmers.
- **B.** All programmers are employees.
- **C.** Some employees are not graduates.
- **D.** No programmer is an employee.

**Q2. No artist is an engineer. Some engineers are teachers. Which conclusion follows?**
- **A.** Some teachers are not artists.
- **B.** No teacher is an artist.
- **C.** All teachers are engineers.
- **D.** Some artists are teachers.

**Q3. Some books are novels. All novels are interesting. Which conclusion follows?**
- **A.** All books are interesting.
- **B.** Some books are interesting.
- **C.** No books are interesting.
- **D.** All interesting things are novels.

**Q4. All A are B. No B is C. What follows?**
- **A.** All A are C.
- **B.** No A is C.
- **C.** Some C are A.
- **D.** All C are B.

**Q5. Some students are not athletes. Which statement is definitely true?**
- **A.** All students are athletes.
- **B.** Some athletes are not students.
- **C.** At least one student is not an athlete.
- **D.** No student is an athlete.

**Q6. Some A are B. Some B are C. Which conclusion definitely follows?**
- **A.** Some A are C.
- **B.** All A are C.
- **C.** No A is C.
- **D.** None of these.

**Q7. Should schools introduce computer-based examinations? Argument: Computer-based exams can provide faster evaluation and reduce manual processing.**
- **A.** Strong argument.
- **B.** Weak argument.
- **C.** Irrelevant argument.
- **D.** Emotional argument.

**Q8. A company reduced its product price to attract customers. Which is an implicit assumption?**
- **A.** All customers will purchase the product.
- **B.** Price may influence customers’ purchasing decisions.
- **C.** The company will become the market leader.
- **D.** All competitors will increase their prices.

**Q9. No fish is a bird. All birds are animals. Which conclusion follows under traditional existence assumptions?**
- **A.** No fish is an animal.
- **B.** Some animals are not fish.
- **C.** All animals are birds.
- **D.** Some fish are birds.

**Q10. All A are B. Which is its contradictory statement?**
- **A.** No A is B.
- **B.** Some A are B.
- **C.** Some A are not B.
- **D.** All B are A.

**Q11. The college introduced a digital attendance system to improve attendance monitoring. Which assumption is necessary?**
- **A.** Every student likes technology.
- **B.** The system can record attendance information.
- **C.** Attendance will become 100%.
- **D.** Every student owns a laptop.

**Q12. Should public libraries be expanded? Argument: Libraries provide access to books and learning resources for people who may not be able to purchase them. Evaluate the argument.**
- **A.** Strong and relevant.
- **B.** Weak because it is emotional.
- **C.** Irrelevant.
- **D.** It predicts a guaranteed result.

### **Unit 11 – Answer Key and Final Revision**

| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | B | Programmers are inside graduates, and graduates are inside employees. Thus all programmers are employees. |
| 2 | A | Some engineers are teachers, and no engineer is an artist. Those teacher-engineers are not artists. |
| 3 | B | The books that are novels must be interesting, so some books are interesting. |
| 4 | B | A is inside B, and B has no overlap with C. Therefore A cannot overlap with C. |
| 5 | C | This is exactly what the premise states. |
| 6 | D | The two overlaps with B may involve different members; no A–C relationship is guaranteed. |
| 7 | A | The argument is relevant and gives practical benefits of computer-based assessment. |
| 8 | B | The pricing strategy assumes that price may influence purchasing decisions. |
| 9 | B | Birds are animals and no bird is a fish. If birds exist, some animals are not fish. |
| 10 | C | A and O are contradictory: All A are B versus Some A are not B. |
| 11 | B | The system must be capable of recording attendance for the stated objective to make sense. |
| 12 | A | The reason directly supports the proposal with a practical access-to-resources benefit. |

#### **FINAL REVISION – QUICK REFERENCE**

| Topic | Remember |
| --- | --- |
| A statement | All A are B. Do not reverse directly. |
| E statement | No A is B. It converts to No B is A. |
| I statement | Some A are B. It converts to Some B are A. |
| O statement | Some A are not B. No valid direct conversion. |
| Contradiction | A–O and E–I. |
| Syllogism | Connect categories only when premises establish the link. |
| Two particular premises | Do not automatically infer a relationship between outer terms. |
| Two negative premises | Do not infer a definite relationship between outer terms. |
| Either/Or | Same subject/predicate, contradictory pair, neither independently follows. |
| Assumption | An unstated condition supporting the statement or proposal. |
| Argument | A reason must be relevant, logical and substantial. |

#### **Recommended study order**

1. Master A, E, I and O statements.
2. Practise conversion and contradiction.
3. Draw Venn diagrams.
4. Solve two-statement syllogisms.
5. Move to three-statement problems.
6. Practise Either/Or.
7. Study assumptions using the negation test.
8. Evaluate arguments using relevance, logic, specificity and practicality.
9. Complete timed practice sets.

:::callout
This guide is a foundation for placement aptitude preparation. Build accuracy first, then improve speed through repeated practice.
:::

**END OF STUDY MATERIAL**`,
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
      makeSubTopic('About This Guide, Objectives & Contents'),
      makeSubTopic('1. Meaning and Fundamental Principles'),
      makeSubTopic('2. Basic Relationship Terminology'),
      makeSubTopic('3. Understanding Generations'),
      makeSubTopic('4. Paternal and Maternal Relationships'),
      makeSubTopic('5. Family-Tree Notation and Diagram Construction'),
      makeSubTopic('6. Direct Relationship Questions'),
      makeSubTopic('7. Indirect and Multi-Step Statements'),
      makeSubTopic('8. Pointing-to-Photograph Questions'),
      makeSubTopic('9. Coded Blood Relations'),
      makeSubTopic('10. Marriage, In-Laws and Extended Family'),
      makeSubTopic('11. Only Son, Only Daughter and Uniqueness Clues'),
      makeSubTopic('12. Direction and Perspective Reversal'),
      makeSubTopic('13. Advanced Worked Examples'),
      makeSubTopic('14. Common Traps and Ambiguity Checks'),
      makeSubTopic('15. Master Solving Flowchart'),
      makeSubTopic('16–17. Practice Test – Questions 1 to 15'),
      makeSubTopic('18. Answer Key & Final Revision'),
    ],
    markdown: `:::pdf-hero
BLOOD RELATIONS
Complete Detailed Study Material
20-page placement training guide | Family trees | Flowcharts | Solved examples | Practice test
:::

### **About This Guide, Objectives & Contents**

#### **ABOUT THIS GUIDE**

This guide explains how to decode family relationships in aptitude and placement examinations. It develops the material supplied in the prompt into a structured lesson with family-tree diagrams, generation maps, notation rules, direct and indirect chains, photograph questions, coded relations, common traps and practice questions.

#### **LEARNING OBJECTIVES**

- Identify the exact relationship between two people from a chain of statements.
- Use generation levels to place relatives above, beside or below a reference person.
- Distinguish paternal and maternal relatives.
- Draw family trees without assuming an unstated gender or relationship.
- Solve direct, indirect, photograph-based and coded blood-relation questions.
- Check whether the information is sufficient for one unique answer.

#### **CORE RULE**

:::callout
Translate one relationship at a time. Keep track of whose perspective is being used, and never infer gender from a name alone.
:::

#### **CONTENTS & LEARNING MAP**

| Page | Topic |
| --- | --- |
| 1 | Cover and learning objectives |
| 2 | Contents and visual overview |
| 3 | Meaning, question structure and solving principles |
| 4 | Basic relationship terminology |
| 5 | Generation levels and family hierarchy |
| 6 | Paternal and maternal relationships |
| 7 | Family-tree notation and diagram construction |
| 8 | Direct relationship chains |
| 9 | Indirect and multi-step statements |
| 10 | Pointing-to-photograph questions |
| 11 | Coded blood relations |
| 12 | Marriage, in-laws and extended family |
| 13 | Only son, only daughter and uniqueness clues |
| 14 | Direction of relationship and perspective reversal |
| 15 | Advanced worked examples |
| 16 | Common traps and ambiguity checks |
| 17 | Master solving flowchart and checklist |
| 18 | Practice test – Questions 1 to 8 |
| 19 | Practice test – Questions 9 to 15 |
| 20 | Answer key and final revision |

#### **THE FAMILY-RELATIONSHIP MAP**

:::chain
Read the sentence and identify the speaker
Convert each phrase into one simple relationship
Mark gender only when the wording proves it
Place people on the correct generation level
Connect people with parent, sibling or marriage links
Read the requested relationship in the correct direction
:::

:::callout
A good family tree is a record of facts, not a guess. If a clue does not identify a person's gender or exact relationship, leave the node neutral and state that the answer cannot be uniquely determined.
:::

### **1. Meaning and Fundamental Principles**

#### **1.1 What is blood-relation reasoning?**

Blood-relation reasoning is the process of identifying family connections from statements given in a question. The statements may describe parents, children, siblings, spouses, grandparents, uncles, aunts, cousins and relatives by marriage. The task is to translate ordinary language into a clear relationship structure.

**Example:** “A is the father of B. B is the brother of C.” The first statement makes A a parent of B. The second tells us B and C are siblings. Under the normal aptitude-test convention that siblings share the relevant parent, A is also C's father.

#### **1.2 Why do students make mistakes?**

- They try to solve a long sentence mentally instead of recording each link.
- They forget that a relationship must be read from the correct person's point of view.
- They assume a cousin, spouse or sibling's gender without evidence.
- They confuse a relative by marriage with a blood relative.
- They assume that a person mentioned as a child must be the speaker's child, even when the wording does not say so.

#### **1.3 The three questions to ask at every step**

| Check | Question | Example |
| --- | --- | --- |
| Person | Who is the relationship about? | “My mother's brother” – identify mother first. |
| Link | What exact link is stated? | Mother's brother = mother's male sibling. |
| Direction | How is X related to Y? | Do not reverse “X is father of Y” into “Y is father of X.” |

#### **1.4 Blood relation versus relation by marriage**

A blood relation is based on family descent or shared ancestry, such as parent, child, sibling, grandparent, uncle or cousin. A relation by marriage is created through marriage, such as mother-in-law, brother-in-law or sister-in-law. Some exam questions use “uncle” and “aunt” broadly to include an aunt's or uncle's spouse; read the wording carefully.

#### **1.5 The safest method**

:::chain
Underline the speaker: my / his / her / Arun's
Rewrite the phrase from the nearest known person
Draw only the links explicitly supported
Check gender and generation
Answer in the exact direction asked
:::

:::callout
Remember: the family tree should contain every fact given, and no extra fact invented by the solver.
:::

### **2. Basic Relationship Terminology**

Learn the exact meaning of each term. In a chain question, a single word such as maternal, paternal, nephew or in-law can change the final answer.

| Term | Exact meaning |
| --- | --- |
| Father | Male parent |
| Mother | Female parent |
| Son | Male child |
| Daughter | Female child |
| Brother | Male sibling |
| Sister | Female sibling |
| Husband | Male spouse |
| Wife | Female spouse |
| Uncle | A parent's brother; sometimes an aunt's husband |
| Aunt | A parent's sister; sometimes an uncle's wife |
| Nephew | Sibling's son |
| Niece | Sibling's daughter |
| Grandfather | Parent's father |
| Grandmother | Parent's mother |
| Cousin | Child of an aunt or uncle |
| Father-in-law | Spouse's father |
| Mother-in-law | Spouse's mother |
| Brother-in-law | Spouse's brother, or sibling's husband |
| Sister-in-law | Spouse's sister, or sibling's wife |

#### **2.1 Terms that need careful reading**

- **Sibling:** A brother or sister. The word itself does not identify the sibling's gender.
- **Spouse:** A husband or wife. The word alone does not identify gender.
- **Cousin:** A child of an aunt or uncle. Cousin does not identify gender.
- **Nephew / niece:** These terms identify both the relationship and the person's gender: nephew is male; niece is female.
- **In-law:** A relationship formed through marriage. “Brother-in-law” has more than one standard family meaning, so use the surrounding clues.

#### **2.2 Quick recall**

| If you read… | Translate it as… |
| --- | --- |
| Father's brother | Paternal uncle |
| Mother's brother | Maternal uncle |
| Father's sister | Paternal aunt |
| Mother's sister | Maternal aunt |
| Brother's daughter | Niece |
| Sister's son | Nephew |
| Spouse's mother | Mother-in-law |

### **3. Understanding Generations**

Generation levels help you locate people vertically in a family tree. Choose one reference person, usually the speaker, and call that person's generation level 0. People above the speaker receive positive levels; people below receive negative levels.

| Level | Typical relatives | How to think about it |
| --- | --- | --- |
| +2 | Grandfather / Grandmother | Two parent steps above the reference person. |
| +1 | Father / Mother / Uncle / Aunt | Parent generation. |
| 0 | Self / Siblings / Spouse / Cousins | Same broad generation. |
| −1 | Son / Daughter / Nephew / Niece | One generation below. |
| −2 | Grandson / Granddaughter | Two generations below. |

#### **3.1 Generation ladder**

:::chain
+2  Grandparents
+1  Parents, uncles and aunts
0   Self, siblings, spouse and cousins
−1  Children, nephews and nieces
−2  Grandchildren
:::

#### **3.2 How to use generation levels**

Suppose the question says: “My father's mother's son.” Start at the speaker. Father's mother is the speaker's grandmother (+2). Her son is in the parent's generation (+1). Depending on the family information, he may be the speaker's father or the father's brother. Do not assume which one unless the question gives an only-son clue or other identifying information.

#### **3.3 Generation is not the same as exact relationship**

A person at level +1 may be a father, mother, uncle or aunt. The level tells you where the person sits in the family structure, but it does not always identify the exact relationship. Additional clues are needed.

#### **3.4 A common exam error**

Do not assume that everyone at the same generation is a sibling. Cousins are also usually at the same generation. An uncle may be in the same generation as a parent, but the uncle is not the speaker's parent.

Use generation levels as a navigation aid, then use the exact family link to name the final relationship.

### **4. Paternal and Maternal Relationships**

Paternal refers to the father's side of the family. Maternal refers to the mother's side. These words identify which parent connects the speaker to the relative.

| Relationship | Paternal side – father's family | Maternal side – mother's family |
| --- | --- | --- |
| Grandfather | Father's father | Mother's father |
| Grandmother | Father's mother | Mother's mother |
| Uncle | Father's brother | Mother's brother |
| Aunt | Father's sister | Mother's sister |

#### **4.1 Visual family map**

:::diagram FAMILY_MAP

#### **4.2 Examples**

- Father's brother = paternal uncle.
- Father's sister = paternal aunt.
- Mother's brother = maternal uncle.
- Mother's sister = maternal aunt.

#### **4.3 Do not confuse the two sides**

If a question says “my mother's brother's daughter,” the chain starts on the maternal side. The daughter of the mother's brother is the speaker's maternal cousin. If it says “my father's brother's son,” the chain starts on the paternal side and leads to a paternal cousin.

#### **4.4 Practical shortcut**

When you see “paternal,” immediately attach the relative to the father. When you see “maternal,” attach the relative to the mother. Do not decide whether a cousin is male or female unless the question says son, daughter, boy, girl, he or she.

### **5. Family-Tree Notation and Diagram Construction**

A family tree converts a sentence into a visual structure. Consistent notation makes long questions easier to solve and reduces mistakes.

| Symbol | Meaning | Use |
| --- | --- | --- |
| □ | Male | Father, son, brother, uncle |
| ○ | Female | Mother, daughter, sister, aunt |
| ◇ or ? | Gender not specified | Cousin, spouse, sibling when gender is unknown |
| ══ | Marriage / spouse link | Connect two spouses |
| │ / ↓ | Parent-to-child link | Connect a parent to a child |
| — | Sibling link | Connect people in the same sibling group |

#### **5.1 Example family tree**

:::diagram FAMILY_TREE

#### **5.2 How to draw a tree in five steps**

- Write the speaker or named reference person at the centre or bottom.
- Place parents one level above and children one level below.
- Place siblings side by side at the same generation.
- Use a double line for a spouse relationship and a vertical connector for parent-child.
- Add uncles, aunts and grandparents only when the statement establishes them.

#### **5.3 Keep unknown gender neutral**

If the question says “my cousin,” do not draw a square or circle yet. Use a neutral label such as Cousin (?) until a later clue identifies the person's gender.

#### **5.4 Diagram discipline**

Do not connect two people merely because they are both mentioned. Draw only the relationship stated or one that follows from a clearly stated family link. If a diagram needs an assumption that is not given, mark the result as uncertain.

### **6. Direct Relationship Questions**

Direct questions provide short statements such as “A is the father of B” or “C is the sister of D.” Usually, the answer can be found by combining two or three explicit links.

#### **6.1 Solved example**

**Question:** A is the father of B. B is the brother of C. How is A related to C?

:::chain
A is father of B
B and C are siblings
A is a parent of C
A is male → A is C's father
:::

Answer: Father.

Why? The first statement makes A a male parent of B. The second says B and C are siblings. Under the standard aptitude convention that siblings share the relevant parent, A is also C's father.

#### **6.2 Another example**

**Question:** P is the mother of Q. Q is the father of R. How is P related to R?

:::chain
P is mother of Q
Q is father of R
P is Q's mother
P is R's grandmother
:::

Answer: Grandmother.

#### **6.3 Example with a sister**

**Question:** M is the sister of N. N is the father of T. How is M related to T?

M is a female sibling of T's father. Therefore, M is T's paternal aunt.

#### **6.4 Example with a brother**

**Question:** R is the brother of S. S is the mother of K. How is R related to K?

R is the male sibling of K's mother. Therefore, R is K's maternal uncle.

#### **6.5 Direct-chain method**

- Identify the parent-child links first.
- Use brother/sister to connect people at the same generation.
- Use the gender word to decide father/mother, uncle/aunt, nephew/niece.
- Read the final relationship from the person asked about, not automatically from the speaker.

### **7. Indirect and Multi-Step Statements**

Indirect questions hide several relationships inside one phrase. The safest method is to unpack the phrase from the closest known person and move one link at a time.

#### **7.1 Example: “my mother's only daughter”**

**Question:** Ravi says, “The woman standing there is the daughter of my mother's only daughter.” Assume Ravi is male and his mother has only one daughter. How is the woman related to Ravi?

:::chain
Ravi is male
Ravi's mother's only daughter = Ravi's sister
The woman is the daughter of Ravi's sister
Sister's daughter = niece
:::

Answer: Niece.

#### **7.2 Why the word “only” matters**

“My mother's daughter” could refer to the speaker (if the speaker is female) or to a sister. The added clue “my mother's only daughter” fixes the identity when the speaker is known to be male: the only daughter is his sister.

#### **7.3 Another multi-step example**

**Question:** A is the son of B. B is the sister of C. C is the father of D. How is A related to D?

B and C are siblings. A is B's son. C is D's father. Therefore A is the child of D's father's sister. A and D are cousins under the usual family-tree convention.

Answer: Cousin.

#### **7.4 Work backwards from the end**

For a phrase such as “the daughter of my mother's brother,” start with the mother, then identify her brother, then identify his daughter. The final person is the speaker's maternal cousin. Do not attempt to translate the entire phrase in one mental jump.

#### **7.5 A useful phrase translation table**

| Phrase | Translation |
| --- | --- |
| My father's father | Paternal grandfather |
| My mother's mother | Maternal grandmother |
| My father's sister's son | Paternal cousin (male) |
| My mother's brother's daughter | Maternal cousin (female) |
| My sister's son | Nephew |
| My brother's daughter | Niece |

### **8. Pointing-to-Photograph Questions**

Photograph questions usually begin with phrases such as “Pointing to a photograph, Arun said…” The photograph may show a person connected to the speaker through a chain of relatives.

#### **8.1 Solved example – ambiguous result**

**Question:** Pointing to a photograph, Arun says: “The person in this photograph is the son of my father's father.” Identify the person in the photograph in relation to Arun.

:::chain
My father's father = Arun's paternal grandfather
The grandfather's son is being described
His son could be Arun's father OR Arun's father's brother
No clue selects one of those two people
:::

Answer: Father or paternal uncle; the exact relationship cannot be uniquely determined.

#### **8.2 Why cannot we choose father?**

A grandfather may have more than one son. One son may be Arun's father, while another may be Arun's uncle. The phrase “the son of my father's father” does not say “my father's only son” or “my father.” Therefore, both possibilities remain open.

#### **8.3 How to solve photograph questions**

- Ignore the photograph itself; solve only the spoken relationship statement.
- Identify the speaker and translate every “my” from that speaker's perspective.
- Start with the closest named relative and move outward.
- Check whether words such as only, elder, younger, sole or eldest remove ambiguity.
- If more than one family member fits, report that the relationship cannot be uniquely determined.

#### **8.4 Another example**

**Question:** Pointing to a boy, Meena says, “He is the son of my mother's only son.” Assume Meena's mother has one son and Meena is female. How is the boy related to Meena?

Meena's mother's only son is Meena's brother. The boy is that brother's son. Therefore, the boy is Meena's nephew.

Answer: Nephew.

### **9. Coded Blood Relations**

In coded blood-relation questions, symbols represent family relationships. The meaning of each symbol is defined by the question. Never assume that a symbol always has the same meaning across different questions.

#### **9.1 Example code set**

| Symbol | Meaning |
| --- | --- |
| A + B | A is the father of B |
| A − B | A is the sister of B |
| A × B | A is the mother of B |

#### **9.2 Worked example: P + Q − R**

:::chain
P + Q → P is the father of Q
Q − R → Q is the sister of R
Q and R are siblings; P is Q's father
Under the usual shared-parent convention, P is R's father
:::

Answer: P is R's father, using the standard aptitude-test assumption that the sibling relationship connects them to the same father.

#### **9.3 Another code example**

Suppose A * B means A is the mother of B, and B # C means B is the brother of C. Then A * B # C means A is the mother of B, and B is the brother of C. Under the usual sibling convention, A is also C's mother.

#### **9.4 Order matters**

If X + Y means X is the father of Y, then X is the parent and Y is the child. Do not reverse the symbol into “Y is the father of X.” Read the expression from left to right, translating each adjacent pair exactly as defined.

#### **9.5 Code-solving checklist**

- Write the symbol definitions above the expression.
- Translate each adjacent pair separately.
- Build the family tree from the translated statements.
- Check the final requested direction.
- Do not assume a shared parent beyond the exam's stated or conventional meaning.

:::callout
Important logical caution: “Q is the sister of R” proves Q is female and that Q and R are siblings. If a question allows half-siblings, a father of Q is not automatically the father of R. Standard aptitude problems generally use full-sibling assumptions unless otherwise specified.
:::

### **10. Marriage, In-Laws and Extended Family**

Marriage introduces links between two family branches. In-law relationships must be traced through the spouse or through a sibling's spouse.

#### **10.1 Core in-law meanings**

| Term | How to identify it |
| --- | --- |
| Father-in-law | Father of one's spouse |
| Mother-in-law | Mother of one's spouse |
| Brother-in-law | Brother of one's spouse, or husband of one's sibling |
| Sister-in-law | Sister of one's spouse, or wife of one's sibling |
| Son-in-law | Husband of one's daughter |
| Daughter-in-law | Wife of one's son |

#### **10.2 Solved example – mother-in-law chain**

**Question:** Pointing to a lady, Arun said, “Her son is my son's maternal uncle.” How is the lady related to Arun?

:::chain
My son's maternal uncle = my wife's brother
The lady's son is my wife's brother
The lady is the mother of my wife's brother
Therefore, the lady is my wife's mother
:::

Answer: Mother-in-law.

This solution assumes Arun is the father in the sentence and that the son's maternal uncle is the brother of the son's mother (Arun's wife). The wording “my son's maternal uncle” specifically points to the mother's side of the child.

#### **10.3 Example – sister's husband**

**Question:** Kiran's sister is married to Mohan. How is Mohan related to Kiran?

Mohan is the husband of Kiran's sister. Therefore, Mohan is Kiran's brother-in-law.

#### **10.4 Example – daughter's husband**

**Question:** A woman says, “R is married to my daughter.” How is R related to the woman?

R is the husband of her daughter. Therefore, R is her son-in-law.

#### **10.5 Avoid overgeneralising**

“Brother-in-law” can refer to different paths. Always state the path: spouse's brother or sibling's husband. Likewise, a person's uncle may be a parent's brother or an aunt's/uncle's spouse depending on the question's convention.

### **11. Only Son, Only Daughter and Uniqueness Clues**

Words such as only, sole, exactly one, eldest and youngest restrict the possible family structure. These clues are often the key to resolving an otherwise ambiguous question.

#### **11.1 “Only son”**

If a person is described as someone's only son, that person is the sole male child of that parent or parent pair as the wording specifies. It does not automatically mean the only child: daughters may also exist.

#### **11.2 “Only daughter”**

If a person is someone's only daughter, that person is the sole female child of that parent or parent pair. Sons may still exist.

#### **11.3 “My father's son”**

If the speaker is male, “my father's son” could refer to the speaker himself or to a brother. If the statement adds “my father's only son,” and the speaker is male, it identifies the speaker. Without uniqueness information, do not automatically assume it means brother.

#### **11.4 “My mother's only daughter”**

If the speaker is male, the mother's only daughter is the speaker's sister. If the speaker is female and is the only daughter, it may refer to the speaker herself. The speaker's gender and any uniqueness clue are essential.

#### **11.5 Example**

**Question:** A man says, “The girl is the daughter of my father's only son.” How is the girl related to the man?

:::chain
The speaker is male
My father's only son = the speaker
The girl is the speaker's daughter
Answer = Daughter
:::

#### **11.6 Another example**

**Question:** A woman says, “The boy is the son of my mother's only daughter.” If the woman is her mother's only daughter, how is the boy related to her?

Her mother's only daughter is the speaker herself. The boy is her son.

Answer: Son.

#### **11.7 Uniqueness checklist**

- Does “only” refer to a son, a daughter, or all children?
- Is the speaker male or female?
- Does the phrase identify the speaker or a sibling?
- Does the clue eliminate other possible relatives?

### **12. Direction and Perspective Reversal**

One of the most frequent errors is answering the relationship in the reverse direction. The question “How is A related to B?” asks for A's relationship to B, not B's relationship to A.

#### **12.1 Relationship direction**

| Given relationship | Reverse relationship |
| --- | --- |
| A is the father of B | B is the son or daughter of A |
| A is the mother of B | B is the son or daughter of A |
| A is the brother of B | B is the sibling of A |
| A is the daughter of B | B is the parent of A |

#### **12.2 Example**

**Question:** A is the mother of B. How is B related to A?

A is female and is B's parent. B is A's child. But B's gender is not stated. Therefore, the answer is son or daughter / child, not a specific gendered relationship.

#### **12.3 Perspective phrase: “How is X related to me?”**

If the question asks how X is related to the speaker, start from the speaker and identify X's position. If it asks how the speaker is related to X, reverse the direction carefully.

#### **12.4 Quick direction check**

:::chain
Circle the two people named in the final question
Underline the person after “related to”
Trace the tree from that person's perspective
State the relationship of the requested person to the reference person
:::

#### **12.5 Gender-neutral answers**

If the relationship establishes parent but not whether the person is male or female, answer “parent.” If it establishes sibling but not gender, answer “sibling.” If it establishes cousin without gender, answer “cousin.” Do not force a gendered answer.

### **13. Advanced Worked Examples**

#### **Example 1 – Family of six (careful interpretation)**

Given: A and B are married, and A is male. C is B's son. D is C's wife. E is A's only brother. F is E's daughter. Find F's relationship to C.

Important: As written, “C is B's son” does not explicitly say that C is also A's son. Therefore, we cannot prove that E is C's paternal uncle. The answer “cousin” requires an additional premise that C is the son of both A and B (or otherwise establishes E as C's uncle).

If the intended statement is “C is their son”: E is A's brother, so E is C's paternal uncle. F is E's daughter, so F is the daughter of C's uncle. Therefore F is C's cousin.

#### **Example 2 – Identify the maternal uncle**

**Question:** Rani says, “My mother is the only daughter of Anil's mother.” How is Anil related to Rani?

:::chain
Anil's mother has only one daughter
That daughter is Rani's mother
Anil is a child of the same mother but is not that daughter
Anil is Rani's mother's brother → maternal uncle
:::

Answer: Maternal uncle, assuming Anil is male as the name/wording in the source example intends; strictly, the question should state Anil is her mother's son or brother.

#### **Example 3 – Father's mother's son**

**Question:** What is the relationship of “my father's mother's son” to a male speaker?

My father's mother is my paternal grandmother. Her son could be my father or my father's brother. Without an “only son” clue, the answer may be father or paternal uncle.

#### **Example 4 – Mother's brother's daughter**

Mother's brother = maternal uncle. His daughter = maternal cousin. Because the word daughter is used, the cousin is female.

### **14. Common Traps and Ambiguity Checks**

| Trap | Why it is wrong | Correct approach |
| --- | --- | --- |
| Assuming gender from a name | Names may be ambiguous or not supplied as a formal clue. | Use only explicit gender words or symbols defined by the question. |
| “My father's son” = brother | The speaker may be the father's son. | Check speaker gender and only/sole clues. |
| “My mother's daughter” = sister | A female speaker may be referring to herself. | Check whether the speaker could be the daughter. |
| Grandfather's son = father | The grandfather may have multiple sons. | Answer father or uncle unless a clue narrows it. |
| Cousin = male/female | Cousin is gender-neutral. | Wait for son/daughter/he/she. |
| Sibling means same father automatically | Half-siblings may share only one parent. | Use the standard exam convention, but note ambiguity if relevant. |
| Uncle always means father's brother | Mother's brother is maternal uncle; an aunt's husband may also be called uncle. | Track which parent connects the relationship. |
| Answer direction reversed | “A to B” differs from “B to A.” | Read the final question carefully. |

#### **14.1 When should you answer “cannot be determined”?**

- Two or more people fit the description and no clue selects one.
- The speaker's gender is not known and it changes the answer.
- A sibling link is given but the relevant shared parent is not established under the question's rules.
- A parent is identified, but the child's gender is not given and the options require son or daughter.

#### **14.2 Do not overuse “cannot be determined”**

If the wording explicitly gives a relationship and the standard aptitude convention resolves the family link, use it. The purpose is not to doubt every ordinary sibling relationship; it is to avoid inventing information when the question genuinely leaves multiple possibilities.

### **15. Master Solving Flowchart**

Use this sequence for direct, indirect, photograph and coded questions.

:::chain
START – Read the complete question
STEP 1 – Identify format: direct / indirect / photo / coded
STEP 2 – Identify speaker and reference person
STEP 3 – Break the phrase into one-link relationships
STEP 4 – Are all required genders explicitly known? (YES: mark male/female | NO: keep gender neutral)
STEP 5 – Place people on generation levels
STEP 6 – Draw parent, sibling and marriage links
STEP 7 – Read the requested relationship direction
VERIFY – Is there exactly one supported answer?
:::

#### **Decision at Step 4**

| If gender is… | What to do |
| --- | --- |
| Explicit | Use the correct male/female symbol. |
| Not explicit | Use a neutral node; do not guess. |
| Inferred only from a name | Do not treat the name as proof. |
| Needed for final answer but missing | Give a gender-neutral or undetermined answer. |

#### **Final verification checklist**

- Have I translated every relationship exactly?
- Have I tracked whose “my” is being used?
- Have I distinguished paternal and maternal sides?
- Have I checked “only,” “sole,” “elder” and “younger”?
- Have I read the final relationship in the correct direction?
- Does the information support one unique answer?

### **16–17. Practice Test – Questions 1 to 15**

Choose the most accurate answer. Use a family tree where necessary.

**Q1. A is the father of B. B is the sister of C. How is A related to C?**
- **A.** Uncle · **B.** Father · **C.** Brother · **D.** Grandfather

**Q2. P is the mother of Q. Q is the father of R. How is P related to R?**
- **A.** Aunt · **B.** Mother · **C.** Grandmother · **D.** Sister

**Q3. Ravi is male. His mother's only daughter has a son named K. How is K related to Ravi?**
- **A.** Nephew · **B.** Cousin · **C.** Brother · **D.** Son

**Q4. My mother's brother is the father of a girl. How is the girl related to me?**
- **A.** Paternal cousin · **B.** Maternal cousin · **C.** Niece · **D.** Aunt

**Q5. Pointing to a person, Arun says, “He is the son of my father's father.” What can be concluded?**
- **A.** Definitely father · **B.** Definitely uncle · **C.** Father or paternal uncle · **D.** Brother

**Q6. M is the sister of N. N is the mother of T. How is M related to T?**
- **A.** Paternal aunt · **B.** Maternal aunt · **C.** Niece · **D.** Grandmother

**Q7. A is married to B. B is the mother of C. What is A's relationship to C if A's gender is not stated?**
- **A.** Father · **B.** Mother · **C.** Parent / step-parent status not fully specified · **D.** Uncle

**Q8. If X + Y means X is the father of Y, and Y − Z means Y is the sister of Z, what is X in relation to Z under the usual full-sibling convention?**
- **A.** Mother · **B.** Father · **C.** Sister · **D.** Uncle

**Q9. A woman says, “The boy is the son of my mother's only daughter.” If she is her mother's only daughter, how is the boy related to her?**
- **A.** Nephew · **B.** Son · **C.** Brother · **D.** Cousin

**Q10. R is the brother of S. S is the father of T. How is R related to T?**
- **A.** Maternal uncle · **B.** Paternal uncle · **C.** Nephew · **D.** Grandfather

**Q11. A is the daughter of B. B is the son of C. How is C related to A?**
- **A.** Grandparent; gender not specified · **B.** Grandmother · **C.** Grandfather · **D.** Aunt

**Q12. A man says, “The person is the child of my father's only daughter.” How is the person related to him?**
- **A.** Son or daughter of his sister · **B.** His own child · **C.** His cousin · **D.** His uncle

**Q13. Pointing to a woman, Arun says, “She is the wife of my mother's brother.” How is the woman related to Arun?**
- **A.** Paternal aunt · **B.** Maternal aunt by marriage · **C.** Mother-in-law · **D.** Sister

**Q14. A and B are siblings. A is male. B has a daughter D. How is D related to A?**
- **A.** Niece · **B.** Nephew · **C.** Cousin · **D.** Sister

**Q15. K is the spouse of L. L is the sibling of M. What is K's exact gender and relation to M?**
- **A.** Brother-in-law, male · **B.** Sister-in-law, female · **C.** Sibling-in-law; gender cannot be determined · **D.** Cousin

Before checking the answer key, review whether each question provides enough information to identify the person's gender and exact family connection.

### **18. Answer Key & Final Revision**

| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | B – Father | A is B's father; B and C are siblings, so A is C's father under the usual shared-parent convention. |
| 2 | C – Grandmother | P is Q's mother; Q is R's father. P is one generation above R's parent. |
| 3 | A – Nephew | Ravi's mother's only daughter is his sister. Her son is Ravi's nephew. |
| 4 | B – Maternal cousin | Mother's brother is maternal uncle; his daughter is a maternal cousin. |
| 5 | C – Father or paternal uncle | The paternal grandfather may have more than one son. |
| 6 | B – Maternal aunt | M is the sister of T's mother. |
| 7 | C – Parent / step-parent status not fully specified | A is married to C's mother, but A's gender and biological-parent status are not stated. |
| 8 | B – Father | X is Y's father; Y is Z's sister. Under the full-sibling convention, X is Z's father. |
| 9 | B – Son | The speaker is her mother's only daughter, so the boy is her own son. |
| 10 | B – Paternal uncle | R is the brother of T's father. |
| 11 | A – Grandparent; gender not specified | C is the parent of B, who is A's parent. C's gender is not stated. |
| 12 | A – Child of his sister | A man's father's only daughter is his sister, assuming he is male and his father has only one daughter. |
| 13 | B – Maternal aunt by marriage | She is the wife of Arun's mother's brother. |
| 14 | A – Niece | D is the daughter of A's sibling; A is male. |
| 15 | C – Sibling-in-law; gender cannot be determined | K is married to M's sibling. The wording does not identify K's gender. |

#### **FINAL QUICK-REVISION CARD**

| Clue | Remember |
| --- | --- |
| Paternal | Father's side |
| Maternal | Mother's side |
| Uncle | Parent's brother; sometimes aunt/uncle's husband |
| Aunt | Parent's sister; sometimes uncle/aunt's wife |
| Nephew / Niece | Sibling's son / sibling's daughter |
| Only son / daughter | Restricts one gender of child; does not mean only child overall |
| My father's son | May be the speaker or a brother |
| Grandfather's son | May be father or uncle |
| Cousin / spouse / sibling | Gender-neutral unless further stated |
| Photo / coded questions | Translate each link; do not guess missing links |

:::callout
CORE EXAM RULE: Draw the family tree, preserve the speaker's perspective, mark only known genders, and answer only what the clues establish.
:::

**END OF BLOOD RELATIONS STUDY GUIDE**`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3. The Four Cardinal Directions'),
      makeSubTopic('4. Intercardinal Directions'),
      makeSubTopic('5. Left Turns and Right Turns'),
      makeSubTopic('6. Angles: 45°, 90°, 180° and 270°'),
      makeSubTopic('7. Tracking a Sequence of Turns'),
      makeSubTopic('8. Route Diagrams: Convert Words into a Path'),
      makeSubTopic('9. Total Distance vs Net Displacement'),
      makeSubTopic('10. Shortest Distance: Pythagoras Method'),
      makeSubTopic('11. Net Movement with Cancellation'),
      makeSubTopic('12. Shadow-Based Direction Questions'),
      makeSubTopic('13. Shadow Questions: Person\'s Facing Direction'),
      makeSubTopic('14. Relative Position and Direction'),
      makeSubTopic('15. Common Traps and How to Avoid Them'),
      makeSubTopic('16–17. Solved Examples'),
      makeSubTopic('18–19. Practice Test – Questions 1 to 15'),
      makeSubTopic('20. Answer Key, Explanations & Final Revision'),
    ],
    markdown: `:::pdf-hero
DIRECTIONAL SENSE
Complete 20-Page Aptitude Study Guide
Turns • Angles • Cardinal & Intercardinal Directions • Shadows • Distance & Displacement
:::

### **Overview & Learning Roadmap**

:::diagram COMPASS_MAIN

Designed for placement aptitude and competitive examinations — A step-by-step learning resource with visual diagrams, solved examples, shortcuts, practice questions and answer explanations.

#### **2. Learning Roadmap & Core Idea**

Directional Sense tests whether you can track a person's movement, orientation and final position after a sequence of instructions. Questions may involve walking, turning, facing directions, shadows, angles, or the shortest distance between two points.

#### **What you will learn**

| Section | Skills |
| --- | --- |
| Direction basics | North, South, East, West and diagonal directions |
| Turns and angles | Left/right turns, 45°, 90°, 180° and 270° |
| Route tracking | Convert instructions into a path diagram |
| Final direction | Find the direction faced after several turns |
| Distance | Total distance versus net displacement |
| Shadows | Use the Sun's position and opposite shadow direction |
| Exam strategy | Avoid perspective errors and solve efficiently |

:::callout
Golden rule: Always track the direction the person is facing, not the direction you are looking at the page. Draw a small arrow for every movement.
:::

A question generally contains three ingredients: a starting point, a starting orientation (sometimes implied), and one or more movement/turn instructions. Your job is to update the position and facing direction after every instruction.

### **3. The Four Cardinal Directions**

The four cardinal directions are the foundation of every directional-sense problem. On a standard map, North is at the top, South at the bottom, East on the right and West on the left.

| Direction | Symbol | Opposite |
| --- | --- | --- |
| North | N | South |
| South | S | North |
| East | E | West |
| West | W | East |

**Memory aid:** Never rotate the page mentally. Keep the compass fixed and rotate the person's facing arrow.

If a person walks north, their position moves upward on the diagram. If they walk west, their position moves left. The direction of travel and the direction they face are usually the same while walking straight.

### **4. Intercardinal Directions**

The four directions between the cardinal directions are called intercardinal or ordinal directions. They are useful in questions involving diagonal movement.

| Direction | Abbreviation | Between |
| --- | --- | --- |
| North-East | NE | North and East |
| South-East | SE | South and East |
| South-West | SW | South and West |
| North-West | NW | North and West |

#### **Angle relationships**

On a conventional compass, each adjacent cardinal direction is separated by 90°. Each diagonal direction lies halfway between two cardinal directions, at 45° from either one.

**Example:** NE is 45° clockwise from North and 45° anticlockwise from East. SW is opposite NE.

:::callout
Opposite pairs: N–S, E–W, NE–SW and NW–SE.
:::

When a question says 'towards north-east', draw a diagonal arrow up and right. Do not treat NE as a full North movement followed by a full East movement unless the question explicitly describes two separate legs.

### **5. Left Turns and Right Turns**

A left or right turn is always defined from the person's current facing direction. It is not defined by the left or right side of the page.

- **A right turn from East faces South.**
- **A left turn from East faces North.**

| Facing | Left turn (90°) | Right turn (90°) |
| --- | --- | --- |
| North | West | East |
| East | North | South |
| South | East | West |
| West | South | North |

**How to solve:** First identify the current facing direction. Then move one step anticlockwise for a left turn or one step clockwise for a right turn.

**Example:** A person faces South. They turn left. Their new direction is East. If they then turn right, they face South again.

**Common error:** A person facing South has West on their right and East on their left. Do not use your own viewpoint.

### **6. Angles: 45°, 90°, 180° and 270°**

A turn can be described by its angle as well as by left/right. Use the clockwise/anticlockwise convention carefully.

| Turn | Clockwise result | Anticlockwise result |
| --- | --- | --- |
| 45° | One-eighth turn right | One-eighth turn left |
| 90° | Quarter turn right | Quarter turn left |
| 180° | Reverse direction | Reverse direction |
| 270° | Three-quarter turn right (same as 90° left) | Three-quarter turn left (same as 90° right) |
| 360° | Back to original facing | Back to original facing |

**Angle shortcut:** Add clockwise angles and subtract anticlockwise angles using a consistent sign convention. A full rotation is 360°; reduce the final angle modulo 360°.

**Example:** Facing North, turn 90° clockwise → East. Then 180° anticlockwise → West. The final facing is West.

:::callout
A 180° turn always points in the opposite direction, regardless of the starting direction.
:::

### **7. Tracking a Sequence of Turns**

For multi-turn questions, make a turn table. Write the current direction after each instruction. This prevents errors when the question contains many movements.

| Step | Instruction | Facing after instruction |
| --- | --- | --- |
| Start | Initially facing North | North |
| 1 | Turn right | East |
| 2 | Turn right | South |
| 3 | Turn left | East |
| 4 | Turn 180° | West |

**Final result:** The person faces West.

**Efficient method:** Keep a compass sketch beside the question. Update the arrow after each turn. Do not redraw the entire compass each time.

When the question asks where the person is located, track movement separately from turns. Turning changes orientation; walking changes position. A person can turn without changing location.

### **8. Route Diagrams: Convert Words into a Path**

A route diagram turns a word problem into a visual problem. Mark the starting point, draw each movement in order, and label distances where provided.

:::diagram ROUTE_PATH

**Example:** Riya walks 5 m North, 4 m East, then 2 m South. Her final point is 3 m North and 4 m East of the starting point.

The route contains three legs, but the net position is measured directly from the start to the finish. The route diagram makes this distinction visible.

**Best practice:** Use one consistent scale if possible, but exact drawing scale is not essential. Direction and labelled distances matter more than artistic accuracy.

### **9. Total Distance vs Net Displacement**

Total distance is the entire length travelled along the route. Displacement is the straight-line change from the starting point to the final point, with direction.

| Measure | Meaning | How to calculate |
| --- | --- | --- |
| Total distance | Entire path travelled | Add every movement length |
| Displacement | Straight-line start-to-finish change | Use net horizontal and vertical movement |

**Example:** Walk 6 m North, 8 m East, 6 m South. Total distance = 6 + 8 + 6 = 20 m. The north and south movements cancel, so displacement = 8 m East.

**Important:** A person can travel a long distance and finish close to the starting point. If the person returns to the start, displacement is zero even though total distance is not zero.

Always check the wording: 'How far did the person walk?' usually asks total distance. 'How far and in which direction is the person from the starting point?' asks displacement.

### **10. Shortest Distance: Pythagoras Method**

When the net movement forms a right-angled triangle, use the Pythagorean theorem:

:::callout
Shortest distance = √(horizontal² + vertical²)
:::

:::diagram PYTHAGORAS_PATH

**Example:** A person walks 3 km North and 4 km East. The shortest distance from the starting point is √(3² + 4²) = √25 = 5 km, towards North-East.

The direction is NE because the final point is both north and east of the start. The route distance is 3 + 4 = 7 km, while the shortest distance is 5 km.

**Common triples:** 3–4–5, 5–12–13, 8–15–17 and 7–24–25. Recognising these saves time in aptitude tests.

### **11. Net Movement with Cancellation**

Before applying Pythagoras, cancel movements in opposite directions.

| Axis | Positive direction | Negative direction |
| --- | --- | --- |
| Vertical | North | South |
| Horizontal | East | West |

**Example:** A person walks 10 m North, 4 m South, 7 m East and 2 m West.

Net vertical movement = 10 − 4 = 6 m North. Net horizontal movement = 7 − 2 = 5 m East. Shortest distance = √(6² + 5²) = √61 ≈ 7.81 m, towards NE.

#### **Four-step method**

1. Add all North and South movements separately.
2. Subtract the smaller from the larger.
3. Do the same for East and West.
4. Use Pythagoras on the remaining perpendicular components.

If one net component is zero, the displacement is simply the remaining component along the other axis.

### **12. Shadow-Based Direction Questions**

Shadow questions commonly use the basic fact that a shadow falls in the direction opposite to the light source. In standard aptitude questions, the Sun's apparent position is used to infer the shadow direction.

:::diagram SHADOW_OPPOSITE

**Typical convention:** In the morning, the Sun is generally in the East, so the shadow falls towards the West. In the evening, the Sun is generally in the West, so the shadow falls towards the East.

| Time (usual exam convention) | Sun direction | Shadow direction |
| --- | --- | --- |
| Morning | East | West |
| Evening | West | East |
| Noon | High in the sky; shadow often short | Depends on location/season; avoid overgeneralising |

Do not assume a fixed noon direction without a stated convention or location. Real shadow direction varies with latitude, season and time.

### **13. Shadow Questions: Person's Facing Direction**

Some questions describe a person standing with their back to the Sun or facing their own shadow. Translate the statement into a direction before answering.

**Example 1:** In the morning, a person’s shadow falls to the West. If the person faces the direction of the shadow, they face West.

**Example 2:** In the evening, a person's shadow falls to the East. If the person faces away from the shadow, they face West.

Use a two-part check: First determine the shadow direction from the Sun. Then interpret whether the person faces towards the shadow, away from it, or has the shadow on their left/right.

If a person faces North, West is on their left and East is on their right. If the shadow lies to the person's right, the person may face South when the shadow is West; always draw the person-facing arrow and test left/right from that orientation.

Shadow questions can be ambiguous if the time of day or the relationship between person and shadow is not stated. Use only the information provided.

### **14. Relative Position and Direction**

Relative-position questions ask where one place or person is in relation to another. The safest method is to assign coordinates to the starting point.

For a simple coordinate system: North increases the vertical coordinate; East increases the horizontal coordinate. South and West decrease the corresponding coordinate.

| Movement | Coordinate update |
| --- | --- |
| North by d | (x, y + d) |
| South by d | (x, y − d) |
| East by d | (x + d, y) |
| West by d | (x − d, y) |

**Example:** A is at (0,0). B is 4 units East and 3 units North of A, so B is at (4,3). From B, A is South-West.

**Perspective reminder:** 'Where is A from B?' reverses the viewpoint compared with 'Where is B from A?'. Opposite directions must be used.

### **15. Common Traps and How to Avoid Them**

| Trap | Why it causes errors | Correction |
| --- | --- | --- |
| Using page-left/page-right | Confuses reader's view with person's view | Turn relative to the person's facing |
| Mixing turns with movement | A turn changes facing, not position | Record facing and location separately |
| Adding all route lengths | Mistakes distance for displacement | Cancel opposite movements first |
| Forgetting diagonal direction | Gives correct distance but wrong direction | Check signs of net N/S and E/W |
| Reversing the viewpoint | Answers A from B instead of B from A | Use the opposite direction |
| Assuming shadow direction | Ignores time/Sun position | Identify Sun, then take opposite shadow |

**Exam checklist:** What is the starting facing? What is the exact turn? Did the person move? What is the final position relative to the start? Is the question asking distance, displacement or facing direction?

### **16–17. Solved Examples**

#### **16. Solved Examples – Turns and Facing**

- **Example 1.** Karan faces East. He turns left, then right, then right. Which direction does he face?
  *Solution:* East → North (left) → East (right) → South (right). **Answer: South.**
- **Example 2.** A person faces West and turns 180°. Which direction now?
  *Solution:* A 180° turn reverses the direction. West becomes East. **Answer: East.**
- **Example 3.** Meena faces North. She turns 45° clockwise, then 90° anticlockwise. Find the final direction.
  *Solution:* +45° clockwise, then −90° clockwise = −45° overall. From North, 45° anticlockwise is North-West. **Answer: NW.**

**Tip:** For non-90° turns, use angle arithmetic or a compass marked in 45° steps.

#### **17. Solved Examples – Distance and Direction**

- **Example 1.** Ravi walks 5 m North, 12 m East and 5 m South. Find his final position and shortest distance.
  *Solution:* North and South cancel. Net movement is 12 m East. **Answer: 12 m East.**
- **Example 2.** A student walks 8 m West and 6 m South. Find the shortest distance.
  *Solution:* √(8² + 6²) = √100 = 10 m. Both components are West and South, so direction is South-West. **Answer: 10 m SW.**
- **Example 3.** A person walks 7 m North, 3 m East, 2 m South and 3 m West.
  *Solution:* East and West cancel. Net vertical movement = 7 − 2 = 5 m North. **Answer: 5 m North.**

**Remember:** Calculate the net horizontal and vertical components before finding the diagonal.

### **18–19. Practice Test – Questions 1 to 15**

Try these without looking at the answer key. Draw a compass or route sketch where needed.

1. A person faces North and turns right. Which direction do they face?
2. A person faces South and turns left. Which direction do they face?
3. A person faces West, turns 180°, then turns left. What is the final direction?
4. A person walks 4 m North and 3 m East. What is the shortest distance from the start?
5. A person walks 9 m East and 9 m West. What is the displacement?
6. In the usual morning convention, in which direction does a shadow fall?
7. A person walks 6 m South and 8 m West. In which direction is the endpoint from the start?
8. A person faces East and turns 90° anticlockwise. Which direction do they face?
9. A person walks 10 m North, 4 m South and 3 m East. Find the shortest distance from the starting point.
10. Facing South, a person turns right twice. Which direction do they face?
11. A person walks 5 m West, 12 m North and 5 m East. Find the final position from the start.
12. In the usual evening convention, the Sun is in which direction and the shadow falls in which direction?
13. A person faces North-West and turns 90° clockwise. What is the new direction?
14. A person walks 3 km East, 4 km South and 3 km West. Find the final displacement.
15. A person faces North, turns 270° clockwise, then 90° anticlockwise. Which direction do they face?

Suggested time: 8 minutes for Part 1 (Q1–Q8). Before checking the key, verify that each answer includes the correct unit and direction wherever required.

### **20. Answer Key, Explanations & Final Revision**

| Q | Answer | Reason |
| --- | --- | --- |
| 1 | East | Right from North is East. |
| 2 | East | Left from South is East. |
| 3 | North *(PDF note corrects initial print "South")* | West → East after 180°; left from East is North. |
| 4 | 5 m | √(4² + 3²) = 5 m, NE. |
| 5 | 0 m | Equal opposite movements cancel; displacement is zero. |
| 6 | West | Morning Sun is generally East; shadow is opposite. |
| 7 | South-West | Net movement has South and West components. |
| 8 | North | 90° anticlockwise from East is North. |
| 9 | √45 ≈ 6.71 m | Net N = 6 m; E = 3 m; √(36 + 9). |
| 10 | North | South → West → North. |
| 11 | 12 m North | West and East cancel. |
| 12 | Sun West; shadow East | Shadow falls opposite the Sun. |
| 13 | North-East | NW rotated 90° clockwise becomes NE. |
| 14 | 4 km South | East and West cancel. |
| 15 | South *(PDF note corrects initial print "North")* | 270° clockwise equals 90° anticlockwise; then 90° anticlockwise totals 180° from North = South. |

:::callout
Corrections highlighted: Q3 final direction is North; Q15 final direction is South. Read the sequence step by step rather than relying on intuition.
:::

#### **Final revision formulae**

- Opposite directions cancel: N with S; E with W.
- Right turn = 90° clockwise; left turn = 90° anticlockwise (unless another angle is specified).
- Shortest distance = √(net horizontal² + net vertical²).
- Shadow direction is opposite the light source.
- A turn changes facing; walking changes position.

:::callout
Master strategy: Fix the compass → note the starting facing → process each turn → draw each movement → cancel opposite movements → calculate the shortest distance if asked → state the final direction clearly.
:::

You are ready to practise mixed directional-sense questions involving turns, angles, shadows, route tracking and displacement.`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–4. Puzzle Mindset, Variables & Notation'),
      makeSubTopic('5–6. Linear Arrangements (North & South)'),
      makeSubTopic('7–8. Neighbours, Gaps & Conditional Clues'),
      makeSubTopic('9–11. Circular & Square Seating'),
      makeSubTopic('12–14. Floor, Scheduling & Grouping Puzzles'),
      makeSubTopic('15–16. Ordering Chains & Notation Tables'),
      makeSubTopic('17–18. Case Analysis, Elimination & Traps'),
      makeSubTopic('19–20. Worked Examples & Final Revision'),
    ],
    markdown: `:::pdf-hero
PUZZLES
Complete 20-Page Aptitude Study Guide
Linear, circular, floor & scheduling constraints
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
A logical puzzle gives a set of people, objects, places or events together with conditions that restrict how they can be arranged. The task is to combine every clue without violating any condition.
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

### **3–4. Puzzle Mindset, Variables & Notation**

#### **3. Puzzle-solving mindset**

Treat every clue as a constraint, not as an isolated sentence. First identify the entities, positions and relationships. Then convert each sentence into a compact notation and build a table or diagram. Avoid guessing an arrangement too early.

Separate fixed clues from relative clues. A fixed clue directly identifies a position; a relative clue links two or more entities. Place fixed clues first because they reduce the number of possible arrangements.

#### **4. Identify variables and slots**

In a row puzzle, people are variables and numbered positions are slots. In a floor puzzle, floors are slots. In a scheduling puzzle, days or time periods are slots. In a circular puzzle, seats are arranged around a centre.

:::steps
Entities
Slots
Clues
Cases
Solution
caption: Constraint-solving sequence
:::

| Notation | Meaning |
| --- | --- |
| A = 3 | A occupies position 3 |
| A < B | A occurs before B |
| A ≠ 1 | A is not at position 1 |
| A next to B | Positions differ by 1 |

Write the complete set before solving: for example, people A, B, C, D, E and positions 1–5. Check whether the puzzle says 'exactly', 'at least', 'only', 'immediately' or 'somewhere between'; these words change the constraint.

### **5–6. Linear Arrangements (North & South)**

#### **5. Linear arrangements: facing North**

When everyone faces North, the left side of the page is each person's left and the right side is each person's right. Number positions consistently from left to right. 'A is second to the left of B' means A is two seats to B's left.

Use a row of boxes. Put a person in a box only when the clue makes the placement certain. Keep uncertain positions blank or mark candidate possibilities rather than committing prematurely.

#### **6. Linear arrangements: facing South**

When people face South, their left and right are reversed relative to the page. This is one of the most common sources of mistakes. Establish the facing direction before translating any left/right clue.

An efficient check is to imagine standing in the person's shoes. If B faces South, B's left points to the right side of your page. Do not change the numbering convention midway through a puzzle.

### **7–8. Neighbours, Gaps & Conditional Clues**

#### **7. Immediate neighbours and gaps**

'Immediately next to' means adjacent positions with no gap. 'Two persons between A and B' means their position numbers differ by three. 'A is somewhere to the left of B' does not imply adjacency.

Translate wording into distance: one person between = gap of 2 positions; two people between = gap of 3; three people between = gap of 4. Distinguish 'third to the right' from 'three persons to the right'.

#### **8. Negative and conditional clues**

A negative clue excludes a possibility: A is not at an end. A conditional clue applies only if a stated condition holds: if C is at position 2, D is at position 5. Do not treat a conditional clue as always true.

Maintain a small list of exclusions. If a trial arrangement violates even one clue, reject the whole arrangement. When two cases remain, split the puzzle into Case 1 and Case 2 and test both systematically.

### **9–11. Circular & Square Seating**

#### **9. Circular arrangements: basic model**

In a circular puzzle, people sit around a table. There is no natural first seat, so fix one person at the top to remove rotational duplicates. Then arrange the remaining people relative to that anchor.

Facing the centre: a person's left is clockwise and right is anticlockwise. Facing outside: left and right reverse. Always note whether people face the centre or the outside before applying directional clues.

#### **10. Circular arrangements: inward/outward**

For inward-facing participants, right-hand movement around the circle is anticlockwise; for outward-facing participants it is clockwise. This reversal is easier to manage with a small labelled circle than by mental rotation.

Place the anchor at 12 o'clock. Translate one clue at a time and verify every person's immediate neighbours. A person opposite another is possible only when the number of seats is even.

#### **11. Square and rectangular seating**

Some puzzles arrange people around a square or rectangle. Corners and sides may have different properties. Mark all corner positions first, then side-centre positions, and identify which direction each person faces.

If the clue says two people sit at corners, restrict those people to corner slots. Do not assume everyone faces the centre unless the statement says so.

### **12–14. Floor, Scheduling & Grouping Puzzles**

#### **12. Floor-based puzzles**

For floors, number from bottom to top unless the question specifies otherwise. If a building has floors 1–7, floor 1 is normally the lowest. 'Three floors above' means a difference of three floor numbers.

Convert 'immediately above' into adjacent floors. 'Between A and B' may mean strictly between, so check whether another person occupies an intermediate floor. Record any ground floor or basement separately.

#### **13. Scheduling and day-based puzzles**

Scheduling puzzles assign people or tasks to days, dates or time slots. Draw a calendar-like grid. A clue such as 'A is scheduled before C' gives order, not necessarily consecutive days.

Watch for weekend restrictions, alternate days, exact gaps and earliest/latest conditions. If the schedule uses Monday to Sunday, write all seven days in order before placing any task.

#### **14. Grouping and distribution puzzles**

Some puzzles divide people into teams, rooms, committees or categories. Create one column per group and use membership constraints. A person may belong to one group only, unless the question explicitly allows overlap.

Translate 'A and B are in the same group' as a positive link; 'A is not with C' as an exclusion. If each group has a fixed capacity, count slots to detect impossible branches early.

### **15–16. Ordering Chains & Notation Tables**

#### **15. Ordering clues and chains**

A before B and B before C imply A before C. This transitive relationship is useful in scheduling and ranking puzzles. Build chains such as A < B < C, then fit them into the available positions.

Do not infer a direct relationship from clues that do not support it. 'A is taller than B' and 'C is taller than B' do not tell you whether A is taller than C.

#### **16. Using tables and notation**

A compact notation makes a long puzzle manageable. Use arrows for order, brackets for groups, × for impossible positions and ✓ for confirmed placements. Keep a clue checklist beside the working table.

After each placement, revisit the clues that involve that entity. A single fixed position may trigger several consequences. Avoid copying the entire puzzle repeatedly; update one master diagram.

### **17–18. Case Analysis, Elimination & Traps**

#### **17. Case analysis and elimination**

When a clue allows two possibilities, create separate cases. Apply the remaining clues to each case. If a case creates a contradiction—such as two people in one seat—discard it.

Prefer branching on the clue that creates the strongest restriction. A person who can occupy only two positions is a better branch point than a person who can occupy any of six positions.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

#### **18. Common puzzle traps**

Typical traps include reversing left/right for South-facing people, confusing 'between' with 'immediately between', assuming a circular starting point, and forgetting that a condition is conditional.

Another trap is using every clue once and then stopping. Recheck all clues against the final arrangement, including negative and 'not adjacent' conditions.

### **19–20. Worked Examples & Final Revision**

#### **19. Worked example: row arrangement**

Five people A, B, C, D and E sit in a row facing North. B is immediately right of A. C is at the far left. D is not next to C. E sits to the right of B. One valid arrangement is C, A, B, E, D; verify every condition against the row.

Notice the method: fix C at the left end; D cannot be position 2; A and B must be consecutive in that order; E must be right of B. Test the remaining slots and verify the complete sequence.

#### **20. Worked example: floors**

Five people P, Q, R, S and T live on floors 1–5. P is above Q; R is on floor 1; S is immediately above R. Then R=1 and S=2. P and Q must occupy floors 3,4,5 in increasing order, with T taking the remaining floor. Additional clues are needed for a unique full arrangement.

This example demonstrates an important exam habit: do not claim a unique answer if the given clues do not determine one. State what is fixed and what remains open.

:::callout
Final revision: Solve a fresh puzzle by listing entities, drawing slots, placing fixed clues, translating relative clues, branching only when necessary and checking every condition. Time yourself only after your method is accurate. Self-check: Can you explain why each person occupies that exact position? If not, the arrangement may be a guess rather than a deduction.
:::`,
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
      makeSubTopic('Overview & Learning Roadmap'),
      makeSubTopic('3–4. Selection Tables & Logical Operators'),
      makeSubTopic('5–7. AND, OR & NOT Exclusions'),
      makeSubTopic('8–10. IF Conditional, Contrapositive & Either-Or'),
      makeSubTopic('11–13. Combining Criteria, Matrix & Alternatives'),
      makeSubTopic('14–16. Unknown Data, Thresholds & Disqualifiers'),
      makeSubTopic('17. Common Logical Errors'),
      makeSubTopic('18–20. Worked Examples & Practice Matrix'),
    ],
    markdown: `:::pdf-hero
SELECTION TABLES
Complete 20-Page Aptitude Study Guide
AND / OR / NOT / IF / Either-or eligibility filters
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
Selection-table questions ask you to decide which candidates, objects or teams satisfy a set of eligibility conditions. The conditions often combine logical operators such as AND, OR, NOT, IF and EITHER-OR.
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

### **3–4. Selection Tables & Logical Operators**

#### **3. What a selection table represents**

A selection table records whether each candidate meets each requirement. Rows represent candidates and columns represent conditions. The final decision is made by applying the stated rule exactly, not by intuition.

Use ✓ for satisfied, × for not satisfied and ? when information is unknown. Never treat an unknown value as automatically false unless the question defines that convention.

#### **4. Translate words into logic**

AND means all connected conditions must be true. OR usually means at least one condition is true. NOT reverses a condition. IF introduces a conditional rule, while either-or may mean one but not both depending on wording.

:::steps
Read rule
Mark facts
Apply logic
Decide
caption: Candidate evaluation pipeline
:::

| Operator | Meaning | Quick test |
| --- | --- | --- |
| AND | All must be true | Any false → false |
| OR | At least one true | All false → false |
| NOT | Opposite truth value | True becomes false |
| IF A→B | A requires B | A true, B false → violation |

Write a short logical expression before evaluating a long sentence. For example, 'degree AND experience' becomes D ∧ E. 'Maths OR Statistics' becomes M ∨ S.

### **5–7. AND, OR & NOT Exclusions**

#### **5. AND: all conditions required**

A candidate qualifies under A AND B only when both A and B are satisfied. If either one fails, the combined condition fails. For three conditions, every one must be true.

**Example:** Applicants must have a degree and two years of experience. A candidate with a degree but one year of experience does not qualify under this rule.

#### **6. OR: at least one condition**

In ordinary inclusive logic, A OR B is true if A is true, B is true, or both are true. Some examination questions use 'either A or B' to mean exactly one; read the wording carefully.

**Example:** A candidate must know Python or Java. A candidate who knows both still satisfies inclusive OR. If the rule says 'exactly one of the two', knowing both fails.

#### **7. NOT and exclusions**

NOT A means A is false. Exclusion rules remove candidates who meet a prohibited condition. For example, 'must not be under 18' excludes candidates younger than 18.

Be precise about the scope of NOT. 'Not A and B' can mean (NOT A) AND B, while 'not (A and B)' means at least one of A or B is false. Parentheses change meaning.

### **8–10. IF Conditional, Contrapositive & Either-Or**

#### **8. IF: conditional eligibility**

The statement 'If A, then B' means whenever A is true, B must also be true. It does not say that A must be true. If A is false, the conditional statement is not violated.

**Example:** If a candidate applies for the finance role, they must have accounting knowledge. A person who does not apply for finance is not automatically disqualified by this condition.

#### **9. IF…THEN and contrapositive**

For A → B, the logically equivalent contrapositive is NOT B → NOT A. This can help eliminate candidates. The converse B → A is not automatically valid.

**Example:** If shortlisted, the candidate has cleared the test. If someone has not cleared the test, they cannot be shortlisted. But clearing the test alone does not prove shortlisting.

#### **10. Either-or: exclusive choice**

Exclusive OR means exactly one of A and B is true. It is true when the values differ and false when both are true or both are false.

Look for phrases such as 'one and only one', 'but not both' or 'exactly one'. If the question merely says 'A or B', inclusive OR is the safer standard interpretation unless context indicates otherwise.

### **11–13. Combining Criteria, Matrix & Alternatives**

#### **11. Combining multiple conditions**

A selection rule may be a combination: (A AND B) OR C. Evaluate the bracketed part first, then combine it with C. Use a truth table if the rule is complex.

**Example:** A candidate qualifies if they have (a degree and experience) OR a professional certification. A certification may provide an alternative route even when one of the first two conditions is missing.

#### **12. Build the candidate matrix**

Create one row per candidate and one column per requirement. Fill each cell from the data given. Add a final column for the overall result. Apply the same rule to every row.

Do not decide the result while filling the matrix. First capture the evidence; then apply the logic. This separation reduces accidental bias and makes your result auditable.

#### **13. Mandatory and alternative criteria**

Mandatory criteria must be met by everyone. Alternative criteria provide different ways to qualify. Mark mandatory columns clearly and evaluate them before optional or alternative routes.

If a candidate fails a mandatory age or qualification requirement, an optional skill usually cannot compensate unless the wording explicitly allows it.

### **14–16. Unknown Data, Thresholds & Disqualifiers**

#### **14. Unknown information and sufficiency**

If the table does not say whether a candidate meets a condition, mark it unknown. A candidate may be definitely eligible, definitely ineligible or indeterminate based on the available data.

Do not fill missing data by assumption. In reasoning tests, the correct answer may be 'cannot be determined' when the information does not establish eligibility.

#### **15. Thresholds and numerical filters**

Some criteria use marks, age, years of experience or income thresholds. Translate 'at least 60' as ≥60, 'more than 60' as >60, 'not more than 60' as ≤60 and 'below 60' as <60.

Boundary values matter. Exactly 60 satisfies 'at least 60' but does not satisfy 'more than 60'. Circle the threshold words before comparing numbers.

#### **16. Disqualification rules and priority**

A rule may state that any candidate with a particular condition is disqualified. Apply disqualifiers as a separate first pass, then evaluate the positive eligibility conditions.

If a question gives a priority order for selection, distinguish eligibility from ranking. Eligibility determines who may be selected; ranking determines who is preferred.

### **17. Common Logical Errors**

Frequent errors include treating OR as exclusive without evidence, reversing IF, ignoring NOT scope, assuming unknown means no, and overlooking boundary values.

Translate the sentence into symbols, use brackets, and test a simple example. Ask: could both A and B be true? Does the statement forbid that? This clarifies inclusive versus exclusive OR.

:::callout
Exam application: Explain why the chosen rule works for every supplied condition. If another valid arrangement or answer remains possible, do not claim uniqueness.
:::

### **18–20. Worked Examples & Practice Matrix**

#### **18. Worked example: combined criteria**

Rule: A candidate qualifies if they meet (A AND B) OR C. Candidate X has A=true, B=false, C=false: not eligible. Candidate Y has A=false, B=false, C=true: eligible. Candidate Z has A=true, B=true, C=false: eligible.

The key is that C is an alternative route. Do not incorrectly require A, B and C together.

#### **19. Worked example: conditional rule**

Rule: If a person is selected for the interview, they must have a degree. Candidate P has no degree. Therefore P cannot be selected for interview. Candidate Q has a degree; this fact alone does not prove Q is selected.

This is an application of the contrapositive. It avoids the common mistake of assuming that satisfying a necessary condition guarantees the outcome.

#### **20. Practice: evaluate a matrix**

Suppose eligibility is (Maths AND English) OR Computer Science.
- **A:** Maths yes, English yes, CS no.
- **B:** Maths yes, English no, CS no.
- **C:** Maths no, English no, CS yes.
- **D:** Maths yes, English no, CS yes.

Determine who qualifies.

Answer: A qualifies through Maths AND English; B does not satisfy either route; C qualifies through Computer Science; D qualifies through Computer Science.

:::callout
Final revision: A rule requires age at least 21, experience more than 2 years, and either a certificate or a degree. Test a person aged 21 with exactly 2 years' experience and both certificate and degree. Age condition passes. Experience condition fails because exactly 2 is not more than 2. The person is not eligible unless another rule explicitly waives experience.
:::`,
  },
];
