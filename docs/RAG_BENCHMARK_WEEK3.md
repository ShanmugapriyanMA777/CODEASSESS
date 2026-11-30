# CodeAssess — Week 3 Hybrid RAG Evaluation & Benchmark Report

**Evaluation Script:** `backend/src/scripts/testWeek3Rag.ts`  
**Live Corpus Evaluated:** `backend/prisma/dev.db` (`214` indexed `GLOBAL` chunks across `36` knowledge documents in `10` categories + `STUDENT_PRIVATE` upload isolation verification)  
**Test Hardware / Runtime:** Windows local workstation, Node.js `v20.20.2`, SQLite via Prisma, Zero-API-Key local embedding engine (`local-semantic-384v1`).

---

## 1. End-to-End Week 3 RAG Pipeline Architecture

1. **Document Processing Pipeline (`documentParserService.ts` + `vectorSearchService.ts`):**
   - Validates extensions (`.pdf`, `.docx`, `.txt`, `.md`, `.markdown`, `.png`, `.jpg`, `.jpeg`, `.webp`), size (`15 MB` cap), and prompt-injection patterns.
   - Extracts per-page text (`pdf-parse` + `PyMuPDF` fallback + Vision/Windows OCR), cleans zero-width/BOM/smart-quote characters, rejoins hyphenated PDF line wraps, and extracts hierarchy (`documentTitle`, `chapters`, `units`, `sections`, `topics`, `subtopics`, `sourceIdentifier`, `documentKind`).
   - Executes 9 traced stages (`validation -> extraction -> cleaning -> structureDetection -> chunking -> metadataAssignment -> embedding -> indexing -> verification`), confirming `chunkCount === embeddedCount` post-ingest.

2. **Structure-Aware Chunking (`chunkingService.ts`):**
   - Evaluates and supports `auto`, `heading`, `recursive`, `semantic`, `qa`, `code`, and `math` chunking strategies with configurable `maxChunkChars` and `chunkOverlapChars`.
   - Protects fenced code blocks (ignores `#` Python/Bash comments inside fences), display math (`$$...$$` / `\[...\]`), tables, and complete Question-and-Answer items from mid-block splits.

   **Chunking Strategy Comparison (Mixed Code + Math + Q&A Test Fixture):**

   | Strategy | `maxChunkChars` | Overlap | Chunks | Avg Tokens | Broken Code Fences | Broken Math Blocks | Split Q&A Blocks |
   |---|---:|---:|---:|---:|---:|---:|---:|
   | `recursive` | 420 | 60 | 3 | 71 | 1 | 0 | 0 |
   | `heading` | 1400 | 120 | 2 | 88 | 0 | 0 | 0 |
| `semantic` | 1400 | 120 | 2 | 88 | 0 | 0 | 0 |
| `qa` | 1200 | 100 | 2 | 88 | 0 | 0 | 0 |
| `code` | 1200 | 100 | 2 | 88 | 0 | 0 | 0 |
| **`auto`** | **1650** | **180** | **2** | **88** | **0** | **0** | **0** |

3. **Hybrid Retrieval (`bm25Scorer.ts` + `vectorSearchService.ts`):**
   - Combines dense vector similarity (`384`-d `local-semantic-384v1` / OpenAI embeddings / `pgvector` when on PostgreSQL), field-weighted Okapi **BM25** (`k1=1.5`, `b=0.75`), academic query expansion, and metadata filtering (`scope`, `category`, `difficulty`, `topic`).
   - Uses in-memory decoded vector caching (`parsedVectorCache`) cleared cleanly on document re-index/update to eliminate repetitive `JSON.parse` overhead across candidate scans.

4. **Reciprocal Rank Fusion & Pairwise Reranking (`rerankerService.ts`):**
   - Merges noise-gated dense and BM25 rankings using **Reciprocal Rank Fusion ($k=60$)** (`fuseAndRerankCandidates`).
   - Applies compact pairwise cross-attention interaction scoring: contiguous bigram/phrase alignment, minimum token proximity span window, chapter/topic header alignment, and formula/code intent signals, followed by an adaptive peak-score cutoff (`max(effectiveThreshold, topScore * 0.45)`) and document diversity selection.

5. **Verifiable Citations (`citationFormatter.ts`):**
   - Outputs structured source citations containing document `title`, `chapter`, `section`, `pageNumber`, `sourceIdentifier`, `relevantPassage`, and formatted `citationLabel`.
   - Returns explicit limitation notices when zero retrieved sources clear relevance gates.

---

## 2. Quantitative A/B Benchmark Results (Week 1 Baseline vs Week 3 Hybrid RRF + Rerank)

**Evaluation Dataset:** `31` benchmark queries (`28` positive queries spanning all `10` knowledge categories + `3` conversational paraphrases + `3` out-of-domain negative controls) executed against the same live `214`-chunk corpus (`topK = 5`, `minScore = 0.24`).

| Metric | Week 1 Baseline (`week1_baseline`) | Week 3 Hybrid + RRF + Reranker (`week3_hybrid_rerank`) | Delta |
|---|---:|---:|---:|
| **Recall@3** | `1.0000` | `1.0000` | `0.0000` |
| **Recall@5** | `1.0000` | `1.0000` | `0.0000` |
| **Precision@3** | `0.9286` | **`0.9821`** | **`+0.0535` (+5.35%)** |
| **Precision@5** | `0.8536` | **`0.8964`** | **`+0.0428` (+4.28%)** |
| **MRR** | `1.0000` | `1.0000` | `0.0000` |
| **NDCG@5** | `0.9982` | **`0.9988`** | **`+0.0006`** |
| **Context Relevance (Mean Top Score)** | `0.6674` | **`0.7494`** | **`+0.0820` (+8.20%)** |
| **Answer Faithfulness (Concept Coverage)** | `0.9821` | `0.9821` | `0.0000` |
| **Citation Accuracy** | `1.0000` | `1.0000` | `0.0000` |
| **Out-of-Domain Refusal Rate (3 Negative Controls)** | `1.0000` | `1.0000` | `0.0000` |
| **Mean Retrieval Latency** | `22.52 ms` | `37.32 ms` | `+14.80 ms` (extra BM25 + RRF + rerank stage) |
| **p95 Retrieval Latency** | `31.60 ms` | `50.05 ms` | `+18.45 ms` |

---

## 3. Known Limitations & Next Week Notes
- In offline zero-GPU dev environments (`sentence_transformers` / `rank_bm25` not installed in Python), TypeScript executes the compact pairwise cross-encoder approximation locally in `< 50 ms`; if external GPU inference or `OPENAI_API_KEY` is supplied, dense `1536`-d embeddings automatically take priority.
- The historical Python SLM dual SQLite indexes (`slm_rag_and_state.db`, `whiteboard_video.db`) remain intact for SLM proxy endpoints; Prisma `KnowledgeChunk` serves the unified Express orchestrator and tutor routes cleanly.
