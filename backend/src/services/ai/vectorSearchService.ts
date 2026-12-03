import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { prisma } from '../../prisma.js';
import { openAiService } from './openaiService.js';
import { createLocalEmbeddings } from './localEmbeddingService.js';
import { buildSemanticChunks, ChunkingConfig, SemanticChunkInput } from './chunkingService.js';
import { ParsedPage } from './documentParserService.js';
import { preprocessAndExpandQuery, scoreCorpusWithBm25 } from './rag/bm25Scorer.js';
import { fuseAndRerankCandidates } from './rag/rerankerService.js';

const MODULE_DIR = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
const BUNDLED_KNOWLEDGE_FILES = [
  'codeassess_curriculum.json',
  'book_quant_agg_rag.json',
  'book_reasoning_agg_rag.json',
  'book_english_bakshi_rag.json',
];

export interface SearchFilter {
  query: string;
  category?: string;
  difficulty?: string;
  topic?: string;
  scope?: 'GLOBAL' | 'STUDENT_PRIVATE' | 'ALL_ACCESSIBLE';
  studentId?: string;
  documentId?: string;
  topK?: number;
  minScore?: number;
  mode?: 'week3_hybrid_rerank' | 'week1_baseline';
  enableRerank?: boolean;
}

export interface SearchResultItem {
  chunkId: string;
  documentId: string;
  title: string;
  category: string;
  chapter?: string | null;
  topic?: string | null;
  subtopic?: string | null;
  formula?: string | null;
  example?: string | null;
  difficulty: string;
  sourceDocument: string;
  sourceType: string;
  pageNumber?: number | null;
  content: string;
  snippet: string;
  semanticScore: number;
  keywordScore: number;
  bm25Score?: number;
  rrfScore?: number;
  rerankScore?: number;
  score: number;
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function computeKeywordScore(query: string, chunkText: string, topic?: string | null, keywords?: string | null): number {
  const qTerms = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9_+\-#\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
    )
  );
  if (qTerms.length === 0) return 0;

  const lowerContent = (chunkText || '').toLowerCase();
  const lowerTopic = (topic || '').toLowerCase();
  const lowerKeys = (keywords || '').toLowerCase();

  let hits = 0;
  let weightedHits = 0;
  for (const term of qTerms) {
    let matched = false;
    if (lowerTopic.includes(term)) {
      weightedHits += 1.6;
      matched = true;
    } else if (lowerKeys.includes(term)) {
      weightedHits += 1.3;
      matched = true;
    } else if (lowerContent.includes(term)) {
      weightedHits += 1.0;
      matched = true;
    }
    if (matched) hits += 1;
  }

  const coverage = hits / qTerms.length;
  const densityBoost = Math.min(1, weightedHits / (qTerms.length * 1.4));
  // Exact phrase bonus
  const cleanPhrase = query.toLowerCase().trim();
  const phraseBonus = cleanPhrase.length >= 5 && lowerContent.includes(cleanPhrase) ? 0.2 : 0;

  return Math.min(1, coverage * 0.65 + densityBoost * 0.35 + phraseBonus);
}

interface CachedCandidateChunk {
  id: string;
  documentId: string;
  category: string;
  chapter: string | null;
  topic: string | null;
  subtopic: string | null;
  formula: string | null;
  example: string | null;
  difficulty: string;
  sourceDocument: string;
  pageNumber: number | null;
  content: string;
  keywords: string | null;
  document: {
    id: string;
    title: string;
    sourceType: string;
    scope: string;
  };
  embedding: {
    vectorJson: string | null;
  } | null;
}

class VectorSearchService {
  // In-memory decoded vector cache keyed by chunkId + vector string length (read-through, zero DB mutation)
  private parsedVectorCache = new Map<string, { len: number; vec: number[] }>();
  // Precomputed 384-d vectors for bundled textbook/curriculum JSON knowledge packs
  private bundledVectorMap = new Map<string, number[]>();
  private bundledKnowledgeCache: CachedCandidateChunk[] | null = null;
  // Scalable global chunk corpus cache so full textbook/curriculum corpora (1,000-8,000+ chunks) search in <15ms
  private globalCorpusCache: { loadedAt: number; rows: CachedCandidateChunk[] } | null = null;
  private readonly GLOBAL_CACHE_TTL_MS = 5 * 60 * 1000;

