-- =========================================================================
-- Migration: Placement Training Module (PDF-Digitized Educational Platform)
-- Safe, idempotent SQL migration for Supabase PostgreSQL
-- =========================================================================

CREATE TABLE IF NOT EXISTS "PlacementSubject" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "slug" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "icon" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PlacementTopic" (
    "id" TEXT PRIMARY KEY,
    "subjectId" TEXT NOT NULL REFERENCES "PlacementSubject"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PlacementTopic_subjectId_slug_key" UNIQUE ("subjectId", "slug")
);

CREATE INDEX IF NOT EXISTS "PlacementTopic_subjectId_orderIndex_idx" ON "PlacementTopic"("subjectId", "orderIndex");

CREATE TABLE IF NOT EXISTS "PlacementSubtopic" (
    "id" TEXT PRIMARY KEY,
    "topicId" TEXT NOT NULL REFERENCES "PlacementTopic"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PlacementSubtopic_topicId_slug_key" UNIQUE ("topicId", "slug")
);

CREATE INDEX IF NOT EXISTS "PlacementSubtopic_topicId_orderIndex_idx" ON "PlacementSubtopic"("topicId", "orderIndex");

CREATE TABLE IF NOT EXISTS "PlacementPdfSource" (
    "id" TEXT PRIMARY KEY,
    "filename" TEXT NOT NULL,
    "fileHash" TEXT NOT NULL UNIQUE,
    "fileSizeBytes" INTEGER NOT NULL DEFAULT 0,
    "companyTag" TEXT NOT NULL DEFAULT 'General',
    "documentType" TEXT NOT NULL DEFAULT 'MCQ_PAPER',
    "totalPages" INTEGER NOT NULL DEFAULT 0,
    "pagesProcessed" INTEGER NOT NULL DEFAULT 0,
    "questionsIdentified" INTEGER NOT NULL DEFAULT 0,
    "questionsDigitized" INTEGER NOT NULL DEFAULT 0,
    "questionsVerified" INTEGER NOT NULL DEFAULT 0,
    "questionsNeedingManualFix" INTEGER NOT NULL DEFAULT 0,
    "questionsMissingAnswer" INTEGER NOT NULL DEFAULT 0,
    "duplicateCount" INTEGER NOT NULL DEFAULT 0,
    "learningMaterialsCount" INTEGER NOT NULL DEFAULT 0,
    "extractionStatus" TEXT NOT NULL DEFAULT 'EXTRACTED',
    "extractionReportJson" TEXT,
    "uploadedById" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PlacementLearningMaterial" (
    "id" TEXT PRIMARY KEY,
    "subjectId" TEXT NOT NULL REFERENCES "PlacementSubject"("id") ON DELETE CASCADE,
    "topicId" TEXT NOT NULL REFERENCES "PlacementTopic"("id") ON DELETE CASCADE,
    "subtopicId" TEXT REFERENCES "PlacementSubtopic"("id") ON DELETE SET NULL,
    "pdfSourceId" TEXT NOT NULL REFERENCES "PlacementPdfSource"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "materialType" TEXT NOT NULL DEFAULT 'CONCEPT',
    "contentMarkdown" TEXT NOT NULL,
    "formulasJson" TEXT,
    "tablesJson" TEXT,
    "examplesJson" TEXT,
    "mediaJson" TEXT,
    "sourceFilename" TEXT NOT NULL,
    "sourcePageNumber" INTEGER NOT NULL DEFAULT 1,
    "contentHash" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "PlacementLearningMaterial_subject_topic_idx" ON "PlacementLearningMaterial"("subjectId", "topicId");
CREATE INDEX IF NOT EXISTS "PlacementLearningMaterial_pdfSourceId_idx" ON "PlacementLearningMaterial"("pdfSourceId");

CREATE TABLE IF NOT EXISTS "PlacementQuestion" (
    "id" TEXT PRIMARY KEY,
    "uniqueCode" TEXT NOT NULL UNIQUE,
    "subjectId" TEXT NOT NULL REFERENCES "PlacementSubject"("id") ON DELETE CASCADE,
    "topicId" TEXT NOT NULL REFERENCES "PlacementTopic"("id") ON DELETE CASCADE,
    "subtopicId" TEXT REFERENCES "PlacementSubtopic"("id") ON DELETE SET NULL,
    "pdfSourceId" TEXT NOT NULL REFERENCES "PlacementPdfSource"("id") ON DELETE CASCADE,
    "questionText" TEXT NOT NULL,
    "questionType" TEXT NOT NULL DEFAULT 'MCQ',
    "sharedContext" TEXT,
    "companyTag" TEXT NOT NULL DEFAULT 'General',
    "sourceFilename" TEXT NOT NULL,
    "sourcePageNumber" INTEGER NOT NULL DEFAULT 1,
    "questionNumberInSource" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "formula" TEXT,
    "codeSnippet" TEXT,
    "mediaJson" TEXT,
    "contentHash" TEXT NOT NULL,
    "isDuplicate" BOOLEAN NOT NULL DEFAULT false,
    "duplicateOfId" TEXT,
    "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "verificationNotes" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "reviewedById" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "PlacementQuestion_subject_topic_pub_idx" ON "PlacementQuestion"("subjectId", "topicId", "isPublished");
CREATE INDEX IF NOT EXISTS "PlacementQuestion_pdfSourceId_idx" ON "PlacementQuestion"("pdfSourceId");
CREATE INDEX IF NOT EXISTS "PlacementQuestion_verificationStatus_idx" ON "PlacementQuestion"("verificationStatus");
CREATE INDEX IF NOT EXISTS "PlacementQuestion_contentHash_idx" ON "PlacementQuestion"("contentHash");

CREATE TABLE IF NOT EXISTS "PlacementQuestionOption" (
    "id" TEXT PRIMARY KEY,
    "questionId" TEXT NOT NULL REFERENCES "PlacementQuestion"("id") ON DELETE CASCADE,
    "optionKey" TEXT NOT NULL,
    "optionText" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PlacementQuestionOption_questionId_optionKey_key" UNIQUE ("questionId", "optionKey")
);

CREATE INDEX IF NOT EXISTS "PlacementQuestionOption_questionId_idx" ON "PlacementQuestionOption"("questionId");

CREATE TABLE IF NOT EXISTS "PlacementQuestionAnswer" (
    "id" TEXT PRIMARY KEY,
    "questionId" TEXT NOT NULL UNIQUE REFERENCES "PlacementQuestion"("id") ON DELETE CASCADE,
    "answerText" TEXT NOT NULL DEFAULT 'Answer Not Available',
    "correctOptionKey" TEXT,
    "isAnswerAvailable" BOOLEAN NOT NULL DEFAULT true,
    "verifiedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PlacementQuestionExplanation" (
    "id" TEXT PRIMARY KEY,
    "questionId" TEXT NOT NULL UNIQUE REFERENCES "PlacementQuestion"("id") ON DELETE CASCADE,
    "explanationText" TEXT NOT NULL,
    "formulaUsed" TEXT,
    "shortcutMethod" TEXT,
    "sampleAnswersJson" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PlacementStudentProgress" (
    "id" TEXT PRIMARY KEY,
    "studentId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "subjectId" TEXT,
    "topicId" TEXT NOT NULL REFERENCES "PlacementTopic"("id") ON DELETE CASCADE,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "attemptedCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "incorrectCount" INTEGER NOT NULL DEFAULT 0,
    "completedLearning" BOOLEAN NOT NULL DEFAULT false,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PlacementStudentProgress_studentId_topicId_key" UNIQUE ("studentId", "topicId")
);

CREATE TABLE IF NOT EXISTS "PlacementPracticeAttempt" (
    "id" TEXT PRIMARY KEY,
    "studentId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "questionId" TEXT NOT NULL REFERENCES "PlacementQuestion"("id") ON DELETE CASCADE,
    "selectedAnswer" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'PRACTICE',
    "isCorrect" BOOLEAN,
    "timeSpentSeconds" INTEGER NOT NULL DEFAULT 0,
    "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "PlacementPracticeAttempt_student_question_idx" ON "PlacementPracticeAttempt"("studentId", "questionId");

CREATE TABLE IF NOT EXISTS "PlacementAssessmentResult" (
    "id" TEXT PRIMARY KEY,
    "studentId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'TOPIC_TEST',
    "subjectId" TEXT,
    "topicId" TEXT,
    "totalQuestions" INTEGER NOT NULL,
    "attemptedQuestions" INTEGER NOT NULL,
    "correctAnswers" INTEGER NOT NULL,
    "incorrectAnswers" INTEGER NOT NULL,
    "scorePercentage" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "timeTakenSeconds" INTEGER NOT NULL DEFAULT 0,
    "answersJson" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
