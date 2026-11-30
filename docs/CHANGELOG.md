# CodeAssess Engineering Changelog

## Week 6 — AI Whiteboard Teacher (2026-11-30)
- **Structured 14-Field Script Schema & Content-Driven Scenes (`slm_engine/whiteboard/schemas.py`, `lesson_generator.py`):**
  - Added `VisualInstruction`, `LessonExampleItem`, `CodeExampleItem`, `render_engine` (`auto | fast_hd | manim`), `introduction`, `examples`, `mathematical_formulas`, `code_examples`, `summary`, and Pydantic model validators across all steps.
  - Upgraded `lesson_generator.py` to select visual templates dynamically (`comparison_table`, `sorting_searching`, `data_structure_viz`, `flowchart`, `venn_diagram`, `direction_map`, `fraction_ratio`, `code_execution`, `math_calculation`, `recap_summary`).
- **Multi-Template Canvas & Hybrid Renderer (`slm_engine/whiteboard/fast_renderer.py`, `renderer.py`, `tts_engine.py`):**
  - Implemented bespoke Pillow visual renderers for comparison tables, array/stack pointer diagrams, multi-stage flowcharts, Venn diagrams, fraction bars, and compass maps (`1280x720` H.264/AAC Fast HD), plus `select_render_engine` hybrid Manim (`1920x1080`) switching with resilient Fast HD fallback and 180s Edge-TTS offline probe caching.
- **Worker Cancellation, ETA, Lesson History & Frontend Player (`storage.py`, `worker.py`, `router.py`, `whiteboardRoutes.ts`, `WhiteboardVideoPlayer.tsx`, `AiVideoExplainModal.tsx`):**
  - Added `POST /api/v1/video-jobs/:jobId/cancel` with cooperative worker cancellation, `GET /api/v1/lessons/history`, `estimated_remaining_sec`, `student_progress` enrichment, **Resume watching**, throttled checkpoint auto-save, and interactive **History**, speed, CC, and Cancel UI controls.
- **Verified All Checks (`exit 0`):** `pytest slm_engine/tests/ -v` (**14 passed in 10.41s**), `backend` `tsc --noEmit`, `frontend` `tsc --noEmit`, live HTTP checks, and `testWeek2Orchestrator` / `testWeek3Rag` / `testWeek4Learning` / `testAiHttp`.
- **Added Documentation:** `docs/WHITEBOARD_TEACHER_WEEK6.md`.

## Week 5 — CodeAssess-SLM Domain-Specialized Language Model (2026-11-30)
- **Model Selection & Strategy Comparison (`slm_training/benchmark_models.py`):**
  - Expanded candidate evaluation matrix across **Qwen** (`Qwen/Qwen2.5-3B-Instruct`, `Qwen/Qwen2.5-Coder-1.5B-Instruct`, `Qwen/Qwen2.5-1.5B-Instruct`), **Llama** (`meta-llama/Llama-3.2-3B-Instruct`), **Gemma** (`google/gemma-2-2b-it`), and **Phi** (`microsoft/Phi-3.5-mini-instruct`) with hardware profiling (`7.65 GB` RAM, `cuda_available: false`) and Full FT vs. FP16 LoRA vs. 4-bit NF4 QLoRA feasibility analysis (`candidate_benchmark.json`).
- **5,000-Example Verified Dataset & Zero-Leakage Pipeline (`slm_pipeline/`):**
  - Expanded `curated_generators.py`, `verifier.py` (added Node.js JS verification branch), and `dataset_pipeline.py` to emit all `12` required Week 5 schema fields (`id`, `subject`, `topic`, `subtopic`, `difficulty`, `question`, `correct_answer`, `step_by_step_explanation`, `conceptual_explanation`, `common_mistakes`, `verification_status`, `source`) across all `20` CS & Aptitude domains (`curated_5k`: `4,002` train / `499` val / `499` test; `0` prompt/ID overlap, `0` difficulty/subject errors).
- **Reproducible QLoRA Training & Dry-Run Pipeline (`slm_training/train_qlora.py`, `CodeAssess_SLM_Training.ipynb`):**
  - Added pure `transformers.Trainer` + `peft.get_peft_model` fallback alongside `trl.SFTTrainer`, replaced deprecated `warmup_ratio` with explicit `warmup_steps`, added semantic versioning (`codeassess-slm-v1.0.0-week5`), `--merge-and-export`, Ollama `Modelfile` export, and `--dry-run-cpu` validation.
- **9-Metric Evaluation & Hardened SLM Deployment (`slm_training/evaluate_slm.py`, `slm_engine/`):**
  - Implemented all 9 Week 5 metrics (`aptitude_correctness: 100.0%`, `mathematical_reasoning: 50.0%`, `programming_explanations: 100.0%`, `code_generation: 100.0%`, `conceptual_clarity: 75.0%`, `hallucination_rate: 0.0%`, `instruction_following: 75.0%`, latency, and `115.19 MB` Process RSS).
  - Hardened `slm_engine` (`config.py`, `slm_client.py`, `analytics_store.py`, `main.py`) with `POST /api/ai/generate`, Pydantic bounds validation, `BoundedSemaphore` concurrency limits (`4`), request timeouts (`30.0s`), thread-safe lazy PEFT loading, `ai_inference_logs` SQLite telemetry, and fallback reporting.
