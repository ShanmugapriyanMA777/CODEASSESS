import { prisma } from '../../../prisma.js';
import { resolveStudentDetails } from '../../../controllers/assessmentController.js';

export type DifficultyBand = 'Easy' | 'Medium' | 'Hard';
export type MasteryStatus =
  | 'UNATTEMPTED'
  | 'NEEDS_ATTENTION'
  | 'DEVELOPING'
  | 'MODERATE'
  | 'STRONG'
  | 'MASTERED';

export interface ConceptTaxonomyNode {
  topicId: string;
  title: string;
  parentTopic: string;
  category: string;
  subtopics: string[];
  difficulty: DifficultyBand;
  prerequisiteConcepts: string[];
  targetSecondsPerQuestion: number;
  learningObjectives: string[];
  aliases: string[];
  routeLink: string;
}

export interface MasteryAlgorithmConfig {
  minAttemptsForFullConfidence: number;
  recencyHalfLifeDays: number;
  practiceWeight: number;
  assessmentWeight: number;
  consistencyWeight: number;
  difficultyMultipliers: Record<DifficultyBand, number>;
}

export const DEFAULT_MASTERY_CONFIG: MasteryAlgorithmConfig = {
  minAttemptsForFullConfidence: 5,
  recencyHalfLifeDays: 21,
  practiceWeight: 0.6,
  assessmentWeight: 0.25,
  consistencyWeight: 0.15,
  difficultyMultipliers: {
    Easy: 0.85,
    Medium: 1.0,
    Hard: 1.2,
  },
};

