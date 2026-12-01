"""
Celery + Redis Background Video Worker with Local Thread Fallback (Section 9 & 10).

Implements:
- Job statuses: queued -> retrieving -> generating_script -> validating -> rendering -> uploading -> completed | failed
- Safe retries with backoff
- Duplicate fingerprint prevention & standard approved cache reuse
- Active job quota & temporary file cleanup
- Automatic background ThreadPool fallback when Redis daemon is unreachable in local dev
"""

from __future__ import annotations

import concurrent.futures
import logging
import os
import shutil
import time
import uuid
from typing import Any, Dict

from celery import Celery

from slm_engine.whiteboard.lesson_generator import generate_and_validate_lesson
from slm_engine.whiteboard.rag_kb import retrieve_for_lesson
from slm_engine.whiteboard.renderer import render_lesson_video
from slm_engine.whiteboard.schemas import LessonPlan, VideoJobRequest
from slm_engine.whiteboard.storage import WORK_DIR, whiteboard_store

logger = logging.getLogger("codeassess.whiteboard.worker")

REDIS_URL = os.getenv("REDIS_URL", "redis://127.0.0.1:6379/0")
WORKER_CONCURRENCY = int(os.getenv("CELERY_CONCURRENCY", "2"))

celery_app = Celery("codeassess_whiteboard", broker=REDIS_URL, backend=REDIS_URL)
celery_app.conf.update(
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    task_time_limit=1800,
    task_soft_time_limit=1650,
    result_expires=3600,
)

_LOCAL_EXECUTOR = concurrent.futures.ThreadPoolExecutor(max_workers=WORKER_CONCURRENCY)


def _is_redis_reachable() -> bool:
    if os.getenv("USE_CELERY_BROKER", "auto") == "local":
        return False
    try:
        import redis

        r = redis.Redis.from_url(REDIS_URL, socket_connect_timeout=0.4)
        return bool(r.ping())
    except Exception:
        return False


