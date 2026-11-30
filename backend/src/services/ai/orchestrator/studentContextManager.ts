import { prisma } from '../../../prisma.js';
import { resolveStudentDetails } from '../../../controllers/assessmentController.js';
import { adaptiveLearningService, AdaptiveSnapshot } from '../adaptiveLearningService.js';
import type { SearchResultItem } from '../vectorSearchService.js';
import type { PageContextPayload } from '../aiTutorAgentService.js';

export interface AcademicProfileSummary {
  studentId: string;
  name: string;
  role: string;
  rollNumber?: string;
  department?: string;
  semester?: number;
  batchName?: string;
  preferredDifficulty: string;
  preferredStyle: string;
  dailyStudyMinutes: number;
  targetCompanies: string[];
  learningGoals: string[];
}

export interface TopicMasteryEntry {
  category: string;
  topic: string;
  accuracy: number;
  attemptsCount: number;
  mistakesCount: number;
  status: 'STRONG' | 'IMPROVING' | 'DEVELOPING' | 'NEEDS_ATTENTION';
  completedLesson: boolean;
}

export interface StudentContextBundle {
  effectiveUserId: string;
  studentIdsToMatch: string[];
  batchIdsToMatch: string[];
  isolationVerified: boolean;
  academicProfile: AcademicProfileSummary;
  previousConversations: Array<{
    id: string;
    title: string;
    mode: string;
    lastMessageAt: string;
  }>;
  completedLessons: Array<{
    category: string;
    chapter: string | null;
    topic: string;
    confidenceScore: number;
  }>;
  assessmentHistory: Array<{
    assessmentId: string;
    title: string;
    percentage: number;
    obtainedMarks: number;
    totalMarks: number;
    aptitudeScore: number;
    codingScore: number;
    sectionScores: Record<string, any> | null;
    submittedAt: string;
  }>;
  practiceHistory: {
    recentAptitudeAttempts: Array<{
      category: string;
      subCategory: string;
      isCorrect: boolean;
      createdAt: string;
    }>;
    recentCodingSubmissions: Array<{
      questionTitle: string;
      category: string;
      language: string;
      status: string;
      submittedAt: string;
    }>;
  };
  weakTopics: AdaptiveSnapshot['weakTopics'];
  strongTopics: TopicMasteryEntry[];
  topicMastery: TopicMasteryEntry[];
  recommendations: AdaptiveSnapshot['recommendations'];
  metrics: AdaptiveSnapshot['metrics'];
}

export interface ContextTierSlice {
  tier: 1 | 2 | 3 | 4 | 5;
  label: string;
  charLength: number;
  truncated: boolean;
  content: string;
}

export interface PrioritizedContextResult {
  tiers: ContextTierSlice[];
  combinedPromptBlock: string;
  totalChars: number;
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class StudentContextManager {
  /**
   * Retrieve all student-scoped learning records with strict identity isolation.
   * Never loads another student's data when caller role is STUDENT.
   */
  public async loadStudentContext(params: {
    userId: string;
    userRole: string;
    email?: string;
    requestedStudentId?: string;
  }): Promise<StudentContextBundle> {
    const normalizedRole = (params.userRole || 'STUDENT').toUpperCase();
    const targetUserId =
      params.requestedStudentId && normalizedRole !== 'STUDENT'
        ? params.requestedStudentId
        : params.userId;

    const resolved = await resolveStudentDetails(targetUserId, params.email);
    const effectiveUserId = resolved.effectiveUserId;

    if (
      params.requestedStudentId &&
      normalizedRole === 'STUDENT' &&
      !resolved.studentIdsToMatch.includes(params.requestedStudentId) &&
      params.requestedStudentId !== effectiveUserId
    ) {
      throw new Error('Access denied: Cannot inspect another student learning context.');
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: effectiveUserId },
      select: { id: true, name: true, role: true },
    });

    const studentMatchIds = Array.from(
      new Set([effectiveUserId, ...resolved.studentIdsToMatch].filter(Boolean))
    );

