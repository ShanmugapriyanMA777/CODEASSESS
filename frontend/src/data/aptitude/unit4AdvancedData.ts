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
      makeSubTopic('1. Concept Explanation'),
      makeSubTopic('2. Important Formulas'),
      makeSubTopic('3. Shortcut Techniques and Tricks'),
      makeSubTopic('4. Seven Solved Scenario-Based Examples'),
      makeSubTopic('5. Common Mistakes and Tips'),
      makeSubTopic('6. Advanced Placement Practice Questions'),
      makeSubTopic('7. Practice Exercises with Answers'),
    ],
    markdown: `:::pdf-hero
PROBLEMS ON AGES
Quantitative Aptitude · Advanced Problems I
Constant Difference • Past & Future Ratio Shifts • Group Averages • 7 Solved Scenarios • 16 Practice MCQs
:::

### **1. Concept Explanation**

Age problems describe the ages of two or more people at different points in time (past, present, future) and ask you to find unknown ages. Every problem rests on three facts:

1. **Everyone ages equally.** After *t* years, each person's age increases by exactly *t*.
2. **The age difference between two people never changes.**
3. **Ratios do not stay constant.** If the ratio is 3:4 now, it will not be 3:4 later, because the same number is added to both ages.

#### **METHOD**

1. Assume the unknown ages as variables (*x*, *y*) or as ratio units (*3k*, *4k*).
2. Convert each statement into an equation.
3. Solve and verify against every condition.

:::callout
Golden Rule: Time shifts add or subtract equally for every living person, so the difference between any two people's ages stays locked forever even while their ratio changes.
:::

### **2. Important Formulas**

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

### **3. Shortcut Techniques and Tricks**

1. **Ratio-unit method.** Write ages as *ak* and *bk*. This removes one variable.
2. **Difference method.** If the ratio is *a*:*b*, the difference of (*a* − *b*) units equals the actual age difference, so one unit = difference ÷ (*a* − *b*).
3. **Direct k formula.** Use the formula above when the present ratio and the ratio after or before *t* years are both given.
4. **Back-substitution.** With options, test them against the conditions, starting with the middle one.
5. **Total-age trick.** For groups, work with total age (average × number), not individual ages.
6. **"A is as much older than B as younger than C."** This means A is the average of B and C: *2A = B + C*.
7. **Group age shift.** For *m* people, total age rises by *m × t* over *t* years. Use this to find ages at an earlier time.

### **4. Seven Solved Scenario-Based Examples**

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

### **5. Common Mistakes and Tips**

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

### **6. Advanced Placement Practice Questions**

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

### **7. Practice Exercises with Answers**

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
      makeSubTopic('1. Concept Explanation'),
      makeSubTopic('2. Important Formulas'),
      makeSubTopic('3. Shortcut Techniques and Tricks'),
      makeSubTopic('4. Seven Solved Scenario-Based Examples'),
      makeSubTopic('5. Common Mistakes and Tips'),
      makeSubTopic('6. Advanced Placement Practice Questions'),
      makeSubTopic('7. Practice Exercises with Answers'),
    ],
    markdown: `:::pdf-hero
SPEED, TIME AND DISTANCE
Quantitative Aptitude · Advanced Problems I
Unit Conversion (5/18) • Relative Speed • Trains • Boats & Streams • Circular Tracks & Races
:::

### **1. Concept Explanation**

Speed, Time and Distance (STD) problems relate three quantities:

- **Speed** is how fast an object moves (distance covered per unit time).
- **Time** is how long the journey takes.
- **Distance** is the length of the path covered.

Their relationship is **Distance = Speed × Time**. Every STD problem uses this, directly or indirectly.

#### **KEY IDEAS**

1. **Constant distance:** speed and time are *inversely proportional*. If speed rises by a factor, time falls by the same factor.
2. **Constant time:** speed and distance are *directly proportional*.
3. **Constant speed:** distance and time are *directly proportional*.
4. **Relative speed:** when two objects move, their speed with respect to each other depends on direction. Add speeds for opposite directions and subtract for the same direction.
5. **Average speed** is always *total distance ÷ total time*, never the simple average of speeds (unless the times are equal).
6. **Trains, boats and circular tracks** are applications of the same formula with extra factors such as length, stream speed and track length.

#### **METHOD**

1. Convert all units to the same system (km/h with km, or m/s with m).
2. Identify what stays constant (distance, time or speed).
3. Apply the matching formula or ratio.
4. Verify the answer against the problem.

:::callout
Golden Rule: Never average two speeds with (x + y)/2 for equal distances — always use Total Distance ÷ Total Time = 2xy/(x + y), and convert km/h to m/s with ×5/18 before solving train lengths in metres.
:::

### **2. Important Formulas**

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

### **3. Shortcut Techniques and Tricks**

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

### **4. Seven Solved Scenario-Based Examples**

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

### **5. Common Mistakes and Tips**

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

### **6. Advanced Placement Practice Questions**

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

