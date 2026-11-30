# CodeAssess — Database & RAG Reconciliation Report (Week 1)

**Verification Mode:** Strict read-only inspection (`sqlite3` URI `?mode=ro`) executed on 2026-11-30. Zero records modified or deleted.

---

## 1. Explanation of Historical Report Discrepancy (214 vs 244 vs Actual Live State)

The previous platform report showed **214** RAG chunks/embeddings in the Database Inventory and **244** Indexed RAG Chunks in the Executive KPI banner. Live inspection reconciles this exact difference and reveals a **third** active RAG database (`slm_rag_and_state.db`):

| Source Database | Store Role | Docs | Raw Chunks | Embeddings | Vector Dim & Model | Unique Chunk Hashes | Overlap with Prisma |
|---|---|---:|---:|---:|---|---:|---:|
| `backend/prisma/dev.db` | Core Platform + Node AI Tutor (`KnowledgeDocument`, `KnowledgeChunk`, `Embedding`) | `37` (`36` Global, `1` Private) | **`214`** | `214` | `384`-d (`local-semantic-384v1`) | `214` | — |
| `slm_engine/data/whiteboard_video.db` | Whiteboard Lesson Knowledge (`learning_chunks`) | — | **`30`** (all approved) | `30` (`embedding_json`) | `384`-d (`bge-compat-hash-384v1`) | `30` | `0` |
| `slm_engine/data/slm_rag_and_state.db` | SLM Dual RAG (`ai_knowledge_documents`, `ai_document_chunks`) | `62` (`20` prog, `42` apt) | **`229`** | `229` (`embedding_json`) | `384`-d (`bge-compat-hash-384v1`) | `229` | **`73`** |
| `backend/dev.db` | Stray empty file (`0` bytes) | `0` | `0` | `0` | N/A | `0` | `0` |
| **Total (Historical KPI: Prisma + Whiteboard)** | **`214 + 30`** | `37` | **`244`** | `244` | `384`-d (two different algorithms) | `244` | `0` |
| **Total (All 3 Active Stores Combined)** | **Prisma + Whiteboard + SLM Dual RAG** | `99` raw | **`473`** | `473` | `384`-d | **`400` unique** | `73` overlapping |

---

## 2. Prisma Vector & Integrity Checks (`backend/prisma/dev.db`)

All 10 RAG integrity checks executed directly against `backend/prisma/dev.db`:
- `KnowledgeDocument` count: **`37`** (`36` `GLOBAL:INDEXED`, `1` `STUDENT_PRIVATE:INDEXED`, `0` inactive, `0` unchunked)
- Duplicate document `contentHash` rows: **`0`**
- `KnowledgeChunk` count: **`214`** (`0` duplicate normalized content hashes, `0` chunks attached to inactive docs, `0` orphan chunks without parent `KnowledgeDocument`)
- `Embedding` count: **`214`** (`0` orphan embeddings without `KnowledgeChunk`, `0` chunks missing embeddings)
- Vector quality: **`0` invalid vectors**, **`0` zero-norm vectors**; `214/214` store `384`-dimensional `local-semantic-384v1` JSON arrays (`schema.prisma` declares `@default(1536)`).

**Category Breakdown in `KnowledgeDocument` (`37` docs):**
Logical Reasoning (`14`), Core Computer Science (`5`), Programming & DSA (`5`), Quantitative Aptitude (`4`), Verbal Ability & Grammar (`3`), Data Interpretation (`2`), Company & Interview Prep (`1`), General Academics (`1`), Mathematics (`1`), AI & Machine Learning (`1`).

---

## 3. Complete Table Inventory Across All Databases

### A. `backend/prisma/dev.db` (`2,289,664` bytes — `36` Models)
| Group | Table | Live Row Count | Note |
|---|---|---:|---|
| Auth & Users | `User` / `StudentProfile` / `AdminProfile` / `Batch` | `67` / `65` / `2` / `2` | Consistent (`65 + 2 = 67`) |
| Assessments | `Assessment` / `Question` / `TestCase` / `AptitudeQuestion` | `5` / `17` / `64` / `22` | `AssessmentQuestion: 15`, `AssessmentAptitudeQuestion: 1`, `AssessmentAssignment: 5` |
| Activity & Grading | `AssessmentAttempt` / `AssessmentResult` / `Submission` | `52` / `50` / `0` | `SubmissionTestResult: 0`, `AptitudePracticeAttempt: 0`, `SuspiciousEvent: 0`, `AuditLog: 4`, `Report: 0`, `AssessmentFeedback: 0` |
| AI Tutor & RAG | `AiKnowledgeCategory` / `KnowledgeDocument` / `KnowledgeChunk` / `Embedding` | `10` / `37` / `214` / `214` | Complete relational/vector parity locally |
| AI Memory & Logs | `TutorConversation` / `TutorMessage` / `TutorAttachment` / `AgentExecutionLog` | `7` / `30` / `7` / `111` | `TutorFeedback: 0` |
| Personalization | `StudentLearningProfile` / `StudentWeakTopic` / `StudentLearningProgress` / `LearningRecommendation` / `StudentLearningNote` / `StudentBookmark` | `3` / `0` / `0` / `0` / `0` / `0` | Disconnected from `AssessmentResult` & SLM `ai_learning_progress` |

### B. `slm_engine/data/slm_rag_and_state.db` (`1,220,608` bytes — `8` Tables)
`ai_knowledge_documents: 62`, `ai_document_chunks: 229` (`0` orphans, `0` invalid vectors), `ai_conversations: 10`, `ai_messages: 20`, `ai_learning_progress: 76`, `ai_topic_performance: 17`, `ai_feedback: 0`, `ai_saved_explanations: 0`.

### C. `slm_engine/data/whiteboard_video.db` (`425,984` bytes — `9` Tables)
`learning_chunks: 30` (approved: `30`), `standard_lessons: 1`, `personalized_lessons: 5`, `video_jobs: 6` (`completed: 6`, historical mean `render_time_ms: 127,644.17`), `lesson_chapters: 26`, `video_transcripts: 6`, `student_video_progress: 1`, `topic_mastery: 1`, `video_feedback: 0`.
