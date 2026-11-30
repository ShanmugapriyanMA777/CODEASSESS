# CodeAssess — Centralized Intelligent AI Orchestrator Design (Week 2)

> **Service Location:** Embedded directly inside the Express TypeScript backend (`backend/src/services/ai/orchestrator/`). Preserves the 3-service topology (`Frontend :5173`, `Express :5000`, `FastAPI SLM :8000`) with no unnecessary fourth server.

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    U[Student / Admin Request] --> R["POST /api/ai/chat or POST /api/ai/orchestrate"]
    R --> T["AiTutorAgentService & RouterAgent (intentClassifier.ts)"]
    T -->|Multi-Intent Split + 21-Intent Map| C["StudentContextManager (studentContextManager.ts)"]
    C -->|5-Tier Prioritized Context + Isolation Guard| D{"Agent Coordinator (agentCoordinator.ts)"}

    D --> A1["RagAgent (KB & Uploaded Docs)"]
    D --> A2["AptitudeAgent (Math / SymPy / Practice MCQs)"]
    D --> A3["CodingAgent (DSA / Code Diagnostics)"]
    D --> A4["AssessmentAgent (Scores & Weak Topics)"]
    D --> A5["PersonalizationAgent (Study Plans & Style)"]
    D --> A6["TutorAgent (Grammar, Interview, Synthesis)"]
    D --> A7["WhiteboardAgent (Async Manim Video Jobs)"]

    A1 & A2 & A3 & A4 & A5 & A6 & A7 --> REG["CentralizedToolRegistry (19 Validated Tools)"]
    REG --> LEG["AgentToolsService (15 Legacy Tools)"]
    REG --> NEW["Week 2 Native Tools (4 Tools)"]
    REG --> SLM["FastAPI SLM :8000 (Optional / Fallback)"]

    D --> V["ResponseValidator (responseValidator.ts — 8 Verification Checks)"]
    V --> RESP["Persisted TutorMessage + Citations + Validation Report"]