### **7. Practice Exercises with Answers**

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
      makeSubTopic('1. Concept Explanation'),
      makeSubTopic('2. Important Formulas'),
      makeSubTopic('3. Shortcut Techniques and Tricks'),
      makeSubTopic('4. Seven Solved Scenario-Based Examples'),
      makeSubTopic('5. Common Mistakes and Tips'),
      makeSubTopic('6. Advanced Placement Practice Questions'),
      makeSubTopic('7. Practice Exercises with Answers'),
    ],
    markdown: `:::pdf-hero
ARITHMETIC PROGRESSION (AP)
Quantitative Aptitude · Advanced Problems I
Constant Common Difference • nth Term & Sum • Symmetric Choice • Quadratic Sₙ Trick • Multiples
:::

### **1. Concept Explanation**

An **Arithmetic Progression (AP)** is a sequence in which the difference between any two consecutive terms is constant. This constant is the **common difference (d)**.

Example: \`5, 9, 13, 17, ...\` is an AP with first term *a* = 5 and *d* = 4.

#### **KEY IDEAS**

1. **Constant difference.** *d* = (any term) − (previous term).
2. **Increasing, decreasing or constant.** If *d > 0* the AP increases, if *d < 0* it decreases, and if *d = 0* all terms are equal.
3. **Linear nature.** The *n*th term is a linear expression in *n*, and the sum of *n* terms is a quadratic expression in *n*.
4. **Arithmetic mean.** Each term (except the first and last) is the average of the terms on either side of it.
5. **Equidistant terms.** The sum of two terms equally far from the two ends is always the same.
6. **Notation.** *a* = first term, *d* = common difference, *n* = number of terms, *l* = last term, *Sₙ* = sum of *n* terms.

#### **METHOD**

1. Identify *a*, *d* and *n* (or form two equations if they are not given directly).
2. Choose the right formula: *n*th term, sum, or number of terms.
3. Solve and verify by substituting back.

:::callout
Golden Rule: When Sₙ = An² + Bn, skip subtraction tricks — read d = 2A and a = A + B directly. When picking 3 numbers in AP with a given sum, always use (a − d), a, (a + d) so d cancels immediately!
:::

### **2. Important Formulas**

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

### **3. Shortcut Techniques and Tricks**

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

### **4. Seven Solved Scenario-Based Examples**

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

### **5. Common Mistakes and Tips**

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

### **6. Advanced Placement Practice Questions**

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

### **7. Practice Exercises with Answers**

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
      makeSubTopic('1. Concept Explanation'),
      makeSubTopic('2. Important Formulas'),
      makeSubTopic('3. Shortcut Techniques and Tricks'),
      makeSubTopic('4. Seven Solved Scenario-Based Examples'),
      makeSubTopic('5. Common Mistakes and Tips'),
      makeSubTopic('6. Advanced Placement Practice Questions'),
      makeSubTopic('7. Practice Exercises with Answers'),
    ],
    markdown: `:::pdf-hero
RATIO AND PROPORTION
Quantitative Aptitude · Advanced Problems I
Unit Alignment • Direct & Inverse Variation • Mean, Third & Fourth Proportionals • Componendo-Dividendo • Mixtures
:::

### **1. Concept Explanation**

A **ratio** compares two quantities of the same kind by division. The ratio of *a* to *b* is written \`a : b\` or \`a/b\` (with \`b ≠ 0\`). A **proportion** is an equation stating that two ratios are equal: \`a : b = c : d\`.

#### **KEY IDEAS**

1. **Order matters.** \`3 : 4\` is not the same as \`4 : 3\`.
2. **Units must match.** Convert both quantities to the same unit before forming a ratio.
3. **Equivalent ratios.** Multiplying or dividing both terms by the same non-zero number keeps the ratio unchanged.
4. **Ratio has no unit.** It is a pure number.
5. **Types of proportion:**
  - **Direct proportion:** if one quantity increases, the other increases in the same ratio (\`y = kx\`).
  - **Inverse proportion:** if one increases, the other decreases (\`xy = k\`).
  - **Continued proportion:** \`a : b = b : c\`, where *b* is the mean proportional between *a* and *c*.
6. **Compounded ratio:** the product of ratios. The compound of \`a : b\` and \`c : d\` is \`ac : bd\`.

#### **METHOD**

1. Express the quantities as ratio units (*ak*, *bk*).
2. Translate each condition into an equation.
3. Solve for *k* and then for the required quantity.
4. Verify against the original conditions.

:::callout
Golden Rule: Always convert quantities to identical units before comparing. When chaining A:B and B:C, match B's unit value; when updating a mixture, lock the ingredient whose quantity does NOT change!
:::

### **2. Important Formulas**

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

### **3. Shortcut Techniques and Tricks**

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

### **4. Seven Solved Scenario-Based Examples**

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

### **5. Common Mistakes and Tips**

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

### **6. Advanced Placement Practice Questions**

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

### **7. Practice Exercises with Answers**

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
