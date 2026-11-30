import { prisma } from '../../prisma.js';
import { resolveStudentDetails } from '../../controllers/assessmentController.js';
import { computeStudentConceptMastery } from './adaptive/conceptMasteryEngine.js';
import { detectWeakTopics } from './adaptive/weakTopicDetector.js';

export interface AdaptiveSnapshot {
  profile: {
    preferredDifficulty: string;
    preferredStyle: string;
    learningGoals: string[];
    targetCompanies: string[];
    dailyStudyMinutes: number;
    totalInteractions: number;
  };
  metrics: {
    assessmentsCompleted: number;
    avgAssessmentPercentage: number;
    codingSubmissions: number;
    codingAccepted: number;
    aptitudeAttempts: number;
    aptitudeAccuracy: number;
    completedLessonsCount: number;
    savedNotesCount: number;
    bookmarksCount: number;
  };
  weakTopics: {
    category: string;
    topic: string;
    accuracy: number;
    attemptsCount: number;
    mistakesCount: number;
    severity: string;
    constructiveMessage: string;
  }[];
  recommendations: {
    id: string;
    category: string;
    topic: string;
    subtopic?: string | null;
    recommendedAction: string;
    reason: string;
    suggestedDifficulty: string;
    routeLink?: string | null;
    priority: number;
  }[];
}

function buildConstructiveFeedback(category: string, topic: string, accuracy: number, attempts: number): {
  severity: 'NEEDS_ATTENTION' | 'DEVELOPING' | 'IMPROVING';
  message: string;
} {
  if (accuracy < 50 && attempts >= 2) {
    return {
      severity: 'NEEDS_ATTENTION',
      message: `You have built a starting foundation in ${topic} (${category}). Reviewing the core formulas and trying 5 guided step-by-step problems will boost confidence quickly.`,
    };
  }
  if (accuracy < 75) {
    return {
      severity: 'DEVELOPING',
      message: `You are progressing steadily in ${topic} (${Math.round(accuracy)}% accuracy). Let's strengthen edge cases and speed shortcuts next.`,
    };
  }
  return {
    severity: 'IMPROVING',
    message: `Great momentum in ${topic} (${Math.round(accuracy)}% accuracy)! You are ready to explore tougher timed problems.`,
  };
}

function mapCategoryRoute(category: string, topic: string): string {
  const lowerCat = (category || '').toLowerCase();
  const lowerTop = (topic || '').toLowerCase();
  if (lowerCat.includes('logical') || lowerTop.includes('blood') || lowerTop.includes('coding-decoding')) {
    return '/student/aptitude/logical-reasoning';
  }
  if (lowerCat.includes('quantitative') || lowerCat.includes('percent') || lowerCat.includes('ratio')) {
    return '/student/aptitude/learn/quantitative';
  }
  if (lowerCat.includes('verbal')) {
    return '/student/aptitude/learn/verbal';
  }
  if (lowerCat.includes('data')) {
    return '/student/aptitude/learn/data-interpretation';
  }
  if (lowerCat.includes('puzzle')) {
    return '/student/aptitude/learn/puzzles';
  }
  return '/student/practice';
}

