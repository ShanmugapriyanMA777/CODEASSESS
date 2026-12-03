import { Response } from 'express';
import { prisma } from '../prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { logAuditEvent } from '../utils/audit.js';
import { getPublicErrorMessage } from '../config/securityConfig.js';

/**
 * Get Aptitude questions with filters, search, and pagination
 */
export async function getAptitudeQuestions(req: AuthRequest, res: Response) {
  try {
    const { category, subCategory, difficulty, search, page = '1', limit = '50', mode } = req.query;
    const pageNum = parseInt(page as string, 10) || 1;
    const take = parseInt(limit as string, 10) || 50;
    const skip = (pageNum - 1) * take;

    const where: any = {};
    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';

    // Students only see published questions
    if (!isAdmin) {
      where.isPublished = true;
    }

    if (category && category !== 'All') {
      where.category = category as string;
    }

    if (subCategory && subCategory !== 'All') {
      where.subCategory = subCategory as string;
    }

    if (difficulty && difficulty !== 'All') {
      where.difficulty = difficulty as string;
    }

    if (search) {
      where.OR = [
        { question: { contains: search as string } },
        { subCategory: { contains: search as string } },
      ];
    }

    const [total, rawQuestions] = await Promise.all([
      prisma.aptitudeQuestion.count({ where }),
      prisma.aptitudeQuestion.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          bookmarks: req.user?.id ? { where: { studentId: req.user.id } } : false,
          practiceAttempts: req.user?.id
            ? {
                where: { studentId: req.user.id },
                orderBy: { createdAt: 'desc' },
                take: 1,
              }
            : false,
        },
      }),
    ]);

    // Format questions and sanitize security-critical fields for students in practice/test mode
    const questions = rawQuestions.map((q) => {
      let options = [];
      try {
        options = JSON.parse(q.optionsJson);
      } catch (_) {
        options = [];
      }

      const isBookmarked = q.bookmarks && q.bookmarks.length > 0;
      const lastAttempt = q.practiceAttempts && q.practiceAttempts.length > 0 ? q.practiceAttempts[0] : null;

      // In admin mode or if the question was already attempted by student in practice, show explanation
      const showAnswers = isAdmin || (mode === 'review' && lastAttempt);

      return {
        id: q.id,
        question: q.question,
        category: q.category,
        subCategory: q.subCategory,
        difficulty: q.difficulty,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        options,
        isPublished: q.isPublished,
        createdAt: q.createdAt,
        isBookmarked: Boolean(isBookmarked),
        lastAttempt: lastAttempt
          ? {
              selectedOption: lastAttempt.selectedOption,
              isCorrect: lastAttempt.isCorrect,
              attemptedAt: lastAttempt.createdAt,
            }
          : null,
        // Only return answer & explanations if permitted
        ...(showAnswers
          ? {
              correctOption: q.correctOption,
              explanation: q.explanation,
              shortcutMethod: q.shortcutMethod,
            }
          : {}),
      };
    });

    return sendSuccess(res, {
      questions,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / take),
        limit: take,
      },
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch aptitude questions', 500);
  }
}

/**
 * Get single Aptitude Question by ID
 */
export async function getAptitudeQuestionById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';

    const q = await prisma.aptitudeQuestion.findUnique({
      where: { id },
      include: {
        bookmarks: req.user?.id ? { where: { studentId: req.user.id } } : false,
        practiceAttempts: req.user?.id
          ? {
              where: { studentId: req.user.id },
              orderBy: { createdAt: 'desc' },
              take: 5,
            }
          : false,
      },
    });

    if (!q || (!isAdmin && !q.isPublished)) {
      return sendError(res, 'Aptitude question not found', 404);
    }

    let options = [];
    try {
      options = JSON.parse(q.optionsJson);
    } catch (_) {
      options = [];
    }

    const hasAttempted = q.practiceAttempts && q.practiceAttempts.length > 0;
    const showSolution = isAdmin || hasAttempted;

    return sendSuccess(res, {
      id: q.id,
      question: q.question,
      category: q.category,
      subCategory: q.subCategory,
      difficulty: q.difficulty,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      options,
      isPublished: q.isPublished,
      isBookmarked: Boolean(q.bookmarks && q.bookmarks.length > 0),
      practiceAttempts: q.practiceAttempts,
      ...(showSolution
        ? {
            correctOption: q.correctOption,
            explanation: q.explanation,
            shortcutMethod: q.shortcutMethod,
          }
        : {}),
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch question', 500);
  }
}

/**
 * Submit an answer for Aptitude Practice mode (returns instant evaluation, explanation & shortcut)
 */
