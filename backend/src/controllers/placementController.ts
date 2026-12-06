import crypto from 'crypto';
import { Response } from 'express';
import { prisma } from '../prisma.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { getPublicErrorMessage } from '../config/securityConfig.js';
import { logAuditEvent } from '../utils/audit.js';
import {
  CANONICAL_TOPIC_MERGES,
  HIDDEN_PLACEMENT_CODES,
  clearPlacementCorpusCache,
  evaluateStudentResponse,
  getMemoryStudentStore,
  isPlacementDbReady,
  loadBundledPlacementCorpus,
  parseNumericQNum,
  safeJsonParse,
  serializeQuestionForStudent,
  slugifyPlacement,
  sortPlacementSubjects,
  sortPlacementTopics,
} from '../services/placement/placementCorpusService.js';
import { ensureSubjectHierarchy, processAdminPlacementUpload } from '../services/placement/placementPdfService.js';

// ============================================================================
// STUDENT PLACEMENT TRAINING ENDPOINTS
// ============================================================================

async function getPublishedCorpusFromFallback() {
  const raw = loadBundledPlacementCorpus();
  const questions = (raw?.questions || []).filter(
    (q: any) =>
      q.isPublished !== false &&
      q.verificationStatus !== 'REJECTED' &&
      !q.isDuplicate &&
      !HIDDEN_PLACEMENT_CODES.has(String(q.uniqueCode || ''))
  );
  const materials = (raw?.learningMaterials || []).filter(
    (m: any) => m.isPublished !== false && m.verificationStatus !== 'REJECTED'
  );
  return { raw, questions, materials };
}

function dedupeAndCleanMaterials(mats: any[]): any[] {
  const bundled = loadBundledPlacementCorpus();
  const cleanMensuration = (bundled?.learningMaterials || []).find(
    (bm: any) => bm.isPublished !== false && String(bm.title || '').startsWith('Mensuration')
  );
  const seen = new Set<string>();
  const out: any[] = [];
  for (const m of mats) {
    let md = String(m.contentMarkdown || '').trim();
    if (md.length < 80) continue;
    if (md.startsWith('direction. It also takes a lot of 2.')) continue;
    let title = String(m.title || '');
    if (cleanMensuration && title.startsWith('Mensuration') && (md.includes('F\nHG I\nKJ') || md.includes('®'))) {
      md = cleanMensuration.contentMarkdown;
      title = cleanMensuration.title;
    }
    const sig = md.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 95);
    if (!sig || seen.has(sig)) continue;
    seen.add(sig);
    out.push({ ...m, title, contentMarkdown: md });
  }
  return out;
}