export class AdaptiveLearningService {
  /**
   * Computes authentic student learning signals directly from database records
   * (AssessmentResult, Submission, AptitudePracticeAttempt, StudentLearningProgress)
   * and persists updated StudentWeakTopic + constructive LearningRecommendation rows.
   */
  public async refreshAndGetStudentSnapshot(rawUserId: string, email?: string): Promise<AdaptiveSnapshot> {
    const { effectiveUserId, studentIdsToMatch } = await resolveStudentDetails(rawUserId, email);

    // Ensure profile exists for valid DB user
    let profile = await prisma.studentLearningProfile.findUnique({ where: { studentId: effectiveUserId } }).catch(() => null);
    if (!profile) {
      try {
        const dbUser = await prisma.user.findUnique({ where: { id: effectiveUserId }, select: { id: true } });
        if (dbUser) {
          profile = await prisma.studentLearningProfile.create({
            data: { studentId: effectiveUserId },
          });
        }
      } catch (_) {}
    }

    const [results, submissions, aptAttempts, progressRows, notesCount, bookmarksCount, aptBookmarksCount] =
      await Promise.all([
        prisma.assessmentResult.findMany({
          where: { studentId: { in: studentIdsToMatch } },
          orderBy: { submittedAt: 'desc' },
        }),
        prisma.submission.findMany({
          where: { studentId: { in: studentIdsToMatch } },
          include: { question: { select: { title: true, category: true, difficulty: true } } },
          orderBy: { submittedAt: 'desc' },
          take: 200,
        }),
        prisma.aptitudePracticeAttempt.findMany({
          where: { studentId: { in: studentIdsToMatch } },
          include: { question: { select: { category: true, subCategory: true, difficulty: true } } },
          orderBy: { createdAt: 'desc' },
          take: 300,
        }),
        prisma.studentLearningProgress.findMany({
          where: { studentId: effectiveUserId },
          orderBy: { lastAccessedAt: 'desc' },
        }),
        prisma.studentLearningNote.count({ where: { studentId: effectiveUserId } }),
        prisma.studentBookmark.count({ where: { studentId: effectiveUserId } }),
        prisma.aptitudeBookmark.count({ where: { studentId: { in: studentIdsToMatch } } }),
      ]);

    const assessmentsCompleted = results.length;
    const avgAssessmentPercentage =
      assessmentsCompleted > 0
        ? Math.round((results.reduce((s, r) => s + r.percentage, 0) / assessmentsCompleted) * 10) / 10
        : 0;

    const codingSubmissions = submissions.length;
    const codingAccepted = submissions.filter((s) => s.status === 'ACCEPTED').length;
    const aptitudeAttempts = aptAttempts.length;
    const aptCorrect = aptAttempts.filter((a) => a.isCorrect).length;
    const aptitudeAccuracy = aptitudeAttempts > 0 ? Math.round((aptCorrect / aptitudeAttempts) * 1000) / 10 : 0;

    // Aggregate topic accuracy across real Aptitude practice attempts & Coding submissions
    const topicStats = new Map<
      string,
      { category: string; topic: string; attempts: number; correct: number; mistakes: number; lastAt?: Date }
    >();

    for (const att of aptAttempts) {
      const cat = att.question.category || 'APTITUDE';
      const top = att.question.subCategory || 'General';
      const key = `${cat}::${top}`;
      const entry = topicStats.get(key) || { category: cat, topic: top, attempts: 0, correct: 0, mistakes: 0 };
      entry.attempts += 1;
      if (att.isCorrect) entry.correct += 1;
      else entry.mistakes += 1;
      if (!entry.lastAt || att.createdAt > entry.lastAt) entry.lastAt = att.createdAt;
      topicStats.set(key, entry);
    }

    for (const sub of submissions) {
      const cat = 'CODING';
      const top = sub.question.category || 'Algorithms';
      const key = `${cat}::${top}`;
      const entry = topicStats.get(key) || { category: cat, topic: top, attempts: 0, correct: 0, mistakes: 0 };
      entry.attempts += 1;
      if (sub.status === 'ACCEPTED') entry.correct += 1;
      else entry.mistakes += 1;
      if (!entry.lastAt || sub.submittedAt > entry.lastAt) entry.lastAt = sub.submittedAt;
      topicStats.set(key, entry);
    }

    const weakTopicsOutput: AdaptiveSnapshot['weakTopics'] = [];
    const canPersist = Boolean(profile);

    // Enrich with Week 4 Concept Mastery & Weak-Topic Detection (includes AssessmentResult signals!)
    const { topics: masteryTopics } = await computeStudentConceptMastery(rawUserId, email);
    const week4Diagnostics = detectWeakTopics(masteryTopics);

    for (const item of topicStats.values()) {
      const acc = item.attempts > 0 ? Math.round((item.correct / item.attempts) * 1000) / 10 : 0;
      const fb = buildConstructiveFeedback(item.category, item.topic, acc, item.attempts);

      if (canPersist) {
        try {
          await prisma.studentWeakTopic.upsert({
            where: {
              studentId_category_topic: {
                studentId: effectiveUserId,
                category: item.category,
                topic: item.topic,
              },
            },
            update: {
              accuracy: acc,
              attemptsCount: item.attempts,
              mistakesCount: item.mistakes,
              severity: fb.severity,
              lastPracticedAt: item.lastAt || new Date(),
            },
            create: {
              studentId: effectiveUserId,
              category: item.category,
              topic: item.topic,
              accuracy: acc,
              attemptsCount: item.attempts,
              mistakesCount: item.mistakes,
              severity: fb.severity,
              lastPracticedAt: item.lastAt || new Date(),
            },
          });
        } catch (_) {}
      }

      if (acc < 80 || item.mistakes > 0) {
        weakTopicsOutput.push({
          category: item.category,
          topic: item.topic,
          accuracy: acc,
          attemptsCount: item.attempts,
          mistakesCount: item.mistakes,
          severity: fb.severity,
          constructiveMessage: fb.message,
        });
      }
    }

    // Merge assessment/prerequisite/speed-based diagnostics when standalone attempts alone had gaps
    const seenWeakKeys = new Set(weakTopicsOutput.map((w) => w.topic.toLowerCase()));
    for (const diag of week4Diagnostics) {
      if (seenWeakKeys.has(diag.topic.toLowerCase())) continue;
      seenWeakKeys.add(diag.topic.toLowerCase());
      weakTopicsOutput.push({
        category: diag.category,
        topic: diag.topic,
        accuracy: diag.accuracy,
        attemptsCount: diag.attemptsCount,
        mistakesCount: diag.mistakesCount,
        severity: diag.severity === 'REVISION_DUE' ? 'IMPROVING' : diag.severity,
        constructiveMessage: diag.explanation,
      });
    }

    weakTopicsOutput.sort((a, b) => a.accuracy - b.accuracy || b.mistakesCount - a.mistakesCount);

    // Build real constructive recommendations
    const existingRecs = canPersist
      ? await prisma.learningRecommendation.findMany({
          where: { studentId: effectiveUserId, isDismissed: false, isCompleted: false },
          orderBy: { priority: 'asc' },
          take: 6,
        })
      : [];

    const recs: AdaptiveSnapshot['recommendations'] = [];
    if (weakTopicsOutput.length > 0 && existingRecs.length === 0 && canPersist) {
      let prio = 1;
      for (const wt of weakTopicsOutput.slice(0, 4)) {
        const diff = wt.accuracy < 50 ? 'Beginner' : wt.accuracy < 75 ? 'Intermediate' : 'Advanced';
        const created = await prisma.learningRecommendation.create({
          data: {
            studentId: effectiveUserId,
            category: wt.category,
            topic: wt.topic,
            recommendedAction: `Review ${wt.topic} core formulas & solve 5 ${diff.toLowerCase()} problems`,
            reason: wt.constructiveMessage,
            suggestedDifficulty: diff,
            priority: prio++,
            routeLink: mapCategoryRoute(wt.category, wt.topic),
          },
        });
        recs.push(created);
      }
    } else if (existingRecs.length > 0) {
      recs.push(...existingRecs);
    }

    // If student has zero attempts yet, provide non-fabricated onboarding recommendations grounded in actual modules
    if (recs.length === 0) {
      recs.push(
        {
          id: 'starter-quant',
          category: 'Quantitative Aptitude',
          topic: 'Percentages & Fraction Equivalents',
          recommendedAction: 'Start with Percentages fundamentals & reciprocal mental shortcuts',
          reason: 'Percentages underpin Profit & Loss, Interest, and Data Interpretation questions across placements.',
          suggestedDifficulty: 'Beginner',
          routeLink: '/student/aptitude/learn/quantitative',
          priority: 1,
        },
        {
          id: 'starter-logical',
          category: 'Logical Reasoning',
          topic: 'Coding and Deductive Logic',
          recommendedAction: 'Explore the 10-topic Logical Reasoning Study Guide and take the 10-Q diagnostic',
          reason: 'Builds pattern recognition for TCS NQT, Accenture, and Wipro cognitive rounds.',
          suggestedDifficulty: 'Beginner',
          routeLink: '/student/aptitude/logical-reasoning',
          priority: 2,
        },
        {
          id: 'starter-coding',
          category: 'Programming & DSA',
          topic: 'Arrays & Strings Foundations',
          recommendedAction: 'Solve your first coding problem in the Coding Arena',
          reason: 'Hands-on problem solving builds confidence with test-case edge conditions.',
          suggestedDifficulty: 'Easy',
          routeLink: '/student/practice',
          priority: 3,
        }
      );
    }

    let learningGoals: string[] = [];
    let targetCompanies: string[] = [];
    try {
      learningGoals = JSON.parse(profile?.learningGoalsJson || '[]');
      targetCompanies = JSON.parse(profile?.targetCompaniesJson || '[]');
    } catch (_) {}

    if (canPersist && profile) {
      await prisma.studentLearningProfile
        .update({
          where: { studentId: effectiveUserId },
          data: { lastAnalyzedAt: new Date() },
        })
        .catch(() => {});
    }

    return {
      profile: {
        preferredDifficulty: profile?.preferredDifficulty || 'Beginner',
        preferredStyle: profile?.preferredStyle || 'StepByStep',
        learningGoals,
        targetCompanies,
        dailyStudyMinutes: profile?.dailyStudyMinutes || 60,
        totalInteractions: profile?.totalInteractions || 0,
      },
      metrics: {
        assessmentsCompleted,
        avgAssessmentPercentage,
        codingSubmissions,
        codingAccepted,
        aptitudeAttempts,
        aptitudeAccuracy,
        completedLessonsCount: progressRows.filter((p) => p.status === 'COMPLETED' || p.status === 'MASTERED').length,
        savedNotesCount: notesCount,
        bookmarksCount: bookmarksCount + aptBookmarksCount,
      },
      weakTopics: weakTopicsOutput,
      recommendations: recs,
    };
  }
}

export const adaptiveLearningService = new AdaptiveLearningService();
