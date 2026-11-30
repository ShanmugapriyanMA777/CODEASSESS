# CodeAssess — Complete Technical Audit Report (Week 1)

**Audit Scope:** Read-only full-stack inspection covering `frontend/src`, `backend/src`, `backend/prisma`, `slm_engine`, and `slm_pipeline`. Zero source code or database rows modified during Week 1.

---

## 1. Executive Summary of Audit Findings

CodeAssess has strong core educational workflows (assessments, aptitude curriculum, AI Tutor streaming UI, RAG ingestion, and fast whiteboard rendering), **but currently suffers from architectural fragmentation across three disconnected AI/RAG islands, orphaned SLM endpoints/panels, an unhardened primary Node code runner, and unpopulated personalization tables in Prisma.**

---

## 2. Confirmed Technical Risks (Severity Ranked)

| Severity | Area | Exact Location | Evidence & Risk |
|---|---|---|---|
| **CRITICAL** | Untrusted Code Execution Sandbox | `backend/src/services/codeExecutionService.ts` (`spawnProcess`, line 259–263; `memoryUsed`, line 275; `executeRemote`, line 393) | Passes `{ ...process.env, PATH: process.env.PATH }` to student submission subprocesses—exposing host secrets (`JWT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, API keys) to user code (`os.environ`). No filesystem/network/CPU cgroup isolation; hardcoded `memoryUsed = 1024`; falls back silently to unauthenticated external `wandbox.org` API. |
| **HIGH** | Triple Disconnected RAG Stores & State Split | `backend/prisma/dev.db` (`214` chunks), `slm_engine/data/slm_rag_and_state.db` (`229` chunks), `slm_engine/data/whiteboard_video.db` (`30` chunks) | `73` overlapping chunks duplicated across Prisma and SLM Dual RAG; separate conversation tables (`TutorConversation: 7` vs `ai_conversations: 10`) and separate student progress stores (`StudentLearningProgress: 0` in Prisma vs `ai_learning_progress: 76` in SLM). |
| **HIGH** | Hardcoded Fallback Credentials / Tokens | `backend/src/config/supabase.ts` (lines 7–10), `frontend/src/services/supabase.ts` (lines 3–7), `backend/src/middleware/authMiddleware.ts` (lines 30–37) | Hardcoded Supabase URL and anon JWT fallback strings; Express `requireAuth` falls back to `'fallback-secret'` and blindly trusts `decoded.id.startsWith('u-std-')` without DB check. |
| **HIGH** | Intent Classifier Bypassing RAG on DSA Queries | `backend/src/services/ai/aiTutorAgentService.ts` (line 121) | `PROGRAMMING_HELP` only sets `needsRag = true` for `dbms\|sql\|os\|operating system\|network\|tcp\|udp\|oop\|solid\|codeassess`, skipping RAG citations for `"binary search"`, `"dp"`, `"array"`, `"tree"`, `"graph"`, `"sorting"` (`0` citations confirmed in Week 1 benchmark). |
| **HIGH** | PostgreSQL `pgvector` Dimension Mismatch | `backend/prisma/schema.prisma` (`Embedding.dimensions @default(1536)`), `backend/src/services/ai/vectorSearchService.ts` (line 104, 412), `localEmbeddingService.ts` (`384` dims) | Zero-key local embeddings produce `384`-d vectors (`local-semantic-384v1`), causing `upsertPostgresPgVector` and Postgres `$queryRawUnsafe` `vector(1536)` acceleration to skip (`length !== 1536`). Brute-force `findMany({ take: 500 })` + JSON parse in Node occurs on every query. |
| **MEDIUM** | Empty Prisma Personalization Tables | `backend/prisma/dev.db`: `StudentWeakTopic: 0`, `StudentLearningProgress: 0`, `LearningRecommendation: 0` | `50` `AssessmentResult` rows and `76` SLM `ai_learning_progress` rows exist, yet `AdaptiveLearningService` topic stats only read `AptitudePracticeAttempt` (`0` rows) and `Submission` (`0` rows), failing to derive weak topics from `AssessmentResult` / `sectionScoresJson` or tutor history. |
| **MEDIUM** | UI-Orphaned SLM Endpoints & Panels | `frontend/src/components/ai/{AptitudeTutorPanel,ProgrammingTutorPanel,LearningProgressPanel}.tsx`; `backend/src/routes/aiRoutes.ts` (`explain-code`, `debug-code`, etc.) | All 3 panel components have `0` external imports (`ref count = 1` self-only). Active `AiTutorPage` & `GlobalAiAssistant` route exclusively through `/api/ai/chat` (Node) and `/api/ai/video-explain`, never invoking Python `slm_engine` `/api/ai/*` capabilities. |
| **MEDIUM** | Stray SQLite Artifact & Dev Fallback DB Path | `backend/dev.db` (`0` bytes), `backend/src/index.ts` (line 5: `file:/tmp/dev.db`) | Stray `0`-byte `backend/dev.db` exists alongside `backend/prisma/dev.db`; missing `DATABASE_URL` falls back to `/tmp/dev.db` (non-Windows POSIX path). |
| **LOW** | Unused Dependencies & Missing Python Requirements | `backend/package.json`, `frontend/package.json`, `slm_engine/requirements.txt` | Unimported packages: `pg` (backend); `chart.js`, `react-chartjs-2`, `clsx`, `tailwind-merge` (frontend); `numpy`, `psycopg2`, `pgvector`, `langchain`, `llama-index`, `pypdf` (`slm_engine`). Conversely `Pillow` and `pyttsx3` are used in `slm_engine/whiteboard/` but omitted from `requirements.txt`. |
| **LOW** | Training Corpus Pending Review Flag | `slm_pipeline/reports/DATASET_QUALITY_REPORT.md` | In `curated_5k` (`5,000` rows, zero train/val/test leakage), `228` rows are flagged `generated_requires_review` (conceptual, verbal, and Java samples where `javac` is absent locally). |

---

## 3. Duplicate & Unused Services Inventory

1. **Duplicate Intent Routing:** `backend/src/services/ai/aiTutorAgentService.ts` (`classifyStudentIntent`, 10 intents) vs `slm_engine/router/intent_router.py` (`classify_intent`, 13 intents) vs `backend/src/controllers/aiController.ts` (`inferWhiteboardCategory`).
2. **Duplicate Hashing Embedders:** `backend/src/services/ai/localEmbeddingService.ts` (`local-semantic-384v1`) vs `slm_engine/rag/dual_rag.py` (`bge-compat-hash-384v1`) — incompatible vector spaces.
3. **Duplicate Code Execution Runners:** `backend/src/services/codeExecutionService.ts` (host spawn + remote Wandbox) vs `slm_engine/sandbox/code_runner.py` (Docker / env-stripped restricted subprocess).
4. **Duplicate Conversation & Analytics Stores:** Prisma (`TutorConversation` / `TutorMessage` / `StudentLearningProgress`) vs SQLite (`ai_conversations` / `ai_messages` / `ai_learning_progress` in `slm_rag_and_state.db`) vs SQLite (`student_video_progress` / `topic_mastery` in `whiteboard_video.db`).
5. **Unused Frontend AI Panels:** `AptitudeTutorPanel.tsx`, `ProgrammingTutorPanel.tsx`, `LearningProgressPanel.tsx` and the `10` `aiApi.ts` methods consumed exclusively by them.

---

## 4. Prioritized Week 2–8 Implementation Backlog

1. **Week 2 — Centralized AI Orchestrator:** Unify Node `aiTutorAgentService` + Python `slm_engine` routing into one multi-intent orchestrator with formal tool schemas, response/math verification hooks, student context prioritization, and clean fallback without duplicate intent implementations.
2. **Week 3 — Unified Hybrid RAG + Reranking:** Reconcile `214 + 30 + 229` chunks (`400` unique) into a clean unified retrieval contract (`pgvector`/dense + BM25 + RRF + cross-encoder/lexical reranking), fix DSA RAG bypass (`aiTutorAgentService`), and align embedding dimensions (`384`-d BGE/local vs `1536`-d OpenAI).
3. **Week 4 — Personalized Mastery & Adaptive Engine:** Bridge `AssessmentResult`, `AptitudePracticeAttempt`, `Submission`, and video progress into Prisma `StudentWeakTopic` / `StudentLearningProgress` / `LearningRecommendation` with multi-signal mastery scoring and adaptive practice sets.
4. **Week 5 — CodeAssess-SLM Fine-Tuning & Serving:** Review the `228` flagged rows in `slm_pipeline/processed/curated_5k/`, benchmark candidate compact base model (`Qwen2.5-3B-Instruct`), run QLoRA training/evaluation, and connect live inference cleanly.
5. **Week 6 — Whiteboard Scene Intelligence & Queue Resilience:** Extend template variety (comparison tables, algorithm/DS diagrams, flowcharts) while preserving fast Pillow+FFmpeg (~5–15s) and optional Manim hybrid selection.
6. **Week 7 — Sandbox Hardening, Caching & Security Cleanup:** Migrate Node `codeExecutionService` to isolated Docker/`SandboxCodeRunner` execution (stripping `process.env`, removing unauthenticated Wandbox fallback on local server), remove hardcoded Supabase/JWT fallbacks and unused dependencies (`pg`, `chart.js`, `langchain`, etc.), add RAG/embedding caching, and run adversarial security tests.
7. **Week 8 — End-to-End Integration, Benchmarks & Deployment:** Full before-vs-after benchmark verification across Journeys A–E, production env templates, DB migration/backup & rollback playbooks.
