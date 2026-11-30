import { prisma } from '../../../prisma.js';
import {
  computeStudentConceptMastery,
  TopicMasteryRecord,
} from './conceptMasteryEngine.js';
import {
  detectWeakTopics,
  WeakTopicDiagnostic,
} from './weakTopicDetector.js';
import {
  generatePersonalizedStudyPlan,
  PersonalizedStudyPlan,
} from './studyPlannerEngine.js';

export interface SubjectPerformanceSummary {
  subject: string;
  avgMastery: number;
  accuracy: number;
  attemptsCount: number;
  masteredTopics: number;
  totalTopics: number;
}

export interface AccuracyTrendPoint {
  label: string;
  accuracy: number;
  source: 'ASSESSMENT' | 'PRACTICE';
  timestamp: string;
}

export interface TimeManagementPoint {
  label: string;
  avgSecondsPerQuestion: number;
  targetSecondsPerQuestion: number;
  timestamp: string;
}

export interface LearningIntelligenceReport {
  studentId: string;
  overallMastery: number;
  readinessLevel: 'Foundational' | 'Building Momentum' | 'Placement Ready' | 'High Performer';
  subjectPerformance: SubjectPerformanceSummary[];
  topicMastery: TopicMasteryRecord[];
  weakTopicDiagnostics: WeakTopicDiagnostic[];
  accuracyTrends: AccuracyTrendPoint[];
  timeManagementTrends: TimeManagementPoint[];
  recommendedNextLesson: {
    topicId: string;
    title: string;
    category: string;
    reason: string;
    suggestedDifficulty: string;
    routeLink: string;
  };
  studyPlan: PersonalizedStudyPlan;
}