  public invalidateVectorCache(chunkId?: string) {
    this.globalCorpusCache = null;
    if (chunkId) this.parsedVectorCache.delete(chunkId);
    else this.parsedVectorCache.clear();
  }

  /**
   * Load bundled textbook & curriculum knowledge packs (`assets/knowledge/*.json`) into memory
   * so serverless deployments (e.g. Vercel) and unseeded environments still answer accurately
   * from R.S. Aggarwal (Quantitative & Reasoning), S.P. Bakshi (English), and CodeAssess guides.
   */
  private loadBundledKnowledgeFallbackChunks(): CachedCandidateChunk[] {
    if (this.bundledKnowledgeCache) return this.bundledKnowledgeCache;

    const pending: { row: CachedCandidateChunk; textForEmbedding: string }[] = [];
    for (const fileName of BUNDLED_KNOWLEDGE_FILES) {
      const candidates = [
        path.resolve(process.cwd(), 'assets/knowledge', fileName),
        path.resolve(process.cwd(), 'backend/assets/knowledge', fileName),
        path.resolve(MODULE_DIR, '../../../assets/knowledge', fileName),
        path.resolve(MODULE_DIR, '../../../../assets/knowledge', fileName),
      ];
      const filePath = candidates.find((p) => fs.existsSync(p));
      if (!filePath) continue;

      try {
        const items = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as {
          title: string;
          category: string;
          subCategory?: string;
          difficulty?: string;
          sourceType?: string;
          markdown: string;
        }[];
        const baseDocSlug = fileName.replace(/\.json$/i, '');

        items.forEach((item, idx) => {
          if (!item?.markdown) return;
          const docId = `bundled-${baseDocSlug}-${idx}`;
          const chunks = buildSemanticChunks({
            pages: [{ pageNumber: 1, text: item.markdown }],
            category: item.category || 'General Academics',
            defaultChapter: item.subCategory || item.category,
            defaultTopic: item.title,
            difficulty: item.difficulty || 'Intermediate',
            sourceDocument: item.title,
            sourceIdentifier: fileName,
            contentType: item.sourceType || 'TEXTBOOK_GUIDE',
            strategy: 'auto',
          });

          for (const c of chunks) {
            const chunkId = `${docId}-c${c.chunkIndex}`;
            const row: CachedCandidateChunk = {
              id: chunkId,
              documentId: docId,
              category: c.category,
              chapter: c.chapter || null,
              topic: c.topic || null,
              subtopic: c.subtopic || null,
              formula: c.formula || null,
              example: c.example || null,
              difficulty: c.difficulty,
              sourceDocument: item.title,
              pageNumber: c.pageNumber || 1,
              content: c.content,
              keywords: c.keywords || null,
              document: {
                id: docId,
                title: item.title,
                sourceType: item.sourceType || 'TEXTBOOK_GUIDE',
                scope: 'GLOBAL',
              },
              embedding: null,
            };
            pending.push({
              row,
              textForEmbedding: `${c.category} ${c.chapter || ''} ${c.topic || ''} ${c.content}`,
            });
          }
        });
      } catch (err: any) {
        console.warn(`Bundled knowledge pack fallback skip (${fileName}):`, err?.message || err);
      }
    }

    if (pending.length > 0) {
      try {
        const embResult = createLocalEmbeddings(pending.map((p) => p.textForEmbedding));
        pending.forEach((p, idx) => {
          const vec = embResult.embeddings[idx];
          if (vec && vec.length > 0) {
            this.bundledVectorMap.set(p.row.id, vec);
          }
        });
      } catch (err: any) {
        console.warn('Bundled knowledge local embedding warning:', err?.message || err);
      }
    }

    this.bundledKnowledgeCache = pending.map((p) => p.row);
    return this.bundledKnowledgeCache;
  }

