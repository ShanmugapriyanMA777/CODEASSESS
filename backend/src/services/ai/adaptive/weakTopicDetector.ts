import { TopicMasteryRecord } from './conceptMasteryEngine.js';

export type WeakSignalTag =
  | 'FREQUENTLY_INCORRECT'
  | 'REPEATED_MISTAKES'
  | 'SLOW_SOLVING'
  | 'FORGOTTEN_CONCEPT'
  | 'UNATTEMPTED_PREREQUISITE'
  | 'NEEDS_REVISION';

export interface WeakTopicDiagnostic {
  topicId: string;
  category: string;
  topic: string;
  masteryScore: number;
  accuracy: number;
  attemptsCount: number;
  mistakesCount: number;
  avgSecondsPerQuestion: number;
  targetSecondsPerQuestion: number;
  severity: 'NEEDS_ATTENTION' | 'DEVELOPING' | 'REVISION_DUE';
  weakSignals: WeakSignalTag[];
  missingPrerequisites: string[];
  explanation: string;
  constructiveMessage: string;
  recommendedAction: string;
  routeLink: string;
  priorityScore: number;
}

/**
 * Automatically diagnose weak concepts, slow-solving topics, forgotten material,
 * missing prerequisite chains, and topics due for spaced revision, with explicit
 * transparent explanations for each classification.
 */
