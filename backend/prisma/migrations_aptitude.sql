-- =========================================================================
-- Migration: Aptitude Academy & Unified Assessment Extensions
-- Safe, idempotent SQL migration for Supabase PostgreSQL
-- =========================================================================

-- 1. Create AptitudeQuestion Table
CREATE TABLE IF NOT EXISTS "AptitudeQuestion" (
    "id" TEXT PRIMARY KEY,
    "question" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subCategory" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL DEFAULT 'Medium',
    "optionsJson" TEXT NOT NULL,
    "correctOption" TEXT NOT NULL,
    "explanation" TEXT,
    "shortcutMethod" TEXT,
    "marks" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "negativeMarks" DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "AptitudeQuestion_category_idx" ON "AptitudeQuestion"("category");
CREATE INDEX IF NOT EXISTS "AptitudeQuestion_subCategory_idx" ON "AptitudeQuestion"("subCategory");
CREATE INDEX IF NOT EXISTS "AptitudeQuestion_difficulty_idx" ON "AptitudeQuestion"("difficulty");

-- 2. Create AssessmentAptitudeQuestion Table
CREATE TABLE IF NOT EXISTS "AssessmentAptitudeQuestion" (
    "id" TEXT PRIMARY KEY,
    "assessmentId" TEXT NOT NULL REFERENCES "Assessment"("id") ON DELETE CASCADE,
    "questionId" TEXT NOT NULL REFERENCES "AptitudeQuestion"("id") ON DELETE CASCADE,
    "section" TEXT NOT NULL DEFAULT 'Aptitude',
    "order" INTEGER NOT NULL DEFAULT 0,
    "marks" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "negativeMarks" DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    CONSTRAINT "AssessmentAptitudeQuestion_assessmentId_questionId_key" UNIQUE ("assessmentId", "questionId")
);

CREATE INDEX IF NOT EXISTS "AssessmentAptitudeQuestion_assessmentId_idx" ON "AssessmentAptitudeQuestion"("assessmentId");

-- 3. Create AptitudePracticeAttempt Table
CREATE TABLE IF NOT EXISTS "AptitudePracticeAttempt" (
    "id" TEXT PRIMARY KEY,
    "studentId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "questionId" TEXT NOT NULL REFERENCES "AptitudeQuestion"("id") ON DELETE CASCADE,
    "selectedOption" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeSpentSeconds" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "AptitudePracticeAttempt_studentId_idx" ON "AptitudePracticeAttempt"("studentId");
CREATE INDEX IF NOT EXISTS "AptitudePracticeAttempt_questionId_idx" ON "AptitudePracticeAttempt"("questionId");

-- 4. Create AptitudeBookmark Table
CREATE TABLE IF NOT EXISTS "AptitudeBookmark" (
    "id" TEXT PRIMARY KEY,
    "studentId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "questionId" TEXT NOT NULL REFERENCES "AptitudeQuestion"("id") ON DELETE CASCADE,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AptitudeBookmark_studentId_questionId_key" UNIQUE ("studentId", "questionId")
);

CREATE INDEX IF NOT EXISTS "AptitudeBookmark_studentId_idx" ON "AptitudeBookmark"("studentId");

-- 5. Add columns to Assessment
ALTER TABLE "Assessment" ADD COLUMN IF NOT EXISTS "type" TEXT NOT NULL DEFAULT 'CODING';
ALTER TABLE "Assessment" ADD COLUMN IF NOT EXISTS "negativeMarking" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Assessment" ADD COLUMN IF NOT EXISTS "defaultNegativeMarks" DOUBLE PRECISION NOT NULL DEFAULT 0.25;
ALTER TABLE "Assessment" ADD COLUMN IF NOT EXISTS "sectionsConfigJson" TEXT;

-- 6. Add columns to AssessmentAttempt
ALTER TABLE "AssessmentAttempt" ADD COLUMN IF NOT EXISTS "answersJson" TEXT NOT NULL DEFAULT '{}';
ALTER TABLE "AssessmentAttempt" ADD COLUMN IF NOT EXISTS "reviewStatusJson" TEXT NOT NULL DEFAULT '{}';

-- 7. Add columns to AssessmentResult
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "aptitudeScore" DOUBLE PRECISION NOT NULL DEFAULT 0.0;
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "codingScore" DOUBLE PRECISION NOT NULL DEFAULT 0.0;
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "aptitudeAttempted" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "aptitudeCorrect" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "aptitudeIncorrect" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "AssessmentResult" ADD COLUMN IF NOT EXISTS "sectionScoresJson" TEXT;

-- 8. Enable Row Level Security (RLS) on newly created tables
ALTER TABLE "AptitudeQuestion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AssessmentAptitudeQuestion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AptitudePracticeAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AptitudeBookmark" ENABLE ROW LEVEL SECURITY;

-- 9. Supabase RLS Policies
-- AptitudeQuestion: Students can view published questions; Service role / Admin has full access
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'PublicRead_PublishedAptitude') THEN
        CREATE POLICY "PublicRead_PublishedAptitude" ON "AptitudeQuestion"
            FOR SELECT USING ("isPublished" = true);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'StudentSelf_AptitudePracticeAttempt') THEN
        CREATE POLICY "StudentSelf_AptitudePracticeAttempt" ON "AptitudePracticeAttempt"
            FOR ALL USING (auth.uid()::text = "studentId") WITH CHECK (auth.uid()::text = "studentId");
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'StudentSelf_AptitudeBookmark') THEN
        CREATE POLICY "StudentSelf_AptitudeBookmark" ON "AptitudeBookmark"
            FOR ALL USING (auth.uid()::text = "studentId") WITH CHECK (auth.uid()::text = "studentId");
    END IF;
END $$;