- **Added Documentation:** `docs/SLM_MODEL_SELECTION_REPORT.md` and `docs/SLM_EVALUATION_WEEK5.md`.

## Week 4 — Personalized Intelligent Learning Ecosystem (2026-11-30)
- **Implemented Adaptive Learning Intelligence Package (`backend/src/services/ai/adaptive/`):**
  - `conceptMasteryEngine.ts`: Built 16-node `CONCEPT_TAXONOMY` with parent topics, subtopics, prerequisites, target solving speeds, and transparent mastery scoring across `AptitudePracticeAttempt`, `Submission`, `AssessmentResult`, and `StudentLearningProgress` with single-attempt confidence guard and 21-day recency half-life decay.
  - `weakTopicDetector.ts`: Added 6-rule automated weak diagnosis (`FREQUENTLY_INCORRECT`, `REPEATED_MISTAKES`, `SLOW_SOLVING`, `FORGOTTEN_CONCEPT`, `UNATTEMPTED_PREREQUISITE`, `NEEDS_REVISION`) with explicit human-readable explanations.
  - `adaptivePracticeEngine.ts`: Implemented dynamic topic distribution (`WEAK_PRIORITY` / `MODERATE_REINFORCE` / `STRONG_REVISION`), adaptive difficulty/timing/explanation-depth/revision-intervals, verified DB bank priority, and strict `validatePracticeQuestion` math & option gate.
  - `studyPlannerEngine.ts` & `learningIntelligenceService.ts`: Built daily/weekly/spaced-revision/mock/placement planning and full student intelligence analytics (`accuracyTrends`, `timeManagementTrends`, `subjectPerformance`, `recommendedNextLesson`).
- **Backend & Frontend Integration:**
  - Upgraded `adaptiveLearningService.ts`, `agentCoordinator.ts` (`PersonalizationAgent`), `aiController.ts`, and `aiRoutes.ts` with `GET /api/ai/learning/intelligence`, `POST /api/ai/learning/practice/session`, and `GET /api/ai/learning/study-plan` (including cross-student `403` guard).
  - Upgraded `frontend/src/pages/student/StudentPerformance.tsx` (replaced static dummy arrays with live analytics, mastery bars, time-management comparison charts, and interactive adaptive practice), `StudentDashboard.tsx`, `AiTutorPage.tsx`, and `aiApi.ts`.
- **Verified All Checks (`exit 0`):** `backend` `tsc --noEmit`, `frontend` `tsc --noEmit`, `testWeek4Learning.ts`, `testWeek2Orchestrator.ts`, `testWeek3Rag.ts`, `testAiHttp.ts`, and `pytest slm_engine/tests/ -v` (`10 passed in 12.03s`).
- **Added Documentation:** `docs/ADAPTIVE_LEARNING_ARCHITECTURE.md`.

## Week 3 — Advanced Hybrid RAG System (2026-11-30)
- **Upgraded Document Processing & Hierarchy Extraction (`documentParserService.ts`, `vectorSearchService.ts`):**
  - Added PDF line-wrap de-hyphenation, BOM/zero-width/smart-quote normalization, and structural extraction (`extractDocumentHierarchy`) capturing `documentTitle`, `chapters`, `units`, `sections`, `topics`, `subtopics`, `sourceIdentifier`, and `documentKind`.
  - Instrumented 9-stage traced ingestion pipeline (`validation` through post-index `verification`) with `pipelineReport` parity verification (`verifiedChunks`, `verifiedEmbeddings`, `integrityPassed`).
- **Structure-Aware Multi-Strategy Chunking (`chunkingService.ts`):**
  - Implemented configurable `auto`, `heading`, `recursive`, `semantic`, `qa`, `code`, and `math` chunking with atomic shielding for fenced code blocks (including `# comment` guard inside code), `$$...$$` display math, tables, and Q&A pairs, plus `evaluateChunkingConfigurations`.
- **Hybrid BM25 + RRF Retrieval & Pairwise Reranking (`backend/src/services/ai/rag/`):**
  - `bm25Scorer.ts`: Added query preprocessing/academic expansion (`preprocessAndExpandQuery`) and field-weighted Okapi BM25 (`k1=1.5, b=0.75`).
  - `rerankerService.ts`: Implemented noise-gated Reciprocal Rank Fusion (`RRF k=60`) and pairwise interaction reranking (bigram overlap, token proximity window, header alignment, formula/code signals) with adaptive peak-score cutoff.
  - `citationFormatter.ts` + `vectorSearchService.ts`: Added rich verifiable citations (`buildVerifiableCitations`) and in-memory vector decode caching (`parsedVectorCache`); upgraded `agentCoordinator.ts`, `aiTutorAgentService.ts`, and `aiController.adminInspectRetrieval`.
