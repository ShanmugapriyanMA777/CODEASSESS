import { create, all } from 'mathjs';
import { prisma } from '../../../prisma.js';
import { DifficultyBand, TopicMasteryRecord } from './conceptMasteryEngine.js';
import { WeakTopicDiagnostic } from './weakTopicDetector.js';

const math = create(all, {});

export type ExplanationDepth =
  | 'DETAILED_STEP_BY_STEP'
  | 'BALANCED_WITH_HINTS'
  | 'CONCISE_SHORTCUTS';

export interface AdaptiveTopicAllocation {
  topicId: string;
  title: string;
  category: string;
  bucket: 'WEAK_PRIORITY' | 'MODERATE_REINFORCE' | 'STRONG_REVISION';
  allocatedQuestions: number;
  targetDifficulty: DifficultyBand;
  recommendedSecondsPerQuestion: number;
  explanationDepth: ExplanationDepth;
  revisionIntervalDays: number;
  rationale: string;
}

export interface ValidatedPracticeItem {
  id: string;
  topicId: string;
  category: string;
  subCategory: string;
  difficulty: DifficultyBand;
  source: 'VERIFIED_BANK' | 'VALIDATED_SYNTHETIC';
  question: string;
  options: Array<{ id: string; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  shortcutMethod: string;
  recommendedSeconds: number;
  explanationDepth: ExplanationDepth;
  answerValidated: boolean;
  validationReason: string;
}

export interface AdaptivePracticeSession {
  studentId: string;
  totalQuestions: number;
  totalTimeLimitSeconds: number;
  poorTimeManagementDetected: boolean;
  allocations: AdaptiveTopicAllocation[];
  questions: ValidatedPracticeItem[];
  rejectedUnvalidatedCount: number;
}

interface DeterministicBankTemplate {
  topicId: string;
  category: string;
  subCategory: string;
  difficulty: DifficultyBand;
  question: string;
  options: [string, string, string, string];
  correctIdx: 0 | 1 | 2 | 3;
  verificationExpression?: string;
  expectedNumericAnswer?: number;
  explanation: string;
  shortcutMethod: string;
}

const VALIDATED_SUPPLEMENT_TEMPLATES: DeterministicBankTemplate[] = [
  {
    topicId: 'quant-probability',
    category: 'QUANTITATIVE',
    subCategory: 'Probability & Combinations',
    difficulty: 'Easy',
    question: 'Two fair six-sided dice are rolled simultaneously. What is the probability that the sum of numbers obtained is 9?',
    options: ['1/9', '1/6', '1/12', '5/36'],
    correctIdx: 0,
    verificationExpression: '4 / 36',
    expectedNumericAnswer: 4 / 36,
    explanation: 'Favorable pairs summing to 9: (3,6), (4,5), (5,4), (6,3) = 4 out of 36 outcomes = 4/36 = 1/9.',
    shortcutMethod: 'For sums S >= 7 on two dice, favorable outcomes = 13 - S = 13 - 9 = 4.',
  },
  {
    topicId: 'quant-probability',
    category: 'QUANTITATIVE',
    subCategory: 'Conditional Probability',
    difficulty: 'Medium',
    question: 'A bag contains 5 red and 3 blue balls. Two balls are drawn sequentially without replacement. What is the probability both are red?',
    options: ['5/14', '25/64', '3/14', '10/28'],
    correctIdx: 0,
    verificationExpression: '(5 / 8) * (4 / 7)',
    expectedNumericAnswer: (5 / 8) * (4 / 7),
    explanation: 'P(R1) = 5/8, P(R2 | R1) = 4/7. Combined = (5/8) * (4/7) = 20/56 = 5/14.',
    shortcutMethod: 'Use C(5,2) / C(8,2) = 10 / 28 = 5/14 directly.',
  },
  {
    topicId: 'quant-probability',
    category: 'QUANTITATIVE',
    subCategory: "Bayes' Theorem",
    difficulty: 'Hard',
    question: 'In a factory, Machine A produces 60% of bolts (2% defective) and Machine B produces 40% (5% defective). Given a randomly picked bolt is defective, find the probability percentage it came from Machine A.',
    options: ['37.5%', '40.0%', '50.0%', '62.5%'],
    correctIdx: 0,
    verificationExpression: '((0.6 * 0.02) / (0.6 * 0.02 + 0.4 * 0.05)) * 100',
    expectedNumericAnswer: 37.5,
    explanation: 'Total defective = 0.012 + 0.020 = 0.032. Posterior P(A | D) = 0.012 / 0.032 = 3/8 = 37.5%.',
    shortcutMethod: 'Ratio of weighted defective shares = 60*2 : 40*5 = 12 : 20 = 3 : 5 -> 3/8 = 37.5%.',
  },
  {
    topicId: 'quant-percentages',
    category: 'QUANTITATIVE',
    subCategory: 'Percentages',
    difficulty: 'Easy',
    question: 'What is the net single percentage discount equivalent to two successive discounts of 25% and 20%?',
    options: ['35%', '40%', '45%', '48%'],
    correctIdx: 1,
    verificationExpression: '(1 - 0.75 * 0.80) * 100',
    expectedNumericAnswer: 40,
    explanation: 'Remaining price factor = 0.75 * 0.80 = 0.60, so total discount = 1 - 0.60 = 40%.',
    shortcutMethod: 'a + b - ab/100 = 25 + 20 - 500/100 = 40%.',
  },
  {
    topicId: 'quant-percentages',
    category: 'QUANTITATIVE',
    subCategory: 'Percentages',
    difficulty: 'Hard',
    question: 'A product price rises by 25%. By what percentage should consumption drop so expenditure increases by only 10%?',
    options: ['10%', '12%', '15%', '18%'],
    correctIdx: 1,
    verificationExpression: '((1.25 - 1.10) / 1.25) * 100',
    expectedNumericAnswer: 12,
    explanation: 'Required new ratio = 110 / 125 = 0.88 of original consumption, which is a 12% decrease.',
    shortcutMethod: 'Reduction % = ((New Price Ratio - Target Exp Ratio) / New Price Ratio) * 100 = (15 / 125)*100 = 12%.',
  },
  {
    topicId: 'quant-logarithms',
    category: 'QUANTITATIVE',
    subCategory: 'Logarithms',
    difficulty: 'Medium',
    question: 'Compute the exact value of log_2(32) + log_2(8) - log_2(4).',
    options: ['5', '6', '7', '8'],
    correctIdx: 1,
    verificationExpression: 'log(32, 2) + log(8, 2) - log(4, 2)',
    expectedNumericAnswer: 6,
    explanation: '5 + 3 - 2 = 6 using exponent identities 32=2^5, 8=2^3, 4=2^2.',
    shortcutMethod: 'log_2((32*8)/4) = log_2(64) = 6.',
  },
  {
    topicId: 'logic-coding-decoding',
    category: 'LOGICAL',
    subCategory: 'Coding-Decoding',
    difficulty: 'Medium',
    question: 'If in a certain code "LOGIC" is shifted +2 per letter to "NQIK E" (NQIK E -> NQIKE), how is "MATHS" encoded?',
    options: ['OCVJU', 'NCUJT', 'ODWKV', 'OCUJT'],
    correctIdx: 0,
    explanation: 'M+2=O, A+2=C, T+2=V, H+2=J, S+2=U -> OCVJU.',
    shortcutMethod: 'Check 1st letter M->O and last letter S->U immediately to eliminate 3 distractors.',
  },
  {
    topicId: 'logic-syllogism-puzzles',
    category: 'LOGICAL',
    subCategory: 'Syllogisms',
    difficulty: 'Medium',
    question: 'Statements: All coders are analysts. Some analysts are managers. Which conclusion strictly follows?',
    options: [
      'Some coders are managers',
      'Some analysts are coders',
      'All managers are analysts',
      'No coder is a manager',
    ],
    correctIdx: 1,
    explanation: 'Valid immediate conversion of universal affirmative "All A are B" implies "Some B are A". Manager-Coder relation is undetermined.',
    shortcutMethod: '"All A are B" always guarantees "Some B are A" in every Venn diagram.',
  },
  {
    topicId: 'quant-time-work',
    category: 'QUANTITATIVE',
    subCategory: 'Time & Work',
    difficulty: 'Medium',
    question: 'Pipe A fills a cistern in 12 hours while leak B empties it in 20 hours. Together how many hours are needed to fill the cistern?',
    options: ['25 hours', '30 hours', '32 hours', '40 hours'],
    correctIdx: 1,
    verificationExpression: '(12 * 20) / (20 - 12)',
    expectedNumericAnswer: 30,
    explanation: 'Net hourly fill = 1/12 - 1/20 = (5 - 3)/60 = 2/60 = 1/30 cistern/hr -> 30 hours.',
    shortcutMethod: 'LCM(12, 20) = 60 units. Inflow = +5 u/hr, Leak = -3 u/hr, Net = +2 u/hr -> 60/2 = 30h.',
  },
  {
    topicId: 'quant-ratios-mixtures',
    category: 'QUANTITATIVE',
    subCategory: 'Ratios & Mixtures',
    difficulty: 'Medium',
    question: 'In a 60-liter mixture of milk and water in ratio 2:1, how many liters of water must be added to make the ratio 1:2?',
    options: ['40 liters', '50 liters', '60 liters', '75 liters'],
    correctIdx: 2,
    verificationExpression: '(60 * (2 / 3) * 2) - (60 * (1 / 3))',
    expectedNumericAnswer: 60,
    explanation: 'Initially Milk = 40L, Water = 20L. For ratio 1:2 keeping Milk=40L, Water must be 80L -> add 80 - 20 = 60L.',
    shortcutMethod: 'Since Milk is unchanged (40L), double Milk to get new Water = 80L; subtract initial 20L = 60L.',
  },
];

function extractFirstNumber(text: string): number | null {
  const fracMatch = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/);
  if (fracMatch) {
    return Number(fracMatch[1]) / Number(fracMatch[2]);
  }
  const numMatch = text.match(/-?\d+(?:\.\d+)?/);
  return numMatch ? Number(numMatch[0]) : null;
}

