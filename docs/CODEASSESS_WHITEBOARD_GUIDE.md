# CodeAssess-SLM AI Whiteboard Video Learning System

## 1. Architecture Overview

The **CodeAssess-SLM AI Whiteboard Video Learning System** transforms existing CodeAssess subjects (Quantitative Aptitude, Logical Reasoning, Verbal Ability, Data Interpretation, Programming) and dynamically created admin topics into synchronized **1920×1080 (H.264 + AAC) Manim animated whiteboard video lessons** with English AI narration, WebVTT subtitles, timestamped chapters, contextual Ask-AI doubt clarification, and adaptive topic mastery tracking.

### Core Pipeline
1. **Student / Admin Request** (`POST /api/v1/video-jobs`) via Express gateway (`/api/v1/*`) -> FastAPI SLM Engine (`/api/v1/*`).
2. **Hybrid Caching & Deduplication**:
   - Requests in `mode="standard"` immediately return published, Admin-approved lessons without re-rendering.
   - Duplicate active jobs with matching request fingerprints are deduplicated cleanly.
3. **RAG Retrieval (`slm_engine/whiteboard/rag_kb.py`)**:
   - Retrieves approved curriculum chunks (`learning_chunks`) across all 5 subjects with prompt-injection sanitization and source attribution.
4. **Structured Lesson Generation (`slm_engine/whiteboard/lesson_generator.py`)**:
   - Generates strict Pydantic `LessonPlan` JSON (`never executable Python code`) grounded in RAG chunks and cross-checked with deterministic arithmetic (`solve_aptitude_problem`).
5. **Exact Audio-Driven Synchronization (`slm_engine/whiteboard/tts_engine.py` & `renderer.py`)**:
   - Synthesizes per-scene English speech (`EdgeTTSProvider` with extensible `TTSProvider` interface + spoken symbol normalization).
   - Measures exact duration per MP3 via `mutagen`/`av` and injects `actual_duration_sec` into `lesson_synced.json` alongside WebVTT captions (`.vtt`) and `lesson_chapters`.
6. **Safe Manim Scene Registry (`slm_engine/whiteboard/manim_registry.py`)**:
   - Renders `1920×1080` animations from 18 reusable visual templates (`SCENE_REGISTRY`).
7. **Background Worker (`slm_engine/whiteboard/worker.py`)**:
   - Dispatches via **Celery + Redis** when reachable, or local thread pool fallback during single-machine development.
8. **Private Signed Delivery (`slm_engine/whiteboard/storage.py`)**:
   - Stores media in private Supabase Storage bucket `codeassess-videos` (when `SUPABASE_SERVICE_ROLE_KEY` is configured) or private local vault (`slm_engine/data/private_videos/`) served via expiring HMAC-SHA256 signed URLs with HTTP `206 Partial Content` range seeking.

---

## 2. Database & Storage Setup (Supabase)

Run `backend/prisma/migrations_whiteboard_video.sql` in your Supabase SQL Editor to create:
- Tables: `learning_chunks`, `video_jobs`, `standard_lessons`, `personalized_lessons`, `lesson_chapters`, `video_transcripts`, `student_video_progress`, `topic_mastery`, `video_feedback`
- Vector search RPC: `match_learning_chunks` (`vector(384)`)
- Row-Level Security policies protecting student private videos/progress while permitting students to read `published` standard lessons.
- Create private storage bucket: `codeassess-videos` (never set to Public).

---

## 3. Running Locally (Windows / Linux)

1. **Install Python dependencies**:
   ```bash
   pip install -r slm_engine/requirements.txt
   ```
   (`imageio-ffmpeg` bundles a static FFmpeg binary automatically if `ffmpeg` is not installed system-wide.)
2. **Start FastAPI SLM + Whiteboard Engine**:
   ```bash
   uvicorn slm_engine.app.main:app --host 0.0.0.0 --port 8000
   ```
3. **Optional Celery Worker (with Redis running)**:
   ```bash
   celery -A slm_engine.whiteboard.worker.celery_app worker --loglevel=info --concurrency=2
   ```
4. **Start Existing Express Backend & Vite Frontend**:
   - Backend (`:5000`): proxies `/api/v1/*` and byte-range signed media streams through `backend/src/routes/whiteboardRoutes.ts`.
   - Frontend (`:5173`):
     - Dedicated studio hub: `/student/video-lesson`
     - Embedded collapsible player in Aptitude (`LessonView`, `TopicExplanationPage`) & Coding Practice (`StudentPractice`)
     - Admin review/publish/topic studio in Admin AI Knowledge Management (`Whiteboard Videos & Queue` tab).

---

## 4. Topic Mastery Policy

Completing a whiteboard video contributes at most **15%** engagement credit. Full topic mastery (`topic_mastery.mastery_score`) requires verified practice exercises (`practice_correct`) or graded assessment performance (`assessment_score`). Repeated mistakes flag `needs_revision = true` and guide personalized video explanations.