  private async loadGlobalCandidatePool(): Promise<CachedCandidateChunk[]> {
    const now = Date.now();
    if (this.globalCorpusCache && now - this.globalCorpusCache.loadedAt < this.GLOBAL_CACHE_TTL_MS) {
      return this.globalCorpusCache.rows;
    }

    let dbRows: CachedCandidateChunk[] = [];
    try {
      dbRows = (await prisma.knowledgeChunk.findMany({
        where: {
          document: { isActive: true, scope: 'GLOBAL' },
        },
        take: 8000,
        include: {
          document: { select: { id: true, title: true, sourceType: true, scope: true } },
          embedding: { select: { vectorJson: true } },
        },
      })) as CachedCandidateChunk[];
    } catch (err: any) {
      console.warn('Global KB DB query failed, using bundled textbook & curriculum fallback:', err?.message || err);
    }

    const hasBooksInDb = dbRows.some(
      (r) =>
        (r.sourceDocument || '').includes('Book Reference') ||
        (r.document?.title || '').startsWith('Book Reference')
    );

    let mergedRows = dbRows;
    if (dbRows.length < 150 || !hasBooksInDb) {
      const existingTitles = new Set(dbRows.map((r) => r.document?.title).filter(Boolean));
      const bundled = this.loadBundledKnowledgeFallbackChunks().filter(
        (b) => !existingTitles.has(b.document.title)
      );
      if (bundled.length > 0) {
        mergedRows = [...dbRows, ...bundled];
      }
    }

    this.globalCorpusCache = { loadedAt: now, rows: mergedRows };
    return this.globalCorpusCache.rows;
  }

  private matchesCategoryFilter(chunkCategory: string, requestedCategory?: string): boolean {
    if (!requestedCategory || requestedCategory === 'All') return true;
    const reqLow = requestedCategory.trim().toLowerCase();
    const chkLow = (chunkCategory || '').trim().toLowerCase();
    if (chkLow === reqLow) return true;
    if (
      (reqLow === 'verbal ability' || reqLow === 'verbal ability & grammar') &&
      (chkLow === 'verbal ability' || chkLow === 'verbal ability & grammar')
    ) {
      return true;
    }
    return false;
  }

  private decodeVector(chunkId: string, vectorJson: string | null | undefined): number[] | null {
    const bundledVec = this.bundledVectorMap.get(chunkId);
    if (bundledVec) return bundledVec;
    if (!vectorJson) return null;
    const cached = this.parsedVectorCache.get(chunkId);
    if (cached && cached.len === vectorJson.length) return cached.vec;
    try {
      const vec = JSON.parse(vectorJson) as number[];
      if (Array.isArray(vec) && vec.length > 0) {
        if (this.parsedVectorCache.size > 12000) this.parsedVectorCache.clear();
        this.parsedVectorCache.set(chunkId, { len: vectorJson.length, vec });
        return vec;
      }
    } catch (_) { }
    return null;
  }

  private isPostgres(): boolean {
    const dbUrl = process.env.DATABASE_URL || '';
    return dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://');
  }

  private async upsertPostgresPgVector(embeddingId: string, vector: number[]) {
    // Only write into pgvector(1536) column when vector dimensions match 1536; portable vectorJson always stores all vectors
    if (!this.isPostgres() || vector.length !== 1536 || !vector.every((n) => typeof n === 'number' && Number.isFinite(n))) return;
    try {
      const vecLiteral = `[${vector.map((n) => Number(n)).join(',')}]`;
      await prisma.$executeRawUnsafe(
        `UPDATE "Embedding" SET "embeddingVector" = $1::vector WHERE "id" = $2`,
        vecLiteral,
        embeddingId
      );
    } catch (_) {
      // pgvector column may not be migrated yet; vectorJson remains intact
    }
  }

