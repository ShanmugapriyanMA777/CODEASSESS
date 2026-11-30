# CodeAssess — AI & Orchestrator API Reference

Base URL: `http://localhost:5000/api/ai` (mounted by `backend/src/routes/aiRoutes.ts`)  
All authenticated routes require `Authorization: Bearer <JWT>`.

---

## 1. Provider Status & Health

### `GET /api/ai/status`
- **Auth:** `requireAuth`
- **Response (`200`):** Provider configuration summary (whether OpenAI key is set, local Ollama detection status, zero-key fallback readiness).

### `GET /api/ai/health` & `GET /api/ai/model-info`
- **Auth:** `/health` is public; `/model-info` requires `requireAuth`.
- **Behavior:** Probes FastAPI SLM engine (`http://127.0.0.1:8000/api/ai/health` and `/model-info`) and returns degraded Node status if FastAPI is offline.

---

## 2. Universal AI Tutor & Centralized Orchestrator (Week 2)

### `POST /api/ai/chat`
- **Auth & Limits:** `requireAuth`, `aiChatRateLimiter` (`30 req/min`)
- **Request Body:**
  ```json
  {
    "conversationId": "optional-uuid",
    "message": "Explain binary search and give me five aptitude questions related to logarithms.",
    "mode": "EXPLAIN | STEP_BY_STEP | SHORTCUT | PRACTICE | HINT | TEST_ME | REVISION | INTERVIEW | DEBUG",
    "pageContext": {
      "category": "optional string",
      "chapter": "optional string",
      "topic": "optional string",
      "subtopic": "optional string",
      "lessonId": "optional string",
      "difficulty": "optional string"
    },
    "attachmentIds": ["optional-uuid"],
    "stream": true
  }
  ```
- **Behavior:** Routes through `aiTutorAgentService.runTutorTurn`, invoking the centralized Week 2 Multi-Agent Orchestrator (`agentCoordinator` + `validateOrchestratorResponse`) while preserving SSE streaming (`meta`, `tool_start`, `tool_done`, `token`, `done`) and JSON (`stream: false`) response contracts.

### `POST /api/ai/orchestrate` *(New in Week 2)*
- **Auth & Limits:** `requireAuth`, `aiChatRateLimiter`
- **Request Body:**
  ```json
  {
    "message": "string (1-8000 chars)",
    "mode": "EXPLAIN (default) | STEP_BY_STEP | ...",
    "conversationId": "optional-uuid",
    "pageContext": { "category": "...", "topic": "..." }
  }
  ```
- **Response (`200`):**
  ```json
  {
    "success": true,
    "data": {
      "classification": {
        "primaryIntent": "data_structures_algorithms",
        "primaryLabel": "Data structures and algorithms",
        "detectedIntents": ["data_structures_algorithms", "concept_explanation", "quantitative_aptitude"],
        "isMultiIntent": true,
        "subTasks": [ ... ]
      },
      "agentsExecuted": ["RouterAgent", "PersonalizationAgent", "CodingAgent", "AptitudeAgent", "RagAgent"],
      "prioritizedContextTiers": [
        { "tier": 1, "label": "Current question & active lesson", "charLength": 140, "truncated": false }
      ],
      "content": "Validated Markdown response...",
      "citations": [],
      "practiceBlocks": [],
      "videoJobs": [],
      "toolExecutions": [],
      "validation": {
        "passed": true,
        "checks": [ ... ],
        "warnings": []
      },
      "usage": {
        "model": "codeassess-orchestrator-local-v1",
        "promptTokens": 0,
        "completionTokens": 0,
        "latencyMs": 120
      }
    }
  }
  ```

### `GET /api/ai/tools` *(New in Week 2)*
- **Auth:** `requireAuth`
- **Response (`200`):** Lists registered tools accessible to the caller's role (`total`, `role`, `tools[]` with `id`, `name`, `description`, `category`, `allowedRoles`, `studentScoped`, `timeoutMs`).

---

## 3. Whiteboard Video Explanation

### `POST /api/ai/video-explain`
- **Auth & Limits:** `requireAuth`, `aiChatRateLimiter`
- **Request Body:** `{ "question": "string", "answerMarkdown": "optional", "category": "optional", "level": "beginner | intermediate | advanced" }`
- **Response (`201`):** Queues an asynchronous whiteboard job on FastAPI `:8000/api/v1/video-jobs` and returns `{ job, category }`.

---

## 4. Conversations, Attachments, Adaptive Context & Practice

| Method & Path | Auth | Purpose |
|---|---|---|
| `GET /api/ai/conversations` | `requireAuth` | List student's non-archived conversations |
| `GET /api/ai/conversations/:id` | `requireAuth` | Get conversation + messages (`studentId` verified) |
| `PUT/PATCH /api/ai/conversations/:id` | `requireAuth` | Rename, pin, archive, or update mode |
| `DELETE /api/ai/conversations/:id` | `requireAuth` | Delete student-owned conversation |
| `POST /api/ai/upload` | `requireAuth`, `aiUploadRateLimiter` (`20/5m`) | Multipart PDF/DOCX/TXT/MD/Image upload & private RAG indexing |
| `POST /api/ai/feedback` | `requireAuth` | Rate assistant reply (`UP` / `DOWN`) |
| `GET /api/ai/student-context` | `requireAuth` | Retrieve adaptive student snapshot & metrics |
| `PUT /api/ai/memory` | `requireAuth` | Update `preferredDifficulty`, `preferredStyle`, targets |
| `GET /api/ai/recommendations` / `PUT /api/ai/recommendations/:id` | `requireAuth` | Fetch or update recommendation completion/dismissal |
| `POST /api/ai/practice` / `POST /api/ai/practice/evaluate` | `requireAuth` | Load DB practice MCQs & grade answers |
| `GET/POST/DELETE /api/ai/notes*` | `requireAuth` | Manage student learning notes |
| `GET/POST /api/ai/bookmarks` | `requireAuth` | List or toggle bookmarks |