export async function getPlacementDashboard(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const dbReady = await isPlacementDbReady();

    if (!dbReady) {
      const { raw, questions, materials } = await getPublishedCorpusFromFallback();
      const mem = getMemoryStudentStore(studentId);
      const attemptByQ = new Map<string, any>();
      for (const a of mem.attempts) attemptByQ.set(a.questionId, a);

      const subjMap = new Map<string, any>();
      const topicMap = new Map<string, any>();
      const companyCounts = new Map<string, number>();

      for (const q of questions) {
        const sSlug = slugifyPlacement(q.subject);
        const tSlug = slugifyPlacement(q.topic);
        const tKey = `${sSlug}::${tSlug}`;

        companyCounts.set(q.companyTag || 'General', (companyCounts.get(q.companyTag || 'General') || 0) + 1);

        if (!subjMap.has(sSlug)) {
          subjMap.set(sSlug, { id: sSlug, name: q.subject, slug: sSlug, totalQuestions: 0, totalMaterials: 0, topics: [] });
        }
        subjMap.get(sSlug).totalQuestions += 1;

        if (!topicMap.has(tKey)) {
          const tObj = {
            id: tKey,
            subjectId: sSlug,
            subjectName: q.subject,
            name: q.topic,
            slug: tSlug,
            totalQuestions: 0,
            totalMaterials: 0,
            attemptedCount: 0,
            correctCount: 0,
            incorrectCount: 0,
          };
          topicMap.set(tKey, tObj);
          subjMap.get(sSlug).topics.push(tObj);
        }
        const tRef = topicMap.get(tKey);
        tRef.totalQuestions += 1;
        const att = attemptByQ.get(q.id || q.uniqueCode || '');
        if (att) {
          tRef.attemptedCount += 1;
          if (att.isCorrect === true) tRef.correctCount += 1;
          else if (att.isCorrect === false) tRef.incorrectCount += 1;
        }
      }

      for (const m of materials) {
        const sSlug = slugifyPlacement(m.subject);
        const tSlug = slugifyPlacement(m.topic);
        const tKey = `${sSlug}::${tSlug}`;
        if (!subjMap.has(sSlug)) {
          subjMap.set(sSlug, { id: sSlug, name: m.subject, slug: sSlug, totalQuestions: 0, totalMaterials: 0, topics: [] });
        }
        subjMap.get(sSlug).totalMaterials += 1;
        if (!topicMap.has(tKey)) {
          const tObj = {
            id: tKey,
            subjectId: sSlug,
            subjectName: m.subject,
            name: m.topic,
            slug: tSlug,
            totalQuestions: 0,
            totalMaterials: 0,
            attemptedCount: 0,
            correctCount: 0,
            incorrectCount: 0,
          };
          topicMap.set(tKey, tObj);
          subjMap.get(sSlug).topics.push(tObj);
        }
        topicMap.get(tKey).totalMaterials += 1;
      }

      const subjects = sortPlacementSubjects(
        Array.from(subjMap.values())
          .map((s) => ({
            ...s,
            topics: sortPlacementTopics(
              (s.topics || []).filter((t: any) => t.totalQuestions > 0 || t.totalMaterials > 0)
            ),
          }))
          .filter((s) => s.topics.length > 0)
      );
      const totalVisibleTopics = subjects.reduce((sum, s) => sum + s.topics.length, 0);
      const attempted = attemptByQ.size;
      const correct = Array.from(attemptByQ.values()).filter((a) => a.isCorrect === true).length;
      const incorrect = Array.from(attemptByQ.values()).filter((a) => a.isCorrect === false).length;

      return sendSuccess(res, {
        summary: {
          totalSubjects: subjects.length,
          totalTopics: totalVisibleTopics,
          totalQuestions: questions.length,
          totalLearningMaterials: materials.length,
          attemptedQuestions: attempted,
          correctAnswers: correct,
          incorrectAnswers: incorrect,
          unattemptedQuestions: Math.max(0, questions.length - attempted),
          overallCompletionPercentage: questions.length ? Math.round((attempted / questions.length) * 100) : 0,
          accuracyPercentage: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
          totalPdfSources: new Set((raw?.sources || []).map((s: any) => s.fileHash || s.filename)).size,
        },
        subjects,
        companies: Array.from(companyCounts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
        recentActivity: mem.attempts.slice(-15).reverse(),
        recentResults: mem.results.slice(-10).reverse(),
      });
    }

    const [subjects, progressRows, attempts, recentResults, totalPdfSources] = await Promise.all([
      prisma.placementSubject.findMany({
        where: { isPublished: true },
        orderBy: [{ orderIndex: 'asc' }, { name: 'asc' }],
        include: {
          topics: {
            where: { isPublished: true },
            orderBy: [{ orderIndex: 'asc' }, { name: 'asc' }],
            include: {
              _count: {
                select: {
                  questions: { where: { isPublished: true, uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) } } },
                  learningMaterials: { where: { isPublished: true } },
                },
              },
            },
          },
          _count: {
            select: {
              questions: { where: { isPublished: true, uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) } } },
              learningMaterials: { where: { isPublished: true } },
            },
          },
        },
      }),
      prisma.placementStudentProgress.findMany({ where: { studentId } }),
      prisma.placementPracticeAttempt.findMany({
        where: { studentId },
        orderBy: { attemptedAt: 'desc' },
        include: {
          question: {
            select: {
              id: true,
              uniqueCode: true,
              questionText: true,
              companyTag: true,
              topic: { select: { id: true, name: true } },
              subject: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.placementAssessmentResult.findMany({
        where: { studentId },
        orderBy: { submittedAt: 'desc' },
        take: 10,
      }),
      prisma.placementPdfSource.count(),
    ]);

    const companyRows = await prisma.placementQuestion.groupBy({
      by: ['companyTag'],
      where: { isPublished: true, uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) } },
      _count: { id: true },
    });

    const progMap = new Map(progressRows.map((p) => [p.topicId, p]));
    const latestAttemptByQ = new Map<string, any>();
    for (const a of attempts) {
      if (!latestAttemptByQ.has(a.questionId)) latestAttemptByQ.set(a.questionId, a);
    }

    let totalQuestions = 0;
    let totalMaterials = 0;
    let totalTopics = 0;

    const formattedSubjects = sortPlacementSubjects(
      subjects
        .map((s) => {
          totalQuestions += s._count.questions;
          totalMaterials += s._count.learningMaterials;

          const mergedTopicMap = new Map<string, any>();
          for (const t of s.topics) {
            const p = progMap.get(t.id);
            const qCount = t._count.questions;
            const mCount = t._count.learningMaterials;
            if (qCount === 0 && mCount === 0) continue;
            const attCount = p?.attemptedCount || 0;
            const corrCount = p?.correctCount || 0;
            const incCount = p?.incorrectCount || 0;
            const canonicalName = CANONICAL_TOPIC_MERGES[t.name] || t.name;
            const existing = mergedTopicMap.get(canonicalName);
            if (!existing) {
              mergedTopicMap.set(canonicalName, {
                id: t.id,
                subjectId: s.id,
                subjectName: s.name,
                name: canonicalName,
                slug: canonicalName === t.name ? t.slug : slugifyPlacement(canonicalName),
                description: t.description,
                totalQuestions: qCount,
                totalMaterials: mCount,
                attemptedCount: attCount,
                correctCount: corrCount,
                incorrectCount: incCount,
                completedLearning: Boolean(p?.completedLearning),
                completionPercentage: 0,
              });
            } else {
              existing.id = `${existing.id},${t.id}`;
              existing.totalQuestions += qCount;
              existing.totalMaterials += mCount;
              existing.attemptedCount += attCount;
              existing.correctCount += corrCount;
              existing.incorrectCount += incCount;
              existing.completedLearning = existing.completedLearning || Boolean(p?.completedLearning);
              if (!existing.description && t.description) existing.description = t.description;
            }
          }

          const topics = sortPlacementTopics(
            Array.from(mergedTopicMap.values())
              .map((t) => ({
                ...t,
                completionPercentage:
                  t.totalQuestions > 0
                    ? Math.min(100, Math.round((t.attemptedCount / t.totalQuestions) * 100))
                    : t.completedLearning
                      ? 100
                      : 0,
              }))
              .filter((t) => t.totalQuestions > 0 || t.totalMaterials > 0)
          );

          totalTopics += topics.length;

          const sAttempted = topics.reduce((sum, t) => sum + t.attemptedCount, 0);
          const sCorrect = topics.reduce((sum, t) => sum + t.correctCount, 0);

          return {
            id: s.id,
            name: s.name,
            slug: s.slug,
            description: s.description,
            icon: s.icon,
            totalQuestions: s._count.questions,
            totalMaterials: s._count.learningMaterials,
            attemptedCount: sAttempted,
            correctCount: sCorrect,
            completionPercentage: s._count.questions > 0 ? Math.min(100, Math.round((sAttempted / s._count.questions) * 100)) : 0,
            topics,
          };
        })
        .filter((s) => s.totalQuestions > 0)
    );

    const uniqueAttempted = latestAttemptByQ.size;
    const totalCorrect = Array.from(latestAttemptByQ.values()).filter((a) => a.isCorrect === true).length;
    const totalIncorrect = Array.from(latestAttemptByQ.values()).filter((a) => a.isCorrect === false).length;
    const gradedAttempts = totalCorrect + totalIncorrect;

    return sendSuccess(res, {
      summary: {
        totalSubjects: formattedSubjects.length,
        totalTopics,
        totalQuestions,
        totalLearningMaterials: totalMaterials,
        attemptedQuestions: uniqueAttempted,
        correctAnswers: totalCorrect,
        incorrectAnswers: totalIncorrect,
        unattemptedQuestions: Math.max(0, totalQuestions - uniqueAttempted),
        overallCompletionPercentage: totalQuestions > 0 ? Math.min(100, Math.round((uniqueAttempted / totalQuestions) * 100)) : 0,
        accuracyPercentage: gradedAttempts > 0 ? Math.round((totalCorrect / gradedAttempts) * 100) : 0,
        totalPdfSources,
      },
      subjects: formattedSubjects,
      companies: companyRows
        .map((c) => ({ name: c.companyTag, count: c._count.id }))
        .sort((a, b) => b.count - a.count),
      recentActivity: attempts.slice(0, 15).map((a) => ({
        id: a.id,
        questionId: a.questionId,
        uniqueCode: a.question.uniqueCode,
        questionPreview: a.question.questionText.slice(0, 110),
        companyTag: a.question.companyTag,
        subjectName: a.question.subject.name,
        topicName: a.question.topic.name,
        selectedAnswer: a.selectedAnswer,
        isCorrect: a.isCorrect,
        mode: a.mode,
        attemptedAt: a.attemptedAt,
      })),
      recentResults,
    });
  } catch (err: any) {
    console.error('Placement dashboard error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to load Placement Training dashboard'), 500);
  }
}