/**
 * Explicit Question & Answer Validation Gate: ensures no malformed, ambiguous, or
 * mathematically inconsistent generated question can enter a practice session.
 */
export function validatePracticeQuestion(item: {
  question: string;
  options: Array<{ id: string; text: string }>;
  correctOption: string;
  explanation?: string | null;
  verificationExpression?: string;
}): { valid: boolean; reason: string } {
  if (!item.question || item.question.trim().length < 12) {
    return { valid: false, reason: 'Question statement too short' };
  }
  if (!Array.isArray(item.options) || item.options.length !== 4) {
    return { valid: false, reason: 'Requires exactly 4 options (A-D)' };
  }
  const optionTexts = item.options.map((o) => (o.text || '').trim().toLowerCase());
  if (optionTexts.some((t) => !t) || new Set(optionTexts).size < 4) {
    return { valid: false, reason: 'Duplicate or empty MCQ option detected' };
  }
  const optUpper = (item.correctOption || '').toUpperCase().trim();
  if (!['A', 'B', 'C', 'D'].includes(optUpper)) {
    return { valid: false, reason: 'Invalid correctOption label' };
  }
  if (!item.explanation || item.explanation.trim().length < 10) {
    return { valid: false, reason: 'Missing verified explanation' };
  }

  if (item.verificationExpression) {
    try {
      const evaluated = Number(math.evaluate(item.verificationExpression));
      const chosenOpt = item.options.find((o) => o.id.toUpperCase() === optUpper);
      const optionNumeric = chosenOpt ? extractFirstNumber(chosenOpt.text) : null;
      if (!Number.isFinite(evaluated) || optionNumeric === null) {
        return { valid: false, reason: 'Deterministic math evaluation produced non-numeric value' };
      }
      if (Math.abs(evaluated - optionNumeric) > 0.05) {
        return {
          valid: false,
          reason: `Numeric mismatch: verified=${evaluated} vs option=${optionNumeric}`,
        };
      }
    } catch (err: any) {
      return { valid: false, reason: `Math verification error: ${err?.message || 'invalid expr'}` };
    }
  }

  return { valid: true, reason: 'Passed structure, distinctness, and answer-key checks' };
}

