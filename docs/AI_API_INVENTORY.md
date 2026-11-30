# CodeAssess — AI API & Tool Inventory (Week 1 Baseline)

---

## 1. Express Backend AI & Whiteboard Endpoints (`/api/ai/*` & `/api/v1/*`)

| Endpoint | Active UI Callers | Controller / Handler | Underlying Service / Provider | Timeout / Retry | Auth & Rate Limit | Logging |
|---|---|---|---|---|---|---|
| `GET /api/ai/status` | `AiTutorPage` | `aiController.getAiStatus` | `openAiService` (probes Ollama `500ms`) | `500ms` Ollama probe | `requireAuth` | Console |
| `POST /api/ai/chat` | `AiTutorPage`, `GlobalAiAssistant` | `aiController.chatWithTutor` | `aiTutorAgentService` -> Tier 1 OpenAI / Tier 2 Ollama / Tier 3 `localAiEngine` | AbortSignal (`OpenAI` 3 tool rounds max) | `requireAuth`, `aiChatRateLimiter` (`30/min`) | `TutorMessage`, `AgentExecutionLog` |
| `POST /api/ai/video-explain` | `AiVideoExplainModal`, `WhiteboardVideoPlayer` | `aiController.explainQuestionAsVideo` | Optional `localAiEngine.generateTurn` -> `POST :8000/api/v1/video-jobs` | Fetch default (`video-jobs` queues background worker) | `requireAuth`, `aiChatRateLimiter` | Console |
| `GET/PUT/PATCH/DELETE /api/ai/conversations*` | `AiTutorPage` | `aiController.*Conversation*` | Prisma `TutorConversation` / `TutorMessage` | Standard Prisma | `requireAuth` (scoped to `effectiveUserId`) | Standard |
| `POST /api/ai/upload` | `AiTutorPage`, `GlobalAiAssistant` | `aiController.uploadTutorFile` | Multer (`15 MB`) -> `documentParserService` (PyMuPDF `15s` / Win OCR) -> `vectorSearchService` + Supabase Storage | `15s` PyMuPDF | `requireAuth`, `aiUploadRateLimiter` (`20/5m`) | `TutorAttachment` |
| `POST /api/ai/feedback` | `AiMessageRenderer` | `aiController.submitTutorFeedback` | Prisma `TutorFeedback` | Standard | `requireAuth` (message ownership checked) | `TutorFeedback` |
| `GET /api/ai/student-context`, `PUT /api/ai/memory`, `GET/PUT /api/ai/recommendations*` | `AiTutorPage`, `PlacementPrep` | `aiController.*` | `adaptiveLearningService` + Prisma `StudentLearningProfile` | Standard | `requireAuth` | Standard |
| `POST /api/ai/practice`, `POST /api/ai/practice/evaluate` | `AiMessageRenderer` (`InteractivePracticeCard`) | `aiController.*` | `agentToolsService` (`generate_practice_questions`, `evaluate_student_answer`) | Standard | `requireAuth` | `AgentExecutionLog` |
| `GET/POST/DELETE /api/ai/notes*`, `GET/POST /api/ai/bookmarks` | `AiTutorPage`, `GlobalAiAssistant`, `LibraryPickerModal` | `aiController.*` | Prisma `StudentLearningNote`, `StudentBookmark` | Standard | `requireAuth` | Standard |
| `GET/POST/DELETE /api/ai/admin/*` | `AiKnowledgeAdmin` | `aiController.admin*` | `vectorSearchService`, `curriculumKnowledgeSeeder` | Standard | `requireAuth`, `requireAdmin` | `AuditLog` |
| `GET /api/ai/health`, `/model-info` | Direct / health probes | `aiController.slmHealth`, `slmModelInfo` | `slmBridgeService` (`4s` fetch `:8000`, Node fallback) | `4s` | `/health` unauth; `/model-info` `requireAuth` | None |
| `POST /api/ai/explain-code`, `/debug-code`, `/generate-code`, `/solve-aptitude`, `/generate-practice`, `/evaluate-answer`, `/evaluate-code`, `GET /analytics/progress`, `GET/POST /saved-explanations` | **Orphaned UI only** (`AptitudeTutorPanel`, `ProgrammingTutorPanel`, `LearningProgressPanel`) | `aiController.slm*` | `slmBridgeService` (`4s–25s` fetch `:8000`, fallback to `aiTutorAgentService` / `codeExecutionService` / `adaptiveLearningService`) | `4s–25s` (`15s` default) | `requireAuth`, `aiChatRateLimiter` on POSTs | Delegated to SLM SQLite or fallback |
| `/api/v1/topics`, `/video-jobs*`, `/lessons/*`, `/admin/whiteboard/*` | `VideoLessonPage`, `AiVideoExplainModal`, `WhiteboardVideoPlayer`, `WhiteboardAdminPanel` | `whiteboardRoutes` proxy | Forwards JSON (`30s` AbortController) + `/media/signed` Byte-Range stream to `:8000` | `30s` proxy timeout | `requireAuth` (`requireAdmin` on admin routes; `/media/signed` HMAC token) | SLM `video_jobs` |

---

## 2. Python FastAPI SLM Engine (`:8000`) Prompts, Solvers & Tooling

- **SLM Inference Gateway (`slm_engine/inference/slm_client.py`):** Priority order: (1) `SLM_INFERENCE_URL` (`45s` timeout), (2) Ollama (`0.35s` probe / `60s` inference), (3) CUDA PEFT LoRA adapter (`SLM_ADAPTER_PATH`), (4) `deterministic_rag_hybrid` fallback. Note: `tenacity` `@retry(stop=3, wait=exponential(1..6s))` wraps `lesson_generator._call_slm_json`.
- **Node Agent Tools (`backend/src/services/ai/agentToolsService.ts` — `15` Registered Tools):**
  1. `search_knowledge_base`, `retrieve_uploaded_document`, `search_company_preparation`, `create_revision_summary` (Hybrid search via `vectorSearchService`)
  2. `get_current_lesson`, `get_student_progress`, `get_weak_topics`, `recommend_next_topic`, `create_study_plan` (`adaptiveLearningService`)
  3. `generate_practice_questions`, `evaluate_student_answer`, `save_learning_note`, `bookmark_question` (Prisma CRUD)
  4. `calculate_expression` (restricted `mathjs` + `SymPy` subprocess `5s` timeout)
  5. `analyze_code` (static regex AST complexity + Python AST syntax check `3s` + `evaluationService.runSampleTestCases`)

---

## 3. Optimization Classification (Target Compute Routing for Week 2+)

- **Always Deterministic / Sandboxed:** Math verification (`SymPy`/`mathjs`/word-problem solver), practice grading, code compilation & test evaluation (`SandboxCodeRunner` / hardened container).
- **Local SLM / Zero-Key Hybrid / External LLM:** Concept analogy synthesis, debugging explanation prose, interview coaching, study narrative, structured lesson script generation.
- **Background Worker Required:** Video rendering (`fast_renderer` / Manim), bulk corpus embedding/re-indexing, LoRA dataset verification & training.
