# Week 6 — AI Whiteboard Teacher Engineering Report

**Architecture Scope:** Upgraded the existing FastAPI Whiteboard subsystem (`slm_engine/whiteboard/`) and Express proxy (`backend/src/routes/whiteboardRoutes.ts`) while keeping Express (`:5000`) primary, preserving Manim `1920x1080` and Fast HD `1280x720` pipelines, and preserving the existing UI boundaries cleanly.

---

## 1. Task 1 — Structured Teaching Script Schema & Validation
- **Strict Pydantic v2 Models (`slm_engine/whiteboard/schemas.py`):**
  - Expanded `VideoJobRequest` & `LessonPlan` with `render_engine: Literal["auto", "fast_hd", "manim"] = "auto"`.
  - Added explicit Task 1 fields onto `LessonPlan` (`title`, `category`, `topic`, `learning_objectives`, `introduction`, `prerequisites`, `steps`, `examples`, `mathematical_formulas`, `code_examples`, `practice_questions`, `revision_summary`, `summary`, `sources`) plus per-step `narration`, `visual_instructions: VisualInstruction`, `formulas`, and `code_snippet`.
  - Added `model_validator(mode="after")` on `LessonStep` and `LessonPlan` (`ensure_visual_instructions`, `normalize_week6_fields`) to auto-derive structured examples, formulas, code blocks, and summaries when omitted while validating every script strictly prior to rendering.

## 2. Task 2 — Intelligent Content-Driven Scene Generation
- **Expanded Scene Templates (`slm_engine/whiteboard/lesson_generator.py`, `fast_renderer.py`):**
  - Extended `SceneTemplate` with `comparison_table`, `math_derivation`, and `algorithm_viz` alongside all 18 existing templates.
  - Updated `_build_grounded_structured_lesson` and `_build_universal_question_lesson` to select bespoke visual templates dynamically from lesson content:
    - Comparison queries (`"vs"`, `"difference between"`, `"compare"`) -> **`comparison_table`** with structured multi-column `table_headers` and `table_rows`.
    - Sorting / Search algorithms (`"binary search"`, `"merge sort"`, etc.) -> **`sorting_searching`** array pointer cells + **`code_execution`** + **`comparison_table`**.
    - Data structures (`"stack"`, `"queue"`, `"array"`, `"tree"`) -> **`data_structure_viz`**.
    - Process / normalization / pipeline topics -> **`flowchart`** stage nodes (`flow_nodes`).
    - Venn / Syllogism / Direction / Fraction topics -> **`venn_diagram`**, **`direction_map`**, **`fraction_ratio`**.
- **Dedicated Pillow Canvas Renderers (`slm_engine/whiteboard/fast_renderer.py`):** Implemented `_draw_comparison_table`, `_draw_algorithm_or_ds_canvas`, `_draw_flowchart_canvas`, and `_draw_logic_or_math_diagram` (alongside IDE-style progressive code trace and amber formula cards) so topics are rendered visually rather than flattened into identical bullet cards.

## 3. Task 3 — Hybrid Rendering Engine (`slm_engine/whiteboard/renderer.py`)
- Added `select_render_engine(plan, requested_engine="auto")`:
  - Honors per-request `render_engine` (`fast_hd` | `manim` | `auto`) and `WHITEBOARD_RENDER_ENGINE` env config.
  - Fast HD renderer produces **1280×720** H.264 (`yuv420p`, `+faststart`) + **AAC** MP4s with progressive keyframes.
  - Under `auto` (when `WHITEBOARD_ENABLE_AUTO_MANIM=true` and geometric/equation complexity qualifies), selects **Manim (`1920x1080`)**, with resilient runtime fallback to `fast_hd_fallback` if Manim fails or times out.

## 4. Task 4 — Narration & WebVTT Synchronization (`slm_engine/whiteboard/tts_engine.py`)
- Preserved English symbol normalization (`normalize_for_spoken_english`), per-scene parallel Edge-TTS / `pyttsx3` SAPI / WAV->MP3 timing bed synthesis, Mutagen/PyAV exact audio duration measurement, sentence-level + scene-level WebVTT caption alignment, and added a 180-second `_edge_probe_cache` so offline environments avoid repeated 1s external TTS timeouts.

## 5. Task 5 — Asynchronous Background Workers, Cancellation & History
- **Storage & Worker (`slm_engine/whiteboard/storage.py`, `worker.py`):**
  - Added cooperative job cancellation (`is_job_cancelled`, `cancel_job`) checked across `retrieving`, `generating_script`, `validating`, `rendering`, and `uploading` phases in `execute_video_job_pipeline`, with guaranteed `temp` workspace cleanup.
  - Added `get_student_progress_map` and `list_user_lesson_history` (strictly scoped by `user_id`) combining personalized generated videos and watched standard lessons with `last_position_sec`, `watched_seconds`, and `is_completed`.
- **FastAPI & Express Routes (`slm_engine/whiteboard/router.py`, `backend/src/routes/whiteboardRoutes.ts`, `aiController.ts`):**
  - Added `POST /api/v1/video-jobs/{job_id}/cancel` and `GET /api/v1/lessons/history`.
  - Enriched `/api/v1/video-jobs/*` with `estimated_remaining_sec` and merged `student_progress` onto `/api/v1/topics/{topic_id}/videos` and `/api/v1/lessons/{lesson_id}/chapters`.

## 6. Task 6 — Frontend Player Upgrades (`WhiteboardVideoPlayer.tsx`, `AiVideoExplainModal.tsx`, `whiteboardApi.ts`)
- **Video Studio (`WhiteboardVideoPlayer.tsx`):** Added Engine selector (`Auto (Hybrid)` / `Fast HD` / `Manim Math`), active render **ETA** + **Cancel button**, **Resume watching** checkpoint prompt (`Resume from mm:ss`) with throttled background playback auto-save, playback speed (`0.75x`–`2x`), WebVTT **CC** toggle, and a **History** sidebar tab with completion bars.
- **Tutor Modal (`AiVideoExplainModal.tsx`):** Added Engine selector, render ETA + Cancel button, playback speed strip, and WebVTT **CC** toggle.

---

## 7. Verification Summary
- **`python -m pytest slm_engine/tests/ -v`:** **`14 passed in 10.41s`** (`0` failures, `0` skipped — includes `test_week6_schema_scene_templates_and_fast_hd_mp4_render` checking a real PyAV-verified `1280x720` H.264/AAC MP4 & `test_week6_worker_cancellation_eta_and_lesson_history` checking cancellation & student-isolated resume history).
- **`backend` & `frontend` TypeScript (`npx tsc --noEmit`):** **`exit 0` both**.