    const [
      learningProfile,
      snapshot,
      prevConversations,
      learningProgress,
      recentAssessments,
      recentAptitude,
      recentCoding,
    ] = await Promise.all([
      dbUser
        ? prisma.studentLearningProfile.findUnique({
            where: { studentId: effectiveUserId },
          })
        : Promise.resolve(null),
      adaptiveLearningService.refreshAndGetStudentSnapshot(targetUserId, params.email),
      dbUser
        ? prisma.tutorConversation.findMany({
            where: { studentId: effectiveUserId, isArchived: false },
            orderBy: { lastMessageAt: 'desc' },
            take: 5,
            select: { id: true, title: true, mode: true, lastMessageAt: true },
          })
        : Promise.resolve([]),
      dbUser
        ? prisma.studentLearningProgress.findMany({
            where: { studentId: effectiveUserId },
            orderBy: { lastAccessedAt: 'desc' },
            take: 25,
          })
        : Promise.resolve([]),
      prisma.assessmentResult.findMany({
        where: { studentId: { in: studentMatchIds } },
        include: { assessment: { select: { id: true, title: true } } },
        orderBy: { submittedAt: 'desc' },
        take: 6,
      }),
      prisma.aptitudePracticeAttempt.findMany({
        where: { studentId: { in: studentMatchIds } },
        include: { question: { select: { category: true, subCategory: true } } },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
      prisma.submission.findMany({
        where: { studentId: { in: studentMatchIds } },
        include: { question: { select: { title: true, category: true } } },
        orderBy: { submittedAt: 'desc' },
        take: 15,
      }),
    ]);

    const completedSet = new Set(
      learningProgress
        .filter((p) => p.status === 'COMPLETED' || p.status === 'MASTERED')
        .map((p) => p.topic.toLowerCase())
    );

    const completedLessons = learningProgress
      .filter((p) => p.status === 'COMPLETED' || p.status === 'MASTERED')
      .map((p) => ({
        category: p.category,
        chapter: p.chapter,
        topic: p.topic,
        confidenceScore: p.confidenceScore,
      }));

    // Build unified topic mastery across aptitude attempts, coding submissions, and weak-topic entries
    const masteryMap = new Map<string, TopicMasteryEntry>();

    for (const att of recentAptitude) {
      const cat = att.question.category;
      const topic = att.question.subCategory || 'General Aptitude';
      const key = `${cat}::${topic}`.toLowerCase();
      const existing = masteryMap.get(key) || {
        category: cat,
        topic,
        accuracy: 0,
        attemptsCount: 0,
        mistakesCount: 0,
        status: 'DEVELOPING' as const,
        completedLesson: completedSet.has(topic.toLowerCase()),
      };
      existing.attemptsCount += 1;
      if (!att.isCorrect) existing.mistakesCount += 1;
      const correctCount = existing.attemptsCount - existing.mistakesCount;
      existing.accuracy = Math.round((correctCount / existing.attemptsCount) * 1000) / 10;
      existing.status =
        existing.accuracy >= 80
          ? 'STRONG'
          : existing.accuracy >= 65
          ? 'IMPROVING'
          : existing.accuracy >= 45
          ? 'DEVELOPING'
          : 'NEEDS_ATTENTION';
      masteryMap.set(key, existing);
    }

    for (const sub of recentCoding) {
      const cat = 'CODING';
      const topic = sub.question.category || 'Algorithms';
      const key = `${cat}::${topic}`.toLowerCase();
      const existing = masteryMap.get(key) || {
        category: cat,
        topic,
        accuracy: 0,
        attemptsCount: 0,
        mistakesCount: 0,
        status: 'DEVELOPING' as const,
        completedLesson: completedSet.has(topic.toLowerCase()),
      };
      existing.attemptsCount += 1;
      if (sub.status !== 'ACCEPTED') existing.mistakesCount += 1;
      const correctCount = existing.attemptsCount - existing.mistakesCount;
      existing.accuracy = Math.round((correctCount / existing.attemptsCount) * 1000) / 10;
      existing.status =
        existing.accuracy >= 80
          ? 'STRONG'
          : existing.accuracy >= 65
          ? 'IMPROVING'
          : existing.accuracy >= 45
          ? 'DEVELOPING'
          : 'NEEDS_ATTENTION';
      masteryMap.set(key, existing);
    }

    for (const wt of snapshot.weakTopics) {
      const key = `${wt.category}::${wt.topic}`.toLowerCase();
      if (!masteryMap.has(key)) {
        masteryMap.set(key, {
          category: wt.category,
          topic: wt.topic,
          accuracy: wt.accuracy,
          attemptsCount: wt.attemptsCount,
          mistakesCount: wt.mistakesCount,
          status: (wt.severity as TopicMasteryEntry['status']) || 'DEVELOPING',
          completedLesson: completedSet.has(wt.topic.toLowerCase()),
        });
      }
    }

    const topicMastery = Array.from(masteryMap.values());
    const strongTopics = topicMastery
      .filter((t) => t.accuracy >= 80 || t.completedLesson)
      .sort((a, b) => b.accuracy - a.accuracy);

    const academicProfile: AcademicProfileSummary = {
      studentId: effectiveUserId,
      name: dbUser?.name || resolved.profile?.rollNumber || 'Student',
      role: dbUser?.role || normalizedRole,
      rollNumber: resolved.profile?.rollNumber,
      department: resolved.profile?.department,
      semester: resolved.profile?.semester,
      batchName: resolved.profile?.batch?.name,
      preferredDifficulty: learningProfile?.preferredDifficulty || 'Beginner',
      preferredStyle: learningProfile?.preferredStyle || 'StepByStep',
      dailyStudyMinutes: learningProfile?.dailyStudyMinutes || 60,
      targetCompanies: safeParseJson<string[]>(learningProfile?.targetCompaniesJson, []),
      learningGoals: safeParseJson<string[]>(learningProfile?.learningGoalsJson, []),
    };

    return {
      effectiveUserId,
      studentIdsToMatch: studentMatchIds,
      batchIdsToMatch: resolved.batchIdsToMatch,
      isolationVerified: true,
      academicProfile,
      previousConversations: prevConversations.map((c) => ({
        id: c.id,
        title: c.title,
        mode: c.mode,
        lastMessageAt: c.lastMessageAt.toISOString(),
      })),
      completedLessons,
      assessmentHistory: recentAssessments.map((a) => ({
        assessmentId: a.assessmentId,
        title: a.assessment.title,
        percentage: Math.round(a.percentage * 10) / 10,
        obtainedMarks: a.obtainedMarks,
        totalMarks: a.totalMarks,
        aptitudeScore: a.aptitudeScore,
        codingScore: a.codingScore,
        sectionScores: safeParseJson<Record<string, any> | null>(a.sectionScoresJson, null),
        submittedAt: a.submittedAt.toISOString(),
      })),
      practiceHistory: {
        recentAptitudeAttempts: recentAptitude.map((att) => ({
          category: att.question.category,
          subCategory: att.question.subCategory,
          isCorrect: att.isCorrect,
          createdAt: att.createdAt.toISOString(),
        })),
        recentCodingSubmissions: recentCoding.map((sub) => ({
          questionTitle: sub.question.title,
          category: sub.question.category,
          language: sub.language,
          status: sub.status,
          submittedAt: sub.submittedAt.toISOString(),
        })),
      },
      weakTopics: snapshot.weakTopics,
      strongTopics,
      topicMastery,
      recommendations: snapshot.recommendations,
      metrics: snapshot.metrics,
    };
  }

  /**
   * Build 5-tier prioritized context strictly ordered:
   * 1. Current question & active lesson
   * 2. Current conversation & attachments
   * 3. Relevant learning history
   * 4. Student academic profile
   * 5. Relevant knowledge base chunks
   */
  public prioritizeContext(params: {
    currentQuestion: string;
    pageContext?: PageContextPayload;
    currentConversationMessages: Array<{ role: string; content: string }>;
    attachmentTexts: Array<{ fileName: string; pageCount: number; text: string }>;
    studentBundle: StudentContextBundle;
    ragHits: SearchResultItem[];
    maxTotalChars?: number;
  }): PrioritizedContextResult {
    const budget = params.maxTotalChars || 12000;
    const queryLower = (params.currentQuestion || '').toLowerCase();

    const fitSlice = (raw: string, maxChars: number): { text: string; truncated: boolean } => {
      if (raw.length <= maxChars) return { text: raw, truncated: false };
      return { text: `${raw.slice(0, Math.max(0, maxChars - 18))}\n...[truncated]`, truncated: true };
    };

    // Tier 1: Current Question & Active Lesson Page Context
    const tier1Raw = [
      `[TIER 1: CURRENT QUESTION & ACTIVE CONTEXT]`,
      `Question: ${params.currentQuestion}`,
      params.pageContext?.topic
        ? `Active Lesson: Category=${params.pageContext.category || 'General'} | Chapter=${params.pageContext.chapter || 'N/A'} | Topic=${params.pageContext.topic} | Difficulty=${params.pageContext.difficulty || 'Standard'}`
        : 'Active Lesson: None specified',
    ].join('\n');
    const t1 = fitSlice(tier1Raw, Math.floor(budget * 0.28));

    // Tier 2: Current Conversation + Uploaded Attachments
    const recentTurns = params.currentConversationMessages.slice(-6).map(
      (m) => `- ${m.role.toUpperCase()}: ${m.content.slice(0, 500)}`
    );
    const attLines = params.attachmentTexts.map(
      (a) => `- Attachment "${a.fileName}" (${a.pageCount}p): ${a.text.slice(0, 700)}`
    );
    const tier2Raw = [
      `[TIER 2: CURRENT CONVERSATION & ATTACHMENTS]`,
      recentTurns.length > 0 ? recentTurns.join('\n') : 'No prior messages in current session.',
      attLines.length > 0 ? `Attachments:\n${attLines.join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const t2 = fitSlice(tier2Raw, Math.floor(budget * 0.25));

    // Tier 3: Relevant Learning History (scored by keyword overlap with current question)
    const { studentBundle } = params;
    const relevantWeak = [...studentBundle.weakTopics].sort((a, b) => {
      const aMatch = queryLower.includes(a.topic.toLowerCase()) ? 1 : 0;
      const bMatch = queryLower.includes(b.topic.toLowerCase()) ? 1 : 0;
      return bMatch - aMatch || a.accuracy - b.accuracy;
    });
    const tier3Raw = [
      `[TIER 3: RELEVANT STUDENT LEARNING HISTORY]`,
      `Metrics: ${studentBundle.metrics.assessmentsCompleted} assessments (avg ${studentBundle.metrics.avgAssessmentPercentage}%), coding=${studentBundle.metrics.codingAccepted}/${studentBundle.metrics.codingSubmissions}, aptitude=${studentBundle.metrics.aptitudeAccuracy}%, completed lessons=${studentBundle.completedLessons.length}.`,
      relevantWeak.length > 0
        ? `Weak/Developing Topics: ${relevantWeak.slice(0, 5).map((w) => `${w.topic} (${w.accuracy}% across ${w.attemptsCount} tries)`).join('; ')}`
        : 'Weak Topics: None flagged yet.',
      studentBundle.strongTopics.length > 0
        ? `Strong Topics: ${studentBundle.strongTopics.slice(0, 4).map((s) => `${s.topic} (${s.accuracy}%)`).join('; ')}`
        : 'Strong Topics: Building baseline.',
      studentBundle.assessmentHistory.length > 0
        ? `Recent Assessments: ${studentBundle.assessmentHistory.slice(0, 3).map((a) => `${a.title}: ${a.percentage}% (${a.obtainedMarks}/${a.totalMarks})`).join('; ')}`
        : 'Recent Assessments: None completed yet.',
    ].join('\n');
    const t3 = fitSlice(tier3Raw, Math.floor(budget * 0.20));

    // Tier 4: Student Academic Profile & Preferences
    const prof = studentBundle.academicProfile;
    const tier4Raw = [
      `[TIER 4: STUDENT ACADEMIC PROFILE]`,
      `Name: ${prof.name} | Department: ${prof.department || 'N/A'} | Semester: ${prof.semester ?? 'N/A'} | Batch: ${prof.batchName || 'N/A'}`,
      `Preferred Level: ${prof.preferredDifficulty} | Style: ${prof.preferredStyle} | Daily Target: ${prof.dailyStudyMinutes} mins`,
      prof.targetCompanies.length > 0 ? `Target Companies: ${prof.targetCompanies.join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const t4 = fitSlice(tier4Raw, Math.floor(budget * 0.12));

    // Tier 5: Relevant Knowledge Base Chunks (fits strictly in remaining budget)
    const usedSoFar = t1.text.length + t2.text.length + t3.text.length + t4.text.length;
    const remainingBudget = Math.max(400, budget - usedSoFar);
    const tier5Raw =
      params.ragHits.length > 0
        ? [
            `[TIER 5: RELEVANT CODEASSESS KNOWLEDGE BASE]`,
            ...params.ragHits.slice(0, 5).map(
              (h, idx) =>
                `[Source ${idx + 1} | id=${h.chunkId} | ${h.title} | ${h.category}${h.topic ? ` / ${h.topic}` : ''}]\n${h.content.slice(0, 750)}`
            ),
          ].join('\n\n')
        : `[TIER 5: RELEVANT CODEASSESS KNOWLEDGE BASE]\nNo matching RAG chunks retrieved.`;
    const t5 = fitSlice(tier5Raw, remainingBudget);

    const tiers: ContextTierSlice[] = [
      { tier: 1, label: 'Current question & active lesson', charLength: t1.text.length, truncated: t1.truncated, content: t1.text },
      { tier: 2, label: 'Current conversation & attachments', charLength: t2.text.length, truncated: t2.truncated, content: t2.text },
      { tier: 3, label: 'Relevant learning history', charLength: t3.text.length, truncated: t3.truncated, content: t3.text },
      { tier: 4, label: 'Student academic profile', charLength: t4.text.length, truncated: t4.truncated, content: t4.text },
      { tier: 5, label: 'Relevant knowledge base', charLength: t5.text.length, truncated: t5.truncated, content: t5.text },
    ];

    const combinedPromptBlock = tiers.map((t) => t.content).join('\n\n');
    return {
      tiers,
      combinedPromptBlock,
      totalChars: combinedPromptBlock.length,
    };
  }
}

export const studentContextManager = new StudentContextManager();
