import { Response } from 'express';
import { prisma } from '../prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { evaluationService } from '../services/evaluationService.js';
import { resolveStudentDetails } from './assessmentController.js';
import { isCannedSolution } from '../utils/starterCodeUtils.js';
import { getPublicErrorMessage } from '../config/securityConfig.js';

const ALLOWED_CODE_LANGUAGES = new Set(['python', 'py', 'javascript', 'js', 'c', 'cpp', 'c++', 'java']);
const MAX_SOURCE_CODE_LENGTH = 100000;
const MAX_CUSTOM_INPUT_LENGTH = 250000;

function validateCodePayload(language: unknown, sourceCode: unknown, customInput?: unknown): string | null {
  if (typeof language !== 'string' || !ALLOWED_CODE_LANGUAGES.has(language.toLowerCase().trim())) {
    return 'Unsupported programming language.';
  }
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    return 'sourceCode must be a non-empty string.';
  }
  if (sourceCode.length > MAX_SOURCE_CODE_LENGTH) {
    return 'Source code exceeds the 100KB limit.';
  }
  if (customInput !== undefined && customInput !== null) {
    if (typeof customInput !== 'string' || customInput.length > MAX_CUSTOM_INPUT_LENGTH) {
      return 'Custom input exceeds the 250KB limit.';
    }
  }
  return null;
}

export async function runSampleCode(req: AuthRequest, res: Response) {
  try {
    const { questionId, language, sourceCode, customInput, assessmentId } = req.body;

    if (!questionId || !language || !sourceCode) {
      return sendError(res, 'questionId, language, and sourceCode are required', 400);
    }

    const validationError = validateCodePayload(language, sourceCode, customInput);
    if (validationError) {
      return sendError(res, validationError, 400);
    }

    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
    if (!isAdmin) {
      const q = await prisma.question.findUnique({ where: { id: questionId }, select: { id: true, isPublished: true } });
      if (!q) {
        return sendError(res, 'Question not found', 404);
      }
      if (!q.isPublished) {
        const { studentIdsToMatch, batchIdsToMatch } = await resolveStudentDetails(req.user!.id, req.user?.email);
        const linkedAssessment = assessmentId
          ? await prisma.assessment.findFirst({
              where: {
                id: assessmentId,
                isPublished: true,
                questions: { some: { questionId } },
                OR: [
                  { assignments: { none: {} } },
                  { assignments: { some: { studentId: { in: studentIdsToMatch } } } },
                  { assignments: { some: { batchId: { in: batchIdsToMatch } } } },
                ],
              },
              select: { id: true },
            })
          : null;
        if (!linkedAssessment) {
          return sendError(res, 'Access denied for unpublished question', 403);
        }
      }
    }

    const evaluation = await evaluationService.runSampleTestCases(
      questionId,
      language,
      sourceCode,
      customInput
    );

    return sendSuccess(res, evaluation, 'Code executed against sample test cases');
  } catch (err: any) {
    console.error('Run code error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Execution failed'), 500);
  }
}