export async function getPlacementTopicDetail(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { topicId } = req.params;
    const mode = req.query.mode === 'learning' ? 'learning' : 'practice';
    const company = String(req.query.company || '').trim();
    const questionType = String(req.query.questionType || '').trim();
    const search = String(req.query.search || '').trim();
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '50'), 10) || 50));

    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const { questions, materials } = await getPublishedCorpusFromFallback();
      const requestedKeys = topicId.split(',').map((s) => s.trim()).filter(Boolean);
      const matchesTopic = (item: any) =>
        requestedKeys.some((key) => {
          const [sSlug, tSlug] = key.includes('::') ? key.split('::') : ['', slugifyPlacement(key)];
          return slugifyPlacement(item.topic) === tSlug && (!sSlug || slugifyPlacement(item.subject) === sSlug);
        });
      const topicMaterials = materials.filter(matchesTopic);
      let topicQuestions = questions.filter(matchesTopic);
      if (company && company !== 'ALL') topicQuestions = topicQuestions.filter((q: any) => q.companyTag === company);
      if (questionType && questionType !== 'ALL') topicQuestions = topicQuestions.filter((q: any) => q.questionType === questionType);
      if (search) {
        const low = search.toLowerCase();
        topicQuestions = topicQuestions.filter((q: any) => q.questionText.toLowerCase().includes(low));
      }
      topicQuestions.sort(
        (a: any, b: any) =>
          Number(a.orderIndex || 0) - Number(b.orderIndex || 0) ||
          parseNumericQNum(a.questionNumberInSource) - parseNumericQNum(b.questionNumberInSource) ||
          String(a.sourceFilename || '').localeCompare(String(b.sourceFilename || '')) ||
          Number(a.sourcePageNumber || 0) - Number(b.sourcePageNumber || 0)
      );

      const mem = getMemoryStudentStore(studentId);
      const attemptMap = new Map<string, any>();
      for (const a of mem.attempts) attemptMap.set(a.questionId, a);

      const firstItem = topicQuestions[0] || topicMaterials[0];
      return sendSuccess(res, {
        subject: { id: slugifyPlacement(firstItem?.subject || 'general'), name: firstItem?.subject || 'Placement Training' },
        topic: { id: topicId, name: firstItem?.topic || topicId },
        subtopics: [],
        learningMaterials: dedupeAndCleanMaterials(
          topicMaterials.map((m: any, i: number) => ({
            ...m,
            id: m.id || `mat-${i}`,
            formulas: m.formulas || [],
            tables: m.tables || [],
            examples: m.examples || [],
            media: m.media || [],
          }))
        ),
        questions: topicQuestions.slice((page - 1) * limit, page * limit).map((q: any) => serializeQuestionForStudent(q, mode, attemptMap)),
        pagination: {
          total: topicQuestions.length,
          page,
          totalPages: Math.max(1, Math.ceil(topicQuestions.length / limit)),
          limit,
          startNumber: (page - 1) * limit + 1,
        },
      });
    }

    const requestedIds = topicId.split(',').map((s) => s.trim()).filter(Boolean);
    const matchedTopics = await prisma.placementTopic.findMany({
      where: {
        OR: [{ id: { in: requestedIds } }, { slug: { in: requestedIds } }],
        isPublished: true,
      },
      include: {
        subject: true,
        subtopics: { where: { isPublished: true }, orderBy: { orderIndex: 'asc' } },
      },
    });

    if (matchedTopics.length === 0) {
      return sendError(res, 'Placement topic not found', 404);
    }

    const topic = matchedTopics.find((t) => !CANONICAL_TOPIC_MERGES[t.name]) || matchedTopics[0];
    const topicIds = matchedTopics.map((t) => t.id);

    const whereQ: any = {
      topicId: { in: topicIds },
      isPublished: true,
      uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) },
    };
    if (company && company !== 'ALL') whereQ.companyTag = company;
    if (questionType && questionType !== 'ALL') whereQ.questionType = questionType;
    if (search) {
      whereQ.OR = [
        { questionText: { contains: search } },
        { sharedContext: { contains: search } },
        { sourceFilename: { contains: search } },
      ];
    }

    const [learningMaterials, total, rawQuestions, attempts] = await Promise.all([
      prisma.placementLearningMaterial.findMany({
        where: { topicId: { in: topicIds }, isPublished: true },
        orderBy: [{ sourcePageNumber: 'asc' }, { orderIndex: 'asc' }],
      }),
      prisma.placementQuestion.count({ where: whereQ }),
      prisma.placementQuestion.findMany({
        where: whereQ,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ orderIndex: 'asc' }, { sourcePageNumber: 'asc' }, { sourceFilename: 'asc' }, { createdAt: 'asc' }],
        include: {
          subject: { select: { id: true, name: true } },
          topic: { select: { id: true, name: true } },
          subtopic: { select: { id: true, name: true } },
          options: { orderBy: { orderIndex: 'asc' } },
          answer: true,
          explanation: true,
        },
      }),
      prisma.placementPracticeAttempt.findMany({
        where: { studentId, question: { topicId: { in: topicIds } } },
        orderBy: { attemptedAt: 'desc' },
      }),
    ]);

    const attemptMap = new Map<string, any>();
    for (const a of attempts) {
      if (!attemptMap.has(a.questionId)) attemptMap.set(a.questionId, a);
    }

    const canonicalTopicName = CANONICAL_TOPIC_MERGES[topic.name] || topic.name;
    return sendSuccess(res, {
      subject: topic.subject,
      topic: {
        id: topicId,
        name: canonicalTopicName,
        slug: topic.slug,
        description: topic.description,
      },
      subtopics: matchedTopics.flatMap((t) => t.subtopics || []),
      learningMaterials: dedupeAndCleanMaterials(
        learningMaterials.map((m) => ({
          id: m.id,
          title: m.title,
          materialType: m.materialType,
          contentMarkdown: m.contentMarkdown,
          formulas: safeJsonParse<string[]>(m.formulasJson, []),
          tables: safeJsonParse<any[]>(m.tablesJson, []),
          examples: safeJsonParse<string[]>(m.examplesJson, []),
          media: safeJsonParse<any[]>(m.mediaJson, []),
          sourceFilename: m.sourceFilename,
          sourcePageNumber: m.sourcePageNumber,
          verificationStatus: m.verificationStatus,
        }))
      ),
      questions: rawQuestions.map((q) => serializeQuestionForStudent(q, mode, attemptMap)),
      pagination: {
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        limit,
        startNumber: (page - 1) * limit + 1,
      },
    });
  } catch (err: any) {
    console.error('Topic detail error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to load placement topic'), 500);
  }
}

export async function searchPlacementQuestions(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const mode = req.query.mode === 'learning' ? 'learning' : 'practice';
    const subjectId = String(req.query.subjectId || '').trim();
    const topicId = String(req.query.topicId || '').trim();
    const company = String(req.query.company || '').trim();
    const questionType = String(req.query.questionType || '').trim();
    const search = String(req.query.search || '').trim();
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '30'), 10) || 30));

    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const { questions } = await getPublishedCorpusFromFallback();
      const filtered = questions.filter((q: any) => {
        if (subjectId && subjectId !== 'ALL' && slugifyPlacement(q.subject) !== subjectId && q.subjectId !== subjectId) return false;
        if (topicId && topicId !== 'ALL') {
          const tKey = `${slugifyPlacement(q.subject)}::${slugifyPlacement(q.topic)}`;
          const tIds = topicId.split(',').map((s) => s.trim()).filter(Boolean);
          if (!tIds.some((id) => id === tKey || id === slugifyPlacement(q.topic) || id === q.topicId)) return false;
        }
        if (company && company !== 'ALL' && q.companyTag !== company) return false;
        if (questionType && questionType !== 'ALL' && q.questionType !== questionType) return false;
        if (search && !`${q.uniqueCode || ''} ${q.questionText} ${q.sharedContext || ''} ${q.sourceFilename} ${q.companyTag}`.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      });
      filtered.sort(
        (a: any, b: any) =>
          Number(a.orderIndex || 0) - Number(b.orderIndex || 0) ||
          parseNumericQNum(a.questionNumberInSource) - parseNumericQNum(b.questionNumberInSource) ||
          String(a.sourceFilename || '').localeCompare(String(b.sourceFilename || '')) ||
          Number(a.sourcePageNumber || 0) - Number(b.sourcePageNumber || 0)
      );
      const mem = getMemoryStudentStore(studentId);
      const attemptMap = new Map<string, any>();
      for (const a of mem.attempts) attemptMap.set(a.questionId, a);
      return sendSuccess(res, {
        questions: filtered.slice((page - 1) * limit, page * limit).map((q: any) => serializeQuestionForStudent(q, mode, attemptMap)),
        pagination: {
          total: filtered.length,
          page,
          totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
          limit,
          startNumber: (page - 1) * limit + 1,
        },
      });
    }

    const where: any = {
      isPublished: true,
      uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) },
    };
    if (subjectId && subjectId !== 'ALL') where.subjectId = subjectId;
    if (topicId && topicId !== 'ALL') {
      const tIds = topicId.split(',').map((s) => s.trim()).filter(Boolean);
      where.topicId = tIds.length > 1 ? { in: tIds } : tIds[0];
    }
    if (company && company !== 'ALL') where.companyTag = company;
    if (questionType && questionType !== 'ALL') where.questionType = questionType;
    if (search) {
      where.OR = [
        { uniqueCode: { contains: search } },
        { questionText: { contains: search } },
        { sharedContext: { contains: search } },
        { sourceFilename: { contains: search } },
        { companyTag: { contains: search } },
      ];
    }

    const [total, rows, attempts] = await Promise.all([
      prisma.placementQuestion.count({ where }),
      prisma.placementQuestion.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ orderIndex: 'asc' }, { sourcePageNumber: 'asc' }, { sourceFilename: 'asc' }, { createdAt: 'asc' }],
        include: {
          subject: { select: { id: true, name: true } },
          topic: { select: { id: true, name: true } },
          subtopic: { select: { id: true, name: true } },
          options: { orderBy: { orderIndex: 'asc' } },
          answer: true,
          explanation: true,
        },
      }),
      prisma.placementPracticeAttempt.findMany({
        where: { studentId },
        orderBy: { attemptedAt: 'desc' },
      }),
    ]);

    const attemptMap = new Map<string, any>();
    for (const a of attempts) {
      if (!attemptMap.has(a.questionId)) attemptMap.set(a.questionId, a);
    }

    return sendSuccess(res, {
      questions: rows.map((q) => serializeQuestionForStudent(q, mode, attemptMap)),
      pagination: {
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        limit,
        startNumber: (page - 1) * limit + 1,
      },
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to search placement questions'), 500);
  }
}

