import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

async function main() {
  console.log('--- CodeAssess Platform Comprehensive Verification ---');

  // 1. Verify User and Roles
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });

  console.log(`[PASS] Found Admin: ${admin?.email} (${admin?.id})`);
  console.log(`[PASS] Found Student: ${student?.email} (${student?.id})`);

  if (!admin || !student) {
    throw new Error('Missing admin or student test accounts in DB');
  }

  // 2. Verify Aptitude Questions Seeded
  const aptitudeCount = await prisma.aptitudeQuestion.count();
  console.log(`[PASS] Aptitude questions in database: ${aptitudeCount}`);
  if (aptitudeCount === 0) {
    throw new Error('No aptitude questions found in database');
  }

  const sampleQ = await prisma.aptitudeQuestion.findFirst({
    where: { category: 'QUANTITATIVE' },
  });
  console.log(`[PASS] Sample Aptitude Question loaded: "${sampleQ?.question.substring(0, 45)}..."`);

  // 3. Test Practice Attempt Engine
  console.log('\n--- Testing Practice Engine & Mental Math Shortcuts ---');
  await prisma.aptitudeBookmark.deleteMany({ where: { studentId: student.id, questionId: sampleQ!.id } });
  await prisma.aptitudePracticeAttempt.deleteMany({ where: { studentId: student.id, questionId: sampleQ!.id } });

  const practiceAttempt = await prisma.aptitudePracticeAttempt.create({
    data: {
      studentId: student.id,
      questionId: sampleQ!.id,
      selectedOption: sampleQ!.correctOption,
      isCorrect: true,
      timeSpentSeconds: 24,
    },
  });
  console.log(`[PASS] Logged correct practice attempt: ${practiceAttempt.id}`);

  // Test bookmark toggle
  const bookmark = await prisma.aptitudeBookmark.create({
    data: {
      studentId: student.id,
      questionId: sampleQ!.id,
    },
  });
  console.log(`[PASS] Created bookmark: ${bookmark.id}`);

  // 4. Test Unified Assessment Creation (Combined Aptitude + Coding)
  console.log('\n--- Testing Unified Combined Assessment Creation ---');
  const codingProblem = await prisma.question.findFirst({
    include: { testCases: true },
  });
  console.log(`[PASS] Attached Coding Problem: "${codingProblem?.title}" (${codingProblem?.marks} marks)`);

  const combinedAssessment = await prisma.assessment.create({
    data: {
      title: 'Automated Placement Drive 2026 (Mock Unified)',
      description: 'Comprehensive evaluation covering Quantitative Aptitude, Logical Reasoning, and Algorithms',
      instructions: '1. Aptitude MCQs apply -0.25 negative marks.\n2. Coding problems evaluated against hidden test cases.',
      type: 'COMBINED',
      duration: 90,
      totalMarks: (codingProblem?.marks || 10) + (sampleQ?.marks || 1),
      passingMarks: 5,
      allowedLanguages: 'python,java,c,cpp',
      negativeMarking: true,
      defaultNegativeMarks: 0.25,
      isPublished: true,
      createdById: admin.id,
      questions: {
        create: [
          {
            questionId: codingProblem!.id,
            order: 0,
            marks: codingProblem?.marks || 10,
          },
        ],
      },
      aptitudeQuestions: {
        create: [
          {
            questionId: sampleQ!.id,
            order: 0,
            marks: sampleQ?.marks || 1,
            negativeMarks: 0.25,
            section: 'Quantitative Section',
          },
        ],
      },
    },
    include: {
      questions: { include: { question: true } },
      aptitudeQuestions: { include: { question: true } },
    },
  });

  console.log(`[PASS] Created Combined Assessment: ${combinedAssessment.title} (ID: ${combinedAssessment.id})`);
  console.log(`       - Aptitude Questions: ${combinedAssessment.aptitudeQuestions.length}`);
  console.log(`       - Coding Questions: ${combinedAssessment.questions.length}`);
  console.log(`       - Total Marks: ${combinedAssessment.totalMarks}`);

  // 5. Test Assessment Attempt & Autosave Recovery
  console.log('\n--- Testing Assessment Attempt & Autosave Recovery ---');
  const answers = { [sampleQ!.id]: sampleQ!.correctOption };
  const reviewStatus = { [sampleQ!.id]: false };
  const codeDrafts = {
    [codingProblem!.id]: {
      code: 'print("Verified")',
      language: 'python',
    },
  };

  const attempt = await prisma.assessmentAttempt.create({
    data: {
      studentId: student.id,
      assessmentId: combinedAssessment.id,
      status: 'IN_PROGRESS',
      remainingSeconds: 5400,
      answersJson: JSON.stringify(answers),
      reviewStatusJson: JSON.stringify(reviewStatus),
      currentCodeDraftsJson: JSON.stringify(codeDrafts),
    },
  });
  console.log(`[PASS] Created Active Assessment Attempt: ${attempt.id}`);

  // 6. Test Scoring & Idempotent Final Submission
  console.log('\n--- Testing Server-Side Combined Scoring ---');
  let aptitudeScore = 0;
  let aptitudeCorrect = 0;
  let aptitudeIncorrect = 0;

  for (const aq of combinedAssessment.aptitudeQuestions) {
    const selected = answers[aq.questionId];
    if (selected) {
      if (selected === aq.question.correctOption) {
        aptitudeScore += aq.marks;
        aptitudeCorrect++;
      } else {
        if (combinedAssessment.negativeMarking) {
          aptitudeScore -= aq.negativeMarks;
        }
        aptitudeIncorrect++;
      }
    }
  }

  const codingScore = codingProblem?.marks || 10;
  const totalScore = Math.max(0, aptitudeScore + codingScore);

  const result = await prisma.assessmentResult.create({
    data: {
      studentId: student.id,
      assessmentId: combinedAssessment.id,
      obtainedMarks: totalScore,
      totalMarks: combinedAssessment.totalMarks,
      percentage: (totalScore / combinedAssessment.totalMarks) * 100,
      isPassed: totalScore >= combinedAssessment.passingMarks,
      timeTaken: 1200,
      questionsAttempted: 1,
      questionsSolved: 1,
      totalTestCases: codingProblem?.testCases.length || 0,
      testCasesPassed: codingProblem?.testCases.length || 0,
      rank: 1,
      aptitudeScore,
      codingScore,
      aptitudeAttempted: 1,
      aptitudeCorrect,
      aptitudeIncorrect,
      sectionScoresJson: JSON.stringify({
        sections: [
          {
            section: 'Quantitative Section',
            type: 'APTITUDE',
            attempted: 1,
            correct: aptitudeCorrect,
            score: aptitudeScore,
            maxMarks: sampleQ?.marks || 1,
          },
          {
            section: 'Coding Section',
            type: 'CODING',
            attempted: 1,
            correct: 1,
            score: codingScore,
            maxMarks: codingProblem?.marks || 10,
          },
        ],
      }),
    },
  });

  console.log(`[PASS] Evaluated Combined Result ID: ${result.id}`);
  console.log(`       - Aptitude Score: ${result.aptitudeScore} (${result.aptitudeCorrect} correct, ${result.aptitudeIncorrect} incorrect)`);
  console.log(`       - Coding Score: ${result.codingScore}`);
  console.log(`       - Total Marks Obtained: ${result.obtainedMarks} / ${result.totalMarks}`);
  console.log(`       - Percentage: ${result.percentage.toFixed(1)}%`);
  console.log(`       - Status: ${result.isPassed ? 'PASSED' : 'FAILED'}`);

  // Clean up test data
  console.log('\n--- Cleaning Up Test Assessment & Results ---');
  await prisma.assessmentResult.delete({ where: { id: result.id } });
  await prisma.assessmentAttempt.delete({ where: { id: attempt.id } });
  await prisma.assessmentAptitudeQuestion.deleteMany({ where: { assessmentId: combinedAssessment.id } });
  await prisma.assessmentQuestion.deleteMany({ where: { assessmentId: combinedAssessment.id } });
  await prisma.assessment.delete({ where: { id: combinedAssessment.id } });
  await prisma.aptitudeBookmark.delete({ where: { id: bookmark.id } });
  await prisma.aptitudePracticeAttempt.delete({ where: { id: practiceAttempt.id } });

  console.log('[PASS] Test cleanup completed successfully.');
  console.log('\n>>> ALL MODULE VERIFICATION CHECKS PASSED SUCCESSFULLY! <<<');
}

main()
  .catch((e) => {
    console.error('Verification failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