export const CONCEPT_TAXONOMY: ConceptTaxonomyNode[] = [
  {
    topicId: 'quant-percentages',
    title: 'Percentages & Fraction Equivalents',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['Fraction-to-Percent Table', 'Successive Percentage Change', 'Base Comparison', 'Population Growth'],
    difficulty: 'Easy',
    prerequisiteConcepts: [],
    targetSecondsPerQuestion: 45,
    learningObjectives: ['Convert common fractions instantly', 'Apply x + y + xy/100 formula accurately'],
    aliases: ['percentage', 'percentages', 'percent'],
    routeLink: '/student/aptitude/learn/quantitative',
  },
  {
    topicId: 'quant-profit-loss',
    title: 'Profit, Loss & Discount',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['CP/SP Margin Calculations', 'Marked Price & Successive Discount', 'Dishonest Dealers'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-percentages'],
    targetSecondsPerQuestion: 55,
    learningObjectives: ['Compute net profit/loss relative to Cost Price', 'Solve false-weight dealer problems'],
    aliases: ['profit', 'loss', 'discount', 'dishonest', 'marked price'],
    routeLink: '/student/aptitude/learn/quantitative',
  },
  {
    topicId: 'quant-ratios-mixtures',
    title: 'Ratios, Proportions & Mixtures',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['Ratio Scaling', 'Alligation Rule', 'Partnership Shares'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-percentages'],
    targetSecondsPerQuestion: 55,
    learningObjectives: ['Balance multi-variable ratios quickly', 'Apply Alligation cross-difference rule'],
    aliases: ['ratio', 'proportion', 'mixture', 'alligation', 'partnership'],
    routeLink: '/student/aptitude/learn/quantitative',
  },
  {
    topicId: 'quant-time-work',
    title: 'Time, Work, Pipes & Cisterns',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['LCM Total-Work Method', 'Man-Days Formula', 'Inlet & Outlet Pipes'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-ratios-mixtures'],
    targetSecondsPerQuestion: 60,
    learningObjectives: ['Use LCM units to avoid fraction errors', 'Model combined positive and negative pipe rates'],
    aliases: ['time and work', 'work', 'pipes', 'cisterns'],
    routeLink: '/student/aptitude/learn/quantitative',
  },
  {
    topicId: 'quant-speed-distance',
    title: 'Time, Speed, Distance & Trains',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['Average Speed Harmonic Mean', 'Relative Velocity', 'Train Crossing Platform', 'Boats & Streams'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-ratios-mixtures'],
    targetSecondsPerQuestion: 60,
    learningObjectives: ['Convert km/h <-> m/s using 5/18', 'Handle opposite vs same-direction relative motion'],
    aliases: ['speed', 'distance', 'train', 'trains', 'boats', 'streams'],
    routeLink: '/student/aptitude/learn/quantitative',
  },
  {
    topicId: 'quant-logarithms',
    title: 'Logarithms & Exponents',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['Product/Quotient/Power Laws', 'Change of Base', 'Logarithmic Equations'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-percentages'],
    targetSecondsPerQuestion: 50,
    learningObjectives: ['Rewrite exponential equations as logs cleanly', 'Apply change-of-base identity safely'],
    aliases: ['logarithm', 'logarithms', 'log', 'exponent'],
    routeLink: '/student/aptitude',
  },
  {
    topicId: 'quant-probability',
    title: 'Probability, P&C & Bayes Theorem',
    parentTopic: 'Quantitative Aptitude',
    category: 'Quantitative Aptitude',
    subtopics: ['Permutations & Combinations', 'Conditional Probability', "Bayes' Theorem"],
    difficulty: 'Hard',
    prerequisiteConcepts: ['quant-percentages', 'quant-ratios-mixtures'],
    targetSecondsPerQuestion: 70,
    learningObjectives: ['Distinguish ordered arrangements vs combinations', 'Calculate conditional posteriors accurately'],
    aliases: ['probability', 'permutation', 'combination', 'bayes', 'conditional probability'],
    routeLink: '/student/aptitude',
  },
  {
    topicId: 'logic-coding-decoding',
    title: 'Coding-Decoding & Series',
    parentTopic: 'Logical Reasoning',
    category: 'Logical Reasoning',
    subtopics: ['Letter Shifts (EJOTY)', 'Reverse Alphabet Positions', 'Number Series Differences'],
    difficulty: 'Easy',
    prerequisiteConcepts: [],
    targetSecondsPerQuestion: 45,
    learningObjectives: ['Decode positional shifts rapidly using EJOTY', 'Spot quadratic & alternating series diffs'],
    aliases: ['coding-decoding', 'coding decoding', 'series', 'number series', 'letter series'],
    routeLink: '/student/aptitude/logical-reasoning',
  },
  {
    topicId: 'logic-blood-directions',
    title: 'Blood Relations & Directional Sense',
    parentTopic: 'Logical Reasoning',
    category: 'Logical Reasoning',
    subtopics: ['Family Generation Trees', 'Coded Relations', 'Pythagorean Displacement'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['logic-coding-decoding'],
    targetSecondsPerQuestion: 55,
    learningObjectives: ['Draw unambiguous gender-coded family trees', 'Track Net N-S and E-W vector displacement'],
    aliases: ['blood relation', 'blood relations', 'direction', 'directional'],
    routeLink: '/student/aptitude/logical-reasoning',
  },
  {
    topicId: 'logic-syllogism-puzzles',
    title: 'Syllogisms, Seating & Puzzles',
    parentTopic: 'Logical Reasoning',
    category: 'Logical Reasoning',
    subtopics: ['Venn Diagram Possibility Cases', 'Circular & Linear Seating', 'Data Sufficiency'],
    difficulty: 'Hard',
    prerequisiteConcepts: ['logic-blood-directions'],
    targetSecondsPerQuestion: 75,
    learningObjectives: ['Avoid assuming unstated converse in syllogisms', 'Anchor fixed constraints before branching'],
    aliases: ['syllogism', 'seating', 'puzzle', 'puzzles', 'data sufficiency', 'deductive'],
    routeLink: '/student/aptitude/logical-reasoning',
  },
  {
    topicId: 'verbal-grammar',
    title: 'Grammar & Verbal Ability',
    parentTopic: 'Verbal Ability',
    category: 'Verbal Ability & Grammar',
    subtopics: ['Subject-Verb Agreement', 'Proximity Rules (Neither/Nor)', 'Error Spotting', 'Para Jumbles'],
    difficulty: 'Easy',
    prerequisiteConcepts: [],
    targetSecondsPerQuestion: 40,
    learningObjectives: ['Apply nearest-subject agreement on correlatives', 'Identify tense mismatch errors fast'],
    aliases: ['verbal', 'grammar', 'subject-verb', 'error spotting', 'tense', 'para jumble'],
    routeLink: '/student/aptitude/learn/verbal',
  },
  {
    topicId: 'di-charts',
    title: 'Data Interpretation (Charts & Tables)',
    parentTopic: 'Data Interpretation',
    category: 'Data Interpretation',
    subtopics: ['Pie Chart Degree-to-Percent', 'Bar/Line Growth Tables', 'Approximation Ratios'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['quant-percentages', 'quant-ratios-mixtures'],
    targetSecondsPerQuestion: 70,
    learningObjectives: ['Convert 360-deg pie slices to percentages rapidly', 'Approximate multi-year percentage growth'],
    aliases: ['data interpretation', 'pie chart', 'bar chart', 'table interpretation', 'caselet'],
    routeLink: '/student/aptitude/learn/data-interpretation',
  },
  {
    topicId: 'dsa-arrays-hashing',
    title: 'Arrays, Strings & Hashing',
    parentTopic: 'Programming & DSA',
    category: 'Programming & DSA',
    subtopics: ['Two Pointers', 'Sliding Window', 'Hash Map Complement Lookup'],
    difficulty: 'Easy',
    prerequisiteConcepts: [],
    targetSecondsPerQuestion: 120,
    learningObjectives: ['Reduce O(n^2) pair search to O(n) with Hash Maps', 'Handle duplicate and boundary indices cleanly'],
    aliases: ['arrays', 'strings', 'hashing', 'hash map', 'two sum', 'two pointers'],
    routeLink: '/student/practice',
  },
  {
    topicId: 'dsa-searching-sorting',
    title: 'Binary Search & Asymptotic Complexity',
    parentTopic: 'Programming & DSA',
    category: 'Programming & DSA',
    subtopics: ['Lower/Upper Bound Binary Search', 'Merge/Quick Sort', 'Big-O Analysis'],
    difficulty: 'Medium',
    prerequisiteConcepts: ['dsa-arrays-hashing'],
    targetSecondsPerQuestion: 150,
    learningObjectives: ['Write loop-invariant-safe binary search bounds', 'Evaluate recursive complexity recurrences'],
    aliases: ['binary search', 'searching', 'sorting', 'complexity', 'big o'],
    routeLink: '/student/practice',
  },
  {
    topicId: 'dsa-dp-graphs',
    title: 'Recursion, Trees, Graphs & DP',
    parentTopic: 'Programming & DSA',
    category: 'Programming & DSA',
    subtopics: ['DFS/BFS Traversal', 'Memoization & Tabulation', '0/1 Knapsack'],
    difficulty: 'Hard',
    prerequisiteConcepts: ['dsa-searching-sorting'],
    targetSecondsPerQuestion: 240,
    learningObjectives: ['Formulate overlapping subproblem state & recurrence', 'Traverse cyclic graphs with visited sets'],
    aliases: ['dynamic programming', 'dp', 'knapsack', 'recursion', 'tree', 'trees', 'graph', 'graphs', 'algorithms'],
    routeLink: '/student/practice',
  },
  {
    topicId: 'cs-core',
    title: 'Core CS (DBMS, OS, CN, OOP)',
    parentTopic: 'Core Computer Science',
    category: 'Core Computer Science',
    subtopics: ['DBMS Normalization & ACID', 'OS Deadlocks & Paging', 'TCP vs UDP', 'SOLID Principles'],
    difficulty: 'Medium',
    prerequisiteConcepts: [],
    targetSecondsPerQuestion: 60,
    learningObjectives: ['Distinguish 3NF vs BCNF dependencies', 'Explain deadlock conditions and TCP reliability'],
    aliases: ['dbms', 'sql', 'operating system', 'os', 'network', 'tcp', 'oop', 'solid', 'core cs'],
    routeLink: '/student/ai-tutor',
  },
];

export interface EvidencePoint {
  isCorrect: boolean;
  difficulty: DifficultyBand;
  timeSpentSeconds: number;
  timestamp: Date;
  source: 'PRACTICE' | 'CODING' | 'ASSESSMENT' | 'LESSON';
}

export interface TopicMasteryRecord {
  topicId: string;
  title: string;
  parentTopic: string;
  category: string;
  subtopics: string[];
  difficulty: DifficultyBand;
  prerequisiteConcepts: string[];
  learningObjectives: string[];
  routeLink: string;
  attemptsCount: number;
  correctCount: number;
  mistakesCount: number;
  repeatedMistakeStreak: number;
  rawAccuracy: number;
  weightedAccuracy: number;
  assessmentSignal: number;
  consistencyScore: number;
  recencyWeight: number;
  confidenceFactor: number;
  masteryScore: number;
  status: MasteryStatus;
  avgSecondsPerQuestion: number;
  targetSecondsPerQuestion: number;
  daysSinceLastPractice: number | null;
  lastPracticedAt: string | null;
}

export function matchTaxonomyTopic(category: string, topicHint: string): ConceptTaxonomyNode {
  const haystack = `${category || ''} ${topicHint || ''}`.toLowerCase();
  for (const node of CONCEPT_TAXONOMY) {
    if (node.aliases.some((a) => haystack.includes(a))) {
      return node;
    }
  }
  if (haystack.includes('logical')) return CONCEPT_TAXONOMY.find((n) => n.topicId === 'logic-coding-decoding')!;
  if (haystack.includes('verbal') || haystack.includes('english')) return CONCEPT_TAXONOMY.find((n) => n.topicId === 'verbal-grammar')!;
  if (haystack.includes('data')) return CONCEPT_TAXONOMY.find((n) => n.topicId === 'di-charts')!;
  if (haystack.includes('coding') || haystack.includes('program') || haystack.includes('dsa')) {
    return CONCEPT_TAXONOMY.find((n) => n.topicId === 'dsa-arrays-hashing')!;
  }
  return CONCEPT_TAXONOMY[0];
}

function normalizeDifficulty(raw?: string | null): DifficultyBand {
  const s = (raw || '').toLowerCase();
  if (s === 'hard' || s === 'advanced') return 'Hard';
  if (s === 'easy' || s === 'beginner') return 'Easy';
  return 'Medium';
}

/**
 * Pure transparent, configurable Concept Mastery scoring function.
 * Guarantees 1 correct answer alone cannot yield MASTERED status.
 */
export function calculateTopicMasteryFromEvidence(
  node: ConceptTaxonomyNode,
  events: EvidencePoint[],
  lessonProgressScore: number | null = null,
  config: MasteryAlgorithmConfig = DEFAULT_MASTERY_CONFIG,
  now: Date = new Date()
): TopicMasteryRecord {
  if (events.length === 0 && lessonProgressScore === null) {
    return {
      topicId: node.topicId,
      title: node.title,
      parentTopic: node.parentTopic,
      category: node.category,
      subtopics: node.subtopics,
      difficulty: node.difficulty,
      prerequisiteConcepts: node.prerequisiteConcepts,
      learningObjectives: node.learningObjectives,
      routeLink: node.routeLink,
      attemptsCount: 0,
      correctCount: 0,
      mistakesCount: 0,
      repeatedMistakeStreak: 0,
      rawAccuracy: 0,
      weightedAccuracy: 0,
      assessmentSignal: 0,
      consistencyScore: 0,
      recencyWeight: 0,
      confidenceFactor: 0,
      masteryScore: 0,
      status: 'UNATTEMPTED',
      avgSecondsPerQuestion: 0,
      targetSecondsPerQuestion: node.targetSecondsPerQuestion,
      daysSinceLastPractice: null,
      lastPracticedAt: null,
    };
  }

  const sorted = [...events].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  let correctCount = 0;
  let mistakesCount = 0;
  let weightedCorrect = 0;
  let weightedTotal = 0;
  let timedSum = 0;
  let timedCount = 0;
  let assessCorrectSum = 0;
  let assessCount = 0;

  let curMistakeStreak = 0;
  let maxMistakeStreak = 0;

  for (const ev of sorted) {
    const mult = config.difficultyMultipliers[ev.difficulty] || 1.0;
    weightedTotal += mult;
    if (ev.isCorrect) {
      correctCount += 1;
      weightedCorrect += mult;
      curMistakeStreak = 0;
    } else {
      mistakesCount += 1;
      curMistakeStreak += 1;
      if (curMistakeStreak > maxMistakeStreak) maxMistakeStreak = curMistakeStreak;
    }
    if (ev.timeSpentSeconds > 0) {
      timedSum += ev.timeSpentSeconds;
      timedCount += 1;
    }
    if (ev.source === 'ASSESSMENT') {
      assessCount += 1;
      assessCorrectSum += ev.isCorrect ? 100 : 25;
    }
  }

  const attemptsCount = sorted.length;
  const rawAccuracy = attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 1000) / 10 : 0;
  const weightedAccuracy =
    weightedTotal > 0
      ? Math.min(100, Math.round((weightedCorrect / weightedTotal) * 1000) / 10)
      : lessonProgressScore !== null
      ? Math.round(lessonProgressScore * 100)
      : 0;

  const assessmentSignal =
    assessCount > 0
      ? Math.round((assessCorrectSum / assessCount) * 10) / 10
      : weightedAccuracy;

  // Consistency rewards multi-attempt stability and penalizes repeated consecutive errors
  const repeatedPenalty = Math.min(28, maxMistakeStreak * 10 + (curMistakeStreak >= 2 ? 8 : 0));
  const consistencyScore = Math.max(0, Math.round(weightedAccuracy - repeatedPenalty * 0.8));

  const lastAt = sorted.length > 0 ? sorted[sorted.length - 1].timestamp : now;
  const daysSince = Math.max(0, Math.round(((now.getTime() - lastAt.getTime()) / (1000 * 3600 * 24)) * 10) / 10);
  const recencyWeight = Math.max(
    0.45,
    Math.exp((-Math.LN2 * daysSince) / Math.max(1, config.recencyHalfLifeDays))
  );

  // Critical constraint: 1 single correct attempt yields low confidence (cannot claim MASTERED)
  const effectiveAttempts = attemptsCount + (lessonProgressScore !== null ? 0.5 : 0);
  const confidenceFactor = Math.min(1, effectiveAttempts / config.minAttemptsForFullConfidence);

  const basePerformance =
    config.practiceWeight * weightedAccuracy +
    config.assessmentWeight * assessmentSignal +
    config.consistencyWeight * consistencyScore -
    repeatedPenalty * 0.45;

  const confidenceScale = 0.35 + 0.65 * confidenceFactor;
  const recencyScale = 0.65 + 0.35 * recencyWeight;
  const masteryScore = Math.max(
    0,
    Math.min(100, Math.round(basePerformance * confidenceScale * recencyScale * 10) / 10)
  );

  let status: MasteryStatus = 'DEVELOPING';
  if (attemptsCount === 0 && lessonProgressScore !== null) {
    status = 'DEVELOPING';
  } else if (masteryScore < 42 || (mistakesCount >= 2 && rawAccuracy < 50)) {
    status = 'NEEDS_ATTENTION';
  } else if (masteryScore < 62 || confidenceFactor < 0.4) {
    status = 'DEVELOPING';
  } else if (masteryScore < 76) {
    status = 'MODERATE';
  } else if (masteryScore < 88 || confidenceFactor < 0.8) {
    status = 'STRONG';
  } else {
    status = 'MASTERED';
  }

  return {
    topicId: node.topicId,
    title: node.title,
    parentTopic: node.parentTopic,
    category: node.category,
    subtopics: node.subtopics,
    difficulty: node.difficulty,
    prerequisiteConcepts: node.prerequisiteConcepts,
    learningObjectives: node.learningObjectives,
    routeLink: node.routeLink,
    attemptsCount,
    correctCount,
    mistakesCount,
    repeatedMistakeStreak: Math.max(maxMistakeStreak, curMistakeStreak),
    rawAccuracy,
    weightedAccuracy,
    assessmentSignal,
    consistencyScore,
    recencyWeight: Math.round(recencyWeight * 1000) / 1000,
    confidenceFactor: Math.round(confidenceFactor * 1000) / 1000,
    masteryScore,
    status,
    avgSecondsPerQuestion: timedCount > 0 ? Math.round(timedSum / timedCount) : 0,
    targetSecondsPerQuestion: node.targetSecondsPerQuestion,
    daysSinceLastPractice: daysSince,
    lastPracticedAt: lastAt.toISOString(),
  };
}

/**
 * Compute full taxonomy mastery matrix directly from authenticated DB records.
 */
export async function computeStudentConceptMastery(
  rawUserId: string,
  email?: string,
  config: MasteryAlgorithmConfig = DEFAULT_MASTERY_CONFIG
): Promise<{
  effectiveUserId: string;
  studentIdsToMatch: string[];
  topics: TopicMasteryRecord[];
  overallMastery: number;
}> {
  const { effectiveUserId, studentIdsToMatch } = await resolveStudentDetails(rawUserId, email);

  const [aptAttempts, submissions, assessResults, progressRows] = await Promise.all([
    prisma.aptitudePracticeAttempt.findMany({
      where: { studentId: { in: studentIdsToMatch } },
      include: { question: { select: { category: true, subCategory: true, difficulty: true } } },
      orderBy: { createdAt: 'asc' },
      take: 400,
    }),
    prisma.submission.findMany({
      where: { studentId: { in: studentIdsToMatch } },
      include: { question: { select: { category: true, difficulty: true } } },
      orderBy: { submittedAt: 'asc' },
      take: 300,
    }),
    prisma.assessmentResult.findMany({
      where: { studentId: { in: studentIdsToMatch } },
      include: { assessment: { select: { title: true } } },
      orderBy: { submittedAt: 'asc' },
    }),
    prisma.studentLearningProgress.findMany({
      where: { studentId: effectiveUserId },
    }),
  ]);

  const bucket = new Map<string, EvidencePoint[]>();
  const pushEv = (topicId: string, ev: EvidencePoint) => {
    const arr = bucket.get(topicId) || [];
    arr.push(ev);
    bucket.set(topicId, arr);
  };

  for (const att of aptAttempts) {
    const node = matchTaxonomyTopic(att.question.category, att.question.subCategory);
    pushEv(node.topicId, {
      isCorrect: att.isCorrect,
      difficulty: normalizeDifficulty(att.question.difficulty),
      timeSpentSeconds: att.timeSpentSeconds || 0,
      timestamp: att.createdAt,
      source: 'PRACTICE',
    });
  }

  for (const sub of submissions) {
    const node = matchTaxonomyTopic('CODING', sub.question.category || 'Arrays');
    pushEv(node.topicId, {
      isCorrect: sub.status === 'ACCEPTED',
      difficulty: normalizeDifficulty(sub.question.difficulty),
      timeSpentSeconds: 0,
      timestamp: sub.submittedAt,
      source: 'CODING',
    });
  }

  // Incorporate real AssessmentResult aptitude/coding performance into corresponding core nodes
  for (const ar of assessResults) {
    const avgSec =
      ar.questionsAttempted > 0 && ar.timeTaken > 0
        ? Math.round(ar.timeTaken / ar.questionsAttempted)
        : 0;
    let parsedSections: Record<string, any> | null = null;
    if (ar.sectionScoresJson) {
      try {
        parsedSections = JSON.parse(ar.sectionScoresJson);
      } catch (_) {}
    }

    if (parsedSections && typeof parsedSections === 'object') {
      for (const [secKey, secVal] of Object.entries(parsedSections)) {
        const pct =
          typeof secVal === 'number'
            ? secVal
            : Number((secVal as any)?.percentage ?? (secVal as any)?.accuracy ?? ar.percentage);
        const node = matchTaxonomyTopic(secKey, secKey);
        pushEv(node.topicId, {
          isCorrect: pct >= 60,
          difficulty: 'Medium',
          timeSpentSeconds: avgSec,
          timestamp: ar.submittedAt,
          source: 'ASSESSMENT',
        });
      }
    } else {
      if (ar.aptitudeAttempted > 0 || ar.aptitudeScore > 0) {
        const aptPct =
          ar.aptitudeAttempted > 0 ? (ar.aptitudeCorrect / ar.aptitudeAttempted) * 100 : ar.percentage;
        pushEv('quant-percentages', {
          isCorrect: aptPct >= 60,
          difficulty: 'Medium',
          timeSpentSeconds: avgSec,
          timestamp: ar.submittedAt,
          source: 'ASSESSMENT',
        });
      }
      if (ar.totalTestCases > 0 || ar.codingScore > 0) {
        const codePct =
          ar.totalTestCases > 0 ? (ar.testCasesPassed / ar.totalTestCases) * 100 : ar.percentage;
        pushEv('dsa-arrays-hashing', {
          isCorrect: codePct >= 60,
          difficulty: 'Medium',
          timeSpentSeconds: avgSec,
          timestamp: ar.submittedAt,
          source: 'ASSESSMENT',
        });
      }
    }
  }

  const progressMap = new Map<string, number>();
  for (const pr of progressRows) {
    const node = matchTaxonomyTopic(pr.category, pr.topic);
    const val = pr.status === 'MASTERED' ? 0.95 : pr.status === 'COMPLETED' ? 0.8 : pr.confidenceScore;
    progressMap.set(node.topicId, Math.max(progressMap.get(node.topicId) || 0, val));
  }

  const topics = CONCEPT_TAXONOMY.map((node) =>
    calculateTopicMasteryFromEvidence(
      node,
      bucket.get(node.topicId) || [],
      progressMap.get(node.topicId) ?? null,
      config
    )
  );

  const attempted = topics.filter((t) => t.status !== 'UNATTEMPTED');
  const overallMastery =
    attempted.length > 0
      ? Math.round((attempted.reduce((acc, t) => acc + t.masteryScore, 0) / attempted.length) * 10) / 10
      : 0;

  return {
    effectiveUserId,
    studentIdsToMatch,
    topics,
    overallMastery,
  };
}