export async function submitPlacementAnswer(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { id } = req.params;
    const { selectedAnswer = '', mode = 'PRACTICE', timeSpentSeconds = 0 } = req.body || {};

    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const { questions } = await getPublishedCorpusFromFallback();
      const q = questions.find((item: any) => item.id === id || item.uniqueCode === id);
      if (!q) return sendError(res, 'Placement question not found', 404);
      const { isEvaluated, isCorrect } = evaluateStudentResponse(q, String(selectedAnswer || ''));
      const mem = getMemoryStudentStore(studentId);
      mem.attempts.push({
        id: crypto.randomUUID(),
        questionId: q.id,
        uniqueCode: q.uniqueCode,
        questionPreview: String(q.questionText || '').slice(0, 110),
        companyTag: q.companyTag,
        subjectName: q.subject,
        topicName: q.topic,
        selectedAnswer: String(selectedAnswer || ''),
        isCorrect,
        mode: String(mode || 'PRACTICE').toUpperCase(),
        attemptedAt: new Date().toISOString(),
      });
      return sendSuccess(res, {
        questionId: q.id,
        isEvaluated,
        isCorrect,
        selectedAnswer: String(selectedAnswer || ''),
        isAnswerAvailable: Boolean(q.isAnswerAvailable),
        correctOptionKey: q.correctOptionKey || null,
        answerText: q.answerText || 'Answer Not Available',
        explanationText: q.explanationText || '',
        formulaUsed: q.formulaUsed || q.formula || null,
        codeSnippet: q.codeSnippet || null,
        sampleAnswers: q.sampleAnswers || [],
        verificationNotes: q.verificationNotes || '',
        sourceFilename: q.sourceFilename,
        sourcePageNumber: q.sourcePageNumber,
      });
    }

    const question = await prisma.placementQuestion.findFirst({
      where: { id, isPublished: true },
      include: {
        options: { orderBy: { orderIndex: 'asc' } },
        answer: true,
        explanation: true,
      },
    });

    if (!question) {
      return sendError(res, 'Placement question not found', 404);
    }

    const { isEvaluated, isCorrect } = evaluateStudentResponse(question, String(selectedAnswer || ''));

    await prisma.placementPracticeAttempt.create({
      data: {
        studentId,
        questionId: question.id,
        selectedAnswer: String(selectedAnswer || '').slice(0, 4000),
        mode: ['LEARNING', 'PRACTICE', 'TEST'].includes(String(mode).toUpperCase()) ? String(mode).toUpperCase() : 'PRACTICE',
        isCorrect,
        timeSpentSeconds: Math.max(0, Math.min(7200, Number(timeSpentSeconds) || 0)),
      },
    });

    // Recalculate topic progress accurately from distinct questions attempted by student
    const [topicQTotal, topicAttempts] = await Promise.all([
      prisma.placementQuestion.count({ where: { topicId: question.topicId, isPublished: true } }),
      prisma.placementPracticeAttempt.findMany({
        where: { studentId, question: { topicId: question.topicId } },
        orderBy: { attemptedAt: 'desc' },
      }),
    ]);

    const latestByQ = new Map<string, any>();
    for (const a of topicAttempts) {
      if (!latestByQ.has(a.questionId)) latestByQ.set(a.questionId, a);
    }
    const attemptedCount = latestByQ.size;
    const correctCount = Array.from(latestByQ.values()).filter((a) => a.isCorrect === true).length;
    const incorrectCount = Array.from(latestByQ.values()).filter((a) => a.isCorrect === false).length;

    await prisma.placementStudentProgress.upsert({
      where: { studentId_topicId: { studentId, topicId: question.topicId } },
      update: {
        totalQuestions: topicQTotal,
        attemptedCount,
        correctCount,
        incorrectCount,
        lastActivityAt: new Date(),
      },
      create: {
        studentId,
        subjectId: question.subjectId,
        topicId: question.topicId,
        totalQuestions: topicQTotal,
        attemptedCount,
        correctCount,
        incorrectCount,
      },
    });

    return sendSuccess(res, {
      questionId: question.id,
      isEvaluated,
      isCorrect,
      selectedAnswer: String(selectedAnswer || ''),
      isAnswerAvailable: Boolean(question.answer?.isAnswerAvailable),
      correctOptionKey: question.answer?.correctOptionKey || null,
      answerText: question.answer?.answerText || 'Answer Not Available',
      explanationText: question.explanation?.explanationText || '',
      formulaUsed: question.explanation?.formulaUsed || question.formula || null,
      codeSnippet: question.codeSnippet || null,
      sampleAnswers: safeJsonParse<string[]>(question.explanation?.sampleAnswersJson, []),
      verificationNotes: question.verificationNotes || '',
      sourceFilename: question.sourceFilename,
      sourcePageNumber: question.sourcePageNumber,
    });
  } catch (err: any) {
    console.error('Submit placement answer error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to evaluate answer'), 500);
  }
}

export async function markTopicLearningCompleted(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { topicId } = req.params;
    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const mem = getMemoryStudentStore(studentId);
      mem.completedTopicIds.add(topicId);
      return sendSuccess(res, { topicId, completedLearning: true }, 'Learning material marked complete');
    }
    const primaryTopicId = topicId.split(',').map((s) => s.trim()).filter(Boolean)[0] || topicId;
    const topic = await prisma.placementTopic.findUnique({ where: { id: primaryTopicId } });
    if (!topic) return sendError(res, 'Topic not found', 404);

    const totalQ = await prisma.placementQuestion.count({ where: { topicId: primaryTopicId, isPublished: true } });
    const progress = await prisma.placementStudentProgress.upsert({
      where: { studentId_topicId: { studentId, topicId: primaryTopicId } },
      update: { completedLearning: true, totalQuestions: totalQ, lastActivityAt: new Date() },
      create: {
        studentId,
        subjectId: topic.subjectId,
        topicId: primaryTopicId,
        totalQuestions: totalQ,
        completedLearning: true,
      },
    });

    return sendSuccess(res, progress, 'Learning material marked complete');
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to update learning progress'), 500);
  }
}