export async function submitQuestionCode(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { effectiveUserId, studentIdsToMatch, batchIdsToMatch } = await resolveStudentDetails(studentId, req.user?.email);
    const { questionId, assessmentId, language, sourceCode } = req.body;

    if (!questionId || !language || !sourceCode) {
      return sendError(res, 'questionId, language, and sourceCode are required', 400);
    }

    const validationError = validateCodePayload(language, sourceCode);
    if (validationError) {
      return sendError(res, validationError, 400);
    }

    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';

    // If assessmentId is provided, validate publication, assignment authorization, and timer window
    if (assessmentId) {
      const assessment = await prisma.assessment.findUnique({
        where: { id: assessmentId },
        include: {
          assignments: { select: { studentId: true, batchId: true } },
          attempts: { where: { studentId: { in: studentIdsToMatch } } },
        },
      });

      if (!assessment || (!isAdmin && !assessment.isPublished)) {
        return sendError(res, 'Assessment not found', 404);
      }

      if (!isAdmin && assessment.assignments.length > 0) {
        const assigned = assessment.assignments.some((a) =>
          (a.studentId && studentIdsToMatch.includes(a.studentId)) ||
          (a.batchId && batchIdsToMatch.includes(a.batchId))
        );
        if (!assigned) {
          return sendError(res, 'Access denied: assessment not assigned to your account', 403);
        }
      }

      if (assessment.endDate && Date.now() > new Date(assessment.endDate).getTime() + 60000) {
        return sendError(res, 'Assessment window has closed.', 400);
      }

      const attempt = assessment.attempts?.[0];
      if (attempt) {
        if (attempt.status === 'COMPLETED') {
          return sendError(res, 'Assessment has already been finalized and submitted.', 400);
        }

        const elapsedSeconds = Math.floor((Date.now() - new Date(attempt.startTime).getTime()) / 1000);
        const totalAllowedSeconds = assessment.duration * 60;
        if (elapsedSeconds > totalAllowedSeconds + 30) { // 30s grace period for network latency
          return sendError(res, 'Assessment time has expired. Your submission cannot be accepted.', 400);
        }
      }
    } else if (!isAdmin) {
      const q = await prisma.question.findUnique({ where: { id: questionId }, select: { isPublished: true } });
      if (!q || !q.isPublished) {
        return sendError(res, 'Question not found', 404);
      }
    }

    const summary = await evaluationService.submitCode(
      effectiveUserId,
      questionId,
      language,
      sourceCode,
      assessmentId
    );

    return sendSuccess(res, summary, 'Code submitted and evaluated successfully');
  } catch (err: any) {
    console.error('Submit question error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Submission failed'), 500);
  }
}

export async function autoSaveDraft(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { effectiveUserId, studentIdsToMatch } = await resolveStudentDetails(studentId, req.user?.email);
    const { assessmentId, questionId, code, language, answers, reviewStatus } = req.body;

    if (!assessmentId) {
      return sendError(res, 'assessmentId is required', 400);
    }

    let attempt: any = await prisma.assessmentAttempt.findFirst({
      where: {
        assessmentId,
        studentId: { in: studentIdsToMatch },
      },
      include: {
        assessment: { select: { duration: true } },
      },
    });

    if (attempt && attempt.status === 'COMPLETED') {
      return sendError(res, 'Cannot auto-save after assessment submission is completed.', 409);
    }
    if (attempt && attempt.assessment?.duration) {
      const elapsedSeconds = Math.floor((Date.now() - new Date(attempt.startTime).getTime()) / 1000);
      if (elapsedSeconds > attempt.assessment.duration * 60 + 60) {
        return sendError(res, 'Assessment time window has expired.', 400);
      }
    }

    let currentDrafts: Record<string, { code: string; language: string; updatedAt: string }> = {};
    if (attempt && attempt.currentCodeDraftsJson) {
      try {
        currentDrafts = JSON.parse(attempt.currentCodeDraftsJson);
      } catch (e) {
        currentDrafts = {};
      }
    }

    if (questionId && code !== undefined) {
      if (!isCannedSolution(code)) {
        currentDrafts[questionId] = {
          code,
          language: language || 'python',
          updatedAt: new Date().toISOString(),
        };
      } else {
        delete currentDrafts[questionId];
      }
    }

    // Merge MCQ answers
    let currentAnswers: Record<string, string> = {};
    if (attempt && attempt.answersJson) {
      try {
        currentAnswers = JSON.parse(attempt.answersJson);
      } catch (_) {
        currentAnswers = {};
      }
    }
    if (answers && typeof answers === 'object') {
      currentAnswers = { ...currentAnswers, ...answers };
    }

    // Merge Review status
    let currentReviewStatus: Record<string, string> = {};
    if (attempt && attempt.reviewStatusJson) {
      try {
        currentReviewStatus = JSON.parse(attempt.reviewStatusJson);
      } catch (_) {
        currentReviewStatus = {};
      }
    }
    if (reviewStatus && typeof reviewStatus === 'object') {
      currentReviewStatus = { ...currentReviewStatus, ...reviewStatus };
    }

    if (attempt) {
      attempt = await prisma.assessmentAttempt.update({
        where: { id: attempt.id },
        data: {
          currentCodeDraftsJson: JSON.stringify(currentDrafts),
          answersJson: JSON.stringify(currentAnswers),
          reviewStatusJson: JSON.stringify(currentReviewStatus),
        },
      });
    } else {
      attempt = await prisma.assessmentAttempt.create({
        data: {
          assessmentId,
          studentId: effectiveUserId,
          status: 'IN_PROGRESS',
          currentCodeDraftsJson: JSON.stringify(currentDrafts),
          answersJson: JSON.stringify(currentAnswers),
          reviewStatusJson: JSON.stringify(currentReviewStatus),
        },
      });
    }

    return sendSuccess(res, { savedAt: new Date().toISOString() }, 'Draft auto-saved');
  } catch (err: any) {
    return sendError(res, err.message || 'Auto-save failed', 500);
  }
}

