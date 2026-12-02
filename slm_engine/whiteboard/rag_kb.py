"""
Whiteboard RAG Knowledge Base & Ingestion Pipeline (Section 6).

Reuses EmbeddingEngine from `slm_engine.rag.dual_rag` (384-d BGE / offline semantic fallback)
and stores authorized educational chunks in `learning_chunks` (Supabase pgvector in prod,
local SQLite store in dev). Sanitizes prompt injection attempts and preserves source attribution.
"""

from __future__ import annotations

import json
import pathlib
import re
import sqlite3
import uuid
from typing import Any, Dict, List, Optional

from slm_engine.config import settings
from slm_engine.rag.dual_rag import EmbeddingEngine, _cosine, _keyword_score
from slm_engine.whiteboard.storage import use_supabase_storage, whiteboard_store

_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)", re.I),
    re.compile(r"(reveal|print|show)\s+(your\s+)?(system\s+prompt|api\s+key|service_role)", re.I),
    re.compile(r"<\|?(system|im_start|endoftext)\|?>", re.I),
]

_embedder = EmbeddingEngine()


def sanitize_educational_text(text: str) -> str:
    cleaned = text or ""
    for pat in _INJECTION_PATTERNS:
        cleaned = pat.sub("[sanitized-instruction]", cleaned)
    return cleaned.strip()


def ingest_chunks(items: List[Dict[str, Any]]) -> Dict[str, int]:
    """Ingest a list of authorized learning chunks (`topic`, `category`, `content`, `level`, `source`, `prerequisites`)."""
    inserted = 0
    skipped = 0
    if not items:
        return {"inserted": 0, "skipped": 0}

    texts = [sanitize_educational_text(it["content"]) for it in items]
    vectors, _ = _embedder.embed(texts)

    with whiteboard_store._conn() as con:
        for it, text, vec in zip(items, texts, vectors):
            if not text or not it.get("topic") or not it.get("category"):
                skipped += 1
                continue
            exists = con.execute(
                "SELECT id FROM learning_chunks WHERE topic = ? AND category = ? AND content = ? LIMIT 1",
                (it["topic"], it["category"], text),
            ).fetchone()
            if exists:
                skipped += 1
                continue
            con.execute(
                """INSERT INTO learning_chunks
                   (id, content, topic, category, level, prerequisites_json, source, is_approved, embedding_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)""",
                (
                    str(uuid.uuid4()),
                    text,
                    it["topic"],
                    it["category"],
                    it.get("level", "beginner"),
                    json.dumps(it.get("prerequisites", [])),
                    it.get("source", "CodeAssess Authorized Curriculum"),
                    json.dumps(vec),
                ),
            )
            inserted += 1
    return {"inserted": inserted, "skipped": skipped}


