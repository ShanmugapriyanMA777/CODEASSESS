"""
Unified Persistence & Private Video Storage Adapter for CodeAssess Whiteboard System.

Supports:
1. Production Supabase PostgreSQL + Private Storage Bucket (`codeassess-videos`) with Signed URLs
   when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured.
2. Local SQLite + Private Local File Vault (`slm_engine/data/private_videos/`) with HMAC-SHA256
   expiring signed URLs (`/api/v1/media/signed?...`) for zero-config local development & testing.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import pathlib
import sqlite3
import time
import uuid
from typing import Any, Dict, List, Optional

from slm_engine.config import settings

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent.parent
LOCAL_DB_PATH = ROOT_DIR / "slm_engine" / "data" / "whiteboard_video.db"
LOCAL_BUCKET_DIR = ROOT_DIR / "slm_engine" / "data" / "private_videos"
WORK_DIR = pathlib.Path(os.getenv("VIDEO_WORK_DIR", str(ROOT_DIR / "slm_engine" / "data" / "render_work")))

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
SUPABASE_VIDEO_BUCKET = os.getenv("SUPABASE_VIDEO_BUCKET", "codeassess-videos")
SIGNED_URL_TTL = int(os.getenv("SIGNED_URL_TTL_SECONDS", "1800"))


def use_supabase_storage() -> bool:
    return bool(
        SUPABASE_URL
        and SUPABASE_SERVICE_ROLE_KEY
        and "YOUR_" not in SUPABASE_URL
        and "YOUR_" not in SUPABASE_SERVICE_ROLE_KEY
    )


def sign_local_media_url(object_path: str, ttl_seconds: int = SIGNED_URL_TTL, media_type: str = "video") -> str:
    exp = int(time.time()) + ttl_seconds
    payload = f"{object_path}:{exp}:{media_type}".encode("utf-8")
    sig = hmac.new(settings.jwt_secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    from urllib.parse import quote

    return f"/api/v1/media/signed?path={quote(object_path)}&exp={exp}&type={media_type}&sig={sig}"


def verify_local_media_signature(object_path: str, exp: int, media_type: str, sig: str) -> bool:
    if time.time() > exp:
        return False
    payload = f"{object_path}:{exp}:{media_type}".encode("utf-8")
    expected = hmac.new(settings.jwt_secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, sig)


class WhiteboardStore:
    def __init__(self, db_path: pathlib.Path | None = None):
        self.db_path = db_path or LOCAL_DB_PATH
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        LOCAL_BUCKET_DIR.mkdir(parents=True, exist_ok=True)
        WORK_DIR.mkdir(parents=True, exist_ok=True)
        self._supa_client = None
        self._init_sqlite()

    def _supa(self):
        if not use_supabase_storage():
            return None
        if self._supa_client is None:
            from supabase import create_client

            self._supa_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
        return self._supa_client

    def _conn(self) -> sqlite3.Connection:
        con = sqlite3.connect(str(self.db_path))
        con.row_factory = sqlite3.Row
        return con

    def _init_sqlite(self) -> None:
        with self._conn() as con:
            con.executescript(
                """
                CREATE TABLE IF NOT EXISTS learning_chunks (
                    id TEXT PRIMARY KEY,
                    content TEXT NOT NULL,
                    topic TEXT NOT NULL,
                    category TEXT NOT NULL,
                    level TEXT NOT NULL DEFAULT 'beginner',
                    prerequisites_json TEXT DEFAULT '[]',
                    source TEXT,
                    is_approved INTEGER NOT NULL DEFAULT 1,
                    embedding_json TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS video_jobs (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    topic_id TEXT NOT NULL,
                    topic TEXT NOT NULL,
                    category TEXT NOT NULL,
                    level TEXT NOT NULL DEFAULT 'beginner',
                    language TEXT NOT NULL DEFAULT 'English',
                    mode TEXT NOT NULL,
                    fingerprint TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'queued',
                    progress INTEGER NOT NULL DEFAULT 0,
                    lesson_id TEXT,
                    video_path TEXT,
                    subtitle_path TEXT,
                    lesson_json TEXT,
                    render_time_ms INTEGER DEFAULT 0,
                    error_message TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS standard_lessons (
                    id TEXT PRIMARY KEY,
                    topic_id TEXT NOT NULL,
                    topic_key TEXT NOT NULL,
                    category TEXT NOT NULL,
                    level TEXT NOT NULL DEFAULT 'beginner',
                    language TEXT NOT NULL DEFAULT 'English',
                    title TEXT NOT NULL,
                    learning_objectives_json TEXT DEFAULT '[]',
                    prerequisites_json TEXT DEFAULT '[]',
                    lesson_json TEXT NOT NULL,
                    video_path TEXT,
                    subtitle_path TEXT,
                    duration_seconds REAL DEFAULT 0.0,
                    file_size_bytes INTEGER DEFAULT 0,
                    status TEXT NOT NULL DEFAULT 'draft',
                    approved_by TEXT,
                    approved_at TEXT,
                    published_at TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(topic_key, level, language)
                );
                CREATE TABLE IF NOT EXISTS personalized_lessons (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    topic_id TEXT NOT NULL,
                    topic TEXT NOT NULL,
                    category TEXT NOT NULL,
                    level TEXT NOT NULL DEFAULT 'beginner',
                    language TEXT NOT NULL DEFAULT 'English',
                    title TEXT NOT NULL,
                    knowledge_gap_summary TEXT,
                    lesson_json TEXT NOT NULL,
                    video_path TEXT,
                    subtitle_path TEXT,
                    duration_seconds REAL DEFAULT 0.0,
                    file_size_bytes INTEGER DEFAULT 0,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS lesson_chapters (
                    id TEXT PRIMARY KEY,
                    lesson_id TEXT NOT NULL,
                    lesson_type TEXT NOT NULL,
                    step_index INTEGER NOT NULL,
                    heading TEXT NOT NULL,
                    visual_kind TEXT NOT NULL,
                    start_time_sec REAL NOT NULL,
                    end_time_sec REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS video_transcripts (
                    id TEXT PRIMARY KEY,
                    lesson_id TEXT NOT NULL,
                    lesson_type TEXT NOT NULL,
                    full_transcript TEXT NOT NULL,
                    segments_json TEXT DEFAULT '[]',
                    vtt_content TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS student_video_progress (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    topic_id TEXT NOT NULL,
                    watched_seconds REAL DEFAULT 0.0,
                    duration_seconds REAL DEFAULT 0.0,
                    completed_chapters_json TEXT DEFAULT '[]',
                    is_completed INTEGER DEFAULT 0,
                    last_position_sec REAL DEFAULT 0.0,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(user_id, lesson_id)
                );
                CREATE TABLE IF NOT EXISTS topic_mastery (
                    user_id TEXT NOT NULL,
                    topic_id TEXT NOT NULL,
                    category TEXT NOT NULL,
                    videos_watched INTEGER DEFAULT 0,
                    practice_attempts INTEGER DEFAULT 0,
                    practice_correct INTEGER DEFAULT 0,
                    assessment_score REAL DEFAULT 0.0,
                    repeated_mistakes INTEGER DEFAULT 0,
                    mastery_score REAL DEFAULT 0.0,
                    needs_revision INTEGER DEFAULT 0,
                    recommended_prerequisite TEXT,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY(user_id, topic_id)
                );
                CREATE TABLE IF NOT EXISTS video_feedback (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    rating INTEGER NOT NULL,
                    clarity_ok INTEGER DEFAULT 1,
                    comment TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                """
            )

    # ─── Storage Upload & Signed Playback URLs ────────────────────────────────
    def upload_media_file(self, local_file: pathlib.Path, object_path: str, content_type: str) -> str:
        supa = self._supa()
        if supa is not None:
            with open(local_file, "rb") as f:
                supa.storage.from_(SUPABASE_VIDEO_BUCKET).upload(
                    object_path, f, {"content-type": content_type, "upsert": "true"}
                )
            return object_path

        dest = LOCAL_BUCKET_DIR / object_path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(local_file.read_bytes())
        return object_path

    def create_signed_playback_url(self, object_path: Optional[str], media_type: str = "video") -> Optional[str]:
        if not object_path:
            return None
        supa = self._supa()
        if supa is not None:
            res = supa.storage.from_(SUPABASE_VIDEO_BUCKET).create_signed_url(object_path, SIGNED_URL_TTL)
            return res.get("signedURL") or res.get("signedUrl")
        return sign_local_media_url(object_path, SIGNED_URL_TTL, media_type)

    def resolve_local_media_file(self, object_path: str) -> Optional[pathlib.Path]:
        safe_path = (LOCAL_BUCKET_DIR / object_path).resolve()
        if LOCAL_BUCKET_DIR.resolve() not in safe_path.parents:
            return None
        return safe_path if safe_path.exists() else None

    # ─── Video Jobs CRUD ──────────────────────────────────────────────────────
    def count_active_jobs(self, user_id: str) -> int:
        with self._conn() as con:
            row = con.execute(
                """SELECT COUNT(*) AS c FROM video_jobs
                   WHERE user_id = ? AND status IN ('queued','retrieving','generating_script','validating','rendering','uploading')""",
                (user_id,),
            ).fetchone()
            return int(row["c"]) if row else 0

    def find_active_job_by_fingerprint(self, fingerprint: str) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute(
                """SELECT * FROM video_jobs
                   WHERE fingerprint = ? AND status IN ('queued','retrieving','generating_script','validating','rendering','uploading')
                   ORDER BY created_at DESC LIMIT 1""",
                (fingerprint,),
            ).fetchone()
            return dict(row) if row else None

    def create_job(self, data: Dict[str, Any]) -> Dict[str, Any]:
        jid = data.get("id") or str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                """INSERT INTO video_jobs
                   (id, user_id, topic_id, topic, category, level, language, mode, fingerprint, status, progress)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    jid,
                    data["user_id"],
                    data["topic_id"],
                    data["topic"],
                    data["category"],
                    data["level"],
                    data["language"],
                    data["mode"],
                    data["fingerprint"],
                    data.get("status", "queued"),
                    data.get("progress", 0),
                ),
            )
        return self.get_job(jid)  # type: ignore

    def update_job(self, job_id: str, **fields: Any) -> None:
        if not fields:
            return
        cols = []
        vals = []
        for k, v in fields.items():
            if k == "lesson_json" and isinstance(v, (dict, list)):
                v = json.dumps(v)
            cols.append(f"{k} = ?")
            vals.append(v)
        cols.append("updated_at = CURRENT_TIMESTAMP")
        vals.append(job_id)
        with self._conn() as con:
            con.execute(f"UPDATE video_jobs SET {', '.join(cols)} WHERE id = ?", tuple(vals))

    def get_job(self, job_id: str) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute("SELECT * FROM video_jobs WHERE id = ?", (job_id,)).fetchone()
            return dict(row) if row else None

    def list_jobs(self, user_id: Optional[str] = None, limit: int = 50) -> List[Dict[str, Any]]:
        with self._conn() as con:
            if user_id:
                rows = con.execute(
                    "SELECT * FROM video_jobs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?", (user_id, limit)
                ).fetchall()
            else:
                rows = con.execute("SELECT * FROM video_jobs ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
            return [dict(r) for r in rows]

    def is_job_cancelled(self, job_id: str) -> bool:
        with self._conn() as con:
            row = con.execute("SELECT status FROM video_jobs WHERE id = ?", (job_id,)).fetchone()
            return bool(row and row["status"] == "cancelled")

    def cancel_job(self, job_id: str, reason: str = "Cancelled by user.") -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute("SELECT * FROM video_jobs WHERE id = ?", (job_id,)).fetchone()
            if not row:
                return None
            if row["status"] in {"queued", "retrieving", "generating_script", "validating", "rendering"}:
                con.execute(
                    "UPDATE video_jobs SET status = 'cancelled', error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    (reason[:400], job_id),
                )
            refreshed = con.execute("SELECT * FROM video_jobs WHERE id = ?", (job_id,)).fetchone()
            return dict(refreshed) if refreshed else None

    # ─── Standard & Personalized Lessons ──────────────────────────────────────
    def get_published_standard_lesson(self, topic_key: str, level: str, language: str = "English") -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute(
                """SELECT * FROM standard_lessons
                   WHERE topic_key = ? AND level = ? AND language = ? AND status = 'published' LIMIT 1""",
                (topic_key.lower(), level, language),
            ).fetchone()
            return dict(row) if row else None

    def upsert_standard_lesson(self, data: Dict[str, Any]) -> Dict[str, Any]:
        topic_key = data["topic_key"].lower()
        with self._conn() as con:
            existing = con.execute(
                "SELECT id FROM standard_lessons WHERE topic_key = ? AND level = ? AND language = ?",
                (topic_key, data["level"], data.get("language", "English")),
            ).fetchone()
            lid = existing["id"] if existing else (data.get("id") or str(uuid.uuid4()))
            if existing:
                con.execute(
                    """UPDATE standard_lessons
                       SET topic_id=?, category=?, title=?, learning_objectives_json=?, prerequisites_json=?,
                           lesson_json=?, video_path=?, subtitle_path=?, duration_seconds=?, file_size_bytes=?,
                           status=?, updated_at=CURRENT_TIMESTAMP
                       WHERE id=?""",
                    (
                        data["topic_id"],
                        data["category"],
                        data["title"],
                        json.dumps(data.get("learning_objectives", [])),
                        json.dumps(data.get("prerequisites", [])),
                        json.dumps(data["lesson_json"]) if not isinstance(data["lesson_json"], str) else data["lesson_json"],
                        data.get("video_path"),
                        data.get("subtitle_path"),
                        data.get("duration_seconds", 0.0),
                        data.get("file_size_bytes", 0),
                        data.get("status", "draft"),
                        lid,
                    ),
                )
            else:
                con.execute(
                    """INSERT INTO standard_lessons
                       (id, topic_id, topic_key, category, level, language, title, learning_objectives_json,
                        prerequisites_json, lesson_json, video_path, subtitle_path, duration_seconds, file_size_bytes, status)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        lid,
                        data["topic_id"],
                        topic_key,
                        data["category"],
                        data["level"],
                        data.get("language", "English"),
                        data["title"],
                        json.dumps(data.get("learning_objectives", [])),
                        json.dumps(data.get("prerequisites", [])),
                        json.dumps(data["lesson_json"]) if not isinstance(data["lesson_json"], str) else data["lesson_json"],
                        data.get("video_path"),
                        data.get("subtitle_path"),
                        data.get("duration_seconds", 0.0),
                        data.get("file_size_bytes", 0),
                        data.get("status", "draft"),
                    ),
                )
        return self.get_standard_lesson_by_id(lid)  # type: ignore

    def get_standard_lesson_by_id(self, lesson_id: str) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute("SELECT * FROM standard_lessons WHERE id = ?", (lesson_id,)).fetchone()
            return dict(row) if row else None

    def update_standard_lesson_status(self, lesson_id: str, status: str, admin_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            if status == "approved":
                con.execute(
                    "UPDATE standard_lessons SET status='approved', approved_by=?, approved_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                    (admin_id, lesson_id),
                )
            elif status == "published":
                con.execute(
                    "UPDATE standard_lessons SET status='published', approved_by=COALESCE(approved_by, ?), published_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                    (admin_id, lesson_id),
                )
            else:
                con.execute(
                    "UPDATE standard_lessons SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                    (status, lesson_id),
                )
        return self.get_standard_lesson_by_id(lesson_id)

    def list_standard_lessons(self, topic_id: Optional[str] = None, include_unpublished: bool = False) -> List[Dict[str, Any]]:
        with self._conn() as con:
            clauses = []
            params: List[Any] = []
            if topic_id:
                clauses.append("(topic_id = ? OR topic_key = ?)")
                params.extend([topic_id, topic_id.lower()])
            if not include_unpublished:
                clauses.append("status = 'published'")
            where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
            rows = con.execute(f"SELECT * FROM standard_lessons {where} ORDER BY created_at DESC", tuple(params)).fetchall()
            return [dict(r) for r in rows]

    def create_personalized_lesson(self, data: Dict[str, Any]) -> Dict[str, Any]:
        lid = data.get("id") or str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                """INSERT INTO personalized_lessons
                   (id, user_id, topic_id, topic, category, level, language, title, knowledge_gap_summary,
                    lesson_json, video_path, subtitle_path, duration_seconds, file_size_bytes)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    lid,
                    data["user_id"],
                    data["topic_id"],
                    data["topic"],
                    data["category"],
                    data["level"],
                    data.get("language", "English"),
                    data["title"],
                    data.get("knowledge_gap_summary", ""),
                    json.dumps(data["lesson_json"]) if not isinstance(data["lesson_json"], str) else data["lesson_json"],
                    data.get("video_path"),
                    data.get("subtitle_path"),
                    data.get("duration_seconds", 0.0),
                    data.get("file_size_bytes", 0),
                ),
            )
        return self.get_personalized_lesson_by_id(lid)  # type: ignore

    def get_personalized_lesson_by_id(self, lesson_id: str) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            row = con.execute("SELECT * FROM personalized_lessons WHERE id = ?", (lesson_id,)).fetchone()
            return dict(row) if row else None

    def list_personalized_lessons(self, user_id: str, topic_id: Optional[str] = None) -> List[Dict[str, Any]]:
        with self._conn() as con:
            if topic_id:
                rows = con.execute(
                    "SELECT * FROM personalized_lessons WHERE user_id = ? AND topic_id = ? ORDER BY created_at DESC",
                    (user_id, topic_id),
                ).fetchall()
            else:
                rows = con.execute(
                    "SELECT * FROM personalized_lessons WHERE user_id = ? ORDER BY created_at DESC", (user_id,)
                ).fetchall()
            return [dict(r) for r in rows]

    # ─── Chapters & Transcripts ───────────────────────────────────────────────
    def save_chapters_and_transcript(
        self,
        lesson_id: str,
        lesson_type: str,
        chapters: List[Dict[str, Any]],
        full_transcript: str,
        segments: List[Dict[str, Any]],
        vtt_content: str,
    ) -> None:
        with self._conn() as con:
            con.execute("DELETE FROM lesson_chapters WHERE lesson_id = ?", (lesson_id,))
            con.execute("DELETE FROM video_transcripts WHERE lesson_id = ?", (lesson_id,))
            for ch in chapters:
                con.execute(
                    """INSERT INTO lesson_chapters
                       (id, lesson_id, lesson_type, step_index, heading, visual_kind, start_time_sec, end_time_sec)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        str(uuid.uuid4()),
                        lesson_id,
                        lesson_type,
                        ch["step_index"],
                        ch["heading"],
                        ch["visual_kind"],
                        ch["start_time_sec"],
                        ch["end_time_sec"],
                    ),
                )
            con.execute(
                """INSERT INTO video_transcripts
                   (id, lesson_id, lesson_type, full_transcript, segments_json, vtt_content)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (str(uuid.uuid4()), lesson_id, lesson_type, full_transcript, json.dumps(segments), vtt_content),
            )

    def get_lesson_chapters_and_transcript(self, lesson_id: str) -> Dict[str, Any]:
        with self._conn() as con:
            ch_rows = con.execute(
                "SELECT * FROM lesson_chapters WHERE lesson_id = ? ORDER BY step_index ASC", (lesson_id,)
            ).fetchall()
            tr_row = con.execute(
                "SELECT * FROM video_transcripts WHERE lesson_id = ? LIMIT 1", (lesson_id,)
            ).fetchone()
            return {
                "lesson_id": lesson_id,
                "chapters": [dict(c) for c in ch_rows],
                "transcript": {
                    "full_transcript": tr_row["full_transcript"] if tr_row else "",
                    "segments": json.loads(tr_row["segments_json"]) if tr_row else [],
                    "vtt_content": tr_row["vtt_content"] if tr_row else "",
                },
            }

    # ─── Student Progress, Adaptive Topic Mastery & Feedback ──────────────────
    def record_progress_and_mastery(
        self,
        user_id: str,
        lesson_id: str,
        topic_id: str,
        category: str,
        watched_seconds: float,
        duration_seconds: float,
        last_position_sec: float,
        completed_chapters: List[int],
        is_completed: bool,
        assessment_score: Optional[float] = None,
        practice_correct: Optional[bool] = None,
    ) -> Dict[str, Any]:
        with self._conn() as con:
            con.execute(
                """INSERT INTO student_video_progress
                   (id, user_id, lesson_id, topic_id, watched_seconds, duration_seconds, completed_chapters_json, is_completed, last_position_sec)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(user_id, lesson_id) DO UPDATE SET
                     watched_seconds = MAX(watched_seconds, excluded.watched_seconds),
                     duration_seconds = MAX(duration_seconds, excluded.duration_seconds),
                     completed_chapters_json = excluded.completed_chapters_json,
                     is_completed = MAX(is_completed, excluded.is_completed),
                     last_position_sec = excluded.last_position_sec,
                     updated_at = CURRENT_TIMESTAMP""",
                (
                    str(uuid.uuid4()),
                    user_id,
                    lesson_id,
                    topic_id,
                    watched_seconds,
                    duration_seconds,
                    json.dumps(completed_chapters),
                    1 if is_completed else 0,
                    last_position_sec,
                ),
            )

            existing = con.execute(
                "SELECT * FROM topic_mastery WHERE user_id = ? AND topic_id = ?", (user_id, topic_id)
            ).fetchone()
            videos_watched = (existing["videos_watched"] if existing else 0) + (1 if is_completed and not existing else 0)
            p_att = (existing["practice_attempts"] if existing else 0) + (1 if practice_correct is not None else 0)
            p_cor = (existing["practice_correct"] if existing else 0) + (1 if practice_correct is True else 0)
            mistakes = (existing["repeated_mistakes"] if existing else 0) + (1 if practice_correct is False else 0)
            a_score = assessment_score if assessment_score is not None else (existing["assessment_score"] if existing else 0.0)

            # Adaptive Mastery Rule (Section 13): DO NOT compute mastery from video watch alone!
            # Mastery requires actual practice/assessment evidence; video completion contributes at most 15%.
            watch_factor = min(1.0, watched_seconds / max(1.0, duration_seconds)) * 15.0 if duration_seconds > 0 else (15.0 if is_completed else 0.0)
            practice_acc = (p_cor / p_att) * 100.0 if p_att > 0 else 0.0
            if p_att == 0 and assessment_score is None and (existing is None or existing["practice_attempts"] == 0):
                mastery = round(watch_factor, 1)  # Capped at 15% without assessment/practice proof
                needs_rev = False
            else:
                ev_score = (practice_acc * 0.6) + (float(a_score) * 0.4) if a_score else practice_acc
                mastery = round(min(100.0, watch_factor + ev_score * 0.85), 1)
                needs_rev = (p_att >= 2 and practice_acc < 60.0) or (a_score is not None and a_score < 60.0) or mistakes >= 2

            rec_prereq = None
            if needs_rev:
                rec_prereq = f"Review foundational concepts for {topic_id} and retry guided step-by-step practice."

            con.execute(
                """INSERT INTO topic_mastery
                   (user_id, topic_id, category, videos_watched, practice_attempts, practice_correct,
                    assessment_score, repeated_mistakes, mastery_score, needs_revision, recommended_prerequisite)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(user_id, topic_id) DO UPDATE SET
                     videos_watched = excluded.videos_watched,
                     practice_attempts = excluded.practice_attempts,
                     practice_correct = excluded.practice_correct,
                     assessment_score = excluded.assessment_score,
                     repeated_mistakes = excluded.repeated_mistakes,
                     mastery_score = excluded.mastery_score,
                     needs_revision = excluded.needs_revision,
                     recommended_prerequisite = excluded.recommended_prerequisite,
                     updated_at = CURRENT_TIMESTAMP""",
                (
                    user_id,
                    topic_id,
                    category,
                    videos_watched,
                    p_att,
                    p_cor,
                    a_score,
                    mistakes,
                    mastery,
                    1 if needs_rev else 0,
                    rec_prereq,
                ),
            )
            row = con.execute("SELECT * FROM topic_mastery WHERE user_id = ? AND topic_id = ?", (user_id, topic_id)).fetchone()
            return dict(row)  # type: ignore

    def get_user_mastery(self, user_id: str, topic_id: Optional[str] = None) -> List[Dict[str, Any]]:
        with self._conn() as con:
            if topic_id:
                rows = con.execute("SELECT * FROM topic_mastery WHERE user_id = ? AND topic_id = ?", (user_id, topic_id)).fetchall()
            else:
                rows = con.execute("SELECT * FROM topic_mastery WHERE user_id = ? ORDER BY updated_at DESC", (user_id,)).fetchall()
            return [dict(r) for r in rows]

    def add_feedback(self, user_id: str, lesson_id: str, rating: int, clarity_ok: bool, comment: Optional[str]) -> Dict[str, Any]:
        fid = str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                "INSERT INTO video_feedback (id, user_id, lesson_id, rating, clarity_ok, comment) VALUES (?, ?, ?, ?, ?, ?)",
                (fid, user_id, lesson_id, rating, 1 if clarity_ok else 0, comment),
            )
        return {"id": fid, "lesson_id": lesson_id, "rating": rating, "clarity_ok": clarity_ok}

    def get_student_progress_map(self, user_id: str) -> Dict[str, Dict[str, Any]]:
        with self._conn() as con:
            rows = con.execute(
                "SELECT * FROM student_video_progress WHERE user_id = ? ORDER BY updated_at DESC",
                (user_id,),
            ).fetchall()
            out: Dict[str, Dict[str, Any]] = {}
            for r in rows:
                d = dict(r)
                try:
                    d["completed_chapters"] = json.loads(d.get("completed_chapters_json") or "[]")
                except Exception:
                    d["completed_chapters"] = []
                out[d["lesson_id"]] = d
            return out

    def list_user_lesson_history(self, user_id: str, limit: int = 25) -> List[Dict[str, Any]]:
        """Return merged student lesson history across personalized creations and watched standard lessons."""
        with self._conn() as con:
            prog_rows = con.execute(
                "SELECT * FROM student_video_progress WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()
            pers_rows = con.execute(
                "SELECT * FROM personalized_lessons WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
                (user_id, limit),
            ).fetchall()

            prog_by_lesson = {r["lesson_id"]: dict(r) for r in prog_rows}
            seen_ids: set[str] = set()
            history: List[Dict[str, Any]] = []

            for p in pers_rows:
                d = dict(p)
                lid = d["id"]
                seen_ids.add(lid)
                pr = prog_by_lesson.get(lid)
                history.append({
                    "lesson_id": lid,
                    "lesson_type": "personalized",
                    "topic_id": d["topic_id"],
                    "topic": d["topic"],
                    "category": d["category"],
                    "level": d["level"],
                    "title": d["title"],
                    "video_path": d.get("video_path"),
                    "subtitle_path": d.get("subtitle_path"),
                    "duration_seconds": d.get("duration_seconds", 0.0),
                    "watched_seconds": pr["watched_seconds"] if pr else 0.0,
                    "last_position_sec": pr["last_position_sec"] if pr else 0.0,
                    "is_completed": bool(pr["is_completed"]) if pr else False,
                    "updated_at": (pr["updated_at"] if pr else d.get("created_at")),
                })

            for pr in prog_rows:
                lid = pr["lesson_id"]
                if lid in seen_ids:
                    continue
                std = con.execute("SELECT * FROM standard_lessons WHERE id = ?", (lid,)).fetchone()
                pers = None if std else con.execute("SELECT * FROM personalized_lessons WHERE id = ?", (lid,)).fetchone()
                src = dict(std or pers) if (std or pers) else None
                if not src:
                    continue
                if std and src.get("status") != "published":
                    continue
                seen_ids.add(lid)
                history.append({
                    "lesson_id": lid,
                    "lesson_type": "standard" if std else "personalized",
                    "topic_id": src["topic_id"],
                    "topic": src.get("topic") or src["title"],
                    "category": src["category"],
                    "level": src["level"],
                    "title": src["title"],
                    "video_path": src.get("video_path"),
                    "subtitle_path": src.get("subtitle_path"),
                    "duration_seconds": src.get("duration_seconds", 0.0),
                    "watched_seconds": pr["watched_seconds"],
                    "last_position_sec": pr["last_position_sec"],
                    "is_completed": bool(pr["is_completed"]),
                    "updated_at": pr["updated_at"],
                })

            history.sort(key=lambda x: str(x.get("updated_at") or ""), reverse=True)
            return history[:limit]

    def get_admin_stats(self) -> Dict[str, Any]:
        with self._conn() as con:
            total_jobs = con.execute("SELECT COUNT(*) AS c FROM video_jobs").fetchone()["c"]
            completed = con.execute("SELECT COUNT(*) AS c FROM video_jobs WHERE status='completed'").fetchone()["c"]
            failed = con.execute("SELECT COUNT(*) AS c FROM video_jobs WHERE status='failed'").fetchone()["c"]
            avg_render = con.execute("SELECT AVG(render_time_ms) AS a FROM video_jobs WHERE status='completed' AND render_time_ms > 0").fetchone()["a"] or 0
            std_bytes = con.execute("SELECT COALESCE(SUM(file_size_bytes), 0) AS s FROM standard_lessons").fetchone()["s"] or 0
            pers_bytes = con.execute("SELECT COALESCE(SUM(file_size_bytes), 0) AS s FROM personalized_lessons").fetchone()["s"] or 0
            chunks_cnt = con.execute("SELECT COUNT(*) AS c FROM learning_chunks WHERE is_approved = 1").fetchone()["c"]
            views_cnt = con.execute("SELECT COUNT(*) AS c FROM student_video_progress").fetchone()["c"]
            return {
                "total_jobs": int(total_jobs),
                "completed_jobs": int(completed),
                "failed_jobs": int(failed),
                "avg_render_time_ms": round(float(avg_render), 1),
                "storage_bytes": int(std_bytes) + int(pers_bytes),
                "approved_rag_chunks": int(chunks_cnt),
                "student_engagements": int(views_cnt),
                "storage_backend": "supabase" if use_supabase_storage() else "local_private_vault",
            }


whiteboard_store = WhiteboardStore()