export async function buildLearningIntelligenceReport(
  rawUserId: string,
  email?: string
): Promise<LearningIntelligenceReport> {
  const { effectiveUserId, studentIdsToMatch, topics, overallMastery } =
    await computeStudentConceptMastery(rawUserId, email);

  const weakTopicDiagnostics = detectWeakTopics(topics);

  // Load learning profile preferences & historical trend points from authentic DB records
  const [profile, assessResults, recentAttempts] = await Promise.all([
    prisma.studentLearningProfile.findUnique({ where: { studentId: effectiveUserId } }).catch(() => null),
    prisma.assessmentResult.findMany({
      where: { studentId: { in: studentIdsToMatch } },
      include: { assessment: { select: { title: true } } },
      orderBy: { submittedAt: 'asc' },
      take: 15,
    }),
    prisma.aptitudePracticeAttempt.findMany({
      where: { studentId: { in: studentIdsToMatch } },
      include: { question: { select: { subCategory: true } } },
      orderBy: { createdAt: 'asc' },
      take: 60,
    }),
  ]);

  let targetCompanies: string[] = [];
  try {
    targetCompanies = JSON.parse(profile?.targetCompaniesJson || '[]');
  } catch (_) {}

  const studyPlan = await generatePersonalizedStudyPlan({
    studentId: effectiveUserId,
    topics,
    weakDiagnostics: weakTopicDiagnostics,
    dailyStudyMinutes: profile?.dailyStudyMinutes || 60,
    targetCompanies,
  });

  // Subject-wise Performance rollup directly from TopicMasteryRecord taxonomy
  const subjMap = new Map<
    string,
    { attempts: number; correct: number; masterySum: number; attemptedCount: number; masteredCount: number; totalCount: number }
  >();
  for (const t of topics) {
    const entry = subjMap.get(t.parentTopic) || {
      attempts: 0,
      correct: 0,
      masterySum: 0,
      attemptedCount: 0,
      masteredCount: 0,
      totalCount: 0,
    };
    entry.totalCount += 1;
    entry.attempts += t.attemptsCount;
    entry.correct += t.correctCount;
    if (t.status !== 'UNATTEMPTED') {
      entry.masterySum += t.masteryScore;
      entry.attemptedCount += 1;
    }
    if (t.status === 'STRONG' || t.status === 'MASTERED') {
      entry.masteredCount += 1;
    }
    subjMap.set(t.parentTopic, entry);
  }

  const subjectPerformance: SubjectPerformanceSummary[] = Array.from(subjMap.entries()).map(
    ([subject, s]) => ({
      subject,
      avgMastery:
        s.attemptedCount > 0 ? Math.round((s.masterySum / s.attemptedCount) * 10) / 10 : 0,
      accuracy: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 1000) / 10 : 0,
      attemptsCount: s.attempts,
      masteredTopics: s.masteredCount,
      totalTopics: s.totalCount,
    })
  );

  // Authentic Accuracy & Time-Management Trends
  const accuracyTrends: AccuracyTrendPoint[] = assessResults.map((ar) => ({
    label: ar.assessment.title.slice(0, 22),
    accuracy: Math.round(ar.percentage * 10) / 10,
    source: 'ASSESSMENT' as const,
    timestamp: ar.submittedAt.toISOString(),
  }));

  // Group standalone practice into chronological 5-question rolling sessions if present
  for (let i = 0; i < recentAttempts.length; i += 5) {
    const slice = recentAttempts.slice(i, i + 5);
    if (slice.length === 0) continue;
    const acc = Math.round((slice.filter((a) => a.isCorrect).length / slice.length) * 100);
    accuracyTrends.push({
      label: `Practice #${Math.floor(i / 5) + 1}`,
      accuracy: acc,
      source: 'PRACTICE',
      timestamp: slice[slice.length - 1].createdAt.toISOString(),
    });
  }
  accuracyTrends.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const timeManagementTrends: TimeManagementPoint[] = assessResults
    .filter((ar) => ar.questionsAttempted > 0 && ar.timeTaken > 0)
    .map((ar) => ({
      label: ar.assessment.title.slice(0, 22),
      avgSecondsPerQuestion: Math.round(ar.timeTaken / ar.questionsAttempted),
      targetSecondsPerQuestion: 60,
      timestamp: ar.submittedAt.toISOString(),
    }));

  // Add per-topic timed practice points if available
  for (const t of topics) {
    if (t.avgSecondsPerQuestion > 0 && t.lastPracticedAt) {
      timeManagementTrends.push({
        label: t.title.slice(0, 22),
        avgSecondsPerQuestion: t.avgSecondsPerQuestion,
        targetSecondsPerQuestion: t.targetSecondsPerQuestion,
        timestamp: t.lastPracticedAt,
      });
    }
  }

  const readinessLevel: LearningIntelligenceReport['readinessLevel'] =
    overallMastery >= 82
      ? 'High Performer'
      : overallMastery >= 65
      ? 'Placement Ready'
      : overallMastery >= 38
      ? 'Building Momentum'
      : 'Foundational';

  const topWeak = weakTopicDiagnostics[0];
  const recommendedNextLesson = topWeak
    ? {
        topicId: topWeak.topicId,
        title: topWeak.topic,
        category: topWeak.category,
        reason: topWeak.explanation,
        suggestedDifficulty: topWeak.masteryScore < 50 ? 'Beginner' : 'Intermediate',
        routeLink: topWeak.routeLink,
      }
    : {
        topicId: 'quant-percentages',
        title: 'Percentages & Fraction Equivalents',
        category: 'Quantitative Aptitude',
        reason: 'Foundational cornerstone topic for placement aptitude speed.',
        suggestedDifficulty: 'Beginner',
        routeLink: '/student/aptitude/learn/quantitative',
      };

  return {
    studentId: effectiveUserId,
    overallMastery,
    readinessLevel,
    subjectPerformance,
    topicMastery: topics,
    weakTopicDiagnostics,
    accuracyTrends,
    timeManagementTrends,
    recommendedNextLesson,
    studyPlan,
  };
}