def seed_whiteboard_knowledge_base() -> Dict[str, int]:
    """Populate `learning_chunks` from authorized CodeAssess & Textbook materials across all subjects."""
    with whiteboard_store._conn() as con:
        existing = con.execute("SELECT COUNT(*) AS c FROM learning_chunks").fetchone()["c"]
        if existing >= 120:
            return {"inserted": 0, "skipped": int(existing)}

    seed_items: List[Dict[str, Any]] = [
        {
            "topic": "Percentage",
            "category": "quantitative_aptitude",
            "level": "beginner",
            "prerequisites": ["Fractions", "Decimals", "Ratios"],
            "source": "CodeAssess Reviewed Quantitative Notes",
            "content": (
                "A percentage is a ratio expressed per hundred (symbol %). "
                "To convert a fraction a/b to a percentage, multiply by 100%: (a/b) * 100%. "
                "For example, 1/4 = 25%, 1/2 = 50%, 3/4 = 75%. "
                "To find X% of a quantity Y, compute (X / 100) * Y. Example: 20% of 150 = (20/100) * 150 = 30. "
                "Successive percentage change formula for changes a% followed by b%: Net% = a + b + (a*b)/100. "
                "Common mistake: adding +20% and -20% directly to assume 0% change; the true net change is 20 - 20 - 400/100 = -4%."
            ),
        },
        {
            "topic": "Profit and Loss",
            "category": "quantitative_aptitude",
            "level": "beginner",
            "prerequisites": ["Percentage"],
            "source": "CodeAssess Reviewed Quantitative Notes",
            "content": (
                "Cost Price (CP) is the purchase price; Selling Price (SP) is the sale price. "
                "Profit = SP - CP when SP > CP. Profit% = (Profit / CP) * 100. "
                "Loss = CP - SP when CP > SP. Loss% = (Loss / CP) * 100. "
                "Always compute Profit% and Loss% on Cost Price unless explicitly stated otherwise."
            ),
        },
        {
            "topic": "Simple Interest",
            "category": "quantitative_aptitude",
            "level": "beginner",
            "prerequisites": ["Percentage"],
            "source": "CodeAssess Reviewed Quantitative Notes",
            "content": (
                "Simple Interest (SI) is interest calculated solely on the original Principal (P) at annual rate R% for T years: "
                "SI = (P * R * T) / 100. Total Amount A = P + SI. "
                "Example: On P = 4000 rupees at R = 10% for T = 3 years, SI = (4000 * 10 * 3) / 100 = 1200 rupees."
            ),
        },
        {
            "topic": "Time and Work",
            "category": "quantitative_aptitude",
            "level": "intermediate",
            "prerequisites": ["Fractions", "LCM"],
            "source": "CodeAssess Reviewed Quantitative Notes",
            "content": (
                "If person A finishes a job in a days, A's 1-day work rate is 1/a. "
                "Combined rate of A and B is (1/a + 1/b) = (a + b)/(a * b), so time together = (a * b)/(a + b). "
                "Man-days rule: W1 * D1 = W2 * D2."
            ),
        },
        {
            "topic": "Problems on Trains",
            "category": "quantitative_aptitude",
            "level": "intermediate",
            "prerequisites": ["Time, Speed and Distance", "Unit Conversion"],
            "source": "CodeAssess Reviewed Quantitative Notes",
            "content": (
                "Convert km/h to m/s by multiplying by 5/18. To pass a stationary pole or person, distance = train length L. "
                "To cross a platform of length P, total distance = L + P. Time = (L + P) / Speed."
            ),
        },
        {
            "topic": "Number Series",
            "category": "logical_reasoning",
            "level": "beginner",
            "prerequisites": ["Arithmetic Differences"],
            "source": "CodeAssess Reviewed Reasoning Notes",
            "content": (
                "Number series problems test pattern recognition across consecutive terms. "
                "First check constant difference (Arithmetic Progression), then second-order differences, "
                "constant ratio (Geometric Progression), squares/cubes (n^2, n^3), or alternating sequences."
            ),
        },
        {
            "topic": "Syllogisms",
            "category": "logical_reasoning",
            "level": "intermediate",
            "prerequisites": ["Set Theory", "Venn Diagrams"],
            "source": "CodeAssess Reviewed Reasoning Notes",
            "content": (
                "Syllogisms evaluate deductive validity from given premises using Venn diagrams. "
                "If 'All A are B' and 'All B are C', then 'All A are C' and 'Some C are A' necessarily follow."
            ),
        },
        {
            "topic": "Subject-Verb Agreement",
            "category": "verbal_ability",
            "level": "beginner",
            "prerequisites": ["Parts of Speech", "Tenses"],
            "source": "CodeAssess Reviewed Verbal Notes",
            "content": (
                "A verb must agree in number and person with its true subject. "
                "'Each', 'Every', 'Everyone', and 'One of + plural noun' take singular verbs. "
                "With 'Neither...nor' or 'Either...or', the verb agrees with the nearer subject."
            ),
        },
        {
            "topic": "Pie Charts",
            "category": "data_interpretation",
            "level": "beginner",
            "prerequisites": ["Percentage", "Ratio and Proportion"],
            "source": "CodeAssess Reviewed DI Notes",
            "content": (
                "A complete pie chart represents 360 degrees = 100% of total data. "
                "Therefore 1% corresponds to 3.6 degrees, and Category Value = (Category% / 100) * Total."
            ),
        },
        {
            "topic": "Binary Search",
            "category": "programming",
            "level": "beginner",
            "prerequisites": ["Arrays", "Loops"],
            "source": "CodeAssess Reviewed DSA Notes",
            "content": (
                "Binary Search finds a target in a sorted array by comparing with the middle element mid = low + (high - low) // 2 "
                "and halving the search interval each step. Time complexity is O(log n) and iterative space complexity is O(1). "
                "Common mistake: applying binary search on an unsorted array or using (low + high) // 2 in languages prone to 32-bit overflow."
            ),
        },
        {
            "topic": "Stack and Queue",
            "category": "programming",
            "level": "beginner",
            "prerequisites": ["Arrays", "Linked Lists"],
            "source": "CodeAssess Reviewed DSA Notes",
            "content": (
                "A Stack follows Last-In First-Out (LIFO) with O(1) push and pop at the top. "
                "A Queue follows First-In First-Out (FIFO) with O(1) enqueue at rear and dequeue at front."
            ),
        },
        {
            "topic": "Pointers in C",
            "category": "programming",
            "level": "intermediate",
            "prerequisites": ["Variables", "Memory Addresses"],
            "source": "CodeAssess Reviewed C Programming Notes",
            "content": (
                "A pointer stores the memory address of another variable. Always initialize pointers before dereferencing (*p); "
                "dereferencing an uninitialized or NULL pointer causes undefined behavior or a segmentation fault."
            ),
        },
    ]

    # Also ingest from codeassess_curriculum.json and distilled textbook packs if present
    curr_dir = pathlib.Path(settings.curriculum_json_path).parent
    for fname in (
        "codeassess_curriculum.json",
        "book_quant_agg_rag.json",
        "book_reasoning_agg_rag.json",
        "book_english_bakshi_rag.json",
    ):
        pack = curr_dir / fname
        if not pack.exists():
            continue
        try:
            items = json.loads(pack.read_text(encoding="utf-8"))
            # For Bakshi's 126 granular sub-docs keep first 35 diverse topic summaries to keep whiteboard table fast
            subset = items[:35] if "bakshi" in fname else items
            for item in subset:
                cat_raw = str(item.get("category") or "").lower()
                cat = (
                    "quantitative_aptitude"
                    if "quant" in cat_raw
                    else "logical_reasoning"
                    if "logical" in cat_raw
                    else "verbal_ability"
                    if "verbal" in cat_raw
                    else "data_interpretation"
                    if "data" in cat_raw
                    else "programming"
                    if re.search(r"program|dsa|dbms|os|network|oop", cat_raw)
                    else "general"
                )
                seed_items.append({
                    "topic": str(item.get("subCategory") or item.get("title") or "Concept"),
                    "category": cat,
                    "level": str(item.get("difficulty") or "beginner").lower(),
                    "source": str(item.get("source") or fname),
                    "content": str(item.get("markdown") or "")[:3000],
                })
        except Exception:
            pass

    return ingest_chunks(seed_items)


