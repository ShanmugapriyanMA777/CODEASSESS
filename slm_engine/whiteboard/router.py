"""
FastAPI Router for CodeAssess-SLM AI Whiteboard Video Learning System (`/api/v1/*`).

Exposes all student, playback, doubt clarification, progress/mastery, and admin review/publish
endpoints while preserving strict RBAC, signed private media delivery, duplicate job prevention,
and grounded RAG/SLM responses.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import uuid
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request, Response
from fastapi.responses import FileResponse

from slm_engine.app.security import AuthUser, enforce_rate_limit, get_current_user, require_admin
from slm_engine.engines.aptitude_solver import solve_aptitude_problem
from slm_engine.inference.slm_client import slm_client
from slm_engine.whiteboard.rag_kb import ingest_chunks, retrieve_for_lesson, seed_whiteboard_knowledge_base
from slm_engine.whiteboard.schemas import (
    AdminReviewRequest,
    AdminTopicCreateRequest,
    VideoAskAiRequest,
    VideoFeedbackRequest,
    VideoJobRequest,
    VideoProgressRequest,
)
from slm_engine.whiteboard.storage import whiteboard_store, verify_local_media_signature
from slm_engine.whiteboard.worker import dispatch_video_job

router = APIRouter(prefix="/api/v1", tags=["Whiteboard Video Learning"])

MAX_ACTIVE_JOBS_PER_USER = int(os.getenv("MAX_ACTIVE_VIDEO_JOBS_PER_USER", "5"))

# Master subject/topic registry (merged dynamically with admin-created topics in learning_chunks)
CURATED_SUBJECT_TOPICS: List[Dict[str, Any]] = [
    # Quantitative Aptitude
    {"topic_id": "number-system", "topic": "Number System", "category": "quantitative_aptitude"},
    {"topic_id": "simplification", "topic": "Simplification", "category": "quantitative_aptitude"},
    {"topic_id": "percentage", "topic": "Percentage", "category": "quantitative_aptitude"},
    {"topic_id": "profit-and-loss", "topic": "Profit and Loss", "category": "quantitative_aptitude"},
    {"topic_id": "simple-interest", "topic": "Simple Interest", "category": "quantitative_aptitude"},
    {"topic_id": "compound-interest", "topic": "Compound Interest", "category": "quantitative_aptitude"},
    {"topic_id": "time-and-work", "topic": "Time and Work", "category": "quantitative_aptitude"},
    {"topic_id": "pipes-and-cisterns", "topic": "Pipes and Cisterns", "category": "quantitative_aptitude"},
    {"topic_id": "time-speed-distance", "topic": "Time, Speed and Distance", "category": "quantitative_aptitude"},
    {"topic_id": "problems-on-trains", "topic": "Problems on Trains", "category": "quantitative_aptitude"},
    {"topic_id": "ratio-and-proportion", "topic": "Ratio and Proportion", "category": "quantitative_aptitude"},
    {"topic_id": "average", "topic": "Average", "category": "quantitative_aptitude"},
    {"topic_id": "mixtures-and-allegations", "topic": "Mixtures and Allegations", "category": "quantitative_aptitude"},
    {"topic_id": "permutation-and-combination", "topic": "Permutation and Combination", "category": "quantitative_aptitude"},
    {"topic_id": "probability", "topic": "Probability", "category": "quantitative_aptitude"},
    {"topic_id": "ages", "topic": "Ages", "category": "quantitative_aptitude"},
    {"topic_id": "partnership", "topic": "Partnership", "category": "quantitative_aptitude"},
    {"topic_id": "boats-and-streams", "topic": "Boats and Streams", "category": "quantitative_aptitude"},
    {"topic_id": "mensuration", "topic": "Mensuration", "category": "quantitative_aptitude"},
    # Logical Reasoning
    {"topic_id": "number-series", "topic": "Number Series", "category": "logical_reasoning"},
    {"topic_id": "alphabet-series", "topic": "Alphabet Series", "category": "logical_reasoning"},
    {"topic_id": "coding-and-decoding", "topic": "Coding and Decoding", "category": "logical_reasoning"},
    {"topic_id": "blood-relations", "topic": "Blood Relations", "category": "logical_reasoning"},
    {"topic_id": "direction-sense", "topic": "Direction Sense", "category": "logical_reasoning"},
    {"topic_id": "seating-arrangement", "topic": "Seating Arrangement", "category": "logical_reasoning"},
    {"topic_id": "puzzles", "topic": "Puzzles", "category": "logical_reasoning"},
    {"topic_id": "syllogisms", "topic": "Syllogisms", "category": "logical_reasoning"},
    {"topic_id": "statement-and-assumption", "topic": "Statement and Assumption", "category": "logical_reasoning"},
    {"topic_id": "analogies", "topic": "Analogies", "category": "logical_reasoning"},
    {"topic_id": "classification", "topic": "Classification", "category": "logical_reasoning"},
    {"topic_id": "clocks", "topic": "Clocks", "category": "logical_reasoning"},
    {"topic_id": "calendars", "topic": "Calendars", "category": "logical_reasoning"},
    {"topic_id": "ranking-and-ordering", "topic": "Ranking and Ordering", "category": "logical_reasoning"},
    {"topic_id": "logical-deductions", "topic": "Logical Deductions", "category": "logical_reasoning"},
    # Verbal Ability
    {"topic_id": "grammar", "topic": "Grammar", "category": "verbal_ability"},
    {"topic_id": "parts-of-speech", "topic": "Parts of Speech", "category": "verbal_ability"},
    {"topic_id": "tenses", "topic": "Tenses", "category": "verbal_ability"},
    {"topic_id": "subject-verb-agreement", "topic": "Subject-Verb Agreement", "category": "verbal_ability"},
    {"topic_id": "articles", "topic": "Articles", "category": "verbal_ability"},
    {"topic_id": "prepositions", "topic": "Prepositions", "category": "verbal_ability"},
    {"topic_id": "vocabulary", "topic": "Vocabulary", "category": "verbal_ability"},
    {"topic_id": "synonyms", "topic": "Synonyms", "category": "verbal_ability"},
    {"topic_id": "antonyms", "topic": "Antonyms", "category": "verbal_ability"},
    {"topic_id": "sentence-correction", "topic": "Sentence Correction", "category": "verbal_ability"},
    {"topic_id": "reading-comprehension", "topic": "Reading Comprehension", "category": "verbal_ability"},
    {"topic_id": "para-jumbles", "topic": "Para Jumbles", "category": "verbal_ability"},
    {"topic_id": "error-detection", "topic": "Error Detection", "category": "verbal_ability"},
    # Data Interpretation
    {"topic_id": "tables", "topic": "Tables", "category": "data_interpretation"},
    {"topic_id": "bar-graphs", "topic": "Bar Graphs", "category": "data_interpretation"},
    {"topic_id": "pie-charts", "topic": "Pie Charts", "category": "data_interpretation"},
    {"topic_id": "line-graphs", "topic": "Line Graphs", "category": "data_interpretation"},
    {"topic_id": "caselets", "topic": "Caselets", "category": "data_interpretation"},
    {"topic_id": "data-sufficiency", "topic": "Data Sufficiency", "category": "data_interpretation"},
    {"topic_id": "mixed-graphs", "topic": "Mixed Graphs", "category": "data_interpretation"},
    # Programming & CS Core
    {"topic_id": "c-programming", "topic": "C", "category": "programming"},
    {"topic_id": "cpp-programming", "topic": "C++", "category": "programming"},
    {"topic_id": "java", "topic": "Java", "category": "programming"},
    {"topic_id": "python", "topic": "Python", "category": "programming"},
    {"topic_id": "javascript", "topic": "JavaScript", "category": "programming"},
    {"topic_id": "data-structures", "topic": "Data Structures", "category": "programming"},
    {"topic_id": "algorithms", "topic": "Algorithms", "category": "programming"},
    {"topic_id": "binary-search", "topic": "Binary Search", "category": "programming"},
    {"topic_id": "stack-and-queue", "topic": "Stack and Queue", "category": "programming"},
    {"topic_id": "pointers-in-c", "topic": "Pointers in C", "category": "programming"},
    {"topic_id": "oop", "topic": "OOP", "category": "programming"},
    {"topic_id": "dbms", "topic": "DBMS", "category": "programming"},
    {"topic_id": "operating-systems", "topic": "Operating Systems", "category": "programming"},
    {"topic_id": "computer-networks", "topic": "Computer Networks", "category": "programming"},
    {"topic_id": "sql", "topic": "SQL", "category": "programming"},
    {"topic_id": "problem-solving", "topic": "Problem Solving", "category": "programming"},
    {"topic_id": "time-and-space-complexity", "topic": "Time and Space Complexity", "category": "programming"},
]


def _is_admin(user: AuthUser) -> bool:
    return user.role.upper() in {"ADMIN", "FACULTY"}


def _slugify(val: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", (val or "").lower()).strip("-") or "topic"


def _parse_json_field(raw: Any, default: Any) -> Any:
    if raw is None:
        return default
    if isinstance(raw, (dict, list)):
        return raw
    try:
        return json.loads(raw)
    except Exception:
        return default


def _enrich_lesson_record(rec: Dict[str, Any], lesson_type: str) -> Dict[str, Any]:
    out = dict(rec)
    out["lesson_type"] = lesson_type
    out["video_url"] = whiteboard_store.create_signed_playback_url(rec.get("video_path"), "video")
    out["subtitle_url"] = whiteboard_store.create_signed_playback_url(rec.get("subtitle_path"), "subtitle")
    out["lesson_plan"] = _parse_json_field(rec.get("lesson_json"), {})
    out["learning_objectives"] = _parse_json_field(rec.get("learning_objectives_json"), out["lesson_plan"].get("learning_objectives", []))
    out["prerequisites"] = _parse_json_field(rec.get("prerequisites_json"), out["lesson_plan"].get("prerequisites", []))
    return out


def _enrich_job_record(job: Dict[str, Any]) -> Dict[str, Any]:
    out = dict(job)
    if job.get("video_path"):
        out["video_url"] = whiteboard_store.create_signed_playback_url(job["video_path"], "video")
    if job.get("subtitle_path"):
        out["subtitle_url"] = whiteboard_store.create_signed_playback_url(job["subtitle_path"], "subtitle")
    if job.get("lesson_json"):
        out["lesson_plan"] = _parse_json_field(job["lesson_json"], {})
    status = job.get("status", "")
    prog = int(job.get("progress") or 0)
    if status in {"queued", "retrieving", "generating_script", "validating", "rendering", "uploading"}:
        # Use measured completed render average when available, else host-appropriate baseline
        stats = whiteboard_store.get_admin_stats()
        default_ms = 14000.0 if os.getenv("RENDER") else 6000.0
        avg_ms = float(stats.get("avg_render_time_ms") or default_ms)
        est_total_sec = max(4.0, min(90.0, avg_ms / 1000.0))
        out["estimated_remaining_sec"] = max(1, int(round(est_total_sec * max(0.05, (100 - prog) / 100.0))))
    else:
        out["estimated_remaining_sec"] = 0
    return out


def _compute_fingerprint(req: VideoJobRequest, user_id: str) -> str:
    extra = ""
    if req.question or req.answer_markdown:
        extra = ":" + hashlib.sha256(f"{req.question or ''}|{req.answer_markdown or ''}".encode("utf-8")).hexdigest()[:16]
    scope = f"standard{extra}" if req.mode == "standard" else f"personalized:{user_id}:{req.student_context or ''}{extra}"
    raw = f"{req.mode}|{req.topic_id.lower()}|{req.topic.lower()[:180]}|{req.category}|{req.level}|{req.language}|{scope}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def _resolve_authorized_lesson(lesson_id: str, user: AuthUser) -> tuple[Dict[str, Any], str]:
    std = whiteboard_store.get_standard_lesson_by_id(lesson_id)
    if std:
        if std.get("status") != "published" and not _is_admin(user):
            raise HTTPException(status_code=403, detail="This standard lesson is awaiting Admin publication.")
        return std, "standard"

    pers = whiteboard_store.get_personalized_lesson_by_id(lesson_id)
    if pers:
        if pers.get("user_id") != user.user_id and not _is_admin(user):
            raise HTTPException(status_code=403, detail="Personalized whiteboard lessons are private to the owning student.")
        return pers, "personalized"

    raise HTTPException(status_code=404, detail="Whiteboard lesson not found.")


# ─── Topic Catalog (Curated + Dynamically Ingested) ───────────────────────────
@router.get("/topics")
def list_whiteboard_topics(user: AuthUser = Depends(get_current_user)):
    seed_whiteboard_knowledge_base()
    by_slug: Dict[str, Dict[str, Any]] = {}
    for item in CURATED_SUBJECT_TOPICS:
        by_slug[item["topic_id"]] = {
            **item,
            "published_videos": 0,
            "rag_chunks": 0,
        }

    with whiteboard_store._conn() as con:
        chunk_rows = con.execute(
            "SELECT topic, category, COUNT(*) AS cnt FROM learning_chunks WHERE is_approved = 1 GROUP BY topic, category"
        ).fetchall()
        for r in chunk_rows:
            slug = _slugify(r["topic"])
            if slug not in by_slug:
                by_slug[slug] = {
                    "topic_id": slug,
                    "topic": r["topic"],
                    "category": r["category"],
                    "published_videos": 0,
                    "rag_chunks": int(r["cnt"]),
                }
            else:
                by_slug[slug]["rag_chunks"] += int(r["cnt"])

        std_rows = con.execute(
            "SELECT topic_id, topic_key, COUNT(*) AS cnt FROM standard_lessons WHERE status = 'published' GROUP BY topic_id, topic_key"
        ).fetchall()
        for r in std_rows:
            for key in (_slugify(r["topic_id"]), _slugify(r["topic_key"])):
                if key in by_slug:
                    by_slug[key]["published_videos"] += int(r["cnt"])
                    break

    return {"success": True, "data": list(by_slug.values())}


# ─── Video Jobs Lifecycle ─────────────────────────────────────────────────────
@router.post("/video-jobs")
def create_video_job(req: VideoJobRequest, user: AuthUser = Depends(enforce_rate_limit)):
    # 1. Hybrid Standard Cache check: never regenerate an already published standard video unnecessarily
    if req.mode == "standard" and not req.question and not req.answer_markdown:
        cached = whiteboard_store.get_published_standard_lesson(req.topic_id.lower(), req.level, req.language)
        if not cached:
            cached = whiteboard_store.get_published_standard_lesson(req.topic.lower(), req.level, req.language)
        if cached and cached.get("video_path"):
            fp = _compute_fingerprint(req, user.user_id)
            job = whiteboard_store.create_job({
                "id": str(uuid.uuid4()),
                "user_id": user.user_id,
                "topic_id": req.topic_id,
                "topic": req.topic,
                "category": req.category,
                "level": req.level,
                "language": req.language,
                "mode": req.mode,
                "fingerprint": fp,
                "status": "completed",
                "progress": 100,
            })
            whiteboard_store.update_job(
                job["id"],
                status="completed",
                progress=100,
                lesson_id=cached["id"],
                video_path=cached["video_path"],
                subtitle_path=cached.get("subtitle_path"),
                lesson_json=cached["lesson_json"],
            )
            updated = whiteboard_store.get_job(job["id"]) or job
            return {
                "success": True,
                "data": {
                    **_enrich_job_record(updated),
                    "cached": True,
                    "deduplicated": False,
                    "dispatch_backend": "standard_cache",
                },
            }

    # 2. Duplicate job prevention
    fp = _compute_fingerprint(req, user.user_id)
    dup = whiteboard_store.find_active_job_by_fingerprint(fp)
    if dup:
        return {
            "success": True,
            "data": {
                **_enrich_job_record(dup),
                "cached": False,
                "deduplicated": True,
                "dispatch_backend": "existing_job",
            },
        }

    # 3. User active job quota check
    if not _is_admin(user) and whiteboard_store.count_active_jobs(user.user_id) >= MAX_ACTIVE_JOBS_PER_USER:
        raise HTTPException(
            status_code=429,
            detail=f"You already have {MAX_ACTIVE_JOBS_PER_USER} active whiteboard video jobs rendering. Please wait for one to finish.",
        )

    job_id = str(uuid.uuid4())
    job = whiteboard_store.create_job({
        "id": job_id,
        "user_id": user.user_id,
        "topic_id": req.topic_id,
        "topic": req.topic,
        "category": req.category,
        "level": req.level,
        "language": req.language,
        "mode": req.mode,
        "fingerprint": fp,
        "status": "queued",
        "progress": 5,
    })
    backend = dispatch_video_job(job_id, req.model_dump())
    return {
        "success": True,
        "data": {
            **_enrich_job_record(job),
            "cached": False,
            "deduplicated": False,
            "dispatch_backend": backend,
        },
    }


@router.get("/video-jobs/{job_id}")
def get_video_job(job_id: str, user: AuthUser = Depends(get_current_user)):
    job = whiteboard_store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Video job not found.")
    if job["user_id"] != user.user_id and not _is_admin(user):
        raise HTTPException(status_code=403, detail="Access denied for this video job.")
    return {"success": True, "data": _enrich_job_record(job)}


@router.post("/video-jobs/{job_id}/retry")
def retry_video_job(job_id: str, user: AuthUser = Depends(enforce_rate_limit)):
    job = whiteboard_store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Video job not found.")
    if job["user_id"] != user.user_id and not _is_admin(user):
        raise HTTPException(status_code=403, detail="Access denied to retry this video job.")
    if job["status"] not in {"failed", "queued", "cancelled"}:
        raise HTTPException(status_code=400, detail=f"Job in status '{job['status']}' cannot be retried.")

    payload = {
        "topic_id": job["topic_id"],
        "topic": job["topic"],
        "category": job["category"],
        "level": job["level"],
        "language": job["language"],
        "mode": job["mode"],
    }
    whiteboard_store.update_job(job_id, status="queued", progress=5, error_message=None)
    backend = dispatch_video_job(job_id, payload)
    refreshed = whiteboard_store.get_job(job_id) or job
    return {"success": True, "data": {**_enrich_job_record(refreshed), "dispatch_backend": backend}}


@router.post("/video-jobs/{job_id}/cancel")
def cancel_video_job(job_id: str, user: AuthUser = Depends(enforce_rate_limit)):
    job = whiteboard_store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Video job not found.")
    if job["user_id"] != user.user_id and not _is_admin(user):
        raise HTTPException(status_code=403, detail="Access denied to cancel this video job.")
    if job["status"] in {"completed", "failed", "cancelled"}:
        return {"success": True, "data": _enrich_job_record(job)}
    cancelled = whiteboard_store.cancel_job(job_id, reason="Cancelled by student/admin request.")
    return {"success": True, "data": _enrich_job_record(cancelled or job)}


# ─── Student Lesson History & Progress Summary ───────────────────────────────
@router.get("/lessons/history")
def get_student_lesson_history(limit: int = Query(default=25, ge=1, le=50), user: AuthUser = Depends(get_current_user)):
    raw_items = whiteboard_store.list_user_lesson_history(user.user_id, limit=limit)
    enriched = []
    for item in raw_items:
        out = dict(item)
        out["video_url"] = whiteboard_store.create_signed_playback_url(item.get("video_path"), "video")
        out["subtitle_url"] = whiteboard_store.create_signed_playback_url(item.get("subtitle_path"), "subtitle")
        dur = float(item.get("duration_seconds") or 0.0)
        watched = float(item.get("watched_seconds") or 0.0)
        out["completion_pct"] = round(min(100.0, (watched / dur) * 100.0), 1) if dur > 0 else (100.0 if item.get("is_completed") else 0.0)
        enriched.append(out)
    return {"success": True, "data": enriched}


# ─── Topic Video Listing ──────────────────────────────────────────────────────
@router.get("/topics/{topic_id}/videos")
def get_topic_videos(topic_id: str, user: AuthUser = Depends(get_current_user)):
    all_std = whiteboard_store.list_standard_lessons(topic_id=topic_id, include_unpublished=_is_admin(user))
    progress_map = whiteboard_store.get_student_progress_map(user.user_id)

    def _with_progress(lesson_rec: Dict[str, Any], ltype: str) -> Dict[str, Any]:
        enriched = _enrich_lesson_record(lesson_rec, ltype)
        pr = progress_map.get(lesson_rec["id"])
        enriched["student_progress"] = {
            "watched_seconds": float(pr["watched_seconds"]) if pr else 0.0,
            "last_position_sec": float(pr["last_position_sec"]) if pr else 0.0,
            "is_completed": bool(pr["is_completed"]) if pr else False,
            "completed_chapters": pr.get("completed_chapters", []) if pr else [],
        } if pr else None
        return enriched

    published_std = [_with_progress(r, "standard") for r in all_std if r.get("status") == "published"]
    admin_drafts = [_enrich_lesson_record(r, "standard") for r in all_std if r.get("status") != "published"] if _is_admin(user) else []

    pers = [_with_progress(r, "personalized") for r in whiteboard_store.list_personalized_lessons(user.user_id, topic_id)]
    if not pers:
        # Also allow fuzzy match by topic slug if topic_id differs in casing
        slug = _slugify(topic_id)
        for r in whiteboard_store.list_personalized_lessons(user.user_id):
            if _slugify(r.get("topic_id", "")) == slug or _slugify(r.get("topic", "")) == slug:
                pers.append(_with_progress(r, "personalized"))

    jobs = [
        _enrich_job_record(j)
        for j in whiteboard_store.list_jobs(user_id=user.user_id, limit=20)
        if (_slugify(j.get("topic_id", "")) == _slugify(topic_id) or j.get("topic_id", "").lower() == topic_id.lower())
    ]
    mastery = whiteboard_store.get_user_mastery(user.user_id, topic_id)
    return {
        "success": True,
        "data": {
            "topic_id": topic_id,
            "published_standard": published_std,
            "personalized": pers,
            "admin_drafts": admin_drafts,
            "recent_jobs": jobs,
            "mastery": mastery[0] if mastery else None,
        },
    }


# ─── Chapters, Transcript, Progress & Doubt Clarification ────────────────────
@router.get("/lessons/{lesson_id}/chapters")
def get_lesson_chapters(lesson_id: str, user: AuthUser = Depends(get_current_user)):
    rec, lesson_type = _resolve_authorized_lesson(lesson_id, user)
    meta = whiteboard_store.get_lesson_chapters_and_transcript(lesson_id)
    prog = whiteboard_store.get_student_progress_map(user.user_id).get(lesson_id)
    lesson_out = _enrich_lesson_record(rec, lesson_type)
    lesson_out["student_progress"] = {
        "watched_seconds": float(prog["watched_seconds"]) if prog else 0.0,
        "last_position_sec": float(prog["last_position_sec"]) if prog else 0.0,
        "is_completed": bool(prog["is_completed"]) if prog else False,
        "completed_chapters": prog.get("completed_chapters", []) if prog else [],
    } if prog else None
    return {
        "success": True,
        "data": {
            "lesson": lesson_out,
            "chapters": meta["chapters"],
            "transcript": meta["transcript"],
        },
    }


@router.post("/lessons/{lesson_id}/progress")
def post_lesson_progress(lesson_id: str, req: VideoProgressRequest, user: AuthUser = Depends(get_current_user)):
    rec, _ = _resolve_authorized_lesson(lesson_id, user)
    mastery = whiteboard_store.record_progress_and_mastery(
        user_id=user.user_id,
        lesson_id=lesson_id,
        topic_id=req.topic_id or rec["topic_id"],
        category=rec.get("category") or "general",
        watched_seconds=req.watched_seconds,
        duration_seconds=req.duration_seconds,
        last_position_sec=req.last_position_sec,
        completed_chapters=req.completed_chapters,
        is_completed=req.is_completed,
        assessment_score=req.assessment_score,
        practice_correct=req.practice_correct,
    )
    return {
        "success": True,
        "data": {
            "lesson_id": lesson_id,
            "mastery": mastery,
            "note": (
                "Video completion contributes up to 15%; verified practice or assessment proof is required for topic mastery."
                if mastery.get("practice_attempts", 0) == 0 and not mastery.get("assessment_score")
                else "Mastery updated with verified practice/assessment performance."
            ),
        },
    }


@router.post("/lessons/{lesson_id}/ask-ai")
def ask_ai_about_video(lesson_id: str, req: VideoAskAiRequest, user: AuthUser = Depends(enforce_rate_limit)):
    rec, _ = _resolve_authorized_lesson(lesson_id, user)
    plan = _parse_json_field(rec.get("lesson_json"), {})
    topic = rec.get("topic") or plan.get("topic") or rec.get("topic_id") or "Topic"
    category = rec.get("category") or plan.get("category") or "general"
    level = rec.get("level") or "beginner"

    meta = whiteboard_store.get_lesson_chapters_and_transcript(lesson_id)
    chapters: List[Dict[str, Any]] = meta.get("chapters") or []
    segments: List[Dict[str, Any]] = (meta.get("transcript") or {}).get("segments") or []

    # Locate active chapter at student's current video timestamp
    active_chapter: Optional[Dict[str, Any]] = None
    for ch in chapters:
        if float(ch["start_time_sec"]) <= req.timestamp_sec <= float(ch["end_time_sec"]):
            active_chapter = ch
            break
    if not active_chapter and chapters:
        active_chapter = min(chapters, key=lambda c: abs(float(c["start_time_sec"]) - req.timestamp_sec))

    excerpt = ""
    steps = plan.get("steps") or []
    active_step = None
    if active_chapter is not None:
        idx = int(active_chapter["step_index"])
        if 0 <= idx < len(steps):
            active_step = steps[idx]
            excerpt = active_step.get("narration", "")
    if not excerpt and segments:
        near = min(segments, key=lambda s: abs(float(s.get("start", 0.0)) - req.timestamp_sec))
        excerpt = near.get("text", "")

    rag_hits = retrieve_for_lesson(topic, category, level, req.question, match_count=4)
    det_sol = solve_aptitude_problem(req.question)

    answer_text = ""
    verified_by = "rag_lesson_context"

    if det_sol.solved and det_sol.final_answer:
        steps_md = "\n".join(f"- {s}" for s in det_sol.steps)
        answer_text = (
            f"**At {req.timestamp_sec:.0f}s ({active_chapter['heading'] if active_chapter else topic}):**\n\n"
            f"{steps_md}\n\n"
            f"**Verified Answer:** `{det_sol.final_answer}`"
        )
        verified_by = "deterministic_aptitude_solver"
    else:
        context_block = "\n".join(f"- [{h['source']}] {h['content']}" for h in rag_hits)
        prompt_msgs = [
            {
                "role": "system",
                "content": (
                    "You are the CodeAssess-SLM AI Tutor helping a student paused at a specific timestamp in a whiteboard video lesson. "
                    "Answer clearly in simple English grounded ONLY in the current video segment, lesson notes, and approved RAG references below."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Topic: {topic} ({category}, {level})\n"
                    f"Paused Timestamp: {req.timestamp_sec:.1f}s\n"
                    f"Active Chapter: {active_chapter['heading'] if active_chapter else topic}\n"
                    f"Chapter Narration: {excerpt}\n"
                    f"Chapter Board Text: {active_step.get('visual_text', '') if active_step else ''}\n"
                    f"Approved References:\n{context_block}\n\n"
                    f"Student Doubt: {req.question}"
                ),
            },
        ]
        slm_out = slm_client.generate(prompt_msgs, temperature=0.2, max_tokens=500)
        if slm_out and slm_out.get("text"):
            answer_text = slm_out["text"].strip()
            verified_by = f"codeassess_slm:{slm_out.get('provider', 'model')}"

    if not answer_text:
        misconceptions = plan.get("common_misconceptions") or []
        board_note = active_step.get("visual_text", "") if active_step else ""
        rag_note = rag_hits[0]["content"] if rag_hits else ""
        answer_text = (
            f"At **{req.timestamp_sec:.0f}s** in **{active_chapter['heading'] if active_chapter else topic}**, "
            f"the key idea being explained is:\n\n"
            f"> {excerpt or rag_note}\n\n"
            + (f"**On the Whiteboard:** `{board_note}`\n\n" if board_note else "")
            + (f"**Watch out for this common mistake:** {misconceptions[0]}\n\n" if misconceptions else "")
            + (f"**Reference Note:** {rag_note}" if rag_note and rag_note not in (excerpt or "") else "")
        ).strip()

    return {
        "success": True,
        "data": {
            "lesson_id": lesson_id,
            "topic": topic,
            "timestamp_sec": req.timestamp_sec,
            "chapter": active_chapter,
            "transcript_excerpt": excerpt,
            "answer": answer_text,
            "verified_by": verified_by,
            "sources": [h["source"] for h in rag_hits] or plan.get("sources", []),
        },
    }


@router.post("/video-feedback")
def submit_video_feedback(req: VideoFeedbackRequest, user: AuthUser = Depends(get_current_user)):
    _resolve_authorized_lesson(req.lesson_id, user)
    res = whiteboard_store.add_feedback(user.user_id, req.lesson_id, req.rating, req.clarity_ok, req.comment)
    return {"success": True, "data": res}


# ─── Admin Studio: Approval, Publication, Topics & Metrics ───────────────────
@router.get("/admin/whiteboard/overview")
def admin_whiteboard_overview(user: AuthUser = Depends(require_admin)):
    stats = whiteboard_store.get_admin_stats()
    lessons = [_enrich_lesson_record(r, "standard") for r in whiteboard_store.list_standard_lessons(include_unpublished=True)]
    jobs = [_enrich_job_record(j) for j in whiteboard_store.list_jobs(user_id=None, limit=40)]
    return {"success": True, "data": {"stats": stats, "standard_lessons": lessons, "jobs": jobs}}


@router.post("/admin/topics")
def admin_create_topic(req: AdminTopicCreateRequest, user: AuthUser = Depends(require_admin)):
    res = ingest_chunks([{
        "topic": req.topic,
        "category": req.category,
        "level": req.level,
        "prerequisites": req.prerequisites,
        "source": req.source,
        "content": req.content,
    }])
    return {
        "success": True,
        "data": {
            "topic_id": req.topic_id,
            "topic": req.topic,
            "category": req.category,
            "ingest": res,
        },
    }


@router.post("/admin/lessons/{lesson_id}/approve")
def admin_approve_lesson(lesson_id: str, req: Optional[AdminReviewRequest] = None, user: AuthUser = Depends(require_admin)):
    existing = whiteboard_store.get_standard_lesson_by_id(lesson_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Standard lesson not found.")
    updated = whiteboard_store.update_standard_lesson_status(lesson_id, "approved", admin_id=user.user_id)
    return {"success": True, "data": _enrich_lesson_record(updated, "standard")}  # type: ignore


@router.post("/admin/lessons/{lesson_id}/publish")
def admin_publish_lesson(lesson_id: str, req: Optional[AdminReviewRequest] = None, user: AuthUser = Depends(require_admin)):
    existing = whiteboard_store.get_standard_lesson_by_id(lesson_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Standard lesson not found.")
    updated = whiteboard_store.update_standard_lesson_status(lesson_id, "published", admin_id=user.user_id)
    return {"success": True, "data": _enrich_lesson_record(updated, "standard")}  # type: ignore


@router.post("/admin/lessons/{lesson_id}/reject")
def admin_reject_lesson(lesson_id: str, req: Optional[AdminReviewRequest] = None, user: AuthUser = Depends(require_admin)):
    existing = whiteboard_store.get_standard_lesson_by_id(lesson_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Standard lesson not found.")
    updated = whiteboard_store.update_standard_lesson_status(lesson_id, "rejected", admin_id=user.user_id)
    return {"success": True, "data": _enrich_lesson_record(updated, "standard")}  # type: ignore


# ─── Signed Expiring Media Delivery with HTTP Range Support ──────────────────
@router.get("/media/signed")
def serve_signed_media(
    path: str = Query(..., min_length=1),
    exp: int = Query(...),
    type: str = Query(default="video"),
    sig: str = Query(..., min_length=16),
    range_header: Optional[str] = Header(default=None, alias="Range"),
):
    if ".." in path or path.startswith("/") or "\\" in path:
        raise HTTPException(status_code=400, detail="Invalid media object path.")
    if not verify_local_media_signature(path, exp, type, sig):
        raise HTTPException(status_code=403, detail="Media URL signature is invalid or expired.")

    file_path = whiteboard_store.resolve_local_media_file(path)
    if not file_path:
        raise HTTPException(status_code=404, detail="Signed media object not found.")

    if type == "subtitle" or file_path.suffix.lower() == ".vtt":
        return FileResponse(
            file_path,
            media_type="text/vtt",
            headers={
                "Cache-Control": "private, max-age=300",
                "X-Content-Type-Options": "nosniff",
            },
        )

    file_size = file_path.stat().st_size
    headers = {
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
    }
    if range_header:
        m = re.match(r"bytes=(\d+)-(\d*)", range_header.strip())
        if m:
            start = int(m.group(1))
            end = int(m.group(2)) if m.group(2) else min(file_size - 1, start + 2 * 1024 * 1024 - 1)
            end = min(end, file_size - 1)
            if start <= end < file_size:
                length = end - start + 1
                with open(file_path, "rb") as f:
                    f.seek(start)
                    chunk = f.read(length)
                headers["Content-Range"] = f"bytes {start}-{end}/{file_size}"
                headers["Content-Length"] = str(length)
                return Response(content=chunk, status_code=206, media_type="video/mp4", headers=headers)

    return FileResponse(file_path, media_type="video/mp4", headers=headers)