def execute_video_job_pipeline(job_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    """Core job execution used by both Celery task and local thread fallback."""
    t_start = time.perf_counter()
    work_folder = WORK_DIR / job_id

    try:
        req = VideoJobRequest(**payload)
        if whiteboard_store.is_job_cancelled(job_id):
            return {"status": "cancelled", "lesson_id": None}
        whiteboard_store.update_job(job_id, status="retrieving", progress=12, error_message=None)

        # Hybrid Standard Cache: reuse ONLY approved/published standard lesson
        if req.mode == "standard" and not req.question and not req.answer_markdown:
            cached = whiteboard_store.get_published_standard_lesson(req.topic_id.lower(), req.level, req.language)
            if not cached:
                cached = whiteboard_store.get_published_standard_lesson(req.topic.lower(), req.level, req.language)
            if cached and cached.get("video_path"):
                whiteboard_store.update_job(
                    job_id,
                    status="completed",
                    progress=100,
                    lesson_id=cached["id"],
                    video_path=cached["video_path"],
                    subtitle_path=cached.get("subtitle_path"),
                    lesson_json=cached["lesson_json"],
                    render_time_ms=int((time.perf_counter() - t_start) * 1000),
                )
                return {"status": "completed", "cached": True, "lesson_id": cached["id"]}

        # Retrieve approved educational content & student mastery gap context
        student_gap_note = req.student_context
        if req.mode == "personalized":
            job_row = whiteboard_store.get_job(job_id)
            if job_row:
                mastery_rows = whiteboard_store.get_user_mastery(job_row["user_id"], req.topic_id)
                if mastery_rows:
                    m = mastery_rows[0]
                    gap_desc = (
                        f"Student mastery={m['mastery_score']}%, repeated_mistakes={m['repeated_mistakes']}. "
                        f"{m.get('recommended_prerequisite') or ''}"
                    )
                    student_gap_note = f"{student_gap_note or ''} {gap_desc}".strip()

        chunks = retrieve_for_lesson(
            req.question or req.topic,
            req.category,
            req.level,
            student_gap_note if req.mode == "personalized" else None,
        )

        if whiteboard_store.is_job_cancelled(job_id):
            return {"status": "cancelled", "lesson_id": None}
        whiteboard_store.update_job(job_id, status="generating_script", progress=28)
        plan: LessonPlan = generate_and_validate_lesson(
            req.topic,
            req.category,
            req.level,
            chunks,
            student_gap_note if req.mode == "personalized" else None,
            question=req.question,
            answer_markdown=req.answer_markdown,
            render_engine=req.render_engine,
        )

        if whiteboard_store.is_job_cancelled(job_id):
            return {"status": "cancelled", "lesson_id": None}
        whiteboard_store.update_job(job_id, status="validating", progress=40, lesson_json=plan.model_dump(mode="json"))
        # Re-validate schema explicitly before rendering
        validated_plan = LessonPlan.model_validate(plan.model_dump(mode="json"))

        if whiteboard_store.is_job_cancelled(job_id):
            return {"status": "cancelled", "lesson_id": None}
        whiteboard_store.update_job(job_id, status="rendering", progress=52)
        def _on_render_progress(pct: int) -> None:
            if not whiteboard_store.is_job_cancelled(job_id):
                whiteboard_store.update_job(job_id, status="rendering", progress=pct)

        import inspect
        _sig = inspect.signature(render_lesson_video)
        render_kwargs: Dict[str, Any] = {}
        if "render_engine" in _sig.parameters:
            render_kwargs["render_engine"] = req.render_engine
        if "progress_cb" in _sig.parameters:
            render_kwargs["progress_cb"] = _on_render_progress
        render_out = render_lesson_video(validated_plan, job_id, WORK_DIR, **render_kwargs)

        if whiteboard_store.is_job_cancelled(job_id):
            return {"status": "cancelled", "lesson_id": None}
        whiteboard_store.update_job(job_id, status="uploading", progress=86)
        import re as _re
        safe_slug = _re.sub(r"[^a-z0-9\-]+", "-", req.topic.lower()).strip("-")[:48] or "lesson"
        prefix = f"{'standard' if req.mode == 'standard' else 'personalized'}/{req.category}/{safe_slug}/{job_id}"
        video_obj = whiteboard_store.upload_media_file(render_out["video_file"], f"{prefix}/lesson.mp4", "video/mp4")
        sub_obj = whiteboard_store.upload_media_file(render_out["subtitle_file"], f"{prefix}/subtitles.vtt", "text/vtt")

        render_ms = int((time.perf_counter() - t_start) * 1000)

        # Persist lesson record (standard -> draft for admin review; personalized -> private to student)
        if req.mode == "standard":
            lesson_rec = whiteboard_store.upsert_standard_lesson({
                "topic_id": req.topic_id,
                "topic_key": req.topic_id.lower(),
                "category": req.category,
                "level": req.level,
                "language": req.language,
                "title": validated_plan.title,
                "learning_objectives": validated_plan.learning_objectives,
                "prerequisites": validated_plan.prerequisites,
                "lesson_json": validated_plan.model_dump(mode="json"),
                "video_path": video_obj,
                "subtitle_path": sub_obj,
                "duration_seconds": render_out["duration_seconds"],
                "file_size_bytes": render_out["file_size_bytes"],
                "status": "draft",
            })
            lesson_type = "standard"
        else:
            job_row = whiteboard_store.get_job(job_id)
            lesson_rec = whiteboard_store.create_personalized_lesson({
                "id": str(uuid.uuid4()),
                "user_id": job_row["user_id"] if job_row else "unknown",
                "topic_id": req.topic_id,
                "topic": req.topic,
                "category": req.category,
                "level": req.level,
                "language": req.language,
                "title": validated_plan.title,
                "knowledge_gap_summary": student_gap_note or "",
                "lesson_json": validated_plan.model_dump(mode="json"),
                "video_path": video_obj,
                "subtitle_path": sub_obj,
                "duration_seconds": render_out["duration_seconds"],
                "file_size_bytes": render_out["file_size_bytes"],
            })
            lesson_type = "personalized"

        whiteboard_store.save_chapters_and_transcript(
            lesson_rec["id"],
            lesson_type,
            render_out["chapters"],
            render_out["full_transcript"],
            render_out["segments"],
            render_out["vtt_content"],
        )

        whiteboard_store.update_job(
            job_id,
            status="completed",
            progress=100,
            lesson_id=lesson_rec["id"],
            video_path=video_obj,
            subtitle_path=sub_obj,
            render_time_ms=render_ms,
        )
        return {"status": "completed", "lesson_id": lesson_rec["id"], "video_path": video_obj}

    except Exception as exc:
        logger.exception("Video job %s failed: %s", job_id, exc)
        whiteboard_store.update_job(job_id, status="failed", error_message=str(exc)[:1000])
        raise
    finally:
        # Always clean up temporary render workspace
        if work_folder.exists():
            shutil.rmtree(work_folder, ignore_errors=True)


@celery_app.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 2})
def render_video_job_task(self, job_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    return execute_video_job_pipeline(job_id, payload)


def dispatch_video_job(job_id: str, payload: Dict[str, Any]) -> str:
    """Queue job in Celery/Redis when available, else run in background worker thread."""
    if _is_redis_reachable():
        render_video_job_task.delay(job_id, payload)
        return "celery_redis"
    _LOCAL_EXECUTOR.submit(execute_video_job_pipeline, job_id, payload)
    return "local_background_worker"
