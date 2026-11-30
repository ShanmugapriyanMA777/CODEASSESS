import { prisma } from '../../../prisma.js';
import { TopicMasteryRecord } from './conceptMasteryEngine.js';
import { WeakTopicDiagnostic } from './weakTopicDetector.js';
import { computeRevisionIntervalDays } from './adaptivePracticeEngine.js';

export interface DailyStudyBlock {
  blockOrder: number;
  activityType: 'CONCEPT_REVIEW' | 'TIMED_PRACTICE' | 'CODING_DRILL' | 'SPACED_REVISION' | 'MOCK_TEST';
  topicId: string;
  topic: string;
  category: string;
  durationMinutes: number;
  targetDifficulty: string;
  reason: string;
  routeLink: string;
}

export interface WeeklyScheduleDay {
  dayNumber: number;
  dayLabel: string;
  theme: string;
  focusTopics: string[];
  conceptMinutes: number;
  practiceMinutes: number;
  revisionMinutes: number;
  totalMinutes: number;
  reason: string;
}

export interface SpacedRevisionItem {
  topicId: string;
  topic: string;
  masteryScore: number;
  intervalDays: number;
  daysSinceLastPractice: number;
  dueStatus: 'DUE_NOW' | 'UPCOMING' | 'ON_TRACK';
  reason: string;
}

export interface MockTestRecommendation {
  assessmentId?: string;
  title: string;
  durationMinutes: number;
  focusArea: string;
  reason: string;
  status: 'PENDING_ASSIGNMENT' | 'RECOMMENDED_TIMED_DRILL';
}

export interface PlacementTrackPlan {
  company: string;
  readinessPercentage: number;
  priorityGaps: string[];
  nextMilestone: string;
  reason: string;
}

export interface PersonalizedStudyPlan {
  dailyStudyMinutes: number;
  dailyPlan: DailyStudyBlock[];
  weeklySchedule: WeeklyScheduleDay[];
  revisionSchedule: SpacedRevisionItem[];
  topicPriorities: Array<{
    rank: number;
    topicId: string;
    topic: string;
    category: string;
    masteryScore: number;
    targetMastery: number;
    reason: string;
  }>;
  mockTestRecommendations: MockTestRecommendation[];
  placementPreparationPlans: PlacementTrackPlan[];
}

const COMPANY_REQUIREMENTS: Array<{
  company: string;
  coreTopicIds: string[];
  milestone: string;
}> = [
  {
    company: 'TCS NQT (Ninja & Digital)',
    coreTopicIds: ['quant-percentages', 'quant-time-work', 'logic-coding-decoding', 'verbal-grammar', 'dsa-arrays-hashing'],
    milestone: 'Achieve >= 75% accuracy under 55s/question across Quantitative and Coding-Decoding sections.',
  },
  {
    company: 'Infosys SP & DSE',
    coreTopicIds: ['dsa-arrays-hashing', 'dsa-searching-sorting', 'dsa-dp-graphs', 'quant-probability', 'cs-core'],
    milestone: 'Master Binary Search, 0/1 Knapsack DP, and Conditional Probability timed sets.',
  },
  {
    company: 'Wipro & Accenture Cognitive',
    coreTopicIds: ['logic-blood-directions', 'logic-syllogism-puzzles', 'verbal-grammar', 'di-charts', 'cs-core'],
    milestone: 'Eliminate careless mistakes in Syllogisms, Blood Relations, and Pie Chart approximations.',
  },
  {
    company: 'Amazon SDE / Product Track',
    coreTopicIds: ['dsa-arrays-hashing', 'dsa-searching-sorting', 'dsa-dp-graphs', 'cs-core'],
    milestone: 'Achieve >= 80% mastery across Graphs/DP and OS/DBMS system internals.',
  },
];

