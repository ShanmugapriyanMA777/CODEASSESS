import { Response } from 'express';
import { prisma } from '../prisma.js';
import { supabase } from '../config/supabase.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { rankingService } from '../services/rankingService.js';
import { resolveStudentDetails } from './assessmentController.js';
import { getPublicErrorMessage } from '../config/securityConfig.js';

export async function finishAssessment(req: AuthRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { effectiveUserId, studentIdsToMatch, batchIdsToMatch } = await resolveStudentDetails(studentId, req.user?.email);
    const { assessmentId } = req.body;
    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';

    if (!assessmentId) {
      return sendError(res, 'assessmentId is required', 400);
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        assignments: { select: { studentId: true, batchId: true } },
        questions: {
          include: {
            question: {
              include: { testCases: true },
            },
          },
        },
        aptitudeQuestions: {
          include: {
            question: true,
          },
          orderBy: { order: 'asc' },
        },
        attempts: {
          where: { studentId: { in: studentIdsToMatch } },
        },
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
        return sendError(res, 'Access denied: this assessment is not assigned to you', 403);
      }
    }

    const attempt = assessment.attempts?.[0];
    if (attempt?.status === 'COMPLETED' && !isAdmin) {
      return sendError(res, 'This assessment has already been finalized and submitted.', 409);
    }

    const existingResult = await prisma.assessmentResult.findFirst({
      where: { assessmentId, studentId: { in: studentIdsToMatch } },
      select: { id: true },
    });
    if (existingResult && (assessment.maxAttempts || 1) <= 1 && !isAdmin) {
      return sendError(res, 'Assessment score is already finalized and cannot be re-submitted.', 409);
    }

    const startTime = attempt ? new Date(attempt.startTime).getTime() : Date.now();
    const rawElapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    const timeTaken = Math.max(10, rawElapsedSeconds);
    const isPastGraceWindow = attempt ? rawElapsedSeconds > assessment.duration * 60 + 120 : false;

    // 1. Evaluate Coding Submissions
    const submissions = await prisma.submission.findMany({
      where: { assessmentId, studentId: { in: studentIdsToMatch } },
      orderBy: { submittedAt: 'desc' },
    });

    const bestSubmissionsByQuestion: Record<string, typeof submissions[0]> = {};
    for (const sub of submissions) {
      if (!bestSubmissionsByQuestion[sub.questionId] || sub.marks > bestSubmissionsByQuestion[sub.questionId].marks) {
        bestSubmissionsByQuestion[sub.questionId] = sub;
      }
    }

    let codingScore = 0;
    let codingQuestionsSolved = 0;
    let totalTestCases = 0;
    let testCasesPassed = 0;

    for (const aq of assessment.questions) {
      totalTestCases += aq.question.testCases.length;
      const bestSub = bestSubmissionsByQuestion[aq.questionId];

      if (bestSub) {
        codingScore += bestSub.marks;
        testCasesPassed += bestSub.testCasesPassed;
        if (bestSub.status === 'ACCEPTED') {
          codingQuestionsSolved++;
        }
      }
    }

    // 2. Evaluate Aptitude MCQs (ignore tampered client answers if well past timer grace deadline)
    let rawAnswers: Record<string, string> = {};
    if (!isPastGraceWindow && req.body.answers && typeof req.body.answers === 'object') {
      rawAnswers = req.body.answers;
    } else if (attempt && attempt.answersJson) {
      try {
        rawAnswers = JSON.parse(attempt.answersJson);
      } catch (_) {
        rawAnswers = {};
      }
    }

    let aptitudeScore = 0;
    let aptitudeAttempted = 0;
    let aptitudeCorrect = 0;
    let aptitudeIncorrect = 0;
    const sectionScores: Record<string, { attempted: number; correct: number; score: number; totalMarks: number }> = {};

    for (const aaq of assessment.aptitudeQuestions) {
      const q = aaq.question;
      const sectionName = aaq.section || q.category || 'Aptitude';
      if (!sectionScores[sectionName]) {
        sectionScores[sectionName] = { attempted: 0, correct: 0, score: 0, totalMarks: 0 };
      }
      sectionScores[sectionName].totalMarks += aaq.marks;

      const studentAns = rawAnswers[aaq.questionId] || rawAnswers[q.id];
      if (studentAns) {
        aptitudeAttempted++;
        sectionScores[sectionName].attempted++;
        const isMatch = studentAns.toUpperCase().trim() === q.correctOption.toUpperCase().trim();

        if (isMatch) {
          aptitudeCorrect++;
          aptitudeScore += aaq.marks;
          sectionScores[sectionName].correct++;
          sectionScores[sectionName].score += aaq.marks;
        } else {
          aptitudeIncorrect++;
          if (assessment.negativeMarking) {
            const neg = aaq.negativeMarks || assessment.defaultNegativeMarks || 0;
            aptitudeScore = Math.max(0, aptitudeScore - neg);
            sectionScores[sectionName].score = Math.max(0, sectionScores[sectionName].score - neg);
          }
        }
      }
    }

    const totalMarks = assessment.totalMarks;
    const obtainedMarks = Math.round((codingScore + aptitudeScore) * 10) / 10;
    const questionsAttempted = Object.keys(bestSubmissionsByQuestion).length + aptitudeAttempted;
    const questionsSolved = codingQuestionsSolved + aptitudeCorrect;
    const percentage = totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 1000) / 10 : 0;
    const isPassed = obtainedMarks >= assessment.passingMarks;

    // Upsert AssessmentResult with comprehensive scoring
    const result = await prisma.assessmentResult.upsert({
      where: {
        assessmentId_studentId: { assessmentId, studentId: effectiveUserId },
      },
      update: {
        totalMarks,
        obtainedMarks,
        percentage,
        questionsAttempted,
        questionsSolved,
        testCasesPassed,
        totalTestCases,
        timeTaken,
        isPassed,
        aptitudeScore,
        codingScore,
        aptitudeAttempted,
        aptitudeCorrect,
        aptitudeIncorrect,
        sectionScoresJson: JSON.stringify(sectionScores),
        submittedAt: new Date(),
      },
      create: {
        assessmentId,
        studentId: effectiveUserId,
        totalMarks,
        obtainedMarks,
        percentage,
        questionsAttempted,
        questionsSolved,
        testCasesPassed,
        totalTestCases,
        timeTaken,
        isPassed,
        aptitudeScore,
        codingScore,
        aptitudeAttempted,
        aptitudeCorrect,
        aptitudeIncorrect,
        sectionScoresJson: JSON.stringify(sectionScores),
        submittedAt: new Date(),
      },
    });

    // Update Attempt status
    if (attempt) {
      await prisma.assessmentAttempt.update({
        where: { id: attempt.id },
        data: {
          status: 'COMPLETED',
          submitTime: new Date(),
          remainingSeconds: 0,
        },
      });
    }

    // Update Assignment status
    await prisma.assessmentAssignment.updateMany({
      where: { assessmentId, studentId: { in: studentIdsToMatch } },
      data: { status: 'COMPLETED' },
    });

    // Save Assessment Training Feedback if provided
    const { feedback } = req.body;
    if (feedback) {
      const q1 = Math.max(1, Math.min(5, Number(feedback.overallCodingSkillsRating || feedback.q1 || 5)));
      const q2 = Math.max(1, Math.min(5, Number(feedback.basicConceptsUnderstandingRating || feedback.q2 || 5)));
      const q3 = Math.max(1, Math.min(5, Number(feedback.problemSolvingRating || feedback.q3 || 5)));
      const q4 = Math.max(1, Math.min(5, Number(feedback.difficultyLevelRating || feedback.q4 || 3)));
      const q5 = Math.max(1, Math.min(5, Number(feedback.debuggingAbilityRating || feedback.q5 || 5)));
      const suggestions = String(feedback.suggestions || '').trim();

      // 1. Prisma AssessmentFeedback upsert (for SQLite and connected DB)
      try {
        await prisma.assessmentFeedback.upsert({
          where: {
            assessmentId_studentId: { assessmentId, studentId: effectiveUserId },
          },
          update: {
            overallCodingSkillsRating: q1,
            basicConceptsUnderstandingRating: q2,
            problemSolvingRating: q3,
            difficultyLevelRating: q4,
            debuggingAbilityRating: q5,
            suggestions,
            submittedAt: new Date(),
          },
          create: {
            assessmentId,
            studentId: effectiveUserId,
            overallCodingSkillsRating: q1,
            basicConceptsUnderstandingRating: q2,
            problemSolvingRating: q3,
            difficultyLevelRating: q4,
            debuggingAbilityRating: q5,
            suggestions,
          },
        });
      } catch (fbErr: any) {
        console.warn('Assessment feedback Prisma upsert notice:', fbErr.message);
      }

      // 2. Supabase AssessmentFeedback table directly (if exists)
      try {
        await supabase.from('AssessmentFeedback').upsert({
          assessmentId,
          studentId: effectiveUserId,
          overallCodingSkillsRating: q1,
          basicConceptsUnderstandingRating: q2,
          problemSolvingRating: q3,
          difficultyLevelRating: q4,
          debuggingAbilityRating: q5,
          suggestions,
          submittedAt: new Date().toISOString(),
        });
      } catch (_) {}

      // 3. Supabase Cloud Report table (guaranteed persistence on Vercel)
      try {
        let studentName = req.user?.name || '';
        let rollNumber = '';
        let batchId = '';

        try {
          const { data: suProfile } = await supabase
            .from('StudentProfile')
            .select('rollNumber, batchId')
            .eq('userId', effectiveUserId)
            .maybeSingle();

          if (suProfile) {
            rollNumber = suProfile.rollNumber || '';
            batchId = suProfile.batchId || '';
          }
        } catch (_) {}

        const feedbackPayload = {
          overallCodingSkillsRating: q1,
          basicConceptsUnderstandingRating: q2,
          problemSolvingRating: q3,
          difficultyLevelRating: q4,
          debuggingAbilityRating: q5,
          suggestions,
          studentName,
          rollNumber,
          batchId,
          submittedAt: new Date().toISOString(),
        };

        const { data: existingReports } = await supabase
          .from('Report')
          .select('id')
          .eq('type', 'CLASS_FEEDBACK_ENTRY')
          .eq('studentId', effectiveUserId)
          .eq('assessmentId', assessmentId)
          .limit(1);

        if (existingReports && existingReports.length > 0) {
          await supabase
            .from('Report')
            .update({
              title: `Class Feedback - ${studentName || effectiveUserId}`,
              summaryJson: JSON.stringify(feedbackPayload),
            })
            .eq('id', existingReports[0].id);
        } else {
          await supabase.from('Report').insert({
            title: `Class Feedback - ${studentName || effectiveUserId}`,
            type: 'CLASS_FEEDBACK_ENTRY',
            studentId: effectiveUserId,
            assessmentId,
            generatedById: req.user?.id || effectiveUserId,
            summaryJson: JSON.stringify(feedbackPayload),
          });
        }
      } catch (cloudErr: any) {
        console.warn('Supabase Report cloud feedback save notice:', cloudErr.message);
      }
    }

    // Recalculate rankings dynamically
    try {
      await rankingService.recalculateAssessmentRankings(assessmentId);
    } catch (_) {}

    let updatedResult: any = null;
    try {
      updatedResult = await prisma.assessmentResult.findUnique({
        where: { id: result.id },
        include: {
          assessment: { select: { title: true, totalMarks: true, passingMarks: true } },
        },
      });
    } catch (_) {
      updatedResult = result;
    }

    return sendSuccess(res, updatedResult || result, 'Assessment completed and graded successfully');
  } catch (err: any) {
    console.error('Finish assessment error:', err);
    return sendError(res, err.message || 'Failed to complete assessment', 500);
  }
}