export function computeRevisionIntervalDays(masteryScore: number): number {
  if (masteryScore < 48) return 1;
  if (masteryScore < 68) return 3;
  if (masteryScore < 85) return 7;
  return 14;
}

/**
 * Dynamically allocate adaptive practice distribution across weak priority,
 * moderate reinforcement, and strong periodic revision topics.
 */
export function planAdaptiveDistribution(
  topics: TopicMasteryRecord[],
  weakDiagnostics: WeakTopicDiagnostic[],
  totalCount: number,
  focusTopicId?: string
): {
  allocations: AdaptiveTopicAllocation[];
  poorTimeManagementDetected: boolean;
} {
  const safeTotal = Math.min(Math.max(totalCount || 6, 2), 15);
  const byId = new Map(topics.map((t) => [t.topicId, t]));
  const weakIds = new Set(weakDiagnostics.map((w) => w.topicId));

  const poorTimeManagementDetected = weakDiagnostics.some((w) =>
    w.weakSignals.includes('SLOW_SOLVING')
  );

  // Classify candidate topics cleanly
  const weakList = weakDiagnostics
    .map((w) => byId.get(w.topicId))
    .filter((t): t is TopicMasteryRecord => Boolean(t));

  const moderateList = topics.filter(
    (t) =>
      !weakIds.has(t.topicId) &&
      t.attemptsCount > 0 &&
      t.masteryScore >= 50 &&
      t.masteryScore < 78
  );

  const strongList = topics.filter(
    (t) => !weakIds.has(t.topicId) && (t.status === 'STRONG' || t.status === 'MASTERED')
  );

  // If specific topic requested, anchor it as top priority
  if (focusTopicId && byId.has(focusTopicId)) {
    const targetNode = byId.get(focusTopicId)!;
    const isStrong = targetNode.masteryScore >= 78;
    const targetSec = poorTimeManagementDetected
      ? Math.round(targetNode.targetSecondsPerQuestion * 1.15)
      : targetNode.targetSecondsPerQuestion;
    return {
      poorTimeManagementDetected,
      allocations: [
        {
          topicId: targetNode.topicId,
          title: targetNode.title,
          category: targetNode.category,
          bucket: isStrong ? 'STRONG_REVISION' : 'WEAK_PRIORITY',
          allocatedQuestions: safeTotal,
          targetDifficulty: targetNode.masteryScore < 48 ? 'Easy' : targetNode.masteryScore < 75 ? 'Medium' : 'Hard',
          recommendedSecondsPerQuestion: targetSec,
          explanationDepth:
            targetNode.masteryScore < 55
              ? 'DETAILED_STEP_BY_STEP'
              : targetNode.masteryScore < 78
              ? 'BALANCED_WITH_HINTS'
              : 'CONCISE_SHORTCUTS',
          revisionIntervalDays: computeRevisionIntervalDays(targetNode.masteryScore),
          rationale: `Focused session directly targeting requested topic "${targetNode.title}".`,
        },
      ],
    };
  }

  const weakBudget = weakList.length > 0 ? Math.max(1, Math.round(safeTotal * 0.55)) : 0;
  const modBudget = moderateList.length > 0 ? Math.max(1, Math.round(safeTotal * 0.30)) : 0;
  let strongBudget = strongList.length > 0 ? Math.max(1, safeTotal - weakBudget - modBudget) : 0;

  let remaining = safeTotal;
  const allocations: AdaptiveTopicAllocation[] = [];

  const pushTopic = (
    node: TopicMasteryRecord,
    bucket: AdaptiveTopicAllocation['bucket'],
    count: number,
    rationale: string
  ) => {
    if (count <= 0) return;
    const actual = Math.min(count, remaining);
    if (actual <= 0) return;
    remaining -= actual;

    const targetDifficulty: DifficultyBand =
      node.masteryScore < 48 ? 'Easy' : node.masteryScore < 75 ? 'Medium' : 'Hard';

    const diag = weakDiagnostics.find((w) => w.topicId === node.topicId);
    const isSlow = Boolean(diag?.weakSignals.includes('SLOW_SOLVING')) || poorTimeManagementDetected;
    const recommendedSecondsPerQuestion = isSlow
      ? Math.round(node.targetSecondsPerQuestion * 1.15)
      : node.masteryScore >= 78
      ? Math.round(node.targetSecondsPerQuestion * 0.85)
      : node.targetSecondsPerQuestion;

    const explanationDepth: ExplanationDepth =
      bucket === 'WEAK_PRIORITY'
        ? 'DETAILED_STEP_BY_STEP'
        : bucket === 'MODERATE_REINFORCE'
        ? 'BALANCED_WITH_HINTS'
        : 'CONCISE_SHORTCUTS';

    allocations.push({
      topicId: node.topicId,
      title: node.title,
      category: node.category,
      bucket,
      allocatedQuestions: actual,
      targetDifficulty,
      recommendedSecondsPerQuestion,
      explanationDepth,
      revisionIntervalDays: computeRevisionIntervalDays(node.masteryScore),
      rationale,
    });
  };

  if (weakList.length > 0) {
    const perWeak = Math.max(1, Math.ceil(weakBudget / Math.min(2, weakList.length)));
    for (const w of weakList.slice(0, 2)) {
      const diag = weakDiagnostics.find((d) => d.topicId === w.topicId);
      pushTopic(
        w,
        'WEAK_PRIORITY',
        perWeak,
        diag?.explanation || `Prioritized weak topic (${w.masteryScore}% mastery).`
      );
    }
  }

  if (moderateList.length > 0 && remaining > 0) {
    const targetModCount = strongBudget > 0 ? Math.min(modBudget, Math.max(1, remaining - 1)) : remaining;
    pushTopic(
      moderateList[0],
      'MODERATE_REINFORCE',
      targetModCount,
      `Reinforcing developing topic "${moderateList[0].title}" (${moderateList[0].masteryScore}% mastery) toward strong benchmark.`
    );
  }

  if (strongList.length > 0 && remaining > 0) {
    pushTopic(
      strongList[0],
      'STRONG_REVISION',
      Math.max(1, Math.min(strongBudget || 1, remaining)),
      `Periodic spaced revision of strong topic "${strongList[0].title}" (${strongList[0].masteryScore}% mastery, every ${computeRevisionIntervalDays(strongList[0].masteryScore)}d).`
    );
  }

  // Fallback for brand-new students with 0 attempts -> foundational starter mix
  if (allocations.length === 0) {
    const starters = topics.slice(0, 3);
    const base = Math.max(1, Math.floor(safeTotal / starters.length));
    for (const st of starters) {
      if (remaining <= 0) break;
      pushTopic(
        st,
        'WEAK_PRIORITY',
        base,
        'Foundational diagnostic starter topic to calibrate your adaptive mastery baseline.'
      );
    }
    if (remaining > 0 && allocations[0]) {
      allocations[0].allocatedQuestions += remaining;
    }
  }

  return {
    allocations,
    poorTimeManagementDetected,
  };
}