export async function submitPracticeAnswer(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user?.id;
    if (!studentId) return sendError(res, 'Unauthorized', 401);

    const { questionId, selectedOption, timeSpentSeconds = 0 } = req.body;
    if (!questionId || !selectedOption) {
      return sendError(res, 'questionId and selectedOption are required', 400);
    }

    const question = await prisma.aptitudeQuestion.findUnique({
      where: { id: questionId },
    });

    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
    if (!question || (!isAdmin && !question.isPublished)) {
      return sendError(res, 'Aptitude question not found', 404);
    }

    // Anti-cheat: refuse Practice answer-key lookup while student has an active assessment containing this question
    if (!isAdmin) {
      const activeAttempt = await prisma.assessmentAttempt.findFirst({
        where: {
          studentId,
          status: 'IN_PROGRESS',
          assessment: {
            aptitudeQuestions: { some: { questionId } },
          },
        },
        select: { id: true },
      });
      if (activeAttempt) {
        return sendError(res, 'Practice evaluation is disabled while this question is part of an active assessment', 403);
      }
    }

    const isCorrect = question.correctOption.toUpperCase() === selectedOption.toUpperCase();

    // Record student practice attempt
    await prisma.aptitudePracticeAttempt.create({
      data: {
        studentId,
        questionId,
        selectedOption: selectedOption.toUpperCase(),
        isCorrect,
        timeSpentSeconds: Number(timeSpentSeconds) || 0,
      },
    });

    return sendSuccess(res, {
      isCorrect,
      correctOption: question.correctOption,
      selectedOption: selectedOption.toUpperCase(),
      explanation: question.explanation,
      shortcutMethod: question.shortcutMethod,
      marksAwarded: isCorrect ? question.marks : -question.negativeMarks,
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to evaluate practice answer', 500);
  }
}

/**
 * Toggle bookmark for a question
 */
export async function toggleBookmark(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user?.id;
    if (!studentId) return sendError(res, 'Unauthorized', 401);

    const { questionId, notes } = req.body;
    if (!questionId) return sendError(res, 'questionId is required', 400);

    const existing = await prisma.aptitudeBookmark.findUnique({
      where: {
        studentId_questionId: {
          studentId,
          questionId,
        },
      },
    });

    if (existing) {
      await prisma.aptitudeBookmark.delete({
        where: { id: existing.id },
      });
      return sendSuccess(res, { bookmarked: false, message: 'Bookmark removed' });
    } else {
      await prisma.aptitudeBookmark.create({
        data: {
          studentId,
          questionId,
          notes: notes || null,
        },
      });
      return sendSuccess(res, { bookmarked: true, message: 'Question bookmarked' });
    }
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to toggle bookmark', 500);
  }
}

/**
 * Get student's bookmarked aptitude questions
 */
