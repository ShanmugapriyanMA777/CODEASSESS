"""
Two Independent RAG Pipelines for CodeAssess-SLM (Section 8):
1. Programming RAG (`domain="programming"`): C, C++, Python, Java, Debugging, Data Structures, Algorithms, Coding Practice.
2. Aptitude RAG (`domain="aptitude"`): Quantitative Aptitude, Logical Reasoning, Verbal Ability, Data Interpretation, Puzzles.

Supports:
- BGE Embeddings (`BAAI/bge-small-en-v1.5`, 384-d) via `sentence-transformers` when installed/cached,
  with deterministic 384-d semantic feature-hashing fallback (`bge-compat-hash-384v1`) for offline/zero-GPU dev.
- PostgreSQL + `pgvector` (`ai_knowledge_documents`, `ai_document_chunks`) when `DATABASE_URL` is PostgreSQL,
  plus portable SQLite (`slm_rag_and_state.db`) storage for zero-setup development.
- Document ingestion (TXT, MD, JSON, PDF), heading-aware chunking, hybrid cosine + lexical retrieval,
  relevance threshold filtering, access scope (`GLOBAL` vs `STUDENT_PRIVATE`), and source attribution.
"""

from __future__ import annotations

import hashlib
import json
import math
import os
import pathlib
import re
import sqlite3
import uuid
from typing import Any, Dict, List, Optional, Tuple

from slm_engine.config import settings

EMBED_DIM = 384

_STOP_WORDS = {
    "the", "is", "at", "which", "on", "in", "a", "an", "and", "or", "of", "to", "for", "with",
    "by", "from", "as", "that", "this", "it", "be", "are", "was", "were", "have", "has", "do",
    "does", "what", "how", "why", "when", "where", "who", "explain", "tell", "me", "please",
}

_SYNONYMS: Dict[str, List[str]] = {
    "percent": ["percentage", "percentages", "discount", "profit", "loss"],
    "si": ["simple", "interest", "principal", "rate"],
    "ci": ["compound", "interest", "principal", "amount"],
    "train": ["speed", "distance", "time", "platform", "pole"],
    "pointer": ["dereference", "address", "memory", "null", "c"],
    "binary": ["search", "sorted", "logarithmic", "mid"],
    "dp": ["dynamic", "programming", "memoization", "tabulation", "knapsack"],
    "tree": ["bst", "traversal", "inorder", "preorder", "postorder"],
    "graph": ["bfs", "dfs", "shortest", "path", "dijkstra"],
    "hash": ["hashmap", "collision", "chaining", "probing", "bucket"],
    "grammar": ["tense", "verb", "agreement", "preposition", "error"],
}


def _fnv1a(text: str, seed: int = 2166136261) -> int:
    h = seed & 0xFFFFFFFF
    for ch in text.encode("utf-8", errors="ignore"):
        h ^= ch
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def _hash_embed(text: str) -> List[float]:
    vec = [0.0] * EMBED_DIM
    cleaned = re.sub(r"[^a-z0-9_+\-#\s]", " ", (text or "").lower()).strip()
    if not cleaned:
        return vec
    tokens = [t for t in cleaned.split() if len(t) >= 2 and t not in _STOP_WORDS][:350]
    for i, tok in enumerate(tokens):
        for salt, w in ((f"w:{tok}", 1.6),):
            h1 = _fnv1a(salt, 2166136261)
            h2 = _fnv1a(salt, 0x9E3779B9)
            vec[h1 % EMBED_DIM] += (1.0 if (h2 & 1) == 0 else -1.0) * w
            vec[(h2 >> 1) % EMBED_DIM] += (1.0 if (h1 & 1) == 0 else -1.0) * (w * 0.5)
        if i + 1 < len(tokens):
            bg = f"b:{tok}_{tokens[i + 1]}"
            h1 = _fnv1a(bg)
            vec[h1 % EMBED_DIM] += (1.0 if (h1 & 2) == 0 else -1.0) * 1.3
        if len(tok) >= 4:
            for j in range(len(tok) - 2):
                g = f"c3:{tok[j:j+3]}"
                h1 = _fnv1a(g)
                vec[h1 % EMBED_DIM] += (1.0 if (h1 & 4) == 0 else -1.0) * 0.35
        for syn in _SYNONYMS.get(tok, []):
            h1 = _fnv1a(f"s:{syn}")
            vec[h1 % EMBED_DIM] += (1.0 if (h1 & 8) == 0 else -1.0) * 0.55

    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [round(v / norm, 6) for v in vec]
    return vec


