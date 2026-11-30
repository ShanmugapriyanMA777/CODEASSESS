export interface SubTopic {
  id: string;
  title: string;
}

export interface LogicalTopic {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtopics: SubTopic[];
  markdown: string;
}

export interface RevisionRow {
  no: number;
  topic: string;
  mainSkill: string;
  trick: string;
}

export interface PracticeQuestion {
  id: number;
  topicTag: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyDay {
  day: number;
  topic: string;
}

export const LOGICAL_REASONING_TOPICS: LogicalTopic[] = [
  {
    "id": "coding-deductive",
    "number": 1,
    "title": "1. Coding and Deductive Logic",
    "shortTitle": "Coding and Deductive Logic",
    "subtopics": [
      {
        "id": "1-1-coding-decoding",
        "title": "1.1 Coding-Decoding"
      },
      {
        "id": "types-of-coding-decoding",
        "title": "Types of coding-decoding"
      },
      {
        "id": "coding-decoding-shortcuts",
        "title": "Coding-decoding shortcuts"
      },
      {
        "id": "1-2-deductive-logic",
        "title": "1.2 Deductive Logic"
      },
      {
        "id": "important-words-in-deductive-reasoning",
        "title": "Important words in deductive reasoning"
      },
      {
        "id": "solved-example-syllogism",
        "title": "Solved example: Syllogism"
      },
      {
        "id": "deductive-reasoning-tricks",
        "title": "Deductive reasoning tricks"
      }
    ],
    "markdown": "## **1. Coding and Deductive Logic**\n\nThis topic has two important parts: **Coding-Decoding** and **Deductive Reasoning**.\n\n### **1.1 Coding-Decoding**\n\n**What is coding-decoding?**\n\nCoding-decoding is a reasoning method in which a word, letter, or number is changed according to a particular rule. Your job is to identify that rule and use it to find the answer.\n\nFor example:\n\n- CAT is coded as DBU.\n- You must identify how CAT became DBU.\n- Each letter has moved one position forward in the alphabet.\n\n**Alphabet position chart**\n\n| Letter | Position | Letter | Position |\n| ------ | -------- | ------ | -------- |\n| A      | 1        | N      | 14       |\n| B      | 2        | O      | 15       |\n| C      | 3        | P      | 16       |\n| D      | 4        | Q      | 17       |\n| E      | 5        | R      | 18       |\n| F      | 6        | S      | 19       |\n| G      | 7        | T      | 20       |\n| H      | 8        | U      | 21       |\n| I      | 9        | V      | 22       |\n| J      | 10       | W      | 23       |\n| K      | 11       | X      | 24       |\n| L      | 12       | Y      | 25       |\n| M      | 13       | Z      | 26       |\n\nMemorise these alphabet positions. They are useful for coding, series and analogy questions.\n\n### **Types of coding-decoding**\n\n**Type 1: Forward letter shifting**\n\nEach letter moves forward by a fixed number of positions.\n\nExample:\n\nIf CAT = DBU, find DOG.\n\nStep 1: Compare the original and coded letters.\n\n- C → D = +1\n- A → B = +1\n- T → U = +1\n\nStep 2: Apply the same rule to DOG.\n\n- D → E\n- O → P\n- G → H\n\nAnswer: EPH\n\n**Type 2: Backward letter shifting**\n\nEach letter moves backwards.\n\nExample:\n\nIf DOG = CNF, find CAT.\n\n- D → C = -1\n- O → N = -1\n- G → F = -1\n\nApply the same rule:\n\n- C → B\n- A → Z\n- T → S\n\nAnswer: BZS\n\nRemember that after A, moving one step backwards gives Z.\n\n**Type 3: Reverse alphabet coding**\n\nThe first alphabet is paired with the last alphabet, the second with the second-last, and so on.\n\n| Original | Reverse |\n| -------- | ------- |\n| A        | Z       |\n| B        | Y       |\n| C        | X       |\n| D        | W       |\n| E        | V       |\n| F        | U       |\n| G        | T       |\n| H        | S       |\n\nThe reverse alphabet rule is:\n\n\\\\[ A \\leftrightarrow Z,\\quad B \\leftrightarrow Y \\\\]\n\nExample: If CAT is coded using the reverse alphabet:\n\n- C → X\n- A → Z\n- T → G\n\nAnswer: XZG\n\n**Type 4: Number coding**\n\nLetters are converted into their alphabet positions.\n\nExample:\n\nIf CAT = 3-1-20, find DOG.\n\n- D = 4\n- O = 15\n- G = 7\n\nAnswer: 4-15-7\n\n**Type 5: Increasing or decreasing shifts**\n\nSometimes each letter follows a different shift.\n\nExample:\n\nIf ABC is coded as BDF, how does the coding work?\n\n- A → B = +1\n- B → D = +2\n- C → F = +3\n\nThe shifts are +1, +2 and +3.\n\nNow code DOG using the same rule:\n\n- D + 1 = E\n- O + 2 = Q\n- G + 3 = J\n\nAnswer: EQJ\n\n### **Coding-decoding shortcuts**\n\n- First compare the original and coded letters.\n- Check whether letters move forward or backward.\n- Check whether the shift is the same for every letter.\n- Check for increasing shifts such as +1, +2, +3.\n- Check whether the word has been reversed.\n- Convert letters into numbers when the pattern is unclear.\n- Check whether odd and even positions follow different rules.\n\n### **1.2 Deductive Logic**\n\n**What is deductive reasoning?**\n\nDeductive reasoning means reaching a conclusion using information or rules that are already given.\n\nYou should not use your personal knowledge or assumptions. The conclusion must follow from the information in the question.\n\nExample:\n\n**Statement 1:** All doctors are educated.\n\n**Statement 2:** Ravi is a doctor.\n\n**Conclusion:** Ravi is educated.\n\nWhy?\n\n1. Every doctor belongs to the educated group.\n2. Ravi belongs to the doctor group.\n3. Therefore, Ravi must belong to the educated group.\n\nConclusion follows\n\n### **Important words in deductive reasoning**\n\n| Word         | Meaning                  |\n| ------------ | ------------------------ |\n| All          | Every member             |\n| Some         | At least one             |\n| No           | Not even one             |\n| Only         | Restricts membership     |\n| Some are not | At least one is excluded |\n| None         | Zero members             |\n\n### **Solved example: Syllogism**\n\n**Statements:**\n\n1. All cats are animals.\n2. All animals are living things.\n\n**Conclusions:**\n\nI. All cats are living things.\n\nII. All living things are cats.\n\n**Solution:**\n\n- Every cat is an animal.\n- Every animal is a living thing.\n- Therefore, every cat is a living thing.\n- But living things include many things other than cats.\n\nAnswer: Only conclusion I follows\n\n### **Deductive reasoning tricks**\n\n1. Draw circles or use simple groups to understand relationships.\n2. Treat the statements as absolutely true for that question.\n3. Do not assume that the reverse of a statement is also true.\n4. Remember that \"All A are B\" does not mean \"All B are A\".\n5. Remember that \"Some A are B\" does not mean \"All A are B\".\n\n**Important rule:**\n\n\\\\[ \\text{All A are B} \\not\\Rightarrow \\text{All B are A} \\\\]"
  },
  {
    "id": "directional-sense",
    "number": 2,
    "title": "2. Directional Sense",
    "shortTitle": "Directional Sense",
    "subtopics": [
      {
        "id": "2-1-understand-the-four-main-directions",
        "title": "2.1 Understand the four main directions"
      },
      {
        "id": "2-2-left-and-right-turns",
        "title": "2.2 Left and right turns"
      },
      {
        "id": "2-3-solved-example-find-the-final-direction",
        "title": "2.3 Solved example: Find the final direction"
      },
      {
        "id": "2-4-finding-shortest-distance",
        "title": "2.4 Finding shortest distance"
      },
      {
        "id": "directional-sense-shortcuts",
        "title": "Directional sense shortcuts"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **2. Directional Sense**\n\n**What is directional reasoning?**\n\nDirectional reasoning checks your ability to understand directions, turns, movement and distance.\n\nYou will usually be given a person’s starting position and a sequence of movements. You must find the final direction, final position or distance from the starting point.\n\n### **2.1 Understand the four main directions**\n\n## **Four main directions**\n\nRemember: North is up, South is down, East is right and West is left.\n\n### **2.2 Left and right turns**\n\nThe most important rule is that left and right depend on the direction the person is currently facing.\n\n| Facing direction | Turn left | Turn right |\n| ---------------- | --------- | ---------- |\n| North            | West      | East       |\n| East             | North     | South      |\n| South            | East      | West       |\n| West             | South     | North      |\n\n**Memory trick:**\n\nImagine yourself standing in the person's position. Do not decide left and right based on the page.\n\n### **2.3 Solved example: Find the final direction**\n\n**Question:**\n\nA person walks 5 metres north. Then he turns right and walks 3 metres. He turns right again and walks 5 metres. Finally, he turns left and walks 2 metres.\n\nWhich direction is he facing now, and how far is he from the starting point?\n\n**Step-by-step solution:**\n\n1. Walk 5 metres north.\n2. Turn right from north → east. Walk 3 metres.\n3. Turn right from east → south. Walk 5 metres.\n4. Turn left from south → east. Walk 2 metres.\n\nThe person has travelled:\n\n- 5 metres north.\n- 5 metres south.\n- 3 + 2 = 5 metres east.\n\nThe north and south movements cancel each other.\n\nFinal answer: 5 metres east of the starting point\n\n### **2.4 Finding shortest distance**\n\nWhen movement forms a right-angled triangle, use Pythagoras' theorem:\n\n\\\\[ d=\\sqrt{x^2+y^2} \\\\]\n\nWhere:\n\n- \\\\(x\\\\) = horizontal distance.\n- \\\\(y\\\\) = vertical distance.\n- \\\\(d\\\\) = shortest distance.\n\n**Example:**\n\nA person walks 6 metres east and then 8 metres north. Find the shortest distance from the starting point.\n\n\\\\[ d=\\sqrt{6^2+8^2} \\\\]\n\n\\\\[ d=\\sqrt{36+64} \\\\]\n\n\\\\[ d=\\sqrt{100}=10 \\\\]\n\nAnswer: 10 metres\n\n### **Directional sense shortcuts**\n\n- Write N, E, S and W before solving.\n- Draw a small arrow for every movement.\n- Cancel opposite movements: north and south, east and west.\n- To find the final direction, track the person's facing direction separately from their position.\n- Use Pythagoras only when the remaining horizontal and vertical movements are perpendicular.\n- Learn these useful triples: 3-4-5, 5-12-13 and 6-8-10.\n\n### **Common mistakes**\n\n- Assuming left always means west.\n- Forgetting to change the facing direction after a turn.\n- Adding the complete walking distance when the question asks for shortest distance.\n- Confusing the direction faced with the direction of the final position."
  },
  {
    "id": "blood-relations",
    "number": 3,
    "title": "3. Blood Relations",
    "shortTitle": "Blood Relations",
    "subtopics": [
      {
        "id": "3-1-basic-family-relationship-chart",
        "title": "3.1 Basic family relationship chart"
      },
      {
        "id": "3-2-understand-generations",
        "title": "3.2 Understand generations"
      },
      {
        "id": "3-3-solved-example",
        "title": "3.3 Solved example"
      },
      {
        "id": "3-4-another-example-identify-the-relationship",
        "title": "3.4 Another example: Identify the relationship"
      },
      {
        "id": "3-5-important-blood-relation-shortcuts",
        "title": "3.5 Important blood relation shortcuts"
      },
      {
        "id": "3-6-best-tricks-to-solve-blood-relation-problems",
        "title": "3.6 Best tricks to solve blood relation problems"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **3. Blood Relations**\n\n**What is blood relation reasoning?**\n\nBlood relation questions test your ability to identify family relationships from given statements.\n\nThe question may describe a family through several people, and you must determine how two people are related.\n\n### **3.1 Basic family relationship chart**\n\n| Relationship | Meaning                        |\n| ------------ | ------------------------------ |\n| Father       | Male parent                    |\n| Mother       | Female parent                  |\n| Son          | Male child                     |\n| Daughter     | Female child                   |\n| Brother      | Male sibling                   |\n| Sister       | Female sibling                 |\n| Grandfather  | Parent's father                |\n| Grandmother  | Parent's mother                |\n| Uncle        | Parent's brother               |\n| Aunt         | Parent's sister                |\n| Nephew       | Brother's or sister's son      |\n| Niece        | Brother's or sister's daughter |\n| Cousin       | Child of an aunt or uncle      |\n\n### **3.2 Understand generations**\n\nUse levels to avoid confusion.\n\n**Simple family tree**\n\n**Grandfather**\n\n**Grandmother**\n\n**Father**\n\n**Son**\n\n**Daughter**\n\nThis example shows three generations. Real questions may include multiple branches.\n\n### **3.3 Solved example**\n\n**Question:**\n\nA is the mother of B.\n\nB is the father of C.\n\nD is the sister of C.\n\nHow is A related to D?\n\n**Step 1:** A is B's mother.\n\n**Step 2:** B is C's father.\n\nTherefore, A is C's grandmother.\n\n**Step 3:** D is C's sister.\n\nD and C have the same parents in the question's family structure.\n\nTherefore, A is also D's grandmother.\n\nAnswer: Grandmother\n\n### **3.4 Another example: Identify the relationship**\n\n**Question:**\n\nPointing to a boy, Priya says, \"He is the son of my mother's only son.\"\n\nWho is the boy to Priya?\n\n**Solution:**\n\n1. Priya's mother's only son is Priya's brother (assuming Priya is not that son).\n2. The boy is the son of Priya's brother.\n3. A brother's son is a nephew.\n\nAnswer: Nephew\n\n### **3.5 Important blood relation shortcuts**\n\n| Phrase in question   | Meaning              |\n| -------------------- | -------------------- |\n| My father's father   | Paternal grandfather |\n| My mother's mother   | Maternal grandmother |\n| My father's sister   | Paternal aunt        |\n| My mother's brother  | Maternal uncle       |\n| My brother's son     | Nephew               |\n| My sister's daughter | Niece                |\n| My father's son      | Myself or brother    |\n| My mother's daughter | Myself or sister     |\n\n### **3.6 Best tricks to solve blood relation problems**\n\n**Trick 1: Start with yourself.**\n\nWhen the statement says \"my mother\", \"my father\" or \"my brother\", identify the person who is speaking first.\n\n**Trick 2: Draw a family tree.**\n\nDo not try to remember five or six relationships in your head.\n\n**Trick 3: Mark genders.**\n\nUse:\n\n- M = Male\n- F = Female\n- ? = Unknown\n\n**Trick 4: Move one relationship at a time.**\n\nFor example:\n\n\"My mother's brother's son\"\n\n- Mother's brother = Uncle.\n- Uncle's son = Cousin.\n\n**Trick 5: Be careful with gender assumptions.**\n\nA person's sibling is not necessarily a brother. A cousin is not necessarily male or female. Use only the information provided.\n\n### **Common mistakes**\n\n- Confusing maternal and paternal relationships.\n- Assuming a person is male or female without evidence.\n- Reading the relationship in the wrong direction.\n- Forgetting that \"A is the father of B\" describes B's relationship to A, not the reverse."
  },
  {
    "id": "objective-reasoning",
    "number": 4,
    "title": "4. Objective Reasoning",
    "shortTitle": "Objective Reasoning",
    "subtopics": [
      {
        "id": "4-1-statement-and-conclusion",
        "title": "4.1 Statement and Conclusion"
      },
      {
        "id": "4-2-statement-and-assumption",
        "title": "4.2 Statement and Assumption"
      },
      {
        "id": "4-3-strong-and-weak-arguments",
        "title": "4.3 Strong and Weak Arguments"
      },
      {
        "id": "4-4-cause-and-effect",
        "title": "4.4 Cause and Effect"
      },
      {
        "id": "4-5-course-of-action",
        "title": "4.5 Course of Action"
      },
      {
        "id": "objective-reasoning-shortcuts",
        "title": "Objective reasoning shortcuts"
      }
    ],
    "markdown": "## **4. Objective Reasoning**\n\n**What is objective reasoning?**\n\nObjective reasoning means examining the information in a question logically and choosing the answer that is supported by the facts.\n\nIn aptitude examinations, this often appears through statement-based questions, conclusions, assumptions, arguments, causes and effects, and suitable actions.\n\nThe most important rule is:\n\n**Answer using the information given in the question, not using personal beliefs or outside knowledge.**\n\n### **4.1 Statement and Conclusion**\n\nA statement gives some information. A conclusion is something that may or may not logically follow from it.\n\n**Example:**\n\nStatement:\n\nAll engineers are graduates.\n\nRavi is an engineer.\n\nConclusions:\n\nI. Ravi is a graduate.\n\nII. All graduates are engineers.\n\n**Solution:**\n\n- Ravi is an engineer.\n- All engineers are graduates.\n- Therefore, Ravi is a graduate.\n- But it does not mean that every graduate is an engineer.\n\nAnswer: Only conclusion I follows\n\n### **4.2 Statement and Assumption**\n\nAn assumption is an idea that must be accepted for a statement or action to make sense.\n\n**Example:**\n\nStatement:\n\n\"Students should wear helmets while riding two-wheelers to reduce head injuries.\"\n\nPossible assumptions:\n\nI. Wearing helmets can help reduce head injuries.\n\nII. All students own two-wheelers.\n\n**Solution:**\n\n- I is required for the recommendation to make sense.\n- II is not required. The statement does not say that all students own two-wheelers.\n\nAnswer: Only assumption I is implicit\n\n### **4.3 Strong and Weak Arguments**\n\nArguments are statements given in support of or against a particular idea.\n\nA strong argument is relevant, practical and logically connected to the question.\n\nA weak argument is irrelevant, emotional or unsupported.\n\n**Question:**\n\nShould schools teach basic computer skills to students?\n\nArgument I: Yes, computer skills are useful in education and many jobs.\n\nArgument II: Yes, because computers are expensive.\n\n**Solution:**\n\n- Argument I directly supports teaching computer skills.\n- Argument II is not logically connected to why students should learn computer skills.\n\nAnswer: Argument I is strong\n\n### **4.4 Cause and Effect**\n\nYou must identify whether one event causes another or whether they are simply related.\n\n**Example:**\n\nStatement I: Heavy rainfall occurred throughout the night.\n\nStatement II: Several roads were flooded in the morning.\n\n**Solution:**\n\nHeavy rainfall can cause water accumulation and flooding.\n\nPossible answer: Statement I is the cause; statement II is the effect\n\nHowever, remember that two events occurring together does not always prove that one caused the other.\n\n### **4.5 Course of Action**\n\nA course of action is a practical step proposed to solve a problem.\n\n**Example:**\n\nProblem:\n\nMany students are frequently absent from classes.\n\nPossible actions:\n\nI. The college should identify the reasons for absenteeism.\n\nII. The college should immediately remove all absent students.\n\n**Solution:**\n\n- Action I investigates the problem and can help solve it.\n- Action II is extreme and may not address the actual reasons.\n\nAnswer: Only action I is appropriate\n\n### **Objective reasoning shortcuts**\n\n- Identify exactly what the question asks: conclusion, assumption, argument or action.\n- Separate facts from opinions.\n- Do not use outside knowledge unless the question specifically asks for it.\n- Reject extreme conclusions containing words such as \"always\", \"never\" or \"only\" unless the statements support them.\n- For conclusions, ask: \"Must this be true based on the given information?\"\n- For assumptions, ask: \"Does the original statement depend on this idea?\"\n- For arguments, check whether the reason directly supports the question.\n- For actions, choose a practical solution that addresses the problem."
  },
  {
    "id": "selection-decision",
    "number": 5,
    "title": "5. Selection Decision Tables",
    "shortTitle": "Selection Decision Tables",
    "subtopics": [
      {
        "id": "5-1-understand-the-basic-process",
        "title": "5.1 Understand the basic process"
      },
      {
        "id": "5-2-solved-example",
        "title": "5.2 Solved example"
      },
      {
        "id": "5-3-how-to-solve-decision-table-questions-quickly",
        "title": "5.3 How to solve decision table questions quickly"
      },
      {
        "id": "5-4-common-condition-types",
        "title": "5.4 Common condition types"
      },
      {
        "id": "selection-decision-table-tricks",
        "title": "Selection decision table tricks"
      }
    ],
    "markdown": "## **5. Selection Decision Tables**\n\n**What are selection decision tables?**\n\nSelection decision tables are used when you must select people, students, employees or candidates according to a set of conditions.\n\nYou are given:\n\n- A group of candidates.\n- A set of eligibility conditions.\n- Additional rules or exceptions.\n\nYour job is to decide who is selected and who is rejected.\n\n### **5.1 Understand the basic process**\n\nImagine a company is hiring employees. The company has three requirements:\n\n1. Candidate must have a degree.\n2. Candidate must score at least 60 marks.\n3. Candidate must have at least two years of experience.\n\nThere is also a special rule:\n\nA candidate with one year of experience can be selected if the candidate scores at least 75 marks.\n\n### **5.2 Solved example**\n\n| Candidate | Degree | Marks | Experience |\n| --------- | ------ | ----- | ---------- |\n| A         | Yes    | 68    | 2 years    |\n| B         | Yes    | 80    | 1 year     |\n| C         | No     | 90    | 4 years    |\n| D         | Yes    | 55    | 3 years    |\n| E         | Yes    | 75    | 1 year     |\n\n**Question: Who will be selected?**\n\nLet's check each candidate.\n\n**Candidate A**\n\n- Degree: Yes.\n- Marks: 68, which is at least 60.\n- Experience: 2 years.\n\nSelected\n\n**Candidate B**\n\n- Degree: Yes.\n- Marks: 80, which is at least 75.\n- Experience: 1 year.\n- Qualifies under the special rule.\n\nSelected\n\n**Candidate C**\n\n- Marks and experience are sufficient.\n- But the candidate does not have a degree.\n\nRejected\n\n**Candidate D**\n\n- Degree: Yes.\n- Experience: 3 years.\n- But marks are only 55.\n\nRejected\n\n**Candidate E**\n\n- Degree: Yes.\n- Marks: 75.\n- Experience: 1 year.\n- Qualifies under the special rule.\n\nSelected\n\n**Final selection result**\n\nSelected: **A, B and E**\n\n3 candidates\n\nRejected: **C and D**\n\n2 candidates\n\n### **5.3 How to solve decision table questions quickly**\n\nCreate a checklist:\n\n| Condition     | Required          |\n| ------------- | ----------------- |\n| Degree        | Yes               |\n| Minimum marks | 60                |\n| Experience    | 2 years           |\n| Special rule  | 1 year + 75 marks |\n\nCheck every candidate against the conditions.\n\n### **5.4 Common condition types**\n\n- AND: Every listed condition must be satisfied.\n- OR: At least one listed condition must be satisfied.\n- Either-or: One of two conditions must be satisfied.\n- NOT: A specified condition must not be satisfied.\n- Exception: A special rule can allow a candidate who does not meet the normal requirement.\n- Minimum: The value must be equal to or greater than the stated amount.\n- Maximum: The value must be equal to or less than the stated amount.\n\n### **Selection decision table tricks**\n\n1. Read the main conditions before looking at candidates.\n2. Underline words such as \"must\", \"either\", \"both\", \"only if\" and \"unless\".\n3. Convert lengthy conditions into short checklists.\n4. Check mandatory requirements first. A candidate who fails one mandatory condition may be rejected immediately.\n5. Apply exceptions carefully. Do not let an exception override a condition it does not mention.\n6. Use a table instead of repeatedly reading the full question.\n7. Check borderline values: 60 satisfies \"at least 60\"; 59 does not."
  },
  {
    "id": "puzzles",
    "number": 6,
    "title": "6. Puzzles",
    "shortTitle": "Puzzles",
    "subtopics": [
      {
        "id": "6-1-main-types-of-puzzles",
        "title": "6.1 Main types of puzzles"
      },
      {
        "id": "6-2-linear-seating-arrangement",
        "title": "6.2 Linear seating arrangement"
      },
      {
        "id": "6-3-circular-seating-arrangement",
        "title": "6.3 Circular seating arrangement"
      },
      {
        "id": "6-4-floor-puzzles",
        "title": "6.4 Floor puzzles"
      },
      {
        "id": "6-5-a-systematic-method-for-solving-puzzles",
        "title": "6.5 A systematic method for solving puzzles"
      },
      {
        "id": "6-6-puzzle-solving-tricks",
        "title": "6.6 Puzzle-solving tricks"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **6. Puzzles**\n\n**What are reasoning puzzles?**\n\nPuzzles are questions in which you are given a collection of conditions or clues. You must arrange information correctly and find an answer that satisfies all the clues.\n\nUnlike simple mathematical questions, puzzles require you to organise information systematically.\n\n### **6.1 Main types of puzzles**\n\n| Puzzle type          | What you need to find                              |\n| -------------------- | -------------------------------------------------- |\n| Seating arrangement  | Who sits where?                                    |\n| Linear arrangement   | Order of people in a row                           |\n| Circular arrangement | Positions around a circle                          |\n| Floor puzzle         | Which person lives on which floor?                 |\n| Age puzzle           | Who is older or younger?                           |\n| Scheduling puzzle    | Which event happens on which day?                  |\n| Grouping puzzle      | Who belongs to which group?                        |\n| Matching puzzle      | Which person has which item, colour or profession? |\n\n### **6.2 Linear seating arrangement**\n\nIn linear seating arrangements, people sit in a straight row.\n\n**Question:**\n\nFive students A, B, C, D and E are sitting in a row facing north.\n\nThe following information is given:\n\n1. D sits at the extreme left.\n2. E sits at the extreme right.\n3. A sits immediately to the left of B.\n4. C sits immediately to the right of B.\n\nFind the seating arrangement.\n\n**Step 1: Draw five empty positions.**\n\n## **1**\n\n## **2**\n\n## **3**\n\n## **4**\n\n## **5**\n\nFive positions facing north.\n\n**Step 2: Place D and E.**\n\nD is at the extreme left and E is at the extreme right.\n\n**D**\n\n**?**\n\n**?**\n\n**?**\n\n**E**\n\n**Step 3: Place A, B and C.**\n\nA is immediately to the left of B, and C is immediately to the right of B.\n\nTherefore, their order must be:\n\nA → B → C\n\n**Final arrangement:**\n\n## **D**\n\n## **A**\n\n## **B**\n\n## **C**\n\n## **E**\n\nCorrect seating arrangement, facing north.\n\nAnswer: B sits in the middle\n\n### **6.3 Circular seating arrangement**\n\nIn circular arrangements, people sit around a table.\n\nThe important difference is that everyone may be facing either the centre or outside.\n\n**Important rules when everyone faces the centre:**\n\n| Person's movement | Direction     |\n| ----------------- | ------------- |\n| Left              | Clockwise     |\n| Right             | Anticlockwise |\n\n**When everyone faces outside:**\n\n| Person's movement | Direction     |\n| ----------------- | ------------- |\n| Left              | Anticlockwise |\n| Right             | Clockwise     |\n\nRemember: These rules describe the direction of movement around the circle, not the left and right sides of the page.\n\n### **6.4 Floor puzzles**\n\nIn floor puzzles, people live on different floors of a building.\n\nFor example:\n\nFive people A, B, C, D and E live on five different floors.\n\nClues:\n\n1. A lives on the top floor.\n2. B lives immediately below A.\n3. C lives on the bottom floor.\n4. D lives above E but below B.\n\nFind the arrangement.\n\n**Step 1:** Number the floors from bottom to top.\n\n**5**\n\nA\n\n**4**\n\nB\n\n**3**\n\nD or E\n\n**2**\n\nE or D\n\n**1**\n\nC\n\nTop floor is 5; bottom floor is 1.\n\n**Step 2:** Place A at floor 5, B at floor 4 and C at floor 1.\n\n**Step 3:** D and E must occupy floors 2 and 3. Since D is above E, D is on floor 3 and E is on floor 2.\n\nFinal order, bottom to top: C, E, D, B, A\n\n### **6.5 A systematic method for solving puzzles**\n\nFollow this order:\n\n1. Read all the clues once.\n2. Identify the type of puzzle.\n3. Draw a table, row, circle or floor diagram.\n4. Place fixed information first, such as \"A is at the extreme right\".\n5. Place immediate relationships next, such as \"B is immediately left of C\".\n6. Use negative clues, such as \"D is not at an end\".\n7. Create separate cases only when necessary.\n8. Eliminate arrangements that break even one condition.\n9. Check the final arrangement against every clue.\n\n### **6.6 Puzzle-solving tricks**\n\n**Trick 1: Find fixed positions first.**\n\nWords such as these are especially useful:\n\n- Extreme left.\n- Extreme right.\n- Top floor.\n- Bottom floor.\n- Exactly in the middle.\n\n**Trick 2: Look for immediate relationships.**\n\n\"Immediately before\" or \"immediately after\" means that there cannot be anyone between the two people.\n\n**Trick 3: Use symbols.**\n\nFor example:\n\n- A > B = A is older than B.\n- A – B = A sits immediately next to B.\n- A ≠ 1 = A is not in position 1.\n\n**Trick 4: Avoid guessing.**\n\nDo not fill every position based on your first impression. Start with confirmed clues.\n\n**Trick 5: Use elimination.**\n\nWhen you have two possible arrangements, test both against all clues. Remove the incorrect one.\n\n### **Common mistakes**\n\n- Confusing clockwise and anticlockwise.\n- Forgetting whether people face the centre or outside.\n- Treating \"left of\" as \"immediately left of\".\n- Mixing up top-to-bottom and bottom-to-top floor numbering.\n- Ignoring a negative condition."
  },
  {
    "id": "inductive-reasoning",
    "number": 7,
    "title": "7. Inductive Reasoning: Coding Pattern & Number Series",
    "shortTitle": "Inductive Reasoning: Coding Pattern & Number Series",
    "subtopics": [
      {
        "id": "7-1-number-series",
        "title": "7.1 Number series"
      },
      {
        "id": "type-1-addition-pattern",
        "title": "Type 1: Addition pattern"
      },
      {
        "id": "type-2-subtraction-pattern",
        "title": "Type 2: Subtraction pattern"
      },
      {
        "id": "type-3-multiplication-pattern",
        "title": "Type 3: Multiplication pattern"
      },
      {
        "id": "type-4-division-pattern",
        "title": "Type 4: Division pattern"
      },
      {
        "id": "type-5-square-number-pattern",
        "title": "Type 5: Square number pattern"
      },
      {
        "id": "type-6-cube-number-pattern",
        "title": "Type 6: Cube number pattern"
      },
      {
        "id": "type-7-difference-pattern",
        "title": "Type 7: Difference pattern"
      },
      {
        "id": "type-8-alternating-number-pattern",
        "title": "Type 8: Alternating number pattern"
      },
      {
        "id": "type-9-prime-number-pattern",
        "title": "Type 9: Prime number pattern"
      },
      {
        "id": "7-2-number-series-shortcuts",
        "title": "7.2 Number series shortcuts"
      },
      {
        "id": "7-3-coding-pattern-recognition",
        "title": "7.3 Coding pattern recognition"
      },
      {
        "id": "another-example-alternate-coding",
        "title": "Another example: Alternate coding"
      },
      {
        "id": "coding-pattern-recognition-tricks",
        "title": "Coding pattern recognition tricks"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **7. Inductive Reasoning: Coding Pattern and Number Series Pattern Recognition**\n\n**What is inductive reasoning?**\n\nInductive reasoning is the ability to identify a general pattern by observing examples.\n\nYou are given some information and must predict what comes next based on the pattern.\n\nFor example:\n\n2, 4, 6, 8, ?\n\nYou observe that each number increases by 2.\n\nTherefore, the next number is 10.\n\nUnlike deductive reasoning, inductive reasoning identifies patterns from examples. Its conclusions are based on the pattern observed.\n\n### **7.1 Number series**\n\nA number series is a sequence of numbers arranged according to a particular rule.\n\nYour task is to identify the rule and calculate the missing number.\n\n### **Type 1: Addition pattern**\n\nExample:\n\n5, 10, 15, 20, ?\n\n**Solution:**\n\n- 5 + 5 = 10\n- 10 + 5 = 15\n- 15 + 5 = 20\n- 20 + 5 = 25\n\nAnswer: 25\n\n### **Type 2: Subtraction pattern**\n\nExample:\n\n50, 45, 40, 35, ?\n\nThe numbers decrease by 5.\n\n\\\\[ 35-5=30 \\\\]\n\nAnswer: 30\n\n### **Type 3: Multiplication pattern**\n\nExample:\n\n2, 6, 18, 54, ?\n\nEach number is multiplied by 3.\n\n\\\\[ 54\\times3=162 \\\\]\n\nAnswer: 162\n\n### **Type 4: Division pattern**\n\nExample:\n\n160, 80, 40, 20, ?\n\nEach number is divided by 2.\n\n\\\\[ 20\\div2=10 \\\\]\n\nAnswer: 10\n\n### **Type 5: Square number pattern**\n\nExample:\n\n1, 4, 9, 16, 25, ?\n\nThese are square numbers:\n\n\\\\[ 1^2,\\ 2^2,\\ 3^2,\\ 4^2,\\ 5^2 \\\\]\n\nThe next number is:\n\n\\\\[ 6^2=36 \\\\]\n\nAnswer: 36\n\n### **Type 6: Cube number pattern**\n\nExample:\n\n1, 8, 27, 64, ?\n\nThese are cube numbers:\n\n\\\\[ 1^3,\\ 2^3,\\ 3^3,\\ 4^3 \\\\]\n\nNext:\n\n\\\\[ 5^3=125 \\\\]\n\nAnswer: 125\n\n### **Type 7: Difference pattern**\n\nSometimes the difference between the numbers changes.\n\nExample:\n\n3, 7, 13, 21, 31, ?\n\nFind the differences:\n\n| Numbers | Difference |\n| ------- | ---------- |\n| 3 → 7   | +4         |\n| 7 → 13  | +6         |\n| 13 → 21 | +8         |\n| 21 → 31 | +10        |\n\nThe differences are:\n\n4, 6, 8, 10.\n\nThe next difference should be 12.\n\n\\\\[ 31+12=43 \\\\]\n\nAnswer: 43\n\n### **Type 8: Alternating number pattern**\n\nSometimes odd and even positions follow different rules.\n\nExample:\n\n2, 10, 4, 20, 6, 30, ?\n\nSeparate the numbers into two groups.\n\n**Odd positions:**\n\n2, 4, 6, ?\n\nPattern: +2.\n\nNext number = 8.\n\n**Even positions:**\n\n10, 20, 30.\n\nPattern: +10.\n\nAnswer: 8\n\n### **Type 9: Prime number pattern**\n\nA prime number is a number greater than 1 that is divisible only by 1 and itself.\n\nThe first few prime numbers are:\n\n2, 3, 5, 7, 11, 13, 17, 19, 23, 29.\n\nExample:\n\n2, 3, 5, 7, 11, ?\n\nThe next prime number is 13.\n\nAnswer: 13\n\n### **7.2 Number series shortcuts**\n\nWhen you see a series, check for patterns in this order:\n\n| Order | What to check              |\n| ----- | -------------------------- |\n| 1     | Addition or subtraction    |\n| 2     | Multiplication or division |\n| 3     | Increasing differences     |\n| 4     | Squares or cubes           |\n| 5     | Prime numbers              |\n| 6     | Alternating patterns       |\n| 7     | Mixed operations           |\n\n**Important squares to remember:**\n\n| Number | Square |\n| ------ | ------ |\n| 1      | 1      |\n| 2      | 4      |\n| 3      | 9      |\n| 4      | 16     |\n| 5      | 25     |\n| 6      | 36     |\n| 7      | 49     |\n| 8      | 64     |\n| 9      | 81     |\n| 10     | 100    |\n| 11     | 121    |\n| 12     | 144    |\n| 13     | 169    |\n| 14     | 196    |\n| 15     | 225    |\n\n**Important cubes to remember:**\n\n| Number | Cube |\n| ------ | ---- |\n| 1      | 1    |\n| 2      | 8    |\n| 3      | 27   |\n| 4      | 64   |\n| 5      | 125  |\n| 6      | 216  |\n| 7      | 343  |\n| 8      | 512  |\n| 9      | 729  |\n| 10     | 1000 |\n\n### **7.3 Coding pattern recognition**\n\nCoding pattern recognition is also based on identifying a rule from given examples.\n\nExample:\n\nIf ABC = BCD, find XYZ.\n\nCompare the letters:\n\n- A → B = +1\n- B → C = +1\n- C → D = +1\n\nApply the same rule:\n\n- X → Y\n- Y → Z\n- Z → A\n\nAnswer: YZA\n\n### **Another example: Alternate coding**\n\nSuppose the rule is:\n\n- Odd-position letters: +1.\n- Even-position letters: +2.\n\nCode the word GAME.\n\n| Letter | Position | Rule | Coded letter |\n| ------ | -------- | ---- | ------------ |\n| G      | 1        | +1   | H            |\n| A      | 2        | +2   | C            |\n| M      | 3        | +1   | N            |\n| E      | 4        | +2   | G            |\n\nAnswer: HCNG\n\n### **Coding pattern recognition tricks**\n\n- Compare each position separately.\n- Convert letters to numerical positions.\n- Check for forward and backward shifts.\n- Check odd and even letter positions separately.\n- Check whether the letters are being reversed.\n- Check whether the shift increases gradually.\n- When the word is long, avoid trying to identify the rule from only its first letter.\n\n### **Common mistakes**\n\n- Assuming every number series uses addition.\n- Ignoring the difference between consecutive numbers.\n- Forgetting to check odd and even positions separately.\n- Choosing a pattern that fits only the first two numbers but not the entire series."
  },
  {
    "id": "analogy-classification",
    "number": 8,
    "title": "8. Analogy and Classification",
    "shortTitle": "Analogy and Classification",
    "subtopics": [
      {
        "id": "8-1-analogy",
        "title": "8.1 Analogy"
      },
      {
        "id": "common-types-of-analogy",
        "title": "Common types of analogy"
      },
      {
        "id": "8-2-classification",
        "title": "8.2 Classification"
      },
      {
        "id": "more-classification-examples",
        "title": "More classification examples"
      },
      {
        "id": "analogy-and-classification-shortcuts",
        "title": "Analogy and classification shortcuts"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **8. Analogy and Classification Pattern Recognition**\n\nThese topics test whether you can identify relationships between objects, words, numbers or letters.\n\n### **8.1 Analogy**\n\n**What is analogy?**\n\nAn analogy is a relationship between two things.\n\nYou will be given one pair of related words and asked to identify another pair with the same relationship.\n\nThe basic format is:\n\n\\\\[ A:B::C:? \\\\]\n\nRead this as:\n\n\"A is related to B in the same way that C is related to what?\"\n\n### **Common types of analogy**\n\n**Type 1: Object and its function**\n\nExample:\n\nPen : Writing :: Knife : ?\n\nA pen is used for writing.\n\nA knife is used for cutting.\n\nAnswer: Cutting\n\n**Type 2: Worker and workplace**\n\nExample:\n\nDoctor : Hospital :: Teacher : ?\n\n- A doctor works in a hospital.\n- A teacher works in a school.\n\nAnswer: School\n\n**Type 3: Animal and its home**\n\nExample:\n\nBird : Nest :: Bee : ?\n\n- Birds live in nests.\n- Bees live in hives.\n\nAnswer: Hive\n\n**Type 4: Synonyms**\n\nSynonyms are words with similar meanings.\n\nExample:\n\nHappy : Joyful :: Angry : ?\n\nHappy and joyful have similar meanings.\n\nAngry and furious have similar meanings.\n\nAnswer: Furious\n\n**Type 5: Antonyms**\n\nAntonyms are words with opposite meanings.\n\nExample:\n\nHot : Cold :: Day : ?\n\nHot is the opposite of cold.\n\nDay is the opposite of night.\n\nAnswer: Night\n\n**Type 6: Part and whole**\n\nExample:\n\nWheel : Car :: Page : ?\n\nA wheel is part of a car.\n\nA page is part of a book.\n\nAnswer: Book\n\n**Type 7: Number analogy**\n\nExample:\n\n4 : 16 :: 6 : ?\n\nHere:\n\n\\\\[ 4^2=16 \\\\]\n\nTherefore:\n\n\\\\[ 6^2=36 \\\\]\n\nAnswer: 36\n\n**Type 8: Alphabet analogy**\n\nExample:\n\nA : C :: D : ?\n\nA moves forward by two positions to C.\n\nD also moves forward by two positions.\n\nD → E → F.\n\nAnswer: F\n\n### **8.2 Classification**\n\n**What is classification?**\n\nClassification means identifying the item that does not belong to a group.\n\nIt is also called the \"odd one out\" type of question.\n\nExample:\n\nApple, Mango, Banana, Carrot.\n\n**Solution:**\n\n- Apple is a fruit.\n- Mango is a fruit.\n- Banana is a fruit.\n- Carrot is generally classified as a vegetable.\n\nAnswer: Carrot\n\n### **More classification examples**\n\n**Example 2:**\n\nSquare, Rectangle, Triangle, Cube.\n\n- Square = 2D shape.\n- Rectangle = 2D shape.\n- Triangle = 2D shape.\n- Cube = 3D shape.\n\nAnswer: Cube\n\n**Example 3:**\n\n2, 4, 6, 9, 10.\n\n- 2 is even.\n- 4 is even.\n- 6 is even.\n- 9 is odd.\n- 10 is even.\n\nAnswer: 9\n\n**Example 4:**\n\nJanuary, March, May, Sunday.\n\nJanuary, March and May are months.\n\nSunday is a day of the week.\n\nAnswer: Sunday\n\n### **Analogy and classification shortcuts**\n\n**For analogy questions:**\n\n1. Read the first pair carefully.\n2. Identify the exact relationship.\n3. Express it as a short sentence.\n4. Apply the same sentence to the second pair.\n5. Choose the option that maintains the relationship.\n\nFor example:\n\nDoctor : Hospital.\n\nSentence: \"A doctor works in a hospital.\"\n\nNow use the same sentence with the other options.\n\n**For classification questions:**\n\n1. Look for common properties.\n2. Check the category of each item.\n3. Check spelling, meaning, number or shape.\n4. Try different logical patterns if the first one does not work.\n5. Find the one item that does not fit the same rule.\n\n### **Common mistakes**\n\n- Selecting a word that is merely different in meaning without identifying the intended category.\n- Confusing part-whole relationships with object-function relationships.\n- Applying a different relationship to the second pair in an analogy.\n- Ignoring numerical or alphabet patterns in classification questions."
  },
  {
    "id": "abductive-reasoning",
    "number": 9,
    "title": "9. Abductive Reasoning: Logical Word Sequence",
    "shortTitle": "Abductive Reasoning: Logical Word Sequence",
    "subtopics": [
      {
        "id": "9-1-logical-word-sequence",
        "title": "9.1 Logical word sequence"
      },
      {
        "id": "type-1-age-sequence",
        "title": "Type 1: Age sequence"
      },
      {
        "id": "type-2-plant-growth-sequence",
        "title": "Type 2: Plant growth sequence"
      },
      {
        "id": "type-3-education-sequence",
        "title": "Type 3: Education sequence"
      },
      {
        "id": "type-4-process-sequence",
        "title": "Type 4: Process sequence"
      },
      {
        "id": "type-5-logical-order-based-on-size",
        "title": "Type 5: Logical order based on size"
      },
      {
        "id": "9-2-how-to-identify-the-correct-word-sequence",
        "title": "9.2 How to identify the correct word sequence"
      },
      {
        "id": "9-3-abductive-reasoning-shortcuts",
        "title": "9.3 Abductive reasoning shortcuts"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **9. Abductive Reasoning: Logical Word Sequence**\n\n**What is abductive reasoning?**\n\nAbductive reasoning means finding the most reasonable explanation or arrangement based on the available clues.\n\nYou observe information and try to identify the best possible explanation.\n\nFor example:\n\n- The ground is wet.\n- The sky is cloudy.\n- There is water on the roads.\n\nA reasonable explanation is that it may have rained.\n\nHowever, the ground could also have become wet because of a water leak or cleaning. So the explanation is reasonable, but not guaranteed.\n\n**Important difference:**\n\n| Reasoning type | How it works                                    |\n| -------------- | ----------------------------------------------- |\n| Deductive      | Rules or facts → logically necessary conclusion |\n| Inductive      | Examples → general pattern                      |\n| Abductive      | Observation → best possible explanation         |\n\n### **9.1 Logical word sequence**\n\nIn logical word sequence questions, words are arranged in a meaningful order.\n\nYou may need to arrange words according to:\n\n- Time or chronological order.\n- Growth or development.\n- Manufacturing process.\n- Size or quantity.\n- Educational stages.\n- Natural life cycles.\n- A sequence of events.\n\n### **Type 1: Age sequence**\n\n**Question:**\n\nArrange these words in the correct order:\n\n1. Adult\n2. Infant\n3. Teenager\n4. Child\n\n**Solution:**\n\nThink about human development.\n\n1. Infant.\n2. Child.\n3. Teenager.\n4. Adult.\n\nAnswer: 2 → 4 → 3 → 1\n\n### **Type 2: Plant growth sequence**\n\n**Question:**\n\nArrange the following:\n\n- Flower\n- Seed\n- Plant\n- Fruit\n- Seedling\n\n**Solution:**\n\nA plant's development generally follows this simplified sequence:\n\n1. Seed.\n2. Seedling.\n3. Plant.\n4. Flower.\n5. Fruit.\n\nAnswer: Seed → Seedling → Plant → Flower → Fruit\n\n### **Type 3: Education sequence**\n\n**Question:**\n\nArrange these stages:\n\n- College\n- Primary school\n- University\n- Secondary school\n\n**Solution:**\n\nA simplified educational progression is:\n\n1. Primary school.\n2. Secondary school.\n3. College.\n4. University.\n\nAnswer: Primary → Secondary → College → University\n\n### **Type 4: Process sequence**\n\n**Question:**\n\nArrange these stages of recruitment:\n\n- Interview.\n- Job advertisement.\n- Appointment.\n- Application.\n- Joining.\n\n**Solution:**\n\nA typical process is:\n\n1. Job advertisement.\n2. Application.\n3. Interview.\n4. Appointment.\n5. Joining.\n\nAnswer: Advertisement → Application → Interview → Appointment → Joining\n\n### **Type 5: Logical order based on size**\n\n**Question:**\n\nArrange from smallest to largest:\n\n- City.\n- House.\n- Country.\n- Room.\n\n**Solution:**\n\n1. Room.\n2. House.\n3. City.\n4. Country.\n\nAnswer: Room → House → City → Country\n\n### **9.2 How to identify the correct word sequence**\n\nAsk yourself these questions:\n\n- Does the sequence represent time?\n- Does it represent a person's age or development?\n- Does it show a process from beginning to end?\n- Does it show a change from smaller to larger?\n- Is one item required before another can happen?\n- Does one stage produce the next stage?\n\n### **9.3 Abductive reasoning shortcuts**\n\n- Identify the relationship among the words before arranging them.\n- Look for natural starting and ending points.\n- Use real-world processes when appropriate.\n- Check whether one step logically depends on another.\n- Eliminate sequences that reverse an obvious process.\n- Do not assume there is only one possible order unless the question provides enough information.\n\n**Important:** Logical word sequence and abductive reasoning are related in some aptitude question formats, but they are not exactly the same thing. A logical sequence tests meaningful ordering; abductive reasoning more broadly tests your ability to select the best explanation from incomplete evidence.\n\n### **Common mistakes**\n\n- Arranging words alphabetically when the question asks for logical order.\n- Ignoring the real-life relationship between words.\n- Placing an outcome before its necessary starting stage.\n- Assuming a logical order is always chronological."
  },
  {
    "id": "data-sufficiency",
    "number": 10,
    "title": "10. Data Sufficiency",
    "shortTitle": "Data Sufficiency",
    "subtopics": [
      {
        "id": "10-1-basic-structure",
        "title": "10.1 Basic structure"
      },
      {
        "id": "10-2-standard-answer-options",
        "title": "10.2 Standard answer options"
      },
      {
        "id": "10-3-solved-example-1-find-the-value",
        "title": "10.3 Solved example 1: Find the value"
      },
      {
        "id": "10-4-solved-example-2-compare-heights",
        "title": "10.4 Solved example 2: Compare heights"
      },
      {
        "id": "10-5-solved-example-3-find-the-direction",
        "title": "10.5 Solved example 3: Find the direction"
      },
      {
        "id": "10-6-important-data-sufficiency-tricks",
        "title": "10.6 Important data sufficiency tricks"
      },
      {
        "id": "common-mistakes",
        "title": "Common mistakes"
      }
    ],
    "markdown": "## **10. Data Sufficiency**\n\n**What is data sufficiency?**\n\nData sufficiency is a reasoning topic in which you are given a question and two statements.\n\nYour job is to determine whether the information in the statements is enough to answer the question.\n\n**Important:** You do not always need to calculate the final answer. You only need to determine whether the given information is sufficient.\n\n### **10.1 Basic structure**\n\nA typical question looks like this:\n\n**Question:** What is the value of X?\n\n**Statement I:** X + 3 = 8.\n\n**Statement II:** X is an odd number.\n\nYou must check:\n\n- Is statement I alone sufficient?\n- Is statement II alone sufficient?\n- Are both statements required?\n- Are even both statements insufficient?\n\n### **10.2 Standard answer options**\n\nThe following is a commonly used answer format. Always follow the particular instructions given in your examination.\n\n| Option | Meaning                                                                  |\n| ------ | ------------------------------------------------------------------------ |\n| A      | Statement I alone is sufficient                                          |\n| B      | Statement II alone is sufficient                                         |\n| C      | Both statements together are sufficient, but neither alone is sufficient |\n| D      | Either statement alone is sufficient                                     |\n| E      | Both statements together are insufficient                                |\n\n### **10.3 Solved example 1: Find the value**\n\n**Question:** What is the value of X?\n\n**Statement I:** X + 3 = 8.\n\n**Statement II:** X is an odd number.\n\n**Step 1: Check statement I.**\n\n\\\\[ X+3=8 \\\\]\n\n\\\\[ X=8-3=5 \\\\]\n\nWe can find the exact value of X.\n\nTherefore, statement I alone is sufficient.\n\n**Step 2: Check statement II.**\n\nX is an odd number.\n\nPossible values include:\n\n1, 3, 5, 7, 9, 11, etc.\n\nWe cannot identify the exact value.\n\nTherefore, statement II alone is insufficient.\n\nAnswer: A — Statement I alone is sufficient\n\n### **10.4 Solved example 2: Compare heights**\n\n**Question:** Is P taller than Q?\n\n**Statement I:** P is taller than R.\n\n**Statement II:** R is taller than Q.\n\n**Step 1: Check statement I alone.**\n\nP is taller than R.\n\nBut we do not know the height of Q.\n\nTherefore, statement I alone is insufficient.\n\n**Step 2: Check statement II alone.**\n\nR is taller than Q.\n\nBut we do not know the height of P.\n\nTherefore, statement II alone is insufficient.\n\n**Step 3: Combine both statements.**\n\nP is taller than R.\n\nR is taller than Q.\n\nTherefore:\n\n\\\\[ P>R>Q \\\\]\n\nWe can confirm that P is taller than Q.\n\nAnswer: C — Both statements together are sufficient\n\n### **10.5 Solved example 3: Find the direction**\n\n**Question:** In which direction is A from B?\n\n**Statement I:** A is north of C.\n\n**Statement II:** B is south of C.\n\n**Solution:**\n\nStatement I alone tells us A's position relative to C, but not B's.\n\nStatement II alone tells us B's position relative to C, but not A's.\n\nCombining them:\n\n- A is north of C.\n- B is south of C.\n\nTherefore, A is north of B.\n\nAnswer: C — Both statements together are sufficient\n\n### **10.6 Important data sufficiency tricks**\n\n**Trick 1: Check each statement separately.**\n\nNever combine both statements immediately.\n\n**Trick 2: Do not assume missing information.**\n\nFor example, if a question says a person is 20 years old, do not assume the person is male or female.\n\n**Trick 3: Check all possibilities.**\n\nIf statement I says X is positive, X could be 1, 2, 3, 4, etc. That may not be enough to answer a question asking for its exact value.\n\n**Trick 4: Pay attention to yes/no questions.**\n\nFor yes/no questions, information is sufficient when it produces a definite answer every time, whether that answer is YES or NO.\n\n**Trick 5: Combine statements only at the end.**\n\nThe correct order is:\n\n1. Test statement I alone.\n2. Test statement II alone.\n3. Combine them.\n4. Select the correct option.\n\n### **Common mistakes**\n\n- Calculating the answer instead of checking sufficiency.\n- Combining both statements before testing them individually.\n- Assuming numbers are positive, whole or integers without being told.\n- Selecting an answer because one example works, without checking other possibilities."
  }
];

export const QUICK_REVISION_ROWS: RevisionRow[] = [
  {
    "no": 1,
    "topic": "Coding and deductive logic",
    "mainSkill": "Decode patterns and draw valid conclusions",
    "trick": "Alphabet positions and logical grouping"
  },
  {
    "no": 2,
    "topic": "Directional sense",
    "mainSkill": "Track movement and directions",
    "trick": "Draw arrows and cancel opposite movements"
  },
  {
    "no": 3,
    "topic": "Blood relations",
    "mainSkill": "Identify family relationships",
    "trick": "Draw a family tree"
  },
  {
    "no": 4,
    "topic": "Objective reasoning",
    "mainSkill": "Evaluate statements, conclusions and arguments",
    "trick": "Use only the information given"
  },
  {
    "no": 5,
    "topic": "Selection decision tables",
    "mainSkill": "Check eligibility against conditions",
    "trick": "Convert rules into a checklist"
  },
  {
    "no": 6,
    "topic": "Puzzles",
    "mainSkill": "Arrange people and information",
    "trick": "Draw tables and place fixed clues first"
  },
  {
    "no": 7,
    "topic": "Inductive reasoning",
    "mainSkill": "Recognise number and coding patterns",
    "trick": "Check differences and alternating patterns"
  },
  {
    "no": 8,
    "topic": "Analogy and classification",
    "mainSkill": "Identify relationships and odd items",
    "trick": "Find the common relationship"
  },
  {
    "no": 9,
    "topic": "Abductive reasoning",
    "mainSkill": "Find the best explanation and meaningful word order",
    "trick": "Identify the underlying process"
  },
  {
    "no": 10,
    "topic": "Data sufficiency",
    "mainSkill": "Decide whether information is enough",
    "trick": "Test I, then II, then both"
  }
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    "id": 1,
    "topicTag": "Coding-Decoding",
    "question": "If CAT is coded as DBU, how is DOG coded?",
    "options": [
      "EPH",
      "FQI",
      "EOG",
      "DPE"
    ],
    "correctAnswer": 0,
    "explanation": "Forward letter shift (+1): C+1=D, A+1=B, T+1=U. Applying same rule to DOG gives D+1=E, O+1=P, G+1=H -> EPH."
  },
  {
    "id": 2,
    "topicTag": "Directional Sense",
    "question": "A person walks 3 km east and then 4 km north. What is the shortest distance from the starting point?",
    "options": [
      "5 km",
      "7 km",
      "6 km",
      "4 km"
    ],
    "correctAnswer": 0,
    "explanation": "Use Pythagoras theorem: d = √(3² + 4²) = √(9 + 16) = √25 = 5 km."
  },
  {
    "id": 3,
    "topicTag": "Blood Relations",
    "question": "A is the sister of B. B is the father of C. How is A related to C?",
    "options": [
      "Mother",
      "Paternal aunt",
      "Sister",
      "Grandmother"
    ],
    "correctAnswer": 1,
    "explanation": "B is C's father. A is B's sister. Therefore, A is C's father's sister, which is Paternal aunt."
  },
  {
    "id": 4,
    "topicTag": "Objective Reasoning",
    "question": "Statements: All roses are flowers. Which conclusion definitely follows?",
    "options": [
      "All flowers are roses",
      "All roses are flowers",
      "All flowers are red",
      "No roses are flowers"
    ],
    "correctAnswer": 1,
    "explanation": "The conclusion \"All roses are flowers\" directly restates and follows from the given premise. The reverse statement \"All flowers are roses\" does not follow."
  },
  {
    "id": 5,
    "topicTag": "Selection Decision Tables",
    "question": "Selection requires a degree and at least 60 marks. Candidate X has a degree and 65 marks. Is X eligible?",
    "options": [
      "Yes",
      "No",
      "Cannot determine",
      "Only with experience"
    ],
    "correctAnswer": 0,
    "explanation": "Candidate X meets both required criteria: possesses a degree (Yes) and scored 65 marks, which is >= 60 marks."
  },
  {
    "id": 6,
    "topicTag": "Puzzles",
    "question": "A sits immediately before B. B sits immediately before C. What is the order?",
    "options": [
      "C-B-A",
      "A-B-C",
      "B-A-C",
      "A-C-B"
    ],
    "correctAnswer": 1,
    "explanation": "A is immediately before B gives (A-B). B is immediately before C gives (B-C). Combining both gives the order A-B-C."
  },
  {
    "id": 7,
    "topicTag": "Inductive Reasoning",
    "question": "Find the next number: 4, 8, 12, 16, ?",
    "options": [
      "18",
      "20",
      "22",
      "24"
    ],
    "correctAnswer": 1,
    "explanation": "The series increases by adding 4 each step (arithmetic progression): 4, 8, 12, 16, +4 = 20."
  },
  {
    "id": 8,
    "topicTag": "Analogy and Classification",
    "question": "Bird : Nest :: Bee : ?",
    "options": [
      "Cave",
      "Hive",
      "Forest",
      "Web"
    ],
    "correctAnswer": 1,
    "explanation": "Animal and home relationship: A bird lives in a nest; a bee lives in a hive."
  },
  {
    "id": 9,
    "topicTag": "Logical Word Sequence",
    "question": "Choose the correct order: Adult, Infant, Child, Teenager.",
    "options": [
      "Adult, Child, Infant, Teenager",
      "Infant, Child, Teenager, Adult",
      "Child, Infant, Adult, Teenager",
      "Teenager, Adult, Infant, Child"
    ],
    "correctAnswer": 1,
    "explanation": "Natural chronological age sequence: Infant (birth-1 yr) -> Child (2-12 yrs) -> Teenager (13-19 yrs) -> Adult (20+ yrs)."
  },
  {
    "id": 10,
    "topicTag": "Data Sufficiency",
    "question": "Question: What is X? Statement I: X + 2 = 7. Statement II: X is odd. Which is correct?",
    "options": [
      "I alone is sufficient",
      "II alone is sufficient",
      "Both together are needed",
      "Both are insufficient"
    ],
    "correctAnswer": 0,
    "explanation": "Statement I gives X + 2 = 7 => X = 5 (unique answer, sufficient). Statement II states X is odd (infinite possibilities: 1, 3, 5, 7..., not sufficient). Thus, Statement I alone is sufficient."
  }
];

export const STUDY_SCHEDULE: StudyDay[] = [
  {
    "day": 1,
    "topic": "Alphabet positions and coding-decoding"
  },
  {
    "day": 2,
    "topic": "Deductive logic and syllogisms"
  },
  {
    "day": 3,
    "topic": "Directional sense"
  },
  {
    "day": 4,
    "topic": "Blood relations"
  },
  {
    "day": 5,
    "topic": "Objective reasoning"
  },
  {
    "day": 6,
    "topic": "Selection decision tables"
  },
  {
    "day": 7,
    "topic": "Linear seating and arrangement puzzles"
  },
  {
    "day": 8,
    "topic": "Circular seating and floor puzzles"
  },
  {
    "day": 9,
    "topic": "Number series"
  },
  {
    "day": 10,
    "topic": "Coding pattern recognition"
  },
  {
    "day": 11,
    "topic": "Analogy and classification"
  },
  {
    "day": 12,
    "topic": "Abductive reasoning and word sequences"
  },
  {
    "day": 13,
    "topic": "Data sufficiency"
  },
  {
    "day": 14,
    "topic": "Full revision and mock test"
  }
];
