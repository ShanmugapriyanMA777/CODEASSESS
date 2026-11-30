-- =========================================================================
-- CodeAssess-SLM: Additive PostgreSQL + pgvector Migration (Section 15)
-- Non-destructive & idempotent: creates SLM tables alongside existing schema.
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Conversations
CREATE TABLE IF NOT EXISTS "ai_conversations" (
    "id" TEXT PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "domain" TEXT NOT NULL DEFAULT 'auto',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_conversations_user" ON "ai_conversations"("user_id", "updated_at" DESC);

-- 2. Messages
CREATE TABLE IF NOT EXISTS "ai_messages" (
    "id" TEXT PRIMARY KEY,
    "conversation_id" TEXT NOT NULL REFERENCES "ai_conversations"("id") ON DELETE CASCADE,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "intent" TEXT,
    "domain" TEXT,
    "confidence" DOUBLE PRECISION DEFAULT 0.0,
    "sources_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "metadata_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "latency_ms" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_messages_conv" ON "ai_messages"("conversation_id", "created_at");

-- 3. Feedback
CREATE TABLE IF NOT EXISTS "ai_feedback" (
    "id" TEXT PRIMARY KEY,
    "message_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "rating" TEXT NOT NULL CHECK ("rating" IN ('UP', 'DOWN')),
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_feedback_msg" ON "ai_feedback"("message_id");

-- 4. Learning Progress Event Log
CREATE TABLE IF NOT EXISTS "ai_learning_progress" (
    "id" TEXT PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "topic" TEXT,
    "detail_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_learning_progress_user" ON "ai_learning_progress"("user_id", "created_at" DESC);

-- 5. Topic Performance Aggregates
CREATE TABLE IF NOT EXISTS "ai_topic_performance" (
    "user_id" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "correct" INTEGER NOT NULL DEFAULT 0,
    "mistakes" INTEGER NOT NULL DEFAULT 0,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("user_id", "domain", "topic")
);

-- 6. Saved Explanations
CREATE TABLE IF NOT EXISTS "ai_saved_explanations" (
    "id" TEXT PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "topic" TEXT,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_saved_explanations_user" ON "ai_saved_explanations"("user_id", "created_at" DESC);

-- 7. Independent Dual-RAG Knowledge Documents
CREATE TABLE IF NOT EXISTS "ai_knowledge_documents" (
    "id" TEXT PRIMARY KEY,
    "domain" TEXT NOT NULL CHECK ("domain" IN ('programming', 'aptitude')),
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "topic" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'Intermediate',
    "source" TEXT,
    "scope" TEXT NOT NULL DEFAULT 'GLOBAL',
    "owner_id" TEXT,
    "content_hash" TEXT NOT NULL,
    "chunk_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_knowledge_docs_domain" ON "ai_knowledge_documents"("domain", "scope");

-- 8. Document Chunks with BGE 384-dim pgvector Embedding
CREATE TABLE IF NOT EXISTS "ai_document_chunks" (
    "id" TEXT PRIMARY KEY,
    "document_id" TEXT NOT NULL REFERENCES "ai_knowledge_documents"("id") ON DELETE CASCADE,
    "domain" TEXT NOT NULL CHECK ("domain" IN ('programming', 'aptitude')),
    "chunk_index" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "topic" TEXT,
    "difficulty" TEXT,
    "source" TEXT,
    "scope" TEXT NOT NULL DEFAULT 'GLOBAL',
    "owner_id" TEXT,
    "content" TEXT NOT NULL,
    "embedding_model" TEXT NOT NULL,
    "embedding_vector" vector(384),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_ai_doc_chunks_domain" ON "ai_document_chunks"("domain", "scope");
CREATE INDEX IF NOT EXISTS "idx_ai_doc_chunks_hnsw"
    ON "ai_document_chunks" USING hnsw ("embedding_vector" vector_cosine_ops);
CREATE INDEX IF NOT EXISTS "idx_ai_doc_chunks_fts"
    ON "ai_document_chunks" USING gin (to_tsvector('english', coalesce("topic", '') || ' ' || coalesce("content", '')));