export async function getResults(req: AuthRequest, res: Response) {
  try {
    const { assessmentId, batchId, search, sortBy = 'marks', sortOrder = 'desc' } = req.query;

    const where: any = {};
    if (assessmentId) where.assessmentId = assessmentId as string;

    if (batchId) {
      where.student = {
        studentProfile: { batchId: batchId as string },
      };
    }

    if (search) {
      where.student = {
        ...where.student,
        OR: [
          { name: { contains: search as string } },
          { email: { contains: search as string } },
        ],
      };
    }

    const results = await prisma.assessmentResult.findMany({
      where,
      include: {
        student: {
          include: {
            studentProfile: { include: { batch: true } },
          },
        },
        assessment: {
          select: { id: true, title: true, totalMarks: true, passingMarks: true, duration: true },
        },
      },
      orderBy: sortBy === 'time'
        ? { timeTaken: sortOrder === 'asc' ? 'asc' : 'desc' }
        : [
            { obtainedMarks: sortOrder === 'asc' ? 'asc' : 'desc' },
            { timeTaken: 'asc' },
          ],
    });

    return sendSuccess(res, results);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to fetch results', 500);
  }
}

export async function getStudentResult(req: AuthRequest, res: Response) {
  try {
    const { assessmentId, studentId: requestedStudentId } = req.params;
    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
    const rawStudentId = isAdmin ? requestedStudentId : req.user!.id;
    const emailHint = isAdmin ? undefined : req.user?.email;
    const { studentIdsToMatch } = await resolveStudentDetails(rawStudentId, emailHint);

    const result = await prisma.assessmentResult.findFirst({
      where: {
        assessmentId,
        studentId: { in: studentIdsToMatch },
      },
      include: {
        assessment: {
          include: {
            questions: {
              include: {
                question: {
                  select: { id: true, title: true, category: true, difficulty: true, marks: true },
                },
              },
            },
          },
        },
        student: {
          include: { studentProfile: { include: { batch: true } } },
        },
      },
    });

    if (!result) {
      return sendError(res, 'Result not found for this candidate.', 404);
    }

    // Also fetch the candidate's submissions for this assessment
    const submissions = await prisma.submission.findMany({
      where: { assessmentId, studentId: { in: studentIdsToMatch } },
      include: {
        question: { select: { id: true, title: true, category: true, marks: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });

    return sendSuccess(res, { result, submissions });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to fetch student result'), 500);
  }
}