export async function getBookmarks(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user?.id;
    if (!studentId) return sendError(res, 'Unauthorized', 401);

    const bookmarks = await prisma.aptitudeBookmark.findMany({
      where: { studentId },
      include: {
        question: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = bookmarks.map((b) => {
      let options = [];
      try {
        options = JSON.parse(b.question.optionsJson);
      } catch (_) {
        options = [];
      }

      const canReveal = b.question.isPublished || req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
      return {
        id: b.id,
        notes: b.notes,
        bookmarkedAt: b.createdAt,
        question: {
          id: b.question.id,
          question: b.question.question,
          category: b.question.category,
          subCategory: b.question.subCategory,
          difficulty: b.question.difficulty,
          marks: b.question.marks,
          options,
          ...(canReveal
            ? {
                correctOption: b.question.correctOption,
                explanation: b.question.explanation,
                shortcutMethod: b.question.shortcutMethod,
              }
            : {}),
        },
      };
    });

    return sendSuccess(res, formatted);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch bookmarks', 500);
  }
}

/**
 * Get student's incorrect practice answers for review
 */
export async function getIncorrectReview(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user?.id;
    if (!studentId) return sendError(res, 'Unauthorized', 401);

    // Get attempts where isCorrect = false
    const attempts = await prisma.aptitudePracticeAttempt.findMany({
      where: {
        studentId,
        isCorrect: false,
      },
      include: {
        question: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Deduplicate by questionId to return unique mistake questions
    const seenQuestionIds = new Set<string>();
    const uniqueMistakes: any[] = [];

    for (const att of attempts) {
      if (!seenQuestionIds.has(att.questionId)) {
        seenQuestionIds.add(att.questionId);
        let options = [];
        try {
          options = JSON.parse(att.question.optionsJson);
        } catch (_) {
          options = [];
        }

        const canReveal = att.question.isPublished || req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
        uniqueMistakes.push({
          attemptId: att.id,
          selectedOption: att.selectedOption,
          attemptedAt: att.createdAt,
          timeSpentSeconds: att.timeSpentSeconds,
          question: {
            id: att.question.id,
            question: att.question.question,
            category: att.question.category,
            subCategory: att.question.subCategory,
            difficulty: att.question.difficulty,
            marks: att.question.marks,
            options,
            ...(canReveal
              ? {
                  correctOption: att.question.correctOption,
                  explanation: att.question.explanation,
                  shortcutMethod: att.question.shortcutMethod,
                }
              : {}),
          },
        });
      }
    }

    return sendSuccess(res, uniqueMistakes);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch incorrect review', 500);
  }
}

/**
 * Get Aptitude stats & Category Accuracy breakdown for current student
 */
export async function getAptitudeStats(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user?.id;
    if (!studentId) return sendError(res, 'Unauthorized', 401);

    const [attempts, bookmarksCount, totalQuestionsCount] = await Promise.all([
      prisma.aptitudePracticeAttempt.findMany({
        where: { studentId },
        include: { question: { select: { category: true, subCategory: true } } },
      }),
      prisma.aptitudeBookmark.count({ where: { studentId } }),
      prisma.aptitudeQuestion.count({ where: { isPublished: true } }),
    ]);

    const totalAttempted = attempts.length;
    const totalCorrect = attempts.filter((a) => a.isCorrect).length;
    const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    // Category breakdown
    const categoryStats: Record<string, { attempted: number; correct: number; accuracy: number }> = {
      QUANTITATIVE: { attempted: 0, correct: 0, accuracy: 0 },
      LOGICAL: { attempted: 0, correct: 0, accuracy: 0 },
      VERBAL: { attempted: 0, correct: 0, accuracy: 0 },
      DATA_INTERPRETATION: { attempted: 0, correct: 0, accuracy: 0 },
    };

    attempts.forEach((a) => {
      const cat = a.question.category.toUpperCase();
      if (!categoryStats[cat]) {
        categoryStats[cat] = { attempted: 0, correct: 0, accuracy: 0 };
      }
      categoryStats[cat].attempted += 1;
      if (a.isCorrect) categoryStats[cat].correct += 1;
    });

    Object.keys(categoryStats).forEach((cat) => {
      const item = categoryStats[cat];
      item.accuracy = item.attempted > 0 ? Math.round((item.correct / item.attempted) * 100) : 0;
    });

    return sendSuccess(res, {
      totalAttempted,
      totalCorrect,
      overallAccuracy,
      bookmarksCount,
      totalQuestionsCount,
      categoryStats,
      learningStreakDays: Math.min(7, Math.max(1, Math.ceil(totalAttempted / 5))),
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch aptitude statistics', 500);
  }
}

/**
 * Admin: Create Aptitude Question
 */
export async function createAptitudeQuestion(req: AuthRequest, res: Response) {
  try {
    const {
      question,
      category,
      subCategory,
      difficulty = 'Medium',
      options,
      correctOption,
      explanation,
      shortcutMethod,
      marks = 1.0,
      negativeMarks = 0.25,
      isPublished = true,
    } = req.body;

    if (!question || !category || !subCategory || !options || !correctOption) {
      return sendError(res, 'Missing required fields: question, category, subCategory, options, correctOption', 400);
    }

    if (!Array.isArray(options) || options.length < 2) {
      return sendError(res, 'Options must be an array of at least 2 items', 400);
    }

    // Validate that correctOption matches one of the option IDs
    const validOptionIds = options.map((o: any) => o.id.toUpperCase());
    if (!validOptionIds.includes(correctOption.toUpperCase())) {
      return sendError(res, `correctOption '${correctOption}' does not match available options: ${validOptionIds.join(', ')}`, 400);
    }

    const created = await prisma.aptitudeQuestion.create({
      data: {
        question: question.trim(),
        category: category.toUpperCase(),
        subCategory: subCategory.trim(),
        difficulty,
        optionsJson: JSON.stringify(options),
        correctOption: correctOption.toUpperCase(),
        explanation: explanation?.trim() || null,
        shortcutMethod: shortcutMethod?.trim() || null,
        marks: parseFloat(marks) || 1.0,
        negativeMarks: parseFloat(negativeMarks) || 0.25,
        isPublished: Boolean(isPublished),
        createdById: req.user?.id || null,
      },
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'APTITUDE_QUESTION_CREATED',
      entityType: 'QUESTION',
      entityId: created.id,
      details: `Created Aptitude question in ${category} / ${subCategory}`,
    });

    return sendSuccess(res, created, 'Aptitude question created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create aptitude question', 500);
  }
}

/**
 * Admin: Update Aptitude Question
 */
export async function updateAptitudeQuestion(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const {
      question,
      category,
      subCategory,
      difficulty,
      options,
      correctOption,
      explanation,
      shortcutMethod,
      marks,
      negativeMarks,
      isPublished,
    } = req.body;

    const data: any = {};
    if (question !== undefined) data.question = question.trim();
    if (category !== undefined) data.category = category.toUpperCase();
    if (subCategory !== undefined) data.subCategory = subCategory.trim();
    if (difficulty !== undefined) data.difficulty = difficulty;
    if (options !== undefined) data.optionsJson = JSON.stringify(options);
    if (correctOption !== undefined) data.correctOption = correctOption.toUpperCase();
    if (explanation !== undefined) data.explanation = explanation?.trim() || null;
    if (shortcutMethod !== undefined) data.shortcutMethod = shortcutMethod?.trim() || null;
    if (marks !== undefined) data.marks = parseFloat(marks);
    if (negativeMarks !== undefined) data.negativeMarks = parseFloat(negativeMarks);
    if (isPublished !== undefined) data.isPublished = Boolean(isPublished);

    const updated = await prisma.aptitudeQuestion.update({
      where: { id },
      data,
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'APTITUDE_QUESTION_UPDATED',
      entityType: 'QUESTION',
      entityId: updated.id,
      details: `Updated Aptitude question ${id}`,
    });

    return sendSuccess(res, updated);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update aptitude question', 500);
  }
}

/**
 * Admin: Delete Aptitude Question
 */
export async function deleteAptitudeQuestion(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    await prisma.aptitudeQuestion.delete({
      where: { id },
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'APTITUDE_QUESTION_DELETED',
      entityType: 'QUESTION',
      entityId: id,
      details: `Deleted Aptitude question ${id}`,
    });

    return sendSuccess(res, { message: 'Aptitude question deleted successfully' });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete aptitude question', 500);
  }
}

/**
 * Admin: Bulk Import Aptitude Questions (CSV or JSON Array)
 */
export async function bulkImportAptitudeQuestions(req: AuthRequest, res: Response) {
  try {
    const { questions, csvText } = req.body;
    let listToInsert: any[] = [];

    if (Array.isArray(questions)) {
      listToInsert = questions;
    } else if (csvText && typeof csvText === 'string') {
      // Parse CSV line by line
      const lines = csvText.split('\n').map((l: string) => l.trim()).filter(Boolean);
      if (lines.length > 1) {
        // Assume first line is header
        const header = lines[0].split(',').map((h: string) => h.trim().toLowerCase());
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c: string) => c.trim().replace(/^"|"$/g, ''));
          if (cols.length >= 7) {
            listToInsert.push({
              question: cols[0],
              category: cols[1] || 'QUANTITATIVE',
              subCategory: cols[2] || 'General',
              difficulty: cols[3] || 'Medium',
              options: [
                { id: 'A', text: cols[4] || 'Option A' },
                { id: 'B', text: cols[5] || 'Option B' },
                { id: 'C', text: cols[6] || 'Option C' },
                { id: 'D', text: cols[7] || 'Option D' },
              ],
              correctOption: (cols[8] || 'A').toUpperCase(),
              explanation: cols[9] || null,
              shortcutMethod: cols[10] || null,
              marks: parseFloat(cols[11]) || 1.0,
              negativeMarks: parseFloat(cols[12]) || 0.25,
            });
          }
        }
      }
    }

    if (listToInsert.length === 0) {
      return sendError(res, 'No valid questions found to import', 400);
    }

    let insertedCount = 0;
    for (const item of listToInsert) {
      if (!item.question || !item.category) continue;
      await prisma.aptitudeQuestion.create({
        data: {
          question: item.question.trim(),
          category: item.category.toUpperCase(),
          subCategory: (item.subCategory || 'General').trim(),
          difficulty: item.difficulty || 'Medium',
          optionsJson: typeof item.options === 'string' ? item.options : JSON.stringify(item.options || []),
          correctOption: (item.correctOption || 'A').toUpperCase(),
          explanation: item.explanation?.trim() || null,
          shortcutMethod: item.shortcutMethod?.trim() || null,
          marks: parseFloat(item.marks) || 1.0,
          negativeMarks: parseFloat(item.negativeMarks) || 0.25,
          isPublished: true,
          createdById: req.user?.id || null,
        },
      });
      insertedCount++;
    }

    await logAuditEvent({
      userId: req.user?.id,
      action: 'APTITUDE_BULK_IMPORTED',
      entityType: 'QUESTION',
      details: `Bulk imported ${insertedCount} aptitude questions`,
    });

    return sendSuccess(res, { insertedCount }, `Successfully imported ${insertedCount} aptitude questions`, 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to bulk import aptitude questions', 500);
  }
}