---

## 5. SLM Bridge & Admin Knowledge Endpoints

- **SLM Specialized Proxies (`requireAuth`):** `POST /explain-code`, `POST /debug-code`, `POST /generate-code`, `POST /solve-aptitude`, `POST /generate-practice`, `POST /evaluate-answer`, `POST /evaluate-code`, `GET /analytics/progress`, `GET/POST /saved-explanations`.
- **Admin RAG & Logs (`requireAuth`, `requireAdmin`):** `GET /admin/documents`, `POST /admin/documents/upload`, `POST /admin/documents/sync-platform`, `POST /admin/documents/:id/reindex`, `DELETE /admin/documents/:id`, `POST /admin/search-inspect`, `GET /admin/usage`, `GET/POST/PUT/DELETE /admin/categories*`.

---

## 6. Personalized Intelligent Learning Endpoints *(New in Week 4)*

| Method & Path | Auth | Purpose & Contract |
|---|---|---|
| `GET /api/ai/learning/intelligence` | `requireAuth` | Computes multi-factor `overallMastery`, `readinessLevel`, `subjectPerformance`, `topicMastery`, `weakTopicDiagnostics` (with root-cause explanations), `accuracyTrends`, `timeManagementTrends`, `recommendedNextLesson`, and `studyPlan`. Cross-student `?studentId=...` queries return `403` for `STUDENT` role. |
| `POST /api/ai/learning/practice/session` | `requireAuth`, `aiChatRateLimiter` | Body `{ "count": 6, "focusTopicId": "optional" }`. Generates difficulty/speed/depth-adapted practice session prioritizing verified DB `AptitudeQuestion` items and `mathjs`-validated supplements (`answerValidated === true`). |
| `GET /api/ai/learning/study-plan` | `requireAuth` | Optional `?dailyMinutes=60`. Returns personalized `dailyPlan`, 7-day `weeklySchedule`, spaced `revisionSchedule`, `topicPriorities`, `mockTestRecommendations`, and `placementPreparationPlans`. |

---

## 7. CodeAssess-SLM Service Gateway Endpoints (`http://localhost:8000/api/ai`, Hardened in Week 5)

| Method & Path | Auth & Guardrails | Purpose & Contract |
|---|---|---|
| `POST /api/ai/generate` | JWT + rate limiter + `BoundedSemaphore(4)` + timeout (`30s`) | Validates `prompt` or `messages`, `temperature` `[0.0, 1.5]`, `max_tokens` `[16, 1500]`. Invokes active GPU/Ollama/PEFT SLM backend or falls back cleanly to `codeassess-slm-hybrid-v1` (SymPy + Sandbox + Dual RAG), logging telemetry to `ai_inference_logs`. |
| `POST /api/ai/chat` | JWT + rate limiter | Interactive tutor with optional SSE streaming, `model_version` tagging, and `ai_inference_logs` telemetry. |
| `GET /api/ai/health` | Public | Reports service status, `model_version`, `fallback_model`, `runtime` concurrency/active requests/timeout config, and aggregate `inference_metrics`. |
| `GET /api/ai/model-info` | Public | Exposes active inference backend, `model_version`, `fallback_model`, `runtime` status, embedding model, and RAG pipeline metadata. |

---

## 8. AI Whiteboard Teacher Endpoints (`/api/v1/*` via Express `:5000` -> FastAPI `:8000`, Week 6)

| Method & Path | Auth | Purpose & Contract |
|---|---|---|
| `POST /api/v1/video-jobs` | `requireAuth` | Schedules async whiteboard lesson (`render_engine: "auto" \| "fast_hd" \| "manim"`), checking published standard cache, duplicate fingerprints, and per-user concurrency quota (`MAX_ACTIVE_VIDEO_JOBS_PER_USER=5`). |
| `GET /api/v1/video-jobs/:jobId` | `requireAuth` | Polls active job status, `progress`, and `estimated_remaining_sec` ETA. Enforces owner/admin access (`403`). |
| `POST /api/v1/video-jobs/:jobId/cancel` | `requireAuth` | Cooperatively cancels `queued`–`rendering` job and triggers temporary directory cleanup (`403` for non-owners). |
| `POST /api/v1/video-jobs/:jobId/retry` | `requireAuth` | Re-queues `failed`, `queued`, or `cancelled` whiteboard jobs. |
| `GET /api/v1/lessons/history` | `requireAuth` | Lists authenticated student's personalized generated lessons & watched standard lessons with `last_position_sec`, `completion_pct`, and signed playback URLs. |
| `GET /api/v1/lessons/:lessonId/chapters` | `requireAuth` | Returns lesson plan, synchronized chapter timestamps, WebVTT transcript, and student's `student_progress` resume checkpoint. |
| `POST /api/v1/lessons/:lessonId/progress` | `requireAuth` | Saves `last_position_sec`, `watched_seconds`, completed chapters, and computes conservative mastery score (video capped at 15% without verified practice/assessment). |
| `POST /api/v1/lessons/:lessonId/ask-ai` | `requireAuth` | Answers paused-timestamp student doubts grounded in active chapter transcript, board text, deterministic math solver, and RAG. |
| `POST /api/v1/video-feedback` | `requireAuth` | Records student rating (`1–5`), `clarity_ok`, and comments per lesson. |
