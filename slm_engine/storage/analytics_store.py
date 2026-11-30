"""
Student Conversation Persistence, Feedback, Saved Explanations & Learning Analytics (Sections 14-15).

Guardrail: Never makes unsupported claims about student mastery when attempt count < 3.
Explicitly states when data is insufficient and tracks both Programming and Aptitude topics.
"""

from __future__ import annotations

import json
import pathlib
import sqlite3
import uuid
from typing import Any, Dict, List, Optional

from slm_engine.config import settings

MIN_ATTEMPTS_FOR_EVALUATION = 3


class AnalyticsAndConversationStore:
    def __init__(self, sqlite_path: str | None = None):
        self.sqlite_path = sqlite_path or settings.rag_sqlite_path
        pathlib.Path(self.sqlite_path).parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _conn(self) -> sqlite3.Connection:
        con = sqlite3.connect(self.sqlite_path)
        con.row_factory = sqlite3.Row
        return con

    def _init_schema(self) -> None:
        with self._conn() as con:
            con.executescript(
                """
                CREATE TABLE IF NOT EXISTS ai_conversations (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    domain TEXT DEFAULT 'auto',
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS ai_messages (
                    id TEXT PRIMARY KEY,
                    conversation_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    intent TEXT,
                    domain TEXT,
                    confidence REAL DEFAULT 0.0,
                    sources_json TEXT DEFAULT '[]',
                    metadata_json TEXT DEFAULT '{}',
                    latency_ms INTEGER DEFAULT 0,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE
                );
                CREATE TABLE IF NOT EXISTS ai_feedback (
                    id TEXT PRIMARY KEY,
                    message_id TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    rating TEXT NOT NULL,
                    comment TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS ai_saved_explanations (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    domain TEXT NOT NULL,
                    topic TEXT,
                    content TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS ai_topic_performance (
                    user_id TEXT NOT NULL,
                    domain TEXT NOT NULL,
                    topic TEXT NOT NULL,
                    attempts INTEGER DEFAULT 0,
                    correct INTEGER DEFAULT 0,
                    mistakes INTEGER DEFAULT 0,
                    last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY(user_id, domain, topic)
                );
                CREATE TABLE IF NOT EXISTS ai_learning_progress (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    event_type TEXT NOT NULL,
                    domain TEXT NOT NULL,
                    topic TEXT,
                    detail_json TEXT DEFAULT '{}',
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS ai_inference_logs (
                    id TEXT PRIMARY KEY,
                    user_id TEXT,
                    endpoint TEXT NOT NULL,
                    model_name TEXT NOT NULL,
                    model_version TEXT NOT NULL,
                    backend_mode TEXT NOT NULL,
                    fallback_used INTEGER DEFAULT 0,
                    prompt_chars INTEGER DEFAULT 0,
                    completion_chars INTEGER DEFAULT 0,
                    latency_ms INTEGER DEFAULT 0,
                    status TEXT NOT NULL,
                    error_message TEXT DEFAULT '',
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                """
            )

    def ensure_conversation(self, user_id: str, conversation_id: Optional[str], first_message: str, domain: str) -> str:
        with self._conn() as con:
            if conversation_id:
                row = con.execute(
                    "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ?",
                    (conversation_id, user_id),
                ).fetchone()
                if row:
                    con.execute(
                        "UPDATE ai_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                        (conversation_id,),
                    )
                    return conversation_id
            cid = conversation_id or str(uuid.uuid4())
            title = (first_message or "Study Session").strip().splitlines()[0][:64]
            con.execute(
                "INSERT INTO ai_conversations (id, user_id, title, domain) VALUES (?, ?, ?, ?)",
                (cid, user_id, title, domain),
            )
            return cid

    def add_message(
        self,
        conversation_id: str,
        role: str,
        content: str,
        intent: str = "",
        domain: str = "",
        confidence: float = 0.0,
        sources: List[Dict[str, Any]] | None = None,
        metadata: Dict[str, Any] | None = None,
        latency_ms: int = 0,
    ) -> str:
        mid = str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                """INSERT INTO ai_messages
                   (id, conversation_id, role, content, intent, domain, confidence, sources_json, metadata_json, latency_ms)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    mid,
                    conversation_id,
                    role,
                    content,
                    intent,
                    domain,
                    confidence,
                    json.dumps(sources or []),
                    json.dumps(metadata or {}),
                    latency_ms,
                ),
            )
        return mid

    def list_conversations(self, user_id: str) -> List[Dict[str, Any]]:
        with self._conn() as con:
            rows = con.execute(
                """SELECT c.*, COUNT(m.id) AS message_count
                   FROM ai_conversations c
                   LEFT JOIN ai_messages m ON m.conversation_id = c.id
                   WHERE c.user_id = ?
                   GROUP BY c.id
                   ORDER BY c.updated_at DESC LIMIT 50""",
                (user_id,),
            ).fetchall()
            return [dict(r) for r in rows]

    def get_conversation_messages(self, user_id: str, conversation_id: str) -> Optional[Dict[str, Any]]:
        with self._conn() as con:
            conv = con.execute(
                "SELECT * FROM ai_conversations WHERE id = ? AND user_id = ?",
                (conversation_id, user_id),
            ).fetchone()
            if not conv:
                return None
            msgs = con.execute(
                "SELECT * FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC",
                (conversation_id,),
            ).fetchall()
            out = dict(conv)
            out["messages"] = [dict(m) for m in msgs]
            return out

    def record_topic_attempt(self, user_id: str, domain: str, topic: str, is_correct: bool, event_type: str = "practice") -> None:
        clean_topic = (topic or "General").strip()
        with self._conn() as con:
            con.execute(
                """INSERT INTO ai_topic_performance (user_id, domain, topic, attempts, correct, mistakes)
                   VALUES (?, ?, ?, 1, ?, ?)
                   ON CONFLICT(user_id, domain, topic) DO UPDATE SET
                     attempts = attempts + 1,
                     correct = correct + excluded.correct,
                     mistakes = mistakes + excluded.mistakes,
                     last_updated = CURRENT_TIMESTAMP""",
                (user_id, domain, clean_topic, 1 if is_correct else 0, 0 if is_correct else 1),
            )
            con.execute(
                "INSERT INTO ai_learning_progress (id, user_id, event_type, domain, topic, detail_json) VALUES (?, ?, ?, ?, ?, ?)",
                (str(uuid.uuid4()), user_id, event_type, domain, clean_topic, json.dumps({"correct": is_correct})),
            )

    def log_interaction_topic(self, user_id: str, domain: str, topic: str) -> None:
        with self._conn() as con:
            con.execute(
                "INSERT INTO ai_learning_progress (id, user_id, event_type, domain, topic) VALUES (?, ?, 'question_asked', ?, ?)",
                (str(uuid.uuid4()), user_id, domain, (topic or "general")[:80]),
            )

    def save_explanation(self, user_id: str, title: str, domain: str, content: str, topic: str = "") -> Dict[str, Any]:
        sid = str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                "INSERT INTO ai_saved_explanations (id, user_id, title, domain, topic, content) VALUES (?, ?, ?, ?, ?, ?)",
                (sid, user_id, title[:200], domain, topic[:120], content),
            )
        return {"id": sid, "title": title, "domain": domain, "topic": topic}

    def list_saved_explanations(self, user_id: str) -> List[Dict[str, Any]]:
        with self._conn() as con:
            rows = con.execute(
                "SELECT * FROM ai_saved_explanations WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
                (user_id,),
            ).fetchall()
            return [dict(r) for r in rows]

    def record_feedback(self, user_id: str, message_id: str, rating: str, comment: str = "") -> Dict[str, Any]:
        fid = str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                "INSERT INTO ai_feedback (id, message_id, user_id, rating, comment) VALUES (?, ?, ?, ?, ?)",
                (fid, message_id, user_id, rating, comment),
            )
        return {"id": fid, "message_id": message_id, "rating": rating}

    def get_personalized_analytics(self, user_id: str) -> Dict[str, Any]:
        """Compute topic accuracy, strong/weak areas, and grounded recommendations without overclaiming."""
        with self._conn() as con:
            perf_rows = con.execute(
                "SELECT * FROM ai_topic_performance WHERE user_id = ? ORDER BY attempts DESC",
                (user_id,),
            ).fetchall()
            freq_rows = con.execute(
                """SELECT domain, topic, COUNT(*) AS cnt
                   FROM ai_learning_progress
                   WHERE user_id = ? AND event_type = 'question_asked'
                   GROUP BY domain, topic ORDER BY cnt DESC LIMIT 10""",
                (user_id,),
            ).fetchall()

        topic_metrics: List[Dict[str, Any]] = []
        strong_topics: List[str] = []
        weak_topics: List[str] = []
        insufficient_data_topics: List[str] = []

        for r in perf_rows:
            att = int(r["attempts"])
            corr = int(r["correct"])
            acc = round((corr / att) * 100.0, 1) if att > 0 else 0.0
            status = "insufficient_data"
            if att >= MIN_ATTEMPTS_FOR_EVALUATION:
                if acc >= 75.0:
                    status = "strong"
                    strong_topics.append(f"{r['topic']} ({acc}%)")
                elif acc < 60.0:
                    status = "needs_practice"
                    weak_topics.append(f"{r['topic']} ({acc}%)")
                else:
                    status = "developing"
            else:
                insufficient_data_topics.append(f"{r['topic']} ({att} attempt{'s' if att != 1 else ''})")

            topic_metrics.append({
                "domain": r["domain"],
                "topic": r["topic"],
                "attempts": att,
                "correct": corr,
                "mistakes": int(r["mistakes"]),
                "accuracy": acc,
                "status": status,
            })

        recommendations: List[str] = []
        if strong_topics and weak_topics:
            recommendations.append(
                f"You are performing well in {', '.join(strong_topics[:2])}, but need more practice in {', '.join(weak_topics[:2])}."
            )
        elif weak_topics:
            recommendations.append(
                f"Focus your next practice sessions on {', '.join(weak_topics[:3])} with step-by-step guided examples."
            )
        elif strong_topics:
            recommendations.append(
                f"Strong consistency in {', '.join(strong_topics[:3])}. Try harder-difficulty mixed sets next."
            )
        else:
            recommendations.append(
                f"Not enough evaluated attempts yet (minimum {MIN_ATTEMPTS_FOR_EVALUATION} attempts per topic required) to reliably assess strengths or weaknesses. Complete a few practice problems first."
            )

        return {
            "minimum_attempts_threshold": MIN_ATTEMPTS_FOR_EVALUATION,
            "topic_performance": topic_metrics,
            "strong_topics": strong_topics,
            "weak_topics": weak_topics,
            "insufficient_data_topics": insufficient_data_topics,
            "frequently_asked_topics": [dict(f) for f in freq_rows],
            "recommendations": recommendations,
        }

    def log_inference(
        self,
        *,
        user_id: Optional[str],
        endpoint: str,
        model_name: str,
        model_version: str,
        backend_mode: str,
        fallback_used: bool,
        prompt_chars: int,
        completion_chars: int,
        latency_ms: int,
        status: str = "ok",
        error_message: str = "",
    ) -> str:
        """Persist every inference request/response telemetry event for auditing and SLO tracking."""
        lid = str(uuid.uuid4())
        with self._conn() as con:
            con.execute(
                """
                INSERT INTO ai_inference_logs
                    (id, user_id, endpoint, model_name, model_version, backend_mode,
                     fallback_used, prompt_chars, completion_chars, latency_ms, status, error_message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    lid,
                    user_id,
                    endpoint[:120],
                    model_name[:120],
                    model_version[:80],
                    backend_mode[:60],
                    1 if fallback_used else 0,
                    max(0, int(prompt_chars)),
                    max(0, int(completion_chars)),
                    max(0, int(latency_ms)),
                    status[:40],
                    (error_message or "")[:400],
                ),
            )
        return lid

    def get_inference_stats(self, limit: int = 20) -> Dict[str, Any]:
        """Aggregate inference counts, average latency, fallback rate, and recent telemetry logs."""
        with self._conn() as con:
            agg = con.execute(
                """
                SELECT COUNT(*) AS total_calls,
                       COALESCE(AVG(latency_ms), 0.0) AS avg_latency_ms,
                       COALESCE(SUM(fallback_used), 0) AS fallback_calls,
                       COALESCE(SUM(CASE WHEN status != 'ok' THEN 1 ELSE 0 END), 0) AS error_calls
                FROM ai_inference_logs
                """
            ).fetchone()
            recent = con.execute(
                """
                SELECT id, endpoint, model_name, model_version, backend_mode, fallback_used, latency_ms, status, created_at
                FROM ai_inference_logs
                ORDER BY created_at DESC LIMIT ?
                """,
                (max(1, min(100, int(limit))),),
            ).fetchall()

        total = int(agg["total_calls"]) if agg else 0
        fb = int(agg["fallback_calls"]) if agg else 0
        return {
            "total_calls": total,
            "avg_latency_ms": round(float(agg["avg_latency_ms"]), 2) if agg else 0.0,
            "fallback_calls": fb,
            "fallback_rate": round(fb / total, 4) if total > 0 else 0.0,
            "error_calls": int(agg["error_calls"]) if agg else 0,
            "recent": [dict(r) for r in recent],
        }
