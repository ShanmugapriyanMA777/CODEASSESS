"""
CLI Ingestion pipeline for authorized CodeAssess learning content into `learning_chunks`
(both local SQLite dev store and Supabase PostgreSQL + pgvector when configured).

Usage:
    python -m slm_engine.whiteboard.ingest path/to/approved_content.jsonl
"""

from __future__ import annotations

import json
import pathlib
import sys

from slm_engine.whiteboard.rag_kb import ingest_chunks, seed_whiteboard_knowledge_base


def ingest_jsonl_file(path: pathlib.Path) -> dict:
    items = []
    with open(path, encoding="utf-8") as f:
        for line_no, raw in enumerate(f, start=1):
            raw = raw.strip()
            if not raw:
                continue
            obj = json.loads(raw)
            for req in ("content", "topic", "category"):
                if not obj.get(req):
                    raise ValueError(f"Line {line_no}: missing required field '{req}'")
            items.append(obj)
    return ingest_chunks(items)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps(seed_whiteboard_knowledge_base(), indent=2))
    else:
        res = ingest_jsonl_file(pathlib.Path(sys.argv[1]))
        print(json.dumps(res, indent=2))