export async function generatePersonalizedStudyPlan(params: {
  studentId: string;
  topics: TopicMasteryRecord[];
  weakDiagnostics: WeakTopicDiagnostic[];
  dailyStudyMinutes?: number;
  targetCompanies?: string[];
}): Promise<PersonalizedStudyPlan> {
  const dailyMinutes = Math.min(Math.max(params.dailyStudyMinutes || 60, 20), 360);
  const byId = new Map(params.topics.map((t) => [t.topicId, t]));

  const primaryWeak = params.weakDiagnostics[0];
  const secondaryWeak = params.weakDiagnostics[1];
  const strongTopics = params.topics
    .filter((t) => t.status === 'STRONG' || t.status === 'MASTERED')
    .sort((a, b) => (b.daysSinceLastPractice || 0) - (a.daysSinceLastPractice || 0));

  const codingTopic =
    params.topics.find((t) => t.category === 'Programming & DSA' && t.masteryScore < 75) ||
    params.topics.find((t) => t.topicId === 'dsa-arrays-hashing')!;

  // 1. Daily Learning Plan (sums cleanly to dailyStudyMinutes)
  const block1Min = Math.round(dailyMinutes * 0.45);
  const block2Min = Math.round(dailyMinutes * 0.35);
  const block3Min = Math.max(10, dailyMinutes - block1Min - block2Min);

  const dailyPlan: DailyStudyBlock[] = [];
  if (primaryWeak) {
    dailyPlan.push({
      blockOrder: 1,
      activityType: primaryWeak.weakSignals.includes('SLOW_SOLVING') ? 'TIMED_PRACTICE' : 'CONCEPT_REVIEW',
      topicId: primaryWeak.topicId,
      topic: primaryWeak.topic,
      category: primaryWeak.category,
      durationMinutes: block1Min,
      targetDifficulty: primaryWeak.masteryScore < 50 ? 'Easy' : 'Medium',
      reason: primaryWeak.explanation,
      routeLink: primaryWeak.routeLink,
    });
  } else {
    const starter = byId.get('quant-percentages')!;
    dailyPlan.push({
      blockOrder: 1,
      activityType: 'CONCEPT_REVIEW',
      topicId: starter.topicId,
      topic: starter.title,
      category: starter.category,
      durationMinutes: block1Min,
      targetDifficulty: 'Easy',
      reason: 'Establishes your foundational quantitative speed baseline before harder modules.',
      routeLink: starter.routeLink,
    });
  }

  dailyPlan.push({
    blockOrder: 2,
    activityType: 'CODING_DRILL',
    topicId: codingTopic.topicId,
    topic: codingTopic.title,
    category: codingTopic.category,
    durationMinutes: block2Min,
    targetDifficulty: codingTopic.masteryScore < 55 ? 'Easy' : 'Medium',
    reason: `Daily problem-solving habit maintains algorithmic fluency (${codingTopic.masteryScore}% current mastery).`,
    routeLink: codingTopic.routeLink,
  });

  if (secondaryWeak) {
    dailyPlan.push({
      blockOrder: 3,
      activityType: 'TIMED_PRACTICE',
      topicId: secondaryWeak.topicId,
      topic: secondaryWeak.topic,
      category: secondaryWeak.category,
      durationMinutes: block3Min,
      targetDifficulty: secondaryWeak.masteryScore < 50 ? 'Easy' : 'Medium',
      reason: secondaryWeak.explanation,
      routeLink: secondaryWeak.routeLink,
    });
  } else if (strongTopics[0]) {
    dailyPlan.push({
      blockOrder: 3,
      activityType: 'SPACED_REVISION',
      topicId: strongTopics[0].topicId,
      topic: strongTopics[0].title,
      category: strongTopics[0].category,
      durationMinutes: block3Min,
      targetDifficulty: 'Hard',
      reason: `Spaced repetition keeps strong topic "${strongTopics[0].title}" sharp at ${strongTopics[0].masteryScore}% mastery.`,
      routeLink: strongTopics[0].routeLink,
    });
  } else {
    const csNode = byId.get('cs-core')!;
    dailyPlan.push({
      blockOrder: 3,
      activityType: 'CONCEPT_REVIEW',
      topicId: csNode.topicId,
      topic: csNode.title,
      category: csNode.category,
      durationMinutes: block3Min,
      targetDifficulty: 'Medium',
      reason: 'Core CS revision (DBMS/OS/CN/OOP) prepares you directly for technical interview rounds.',
      routeLink: csNode.routeLink,
    });
  }

  // 2. Weekly Study Schedule (7 rolling adaptive days)
  const dayNames = ['Day 1 (Mon)', 'Day 2 (Tue)', 'Day 3 (Wed)', 'Day 4 (Thu)', 'Day 5 (Fri)', 'Day 6 (Sat)', 'Day 7 (Sun)'];
  const fallbackFocusPool = [
    primaryWeak?.topic || 'Percentages & Fraction Equivalents',
    codingTopic.title,
    secondaryWeak?.topic || 'Coding-Decoding & Series',
    'Core CS (DBMS, OS, CN, OOP)',
    params.weakDiagnostics[2]?.topic || 'Data Interpretation (Charts & Tables)',
    'Timed Placement Mock Test',
    'Cumulative Spaced Revision',
  ];

  const weeklySchedule: WeeklyScheduleDay[] = dayNames.map((dayLabel, idx) => {
    const isMockDay = idx === 5;
    const isRevisionDay = idx === 6;
    const conceptMinutes = isMockDay ? 0 : isRevisionDay ? Math.round(dailyMinutes * 0.2) : Math.round(dailyMinutes * 0.35);
    const practiceMinutes = isMockDay ? Math.round(dailyMinutes * 0.8) : isRevisionDay ? Math.round(dailyMinutes * 0.25) : Math.round(dailyMinutes * 0.45);
    const revisionMinutes = Math.max(0, dailyMinutes - conceptMinutes - practiceMinutes);

    return {
      dayNumber: idx + 1,
      dayLabel,
      theme: isMockDay
        ? 'Timed Assessment Simulation & Speed Audit'
        : isRevisionDay
        ? 'Spaced Repetition & Error Log Review'
        : `Targeted Skill Building: ${fallbackFocusPool[idx]}`,
      focusTopics: [fallbackFocusPool[idx]],
      conceptMinutes,
      practiceMinutes,
      revisionMinutes,
      totalMinutes: dailyMinutes,
      reason: isMockDay
        ? 'Measures accuracy under realistic exam time pressure to detect slow topics early.'
        : isRevisionDay
        ? 'Reinforces concepts learned during the week before retention decays.'
        : `Prioritized based on current topic mastery and upcoming placement prerequisites.`,
    };
  });

  // 3. Spaced Revision Schedule
  const revisionSchedule: SpacedRevisionItem[] = params.topics
    .filter((t) => t.attemptsCount > 0)
    .map((t) => {
      const intervalDays = computeRevisionIntervalDays(t.masteryScore);
      const elapsed = t.daysSinceLastPractice ?? 0;
      const dueStatus: SpacedRevisionItem['dueStatus'] =
        elapsed >= intervalDays ? 'DUE_NOW' : elapsed >= intervalDays * 0.7 ? 'UPCOMING' : 'ON_TRACK';
      return {
        topicId: t.topicId,
        topic: t.title,
        masteryScore: t.masteryScore,
        intervalDays,
        daysSinceLastPractice: elapsed,
        dueStatus,
        reason:
          dueStatus === 'DUE_NOW'
            ? `Last practiced ${elapsed}d ago; exceeds ${intervalDays}d retention interval for ${t.masteryScore}% mastery.`
            : `Recommended review every ${intervalDays} day(s) to preserve retention.`,
      };
    })
    .sort((a, b) => (a.dueStatus === 'DUE_NOW' ? -1 : 1) - (b.dueStatus === 'DUE_NOW' ? -1 : 1));

  // 4. Topic Priorities
  const topicPriorities = params.weakDiagnostics.slice(0, 6).map((w, idx) => ({
    rank: idx + 1,
    topicId: w.topicId,
    topic: w.topic,
    category: w.category,
    masteryScore: w.masteryScore,
    targetMastery: 80,
    reason: w.explanation,
  }));

  // 5. Mock Test Recommendations (DB published pending assessments + adaptive speed mocks)
  const pendingAssessments = await prisma.assessment
    .findMany({
      where: {
        isPublished: true,
        results: { none: { studentId: params.studentId } },
      },
      select: { id: true, title: true, duration: true },
      take: 3,
    })
    .catch(() => []);

  const mockTestRecommendations: MockTestRecommendation[] = pendingAssessments.map((a) => ({
    assessmentId: a.id,
    title: a.title,
    durationMinutes: a.duration,
    focusArea: 'Full Assessment Benchmark',
    reason: 'Unattempted published assessment available to benchmark real exam speed and section balance.',
    status: 'PENDING_ASSIGNMENT',
  }));

  if (params.weakDiagnostics.some((w) => w.weakSignals.includes('SLOW_SOLVING'))) {
    mockTestRecommendations.push({
      title: '15-Minute Speed Optimization Aptitude Drill',
      durationMinutes: 15,
      focusArea: primaryWeak?.topic || 'Quantitative Speed',
      reason: 'Targeted sprint recommended because average solving time exceeded benchmark targets.',
      status: 'RECOMMENDED_TIMED_DRILL',
    });
  } else if (mockTestRecommendations.length === 0) {
    mockTestRecommendations.push({
      title: 'Mixed Placement Readiness Mini-Mock (20 Questions)',
      durationMinutes: 25,
      focusArea: 'Quant + Logical + Core CS',
      reason: 'All published assignments completed; mixed timed drill verifies cross-topic transfer under time pressure.',
      status: 'RECOMMENDED_TIMED_DRILL',
    });
  }

  // 6. Placement Preparation Plans
  const preferredSet = new Set((params.targetCompanies || []).map((c) => c.toLowerCase()));
  const placementPreparationPlans: PlacementTrackPlan[] = COMPANY_REQUIREMENTS.map((req) => {
    const reqNodes = req.coreTopicIds
      .map((id) => byId.get(id))
      .filter((t): t is TopicMasteryRecord => Boolean(t));
    const avg =
      reqNodes.length > 0
        ? Math.round((reqNodes.reduce((s, n) => s + n.masteryScore, 0) / reqNodes.length) * 10) / 10
        : 0;
    const gaps = reqNodes.filter((n) => n.masteryScore < 65).map((n) => n.title);

    return {
      company: req.company,
      readinessPercentage: avg,
      priorityGaps: gaps,
      nextMilestone: req.milestone,
      reason:
        gaps.length > 0
          ? `${gaps.length} core requirement(s) below 65% mastery (${gaps.slice(0, 3).join(', ')}).`
          : `Strong alignment (${avg}% readiness); continue timed revision mocks.`,
    };
  }).sort((a, b) => {
    const aPref = Array.from(preferredSet).some((p) => a.company.toLowerCase().includes(p)) ? 1 : 0;
    const bPref = Array.from(preferredSet).some((p) => b.company.toLowerCase().includes(p)) ? 1 : 0;
    return bPref - aPref || b.readinessPercentage - a.readinessPercentage;
  });

  return {
    dailyStudyMinutes: dailyMinutes,
    dailyPlan,
    weeklySchedule,
    revisionSchedule,
    topicPriorities,
    mockTestRecommendations,
    placementPreparationPlans,
  };
}