export async function startPlacementTest(req: AuthRequest, res: Response) {
  try {
    const { mode = 'TOPIC_TEST', topicId, subjectId, companyTag, count = 20 } = req.body || {};
    const limit = Math.min(50, Math.max(5, Number(count) || 20));
    const dbReady = await isPlacementDbReady();

    if (!dbReady) {
      const { questions } = await getPublishedCorpusFromFallback();
      const evalTypes = new Set(['MCQ', 'NUMERICAL', 'FILL_IN_BLANK', 'TRUE_FALSE', 'LOGICAL_REASONING', 'VERBAL_ABILITY']);
      const pool = questions.filter((q: any) => {
        if (!q.isAnswerAvailable || !evalTypes.has(String(q.questionType || '').toUpperCase())) return false;
        if (subjectId && subjectId !== 'ALL' && slugifyPlacement(q.subject) !== subjectId) return false;
        if (topicId && topicId !== 'ALL') {
          const tKey = `${slugifyPlacement(q.subject)}::${slugifyPlacement(q.topic)}`;
          const tIds = String(topicId).split(',').map((s) => s.trim()).filter(Boolean);
          if (!tIds.some((id) => id === tKey || id === slugifyPlacement(q.topic))) return false;
        }
        if (companyTag && companyTag !== 'ALL' && q.companyTag !== companyTag) return false;
        return true;
      });
      if (pool.length === 0) return sendError(res, 'No published evaluable questions match filters.', 404);
      const picked = [...pool];
      for (let i = picked.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1);
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
      const chosen = picked.slice(0, limit);
      return sendSuccess(res, {
        mode: mode === 'FULL_ASSESSMENT' ? 'FULL_ASSESSMENT' : 'TOPIC_TEST',
        title: topicId ? `Topic Test — ${chosen[0].topic}` : subjectId ? `Subject Test — ${chosen[0].subject}` : 'Full Placement Aptitude & Verbal Assessment',
        durationMinutes: Math.max(10, Math.ceil(chosen.length * 1.2)),
        questions: chosen.map((q: any) => serializeQuestionForStudent(q, 'test')),
      });
    }

    const where: any = {
      isPublished: true,
      uniqueCode: { notIn: Array.from(HIDDEN_PLACEMENT_CODES) },
      answer: { isAnswerAvailable: true },
      questionType: { in: ['MCQ', 'NUMERICAL', 'FILL_IN_BLANK', 'TRUE_FALSE', 'LOGICAL_REASONING', 'VERBAL_ABILITY'] },
    };
    if (topicId && topicId !== 'ALL') {
      const tIds = String(topicId).split(',').map((s) => s.trim()).filter(Boolean);
      where.topicId = tIds.length > 1 ? { in: tIds } : tIds[0];
    }
    if (subjectId && subjectId !== 'ALL') where.subjectId = String(subjectId);
    if (companyTag && companyTag !== 'ALL') where.companyTag = String(companyTag);

    const pool = await prisma.placementQuestion.findMany({
      where,
      take: 250,
      include: {
        subject: { select: { id: true, name: true } },
        topic: { select: { id: true, name: true } },
        options: { orderBy: { orderIndex: 'asc' } },
      },
    });

    if (pool.length === 0) {
      return sendError(res, 'No published evaluable questions match the selected test filters yet.', 404);
    }

    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const chosen = shuffled.slice(0, limit);

    return sendSuccess(res, {
      mode: mode === 'FULL_ASSESSMENT' ? 'FULL_ASSESSMENT' : 'TOPIC_TEST',
      title: topicId
        ? `Topic Test — ${chosen[0].topic.name}`
        : subjectId
          ? `Subject Test — ${chosen[0].subject.name}`
          : 'Full Placement Aptitude & Verbal Assessment',
      durationMinutes: Math.max(10, Math.ceil(chosen.length * 1.2)),
      questions: chosen.map((q) => serializeQuestionForStudent(q, 'test')),
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to prepare placement test'), 500);
  }
}

export async function submitPlacementTest(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const {
      title = 'Placement Practice Test',
      mode = 'TOPIC_TEST',
      subjectId,
      topicId,
      answers = {},
      questionIds = [],
      timeTakenSeconds = 0,
    } = req.body || {};

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return sendError(res, 'questionIds array is required', 400);
    }

    const cleanIds = questionIds.map((id: any) => String(id)).slice(0, 100);
    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const { questions } = await getPublishedCorpusFromFallback();
      const qMap = new Map(questions.map((q: any) => [q.id, q]));
      let attempted = 0;
      let correct = 0;
      let incorrect = 0;
      const breakdown: any[] = [];
      for (const qid of cleanIds) {
        const q: any = qMap.get(qid);
        if (!q) continue;
        const submitted = String(answers[qid] || '').trim();
        let isCorrect: boolean | null = null;
        if (submitted) {
          attempted += 1;
          isCorrect = evaluateStudentResponse(q, submitted).isCorrect;
          if (isCorrect === true) correct += 1;
          else if (isCorrect === false) incorrect += 1;
        }
        breakdown.push({
          questionId: q.id,
          uniqueCode: q.uniqueCode,
          questionText: q.questionText,
          topicName: q.topic,
          subjectName: q.subject,
          sourceFilename: q.sourceFilename,
          sourcePageNumber: q.sourcePageNumber,
          selectedAnswer: submitted || null,
          isCorrect,
          correctOptionKey: q.correctOptionKey || null,
          answerText: q.answerText || 'Answer Not Available',
          explanationText: q.explanationText || '',
          options: q.options || [],
        });
      }
      const totalQuestions = breakdown.length;
      const scorePercentage = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 1000) / 10 : 0;
      const savedResult = {
        id: crypto.randomUUID(),
        title: String(title).slice(0, 180),
        mode: mode === 'FULL_ASSESSMENT' ? 'FULL_ASSESSMENT' : 'TOPIC_TEST',
        totalQuestions,
        attemptedQuestions: attempted,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        scorePercentage,
        timeTakenSeconds: Math.max(0, Number(timeTakenSeconds) || 0),
        submittedAt: new Date().toISOString(),
      };
      getMemoryStudentStore(studentId).results.push(savedResult);
      return sendSuccess(res, { result: savedResult, breakdown }, 'Placement assessment submitted and graded');
    }
    const dbQuestions = await prisma.placementQuestion.findMany({
      where: { id: { in: cleanIds }, isPublished: true },
      include: {
        options: { orderBy: { orderIndex: 'asc' } },
        answer: true,
        explanation: true,
        subject: { select: { id: true, name: true } },
        topic: { select: { id: true, name: true } },
      },
    });

    const qMap = new Map(dbQuestions.map((q) => [q.id, q]));
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    const breakdown: any[] = [];

    for (const qid of cleanIds) {
      const q = qMap.get(qid);
      if (!q) continue;
      const submitted = String(answers[qid] || '').trim();
      const hasSubmitted = submitted.length > 0;
      let isCorrect: boolean | null = null;
      if (hasSubmitted) {
        attempted += 1;
        const evalRes = evaluateStudentResponse(q, submitted);
        isCorrect = evalRes.isCorrect;
        if (isCorrect === true) correct += 1;
        else if (isCorrect === false) incorrect += 1;

        await prisma.placementPracticeAttempt.create({
          data: {
            studentId,
            questionId: q.id,
            selectedAnswer: submitted.slice(0, 1000),
            mode: 'TEST',
            isCorrect,
            timeSpentSeconds: 0,
          },
        });
      }

      breakdown.push({
        questionId: q.id,
        uniqueCode: q.uniqueCode,
        questionText: q.questionText,
        topicName: q.topic.name,
        subjectName: q.subject.name,
        sourceFilename: q.sourceFilename,
        sourcePageNumber: q.sourcePageNumber,
        selectedAnswer: submitted || null,
        isCorrect,
        correctOptionKey: q.answer?.correctOptionKey || null,
        answerText: q.answer?.answerText || 'Answer Not Available',
        explanationText: q.explanation?.explanationText || '',
        options: q.options,
      });
    }

    const totalQuestions = breakdown.length;
    const scorePercentage = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 1000) / 10 : 0;

    const savedResult = await prisma.placementAssessmentResult.create({
      data: {
        studentId,
        title: String(title).slice(0, 180),
        mode: mode === 'FULL_ASSESSMENT' ? 'FULL_ASSESSMENT' : 'TOPIC_TEST',
        subjectId: subjectId || null,
        topicId: topicId || null,
        totalQuestions,
        attemptedQuestions: attempted,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        scorePercentage,
        timeTakenSeconds: Math.max(0, Number(timeTakenSeconds) || 0),
        answersJson: JSON.stringify(answers),
      },
    });

    return sendSuccess(res, {
      result: savedResult,
      breakdown,
    }, 'Placement assessment submitted and graded');
  } catch (err: any) {
    console.error('Submit placement test error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to grade placement test'), 500);
  }
}

