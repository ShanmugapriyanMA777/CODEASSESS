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