```

---

## 2. Intent Classification & Multi-Intent Decomposition (`intentClassifier.ts`)

### Supported 21 Domain & Task Intents

| # | Canonical ID | Display Label | Primary Agent | Default RAG Category |
|---|---|---|---|---|
| 1 | `quantitative_aptitude` | Quantitative aptitude | `AptitudeAgent` | Quantitative Aptitude |
| 2 | `logical_reasoning` | Logical reasoning | `AptitudeAgent` | Logical Reasoning |
| 3 | `verbal_ability` | Verbal ability | `TutorAgent` | Verbal Ability |
| 4 | `data_interpretation` | Data interpretation | `AptitudeAgent` | Data Interpretation |
| 5 | `puzzles` | Puzzles | `AptitudeAgent` | Puzzles |
| 6 | `mathematics` | Mathematics | `AptitudeAgent` | Mathematics |
| 7 | `programming` | Programming | `CodingAgent` | Programming & DSA |
| 8 | `data_structures_algorithms` | Data structures and algorithms | `CodingAgent` | Programming & DSA |
| 9 | `dbms` | DBMS | `RagAgent` | Core Computer Science |
| 10 | `operating_systems` | Operating systems | `RagAgent` | Core Computer Science |
| 11 | `computer_networks` | Computer networks | `RagAgent` | Core Computer Science |
| 12 | `object_oriented_programming` | Object-oriented programming | `CodingAgent` | Core Computer Science |
| 13 | `software_engineering` | Software engineering | `CodingAgent` | Core Computer Science |
| 14 | `artificial_intelligence` | Artificial intelligence | `RagAgent` | AI & Machine Learning |
| 15 | `machine_learning` | Machine learning | `RagAgent` | AI & Machine Learning |
| 16 | `interview_preparation` | Interview preparation | `TutorAgent` | Company Preparation |
| 17 | `assessment_assistance` | Assessment assistance | `AssessmentAgent` | — |
| 18 | `study_planning` | Study planning | `PersonalizationAgent` | — |
| 19 | `concept_explanation` | Concept explanation | `TutorAgent` | — |
| 20 | `document_based_questions` | Document-based questions | `RagAgent` | — |
| 21 | `video_explanation` | Video explanation | `WhiteboardAgent` | — |

### Multi-Intent Decomposition & Bugfix
- **Clause Partitioning (`splitMultiIntentClauses`):** Masks idiomatic compound phrases containing `"and"`/`"nor"` (such as `"Time and Work"`, `"Speed and Distance"`, `"Profit and Loss"`, `"Data Structures and Algorithms"`, `"Neither A nor B"`) before splitting composite queries on sentence delimiters or action conjunctions.
- **Example Flow:** `"Explain binary search and give me five aptitude questions related to logarithms."`
  - **Sub-task 1:** `intent = data_structures_algorithms`, `taskAction = EXPLAIN`, `primaryAgent = CodingAgent`, `topicHint = "binary search"`.
  - **Sub-task 2:** `intent = quantitative_aptitude`, `taskAction = PRACTICE`, `primaryAgent = AptitudeAgent`, `requestedCount = 5`, `topicHint = "logarithms"`.
- **Week 1 Regression Resolved:** Conceptual DSA and Computer Science queries now properly enable hybrid RAG retrieval via `classifyStudentIntent` delegation.

---

## 3. Student Context Manager & 5-Tier Prioritization (`studentContextManager.ts`)

- **Strict Identity Isolation:** Uses `resolveStudentDetails` to map authenticated JWT identity; any `requestedStudentId` override is rejected with an authorization error when `userRole === 'STUDENT'`.
- **Aggregated Learning Signals:** Loads `StudentProfile` + `Batch`, `TutorConversation` history, completed `StudentLearningProgress`, `AssessmentResult` (including `aptitudeScore`, `codingScore`, `sectionScoresJson`), `AptitudePracticeAttempt`, `Submission`, `StudentWeakTopic`, derived `strongTopics` (`>= 80%` accuracy or completed lessons), `LearningRecommendation`, and `StudentLearningProfile` (`preferredDifficulty`, `preferredStyle`, `dailyStudyMinutes`).
- **5-Tier Context Window Allocation (`maxTotalChars = 12000` default):**
  1. **Tier 1 (28%):** Current question & active lesson page context.
  2. **Tier 2 (25%):** Current conversation turns (last 6 messages) & uploaded attachments.
  3. **Tier 3 (20%):** Relevant student learning history (weak/strong topics sorted by keyword match with current question, recent assessments, metrics).
  4. **Tier 4 (12%):** Student academic profile & preferred difficulty/style.
  5. **Tier 5 (Remaining budget, min 400 chars):** Relevant CodeAssess Knowledge Base RAG chunks.

---

## 4. Centralized AI Tool Registry (`toolRegistry.ts`)

Maintains **19 validated tools** (`15` existing `AgentToolsService` tools wrapped cleanly + `4` new Week 2 orchestrator tools) with Zod input & output validation schemas, RBAC `allowedRoles`, `studentScoped` isolation enforcement, `Promise.race` timeouts (`3s–15s`), OpenAI function definitions, and `AgentExecutionLog` telemetry.

| Category | Tools |
|---|---|
| **RAG** | `search_knowledge_base`, `retrieve_uploaded_document`, `search_company_preparation`, `create_revision_summary` |
| **Aptitude** | `generate_practice_questions`, `evaluate_student_answer`, **`solve_aptitude_problem`** *(New)* |
| **Math** | `calculate_expression` (restricted `mathjs` + SymPy subprocess) |
| **Coding** | `analyze_code` (static complexity + Python AST + sample runs), **`explain_programming_concept`** *(New)* |
| **Assessment** | `get_student_progress`, **`analyze_assessment_performance`** *(New)* |
| **Personalization** | `get_weak_topics`, `recommend_next_topic`, `save_learning_note`, `bookmark_question`, `create_study_plan` |
| **Video** | **`generate_whiteboard_video`** *(New — async FastAPI `:8000/api/v1/video-jobs`)* |
| **Utility** | `get_current_lesson` |

---

## 5. Multi-Agent Coordinator (`agentCoordinator.ts`) & Validation Pipeline (`responseValidator.ts`)

### 8 Logical Specialist Agents
`RouterAgent` -> `RagAgent`, `AptitudeAgent`, `CodingAgent`, `TutorAgent`, `AssessmentAgent`, `PersonalizationAgent`, and `WhiteboardAgent` execute sub-tasks concurrently via `Promise.all` with per-agent error boundaries so one failing worker cannot crash unrelated sub-tasks.

### Deterministic vs LLM Boundaries
- Arithmetic, algebraic/calculus (`SymPy`), and generated topic practice MCQs (e.g., Logarithms via `mathjs`) are always verified deterministically through `calculate_expression` / `solve_aptitude_problem`.
- When `OPENAI_API_KEY` is absent and Ollama is offline, `agentCoordinator` delivers structured offline synthesis without external API calls. When configured, `aiTutorAgentService` supplies the 5-tier context window and all 19 tool schemas to OpenAI/Ollama.

### 8 Response Validation Checks
1. `INTENT_COVERAGE` (sub-task & requested question count completeness)
2. `RETRIEVAL_RELEVANCE` (drops low-score chunks below `0.14`)
3. `CITATION_INTEGRITY` (strips out-of-range / fabricated `[Source N]` tags)
4. `MATH_VERIFICATION` (cross-checks & appends omitted deterministic solver outputs)
5. `CODE_VERIFICATION` (ensures detected Python syntax failures surface clearly)
6. `SCHEMA_COMPLETENESS` (verifies valid non-empty content and tool records)
7. `MISSING_INFO_TRANSPARENCY` (prevents false KB source claims on empty RAG hits)
8. `STUDENT_ISOLATION` (confirms `isolationVerified` student scoping)

---

## 6. Known Limitations & Planned Roadmap Extensions
- Python SLM dual SQLite vector index (`slm_rag_and_state.db` / `whiteboard_video.db`) unification with Prisma `KnowledgeChunk` is scheduled for Week 3.
- Generated math practice MCQs for topics absent from `AptitudeQuestion` render inline with an explicit Verified Answer Key instead of clickable DB cards (`InteractivePracticeCard` requires persisted `AptitudeQuestion` IDs).