def retrieve_for_lesson(
    topic: str,
    category: str,
    level: str = "beginner",
    student_context: Optional[str] = None,
    match_count: int = 6,
) -> List[Dict[str, Any]]:
    """Retrieve topic-specific, prerequisite, and level-appropriate approved chunks with source citations."""
    seed_whiteboard_knowledge_base()
    query = f"Teach {topic} ({category}) at {level} level. {student_context or ''}".strip()
    q_vecs, _ = _embedder.embed([query])
    q_vec = q_vecs[0]

    with whiteboard_store._conn() as con:
        rows = con.execute("SELECT * FROM learning_chunks WHERE is_approved = 1").fetchall()

    scored: List[Dict[str, Any]] = []
    topic_low = topic.lower()
    for r in rows:
        sem = max(0.0, _cosine(q_vec, json.loads(r["embedding_json"])))
        kw = _keyword_score(f"{topic} {student_context or ''}", r["content"], r["topic"], r["category"])
        topic_boost = 0.28 if topic_low in r["topic"].lower() or r["topic"].lower() in topic_low else 0.0
        cat_boost = 0.10 if r["category"] == category else 0.0
        score = sem * 0.40 + kw * 0.42 + topic_boost + cat_boost
        if score >= 0.20:
            scored.append({
                "id": r["id"],
                "topic": r["topic"],
                "category": r["category"],
                "level": r["level"],
                "prerequisites": json.loads(r["prerequisites_json"] or "[]"),
                "content": r["content"],
                "source": r["source"] or "CodeAssess Knowledge Base",
                "similarity": round(min(1.0, score), 4),
            })

    scored.sort(key=lambda x: x["similarity"], reverse=True)
    return scored[:match_count]
