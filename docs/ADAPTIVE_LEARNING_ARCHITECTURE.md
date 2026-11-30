# CodeAssess — Week 4 Personalized Intelligent Learning Architecture

---

## 1. Concept Mastery Engine (`backend/src/services/ai/adaptive/conceptMasteryEngine.ts`)

- **Structured Concept Taxonomy (`CONCEPT_TAXONOMY`):** 16 normalized domain nodes across `Quantitative Aptitude`, `Logical Reasoning`, `Verbal Ability`, `Data Interpretation`, `Programming & DSA`, and `Core Computer Science`. Each node specifies `topicId`, `parentTopic`, `category`, `subtopics[]`, `difficulty`, `prerequisiteConcepts[]`, `targetSecondsPerQuestion`, and `learningObjectives[]`.
- **Transparent, Configurable Scoring Model (`DEFAULT_MASTERY_CONFIG`):**
  - `minAttemptsForFullConfidence = 5`, `recencyHalfLifeDays = 21`
  - Weights: `practiceWeight = 0.60`, `assessmentWeight = 0.25`, `consistencyWeight = 0.15`
  - Difficulty multipliers: `Easy = 0.85`, `Medium = 1.0`, `Hard = 1.2`
  - Incorporates real `AptitudePracticeAttempt`, `Submission`, `AssessmentResult` (including `sectionScoresJson`, `aptitudeScore`, `codingScore`, `timeTaken`), and `StudentLearningProgress`.
  - **Single-Attempt Safeguard:** `confidenceFactor = min(1, effectiveAttempts / 5)` prevents one lucky correct answer (`confidenceFactor = 0.20`) from claiming `MASTERED` status (`< 50` score, `DEVELOPING`).
  - **Recency Decay & Streak Penalty:** Applies `21`-day exponential half-life decay and penalizes consecutive repeated mistake streaks.

---

## 2. Weak-Topic Detection (`backend/src/services/ai/adaptive/weakTopicDetector.ts`)

Automatically classifies topics across 6 diagnostic signal rules and generates explicit human-readable `explanation` text:
1. `FREQUENTLY_INCORRECT`: `< 65%` accuracy across `>= 2` attempts (or initial incorrect attempt).
2. `REPEATED_MISTAKES`: `mistakesCount >= 2` or consecutive mistake streak `>= 2`.
3. `SLOW_SOLVING`: average solving duration `> 1.4 × targetSecondsPerQuestion`.
4. `FORGOTTEN_CONCEPT`: last practiced `>= 14` days ago.
5. `UNATTEMPTED_PREREQUISITE`: an unattempted or `< 55%` mastery prerequisite blocking a struggling dependent topic.
6. `NEEDS_REVISION`: moderate/strong topic exceeding `8+` days without spaced review.

---

## 3. Adaptive Practice & Answer Validation (`backend/src/services/ai/adaptive/adaptivePracticeEngine.ts`)

- **Dynamic Topic Allocation (`planAdaptiveDistribution`):** Allocates ~`55%` slots to prioritized weak/prerequisite topics, ~`30%` to moderate reinforcement, and ~`15%` to periodic spaced revision of strong topics (`Easy`/`Medium`/`Hard` adapted per mastery score, scaffolded solving time limits when slow speed is detected, `DETAILED_STEP_BY_STEP` / `BALANCED_WITH_HINTS` / `CONCISE_SHORTCUTS` explanation depth, and `1d`/`3d`/`7d`/`14d` SM-2-style revision intervals).
- **Verified Bank Priority + Strict Answer Validation Gate (`validatePracticeQuestion`):** Queries published `AptitudeQuestion` DB rows first; any deterministically generated supplement (`VALIDATED_SYNTHETIC`) must pass 4-distinct-option, explanation presence, and restricted `mathjs` verification expression checks (`rejectedUnvalidatedCount` tracked).

---

## 4. Personalized Study Planner (`backend/src/services/ai/adaptive/studyPlannerEngine.ts`)

Produces real-time synchronized plans driven by mastery & target companies:
- `dailyPlan` (budgeted strictly to `dailyStudyMinutes`, with explicit rationale per block)
- `weeklySchedule` (7-day progression including timed mock simulations and cumulative spaced revision)
- `revisionSchedule` (`DUE_NOW` / `UPCOMING` / `ON_TRACK` status per topic)
- `topicPriorities`, `mockTestRecommendations` (from pending DB `Assessment` rows + speed sprints), and `placementPreparationPlans` (TCS NQT, Infosys SP/DSE, Wipro & Accenture, Amazon SDE readiness %).

---

## 5. Backend Endpoints & Frontend Dashboard Integration

- **Authenticated Routes (`backend/src/routes/aiRoutes.ts` -> `aiController.ts`):**
  - `GET /api/ai/learning/intelligence` (`403` blocked for cross-student queries by `STUDENT` role)
  - `POST /api/ai/learning/practice/session`
  - `GET /api/ai/learning/study-plan`
- **Student UI (`StudentPerformance.tsx`, `StudentDashboard.tsx`, `AiTutorPage.tsx`):** Replaced previous static/hardcoded weak-topic and coding-mastery placeholders in `StudentPerformance.tsx` with live Concept Mastery, Subject-Wise Mastery charts, Accuracy & Time-Management trends, Weak-Topic root-cause explanations, Recommended Next Lesson, Daily Study Plan, and Interactive Personalized Adaptive Practice.
