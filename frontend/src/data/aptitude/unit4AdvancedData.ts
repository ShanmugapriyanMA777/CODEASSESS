import {
  MasteryPracticeQuestion,
  MasteryTopic,
  makeSubTopic,
} from './masteryGuideTypes';

export const UNIT4_ADVANCED_TOPICS: MasteryTopic[] = [
  {
    id: 'problems-on-ages',
    unitId: 'unit-4',
    partLabel: 'Unit 4 · Quantitative Aptitude, Advanced Problems I',
    number: 1,
    title: '1. Problems on Ages',
    shortTitle: 'Problems on Ages',
    difficulty: 'Placement Core',
    subtopics: [
      makeSubTopic('1.1 Introduction to Problems on Ages'),
      makeSubTopic('1.2 Basic Concept of Age'),
      makeSubTopic('1.3 Present Age'),
      makeSubTopic('1.4 Past Age'),
      makeSubTopic('1.5 Future Age'),
      makeSubTopic('1.6 Difference Between Ages'),
      makeSubTopic('1.7 Sum of Ages'),
      makeSubTopic('1.8 Ratio of Ages'),
      makeSubTopic('1.9 Age-Based Algebraic Equations'),
      makeSubTopic('1.10 Problems Involving Multiple Individuals'),
      makeSubTopic('1.11 Problems on Parent and Child Ages'),
      makeSubTopic('1.12 Problems Involving Average Age'),
      makeSubTopic('1.13 Age Problems Involving Replacement'),
      makeSubTopic('1.14 Important Principles of Problems on Ages'),
      makeSubTopic('1.15 Important Formulas & Golden Rule'),
      makeSubTopic('1.16 Shortcut Techniques and Tricks'),
      makeSubTopic('1.17 Seven Solved Scenario-Based Examples'),
      makeSubTopic('1.18 Common Mistakes and Tips'),
      makeSubTopic('1.19 Advanced Placement Practice Questions'),
      makeSubTopic('1.20 Practice Exercises with Answers'),
    ],
    markdown: `## **1. Problems on Ages**

Unit 4 brings together **Quantitative Aptitude – Advanced Problems I**, starting with **Problems on Ages**—where constant age differences, shifting ratios over time, group totals, and replacement averages form the backbone of placement aptitude questions.

### **1.1 Introduction to Problems on Ages**

Problems on Ages are an important topic in Quantitative Aptitude that deals with determining the present, past, or future ages of individuals based on mathematical relationships and given conditions.

These problems involve the application of basic arithmetic, algebra, equations, ratios, and mathematical reasoning to calculate unknown ages.

Age-related problems generally focus on the relationship between the ages of two or more individuals at different points in time. The relationship may involve differences in age, sums of ages, ratios, multiples, or changes in age over a specified period.

The fundamental principle of age problems is that the difference between the ages of two individuals remains constant throughout their lifetime, provided both individuals are considered over the same period.

However, the ratio between their ages generally changes as time passes because the same number of years is added to both individuals, shifting their relative proportions. Problems on Ages are frequently used in competitive examinations, placement aptitude tests, banking examinations, and other mathematical reasoning assessments.

### **1.2 Basic Concept of Age**

Age refers to the length of time a person has lived, generally measured in years. In mathematical problems, age is treated as a numerical quantity that changes continuously with time: a person's age increases by one year for every year that passes.

Age problems generally consider three important time references:

- **Present Age:** The current age of an individual.
- **Past Age:** The age of an individual at an earlier point in time.
- **Future Age:** The age of an individual at a later point in time.

These three time references form the foundation of almost every age-related mathematical problem.

### **1.3 Present Age**

Present Age refers to the current age of a person at the time considered in a mathematical problem.

It is generally represented using a variable such as \\(x\\), \\(y\\), or \\(z\\) (or ratio units such as \\(ak\\) and \\(bk\\)). When the present age is unknown, an algebraic variable is assigned to represent it.

The present age acts as the reference point for calculating the corresponding past and future ages. All age-related relationships should be expressed consistently using the same present-time reference.

### **1.4 Past Age**

Past Age refers to the age of an individual at a particular time before the present.

When a person is considered a certain number of years younger than their current age, that number of years is subtracted from their present age:

\\[ \\text{Past Age} = \\text{Present Age} - \\text{Number of Years Passed} \\]

If the present age is represented by \\(x\\) and the number of years in the past is \\(n\\):

\\[ \\text{Past Age} = x - n \\]

The same number of years must be subtracted from the present ages of all individuals when considering the same past period.

### **1.5 Future Age**

Future Age refers to the age of an individual at a particular time after the present.

When a person is considered a certain number of years older than their current age, that number of years is added to their present age:

\\[ \\text{Future Age} = \\text{Present Age} + \\text{Number of Future Years} \\]

If the present age is represented by \\(x\\) and the number of future years is \\(n\\):

\\[ \\text{Future Age} = x + n \\]

The same number of years must be added to the present ages of all individuals when considering the same future period.

### **1.6 Difference Between Ages**

The difference between the ages of two individuals is the numerical difference between their respective ages.

An important property of age-related problems is that the **age difference between two people remains constant throughout time**, because both individuals grow older at the same rate. If two individuals have a particular age difference in the present, the same difference will exist in the past and future:

\\[ \\text{Age Difference} = \\text{Older Person's Age} - \\text{Younger Person's Age} \\]

The age difference does not depend on the number of years passed. This principle is particularly useful in problems involving parents and children, siblings, relatives, and individuals belonging to different age groups.

### **1.7 Sum of Ages**

The Sum of Ages refers to the total of the ages of two or more individuals. When the ages of individuals are considered together, their combined age changes according to the number of people involved and the time elapsed.

If there are \\(n\\) individuals, the total of their ages increases by \\(n\\) years for every year that passes:

\\[ \\text{Total Present Age} = \\text{Sum of Individual Present Ages} \\]

\\[ \\text{Total Future Age} = \\text{Present Total Age} + (\\text{Number of Individuals} \\times \\text{Number of Future Years}) \\]

\\[ \\text{Total Past Age} = \\text{Present Total Age} - (\\text{Number of Individuals} \\times \\text{Number of Past Years}) \\]

This relationship is important in problems involving families, groups, and collections of individuals (especially when checking whether a child was already born in a past scenario).

### **1.8 Ratio of Ages**

A Ratio of Ages represents the relative relationship between the ages of two or more individuals and indicates how many times one person's age compares with another's, expressed in simplest form.

Unlike the difference between ages, the **ratio of ages changes over time** because the same number of years is added to or subtracted from both individuals. When solving age problems involving ratios, always identify the exact time at which the ratio applies—a ratio given for the present cannot automatically be applied to the past or future:

\\[ \\text{Ratio of Ages} = \\text{First Person's Age} : \\text{Second Person's Age} \\]

### **1.9 Age-Based Algebraic Equations**

Many age problems can be converted into algebraic equations by representing unknown ages using variables (or ratio multiples), translating relationships into expressions, and constructing equations by shifting the time reference accurately.

These equations commonly involve:

- Linear relationships between ages.
- Sums and differences of ages.
- Ratios of present ages.
- Ratios of past and future ages.
- Multiples of one person's age compared with another.
- Combined ages of multiple individuals.

Solving these equations determines the unknown ages; always verify the solution against every stated condition.

### **1.10 Problems Involving Multiple Individuals**

Certain age problems involve three or more individuals, such as parents, children, siblings, grandparents, or groups of relatives.

Each individual's age must be represented separately unless a relationship between their ages is explicitly provided, and the same time adjustment must be applied to every individual when calculating past or future ages. With multiple individuals, total age changes by the group size multiplied by the years elapsed, often combining age differences, ratios, and combined totals.

### **1.11 Problems on Parent and Child Ages**

Parent and child age problems involve mathematical relationships between individuals belonging to different generations.

While the age difference between parent and child remains constant throughout their lives (and equals the parent's age when the child was born), the ratio between their ages decreases over time toward 1. Problems frequently connect present ages, past multiples, future ratios, and the parent's age at the child's birth, making chronological accuracy essential.

### **1.12 Problems Involving Average Age**

Average Age refers to the arithmetic mean of the ages of a group of individuals, calculated by dividing total age by group size:

\\[ \\text{Average Age} = \\frac{\\text{Total Age}}{\\text{Number of Individuals}} \\]

When a new person joins a group or an existing member leaves, both total age and group count change, so the average must be recalculated. When the **same group** of individuals is considered after \\(t\\) years, the average age increases by exact \\(t\\) years because every member grows older by the same duration.

### **1.13 Age Problems Involving Replacement**

Replacement-based age problems involve situations in which an individual leaves a group and another individual joins it, keeping the group count \\(m\\) unchanged while altering total age by the difference between the incoming and departing members' ages:

\\[ \\text{New Member's Age} - \\text{Old Member's Age} = m \\times (\\text{Change in Average}) \\]

These problems are solved rapidly by comparing the original total age with the updated total age.

### **1.14 Important Principles of Problems on Ages**

- Every person's age increases by one year for every year that passes.
- The difference between the ages of two individuals remains constant.
- The ratio between two individuals' ages generally changes over time.
- The same number of years must be added to or subtracted from all individuals when considering the same time period.
- Past ages are calculated by subtracting the elapsed years from present ages.
- Future ages are calculated by adding the future years to present ages.
- The total age of a group increases according to the number of individuals in that group.
- The average age of a fixed group increases by the same number of years that pass.
- Age ratios must always be associated with the correct time reference.
- Unknown ages can be represented using algebraic variables or ratio units.
- Age differences remain unchanged even when the individuals grow older.
- The final calculated age must be consistent with the chronological conditions of the problem.

### **1.15 Important Formulas & Golden Rule**

**Core Facts & Method:**

1. **Everyone ages equally:** after *t* years, each person's age increases by *t*; age difference stays constant while ratios change.
2. Assume unknown ages as variables (*x*, *y*) or ratio units (*3k*, *4k*), convert each statement into an equation, solve, and verify against every condition.

:::callout
Golden Rule: Time shifts add or subtract equally for every living person, so the difference between any two people's ages stays locked forever even while their ratio changes.
:::

| Situation | Formula |
| --- | --- |
| Age after *n* years | Present age + *n* |
| Age *n* years ago | Present age − *n* |
| Ratio *a*:*b* | Ages = *ak* and *bk* |
| Age difference | Always constant |
| Ratio *a*:*b* now, *c*:*d* after *t* years | *k* = *t*(*c* − *d*) / (*ad* − *bc*) |
| Ratio *a*:*b* now, *c*:*d* *n* years ago | *k* = *n*(*d* − *c*) / (*ad* − *bc*) |
| Sum of ages of *m* people after *t* years | Present sum + *m* × *t* |
| Average age after *t* years (same group) | Present average + *t* |
| Replacement in a group of *m* | New member's age − Old member's age = *m* × (change in average) |
| Father's age when son was born | Father's age − Son's age |

### **1.16 Shortcut Techniques and Tricks**

1. **Ratio-unit method.** Write ages as *ak* and *bk*. This removes one variable.
2. **Difference method.** If the ratio is *a*:*b*, the difference of (*a* − *b*) units equals the actual age difference, so one unit = difference ÷ (*a* − *b*).
3. **Direct k formula.** Use the formula above when the present ratio and the ratio after or before *t* years are both given.
4. **Back-substitution.** With options, test them against the conditions, starting with the middle one.
5. **Total-age trick.** For groups, work with total age (average × number), not individual ages.
6. **"A is as much older than B as younger than C."** This means A is the average of B and C: *2A = B + C*.
7. **Group age shift.** For *m* people, total age rises by *m × t* over *t* years. Use this to find ages at an earlier time.

### **1.17 Seven Solved Scenario-Based Examples**

#### **Example 1: The Father and Son**

A father is 3 times as old as his son. After 12 years, he will be twice as old as his son. Find their present ages.

- Let son = *x*, father = *3x*.
- After 12 years: \`3x + 12 = 2(x + 12)\`
- \`3x + 12 = 2x + 24\`, so \`x = 12\`.
- **Son = 12 years, Father = 36 years.**
- Check: after 12 years, 48 and 24, and 48 = 2 × 24. ✓

#### **Example 2: Ratio Shift**

The present ages of Anita and Bala are in the ratio 5:7. After 6 years the ratio will be 3:4. Find their present ages.

- *a* = 5, *b* = 7, *c* = 3, *d* = 4, *t* = 6
- \`k = 6(3 − 4) / (5×4 − 7×3) = −6 / −1 = 6\`
- Ages: 5 × 6 = 30 and 7 × 6 = 42.
- **Anita = 30, Bala = 42.**
- Check: after 6 years, 36:48 = 3:4. ✓

#### **Example 3: Sum and Past Condition**

The sum of the present ages of a father and his son is 60. Six years ago, the father was 5 times as old as the son. Find the father's present age.

- \`F + S = 60\` and \`F − 6 = 5(S − 6)\`, so \`F = 5S − 24\`.
- Substituting: \`5S − 24 + S = 60\`, so \`6S = 84\` and \`S = 14\`.
- **Father = 46.**
- Check: six years ago, 40 and 8, and 40 = 5 × 8. ✓

#### **Example 4: Average Age of a Family**

The average age of 5 family members is 24 years. The youngest member is 8 years old. What was the average age of the family at the birth of the youngest member?

- Present total = 5 × 24 = 120.
- The youngest was not born 8 years ago, so remove 8 from the total.
- The other 4 members were each 8 years younger: 4 × 8 = 32.
- Total at that time = 120 − 8 − 32 = 80.
- Average = 80 ÷ 4 = **20 years.**

#### **Example 5: Three-Person Ratio**

The ages of A, B and C are in the ratio 3:4:5. Four years ago the sum of their ages was 60. Find C's present age.

- Present ages: *3k*, *4k*, *5k*. Sum = *12k*.
- Four years ago, the sum was \`12k − 3×4 = 12k − 12\`.
- \`12k − 12 = 60\`, so \`k = 6\`.
- **C = 5 × 6 = 30 years.**

#### **Example 6: The Middle Person**

A is as much older than B as he is younger than C. If the sum of the ages of B and C is 50 years, find A's age.

- \`A − B = C − A\`, so \`2A = B + C = 50\`.
- **A = 25 years.**

#### **Example 7: Past Half-Age Condition**

The present ages of two friends are in the ratio 3:4. Ten years ago, the elder's age was twice the younger's. Find the sum of their present ages.

- Present ages: *3k* and *4k*. Ten years ago: *3k − 10* and *4k − 10*.
- \`3k − 10 = (4k − 10) / 2\`, so \`6k − 20 = 4k − 10\` and \`k = 5\`.
- Ages: 15 and 20.
- **Sum = 35 years.**
- Check: ten years ago, 5 and 10. ✓

:::callout
Note: In Example 7, the 3k person was half the age of the 4k person ten years ago, so the younger friend was the one who was half.
:::

### **1.18 Common Mistakes and Tips**

#### **Common Mistakes**

- Adding the time shift to only one person.
- Applying the ratio *after* a shift to the *present* ages.
- Forgetting that a child may not have been born in a past scenario (Example 4).
- Mixing up "years ago" with "years hence" signs.
- Not verifying the answer against all conditions.
- Writing "3 times as old" as \`x + 3\` instead of \`3x\`.

#### **Tips**

- Use a table with columns for Present, Past and Future.
- "As old as" and "older than" are different. Read carefully.
- If the ratio is given, use ratio units. If the sum or difference is given, use variables.
- Always verify every equation against the original wording.

### **1.19 Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq problems-on-ages|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (c) 108 | k = 6(9−7)/(36−35) = 12, so ages are 48 and 60; sum = 108. |
| 2 | (c) 16 | Son = 8, Father = 32. Solve 32 + x = 2(8 + x), so x = 16. |
| 3 | (b) 32 | 8 × 36 = 288, minus 48 = 240. New total = 8 × 34 = 272, and 272 − 240 = 32. |
| 4 | (c) 8 | B = 8, A = 16. Solve (16 + x)/(8 + x) = 3/2, so x = 8. |
| 5 | (c) 49 | Youngest = 12, middle = 15, eldest = 24. Sum after 5 years = 29 + 20 = 49. |
| 6 | (b) 40 | From 2M = 7D − 25 and 4M = 9D + 25, D = 15 and M = 40. |
:::

### **1.20 Practice Exercises with Answers**

Select the correct option for each of the 10 age-problem exercises below.

:::practice-mcq problems-on-ages|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | A = 35, B = 20 | A + B = 55 and A − 5 = 2(B − 5) ⇒ 3B = 60 ⇒ B = 20, A = 35. |
| 2 | 30 and 50 | (3k + 10)/(5k + 10) = 2/3 ⇒ 9k + 30 = 10k + 20 ⇒ k = 10 ⇒ 30, 50. |
| 3 | 32 years | New total = 6 × 30 + 44 = 224; average = 224 ÷ 7 = 32 years. |
| 4 | Son = 10, Father = 40 | S + 30 + 5 = 3(S + 5) ⇒ 2S = 20 ⇒ S = 10, F = 40. |
| 5 | 34 years | 7k − 5k = 8 ⇒ k = 4 ⇒ ages 20 and 28; elder after 6 years = 34. |
| 6 | A = 18, B = 13 | (B + 5) − 8 = 2(B − 8) ⇒ B − 3 = 2B − 16 ⇒ B = 13, A = 18. |
| 7 | 30 years | 2k + 3k + 4k = 90 ⇒ k = 10 ⇒ R = 40 now ⇒ 30 years ten years ago. |
| 8 | 33 years | F = 3S + 3 and F + 3 = 2(S + 3) + 10 ⇒ S = 10, F = 33 years. |
| 9 | B = 15, A = 45 | 3B + 15 = 2(B + 15) ⇒ B = 15, A = 45. |
| 10 | 28 years | 4 × 22 − 3 × 20 = 88 − 60 = 28 years. |
:::

**END OF STUDY MATERIAL**`,
  },
  {
    id: 'speed-time-distance',
    unitId: 'unit-4',
    partLabel: 'Unit 4 · Quantitative Aptitude, Advanced Problems I',
    number: 2,
    title: '2. Speed, Time and Distance',
    shortTitle: 'Speed, Time & Distance',
    difficulty: 'Placement Core',
    subtopics: [
      makeSubTopic('2.1 Introduction to Speed, Time and Distance'),
      makeSubTopic('2.2 Distance'),
      makeSubTopic('2.3 Displacement'),
      makeSubTopic('2.4 Speed'),
      makeSubTopic('2.5 Time'),
      makeSubTopic('2.6 Relationship Between Speed, Time and Distance'),
      makeSubTopic('2.7 Units of Speed and Conversion'),
      makeSubTopic('2.8 Uniform Speed'),
      makeSubTopic('2.9 Non-Uniform Speed'),
      makeSubTopic('2.10 Average Speed'),
      makeSubTopic('2.11 Average Speed for Equal Distances'),
      makeSubTopic('2.12 Average Speed for Equal Time Intervals'),
      makeSubTopic('2.13 Relative Speed'),
      makeSubTopic('2.14 Problems on Trains'),
      makeSubTopic('2.15 Boats and Streams'),
      makeSubTopic('2.16 Circular Track Problems'),
      makeSubTopic('2.17 Acceleration'),
      makeSubTopic('2.18 Deceleration or Retardation'),
      makeSubTopic('2.19 Important Equations of Motion'),
      makeSubTopic('2.20 Important Principles of Speed, Time and Distance'),
      makeSubTopic('2.21 Important Formulas & Golden Rule'),
      makeSubTopic('2.22 Shortcut Techniques and Tricks'),
      makeSubTopic('2.23 Seven Solved Scenario-Based Examples'),
      makeSubTopic('2.24 Common Mistakes and Tips'),
      makeSubTopic('2.25 Advanced Placement Practice Questions'),
      makeSubTopic('2.26 Practice Exercises with Answers'),
    ],
    markdown: `## **2. Speed, Time and Distance**

Speed, Time and Distance forms the core of quantitative motion reasoning—relating how fast objects move, unit conversions, average and relative speeds, train crossings, boats and streams, circular tracks, and uniformly accelerated motion.

### **2.1 Introduction to Speed, Time and Distance**

Speed, Time and Distance is an important topic in Quantitative Aptitude that deals with the relationship between the movement of an object and the time taken to cover a particular distance.

It is based on the mathematical principles of motion and is widely used in problems involving vehicles, trains, boats, streams, runners, cyclists, and other moving objects. The three fundamental quantities in this topic are speed (how fast an object moves), distance (length of the path travelled), and time (duration taken). When any two are known, the third can be determined.

This topic also includes advanced concepts such as average speed, relative speed, uniform and non-uniform motion, trains crossing objects, boats and streams, and circular track problems.

### **2.2 Distance**

Distance is the total length of the path travelled by a moving object during a particular period.

It represents the actual ground covered by the object, irrespective of the direction of movement. Distance is a **scalar quantity** because it has magnitude but no direction, generally measured in metres, kilometres, or centimetres.

Distance is always non-negative and is zero only when no movement takes place; it tracks total path length rather than straight-line separation.

### **2.3 Displacement**

Displacement is the shortest straight-line distance between the initial position and final position of a moving object, measured in a specified direction.

Unlike distance, displacement is a **vector quantity** because it has both magnitude and direction and depends only on the initial and final positions. The magnitude of displacement can never exceed total distance travelled, and when an object returns to its starting point, its total displacement is zero.

### **2.4 Speed**

Speed is the rate at which an object covers distance over a given period, indicating how much distance is travelled per unit time. Speed is a scalar quantity with standard units of \\(\\text{m/s}\\) and \\(\\text{km/hr}\\):

\\[ \\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}} \\]

A greater speed means a larger distance is covered in the same duration.

### **2.5 Time**

Time is the duration taken by an object to travel a particular distance, commonly measured in seconds, minutes, or hours. It depends on both distance travelled and speed:

\\[ \\text{Time} = \\frac{\\text{Distance}}{\\text{Speed}} \\]

For accurate calculations, the units of distance and speed must be compatible.

### **2.6 Relationship Between Speed, Time and Distance**

Speed, Time and Distance are interconnected quantities whose fundamental formulas govern constant-speed motion:

\\[ \\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}, \\qquad \\text{Distance} = \\text{Speed} \\times \\text{Time}, \\qquad \\text{Time} = \\frac{\\text{Distance}}{\\text{Speed}} \\]

When speed varies during a journey, average speed and relative speed principles apply:

- **Constant distance:** Speed and time are inversely proportional.
- **Constant time:** Speed and distance are directly proportional.
- **Constant speed:** Distance and time are directly proportional.

### **2.7 Units of Speed and Conversion**

The two most commonly used units of speed are kilometres per hour (\\(\\text{km/hr}\\), used for road travel) and metres per second (\\(\\text{m/s}\\), used in scientific calculations and train/track problems).

Since \\(1\\text{ km} = 1000\\text{ m}\\) and \\(1\\text{ hour} = 3600\\text{ seconds}\\):

\\[ 1\\text{ km/hr} = \\frac{1000}{3600}\\text{ m/s} = \\frac{5}{18}\\text{ m/s}, \\qquad 1\\text{ m/s} = \\frac{18}{5}\\text{ km/hr} \\]

Always convert all units into one compatible system before substituting values into equations.

### **2.8 Uniform Speed**

Uniform Speed refers to motion in which an object covers equal distances in equal intervals of time. Because speed remains constant throughout the journey, distance increases linearly with time and one speed applies across the whole trip.

### **2.9 Non-Uniform Speed**

Non-Uniform Speed occurs when an object covers unequal distances in equal intervals of time (or equal distances in unequal intervals) due to traffic, acceleration, deceleration, or obstacles. Instantaneous speed varies over the trip, so **Average Speed** measures the overall rate of travel.

### **2.10 Average Speed**

Average Speed is the total distance travelled divided by the total time taken for the complete journey:

\\[ \\text{Average Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}} \\]

Average speed must **not** be confused with the arithmetic mean of individual speeds—it depends on the distance and duration spent at each stage.

### **2.11 Average Speed for Equal Distances**

When an object travels equal distances at two different speeds \\(a\\) and \\(b\\), the average speed equals their **harmonic mean**:

\\[ \\text{Average Speed} = \\frac{2ab}{a + b} \\]

This formula applies whenever each leg covers the same distance (for \\(n\\) equal-distance legs, use the harmonic mean of all \\(n\\) speeds).

### **2.12 Average Speed for Equal Time Intervals**

When an object travels at different speeds \\(a\\) and \\(b\\) for **equal durations of time**, each speed contributes equally over time, so the average speed is the **arithmetic mean**:

\\[ \\text{Average Speed} = \\frac{a + b}{2} \\]

### **2.13 Relative Speed**

Relative Speed is the speed of one moving object as observed from another, representing the rate at which the distance between them changes.

#### **A. Relative Speed in the Same Direction**

When two objects move in the same direction, their relative speed is the difference between their speeds—the faster object gains at this net rate:

\\[ \\text{Relative Speed} = \\lvert \\text{Speed}_1 - \\text{Speed}_2 \\rvert \\]

#### **B. Relative Speed in Opposite Directions**

When two objects move in opposite directions, their relative speed is the sum of their individual speeds:

\\[ \\text{Relative Speed} = \\text{Speed}_1 + \\text{Speed}_2 \\]

### **2.14 Problems on Trains**

Train problems apply motion principles where the length of the train itself is significant because the entire train must clear a reference object or structure.

#### **A. Train Crossing a Stationary Pole**

A pole or standing person has negligible width, so the train covers a distance equal to its own length:

\\[ \\text{Time} = \\frac{\\text{Length of Train}}{\\text{Speed of Train}} \\]

#### **B. Train Crossing a Stationary Platform**

To cross a platform or bridge completely, the train travels its own length plus the platform length:

\\[ \\text{Total Distance} = \\text{Length of Train} + \\text{Length of Platform} \\]

\\[ \\text{Time} = \\frac{\\text{Length of Train} + \\text{Length of Platform}}{\\text{Speed of Train}} \\]

#### **C. Two Trains Crossing Each Other**

When two trains cross each other, the total distance needed to clear completely equals the sum of both train lengths; add speeds for opposite directions and subtract for the same direction:

\\[ \\text{Time} = \\frac{\\text{Sum of Train Lengths}}{\\text{Relative Speed}} \\]

### **2.15 Boats and Streams**

Boats and Streams problems apply relative speed to motion in flowing water, where current either helps or opposes the boat.

#### **A. Downstream**

When the boat moves along with the flow of the stream, the current assists motion:

\\[ \\text{Downstream Speed} = \\text{Speed of Boat in Still Water} + \\text{Speed of Stream} \\]

#### **B. Upstream**

When the boat moves against the flow of the stream, the current opposes motion (so still-water speed must exceed stream speed):

\\[ \\text{Upstream Speed} = \\text{Speed of Boat in Still Water} - \\text{Speed of Stream} \\]

#### **C. Speed of Boat in Still Water**

The boat's own speed without assistance or opposition from the stream is the average of downstream and upstream speeds:

\\[ \\text{Speed of Boat in Still Water} = \\frac{\\text{Downstream Speed} + \\text{Upstream Speed}}{2} \\]

#### **D. Speed of Stream**

The rate of the flowing water equals half the difference between downstream and upstream speeds:

\\[ \\text{Speed of Stream} = \\frac{\\text{Downstream Speed} - \\text{Upstream Speed}}{2} \\]

### **2.16 Circular Track Problems**

Circular Track Problems involve runners, cyclists, or vehicles moving around a closed circular path where one full lap equals the track circumference.

- Moving in **opposite directions**, relative speed is \\(S_1 + S_2\\), so meeting time is \\(\\text{Circumference} / (S_1 + S_2)\\).
- Moving in the **same direction**, relative speed is \\(\\lvert S_1 - S_2 \\rvert\\), so overtaking/first meeting time is \\(\\text{Circumference} / \\lvert S_1 - S_2 \\rvert\\).

### **2.17 Acceleration**

Acceleration is the rate of change of velocity with time (a vector quantity with standard unit \\(\\text{m/s}^2\\)):

\\[ \\text{Acceleration} = \\frac{\\text{Change in Velocity}}{\\text{Time Taken}} \\qquad \\implies \\qquad a = \\frac{v - u}{t} \\]

Where \\(u\\) is initial velocity, \\(v\\) is final velocity, \\(t\\) is time taken, and \\(a\\) is acceleration (positive or negative per sign convention).

### **2.18 Deceleration or Retardation**

Deceleration (or retardation) is a reduction in speed over time—negative acceleration acting opposite to velocity. It governs braking, stopping distances, and slowing motion.

### **2.19 Important Equations of Motion**

For an object moving with constant acceleration along a straight line, the three kinematic equations hold:

\\[ v = u + at \\]

\\[ s = ut + \\frac{1}{2}at^2 \\]

\\[ v^2 = u^2 + 2as \\]

Where \\(u\\) = Initial Velocity, \\(v\\) = Final Velocity, \\(a\\) = Constant Acceleration, \\(t\\) = Time, and \\(s\\) = Displacement.

### **2.20 Important Principles of Speed, Time and Distance**

- Speed is the distance travelled per unit time; distance is total path length while displacement is shortest directed separation.
- Time is directly proportional to distance when speed stays constant, and inversely proportional to speed when distance stays constant.
- Average speed is total distance divided by total time—the arithmetic mean applies only for equal time intervals, whereas equal distances use the harmonic mean \\(\\frac{2ab}{a + b}\\).
- Relative speed is the difference of speeds in the same direction and the sum of speeds in opposite directions.
- Train crossing problems must include train length (plus platform/other train length when applicable).
- Downstream speed exceeds still-water speed, while upstream speed is lower than still-water speed.
- Acceleration represents the rate of change of velocity.
- All distance, speed, and time units must be made compatible before calculations.

### **2.21 Important Formulas & Golden Rule**

**Core Method:** Convert all units to one compatible system (km/h with km, or m/s with m), identify which quantity stays constant (distance, time, or speed), apply the matching formula or ratio, and verify against the problem.

:::callout
Golden Rule: Never average two speeds with (x + y)/2 for equal distances — always use Total Distance ÷ Total Time = 2xy/(x + y), and convert km/h to m/s with ×5/18 before solving train lengths in metres.
:::

| Situation | Formula |
| --- | --- |
| Basic relation | Distance = Speed × Time |
| km/h to m/s | Multiply by 5/18 |
| m/s to km/h | Multiply by 18/5 |
| Average speed (any journey) | Total distance ÷ Total time |
| Average speed, equal distances at speeds *x* and *y* | \`2xy / (x + y)\` |
| Average speed, equal times at speeds *x* and *y* | \`(x + y) / 2\` |
| Same distance, speeds in ratio *a* : *b* | Times are in ratio *b* : *a* |
| Relative speed, opposite directions | S₁ + S₂ |
| Relative speed, same direction | S₁ − S₂ |
| Train crossing a pole or a person | Time = Length of train ÷ Speed |
| Train crossing a platform or bridge | Time = (Train length + Platform length) ÷ Speed |
| Two trains crossing | Time = (L₁ + L₂) ÷ Relative speed |
| Downstream speed | *u* + *v* (*u* = boat speed in still water, *v* = stream speed) |
| Upstream speed | *u* − *v* |
| Boat speed in still water | (Downstream + Upstream) ÷ 2 |
| Stream speed | (Downstream − Upstream) ÷ 2 |
| Distance when late at *s₁* and early at *s₂* | \`D = [s₁ × s₂ ÷ (s₂ − s₁)] × (total time difference)\` |
| Circular track, same direction | Meeting time = Track length ÷ (S₁ − S₂) |
| Circular track, opposite direction | Meeting time = Track length ÷ (S₁ + S₂) |
| Speed changes from *S* to (*a*/*b*)*S* | New time = (*b*/*a*) × Old time |

### **2.22 Shortcut Techniques and Tricks**

1. **Unit conversion first.** Convert before calculating. Use \`×5/18\` for km/h to m/s.
2. **Inverse ratio trick.** If speed becomes 3/4 of the usual, time becomes 4/3 of the usual. The extra time is 1/3 of the usual time.
3. **Equal-distance average.** For a round trip, never average the speeds. Use \`2xy / (x + y)\`.
4. **Late/early trick.** Use the distance formula above and keep the time difference in hours.
5. **Same-start meeting.** When two objects start together toward each other, the distance covered by each is in the ratio of their speeds.
6. **Head-start catch-up.** Time to catch up = Head-start distance ÷ Relative speed.
7. **Train crossing a stationary object.** If the object has no length (a pole, a person, a signal), use only the train's length.
8. **Boats.** Add or subtract the stream speed. Remember that stream speed does not affect still-water speed.
9. **Race language.** "A beats B by 20 m" means that when A finishes, B is 20 m short. "A beats B by 4 s" means B finishes 4 s after A.
10. **Reading from options.** Use options to check answers when the equations are lengthy.

### **2.23 Seven Solved Scenario-Based Examples**

#### **Example 1: The Round Trip**

A person travels 60 km to a town at 30 km/h and returns at 20 km/h. Find the average speed for the whole journey.

- Time going = 60 ÷ 30 = 2 h
- Time returning = 60 ÷ 20 = 3 h
- Total distance = 120 km, total time = 5 h
- Average speed = 120 ÷ 5 = **24 km/h**
- Shortcut check: \`2 × 30 × 20 ÷ 50 = 24\` ✓

#### **Example 2: Late and Early**

A man walking at 5 km/h reaches his office 12 minutes late. Walking at 6 km/h, he reaches 10 minutes early. Find the distance to his office.

- Total time difference = 12 + 10 = 22 min = 22/60 = 11/30 h
- Let the distance be *D* km. Then \`D/5 − D/6 = 11/30\`
- \`D/30 = 11/30\`, so **D = 11 km**
- Check: \`11/5 = 2.2 h\` and \`11/6 ≈ 1.833 h\`. The difference is \`0.367 h = 22 min\` ✓

#### **Example 3: Train and Platform**

A train 150 m long passes a pole in 15 seconds and crosses a platform in 33 seconds. Find the length of the platform.

- Speed = 150 ÷ 15 = 10 m/s
- Distance covered while crossing the platform = 10 × 33 = 330 m
- This equals train length + platform length, so platform = 330 − 150 = **180 m**

#### **Example 4: Two Trains in Opposite Directions**

Two trains 120 m and 180 m long run in opposite directions at 54 km/h and 36 km/h. How long do they take to cross each other?

- Relative speed = 54 + 36 = 90 km/h = \`90 × 5/18 = 25 m/s\`
- Total length = 120 + 180 = 300 m
- Time = 300 ÷ 25 = **12 seconds**

#### **Example 5: Boat in a Stream**

A boat covers 24 km upstream in 6 hours and 20 km downstream in 2 hours. Find the speed of the boat in still water and the speed of the stream.

- Upstream speed = 24 ÷ 6 = 4 km/h
- Downstream speed = 20 ÷ 2 = 10 km/h
- Still water = (10 + 4) ÷ 2 = **7 km/h**
- Stream = (10 − 4) ÷ 2 = **3 km/h**

#### **Example 6: Delayed Start Meeting**

Two towns are 300 km apart. A car leaves Town A at 8:00 AM at 40 km/h toward Town B. Another car leaves Town B at 10:00 AM at 60 km/h toward Town A. At what time do they meet?

- By 10:00 AM, car A has covered 40 × 2 = 80 km. Remaining gap = 220 km.
- Relative speed = 40 + 60 = 100 km/h
- Time to meet after 10:00 AM = 220 ÷ 100 = 2.2 h = 2 h 12 min
- Meeting time = **12:12 PM**
- Check: A travels \`40 × 4.2 = 168 km\` and B travels \`60 × 2.2 = 132 km\`. Total = 300 km ✓

#### **Example 7: The Chase**

A policeman sees a thief 200 m ahead. The thief runs at 10 km/h and the policeman at 11 km/h. How far does the thief run before being caught?

- Relative speed = 11 − 10 = 1 km/h
- Gap = 200 m = 0.2 km
- Time to catch = 0.2 ÷ 1 = 0.2 h
- Distance run by thief = 10 × 0.2 = **2 km**
- Check: Policeman runs \`11 × 0.2 = 2.2 km\`, which equals 2 km + 0.2 km head start ✓

### **2.24 Common Mistakes and Tips**

#### **Common Mistakes**

- Using the simple average of speeds for a round trip.
- Mixing units (km/h with metres, or minutes with hours).
- Forgetting to add the platform length when a train crosses a platform.
- Adding the speeds for objects moving in the same direction (or subtracting for opposite).
- Treating a time difference in minutes as hours without converting.
- Applying the stream speed to still-water speed instead of to downstream and upstream speeds.
- Misreading "beats by 20 m" as "beats by 20 seconds".

#### **Tips**

- Write the given data in a small table of Speed, Time and Distance first.
- Draw a quick diagram for meeting, chase and train problems.
- If speed changes by a fraction, apply the inverse fraction to time.
- Convert km/h to m/s only when train lengths are in metres.
- Always verify by recomputing the distance or time.

### **2.25 Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq speed-time-distance|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (b) 48 km/h | \`2 × 40 × 60 ÷ 100 = 48 km/h\`. |
| 2 | (b) 45 s | Relative speed = 20 km/h = 50/9 m/s. Time = 250 ÷ (50/9) = 45 s. |
| 3 | (c) 45 km | Downstream = 15, upstream = 9. \`D/15 + D/9 = 8 ⇒ 8D/45 = 8 ⇒ D = 45 km\`. |
| 4 | (b) 100 s | Relative speed = 10 − 6 = 4 m/s. Time = 400 ÷ 4 = 100 s. |
| 5 | (c) 60 min | New time = 4/3 of usual, so extra 1/3 of usual time = 20 min ⇒ usual time = 60 min. |
| 6 | (b) 16 s | B covers the last 20 m in 4 s ⇒ B speed = 5 m/s ⇒ B time = 20 s ⇒ A time = 20 − 4 = 16 s. |
:::

### **2.26 Practice Exercises with Answers**

Select the correct option for each of the 10 Speed, Time & Distance exercises below.

:::practice-mcq speed-time-distance|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | 20 m/s | \`72 × 5/18 = 20 m/s\`. |
| 2 | 1500 m | \`90 km/h = 25 m/s\`; distance in 60 s = \`25 × 60 = 1500 m\`. |
| 3 | 9.6 km/h | \`2 × 12 × 8 ÷ (12 + 8) = 192 ÷ 20 = 9.6 km/h\`. |
| 4 | 42 km/h | Relative speed = 200/20 = 10 m/s = 36 km/h; train speed = 36 + 6 = 42 km/h. |
| 5 | 50 seconds | Total distance = 300 + 700 = 1000 m; speed = 20 m/s ⇒ 1000 ÷ 20 = 50 seconds. |
| 6 | 3 hours | Downstream speed = 9 + 3 = 12 km/h; time = 36 ÷ 12 = 3 hours. |
| 7 | 6 km | \`D = [6 × 8 ÷ (8 − 6)] × (15/60) = 24 × 1/4 = 6 km\`. |
| 8 | After 5 hours | Relative speed = 12 − 8 = 4 km/h; time = 20 ÷ 4 = 5 hours. |
| 9 | 45 km/h each | Relative speed = (100 + 100) ÷ 8 = 25 m/s = 90 km/h ⇒ 45 km/h each. |
| 10 | Still water = 7.5 km/h, stream = 2.5 km/h | Upstream = 5 km/h, downstream = 10 km/h ⇒ still = 7.5, stream = 2.5. |
:::

**END OF STUDY MATERIAL**`,
  },
  {
    id: 'arithmetic-progression',
    unitId: 'unit-4',
    partLabel: 'Unit 4 · Quantitative Aptitude, Advanced Problems I',
    number: 3,
    title: '3. Arithmetic Progression (AP)',
    shortTitle: 'Arithmetic Progression (AP)',
    difficulty: 'Placement Core',
    subtopics: [
      makeSubTopic('3.1 Introduction to Arithmetic Progression'),
      makeSubTopic('3.2 Meaning of a Sequence'),
      makeSubTopic('3.3 Meaning of Arithmetic Progression'),
      makeSubTopic('3.4 First Term'),
      makeSubTopic('3.5 Common Difference'),
      makeSubTopic('3.6 General Form of an Arithmetic Progression'),
      makeSubTopic('3.7 Types of Arithmetic Progression'),
      makeSubTopic('3.8 nth Term of an Arithmetic Progression'),
      makeSubTopic('3.9 Last Term of an Arithmetic Progression'),
      makeSubTopic('3.10 Number of Terms in an AP'),
      makeSubTopic('3.11 Sum of Terms in an Arithmetic Progression'),
      makeSubTopic('3.12 Arithmetic Mean'),
      makeSubTopic('3.13 Inserting Arithmetic Means'),
      makeSubTopic('3.14 Properties of Arithmetic Progression'),
      makeSubTopic('3.15 Finding Missing Terms in an AP'),
      makeSubTopic('3.16 Arithmetic Progression and Consecutive Integers'),
      makeSubTopic('3.17 Relationship Between AP and Linear Functions'),
      makeSubTopic('3.18 Applications of Arithmetic Progression'),
      makeSubTopic('3.19 Important Principles of Arithmetic Progression'),
      makeSubTopic('3.20 Important Formulas & Golden Rule'),
      makeSubTopic('3.21 Shortcut Techniques and Tricks'),
      makeSubTopic('3.22 Seven Solved Scenario-Based Examples'),
      makeSubTopic('3.23 Common Mistakes and Tips'),
      makeSubTopic('3.24 Advanced Placement Practice Questions'),
      makeSubTopic('3.25 Practice Exercises with Answers'),
    ],
    markdown: `## **3. Arithmetic Progression (AP)**

Arithmetic Progression lays the mathematical foundation for regularly spaced sequences, salary or savings progressions, multi-term sum identities, equidistant pairs, and linear term modelling.

### **3.1 Introduction to Arithmetic Progression**

Arithmetic Progression, commonly known as AP, is an important concept in mathematics that deals with a sequence of numbers in which the difference between consecutive terms remains constant.

Every term after the first is obtained by adding a fixed value (the **Common Difference**) to the preceding term. AP is widely used in algebra, financial mathematics, pattern recognition, mathematical modelling, and quantitative aptitude—helping calculate specific terms, find partial sums, and analyse regularly increasing or decreasing quantities. It forms the foundation for studying other mathematical sequences and series.

### **3.2 Meaning of a Sequence**

A **Sequence** is an ordered collection of numbers arranged according to a particular mathematical rule or pattern.

Each number in the sequence is called a **Term**, and its position is crucial because the value of a term depends on its index. A **finite sequence** contains a limited number of terms, whereas an **infinite sequence** continues without end. Sequences may follow arithmetic, geometric, or other numerical relationships.

### **3.3 Meaning of Arithmetic Progression**

An **Arithmetic Progression** is a sequence in which the difference between every pair of consecutive terms is constant—called the Common Difference. An AP may be increasing, decreasing, or constant depending on whether the common difference is positive, negative, or zero.

The general structure of an AP with first term \\(a\\) and common difference \\(d\\) is:

\\[ a, \\; a + d, \\; a + 2d, \\; a + 3d, \\; \\dots \\]

### **3.4 First Term**

The **First Term** is the initial number in an Arithmetic Progression, generally represented by the letter \\(a\\). It serves as the starting value from which all remaining terms are generated by repeatedly adding the common difference \\(d\\).

### **3.5 Common Difference**

The **Common Difference** (\\(d\\)) is the constant value obtained by subtracting any term from its immediately succeeding term:

\\[ d = a_2 - a_1 \\qquad \\text{and more generally,} \\qquad d = a_n - a_{n-1} \\]

The common difference determines whether an AP is increasing (\\(d > 0\\)), decreasing (\\(d < 0\\)), or constant (\\(d = 0\\)), and must remain identical across every adjacent pair for a sequence to qualify as an AP.

### **3.6 General Form of an Arithmetic Progression**

Using its first term \\(a\\) and common difference \\(d\\), any finite AP of \\(n\\) terms can be written as:

\\[ a, \\; a + d, \\; a + 2d, \\; a + 3d, \\; \\dots, \\; a + (n - 1)d \\]

Each successive term adds \\(d\\) to the previous term, and the coefficient of \\(d\\) counts how many steps have been taken from the first term—forming the basis of the \\(n\\)th-term formula.

### **3.7 Types of Arithmetic Progression**

An Arithmetic Progression falls into one of three categories based on the sign of \\(d\\):

#### **A. Increasing AP**

An Increasing Arithmetic Progression is a sequence in which each successive term is greater than the preceding term, which occurs when the common difference is positive (\\(d > 0\\)).

#### **B. Decreasing AP**

A Decreasing Arithmetic Progression is a sequence in which each successive term is smaller than the preceding term, which occurs when the common difference is negative (\\(d < 0\\)).

#### **C. Constant AP**

A Constant Arithmetic Progression is a sequence in which every term has the same value, which occurs when the common difference is zero (\\(d = 0\\)).

### **3.8 nth Term of an Arithmetic Progression**

The \\(n\\)th term occupies the \\(n\\)th position in an Arithmetic Progression and can be calculated directly without listing all preceding terms:

\\[ a_n = a + (n - 1)d \\]

Where \\(a_n\\) = \\(n\\)th Term, \\(a\\) = First Term, \\(n\\) = Position of the Required Term, and \\(d\\) = Common Difference. This formula also lets you find position \\(n\\) when a term value is given.

### **3.9 Last Term of an Arithmetic Progression**

The **Last Term** (\\(l\\)) is the final term of a finite Arithmetic Progression of \\(n\\) terms, given by:

\\[ l = a + (n - 1)d \\]

Where \\(a\\) = First Term, \\(l\\) = Last Term, \\(n\\) = Total Number of Terms, and \\(d\\) = Common Difference.

### **3.10 Number of Terms in an AP**

When the first term \\(a\\), last term \\(l\\), and common difference \\(d\\) of a finite AP are known, the total number of terms \\(n\\) is:

\\[ n = \\frac{l - a}{d} + 1 \\]

Remember that \\(n\\) must be a positive integer for a valid finite sequence (and always include the \\(+1\\)).

### **3.11 Sum of Terms in an Arithmetic Progression**

The sum \\(S_n\\) of the first \\(n\\) terms of an Arithmetic Progression is given in two equivalent forms depending on whether the last term \\(l\\) or common difference \\(d\\) is known:

\\[ S_n = \\frac{n}{2}(a + l) \\qquad \\text{and} \\qquad S_n = \\frac{n}{2}\\left[2a + (n - 1)d\\right] \\]

Where \\(S_n\\) = Sum of First \\(n\\) Terms, \\(n\\) = Number of Terms, \\(a\\) = First Term, \\(l\\) = Last Term, and \\(d\\) = Common Difference.

### **3.12 Arithmetic Mean**

Arithmetic Mean is the average value of a collection of numbers:

\\[ \\text{Arithmetic Mean} = \\frac{\\text{Sum of Observations}}{\\text{Number of Observations}} \\]

For two numbers \\(a\\) and \\(b\\), their single Arithmetic Mean (the middle term placing \\(a, \\text{AM}, b\\) in AP) is:

\\[ \\text{AM} = \\frac{a + b}{2} \\]

### **3.13 Inserting Arithmetic Means**

Inserting \\(k\\) Arithmetic Means between two given numbers \\(a\\) and \\(b\\) means placing \\(k\\) values between \\(a\\) and \\(b\\) so all \\(k + 2\\) terms form an AP. This creates \\(k + 1\\) equal intervals, giving common difference:

\\[ d = \\frac{b - a}{k + 1} \\]

Once \\(d\\) is found, the inserted terms are \\(a + d, \\; a + 2d, \\; \\dots, \\; a + kd\\).

### **3.14 Properties of Arithmetic Progression**

#### **A. Constant Difference Property**

The difference between consecutive terms stays identical everywhere in the sequence:

\\[ a_2 - a_1 = a_3 - a_2 = d \\]

#### **B. Equidistant Terms Property**

In a finite AP, any two terms equally distant from the beginning and the end share the exact same sum:

\\[ a_1 + a_n = a_2 + a_{n-1} = \\dots \\]

#### **C. Middle Term Property**

When the number of terms in a finite AP is odd, the middle term equals the arithmetic mean of the first and last terms:

\\[ \\text{Middle Term} = \\frac{\\text{First Term} + \\text{Last Term}}{2} \\]

#### **D. Average of an AP**

The arithmetic mean of all terms in any finite AP equals the average of its first and last terms:

\\[ \\text{Average} = \\frac{a + l}{2} \\]

#### **E. Sum of an AP**

The sum of a finite AP equals the number of terms multiplied by the average of its first and last terms:

\\[ S_n = n \\cdot \\frac{a + l}{2} \\]

### **3.15 Finding Missing Terms in an AP**

A missing term is an unknown element determined from the constant difference property or the \\(n\\)th-term formula. Setting equal differences between consecutive elements (e.g. \\(x - a_1 = a_3 - x \\implies 2x = a_1 + a_3\\)) or applying \\(a_n = a + (n - 1)d\\) solves missing entries directly.

### **3.16 Arithmetic Progression and Consecutive Integers**

- **Consecutive integers** form an AP with common difference \\(d = 1\\) (sum of first \\(n\\) natural numbers: \\(\\frac{n(n+1)}{2}\\)).
- **Consecutive even integers** form an AP with \\(d = 2\\) (sum of first \\(n\\) positive even numbers: \\(n(n+1)\\)).
- **Consecutive odd integers** also form an AP with \\(d = 2\\) (sum of first \\(n\\) odd numbers: \\(n^2\\)).

### **3.17 Relationship Between AP and Linear Functions**

The \\(n\\)th term of an AP is a **linear function** of position index \\(n\\):

\\[ a_n = a + (n - 1)d = dn + (a - d) \\]

Because every step of \\(+1\\) in \\(n\\) changes the term by a constant amount \\(d\\), AP models regularly increasing or decreasing quantities (while the sum \\(S_n\\) forms a quadratic polynomial in \\(n\\) with zero constant term).

### **3.18 Applications of Arithmetic Progression**

- **Financial Planning:** Situations involving regular additions or deductions of fixed amounts.
- **Salary Structures:** Representing fixed annual increments in salary over specified periods.
- **Savings:** Modelling savings plans with equal periodic deposits.
- **Construction:** Arranging objects, steps, or structures with equal spacing.
- **Business:** Analysing regularly increasing or decreasing production targets.
- **Education:** Numerical sequences, reasoning patterns, and competitive examinations.
- **Engineering:** Mathematical modelling of uniformly spaced quantities.

### **3.19 Important Principles of Arithmetic Progression**

- An AP is a sequence in which the difference between consecutive terms remains constant (first term \\(a\\), common difference \\(d\\)).
- Positive \\(d\\) yields an increasing AP, negative \\(d\\) yields a decreasing AP, and \\(d = 0\\) yields a constant AP.
- The \\(n\\)th-term formula determines any specified term directly, and number of terms follows \\(n = \\frac{l - a}{d} + 1\\).
- The sum of an AP depends on \\(n\\) and the average of its first and last terms (\\(\\frac{a + l}{2}\\)).
- The arithmetic mean of two numbers \\(a\\) and \\(b\\) is \\(\\frac{a + b}{2}\\), and equidistant terms from opposite ends share equal sums.
- Always check constant difference across pairs before concluding a sequence is an AP.

### **3.20 Important Formulas & Golden Rule**

**Core Method:** Identify *a*, *d* and *n* (or form two equations if not given directly), choose the matching *n*th-term or sum formula, solve, and verify by substituting back.

:::callout
Golden Rule: When Sₙ = An² + Bn, skip subtraction tricks — read d = 2A and a = A + B directly. When picking 3 numbers in AP with a given sum, always use (a − d), a, (a + d) so d cancels immediately!
:::

| Concept | Formula |
| --- | --- |
| Common difference | \`d = aₙ − aₙ₋₁\` |
| *n*th term | \`aₙ = a + (n − 1)d\` |
| *n*th term from the end | \`l − (n − 1)d\` |
| Number of terms | \`n = (l − a)/d + 1\` |
| Sum of *n* terms (using *d*) | \`Sₙ = (n/2)[2a + (n − 1)d]\` |
| Sum of *n* terms (using *l*) | \`Sₙ = (n/2)(a + l)\` |
| Term from sum | \`aₙ = Sₙ − Sₙ₋₁\` |
| Arithmetic mean of *a* and *b* | \`(a + b)/2\` |
| Relation between any two terms | \`aₘ − aₙ = (m − n)d\` |
| Sum of first *n* natural numbers | \`n(n + 1)/2\` |
| Sum of first *n* odd numbers | \`n²\` |
| Sum of first *n* even numbers | \`n(n + 1)\` |
| Inserting *k* means between *a* and *b* | \`d = (b − a)/(k + 1)\` |
| If \`Sₙ = An² + Bn\` | \`d = 2A\` and \`a = A + B\` |
| Odd number of terms | \`Sₙ = n × (middle term)\` |
| Terms equidistant from the ends | \`a₁ + aₙ = a₂ + aₙ₋₁ = ...\` |

### **3.21 Shortcut Techniques and Tricks**

1. **Finding *d* from two terms.** \`d = (aₘ − aₙ)/(m − n)\`. You do not need to find *a* first.
2. **Shifting along the AP.** \`aₙ = aₘ + (n − m)d\`. Jump directly from a known term.
3. **Choosing terms smartly:**
  - **3 terms:** \`a − d, a, a + d\`
  - **4 terms:** \`a − 3d, a − d, a + d, a + 3d\`
  - **5 terms:** \`a − 2d, a − d, a, a + d, a + 2d\`
   The sum then depends only on *a*, which makes the algebra short.
4. **Sum from the middle term.** For an odd number of terms, \`Sₙ = n × middle term\`.
5. **Quadratic sum trick.** If \`Sₙ = An² + Bn\`, then \`d = 2A\` and \`a = A + B\` directly, with no subtraction needed.
6. **Counting multiples.** For multiples of *k* between two numbers, find the first and last multiples, then use \`n = (l − a)/d + 1\`.
7. **Zero-sum caution.** In a decreasing AP, a sum can be reached at two different values of *n* because the terms turn negative. Check both roots.
8. **Reverse sum trick.** Writing the AP forwards and backwards gives *n* pairs, each adding to (*a + l*). This is the origin of \`Sₙ = (n/2)(a + l)\`.

### **3.22 Seven Solved Scenario-Based Examples**

#### **Example 1: Finding a Term**

Find the 20th term of the AP \`5, 9, 13, 17, ...\`

- *a* = 5, *d* = 9 − 5 = 4, *n* = 20
- \`a₂₀ = 5 + (20 − 1) × 4 = 5 + 76 = 81\`
- **a₂₀ = 81**

#### **Example 2: Sum of an AP**

Find the sum of the first 25 terms of \`3, 7, 11, ...\`

- *a* = 3, *d* = 4, *n* = 25
- \`S₂₅ = (25/2)[2(3) + 24(4)] = (25/2)(6 + 96) = (25/2)(102)\`
- **S₂₅ = 1275**

#### **Example 3: Which Term?**

Which term of the AP \`4, 9, 14, 19, ...\` is 99?

- *a* = 4, *d* = 5. Set \`aₙ = 99\`.
- \`4 + (n − 1)5 = 99\`, so \`(n − 1)5 = 95\` and \`n − 1 = 19\`
- **n = 20**. So 99 is the 20th term.
- Check: \`4 + 19 × 5 = 99\` ✓

#### **Example 4: Two Terms Given**

The 5th term of an AP is 17 and the 12th term is 38. Find the first term, the common difference and the sum of the first 20 terms.

- \`a + 4d = 17\` and \`a + 11d = 38\`
- Subtracting: \`7d = 21\`, so **d = 3**
- \`a = 17 − 12 = 5\`
- \`S₂₀ = (20/2)[2(5) + 19(3)] = 10(10 + 57) = 670\`

#### **Example 5: Sum Formula Given**

The sum of the first *n* terms of a sequence is \`Sₙ = 3n² + 2n\`. Find the 10th term and show that the sequence is an AP.

- \`a₁₀ = S₁₀ − S₉\`
- \`S₁₀ = 3(100) + 20 = 320\` and \`S₉ = 3(81) + 18 = 261\`
- **a₁₀ = 320 − 261 = 59**
- General term: \`aₙ = Sₙ − Sₙ₋₁ = 3(2n − 1) + 2 = 6n − 1\`, which is linear in *n*.
- First term = 5 and *d* = 6, so it is an AP.
- Shortcut check: *A* = 3 gives \`d = 2A = 6\` ✓ and \`a = A + B = 3 + 2 = 5\` ✓

#### **Example 6: Three Numbers in AP**

Three numbers in AP have a sum of 27 and a product of 693. Find them.

- Let the numbers be *a − d*, *a*, *a + d*.
- Sum: \`3a = 27\`, so *a* = 9
- Product: \`9(81 − d²) = 693\`, so \`81 − d² = 77\` and \`d² = 4\`, so \`d = ±2\`
- The numbers are **7, 9, 11** (or **11, 9, 7**).
- Check: \`7 × 9 × 11 = 693\` ✓

#### **Example 7: Counting Multiples**

Find the sum of all multiples of 7 between 100 and 500.

- First multiple above 100 = 105. Last multiple below 500 = 497.
- *a* = 105, *d* = 7, *l* = 497
- \`n = (497 − 105)/7 + 1 = 56 + 1 = 57\`
- \`S = (57/2)(105 + 497) = (57/2)(602) = 57 × 301\`
- **Sum = 17,157**

### **3.23 Common Mistakes and Tips**

#### **Common Mistakes**

- Using *n* instead of *(n − 1)* in \`aₙ = a + (n − 1)d\`.
- Forgetting the "+1" in \`n = (l − a)/d + 1\`.
- Making sign errors when *d* is negative.
- Mixing up *aₙ* (a single term) and *Sₙ* (a sum).
- Counting multiples carelessly. The first and last multiples inside the range must be found first.
- Giving only one value of *n* in decreasing APs when two values satisfy the sum.
- Assuming a sequence is an AP without checking that the difference is constant.

#### **Tips**

- Always compute *d* first and check it with two pairs of terms.
- Use *a − d, a, a + d* for three terms in AP with a known sum.
- Use \`aₙ = Sₙ − Sₙ₋₁\` when a sum formula is given. Remember that \`a₁ = S₁\`.
- Verify by substituting your *a*, *d* and *n* back into the formula.
- Before computing a long sum, ask whether a pairing or middle-term shortcut applies.

### **3.24 Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq arithmetic-progression|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (b) 58 | \`d = (34 − 14)/(9 − 4) = 4\`. \`a₁₅ = a₉ + 6d = 34 + 24 = 58\`. |
| 2 | (b) 1188 | First = 12, last = 96. \`n = (96 − 12)/4 + 1 = 22\`. Sum = \`(22/2)(12 + 96) = 11 × 108 = 1188\`. |
| 3 | (b) 61 | A = 2, B = 3 ⇒ d = 4, a = 5. \`a₁₅ = 5 + 14 × 4 = 61\` (S₁₅ − S₁₄ = 495 − 434 = 61). |
| 4 | (c) 40 | \`n = (198 − 3)/5 + 1 = 39 + 1 = 40\`. |
| 5 | (c) 4 or 9 | \`Sₙ = n(26 − 2n) = 72 ⇒ n² − 13n + 36 = 0 ⇒ n = 4 or 9\` (5th–9th terms sum to 0). |
| 6 | (c) 59 | \`2a + 9d = 20\` and \`2a + 19d = 40\` ⇒ d = 2, a = 1 ⇒ \`a₃₀ = 1 + 29 × 2 = 59\`. |
:::

### **3.25 Practice Exercises with Answers**

Select the correct option for each of the 10 Arithmetic Progression exercises below.

:::practice-mcq arithmetic-progression|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | 44 | \`a = 2, d = 3 ⇒ a₁₅ = 2 + 14 × 3 = 44\`. |
| 2 | 1920 | \`a = 6, d = 4, n = 30 ⇒ S₃₀ = 15(12 + 29 × 4) = 15 × 128 = 1920\`. |
| 3 | 25th term | \`7 + (n − 1)6 = 151 ⇒ (n − 1)6 = 144 ⇒ n = 25\`. |
| 4 | 1275 | \`50 × 51 / 2 = 25 × 51 = 1275\`. |
| 5 | 400 | Sum of first *n* odd natural numbers = \`n² = 20² = 400\`. |
| 6 | a = 6, d = 3 | \`a + 2d = 12\` and \`a + 6d = 24 ⇒ 4d = 12 ⇒ d = 3, a = 6\`. |
| 7 | 8, 13, 18, 23 | \`d = (28 − 3)/(4 + 1) = 5\`, giving 8, 13, 18, 23. |
| 8 | 1683 | Multiples 3 to 99 gives \`n = 33\`; \`S = (33/2)(3 + 99) = 33 × 51 = 1683\`. |
| 9 | 51 | \`A = 4, B = −1 ⇒ d = 8, a = 3\`, so \`aₙ = 8n − 5 ⇒ a₇ = 51\`. |
| 10 | 5, 7, 9 | \`3a = 21 ⇒ a = 7\`; \`7(49 − d²) = 315 ⇒ d² = 4 ⇒ d = ±2\`, giving 5, 7, 9. |
:::

**END OF STUDY MATERIAL**`,
  },
  {
    id: 'ratio-and-proportion',
    unitId: 'unit-4',
    partLabel: 'Unit 4 · Quantitative Aptitude, Advanced Problems I',
    number: 4,
    title: '4. Ratio and Proportion',
    shortTitle: 'Ratio & Proportion',
    difficulty: 'Placement Core',
    subtopics: [
      makeSubTopic('4.1 Introduction to Ratio and Proportion'),
      makeSubTopic('4.2 Meaning of Ratio'),
      makeSubTopic('4.3 Antecedent and Consequent'),
      makeSubTopic('4.4 Simplest Form of a Ratio'),
      makeSubTopic('4.5 Equivalent Ratios'),
      makeSubTopic('4.6 Comparison of Ratios'),
      makeSubTopic('4.7 Ratio of Three or More Quantities'),
      makeSubTopic('4.8 Division of a Quantity in a Given Ratio'),
      makeSubTopic('4.9 Compound Ratio'),
      makeSubTopic('4.10 Duplicate Ratio'),
      makeSubTopic('4.11 Triplicate Ratio'),
      makeSubTopic('4.12 Sub-Duplicate Ratio'),
      makeSubTopic('4.13 Sub-Triplicate Ratio'),
      makeSubTopic('4.14 Inverse Ratio'),
      makeSubTopic('4.15 Meaning of Proportion'),
      makeSubTopic('4.16 Terms of a Proportion'),
      makeSubTopic('4.17 Continued Proportion'),
      makeSubTopic('4.18 Fourth Proportional'),
      makeSubTopic('4.19 Third Proportional'),
      makeSubTopic('4.20 Mean Proportional'),
      makeSubTopic('4.21 Direct Proportion'),
      makeSubTopic('4.22 Inverse Proportion'),
      makeSubTopic('4.23 Direct and Inverse Variation'),
      makeSubTopic('4.24 Ratio and Proportion in Partnership'),
      makeSubTopic('4.25 Ratio and Proportion in Mixtures'),
      makeSubTopic('4.26 Ratio and Proportion in Ages'),
      makeSubTopic('4.27 Ratio and Proportion in Speed and Time'),
      makeSubTopic('4.28 Important Properties of Ratio and Proportion'),
      makeSubTopic('4.29 Applications of Ratio and Proportion'),
      makeSubTopic('4.30 Important Principles of Ratio and Proportion'),
      makeSubTopic('4.31 Important Formulas & Golden Rule'),
      makeSubTopic('4.32 Shortcut Techniques and Tricks'),
      makeSubTopic('4.33 Seven Solved Scenario-Based Examples'),
      makeSubTopic('4.34 Common Mistakes and Tips'),
      makeSubTopic('4.35 Advanced Placement Practice Questions'),
      makeSubTopic('4.36 Practice Exercises with Answers'),
    ],
    markdown: `## **4. Ratio and Proportion**

Ratio and Proportion ties together multiplicative comparisons, unit alignment, direct and inverse variation, partnerships, mixtures, age shifts, and algebraic ratio transforms used across placement aptitude sections.

### **4.1 Introduction to Ratio and Proportion**

Ratio and Proportion are fundamental concepts in Quantitative Aptitude that deal with comparing quantities and establishing mathematical relationships between them.

These concepts are widely used in mathematics, business, finance, engineering, statistics, mixtures, partnership calculations, resource distribution, and everyday decision-making. A **Ratio** represents the relative comparison between two or more quantities of the same kind, while a **Proportion** establishes equality between two ratios. They are especially important in advanced aptitude problems involving direct variation, inverse variation, partnerships, mixtures, ages, and combined ratios.

### **4.2 Meaning of Ratio**

A **Ratio** is a mathematical comparison between two quantities of the same kind, indicating how many times one quantity compares with another (written with a colon symbol or as a fraction with nonzero denominator):

\\[ a : b = \\frac{a}{b} \\qquad (b \\neq 0) \\]

A ratio does not state the actual magnitudes individually; it expresses their relative relationship, so both quantities must be measured in compatible units.

### **4.3 Antecedent and Consequent**

Every two-term ratio \\(a : b\\) consists of two ordered components:

#### **A. Antecedent**

The **Antecedent** is the first term (\\(a\\)) of a ratio, representing the quantity being compared with another quantity.

#### **B. Consequent**

The **Consequent** is the second term (\\(b\\)) of a ratio, representing the reference quantity against which the antecedent is compared. Order matters: reversing antecedent and consequent changes the ratio from \\(a:b\\) to \\(b:a\\).

### **4.4 Simplest Form of a Ratio**

The **Simplest Form** of a ratio is obtained by dividing all its terms by their Highest Common Factor (HCF) until the terms share no common factor other than 1. Simplifying a ratio preserves the exact relative relationship between the quantities.

### **4.5 Equivalent Ratios**

**Equivalent Ratios** are ratios with different numerical terms that represent the exact same proportional relationship, obtained by multiplying or dividing every term of a ratio by the same non-zero number (for example, \\(2:3 = 4:6 = 10:15\\)).

### **4.6 Comparison of Ratios**

Different ratios may be compared cleanly by converting them into equivalent fractions with a common denominator or decimal values (or cross-multiplying positive terms: \\(\\frac{a}{b} > \\frac{c}{d} \\iff ad > bc\\)). Ensure all compared quantities share identical units first.

### **4.7 Ratio of Three or More Quantities**

A multi-term ratio \\(a : b : c\\) compares three or more compatible quantities at once. Divide all terms by their common HCF to simplify, and sum all ratio parts (\\(a + b + c\\)) to find total proportional units when linking two ratios (e.g., matching the common variable in \\(A:B\\) and \\(B:C\\)).

### **4.8 Division of a Quantity in a Given Ratio**

To distribute a total quantity \\(N\\) according to ratio \\(a : b : c\\):

1. Compute the sum of parts: \\(S = a + b + c\\).
2. Find the value of one proportional part: \\(\\frac{N}{a + b + c}\\).
3. Multiply each ratio term by one part to obtain individual shares:

\\[ \\text{Shares} = \\frac{Na}{a + b + c}, \\quad \\frac{Nb}{a + b + c}, \\quad \\frac{Nc}{a + b + c} \\]

### **4.9 Compound Ratio**

A **Compound Ratio** is obtained by multiplying the corresponding terms of two or more ratios together. For ratios \\(a:b\\) and \\(c:d\\):

\\[ \\text{Compound Ratio} = ac : bd \\]

### **4.10 Duplicate Ratio**

A **Duplicate Ratio** is formed by squaring both terms of a given ratio \\(a : b\\):

\\[ \\text{Duplicate Ratio} = a^2 : b^2 \\]

### **4.11 Triplicate Ratio**

A **Triplicate Ratio** is formed by cubing both terms of a given ratio \\(a : b\\):

\\[ \\text{Triplicate Ratio} = a^3 : b^3 \\]

### **4.12 Sub-Duplicate Ratio**

A **Sub-Duplicate Ratio** is formed by taking the square roots of both terms of a given ratio \\(a : b\\):

\\[ \\text{Sub-Duplicate Ratio} = \\sqrt{a} : \\sqrt{b} \\]

### **4.13 Sub-Triplicate Ratio**

A **Sub-Triplicate Ratio** is formed by taking the cube roots of both terms of a given ratio \\(a : b\\):

\\[ \\text{Sub-Triplicate Ratio} = \\sqrt[3]{a} : \\sqrt[3]{b} \\]

### **4.14 Inverse Ratio**

An **Inverse Ratio** is obtained by interchanging the terms of a given ratio (the reciprocal relationship). For \\(a : b\\), the inverse ratio is:

\\[ b : a \\]

### **4.15 Meaning of Proportion**

**Proportion** establishes the equality of two ratios. Four quantities \\(a, b, c, d\\) are in proportion when:

\\[ a : b = c : d \\qquad \\iff \\qquad \\frac{a}{b} = \\frac{c}{d} \\]

Proportion enables finding unknown quantities whenever a consistent multiplicative relationship links two pairs of values.

### **4.16 Terms of a Proportion**

In the proportion \\(a : b = c : d\\):

- **First & Fourth Terms (\\(a, d\\)):** Called **Extremes**.
- **Second & Third Terms (\\(b, c\\)):** Called **Means**.

By the fundamental cross-multiplication property of proportion, the product of the extremes equals the product of the means:

\\[ a \\times d = b \\times c \\]

### **4.17 Continued Proportion**

Three quantities \\(a, b, c\\) are in **Continued Proportion** when the ratio of the first to the second equals the ratio of the second to the third:

\\[ a : b = b : c \\qquad \\implies \\qquad b^2 = ac \\qquad \\implies \\qquad \\text{Mean Proportional} = \\sqrt{ac} \\]

Here \\(b\\) is the **Mean Proportional** between \\(a\\) and \\(c\\).

### **4.18 Fourth Proportional**

If \\(a, b, c\\) are the first three quantities of a proportion \\(a : b = c : x\\), then the fourth proportional \\(x\\) is:

\\[ x = \\frac{bc}{a} \\]

### **4.19 Third Proportional**

The **Third Proportional** to two quantities \\(a\\) and \\(b\\) is the value \\(c\\) satisfying continued proportion \\(a : b = b : c\\):

\\[ c = \\frac{b^2}{a} \\]

### **4.20 Mean Proportional**

The **Mean Proportional** (also known as the **Geometric Mean**) between two positive quantities \\(a\\) and \\(b\\) forms a continued proportion \\(a : m = m : b\\):

\\[ \\text{Mean Proportional} = \\sqrt{ab} \\]

### **4.21 Direct Proportion**

In **Direct Proportion**, an increase in one quantity causes a proportional increase in the other (and a decrease causes a proportional decrease), keeping their ratio constant:

\\[ y \\propto x \\qquad \\implies \\qquad y = kx \\qquad \\text{or} \\qquad \\frac{x_1}{y_1} = \\frac{x_2}{y_2} \\]

Where \\(k\\) is the constant of proportionality (used in fixed rates, constant-speed distances, wages, and proportional consumption).

### **4.22 Inverse Proportion**

In **Inverse Proportion**, an increase in one quantity causes a proportional decrease in the other (and vice versa), keeping their product constant:

\\[ y \\propto \\frac{1}{x} \\qquad \\implies \\qquad xy = k \\qquad \\text{or} \\qquad x_1 y_1 = x_2 y_2 \\]

This governs workers vs. days for a fixed job, and speed vs. travel time over a fixed distance.

### **4.23 Direct and Inverse Variation**

Variation captures how one changing quantity responds to another:

- **Direct Variation** maintains a **constant ratio** (\\(\\frac{y}{x} = k\\)).
- **Inverse Variation** maintains a **constant product** (\\(xy = k\\)).

Checking "direct or inverse?" before setting up an equation prevents swapped numerators and denominators in work, speed, and pipe problems.

### **4.24 Ratio and Proportion in Partnership**

In partnership problems, profits or losses are shared proportionally to each partner's invested capital and investment duration:

\\[ \\text{Profit-Sharing Ratio} = \\text{Capital} \\times \\text{Time} \\]

When all partners invest for the same duration, profits divide directly in the capital ratio; when investments or durations vary, compare each partner's \\(\\text{Capital} \\times \\text{Time}\\) product.

### **4.25 Ratio and Proportion in Mixtures**

Mixture problems combine two or more ingredients in specified ratios. Ratio analysis determines ingredient amounts, final concentrations after dilution or addition, and replacement steps—always tracking the ingredient whose absolute quantity stays unchanged.

### **4.26 Ratio and Proportion in Ages**

Age problems frequently use ratios across present, past, and future references. Because adding the same years to two people changes their ratio while preserving their age difference, always tie each ratio to its exact time period before converting to algebraic equations.

### **4.27 Ratio and Proportion in Speed and Time**

Ratio analysis streamlines motion comparisons without long arithmetic:

- **Fixed distance:** Speed and time follow the **inverse ratio** (\\(S_1 : S_2 \\iff T_2 : T_1\\)).
- **Fixed speed:** Distance and time follow the **direct ratio**.
- **Fixed time:** Distance and speed follow the **direct ratio**.

### **4.28 Important Properties of Ratio and Proportion**

If \\(\\frac{a}{b} = \\frac{c}{d}\\) (with non-zero denominators), five standard proportion transforms hold:

#### **A. Invertendo**

Taking reciprocals preserves equality:

\\[ \\frac{b}{a} = \\frac{d}{c} \\]

#### **B. Alternendo**

Interchanging the means preserves equality:

\\[ \\frac{a}{c} = \\frac{b}{d} \\]

#### **C. Componendo**

Adding 1 to both sides yields:

\\[ \\frac{a + b}{b} = \\frac{c + d}{d} \\]

#### **D. Dividendo**

Subtracting 1 from both sides yields:

\\[ \\frac{a - b}{b} = \\frac{c - d}{d} \\]

#### **E. Componendo and Dividendo**

Dividing the componendo result by the dividendo result simplifies sum-difference ratio equations:

\\[ \\frac{a + b}{a - b} = \\frac{c + d}{c - d} \\]

### **4.29 Applications of Ratio and Proportion**

- **Business:** Profit distribution, partnerships, investment comparisons, and financial planning.
- **Engineering:** Scale drawings, proportions, measurements, and technical specifications.
- **Chemistry:** Concentration ratios in mixtures and chemical solutions.
- **Construction:** Scaling blueprint dimensions and maintaining structural proportions.
- **Finance:** Comparing incomes, expenditures, savings, and resource budgets.
- **Statistics:** Analysing relative distributions and population shares.
- **Education:** Quantitative aptitude and competitive placement assessments.

### **4.30 Important Principles of Ratio and Proportion**

- A ratio compares compatible quantities of the same kind, and term order (antecedent vs. consequent) strictly matters.
- Multiplying or dividing all ratio terms by the same non-zero number yields equivalent ratios without changing the proportion.
- In a proportion \\(a:b = c:d\\), the product of the extremes equals the product of the means (\\(ad = bc\\)).
- Compound ratios multiply corresponding terms; duplicate, triplicate, sub-duplicate, sub-triplicate, and inverse ratios transform terms systematically.
- Direct variation keeps a constant ratio (\\(y/x = k\\)), while inverse variation keeps a constant product (\\(xy = k\\)).
- Mean proportional is \\(\\sqrt{ab}\\); third proportional is \\(b^2/a\\); fourth proportional is \\(bc/a\\).
- Partnership sharing scales by \\(\\text{Capital} \\times \\text{Time}\\); mixture problems anchor around the unchanged ingredient.

### **4.31 Important Formulas & Golden Rule**

**Core Method:** Express quantities as ratio units (*ak*, *bk*), translate each condition into an equation, solve for *k* and the target value, and verify against every condition.

:::callout
Golden Rule: Always convert quantities to identical units before comparing. When chaining A:B and B:C, match B's unit value; when updating a mixture, lock the ingredient whose quantity does NOT change!
:::

| Concept | Formula |
| --- | --- |
| Ratio | \`a : b = a/b\` |
| Proportion | \`a : b = c : d ⇔ ad = bc\` |
| Mean proportional of *a* and *b* | \`√(ab)\` |
| Third proportional to *a* and *b* | \`b²/a\` |
| Fourth proportional to *a*, *b*, *c* | \`bc/a\` |
| Compounded ratio | \`(a : b) × (c : d) = ac : bd\` |
| Duplicate ratio of \`a : b\` | \`a² : b²\` |
| Triplicate ratio of \`a : b\` | \`a³ : b³\` |
| Sub-duplicate ratio | \`√a : √b\` |
| Componendo | \`a/b = c/d ⇒ (a + b)/b = (c + d)/d\` |
| Dividendo | \`a/b = c/d ⇒ (a − b)/b = (c − d)/d\` |
| Componendo-dividendo | \`a/b = c/d ⇒ (a + b)/(a − b) = (c + d)/(c − d)\` |
| Dividing *N* in ratio \`a : b : c\` | Shares = \`Na/(a+b+c), Nb/(a+b+c), Nc/(a+b+c)\` |
| Direct variation | \`x₁/y₁ = x₂/y₂\` |
| Inverse variation | \`x₁ × y₁ = x₂ × y₂\` |
| Ratio of \`a:b\` and \`b:c\` combined | \`a : b : c\` (make the *b* value equal) |
| Mixture, adding *x* to \`a : b\` to get \`c : d\` | \`(a + x)/b = c/d\` (when only the first term changes) |
| Equal quantities from mixtures | Compare the ratio of each ingredient in total |

### **4.32 Shortcut Techniques and Tricks**

1. **Ratio-unit method.** Write the quantities as *ak* and *bk*. This reduces two unknowns to one.
2. **Linking ratios.** For \`A : B = 2 : 3\` and \`B : C = 4 : 5\`, multiply the first by 4 and the second by 3: \`A : B : C = 8 : 12 : 15\`.
3. **Cross-multiplication.** Solve \`a : b = c : d\` by \`ad = bc\`.
4. **Componendo-dividendo.** Use it when the equation has the form \`(x + y)/(x − y) = number\`.
5. **Unchanged quantity.** If one quantity does not change while the ratio shifts, make that quantity's units equal in both ratios.
6. **Difference method.** If the ratio is \`a : b\` and the difference is *d*, one unit = \`d ÷ (a − b)\`.
7. **Sum method.** If the ratio is \`a : b\` and the total is *S*, one unit = \`S ÷ (a + b)\`.
8. **Inverse ratio for work, speed and time.** For a fixed total, a quantity in ratio \`a : b\` needs time in ratio \`b : a\`.
9. **Mean proportional check.** If *b* is the mean proportional of *a* and *c*, then \`b² = ac\`.
10. **Using options.** Test options against the given ratio conditions when the equations are heavy.

### **4.33 Seven Solved Scenario-Based Examples**

#### **Example 1: Dividing an Amount**

₹7,200 is divided among A, B and C in the ratio \`2 : 3 : 4\`. Find each share.

- Total units = \`2 + 3 + 4 = 9\`
- One unit = \`7200 ÷ 9 = ₹800\`
- A = \`2 × 800\` = **₹1,600**, B = \`3 × 800\` = **₹2,400**, C = \`4 × 800\` = **₹3,200**
- Check: \`1600 + 2400 + 3200 = 7200\` ✓

#### **Example 2: Linking Two Ratios**

\`A : B = 2 : 3\` and \`B : C = 4 : 5\`. Find \`A : B : C\` and the value of A if C = 150.

- Make B equal in both ratios (LCM of 3 and 4 = 12).
- \`A : B = 2 : 3 = 8 : 12\` and \`B : C = 4 : 5 = 12 : 15\`
- So \`A : B : C\` = **8 : 12 : 15**
- C = 15 units = 150, so one unit = 10
- **A = 80**

#### **Example 3: Ratio After Adding a Number**

What number must be added to each of 6, 15, 20 and 43 so that the resulting numbers are in proportion?

- Let the number be *x*. Then \`(6 + x) : (15 + x) = (20 + x) : (43 + x)\`
- \`(6 + x)(43 + x) = (15 + x)(20 + x)\`
- \`258 + 49x + x² = 300 + 35x + x²\`
- \`14x = 42\`, so **x = 3**
- Check: \`9 : 18 = 1 : 2\` and \`23 : 46 = 1 : 2\` ✓

#### **Example 4: Ratio of Ages and Money**

The ratio of the incomes of two people is \`5 : 4\` and the ratio of their expenditures is \`3 : 2\`. Each saves ₹1,600. Find their incomes.

- Incomes: *5x* and *4x*. Expenditures: *3y* and *2y*.
- \`5x − 3y = 1600\` and \`4x − 2y = 1600\`
- From the second, \`y = 2x − 800\`
- Substitute: \`5x − 3(2x − 800) = 1600\`, so \`−x + 2400 = 1600\`, giving \`x = 800\`
- Incomes: \`5 × 800\` = **₹4,000** and \`4 × 800\` = **₹3,200**
- Check: expenditures = *3y* and *2y* with *y = 800* (₹2,400 and ₹1,600); savings are ₹1,600 each ✓

#### **Example 5: Mixture Problem**

A mixture of 70 litres contains milk and water in the ratio \`5 : 2\`. How much water must be added to make the ratio \`5 : 3\`?

- Milk = \`70 × 5/7 = 50 L\` and water = \`20 L\`
- Milk stays 50 L. For ratio \`5 : 3\`, water should be \`50 × 3/5 = 30 L\`
- Water to add = \`30 − 20\` = **10 litres**
- Check: \`50 : 30 = 5 : 3\` ✓

#### **Example 6: Inverse Proportion**

12 workers complete a job in 18 days. How many workers are needed to complete the same job in 8 days?

- Workers and days are inversely proportional: \`12 × 18 = w × 8\`
- \`w = 216 ÷ 8\` = **27 workers**
- Check: \`27 × 8 = 216 = 12 × 18\` ✓

#### **Example 7: Componendo-Dividendo**

If \`(x + y)/(x − y) = 7/3\`, find \`x : y\`.

- Apply componendo-dividendo: \`x/y = (7 + 3)/(7 − 3) = 10/4\`
- **x : y = 5 : 2**
- Check: with *x = 5* and *y = 2*, \`(5 + 2)/(5 − 2) = 7/3\` ✓

### **4.34 Common Mistakes and Tips**

#### **Common Mistakes**

- Writing the ratio in the wrong order.
- Comparing quantities with different units (for example metres and centimetres).
- Adding the same number to both terms and expecting the ratio to stay the same.
- Forgetting to make the common term equal when combining ratios.
- Using direct proportion where the relationship is inverse (workers and days, speed and time).
- Treating the total of the ratio as a quantity (taking \`2 + 3 = 5\` as the amount instead of the number of units).
- Applying componendo-dividendo with the signs reversed.

#### **Tips**

- Always find the value of one unit first.
- Convert to the same unit before forming a ratio.
- In mixture problems, track the quantity that stays unchanged.
- Check the final answer by recomputing the ratio.
- Ask "direct or inverse?" before setting up any proportion.

### **4.35 Advanced Placement Practice Questions**

Choose the best option for each placement question and check your answer immediately or reveal the answer key below.

:::practice-mcq ratio-and-proportion|Advanced Placement

:::spoiler Show Answer Key & Explanations (Q1–Q6)
| Q | Answer | Explanation |
| --- | --- | --- |
| 1 | (a) ₹6,000 | \`(3k + 2000)/(5k + 2000) = 2/3 ⇒ 9k + 6000 = 10k + 4000 ⇒ k = 2000 ⇒ A = ₹6,000\`. |
| 2 | (a) 5 : 12 | \`A : B : C = 15 : 20 : 24\` and \`C : D = 24 : 36 ⇒ A : D = 15 : 36 = 5 : 12\`. |
| 3 | (b) 12 | Mean proportional = \`√(9 × 16) = √144 = 12\`. |
| 4 | (c) 120 | Value per unit = \`3×1 + 4×0.5 + 8×0.25 = ₹7\`; \`210 ÷ 7 = 30 units\`; 50p coins = \`4 × 30 = 120\`. |
| 5 | (c) 140 | Boys = *7k*, girls = *5k*. \`7k/(5k + 20) = 7/6 ⇒ 6k = 5k + 20 ⇒ k = 20 ⇒ Boys = 140\`. |
| 6 | (b) 18 : 7 | Milk = \`2(3/5) + 3(4/5) = 18/5\`; Water = \`2(2/5) + 3(1/5) = 7/5\`; Ratio = \`18 : 7\`. |
:::

### **4.36 Practice Exercises with Answers**

Select the correct option for each of the 10 Ratio and Proportion exercises below.

:::practice-mcq ratio-and-proportion|Practice Exercises

:::spoiler Show Exercise Answer Key & Explanations (Q1–Q10)
| Q | Answer | Solution |
| --- | --- | --- |
| 1 | A = ₹280, B = ₹420, C = ₹560 | \`2 + 3 + 4 = 9 units = ₹1,260 ⇒ 1 unit = ₹140 ⇒ 280, 420, 560\`. |
| 2 | 27 | Fourth proportional = \`9 × 12 ÷ 4 = 27\`. |
| 3 | 81 | Third proportional = \`36² ÷ 16 = 1296 ÷ 16 = 81\`. |
| 4 | 6 : 8 : 9 | \`a : b = 3 : 4 = 6 : 8\` and \`b : c = 8 : 9 ⇒ 6 : 8 : 9\`. |
| 5 | 15 and 25 | \`3 : 5\` shifts +2 units (+10) to \`5 : 7 ⇒ 1 unit = 5 ⇒ 15 and 25\`. |
| 6 | 24 : 35 | \`(2 × 4 × 9) : (3 × 5 × 7) = 72 : 105 = 24 : 35\`. |
| 7 | 3 : 2 | Componendo-dividendo: \`a/b = (5 + 1)/(5 − 1) = 6/4 = 3 : 2\`. |
| 8 | 10 litres | Milk = 30 L, water = 10 L; for \`3 : 2\`, water must be 20 L ⇒ add 10 litres. |
| 9 | 12 days | \`15 × 20 = 25 × d ⇒ d = 300 ÷ 25 = 12 days\`. |
| 10 | 30 | \`A : B : C = 10 : 15 : 24\` (49 units = 98 ⇒ 1 unit = 2); second = \`15 × 2 = 30\`. |
:::

**END OF STUDY MATERIAL**`,
  },
];