export function detectWeakTopics(topics: TopicMasteryRecord[]): WeakTopicDiagnostic[] {
  const byId = new Map<string, TopicMasteryRecord>(topics.map((t) => [t.topicId, t]));
  const diagnostics: WeakTopicDiagnostic[] = [];

  for (const t of topics) {
    const signals: WeakSignalTag[] = [];
    const reasons: string[] = [];
    const missingPrereqs: string[] = [];

    // Identify weak or unattempted prerequisites
    for (const preId of t.prerequisiteConcepts) {
      const preNode = byId.get(preId);
      if (preNode && (preNode.status === 'UNATTEMPTED' || preNode.masteryScore < 55)) {
        missingPrereqs.push(preNode.title);
      }
    }

    if (t.attemptsCount === 0) {
      // Flag unattempted prerequisites ONLY if a dependent downstream topic was attempted and struggled
      const blocksStrugglingChild = topics.some(
        (child) =>
          child.prerequisiteConcepts.includes(t.topicId) &&
          child.attemptsCount >= 1 &&
          child.masteryScore < 70
      );
      if (!blocksStrugglingChild) continue;

      signals.push('UNATTEMPTED_PREREQUISITE');
      reasons.push(
        `${t.title} is an unattempted prerequisite blocking higher-level topics you recently practiced.`
      );
      diagnostics.push({
        topicId: t.topicId,
        category: t.category,
        topic: t.title,
        masteryScore: t.masteryScore,
        accuracy: t.rawAccuracy,
        attemptsCount: 0,
        mistakesCount: 0,
        avgSecondsPerQuestion: 0,
        targetSecondsPerQuestion: t.targetSecondsPerQuestion,
        severity: 'NEEDS_ATTENTION',
        weakSignals: signals,
        missingPrerequisites: [],
        explanation: reasons.join(' '),
        constructiveMessage: `Mastering ${t.title} first will make dependent placement problems much easier and faster.`,
        recommendedAction: `Complete ${t.title} core lesson & solve 5 foundational questions`,
        routeLink: t.routeLink,
        priorityScore: 88,
      });
      continue;
    }

    // Check active evidence-based weakness rules
    if (t.rawAccuracy < 65 && t.attemptsCount >= 2) {
      signals.push('FREQUENTLY_INCORRECT');
      reasons.push(`accuracy is ${t.rawAccuracy}% across ${t.attemptsCount} attempts`);
    } else if (t.rawAccuracy < 50 && t.attemptsCount === 1) {
      signals.push('FREQUENTLY_INCORRECT');
      reasons.push(`initial attempt was incorrect (needs guided reinforcement)`);
    }

    if (t.repeatedMistakeStreak >= 2 || t.mistakesCount >= 2) {
      signals.push('REPEATED_MISTAKES');
      reasons.push(`${t.mistakesCount} mistakes recorded (max streak ${t.repeatedMistakeStreak})`);
    }

    if (t.avgSecondsPerQuestion > t.targetSecondsPerQuestion * 1.4 && t.avgSecondsPerQuestion > 0) {
      signals.push('SLOW_SOLVING');
      reasons.push(
        `average solving time is ${t.avgSecondsPerQuestion}s/Q vs ${t.targetSecondsPerQuestion}s benchmark`
      );
    }

    if (t.daysSinceLastPractice !== null && t.daysSinceLastPractice >= 14) {
      signals.push('FORGOTTEN_CONCEPT');
      reasons.push(`not practiced in ${Math.round(t.daysSinceLastPractice)} days (retention decay)`);
    } else if (
      t.daysSinceLastPractice !== null &&
      t.daysSinceLastPractice >= 8 &&
      t.masteryScore >= 60 &&
      t.masteryScore < 85
    ) {
      signals.push('NEEDS_REVISION');
      reasons.push(`due for spaced repetition revision (${Math.round(t.daysSinceLastPractice)} days elapsed)`);
    }

    if (missingPrereqs.length > 0 && t.masteryScore < 72) {
      signals.push('UNATTEMPTED_PREREQUISITE');
      reasons.push(`prerequisite gap in ${missingPrereqs.join(', ')}`);
    }

    if (t.attemptsCount === 1 && t.masteryScore < 65 && signals.length === 0) {
      signals.push('NEEDS_REVISION');
      reasons.push(`only 1 attempt logged so far (more practice needed to confirm mastery)`);
    }

    if (signals.length === 0) continue;

    const severity: WeakTopicDiagnostic['severity'] =
      t.masteryScore < 50 ||
      signals.includes('FREQUENTLY_INCORRECT') ||
      signals.includes('REPEATED_MISTAKES')
        ? 'NEEDS_ATTENTION'
        : t.masteryScore < 72 || signals.includes('SLOW_SOLVING')
        ? 'DEVELOPING'
        : 'REVISION_DUE';

    const priorityScore =
      Math.round(
        (100 - t.masteryScore) * 0.65 +
          (signals.includes('REPEATED_MISTAKES') ? 15 : 0) +
          (signals.includes('SLOW_SOLVING') ? 12 : 0) +
          (signals.includes('UNATTEMPTED_PREREQUISITE') ? 14 : 0) +
          (signals.includes('FORGOTTEN_CONCEPT') ? 10 : 0)
      );

    const explanation = `Classified as ${severity.replace(/_/g, ' ').toLowerCase()} because ${reasons.join('; ')}.`;
    const recommendedAction = signals.includes('SLOW_SOLVING')
      ? `Practice ${t.title} in Shortcut Mode with a ${t.targetSecondsPerQuestion}s/question timer`
      : missingPrereqs.length > 0
      ? `Review prerequisite (${missingPrereqs[0]}) then solve 5 ${t.difficulty.toLowerCase()} ${t.title} problems`
      : `Review ${t.title} worked examples and solve 5 targeted problems`;

    diagnostics.push({
      topicId: t.topicId,
      category: t.category,
      topic: t.title,
      masteryScore: t.masteryScore,
      accuracy: t.rawAccuracy,
      attemptsCount: t.attemptsCount,
      mistakesCount: t.mistakesCount,
      avgSecondsPerQuestion: t.avgSecondsPerQuestion,
      targetSecondsPerQuestion: t.targetSecondsPerQuestion,
      severity,
      weakSignals: signals,
      missingPrerequisites: missingPrereqs,
      explanation,
      constructiveMessage: `Focus on ${t.title} (${t.rawAccuracy}% accuracy): ${reasons[0] || 'targeted drill recommended'}.`,
      recommendedAction,
      routeLink: t.routeLink,
      priorityScore,
    });
  }

  return diagnostics.sort((a, b) => b.priorityScore - a.priorityScore);
}