- **Verified All Checks (`exit 0`):** `backend` `tsc --noEmit`, `frontend` `tsc --noEmit`, `testWeek2Orchestrator.ts`, `testWeek3Rag.ts` (31-query benchmark: Precision@3 `0.9286 -> 0.9821`, Precision@5 `0.8536 -> 0.8964`, NDCG@5 `0.9982 -> 0.9988`, Context Relevance `0.6674 -> 0.7494`, Negative Refusal `1.000`, mean latency `37.32ms`), `testAiHttp.ts`, and `pytest slm_engine/tests/ -v` (`10 passed in 7.31s`).
- **Added Documentation:** `docs/RAG_BENCHMARK_WEEK3.md`.

## Week 2 — Centralized Multi-Agent AI Orchestrator (2026-11-30)
- **Built Centralized Orchestrator Layer inside Express Backend (`backend/src/services/ai/orchestrator/`):**
  - `intentClassifier.ts`: Added 21-intent taxonomy, multi-intent clause decomposition (`splitMultiIntentClauses`) with idiomatic phrase protection, and resolved Week 1 DSA `needsRag` omission inside `classifyStudentIntent`.
  - `studentContextManager.ts`: Implemented student-isolated context aggregation across profiles, conversations, completed lessons, assessments, attempts, submissions, and weak/strong topics with explicit 5-tier context budget allocation.
  - `toolRegistry.ts`: Built `CentralizedToolRegistry` wrapping all `15` existing `AgentToolsService` tools plus `4` Week 2 tools (`solve_aptitude_problem`, `explain_programming_concept`, `analyze_assessment_performance`, `generate_whiteboard_video`) — `19` total tools with Zod input/output validation, RBAC role guards, timeouts, and `AgentExecutionLog` telemetry.
  - `agentCoordinator.ts`: Coordinated `RouterAgent`, `RagAgent`, `AptitudeAgent`, `CodingAgent`, `TutorAgent`, `AssessmentAgent`, `PersonalizationAgent`, and `WhiteboardAgent` with concurrent multi-task execution and deterministic `mathjs`/`SymPy` problem solving & topic MCQ generation.
  - `responseValidator.ts`: Implemented 8-check validation pipeline (`INTENT_COVERAGE`, `RETRIEVAL_RELEVANCE`, `CITATION_INTEGRITY`, `MATH_VERIFICATION`, `CODE_VERIFICATION`, `SCHEMA_COMPLETENESS`, `MISSING_INFO_TRANSPARENCY`, `STUDENT_ISOLATION`).
- **Integrated Routes & Tutor Pipeline:**
  - Updated `backend/src/services/ai/aiTutorAgentService.ts`, `backend/src/services/ai/localAiEngine.ts`, `backend/src/controllers/aiController.ts`, and `backend/src/routes/aiRoutes.ts`.
  - Added authenticated endpoints `POST /api/ai/orchestrate` and `GET /api/ai/tools` while keeping `POST /api/ai/chat` backward compatible.
- **Verified All Checks (`exit 0`):** `backend` `tsc --noEmit`, `frontend` `tsc --noEmit`, `testWeek2Orchestrator.ts`, `testAiHttp.ts`, and `pytest slm_engine/tests/ -v` (`10 passed in 9.02s`).
- **Added Documentation:** `docs/AI_ORCHESTRATOR_DESIGN.md` and `docs/API_DOCUMENTATION.md`.

## Week 1 — Complete Technical Audit Baseline (2026-11-30)
- **Read-Only Audit Completed:** Inspected `frontend/src`, `backend/src`, `backend/prisma`, `slm_engine`, and `slm_pipeline`.
- **Reconciled Historical Inventory:** Confirmed exact root cause of `214` vs `244` chunk discrepancy (`214` Prisma `KnowledgeChunk` + `30` Whiteboard `learning_chunks`), identified a third uncounted `229`-chunk SLM store (`slm_rag_and_state.db`), `73` overlapping chunks, and `0`-byte stray `backend/dev.db`.
- **Identified Critical Issues for Week 2–8 Roadmap:**
  - Unstripped `process.env` and missing container isolation in `backend/src/services/codeExecutionService.ts`.
  - DSA keyword omission (`binary search`, `dp`, `tree`, etc.) bypassing RAG in `aiTutorAgentService.ts`.
  - Hardcoded fallback credentials in `supabase.ts` (`backend` + `frontend`) and `authMiddleware.ts`.
  - Disconnected student intelligence metrics (`0` rows in `StudentWeakTopic`/`StudentLearningProgress` despite `50` `AssessmentResult` and `76` SLM progress rows).
  - Three UI-orphaned panel components (`AptitudeTutorPanel`, `ProgrammingTutorPanel`, `LearningProgressPanel`) and unused NPM/PyPI dependencies.
- **Generated Baseline Documentation:** `docs/CODEASSESS_ARCHITECTURE.md`, `docs/TECHNICAL_AUDIT.md`, `docs/DATABASE_RECONCILIATION.md`, `docs/AI_API_INVENTORY.md`, `docs/PERFORMANCE_BENCHMARK.md`.