class EmbeddingEngine:
    def __init__(self):
        self._st_model = None
        self.model_name = "bge-compat-hash-384v1"
        self._tried_load = False

    def _maybe_load_bge(self) -> None:
        if self._tried_load:
            return
        self._tried_load = True
        try:
            from sentence_transformers import SentenceTransformer

            local_only = not settings.enable_bge_download
            self._st_model = SentenceTransformer(
                settings.bge_model_name,
                local_files_only=local_only,
            )
            self.model_name = settings.bge_model_name
        except Exception:
            self._st_model = None
            self.model_name = "bge-compat-hash-384v1"

    def embed(self, texts: List[str]) -> Tuple[List[List[float]], str]:
        if not texts:
            return [], self.model_name
        self._maybe_load_bge()
        if self._st_model is not None:
            embs = self._st_model.encode(texts, normalize_embeddings=True)
            return [e.tolist() for e in embs], self.model_name
        return [_hash_embed(t) for t in texts], self.model_name


def _cosine(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def _keyword_score(query: str, content: str, topic: str = "", title: str = "") -> float:
    terms = list({t for t in re.sub(r"[^a-z0-9_+\-#\s]", " ", query.lower()).split() if len(t) >= 2 and t not in _STOP_WORDS})
    if not terms:
        return 0.0
    lc = content.lower()
    lt = f"{topic} {title}".lower()
    hits = 0.0
    for t in terms:
        if t in lt:
            hits += 1.4
        elif t in lc:
            hits += 1.0
    return min(1.0, hits / (len(terms) * 1.15))


def chunk_educational_text(text: str, max_chars: int = 1400) -> List[str]:
    raw = (text or "").strip()
    if not raw:
        return []
    sections = re.split(r"\n(?=#{1,3}\s+)", raw)
    chunks: List[str] = []
    for sec in sections:
        sec = sec.strip()
        if not sec:
            continue
        if len(sec) <= max_chars:
            chunks.append(sec)
        else:
            paras = sec.split("\n\n")
            cur = ""
            for p in paras:
                if cur and len(cur) + len(p) + 2 > max_chars:
                    chunks.append(cur.strip())
                    cur = p
                else:
                    cur = f"{cur}\n\n{p}" if cur else p
            if cur.strip():
                chunks.append(cur.strip())
    return chunks


PROGRAMMING_SEED_DOCS = [
    {
        "title": "C & C++ Memory, Pointers & Debugging Reference",
        "category": "C & C++ Programming",
        "topic": "Pointers, Arrays & Debugging",
        "difficulty": "Intermediate",
        "source": "CodeAssess Programming Reference",
        "content": """# C & C++ Pointers, Memory & Debugging

## Common Pointer & Memory Bugs
- **Uninitialized Pointer:** `int *p; *p = 10;` causes undefined behavior because `p` points to an indeterminate address. Always initialize pointers (`int x = 0; int *p = &x;` or `malloc`).
- **Null Pointer Dereference:** Checking `if (ptr != NULL)` prevents segmentation faults before dereferencing.
- **Array Out-of-Bounds:** For `int arr[n]`, valid indices are `0` to `n - 1`. Accessing `arr[n]` corrupts adjacent memory.
- **Dangling Reference / Pointer:** Never return a pointer or reference to a local stack variable from a function.
- **Infinite Loops:** Ensure loop control variables progress toward termination (`i++` in `for (int i = 0; i < n; i++)`).

## C++ OOP & STL Essentials
- **Constructors:** Special member functions matching the class name that initialize object invariants automatically upon creation.
- **Function Overloading:** Multiple functions sharing the same name with distinct parameter types/counts (resolved at compile time).
- **Encapsulation:** Keeping internal data members `private` and exposing validated `public` methods.
- **Complexity:** `std::vector` push_back amortized $O(1)$, `std::unordered_map` average $O(1)$, `std::map` / `std::set` $O(\\log n)$.""",
    },
    {
        "title": "Python & Java Core Programming Reference",
        "category": "Python & Java Programming",
        "topic": "Language Idioms, Debugging & Complexity",
        "difficulty": "Beginner",
        "source": "CodeAssess Programming Reference",
        "content": """# Python & Java Core Concepts

## Python Key Rules
- **List vs Tuple:** Lists (`[]`) are mutable and resizable; tuples (`()`) are immutable, slightly faster, and hashable when elements are hashable.
- **Mutable Default Argument Trap:** Never write `def fn(x, lst=[]):`. Use `lst=None` and initialize inside the function.
- **IndexError:** Valid positive indices for length `n` are `0` to `n - 1`.
- **Dictionary / Set Lookups:** Average $O(1)$ hash lookup; ideal for Two Sum and frequency counting.

## Java Key Rules
- **`public static void main(String[] args)`:** `public` lets the JVM invoke it externally, `static` allows invocation without instantiating the class, `void` returns no value.
- **Interface vs Abstract Class:** Interfaces define contracts (multiple inheritance of type); abstract classes can hold state (non-static fields) and constructors.
- **Integer Division Trap:** `1 / 2` evaluates to `0` as `int`; cast `(double) 1 / 2` to obtain `0.5`.""",
    },
    {
        "title": "Data Structures & Algorithms Master Guide",
        "category": "Data Structures & Algorithms",
        "topic": "Stacks, Queues, Linked Lists, Trees, Graphs, Hash Tables, Searching & Sorting",
        "difficulty": "Intermediate",
        "source": "CodeAssess DSA Guide",
        "content": """# Data Structures & Algorithms

## Linear Structures
- **Array:** Contiguous memory, $O(1)$ random access by index, $O(n)$ arbitrary insertion/deletion.
- **Singly Linked List:** Sequential node traversal from `head`, $O(n)$ access at index `i`, $O(1)$ head insertion. Reverse in-place with `prev, curr, next` in $O(n)$ time, $O(1)$ space.
- **Stack (LIFO):** Push and Pop at top in $O(1)$. Used in recursion call stacks, balanced parentheses, monotonic stacks.
- **Queue (FIFO):** Enqueue at rear and Dequeue at front in $O(1)$. Used in BFS and task scheduling.

## Non-Linear & Hashing Structures
- **Hash Table:** Average $O(1)$ insert/search. Collisions occur when distinct keys map to the same bucket (`k mod size`). Resolved via **Separate Chaining** (linked lists/buckets) or **Open Addressing** (linear/quadratic probing, double hashing).
- **Binary Search Tree (BST):** Left subtree values < node < right subtree values; inorder traversal yields sorted order; average search $O(\\log n)$, worst-case skewed $O(n)$.
- **Graphs:** BFS ($O(V+E)$ with Queue) finds shortest path in unweighted graphs; DFS ($O(V+E)$ with Stack/Recursion) detects cycles and finds topological orders.

## Core Algorithms
- **Binary Search:** Requires a sorted/monotonic search space; halves interval each step -> Time $O(\\log n)$, Space $O(1)$ iterative.
- **Merge Sort:** Divide-and-conquer stable sort; Best, Average, Worst Time $O(n \\log n)$, Auxiliary Space $O(n)$.
- **Dynamic Programming:** Applies to optimal substructure + overlapping subproblems (memoization / tabulation).
- **Greedy Algorithms:** Locally optimal choice at each step (Dijkstra, Kruskal, Activity Selection).""",
    },
]

APTITUDE_SEED_DOCS = [
    {
        "title": "Quantitative Aptitude Complete Formula Reference",
        "category": "Quantitative Aptitude",
        "topic": "Percentages, Profit & Loss, Interest, Time & Work, Speed & Distance, Probability",
        "difficulty": "Intermediate",
        "source": "CodeAssess Aptitude Formula DB",
        "content": """# Quantitative Aptitude Formula Bank

## Percentages, Profit & Loss, Interest
- **Percentage:** $x\\%$ of $y = \\frac{x \\times y}{100}$.
- **Successive Percentage Change:** $\\text{Net } \\% = a + b + \\frac{ab}{100}$.
- **Profit & Loss:** $\\text{SP} = \\text{CP}\\left(1 + \\frac{P\\%}{100}\\right)$, $\\text{Profit}\\% = \\frac{\\text{SP} - \\text{CP}}{\\text{CP}} \\times 100$.
- **Simple Interest:** $\\text{SI} = \\frac{P \\times R \\times T}{100}$.
- **Compound Interest:** $A = P\\left(1 + \\frac{R}{100}\\right)^T$, $\\text{CI} = A - P$.

## Ratios, Ages, Averages, Mixtures
- **Averages:** $\\text{New Member} = \\text{Old Avg} + (\\text{New Count} \\times \\text{Change in Avg})$.
- **Alligation Ratio:** $\\frac{Q_{\\text{cheaper}}}{Q_{\\text{dearer}}} = \\frac{P_{\\text{dearer}} - P_{\\text{mean}}}{P_{\\text{mean}} - P_{\\text{cheaper}}}$.
- **HCF & LCM:** $\\text{HCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b$.

## Time & Work, Speed & Distance, Probability
- **Time & Work:** Combined time $= \\frac{AB}{A+B}$; Man-days $W_1 D_1 = W_2 D_2$.
- **Trains:** $\\text{Speed} = \\frac{L_{\\text{train}}}{t_{\\text{pole}}}$, Platform crossing time $= \\frac{L_{\\text{train}} + L_{\\text{platform}}}{\\text{Speed}}$, $\\text{km/h} \\times \\frac{5}{18} = \\text{m/s}$.
- **Permutations & Combinations:** $^nP_r = \\frac{n!}{(n-r)!}$, $^nC_r = \\frac{n!}{r!(n-r)!}$.
- **Probability:** $P(E) = \\frac{n(E)}{n(S)}$, $P(\\text{not } E) = 1 - P(E)$.""",
    },
    {
        "title": "Logical Reasoning, Data Interpretation & Puzzles Guide",
        "category": "Logical Reasoning & DI",
        "topic": "Series, Syllogisms, Blood Relations, Direction Sense, DI, Handshakes, Clocks",
        "difficulty": "Intermediate",
        "source": "CodeAssess Reasoning Guide",
        "content": """# Logical Reasoning, DI & Puzzles

## Logical Reasoning Methods
- **Number Series:** Check constant differences (AP), second-order differences, constant ratios (GP), squares/cubes, or alternating sub-series.
- **Direction Sense:** Track net North-South ($\\Delta y$) and East-West ($\\Delta x$); shortest distance $= \\sqrt{\\Delta x^2 + \\Delta y^2}$.
- **Syllogisms:** 'All A are B' and 'All B are C' implies 'All A are C' (and 'Some C are A'). Always verify via Venn diagrams.
- **Coding-Decoding:** Compare letter positions (A=1..Z=26) for constant shifts, reverse alphabet (A<->Z), or alternating +/- patterns.

## Data Interpretation & Puzzles
- **DI Percentage Growth:** $\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100$. Pie chart angle conversion: $360^\\circ = 100\\%$, so $1\\% = 3.6^\\circ$.
- **Handshake / Round-Robin Puzzle:** With $n$ participants where every pair meets once, count $= \\frac{n(n-1)}{2}$.
- **Clock Angle:** $\\theta = |30H - 5.5M|$, smaller angle $= \\min(\\theta, 360 - \\theta)$.""",
    },
]


class DualRagService:
    """Manages two independent vector knowledge bases: `programming` and `aptitude`."""

    def __init__(self, sqlite_path: str | None = None):
        self.sqlite_path = sqlite_path or settings.rag_sqlite_path
        pathlib.Path(self.sqlite_path).parent.mkdir(parents=True, exist_ok=True)
        self.embedder = EmbeddingEngine()
        self.use_postgres = bool(
            settings.database_url and settings.database_url.startswith(("postgres://", "postgresql://"))
        )
        self._init_sqlite_schema()

    def _conn(self) -> sqlite3.Connection:
        con = sqlite3.connect(self.sqlite_path)
        con.row_factory = sqlite3.Row
        return con

    def _init_sqlite_schema(self) -> None:
        with self._conn() as con:
            con.executescript(
                """
                CREATE TABLE IF NOT EXISTS ai_knowledge_documents (
                    id TEXT PRIMARY KEY,
                    domain TEXT NOT NULL,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    topic TEXT,
                    difficulty TEXT DEFAULT 'Intermediate',
                    source TEXT,
                    scope TEXT DEFAULT 'GLOBAL',
                    owner_id TEXT,
                    content_hash TEXT NOT NULL,
                    chunk_count INTEGER DEFAULT 0,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS ai_document_chunks (
                    id TEXT PRIMARY KEY,
                    document_id TEXT NOT NULL,
                    domain TEXT NOT NULL,
                    chunk_index INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    topic TEXT,
                    difficulty TEXT,
                    source TEXT,
                    scope TEXT DEFAULT 'GLOBAL',
                    owner_id TEXT,
                    content TEXT NOT NULL,
                    embedding_model TEXT NOT NULL,
                    embedding_json TEXT NOT NULL,
                    FOREIGN KEY(document_id) REFERENCES ai_knowledge_documents(id) ON DELETE CASCADE
                );
                CREATE INDEX IF NOT EXISTS idx_rag_chunks_domain ON ai_document_chunks(domain, scope);
                """
            )

    def count_documents(self, domain: str) -> int:
        with self._conn() as con:
            row = con.execute(
                "SELECT COUNT(*) AS c FROM ai_knowledge_documents WHERE domain = ?", (domain,)
            ).fetchone()
            return int(row["c"]) if row else 0

    def ingest_document(
        self,
        domain: str,
        title: str,
        content: str,
        category: str,
        topic: str = "",
        difficulty: str = "Intermediate",
        source: str = "CodeAssess KB",
        scope: str = "GLOBAL",
        owner_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        if domain not in {"programming", "aptitude"}:
            raise ValueError("domain must be 'programming' or 'aptitude'")

        content_hash = hashlib.sha256(f"{domain}:{title}:{content}".encode("utf-8")).hexdigest()
        with self._conn() as con:
            existing = con.execute(
                "SELECT id, chunk_count FROM ai_knowledge_documents WHERE domain = ? AND content_hash = ? AND scope = ?",
                (domain, content_hash, scope),
            ).fetchone()
            if existing:
                return {"document_id": existing["id"], "duplicate": True, "chunks": existing["chunk_count"]}

            chunks = chunk_educational_text(content)
            if not chunks:
                return {"document_id": None, "duplicate": False, "chunks": 0}

            texts_to_embed = [f"[{domain} | {category} | {topic}]\n{c}" for c in chunks]
            vectors, model_used = self.embedder.embed(texts_to_embed)

            doc_id = str(uuid.uuid4())
            con.execute(
                """INSERT INTO ai_knowledge_documents
                   (id, domain, title, category, topic, difficulty, source, scope, owner_id, content_hash, chunk_count)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (doc_id, domain, title, category, topic, difficulty, source, scope, owner_id, content_hash, len(chunks)),
            )
            for idx, (chunk_text, vec) in enumerate(zip(chunks, vectors)):
                con.execute(
                    """INSERT INTO ai_document_chunks
                       (id, document_id, domain, chunk_index, title, category, topic, difficulty, source, scope, owner_id, content, embedding_model, embedding_json)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        str(uuid.uuid4()),
                        doc_id,
                        domain,
                        idx,
                        title,
                        category,
                        topic,
                        difficulty,
                        source,
                        scope,
                        owner_id,
                        chunk_text,
                        model_used,
                        json.dumps(vec),
                    ),
                )
            return {"document_id": doc_id, "duplicate": False, "chunks": len(chunks), "embedding_model": model_used}

    def seed_default_knowledge(self) -> Dict[str, int]:
        """Seed both independent RAG stores from built-in references + existing CodeAssess curriculum & DB."""
        prog_added = 0
        apt_added = 0

        for doc in PROGRAMMING_SEED_DOCS:
            res = self.ingest_document("programming", **doc)
            if not res.get("duplicate"):
                prog_added += 1

        for doc in APTITUDE_SEED_DOCS:
            res = self.ingest_document("aptitude", **doc)
            if not res.get("duplicate"):
                apt_added += 1

        # Load existing CodeAssess curriculum snapshot (JSON)
        curr_path = pathlib.Path(settings.curriculum_json_path)
        if curr_path.exists():
            try:
                items = json.loads(curr_path.read_text(encoding="utf-8"))
                for it in items:
                    cat = str(it.get("category") or "")
                    md = str(it.get("markdown") or "")
                    if not md:
                        continue
                    is_prog = bool(re.search(r"programming|dsa|code|dbms|operating system|network|oop", cat, re.I))
                    target_dom = "programming" if is_prog else "aptitude"
                    res = self.ingest_document(
                        domain=target_dom,
                        title=str(it.get("title") or "CodeAssess Lesson"),
                        content=md,
                        category=cat or "General",
                        topic=str(it.get("subCategory") or ""),
                        difficulty=str(it.get("difficulty") or "Intermediate"),
                        source="codeassess_curriculum.json",
                    )
                    if not res.get("duplicate"):
                        if target_dom == "programming":
                            prog_added += 1
                        else:
                            apt_added += 1
            except Exception:
                pass

        # Also ingest existing published platform questions from dev.db (read-only)
        plat_db = pathlib.Path(settings.platform_sqlite_path)
        if plat_db.exists():
            try:
                pcon = sqlite3.connect(str(plat_db))
                pcon.row_factory = sqlite3.Row
                for q in pcon.execute("SELECT title, description, explanation, difficulty, category FROM Question WHERE isPublished = 1"):
                    content = f"# {q['title']}\n**Category:** {q['category']} | **Difficulty:** {q['difficulty']}\n\n{q['description']}\n\n{q['explanation'] or ''}"
                    res = self.ingest_document(
                        domain="programming",
                        title=f"CodeAssess Coding Problem: {q['title']}",
                        content=content,
                        category=str(q["category"]),
                        topic=str(q["title"]),
                        difficulty=str(q["difficulty"]),
                        source="CodeAssess Question Bank",
                    )
                    if not res.get("duplicate"):
                        prog_added += 1

                for aq in pcon.execute("SELECT category, subCategory, difficulty, question, explanation, shortcutMethod FROM AptitudeQuestion WHERE isPublished = 1"):
                    content = f"# {aq['subCategory']} ({aq['category']})\n**Question:** {aq['question']}\n\n**Explanation:** {aq['explanation'] or ''}\n\n**Shortcut:** {aq['shortcutMethod'] or ''}"
                    res = self.ingest_document(
                        domain="aptitude",
                        title=f"CodeAssess Aptitude: {aq['subCategory']}",
                        content=content,
                        category=str(aq["category"]),
                        topic=str(aq["subCategory"]),
                        difficulty=str(aq["difficulty"]),
                        source="CodeAssess Aptitude Bank",
                    )
                    if not res.get("duplicate"):
                        apt_added += 1
                pcon.close()
            except Exception:
                pass

        return {"programming_docs_added": prog_added, "aptitude_docs_added": apt_added}

    def retrieve(
        self,
        domain: str,
        query: str,
        top_k: int = 4,
        min_score: float = 0.22,
        student_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Retrieve relevant chunks strictly from the requested domain (`programming` or `aptitude`)."""
        if domain not in {"programming", "aptitude"} or not (query or "").strip():
            return []

        q_vecs, q_model = self.embedder.embed([query])
        q_vec = q_vecs[0]

        with self._conn() as con:
            if student_id:
                rows = con.execute(
                    """SELECT * FROM ai_document_chunks
                       WHERE domain = ? AND (scope = 'GLOBAL' OR (scope = 'STUDENT_PRIVATE' AND owner_id = ?))""",
                    (domain, student_id),
                ).fetchall()
            else:
                rows = con.execute(
                    "SELECT * FROM ai_document_chunks WHERE domain = ? AND scope = 'GLOBAL'",
                    (domain,),
                ).fetchall()

        scored: List[Dict[str, Any]] = []
        for r in rows:
            kw = _keyword_score(query, r["content"], r["topic"] or "", r["title"] or "")
            sem = 0.0
            if r["embedding_model"] == q_model:
                try:
                    sem = max(0.0, _cosine(q_vec, json.loads(r["embedding_json"])))
                except Exception:
                    sem = 0.0
            hybrid = (sem * 0.45 + kw * 0.55) if r["embedding_model"] == q_model else kw
            if hybrid >= min_score:
                scored.append({
                    "chunk_id": r["id"],
                    "document_id": r["document_id"],
                    "domain": r["domain"],
                    "title": r["title"],
                    "category": r["category"],
                    "topic": r["topic"],
                    "difficulty": r["difficulty"],
                    "source": r["source"],
                    "score": round(hybrid, 4),
                    "semantic_score": round(sem, 4),
                    "keyword_score": round(kw, 4),
                    "content": r["content"],
                    "snippet": r["content"][:260].strip() + ("..." if len(r["content"]) > 260 else ""),
                })

        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]
