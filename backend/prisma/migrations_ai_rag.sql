-- =========================================================================
-- CodeAssess AI: Supabase PostgreSQL + pgvector Migration
-- Safe, idempotent migration script for production PostgreSQL
-- =========================================================================

-- 1. Enable pgvector extension (Supabase supports pgvector natively)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Add native pgvector column & HNSW cosine similarity index to Embedding
--    Note: Base tables are created via `prisma db push` / `schema.supabase.prisma`.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Embedding') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'Embedding' AND column_name = 'embeddingVector'
        ) THEN
            ALTER TABLE "Embedding" ADD COLUMN "embeddingVector" vector(1536);
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM pg_indexes WHERE indexname = 'Embedding_vector_hnsw_idx'
        ) THEN
            CREATE INDEX "Embedding_vector_hnsw_idx"
                ON "Embedding" USING hnsw ("embeddingVector" vector_cosine_ops);
        END IF;
    END IF;
END $$;

-- 3. Full-text search GIN index on KnowledgeChunk content for hybrid search
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'KnowledgeChunk') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_indexes WHERE indexname = 'KnowledgeChunk_fts_idx'
        ) THEN
            CREATE INDEX "KnowledgeChunk_fts_idx"
                ON "KnowledgeChunk" USING gin (to_tsvector('english', coalesce("topic", '') || ' ' || coalesce("content", '')));
        END IF;
    END IF;
END $$;