export async function recordSuspiciousEvent(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { effectiveUserId, studentIdsToMatch } = await resolveStudentDetails(studentId, req.user?.email);
    const { assessmentId, eventType, metadata } = req.body;

    if (!assessmentId || !eventType) {
      return sendError(res, 'assessmentId and eventType are required', 400);
    }

    const event = await prisma.suspiciousEvent.create({
      data: {
        studentId: effectiveUserId,
        assessmentId,
        eventType, // "TAB_SWITCH" | "WINDOW_BLUR" | "FULLSCREEN_EXIT" | "PASTE_ATTEMPT" | "COPY_ATTEMPT"
        metadata: typeof metadata === 'object' ? JSON.stringify(metadata) : metadata,
      },
    });

    // Increment suspicious count on attempt
    await prisma.assessmentAttempt.updateMany({
      where: { assessmentId, studentId: { in: studentIdsToMatch } },
      data: { suspiciousEventsCount: { increment: 1 } },
    });

    return sendSuccess(res, event, 'Proctoring event logged');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to record suspicious event', 500);
  }
}

export async function getSubmissions(req: AuthRequest, res: Response) {
  try {
    const { assessmentId, studentId, questionId, page = '1', limit = '30' } = req.query;
    const pageNum = parseInt(page as string, 10) || 1;
    const take = parseInt(limit as string, 10) || 30;
    const skip = (pageNum - 1) * take;

    const where: any = {};

    const isNonAdmin = req.user?.role !== 'ADMIN' && req.user?.role !== 'FACULTY';

    // If student / non-admin, only their own submissions
    if (isNonAdmin) {
      const { studentIdsToMatch } = await resolveStudentDetails(req.user!.id, req.user?.email);
      where.studentId = { in: studentIdsToMatch };
    } else if (studentId) {
      where.studentId = studentId as string;
    }

    if (assessmentId) where.assessmentId = assessmentId as string;
    if (questionId) where.questionId = questionId as string;

    const [total, submissions] = await Promise.all([
      prisma.submission.count({ where }),
      prisma.submission.findMany({
        where,
        skip,
        take,
        orderBy: { submittedAt: 'desc' },
        include: {
          student: { select: { id: true, name: true, email: true } },
          question: { select: { id: true, title: true, difficulty: true, category: true, marks: true } },
          assessment: { select: { id: true, title: true } },
        },
      }),
    ]);

    return sendSuccess(res, {
      submissions,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / take),
        limit: take,
      },
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch submissions', 500);
  }
}

export async function getSubmissionById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, name: true, email: true } },
        question: true,
        assessment: true,
        testResults: {
          include: { testCase: true },
        },
      },
    });

    if (!submission) {
      return sendError(res, 'Submission not found', 404);
    }

    const isNonAdmin = req.user?.role !== 'ADMIN' && req.user?.role !== 'FACULTY';

    // Access guard: student can only view their own submission
    if (isNonAdmin) {
      const { studentIdsToMatch } = await resolveStudentDetails(req.user!.id, req.user?.email);
      if (!studentIdsToMatch.includes(submission.studentId)) {
        return sendError(res, 'Access denied', 403);
      }
    }

    // If non-admin, sanitize hidden test case output details
    if (isNonAdmin) {
      submission.testResults = submission.testResults.map((tr) => {
        if (tr.isHidden) {
          return {
            ...tr,
            actualOutput: 'Hidden test evaluation',
            expectedOutput: 'Hidden test evaluation',
            testCase: {
              ...tr.testCase,
              input: 'Hidden',
              expectedOutput: 'Hidden',
            },
          };
        }
        return tr;
      });
    }

    return sendSuccess(res, submission);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch submission', 500);
  }
}