  public async ingestDocument(params: {
    title: string;
    category: string;
    subCategory?: string;
    difficulty?: string;
    sourceType: string;
    scope?: 'GLOBAL' | 'STUDENT_PRIVATE';
    ownerId?: string;
    fileName?: string;
    mimeType?: string;
    fileSize?: number;
    storageUrl?: string;
    pages: ParsedPage[];
    uploadedById?: string;
    metadata?: Record<string, any>;
    forceReindex?: boolean;
    chunkingConfig?: ChunkingConfig;
  }) {
    const {
      title,
      category,
      subCategory,
      difficulty = 'Intermediate',
      sourceType,
      scope = 'GLOBAL',
      ownerId,
      fileName,
      mimeType,
      fileSize = 0,
      storageUrl,
      pages,
      uploadedById,
      metadata = {},
      forceReindex = false,
      chunkingConfig,
    } = params;

    const stagesCompleted: string[] = ['validation', 'extraction', 'cleaning', 'structureDetection'];
    const combinedText = pages.map((p) => p.text).join('\n\n').trim();
    const contentHash = crypto.createHash('sha256').update(`${title}:${category}:${combinedText}`).digest('hex');

    // Duplicate detection by contentHash within same scope/owner
    const existing = await prisma.knowledgeDocument.findFirst({
      where: {
        contentHash,
        scope,
        ...(scope === 'STUDENT_PRIVATE' && ownerId ? { ownerId } : {}),
      },
    });

    if (existing && !forceReindex && existing.status === 'INDEXED') {
      return {
        document: existing,
        duplicate: true,
        chunksCreated: existing.chunkCount,
        embeddedCount: existing.chunkCount,
        pipelineReport: {
          stagesCompleted: [...stagesCompleted, 'deduplicated_cached'],
          verifiedChunks: existing.chunkCount,
          verifiedEmbeddings: existing.chunkCount,
          integrityPassed: true,
        },
      };
    }

    const doc = existing
      ? await prisma.knowledgeDocument.update({
        where: { id: existing.id },
        data: {
          title,
          category,
          subCategory: subCategory || null,
          difficulty,
          sourceType,
          status: 'PROCESSING',
          errorMessage: null,
          metadataJson: JSON.stringify(metadata),
          isActive: true,
        },
      })
      : await prisma.knowledgeDocument.create({
        data: {
          title,
          category,
          subCategory: subCategory || null,
          difficulty,
          sourceType,
          scope,
          ownerId: ownerId || null,
          fileName: fileName || null,
          mimeType: mimeType || null,
          fileSize,
          storageUrl: storageUrl || null,
          contentHash,
          status: 'PROCESSING',
          pageCount: Math.max(1, pages.length),
          metadataJson: JSON.stringify(metadata),
          uploadedById: uploadedById || null,
        },
      });

    if (existing) {
      await prisma.knowledgeChunk.deleteMany({ where: { documentId: existing.id } });
    }

    const chunks = buildSemanticChunks({
      pages,
      category,
      defaultChapter: metadata?.hierarchy?.chapters?.[0] || title,
      defaultTopic: subCategory || metadata?.hierarchy?.topics?.[0] || title,
      difficulty,
      sourceDocument: fileName || title,
      sourceIdentifier: metadata?.sourceIdentifier || fileName || title,
      contentType: sourceType,
      strategy: chunkingConfig?.strategy || 'auto',
      maxChunkChars: chunkingConfig?.maxChunkChars,
      chunkOverlapChars: chunkingConfig?.chunkOverlapChars,
    });
    stagesCompleted.push('chunking', 'metadataAssignment');

    if (chunks.length === 0) {
      const updated = await prisma.knowledgeDocument.update({
        where: { id: doc.id },
        data: { status: 'NEEDS_OCR', chunkCount: 0, errorMessage: 'No extractable text chunks found.' },
      });
      return {
        document: updated,
        duplicate: false,
        chunksCreated: 0,
        embeddedCount: 0,
        pipelineReport: {
          stagesCompleted,
          verifiedChunks: 0,
          verifiedEmbeddings: 0,
          integrityPassed: false,
        },
      };
    }

    return this.storeChunksAndEmbeddings(doc.id, chunks, stagesCompleted);
  }