export async function getPlacementTestResults(req: AuthRequest, res: Response) {
  try {
    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      return sendSuccess(res, getMemoryStudentStore(req.user!.id).results.slice().reverse());
    }
    const results = await prisma.placementAssessmentResult.findMany({
      where: { studentId: req.user!.id },
      orderBy: { submittedAt: 'desc' },
      take: 30,
    });
    return sendSuccess(res, results);
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to load test results'), 500);
  }
}

// ============================================================================
// ADMIN PLACEMENT CONTENT MANAGEMENT, VERIFICATION & PDF DIGITIZATION
// ============================================================================

export async function adminGetPlacementOverview(req: AuthRequest, res: Response) {
  try {
    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const raw = loadBundledPlacementCorpus();
      const qs = raw?.questions || [];
      const mats = raw?.learningMaterials || [];
      const sources = (raw?.sources || []).map((s, idx) => ({
        id: s.fileHash || `src-${idx}`,
        filename: s.filename,
        fileHash: s.fileHash,
        fileSizeBytes: s.fileSizeBytes || 0,
        companyTag: s.companyTag || 'General',
        documentType: s.documentType || 'MCQ_PAPER',
        totalPages: s.totalPages || 1,
        pagesProcessed: s.pagesProcessed || s.totalPages || 1,
        questionsIdentified: s.questionsIdentified || 0,
        questionsDigitized: s.questionsDigitized || 0,
        questionsVerified: s.questionsVerified || 0,
        questionsNeedingManualFix: s.questionsNeedingManualFix || 0,
        questionsMissingAnswer: s.questionsMissingAnswer || 0,
        duplicateCount: s.duplicateCount || 0,
        learningMaterialsCount: s.learningMaterialsCount || 0,
        extractionStatus: 'REVIEWED',
        createdAt: new Date().toISOString(),
      }));

      const subjMap = new Map<string, any>();
      for (const q of qs) {
        const sSlug = slugifyPlacement(q.subject);
        const tSlug = slugifyPlacement(q.topic);
        if (!subjMap.has(sSlug)) subjMap.set(sSlug, { id: sSlug, name: q.subject, topics: [] });
        const sub = subjMap.get(sSlug);
        if (!sub.topics.some((t: any) => t.id === `${sSlug}::${tSlug}`)) {
          sub.topics.push({ id: `${sSlug}::${tSlug}`, name: q.topic });
        }
      }

      return sendSuccess(res, {
        stats: {
          totalPdfs: sources.length,
          totalQuestions: qs.length,
          publishedQuestions: qs.filter((q: any) => q.isPublished !== false && q.verificationStatus !== 'REJECTED').length,
          pendingReview: qs.filter((q: any) => q.verificationStatus === 'PENDING_REVIEW').length,
          needsVerification: qs.filter((q: any) => q.verificationStatus === 'NEEDS_VERIFICATION').length,
          missingAnswers: qs.filter((q: any) => !q.isAnswerAvailable).length,
          duplicates: qs.filter((q: any) => Boolean(q.isDuplicate)).length,
          rejectedQuestions: qs.filter((q: any) => q.verificationStatus === 'REJECTED').length,
          totalMaterials: mats.length,
          publishedMaterials: mats.filter((m: any) => m.isPublished !== false).length,
        },
        pdfSources: sources,
        subjects: Array.from(subjMap.values()),
      });
    }

    const [
      totalPdfs,
      totalQuestions,
      publishedQuestions,
      pendingReview,
      needsVerification,
      missingAnswers,
      duplicates,
      rejectedQuestions,
      totalMaterials,
      publishedMaterials,
      pdfSources,
      subjects,
    ] = await Promise.all([
      prisma.placementPdfSource.count(),
      prisma.placementQuestion.count(),
      prisma.placementQuestion.count({ where: { isPublished: true } }),
      prisma.placementQuestion.count({ where: { verificationStatus: 'PENDING_REVIEW' } }),
      prisma.placementQuestion.count({ where: { verificationStatus: 'NEEDS_VERIFICATION' } }),
      prisma.placementQuestion.count({ where: { answer: { isAnswerAvailable: false } } }),
      prisma.placementQuestion.count({ where: { isDuplicate: true } }),
      prisma.placementQuestion.count({ where: { verificationStatus: 'REJECTED' } }),
      prisma.placementLearningMaterial.count(),
      prisma.placementLearningMaterial.count({ where: { isPublished: true } }),
      prisma.placementPdfSource.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.placementSubject.findMany({
        orderBy: { name: 'asc' },
        include: { topics: { orderBy: { name: 'asc' } } },
      }),
    ]);

    return sendSuccess(res, {
      stats: {
        totalPdfs,
        totalQuestions,
        publishedQuestions,
        pendingReview,
        needsVerification,
        missingAnswers,
        duplicates,
        rejectedQuestions,
        totalMaterials,
        publishedMaterials,
      },
      pdfSources,
      subjects,
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to load placement admin overview'), 500);
  }
}

export async function adminUploadPlacementFiles(req: AuthRequest, res: Response) {
  try {
    const files = (req.files as Express.Multer.File[]) || (req.file ? [req.file] : []);
    if (!files.length) {
      return sendError(res, 'Please select at least one PDF or DOCX file to digitize.', 400);
    }

    const results: any[] = [];
    for (const file of files) {
      const processed = await processAdminPlacementUpload({
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        uploadedById: req.user!.id,
      });
      results.push(processed);
    }

    clearPlacementCorpusCache();
    await logAuditEvent({
      userId: req.user!.id,
      action: 'PLACEMENT_PDF_UPLOADED',
      entityType: 'PLACEMENT_PDF',
      details: `Processed ${files.length} placement file(s) for review`,
      ipAddress: req.ip,
    });

    return sendSuccess(res, { results }, 'PDF extraction completed. Content is queued for Admin verification.', 201);
  } catch (err: any) {
    console.error('Admin placement upload error:', err);
    return sendError(res, getPublicErrorMessage(err, err?.message || 'PDF digitization failed'), 400);
  }
}

export async function adminListQuestions(req: AuthRequest, res: Response) {
  try {
    const filter = String(req.query.filter || 'ALL').toUpperCase();
    const pdfSourceId = String(req.query.pdfSourceId || '').trim();
    const subjectId = String(req.query.subjectId || '').trim();
    const topicId = String(req.query.topicId || '').trim();
    const search = String(req.query.search || '').trim();
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '25'), 10) || 25));

    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const raw = loadBundledPlacementCorpus();
      const sourceMatch = (raw?.sources || []).find((s) => s.fileHash === pdfSourceId);
      let rows = (raw?.questions || []).filter((q: any) => {
        if (pdfSourceId && pdfSourceId !== 'ALL') {
          if (sourceMatch && q.sourceFilename !== sourceMatch.filename && q.sourceFilename !== pdfSourceId) return false;
        }
        if (subjectId && subjectId !== 'ALL' && slugifyPlacement(q.subject) !== subjectId) return false;
        if (filter === 'PENDING_REVIEW' && q.verificationStatus !== 'PENDING_REVIEW') return false;
        if (filter === 'NEEDS_VERIFICATION' && q.verificationStatus !== 'NEEDS_VERIFICATION') return false;
        if (filter === 'MISSING_ANSWER' && q.isAnswerAvailable) return false;
        if (filter === 'DUPLICATES' && !q.isDuplicate) return false;
        if (filter === 'PUBLISHED' && !q.isPublished) return false;
        if (filter === 'UNPUBLISHED' && q.isPublished) return false;
        if (filter === 'REJECTED' && q.verificationStatus !== 'REJECTED') return false;
        if (search) {
          const hay = `${q.uniqueCode || ''} ${q.questionText} ${q.sourceFilename} ${q.companyTag}`.toLowerCase();
          if (!hay.includes(search.toLowerCase())) return false;
        }
        return true;
      });
      const total = rows.length;
      const sliced = rows.slice((page - 1) * limit, page * limit).map((q: any) => ({
        ...q,
        subject: { id: slugifyPlacement(q.subject), name: q.subject },
        topic: { id: `${slugifyPlacement(q.subject)}::${slugifyPlacement(q.topic)}`, name: q.topic },
        answer: {
          answerText: q.answerText || 'Answer Not Available',
          correctOptionKey: q.correctOptionKey || null,
          isAnswerAvailable: Boolean(q.isAnswerAvailable),
        },
        explanation: {
          explanationText: q.explanationText || '',
          formulaUsed: q.formulaUsed || q.formula || null,
        },
        media: q.media || [],
        sampleAnswers: q.sampleAnswers || [],
      }));
      return sendSuccess(res, {
        questions: sliced,
        pagination: { total, page, totalPages: Math.max(1, Math.ceil(total / limit)), limit },
      });
    }

    const where: any = {};
    if (pdfSourceId && pdfSourceId !== 'ALL') where.pdfSourceId = pdfSourceId;
    if (subjectId && subjectId !== 'ALL') where.subjectId = subjectId;
    if (topicId && topicId !== 'ALL') where.topicId = topicId;

    if (filter === 'PENDING_REVIEW') where.verificationStatus = 'PENDING_REVIEW';
    else if (filter === 'NEEDS_VERIFICATION') where.verificationStatus = 'NEEDS_VERIFICATION';
    else if (filter === 'MISSING_ANSWER') where.answer = { isAnswerAvailable: false };
    else if (filter === 'DUPLICATES') where.isDuplicate = true;
    else if (filter === 'PUBLISHED') where.isPublished = true;
    else if (filter === 'UNPUBLISHED') where.isPublished = false;
    else if (filter === 'REJECTED') where.verificationStatus = 'REJECTED';

    if (search) {
      where.OR = [
        { uniqueCode: { contains: search } },
        { questionText: { contains: search } },
        { sourceFilename: { contains: search } },
        { companyTag: { contains: search } },
      ];
    }

    const [total, questions] = await Promise.all([
      prisma.placementQuestion.count({ where }),
      prisma.placementQuestion.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ sourceFilename: 'asc' }, { orderIndex: 'asc' }, { sourcePageNumber: 'asc' }, { createdAt: 'desc' }],
        include: {
          subject: { select: { id: true, name: true } },
          topic: { select: { id: true, name: true } },
          subtopic: { select: { id: true, name: true } },
          options: { orderBy: { orderIndex: 'asc' } },
          answer: true,
          explanation: true,
        },
      }),
    ]);

    return sendSuccess(res, {
      questions: questions.map((q) => ({
        ...q,
        media: safeJsonParse<any[]>(q.mediaJson, []),
        sampleAnswers: safeJsonParse<string[]>(q.explanation?.sampleAnswersJson, []),
      })),
      pagination: { total, page, totalPages: Math.max(1, Math.ceil(total / limit)), limit },
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to list admin placement questions'), 500);
  }
}