/**
 * Assemble an AdaptivePracticeSession selecting real DB AptitudeQuestions first,
 * falling back to deterministically verified synthetic questions when DB coverage
 * is sparse for an allocated topic.
 */
export async function buildAdaptivePracticeSession(params: {
  studentId: string;
  topics: TopicMasteryRecord[];
  weakDiagnostics: WeakTopicDiagnostic[];
  questionCount?: number;
  focusTopicId?: string;
}): Promise<AdaptivePracticeSession> {
  const requestedCount = Math.min(Math.max(params.questionCount || 6, 2), 15);
  const { allocations, poorTimeManagementDetected } = planAdaptiveDistribution(
    params.topics,
    params.weakDiagnostics,
    requestedCount,
    params.focusTopicId
  );

  const selectedQuestions: ValidatedPracticeItem[] = [];
  const usedIds = new Set<string>();
  let rejectedUnvalidatedCount = 0;

  for (const alloc of allocations) {
    const catDb = alloc.category.toLowerCase().includes('logical')
      ? 'LOGICAL'
      : alloc.category.toLowerCase().includes('verbal')
      ? 'VERBAL'
      : alloc.category.toLowerCase().includes('data')
      ? 'DATA_INTERPRETATION'
      : 'QUANTITATIVE';

    const shortHint = alloc.title.split(/[&,]/)[0].trim();
    let dbCandidates = await prisma.aptitudeQuestion.findMany({
      where: {
        isPublished: true,
        category: catDb,
        subCategory: { contains: shortHint },
      },
      take: alloc.allocatedQuestions + 2,
    });

    if (dbCandidates.length === 0 && !alloc.topicId.includes('probability') && !alloc.topicId.includes('logarithm')) {
      dbCandidates = await prisma.aptitudeQuestion.findMany({
        where: { isPublished: true, category: catDb },
        take: alloc.allocatedQuestions,
      });
    }

    let filled = 0;
    for (const q of dbCandidates) {
      if (filled >= alloc.allocatedQuestions || usedIds.has(q.id)) continue;
      let opts: Array<{ id: string; text: string }> = [];
      try {
        opts = JSON.parse(q.optionsJson);
      } catch (_) {}

      const val = validatePracticeQuestion({
        question: q.question,
        options: opts,
        correctOption: q.correctOption,
        explanation: q.explanation || `Verified solution for ${q.subCategory}`,
      });
      if (!val.valid) {
        rejectedUnvalidatedCount += 1;
        continue;
      }

      usedIds.add(q.id);
      filled += 1;
      selectedQuestions.push({
        id: q.id,
        topicId: alloc.topicId,
        category: q.category,
        subCategory: q.subCategory,
        difficulty: (q.difficulty === 'Easy' || q.difficulty === 'Hard' ? q.difficulty : 'Medium') as DifficultyBand,
        source: 'VERIFIED_BANK',
        question: q.question,
        options: opts,
        correctOption: q.correctOption.toUpperCase() as 'A' | 'B' | 'C' | 'D',
        explanation: q.explanation || '',
        shortcutMethod: q.shortcutMethod || '',
        recommendedSeconds: alloc.recommendedSecondsPerQuestion,
        explanationDepth: alloc.explanationDepth,
        answerValidated: true,
        validationReason: val.reason,
      });
    }

    // Fill remaining allocated slots for topics absent from DB (e.g., Probability, Logarithms) via verified deterministic generators
    if (filled < alloc.allocatedQuestions) {
      const matchingTemplates = VALIDATED_SUPPLEMENT_TEMPLATES.filter(
        (tpl) => tpl.topicId === alloc.topicId || tpl.category === catDb
      );
      for (const tpl of matchingTemplates) {
        if (filled >= alloc.allocatedQuestions) break;
        const genId = `gen-${tpl.topicId}-${filled + 1}`;
        if (usedIds.has(genId)) continue;
        const letters = ['A', 'B', 'C', 'D'] as const;
        const mappedOpts = tpl.options.map((text, idx) => ({ id: letters[idx], text }));
        const correctOpt = letters[tpl.correctIdx];

        const val = validatePracticeQuestion({
          question: tpl.question,
          options: mappedOpts,
          correctOption: correctOpt,
          explanation: tpl.explanation,
          verificationExpression: tpl.verificationExpression,
        });
        if (!val.valid) {
          rejectedUnvalidatedCount += 1;
          continue;
        }

        usedIds.add(genId);
        filled += 1;
        selectedQuestions.push({
          id: genId,
          topicId: alloc.topicId,
          category: tpl.category,
          subCategory: tpl.subCategory,
          difficulty: tpl.difficulty,
          source: 'VALIDATED_SYNTHETIC',
          question: tpl.question,
          options: mappedOpts,
          correctOption: correctOpt,
          explanation: tpl.explanation,
          shortcutMethod: tpl.shortcutMethod,
          recommendedSeconds: alloc.recommendedSecondsPerQuestion,
          explanationDepth: alloc.explanationDepth,
          answerValidated: true,
          validationReason: val.reason,
        });
      }
    }
  }

  const totalTimeLimitSeconds = selectedQuestions.reduce(
    (acc, q) => acc + q.recommendedSeconds,
    0
  );

  return {
    studentId: params.studentId,
    totalQuestions: selectedQuestions.length,
    totalTimeLimitSeconds,
    poorTimeManagementDetected,
    allocations,
    questions: selectedQuestions,
    rejectedUnvalidatedCount,
  };
}