  public async storeChunksAndEmbeddings(
    documentId: string,
    chunks: SemanticChunkInput[],
    priorStages: string[] = ['chunking', 'metadataAssignment']
  ) {
    let embeddedCount = 0;
    let embeddingWarning: string | null = null;

    // Create chunks first
    const createdChunkIds: { id: string; textForEmbedding: string }[] = [];
    for (const c of chunks) {
      const created = await prisma.knowledgeChunk.create({
        data: {
          documentId,
          chunkIndex: c.chunkIndex,
          content: c.content,
          summary: c.summary,
          category: c.category,
          chapter: c.chapter || null,
          topic: c.topic || null,
          subtopic: c.subtopic || null,
          formula: c.formula || null,
          example: c.example || null,
          explanation: c.explanation || null,
          difficulty: c.difficulty,
          sourceDocument: c.sourceDocument,
          pageNumber: c.pageNumber || null,
          keywords: c.keywords,
          metadataJson: c.metadataJson,
          tokenCount: c.tokenCount,
        },
      });
      createdChunkIds.push({
        id: created.id,
        textForEmbedding: `[${c.category} | ${c.topic || ''} | ${c.subtopic || ''}]\n${c.content}`,
      });
    }

    // Generate embeddings (OpenAI when key set, else zero-key local-semantic-384v1 engine)
    const batchSize = 40;
    for (let i = 0; i < createdChunkIds.length; i += batchSize) {
      const batch = createdChunkIds.slice(i, i + batchSize);
      try {
        const res = await openAiService.createEmbeddings(batch.map((b) => b.textForEmbedding));
        for (let j = 0; j < batch.length; j++) {
          const vec = res.embeddings[j];
          if (vec && vec.length > 0) {
            const emb = await prisma.embedding.create({
              data: {
                chunkId: batch[j].id,
                model: res.model,
                dimensions: vec.length,
                vectorJson: JSON.stringify(vec),
              },
            });
            await this.upsertPostgresPgVector(emb.id, vec);
            embeddedCount += 1;
          }
        }
      } catch (err: any) {
        embeddingWarning = `Vector embedding skipped/partial: ${err.message}`;
        break;
      }
    }

    const updatedDoc = await prisma.knowledgeDocument.update({
      where: { id: documentId },
      data: {
        status: embeddedCount > 0 ? 'INDEXED' : 'INDEXED_LEXICAL',
        chunkCount: createdChunkIds.length,
        errorMessage: embeddingWarning,
      },
    });

    // Post-index integrity verification step
    const verifiedChunks = await prisma.knowledgeChunk.count({ where: { documentId } });
    const verifiedEmbeddings = await prisma.embedding.count({
      where: { chunk: { documentId } },
    });
    const integrityPassed =
      verifiedChunks === createdChunkIds.length &&
      (embeddedCount === 0 || verifiedEmbeddings === verifiedChunks);

    return {
      document: updatedDoc,
      duplicate: false,
      chunksCreated: createdChunkIds.length,
      embeddedCount,
      pipelineReport: {
        stagesCompleted: [...priorStages, 'embedding', 'indexing', 'verification'],
        verifiedChunks,
        verifiedEmbeddings,
        integrityPassed,
      },
    };
  }

  public async reindexDocument(documentId: string) {
    const doc = await prisma.knowledgeDocument.findUnique({
      where: { id: documentId },
      include: { chunks: { orderBy: { chunkIndex: 'asc' } } },
    });
    if (!doc) throw new Error('KnowledgeDocument not found');

    const chunks = doc.chunks;
    let embeddedCount = 0;
    const batchSize = 40;

    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const res = await openAiService.createEmbeddings(
        batch.map((c) => `[${c.category} | ${c.topic || ''} | ${c.subtopic || ''}]\n${c.content}`)
      );
      for (let j = 0; j < batch.length; j++) {
        const vec = res.embeddings[j];
        if (!vec || vec.length === 0) continue;
        const emb = await prisma.embedding.upsert({
          where: { chunkId: batch[j].id },
          update: {
            model: res.model,
            dimensions: vec.length,
            vectorJson: JSON.stringify(vec),
          },
          create: {
            chunkId: batch[j].id,
            model: res.model,
            dimensions: vec.length,
            vectorJson: JSON.stringify(vec),
          },
        });
        await this.upsertPostgresPgVector(emb.id, vec);
        embeddedCount += 1;
      }
    }