export async function adminUpdateQuestion(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const {
      questionText,
      sharedContext,
      questionType,
      subjectName,
      topicName,
      subtopicName,
      options,
      answerText,
      correctOptionKey,
      isAnswerAvailable,
      explanationText,
      formulaUsed,
      codeSnippet,
      verificationNotes,
      verificationStatus,
      isPublished,
    } = req.body || {};

    const existing = await prisma.placementQuestion.findUnique({ where: { id } });
    if (!existing) return sendError(res, 'Placement question not found', 404);

    let hierarchyUpdate: any = {};
    if (subjectName && topicName) {
      const { subject, topic, subtopic } = await ensureSubjectHierarchy(subjectName, topicName, subtopicName);
      hierarchyUpdate = {
        subjectId: subject.id,
        topicId: topic.id,
        subtopicId: subtopic?.id || null,
      };
    }

    const cleanCorrectKey = correctOptionKey ? String(correctOptionKey).trim().toUpperCase() : null;
    const cleanAnswerText = answerText !== undefined ? String(answerText).trim() : undefined;
    const ansAvail =
      isAnswerAvailable !== undefined
        ? Boolean(isAnswerAvailable)
        : Boolean(cleanAnswerText && cleanAnswerText !== 'Answer Not Available');

    await prisma.placementQuestion.update({
      where: { id },
      data: {
        ...hierarchyUpdate,
        ...(questionText !== undefined ? { questionText: String(questionText) } : {}),
        ...(sharedContext !== undefined ? { sharedContext: sharedContext ? String(sharedContext) : null } : {}),
        ...(questionType !== undefined ? { questionType: String(questionType) } : {}),
        ...(formulaUsed !== undefined ? { formula: formulaUsed ? String(formulaUsed) : null } : {}),
        ...(codeSnippet !== undefined ? { codeSnippet: codeSnippet ? String(codeSnippet) : null } : {}),
        ...(verificationNotes !== undefined ? { verificationNotes: verificationNotes ? String(verificationNotes) : null } : {}),
        ...(verificationStatus !== undefined ? { verificationStatus: String(verificationStatus) } : {}),
        ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
        reviewedById: req.user!.id,
        reviewedAt: new Date(),
      },
    });

    if (Array.isArray(options)) {
      await prisma.placementQuestionOption.deleteMany({ where: { questionId: id } });
      if (options.length > 0) {
        await prisma.placementQuestionOption.createMany({
          data: options.map((o: any, idx: number) => {
            const key = String(o.optionKey || String.fromCharCode(65 + idx)).toUpperCase();
            return {
              questionId: id,
              optionKey: key,
              optionText: String(o.optionText || ''),
              isCorrect: cleanCorrectKey ? key === cleanCorrectKey : Boolean(o.isCorrect),
              orderIndex: Number(o.orderIndex || idx + 1),
            };
          }),
        });
      }
    } else if (cleanCorrectKey) {
      await prisma.placementQuestionOption.updateMany({ where: { questionId: id }, data: { isCorrect: false } });
      await prisma.placementQuestionOption.updateMany({
        where: { questionId: id, optionKey: cleanCorrectKey },
        data: { isCorrect: true },
      });
    }

    if (cleanAnswerText !== undefined || cleanCorrectKey !== undefined || isAnswerAvailable !== undefined) {
      await prisma.placementQuestionAnswer.upsert({
        where: { questionId: id },
        update: {
          answerText: cleanAnswerText || 'Answer Not Available',
          correctOptionKey: cleanCorrectKey,
          isAnswerAvailable: ansAvail,
          verifiedById: req.user!.id,
        },
        create: {
          questionId: id,
          answerText: cleanAnswerText || 'Answer Not Available',
          correctOptionKey: cleanCorrectKey,
          isAnswerAvailable: ansAvail,
          verifiedById: req.user!.id,
        },
      });
    }

    if (explanationText !== undefined || formulaUsed !== undefined) {
      await prisma.placementQuestionExplanation.upsert({
        where: { questionId: id },
        update: {
          ...(explanationText !== undefined ? { explanationText: String(explanationText) } : {}),
          ...(formulaUsed !== undefined ? { formulaUsed: formulaUsed ? String(formulaUsed) : null } : {}),
        },
        create: {
          questionId: id,
          explanationText: String(explanationText || ''),
          formulaUsed: formulaUsed ? String(formulaUsed) : null,
        },
      });
    }

    clearPlacementCorpusCache();
    const updated = await prisma.placementQuestion.findUnique({
      where: { id },
      include: { subject: true, topic: true, options: { orderBy: { orderIndex: 'asc' } }, answer: true, explanation: true },
    });
    return sendSuccess(res, updated, 'Question updated and verified');
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to update placement question'), 500);
  }
}