export const UNIT4_PRACTICE_QUESTIONS: MasteryPracticeQuestion[] = [
  // ── SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ────────────────
  {
    id: 4001,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q1',
    question:
      'The present ages of Rahul and Rohit are in the ratio 4:5. Six years ago, the ratio was 7:9. What is the sum of their present ages?',
    options: ['90', '99', '108', '117'],
    correctAnswer: 2,
    explanation:
      'Using k = n(d − c)/(ad − bc) = 6(9 − 7)/(4×9 − 5×7) = 12/1 = 12. Ages are 4×12 = 48 and 5×12 = 60, so their sum is 48 + 60 = 108.',
  },
  {
    id: 4002,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q2',
    question:
      "A father is 4 times as old as his son. Five years ago he was 9 times as old. After how many years will the father be exactly twice the son's age?",
    options: ['12', '14', '16', '18'],
    correctAnswer: 2,
    explanation:
      'Let son = S, father = 4S. Five years ago: 4S − 5 = 9(S − 5) ⇒ 5S = 40 ⇒ S = 8, Father = 32. Solve 32 + x = 2(8 + x) ⇒ x = 16 years.',
  },
  {
    id: 4003,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q3',
    question:
      'The average age of a committee of 8 members is 36. A member aged 48 leaves and a new member joins, making the average 34. Find the age of the new member.',
    options: ['30', '32', '34', '36'],
    correctAnswer: 1,
    explanation:
      'Initial total = 8 × 36 = 288. After 48 leaves: 288 − 48 = 240. New total = 8 × 34 = 272. New member age = 272 − 240 = 32 years.',
  },
  {
    id: 4004,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q4',
    question:
      'A is twice as old as B. Four years ago, A was 3 times as old as B. After how many years will their ages be in the ratio 3:2?',
    options: ['4', '6', '8', '10'],
    correctAnswer: 2,
    explanation:
      'With A = 2B, four years ago 2B − 4 = 3(B − 4) ⇒ B = 8 and A = 16. Solving (16 + x)/(8 + x) = 3/2 gives 32 + 2x = 24 + 3x ⇒ x = 8 years.',
  },
  {
    id: 4005,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q5',
    question:
      'The sum of the ages of three siblings is 51. The eldest is twice the age of the youngest, and the middle one is 3 years older than the youngest. What will be the sum of the ages of the eldest and the middle sibling after 5 years?',
    options: ['44', '47', '49', '51'],
    correctAnswer: 2,
    explanation:
      'Let youngest = y. Then y + (y + 3) + 2y = 51 ⇒ 4y = 48 ⇒ y = 12. Middle = 15 and eldest = 24. After 5 years each adds 5, so sum = (24 + 5) + (15 + 5) = 49.',
  },
  {
    id: 4006,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Advanced Placement · Q6',
    question:
      "Five years ago, the ratio of a mother's age to her daughter's age was 7:2. Five years hence, it will be 9:4. Find the mother's present age.",
    options: ['35', '40', '45', '50'],
    correctAnswer: 1,
    explanation:
      'Five years ago ratio 7:2 and 5 years hence ratio 9:4 spans 10 years, with +2 units in both terms (2 units = 10 ⇒ 1 unit = 5). Mother 5 years ago = 7×5 = 35, so present age = 40.',
  },

  // ── SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ─────────────────────
  {
    id: 4007,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 1',
    question:
      'The sum of the present ages of A and B is 55. Five years ago, A was twice as old as B. Find their present ages.',
    options: [
      'A = 30, B = 25',
      'A = 35, B = 20',
      'A = 40, B = 15',
      'A = 32, B = 23',
    ],
    correctAnswer: 1,
    explanation:
      'A + B = 55 and A − 5 = 2(B − 5) ⇒ A = 2B − 5. Substituting gives 3B − 5 = 55 ⇒ 3B = 60 ⇒ B = 20 and A = 35.',
  },
  {
    id: 4008,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 2',
    question:
      'The ages of two persons are in the ratio 3:5. After 10 years, the ratio will be 2:3. Find their present ages.',
    options: ['24 and 40', '30 and 50', '27 and 45', '18 and 30'],
    correctAnswer: 1,
    explanation:
      'Let ages = 3k and 5k. (3k + 10)/(5k + 10) = 2/3 ⇒ 9k + 30 = 10k + 20 ⇒ k = 10. Present ages are 30 and 50.',
  },
  {
    id: 4009,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 3',
    question:
      'The average age of 6 persons is 30. A person aged 44 joins them. Find the new average.',
    options: ['31 years', '32 years', '33 years', '34 years'],
    correctAnswer: 1,
    explanation:
      'Total of 6 persons = 6 × 30 = 180. With 44 added, new total = 224 across 7 persons ⇒ 224 ÷ 7 = 32 years.',
  },
  {
    id: 4010,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 4',
    question:
      'A father is 30 years older than his son. After 5 years, the father will be 3 times as old as the son. Find their present ages.',
    options: [
      'Son = 8, Father = 38',
      'Son = 10, Father = 40',
      'Son = 12, Father = 42',
      'Son = 15, Father = 45',
    ],
    correctAnswer: 1,
    explanation:
      'Father = S + 30. After 5 years: S + 35 = 3(S + 5) = 3S + 15 ⇒ 2S = 20 ⇒ Son = 10 and Father = 40.',
  },
  {
    id: 4011,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 5',
    question:
      "The ages of two sisters are in the ratio 5:7, and the difference is 8 years. Find the elder's age after 6 years.",
    options: ['28 years', '32 years', '34 years', '36 years'],
    correctAnswer: 2,
    explanation:
      'Difference of 7k − 5k = 2k = 8 ⇒ k = 4. Present ages are 20 and 28. Elder sister after 6 years = 28 + 6 = 34 years.',
  },
  {
    id: 4012,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 6',
    question:
      'A is 5 years older than B. Eight years ago, A was twice as old as B. Find their present ages.',
    options: [
      'A = 18, B = 13',
      'A = 20, B = 15',
      'A = 16, B = 11',
      'A = 22, B = 17',
    ],
    correctAnswer: 0,
    explanation:
      'A = B + 5. Eight years ago: (B + 5) − 8 = 2(B − 8) ⇒ B − 3 = 2B − 16 ⇒ B = 13 and A = 18.',
  },
  {
    id: 4013,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 7',
    question:
      "The ages of P, Q, R are in the ratio 2:3:4, and their total is 90. Find R's age 10 years ago.",
    options: ['20 years', '25 years', '30 years', '40 years'],
    correctAnswer: 2,
    explanation:
      '2k + 3k + 4k = 9k = 90 ⇒ k = 10. R is 4×10 = 40 now, so 10 years ago R was 40 − 10 = 30 years.',
  },
  {
    id: 4014,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 8',
    question:
      "A father's age is 3 years more than 3 times his son's. Three years hence, the father will be 10 years more than twice the son's age. Find the father's present age.",
    options: ['30 years', '33 years', '36 years', '39 years'],
    correctAnswer: 1,
    explanation:
      'F = 3S + 3. Three years hence: (3S + 3) + 3 = 2(S + 3) + 10 ⇒ 3S + 6 = 2S + 16 ⇒ S = 10, so Father = 3(10) + 3 = 33 years.',
  },
  {
    id: 4015,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 9',
    question:
      'A is 3 times as old as B. After 15 years, A will be twice as old as B. Find their present ages.',
    options: [
      'B = 10, A = 30',
      'B = 12, A = 36',
      'B = 15, A = 45',
      'B = 18, A = 54',
    ],
    correctAnswer: 2,
    explanation:
      'Let B = x and A = 3x. After 15 years: 3x + 15 = 2(x + 15) ⇒ 3x + 15 = 2x + 30 ⇒ x = 15. Thus B = 15 and A = 45.',
  },
  {
    id: 4016,
    unitId: 'unit-4',
    topicId: 'problems-on-ages',
    topicNumber: 1,
    topicTag: 'Unit 4 · Practice Exercises · Ex 10',
    question:
      "The average age of 3 brothers is 20. When their sister joins, the average becomes 22. Find the sister's age.",
    options: ['24 years', '26 years', '28 years', '30 years'],
    correctAnswer: 2,
    explanation:
      'Sum of 3 brothers = 3 × 20 = 60. New total for 4 siblings = 4 × 22 = 88. Sister age = 88 − 60 = 28 years.',
  },

  // ── TOPIC 2 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 4017,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q1',
    question:
      'A car covers the first half of a journey at 40 km/h and the second half at 60 km/h. What is its average speed?',
    options: ['45 km/h', '48 km/h', '50 km/h', '52 km/h'],
    correctAnswer: 1,
    explanation:
      'For equal distances at speeds x and y, average speed = 2xy/(x + y) = (2 × 40 × 60)/(40 + 60) = 4800/100 = 48 km/h.',
  },
  {
    id: 4018,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q2',
    question:
      'Two trains of lengths 100 m and 150 m run in the same direction at 60 km/h and 40 km/h. The faster train overtakes the slower one completely. How long does this take?',
    options: ['36 s', '45 s', '54 s', '60 s'],
    correctAnswer: 1,
    explanation:
      'Total distance = 100 + 150 = 250 m. Relative speed = 60 − 40 = 20 km/h = 20 × 5/18 = 50/9 m/s. Time = 250 ÷ (50/9) = 45 s.',
  },
  {
    id: 4019,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q3',
    question:
      "A boat's speed in still water is 12 km/h and the stream's speed is 3 km/h. The boat goes to a place and comes back in 8 hours. How far is the place?",
    options: ['36 km', '40 km', '45 km', '48 km'],
    correctAnswer: 2,
    explanation:
      'Downstream = 12 + 3 = 15 km/h and upstream = 12 − 3 = 9 km/h. Solve D/15 + D/9 = 8 ⇒ 8D/45 = 8 ⇒ D = 45 km.',
  },
  {
    id: 4020,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q4',
    question:
      'Two runners start together from the same point of a circular track 400 m long, running in the same direction at 10 m/s and 6 m/s. After how many seconds will they meet for the first time?',
    options: ['80 s', '100 s', '120 s', '160 s'],
    correctAnswer: 1,
    explanation:
      'Running in the same direction, relative speed = 10 − 6 = 4 m/s. First meeting time = Track length ÷ Relative speed = 400 ÷ 4 = 100 s.',
  },
  {
    id: 4021,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q5',
    question:
      'A train running at 3/4 of its usual speed arrives 20 minutes late. What is its usual time for the journey?',
    options: ['40 min', '50 min', '60 min', '75 min'],
    correctAnswer: 2,
    explanation:
      'At 3/4 speed, new time = 4/3 of usual time. Extra time = 1/3 of usual time = 20 minutes ⇒ usual time = 60 minutes.',
  },
  {
    id: 4022,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Advanced Placement · Q6',
    question:
      'In a 100 m race, A beats B by 20 m or by 4 seconds. How long does A take to finish the race?',
    options: ['12 s', '16 s', '18 s', '20 s'],
    correctAnswer: 1,
    explanation:
      "B covers the remaining 20 m in 4 seconds, so B's speed = 5 m/s and B takes 100 ÷ 5 = 20 s. A finishes 4 s earlier in 20 − 4 = 16 s.",
  },

  // ── TOPIC 2 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 4023,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 1',
    question: 'Convert 72 km/h into m/s.',
    options: ['15 m/s', '18 m/s', '20 m/s', '24 m/s'],
    correctAnswer: 2,
    explanation: 'Multiply km/h by 5/18: 72 × (5/18) = 4 × 5 = 20 m/s.',
  },
  {
    id: 4024,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 2',
    question: 'A car travels at 90 km/h. How many metres does it cover in 1 minute?',
    options: ['1200 m', '1500 m', '1800 m', '900 m'],
    correctAnswer: 1,
    explanation:
      '90 km/h = 90 × (5/18) = 25 m/s. In 1 minute (60 seconds), distance covered = 25 × 60 = 1500 m.',
  },
  {
    id: 4025,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 3',
    question:
      'A person goes to the office at 12 km/h and returns at 8 km/h. Find the average speed.',
    options: ['10 km/h', '9.6 km/h', '9.2 km/h', '10.4 km/h'],
    correctAnswer: 1,
    explanation:
      'Using 2xy/(x + y) for equal distance: (2 × 12 × 8) ÷ (12 + 8) = 192 ÷ 20 = 9.6 km/h.',
  },
  {
    id: 4026,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 4',
    question:
      'A train 200 m long crosses a man walking at 6 km/h in the same direction in 20 seconds. Find the speed of the train in km/h.',
    options: ['36 km/h', '40 km/h', '42 km/h', '48 km/h'],
    correctAnswer: 2,
    explanation:
      'Relative speed = 200 ÷ 20 = 10 m/s = 10 × (18/5) = 36 km/h. Same direction: Train − 6 = 36 ⇒ Train = 42 km/h.',
  },
  {
    id: 4027,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 5',
    question:
      'A train 300 m long running at 72 km/h crosses a tunnel 700 m long. How long does it take?',
    options: ['35 seconds', '45 seconds', '50 seconds', '55 seconds'],
    correctAnswer: 2,
    explanation:
      'Total distance = 300 + 700 = 1000 m. Speed = 72 × 5/18 = 20 m/s. Time = 1000 ÷ 20 = 50 seconds.',
  },
  {
    id: 4028,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 6',
    question:
      'A boat with still-water speed 9 km/h and stream speed 3 km/h goes 36 km downstream. How long does it take?',
    options: ['2 hours', '3 hours', '4 hours', '6 hours'],
    correctAnswer: 1,
    explanation:
      'Downstream speed = u + v = 9 + 3 = 12 km/h. Time = 36 ÷ 12 = 3 hours.',
  },
  {
    id: 4029,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 7',
    question:
      'A man walking at 6 km/h reaches 10 minutes late. Walking at 8 km/h, he reaches 5 minutes early. Find the distance.',
    options: ['4 km', '5 km', '6 km', '8 km'],
    correctAnswer: 2,
    explanation:
      'Total time difference = 10 + 5 = 15 min = 1/4 h. D = [6 × 8 ÷ (8 − 6)] × (1/4) = 24 × 1/4 = 6 km.',
  },
  {
    id: 4030,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 8',
    question:
      'Two persons 20 km apart walk in the same direction at 12 km/h (behind) and 8 km/h (ahead). When will the first catch the second?',
    options: ['After 3 hours', 'After 4 hours', 'After 5 hours', 'After 6 hours'],
    correctAnswer: 2,
    explanation:
      'Relative speed in the same direction = 12 − 8 = 4 km/h. Catch-up time = 20 ÷ 4 = 5 hours.',
  },
  {
    id: 4031,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 9',
    question:
      'Two trains of 100 m each run in opposite directions at equal speeds and cross each other in 8 seconds. Find the speed of each in km/h.',
    options: ['36 km/h each', '40 km/h each', '45 km/h each', '50 km/h each'],
    correctAnswer: 2,
    explanation:
      'Total distance = 100 + 100 = 200 m. Relative speed (2S) = 200 ÷ 8 = 25 m/s = 90 km/h ⇒ each speed S = 45 km/h.',
  },
  {
    id: 4032,
    unitId: 'unit-4',
    topicId: 'speed-time-distance',
    topicNumber: 2,
    topicTag: 'Unit 4 · Practice Exercises · Ex 10',
    question:
      "A man rows 30 km upstream in 6 hours and 30 km downstream in 3 hours. Find his speed in still water and the stream's speed.",
    options: [
      'Still water = 7.5 km/h, stream = 2.5 km/h',
      'Still water = 8 km/h, stream = 2 km/h',
      'Still water = 7 km/h, stream = 3 km/h',
      'Still water = 6.5 km/h, stream = 2.5 km/h',
    ],
    correctAnswer: 0,
    explanation:
      'Upstream = 30 ÷ 6 = 5 km/h; downstream = 30 ÷ 3 = 10 km/h. Still water = (10 + 5)/2 = 7.5 km/h; stream = (10 − 5)/2 = 2.5 km/h.',
  },

  // ── TOPIC 3 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 4033,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q1',
    question:
      'The 4th term of an AP is 14 and the 9th term is 34. Find the 15th term.',
    options: ['54', '58', '62', '66'],
    correctAnswer: 1,
    explanation:
      'd = (34 − 14) ÷ (9 − 4) = 20 ÷ 5 = 4. Using a₁₅ = a₉ + 6d gives 34 + 6×4 = 34 + 24 = 58.',
  },
  {
    id: 4034,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q2',
    question: 'Find the sum of all two-digit numbers divisible by 4.',
    options: ['1080', '1188', '1200', '1296'],
    correctAnswer: 1,
    explanation:
      'First two-digit multiple = 12, last = 96. Number of terms n = (96 − 12)/4 + 1 = 22. Sum = (22/2)(12 + 96) = 11 × 108 = 1188.',
  },
  {
    id: 4035,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q3',
    question:
      'The sum of the first n terms of a sequence is Sₙ = 2n² + 3n. Find its 15th term.',
    options: ['57', '61', '65', '69'],
    correctAnswer: 1,
    explanation:
      'With Sₙ = 2n² + 3n (A = 2, B = 3), d = 2A = 4 and a = A + B = 5. Hence a₁₅ = 5 + 14×4 = 61 (also S₁₅ − S₁₄ = 495 − 434 = 61).',
  },
  {
    id: 4036,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q4',
    question: 'How many terms are there in the AP 3, 8, 13, ..., 198?',
    options: ['38', '39', '40', '41'],
    correctAnswer: 2,
    explanation:
      'Here a = 3, d = 5, and last term l = 198. n = (198 − 3)/5 + 1 = 195/5 + 1 = 39 + 1 = 40.',
  },
  {
    id: 4037,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q5',
    question:
      'How many terms of the AP 24, 20, 16, ... must be taken so that the sum is 72?',
    options: ['4 only', '9 only', '4 or 9', '6'],
    correctAnswer: 2,
    explanation:
      'Sₙ = (n/2)[48 − 4(n − 1)] = n(26 − 2n) = 72 ⇒ n² − 13n + 36 = 0 ⇒ (n − 4)(n − 9) = 0, so n = 4 or 9 (terms 5 to 9 are 8, 4, 0, −4, −8 summing to 0).',
  },
  {
    id: 4038,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Advanced Placement · Q6',
    question:
      'The sum of the first 10 terms of an AP is 100 and the sum of the first 20 terms is 400. Find the 30th term.',
    options: ['55', '57', '59', '61'],
    correctAnswer: 2,
    explanation:
      'S₁₀ = 5(2a + 9d) = 100 ⇒ 2a + 9d = 20, and S₂₀ = 10(2a + 19d) = 400 ⇒ 2a + 19d = 40. Subtracting gives 10d = 20 ⇒ d = 2 and a = 1, so a₃₀ = 1 + 29×2 = 59.',
  },

  // ── TOPIC 3 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 4039,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 1',
    question: 'Find the 15th term of the AP 2, 5, 8, 11, ...',
    options: ['41', '44', '47', '50'],
    correctAnswer: 1,
    explanation:
      'First term a = 2 and common difference d = 5 − 2 = 3. Thus a₁₅ = 2 + (15 − 1)×3 = 2 + 42 = 44.',
  },
  {
    id: 4040,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 2',
    question: 'Find the sum of the first 30 terms of 6, 10, 14, ...',
    options: ['1860', '1920', '1950', '2040'],
    correctAnswer: 1,
    explanation:
      'Here a = 6, d = 4, n = 30. S₃₀ = (30/2)[2(6) + 29(4)] = 15 × (12 + 116) = 15 × 128 = 1920.',
  },
  {
    id: 4041,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 3',
    question: 'Which term of the AP 7, 13, 19, ... is 151?',
    options: ['23rd term', '24th term', '25th term', '26th term'],
    correctAnswer: 2,
    explanation:
      'With a = 7 and d = 6, solve 7 + (n − 1)×6 = 151 ⇒ 6(n − 1) = 144 ⇒ n − 1 = 24 ⇒ n = 25 (25th term).',
  },
  {
    id: 4042,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 4',
    question: 'Find the sum of the first 50 natural numbers.',
    options: ['1225', '1250', '1275', '1325'],
    correctAnswer: 2,
    explanation:
      'Using Sₙ = n(n + 1)/2 for n = 50: 50 × 51 ÷ 2 = 25 × 51 = 1275.',
  },
  {
    id: 4043,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 5',
    question: 'Find the sum of the first 20 odd natural numbers.',
    options: ['380', '400', '420', '440'],
    correctAnswer: 1,
    explanation:
      'The sum of the first n odd natural numbers is always n². For n = 20, 20² = 400.',
  },
  {
    id: 4044,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 6',
    question: 'The 3rd term of an AP is 12 and the 7th term is 24. Find a and d.',
    options: ['a = 6, d = 3', 'a = 4, d = 4', 'a = 8, d = 2', 'a = 3, d = 4'],
    correctAnswer: 0,
    explanation:
      'a + 2d = 12 and a + 6d = 24 ⇒ 4d = 12 ⇒ d = 3. Substituting back gives a = 12 − 6 = 6.',
  },
  {
    id: 4045,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 7',
    question: 'Insert 4 arithmetic means between 3 and 28.',
    options: [
      '7, 12, 17, 22',
      '8, 13, 18, 23',
      '9, 14, 19, 24',
      '6, 12, 18, 24',
    ],
    correctAnswer: 1,
    explanation:
      'Common difference d = (b − a)/(k + 1) = (28 − 3)/(4 + 1) = 25/5 = 5. Adding 5 successively from 3 gives 8, 13, 18, 23.',
  },
  {
    id: 4046,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 8',
    question: 'Find the sum of all multiples of 3 between 1 and 100.',
    options: ['1583', '1650', '1683', '1716'],
    correctAnswer: 2,
    explanation:
      'Multiples run from 3 to 99 with n = (99 − 3)/3 + 1 = 33. Sum = (33/2)(3 + 99) = 33 × 51 = 1683.',
  },
  {
    id: 4047,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 9',
    question: 'The sum of n terms of a sequence is Sₙ = 4n² − n. Find its 7th term.',
    options: ['47', '51', '55', '59'],
    correctAnswer: 1,
    explanation:
      'With Sₙ = 4n² − n (A = 4, B = −1), d = 8 and a = 3 so aₙ = 8n − 5. Thus a₇ = 8(7) − 5 = 51 (check: S₇ − S₆ = 189 − 138 = 51).',
  },
  {
    id: 4048,
    unitId: 'unit-4',
    topicId: 'arithmetic-progression',
    topicNumber: 3,
    topicTag: 'Unit 4 · Practice Exercises · Ex 10',
    question:
      'Three numbers in AP have a sum of 21 and a product of 315. Find them.',
    options: ['3, 7, 11', '5, 7, 9', '6, 7, 8', '4, 7, 10'],
    correctAnswer: 1,
    explanation:
      'Let the terms be a − d, a, a + d. Sum = 3a = 21 ⇒ a = 7. Product 7(49 − d²) = 315 ⇒ 49 − d² = 45 ⇒ d = ±2, giving 5, 7, 9.',
  },

  // ── TOPIC 4 · SECTION 6: ADVANCED PLACEMENT PRACTICE QUESTIONS (Q1–Q6) ─────
  {
    id: 4049,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q1',
    question:
      "The ratio of A's and B's salaries is 3 : 5. If each receives a raise of ₹2,000, the ratio becomes 2 : 3. Find A's original salary.",
    options: ['₹6,000', '₹8,000', '₹10,000', '₹12,000'],
    correctAnswer: 0,
    explanation:
      '(3k + 2000)/(5k + 2000) = 2/3 ⇒ 9k + 6000 = 10k + 4000 ⇒ k = 2000. Therefore A’s original salary = 3 × 2000 = ₹6,000.',
  },
  {
    id: 4050,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q2',
    question: 'A : B = 3 : 4, B : C = 5 : 6 and C : D = 2 : 3. Find A : D.',
    options: ['5 : 12', '5 : 8', '1 : 2', '3 : 8'],
    correctAnswer: 0,
    explanation:
      'Make B equal at 20: A : B : C = 15 : 20 : 24. Then C : D = 2 : 3 = 24 : 36, so A : D = 15 : 36 = 5 : 12.',
  },
  {
    id: 4051,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q3',
    question: 'The mean proportional between 9 and 16 is:',
    options: ['11', '12', '12.5', '14'],
    correctAnswer: 1,
    explanation:
      'The mean proportional of a and b is √(ab) = √(9 × 16) = √144 = 12.',
  },
  {
    id: 4052,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q4',
    question:
      'A bag contains ₹1, 50 paise and 25 paise coins in the ratio 3 : 4 : 8. The total value is ₹210. How many 50 paise coins are there?',
    options: ['80', '100', '120', '160'],
    correctAnswer: 2,
    explanation:
      'Value per unit: 3 × ₹1 + 4 × ₹0.50 + 8 × ₹0.25 = 3 + 2 + 2 = ₹7 per unit. Units = 210 ÷ 7 = 30. Number of 50 paise coins = 4 × 30 = 120.',
  },
  {
    id: 4053,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q5',
    question:
      'In a school, the ratio of boys to girls is 7 : 5. If 20 more girls join, the ratio becomes 7 : 6. Find the original number of boys.',
    options: ['100', '120', '140', '160'],
    correctAnswer: 2,
    explanation:
      'Boys = 7k and girls = 5k. Since 7k/(5k + 20) = 7/6, adding 20 girls increases girls by 1 unit (k = 20). Original boys = 7 × 20 = 140.',
  },
  {
    id: 4054,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Advanced Placement · Q6',
    question:
      'Two vessels contain milk and water in the ratios 3 : 2 and 4 : 1. They are mixed in the ratio 2 : 3. Find the ratio of milk to water in the final mixture.',
    options: ['9 : 6', '18 : 7', '3 : 2', '9 : 4'],
    correctAnswer: 1,
    explanation:
      'Take 2 parts of the first (3/5 milk, 2/5 water) and 3 parts of the second (4/5 milk, 1/5 water). Milk = 6/5 + 12/5 = 18/5; Water = 4/5 + 3/5 = 7/5 ⇒ Ratio = 18 : 7.',
  },

  // ── TOPIC 4 · SECTION 7: PRACTICE EXERCISES WITH OPTIONS (Q1–Q10) ───────────
  {
    id: 4055,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 1',
    question: 'Divide ₹1,260 among A, B and C in the ratio 2 : 3 : 4.',
    options: [
      'A = ₹240, B = ₹360, C = ₹660',
      'A = ₹280, B = ₹420, C = ₹560',
      'A = ₹300, B = ₹420, C = ₹540',
      'A = ₹260, B = ₹400, C = ₹600',
    ],
    correctAnswer: 1,
    explanation:
      'Total units = 2 + 3 + 4 = 9. One unit = 1260 ÷ 9 = ₹140. Shares are A = ₹280, B = ₹420, C = ₹560.',
  },
  {
    id: 4056,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 2',
    question: 'Find the fourth proportional to 4, 9 and 12.',
    options: ['24', '27', '32', '36'],
    correctAnswer: 1,
    explanation:
      'Fourth proportional to a, b, c is (b × c) ÷ a = (9 × 12) ÷ 4 = 27.',
  },
  {
    id: 4057,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 3',
    question: 'Find the third proportional to 16 and 36.',
    options: ['64', '72', '81', '90'],
    correctAnswer: 2,
    explanation:
      'Third proportional to a and b is b² ÷ a = 36² ÷ 16 = 1296 ÷ 16 = 81.',
  },
  {
    id: 4058,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 4',
    question: 'If a : b = 3 : 4 and b : c = 8 : 9, find a : b : c.',
    options: ['3 : 4 : 9', '6 : 8 : 9', '6 : 9 : 8', '8 : 6 : 9'],
    correctAnswer: 1,
    explanation:
      'Scale a : b = 3 : 4 by 2 to match b = 8, giving a : b = 6 : 8 and b : c = 8 : 9 ⇒ a : b : c = 6 : 8 : 9.',
  },
  {
    id: 4059,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 5',
    question:
      'The ratio of two numbers is 3 : 5. If 10 is added to each, the ratio becomes 5 : 7. Find the numbers.',
    options: ['12 and 20', '15 and 25', '18 and 30', '21 and 35'],
    correctAnswer: 1,
    explanation:
      'Both terms grow from 3:5 to 5:7 (+2 units = +10 ⇒ 1 unit = 5). Numbers are 3×5 = 15 and 5×5 = 25.',
  },
  {
    id: 4060,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 6',
    question: 'Find the compounded ratio of 2 : 3, 4 : 5 and 9 : 7.',
    options: ['18 : 35', '24 : 35', '16 : 35', '24 : 25'],
    correctAnswer: 1,
    explanation:
      'Compounded ratio = (2 × 4 × 9) : (3 × 5 × 7) = 72 : 105 = 24 : 35.',
  },
  {
    id: 4061,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 7',
    question: 'If (a + b)/(a − b) = 5/1, find a : b.',
    options: ['2 : 1', '3 : 2', '5 : 3', '4 : 3'],
    correctAnswer: 1,
    explanation:
      'By componendo-dividendo, a/b = (5 + 1)/(5 − 1) = 6/4 = 3 : 2.',
  },
  {
    id: 4062,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 8',
    question:
      'A mixture of 40 litres has milk and water in the ratio 3 : 1. How much water should be added to make the ratio 3 : 2?',
    options: ['8 litres', '10 litres', '12 litres', '15 litres'],
    correctAnswer: 1,
    explanation:
      'Milk = 40 × 3/4 = 30 L, water = 10 L. Milk stays 30 L, so for 3 : 2 water needs to be 20 L ⇒ add 20 − 10 = 10 litres.',
  },
  {
    id: 4063,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 9',
    question:
      '15 men can finish a job in 20 days. How many days will 25 men take?',
    options: ['10 days', '12 days', '15 days', '16 days'],
    correctAnswer: 1,
    explanation:
      'Men and days vary inversely: 15 × 20 = 25 × d ⇒ d = 300 ÷ 25 = 12 days.',
  },
  {
    id: 4064,
    unitId: 'unit-4',
    topicId: 'ratio-and-proportion',
    topicNumber: 4,
    topicTag: 'Unit 4 · Practice Exercises · Ex 10',
    question:
      'The sum of three numbers is 98. The ratio of the first to the second is 2 : 3 and the second to the third is 5 : 8. Find the second number.',
    options: ['20', '25', '30', '48'],
    correctAnswer: 2,
    explanation:
      'Match second term at LCM(3, 5) = 15: A : B : C = 10 : 15 : 24 (sum = 49 units). Since 49 units = 98, 1 unit = 2 and the second number = 15 × 2 = 30.',
  },
];