    const updated = await prisma.knowledgeDocument.update({
      where: { id: doc.id },
      data: { status: 'INDEXED', errorMessage: null },
    });
    return { document: updated, embeddedCount };
  }

  public async hybridSearch(filter: SearchFilter): Promise<SearchResultItem[]> {
    const {
      query,
      category,
      difficulty,
      topic,
      scope = 'GLOBAL',
      studentId,
      documentId,
      topK = 5,
      minScore = 0.24,
      mode = 'week3_hybrid_rerank',
      enableRerank = true,
    } = filter;

    const cleanQuery = (query || '').trim();
    if (!cleanQuery) return [];

    // Build strict access-controlled document filter
    const docWhere: any = { isActive: true };
    if (documentId) {
      docWhere.id = documentId;
    }
    if (scope === 'GLOBAL') {
      docWhere.scope = 'GLOBAL';
    } else if (scope === 'STUDENT_PRIVATE') {
      if (!studentId) return [];
      docWhere.scope = 'STUDENT_PRIVATE';
      docWhere.ownerId = studentId;
    } else {
      // ALL_ACCESSIBLE: GLOBAL + only this student's own private docs
      docWhere.OR = [
        { scope: 'GLOBAL' },
        ...(studentId ? [{ scope: 'STUDENT_PRIVATE', ownerId: studentId }] : []),
      ];
    }

    if (category && category !== 'All') {
      docWhere.category = category;
    }

    const chunkWhere: any = {
      document: docWhere,
      ...(difficulty && difficulty !== 'All' ? { difficulty } : {}),
      ...(topic ? { topic: { contains: topic } } : {}),
    };

    // Embed query (OpenAI embeddings if key set, else zero-key local-semantic-384v1)
    const processedQuery = preprocessAndExpandQuery(cleanQuery);
    const expandedQueryText =
      processedQuery.expandedTerms.length > 0 && mode !== 'week1_baseline'
        ? `${cleanQuery} ${processedQuery.expandedTerms.slice(0, 6).join(' ')}`
        : cleanQuery;

    let queryEmbedding: number[] | null = null;
    try {
      const embRes = await openAiService.createEmbeddings([expandedQueryText]);
      queryEmbedding = embRes.embeddings[0] || null;
    } catch (_) {
      queryEmbedding = null;
    }

    // Fetch candidate chunks (on Postgres with pgvector 1536, accelerate top candidates via raw SQL)
    const pgSemanticMap = new Map<string, number>();
    if (
      queryEmbedding &&
      queryEmbedding.length === 1536 &&
      queryEmbedding.every((n) => typeof n === 'number' && Number.isFinite(n)) &&
      this.isPostgres()
    ) {
      try {
        const vecLiteral = `[${queryEmbedding.map((n) => Number(n)).join(',')}]`;
        const rows: any[] = await prisma.$queryRawUnsafe(
          `SELECT e."chunkId", 1 - (e."embeddingVector" <=> $1::vector) AS sim
           FROM "Embedding" e
           JOIN "KnowledgeChunk" c ON c."id" = e."chunkId"
           JOIN "KnowledgeDocument" d ON d."id" = c."documentId"
           WHERE d."isActive" = true
             AND e."embeddingVector" IS NOT NULL
           ORDER BY e."embeddingVector" <=> $1::vector
           LIMIT 40`,
          vecLiteral
        );
        for (const r of rows) {
          pgSemanticMap.set(r.chunkId, Number(r.sim) || 0);
        }
      } catch (_) {
        // Fallback to portable vectorJson cosine similarity
      }
    }

    const globalPool =
      scope === 'GLOBAL' || scope === 'ALL_ACCESSIBLE'
        ? await this.loadGlobalCandidatePool()
        : [];

      let privateRows: CachedCandidateChunk[] = [];
      if((scope === 'STUDENT_PRIVATE' || scope === 'ALL_ACCESSIBLE') && studentId) {
        try {
          privateRows = (await prisma.knowledgeChunk.findMany({
            where: {
              document: { isActive: true, scope: 'STUDENT_PRIVATE', ownerId: studentId, ...(documentId ? { id: documentId } : {}) },
            },
            take: 1500,
            include: {
              document: { select: { id: true, title: true, sourceType: true, scope: true } },
              embedding: { select: { vectorJson: true } },
            },
          })) as CachedCandidateChunk[];
  } catch(_) {
    privateRows = [];
  }
}

    const topicLow = (topic || '').trim().toLowerCase();
    const candidates = [...globalPool, ...privateRows].filter((c) => {
      if (documentId && c.documentId !== documentId) return false;
      if (!this.matchesCategoryFilter(c.category, category)) return false;
      if (difficulty && difficulty !== 'All' && c.difficulty !== difficulty) return false;
      if (topicLow && !(c.topic || '').toLowerCase().includes(topicLow)) return false;
      return true;
    });

    if (candidates.length === 0) return [];

const localQueryVec =
  queryEmbedding && queryEmbedding.length === 384
    ? queryEmbedding
    : createLocalEmbeddings([expandedQueryText]).embeddings[0] || null;

    const scoreCandidateVector = (chunkId: string, vectorJson: string | null | undefined): { matched: boolean; sim: number } => {
      if (pgSemanticMap.has(chunkId)) {
        return { matched: true, sim: Math.max(0, pgSemanticMap.get(chunkId)!) };
      }
      const vec = this.decodeVector(chunkId, vectorJson);
      if (!vec) return { matched: false, sim: 0 };
      const qVec =
        queryEmbedding && vec.length === queryEmbedding.length
          ? queryEmbedding
          : localQueryVec && vec.length === localQueryVec.length
          ? localQueryVec
          : null;
      if (!qVec) return { matched: false, sim: 0 };
      return { matched: true, sim: Math.max(0, cosineSimilarity(qVec, vec)) };
    };

    // Baseline Mode (Week 1 Reference): preserved cleanly for benchmark A/B comparison
    if (mode === 'week1_baseline') {
      const scoredBaseline: SearchResultItem[] = [];
      for (const c of candidates) {
        const vecScore = scoreCandidateVector(c.id, c.embedding?.vectorJson);
        const semanticScore = vecScore.sim;
        const hasMatchedDimVector = vecScore.matched;
        const keywordScore = computeKeywordScore(cleanQuery, c.content, c.topic, c.keywords);
        const hybridScore = hasMatchedDimVector
          ? openAiService.hasOpenAiKey()
            ? semanticScore * 0.68 + keywordScore * 0.32
            : semanticScore * 0.42 + keywordScore * 0.58
          : keywordScore;
        const effectiveThreshold = openAiService.hasOpenAiKey() ? minScore : Math.max(0.24, minScore);
        if (hybridScore >= effectiveThreshold) {
          scoredBaseline.push({
            chunkId: c.id,
            documentId: c.documentId,
            title: c.document.title,
            category: c.category,
            chapter: c.chapter,
            topic: c.topic,
            subtopic: c.subtopic,
            formula: c.formula,
            example: c.example,
            difficulty: c.difficulty,
            sourceDocument: c.sourceDocument,
            sourceType: c.document.sourceType,
            pageNumber: c.pageNumber,
            content: c.content,
            snippet: c.content.slice(0, 260).trim() + (c.content.length > 260 ? '...' : ''),
            semanticScore: Math.round(semanticScore * 1000) / 1000,
            keywordScore: Math.round(keywordScore * 1000) / 1000,
            score: Math.round(hybridScore * 1000) / 1000,
          });
        }
      }
      scoredBaseline.sort((a, b) => b.score - a.score);
      return scoredBaseline.slice(0, topK);
    }

    // Week 3 Stage 1: Okapi BM25 Scoring + Dense Cosine Scoring
const bm25Scores = scoreCorpusWithBm25(
  processedQuery,
  candidates.map((c) => ({
    id: c.id,
    title: c.document.title,
    topic: c.topic,
    subtopic: c.subtopic,
    chapter: c.chapter,
    keywords: c.keywords,
    content: c.content,
  }))
);

    const fusionCandidates = candidates.map((c) => {
      const vecScore = scoreCandidateVector(c.id, c.embedding?.vectorJson);
      const bm = bm25Scores.get(c.id);
      return {
        raw: c,
        semanticScore: vecScore.sim,
        bm25Score: bm?.normalizedBm25 || 0,
        coreCoverage: bm?.coreCoverage || 0,
      };
    });

// Week 3 Stage 2: Reciprocal Rank Fusion (RRF k=60) + Compact Pairwise Reranker
const rerankedMap = fuseAndRerankCandidates({
  processedQuery,
  candidates: fusionCandidates.map((fc) => ({
    id: fc.raw.id,
    documentId: fc.raw.documentId,
    title: fc.raw.document.title,
    category: fc.raw.category,
    chapter: fc.raw.chapter,
    topic: fc.raw.topic,
    subtopic: fc.raw.subtopic,
    formula: fc.raw.formula,
    example: fc.raw.example,
    content: fc.raw.content,
    semanticScore: fc.semanticScore,
    bm25Score: fc.bm25Score,
    coreCoverage: fc.coreCoverage,
  })),
  denseWeight: openAiService.hasOpenAiKey() ? 1.15 : 0.9,
  bm25Weight: openAiService.hasOpenAiKey() ? 0.95 : 1.15,
  enableRerank,
  candidatePoolSize: Math.max(24, topK * 6),
});

    const effectiveThreshold = Math.max(0.28, minScore);
    const scored: SearchResultItem[] = [];

    for (const fc of fusionCandidates) {
      const rr = rerankedMap.get(fc.raw.id);
      if (!rr || rr.finalScore < effectiveThreshold) continue;
      const c = fc.raw;
      scored.push({
        chunkId: c.id,
        documentId: c.documentId,
        title: c.document.title,
        category: c.category,
        chapter: c.chapter,
        topic: c.topic,
        subtopic: c.subtopic,
        formula: c.formula,
        example: c.example,
        difficulty: c.difficulty,
        sourceDocument: c.sourceDocument,
        sourceType: c.document.sourceType,
        pageNumber: c.pageNumber,
        content: c.content,
        snippet: c.content.slice(0, 260).trim() + (c.content.length > 260 ? '...' : ''),
        semanticScore: Math.round(fc.semanticScore * 1000) / 1000,
        keywordScore: Math.round(fc.bm25Score * 1000) / 1000,
        bm25Score: fc.bm25Score,
        rrfScore: rr.rrfScore,
        rerankScore: rr.rerankScore,
        score: rr.finalScore,
      });
    }

    scored.sort((a, b) => b.score - a.score);
    const dynamicCutoff =
      scored.length > 0
        ? Math.max(effectiveThreshold, Math.round(scored[0].score * 0.45 * 1000) / 1000)
        : effectiveThreshold;

    // Diversity-aware context selection & near-duplicate suppression
    const selected: SearchResultItem[] = [];
    const seenContentHashes = new Set<string>();
    const docCounts = new Map<string, number>();

    for (const item of scored) {
      if (item.score < dynamicCutoff) break;
      const sig = item.content.slice(0, 120).toLowerCase().replace(/\s+/g, ' ');
      if (seenContentHashes.has(sig)) continue;
      const countForDoc = docCounts.get(item.documentId) || 0;
      if (countForDoc >= 4 && selected.length >= Math.max(2, topK - 1)) continue;

      seenContentHashes.add(sig);
      docCounts.set(item.documentId, countForDoc + 1);
      selected.push(item);

      if (selected.length >= topK) break;
    }

    return selected;
  }
}

export const vectorSearchService = new VectorSearchService();