export async function adminReviewQuestion(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const action = String(req.body?.action || '').toUpperCase();

    const updateData: any = { reviewedById: req.user!.id, reviewedAt: new Date() };
    if (action === 'VERIFY') {
      updateData.verificationStatus = 'VERIFIED';
    } else if (action === 'VERIFY_AND_PUBLISH' || action === 'APPROVE') {
      updateData.verificationStatus = 'VERIFIED';
      updateData.isPublished = true;
    } else if (action === 'PUBLISH') {
      updateData.isPublished = true;
    } else if (action === 'UNPUBLISH') {
      updateData.isPublished = false;
    } else if (action === 'REJECT') {
      updateData.verificationStatus = 'REJECTED';
      updateData.isPublished = false;
    } else if (action === 'MARK_NEEDS_VERIFICATION') {
      updateData.verificationStatus = 'NEEDS_VERIFICATION';
      updateData.isPublished = false;
    } else {
      return sendError(res, 'Invalid review action', 400);
    }

    const updated = await prisma.placementQuestion.update({
      where: { id },
      data: updateData,
    });
    clearPlacementCorpusCache();
    return sendSuccess(res, updated, `Question updated (${action})`);
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Review action failed'), 500);
  }
}

export async function adminBulkReviewQuestions(req: AuthRequest, res: Response) {
  try {
    const { ids = [], action = '' } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return sendError(res, 'Select at least one question ID', 400);
    }
    const cleanIds = ids.map((x: any) => String(x)).slice(0, 500);
    const act = String(action).toUpperCase();

    if (act === 'DELETE_DUPLICATES') {
      const del = await prisma.placementQuestion.deleteMany({
        where: { id: { in: cleanIds }, isDuplicate: true },
      });
      clearPlacementCorpusCache();
      return sendSuccess(res, { affected: del.count }, `Deleted ${del.count} duplicate question(s)`);
    }

    const data: any = { reviewedById: req.user!.id, reviewedAt: new Date() };
    if (act === 'VERIFY_AND_PUBLISH') {
      data.verificationStatus = 'VERIFIED';
      data.isPublished = true;
    } else if (act === 'UNPUBLISH') {
      data.isPublished = false;
    } else if (act === 'REJECT') {
      data.verificationStatus = 'REJECTED';
      data.isPublished = false;
    } else {
      return sendError(res, 'Unsupported bulk action', 400);
    }

    const upd = await prisma.placementQuestion.updateMany({ where: { id: { in: cleanIds } }, data });
    clearPlacementCorpusCache();
    return sendSuccess(res, { affected: upd.count }, `Updated ${upd.count} question(s)`);
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Bulk review action failed'), 500);
  }
}

export async function adminListMaterials(req: AuthRequest, res: Response) {
  try {
    const pdfSourceId = String(req.query.pdfSourceId || '').trim();
    const dbReady = await isPlacementDbReady();
    if (!dbReady) {
      const raw = loadBundledPlacementCorpus();
      const sourceMatch = (raw?.sources || []).find((s) => s.fileHash === pdfSourceId);
      const mats = (raw?.learningMaterials || [])
        .filter((m: any) => !pdfSourceId || pdfSourceId === 'ALL' || (sourceMatch && m.sourceFilename === sourceMatch.filename))
        .slice(0, 100)
        .map((m: any) => ({
          ...m,
          subject: { id: slugifyPlacement(m.subject), name: m.subject },
          topic: { id: `${slugifyPlacement(m.subject)}::${slugifyPlacement(m.topic)}`, name: m.topic },
        }));
      return sendSuccess(res, mats);
    }
    const where: any = {};
    if (pdfSourceId && pdfSourceId !== 'ALL') where.pdfSourceId = pdfSourceId;

    const materials = await prisma.placementLearningMaterial.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { sourcePageNumber: 'asc' }],
      take: 100,
      include: {
        subject: { select: { id: true, name: true } },
        topic: { select: { id: true, name: true } },
      },
    });

    return sendSuccess(res, materials);
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to list learning materials'), 500);
  }
}

export async function adminUpdateOrReviewMaterial(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { title, contentMarkdown, verificationStatus, isPublished, action } = req.body || {};
    const data: any = {};
    if (title !== undefined) data.title = String(title).slice(0, 300);
    if (contentMarkdown !== undefined) data.contentMarkdown = String(contentMarkdown);
    if (verificationStatus !== undefined) data.verificationStatus = String(verificationStatus);
    if (isPublished !== undefined) data.isPublished = Boolean(isPublished);

    if (action === 'VERIFY_AND_PUBLISH') {
      data.verificationStatus = 'VERIFIED';
      data.isPublished = true;
    } else if (action === 'UNPUBLISH') {
      data.isPublished = false;
    } else if (action === 'REJECT') {
      data.verificationStatus = 'REJECTED';
      data.isPublished = false;
    }

    const updated = await prisma.placementLearningMaterial.update({ where: { id }, data });
    clearPlacementCorpusCache();
    return sendSuccess(res, updated, 'Learning material updated');
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to update material'), 500);
  }
}

export async function adminDeletePdfSource(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    await prisma.placementPdfSource.delete({ where: { id } });
    clearPlacementCorpusCache();
    return sendSuccess(res, null, 'PDF source and its extracted records deleted');
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to delete PDF source'), 500);
  }
}
