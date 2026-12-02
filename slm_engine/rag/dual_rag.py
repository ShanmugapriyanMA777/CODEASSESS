"""
Two Independent High-Efficiency RAG Pipelines for CodeAssess-SLM (Programming KB & Aptitude KB).

1. Programming RAG (`domain="programming"`): C, C++, Python, Java, Debugging, Data Structures, Algorithms, Core CS.
2. Aptitude RAG (`domain="aptitude"`): Quantitative Aptitude (R.S. Aggarwal), Logical Reasoning (R.S. Aggarwal + 24SD311),
   Verbal Ability & Grammar (S.P. Bakshi), Data Interpretation, and Puzzles.

Efficiency & Retrieval Upgrades:
- Book-Trained Dense Semantic Embeddings (`book-lsi-hash-384v2`: 256-d Book-Trained TF-IDF+SVD + 128-d Morphological Hash,
  or `BAAI/bge-small-en-v1.5` when enabled/cached locally) computed purely in vectorized NumPy (< 1 ms per query).
- SQLite FTS5 Inverted Index (`ai_document_chunks_fts` with `porter unicode61` stemmer & BM25) for sub-millisecond candidate recall.
- In-Memory Float32 Matrix Cosine Similarity (`E @ q`) eliminating per-query JSON deserialization loops.
- 3-Signal Reciprocal Rank Fusion (RRF k=60) + Header Alignment + Term Proximity + Noise Gate + Content Deduplication.
"""

from __future__ import annotations

import hashlib
import json
import math
import os
import pathlib
import re
import sqlite3
import threading
import uuid
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

from slm_engine.config import ROOT_DIR, settings

EMBED_DIM = 384
RRF_K = 60

_STOP_WORDS = {
    "the", "is", "at", "which", "on", "in", "a", "an", "and", "or", "of", "to", "for", "with",
    "by", "from", "as", "that", "this", "it", "be", "are", "was", "were", "have", "has", "do",
    "does", "did", "what", "how", "why", "when", "where", "who", "explain", "tell", "me", "please",
    "about", "give", "using", "between", "into", "show", "find",
}

_SYNONYMS: Dict[str, List[str]] = {
    "percent": ["percentage", "percentages", "discount", "profit", "loss", "fraction"],
    "percentage": ["percent", "percentages", "discount", "successive", "base"],
    "si": ["simple", "interest", "principal", "rate"],
    "ci": ["compound", "interest", "principal", "amount"],
    "profit": ["gain", "selling", "cost", "marked", "discount"],
    "discount": ["marked", "selling", "price", "successive"],
    "train": ["speed", "distance", "time", "platform", "pole", "relative"],
    "boat": ["boats", "stream", "downstream", "upstream", "still"],
    "work": ["efficiency", "days", "pipes", "cisterns"],
    "mixture": ["alligation", "ratio", "mean", "cheaper", "dearer"],
    "alligation": ["mixture", "ratio", "mean"],
    "log": ["logarithm", "logarithms", "base", "exponent"],
    "logarithm": ["logarithms", "log", "exponent", "base"],
    "permutation": ["permutations", "combination", "factorial", "arrangement"],
    "combination": ["combinations", "selection", "ncr"],
    "clock": ["clocks", "angle", "hour", "minute"],
    "syllogism": ["venn", "deductive", "statement", "conclusion", "all", "some"],
    "blood": ["relation", "relations", "family", "father", "mother", "uncle"],
    "direction": ["directional", "north", "south", "east", "west", "pythagoras"],
    "series": ["sequence", "progression", "difference", "missing"],
    "coding": ["decoding", "cipher", "ejoty", "shift"],
    "tense": ["tenses", "present", "past", "future", "perfect", "continuous"],
    "voice": ["active", "passive", "participle", "object"],
    "narration": ["direct", "indirect", "speech", "reported"],
    "grammar": ["tense", "verb", "agreement", "preposition", "error", "sva", "voice", "clause"],
    "idiom": ["idioms", "phrases", "phrasal", "meaning"],
    "phrasal": ["verb", "preposition", "idiom"],
    "preposition": ["prepositions", "fixed", "usage", "phrasal"],
    "synonym": ["synonyms", "antonym", "vocabulary", "meaning"],
    "antonym": ["antonyms", "opposite", "synonym", "vocabulary"],
    "pointer": ["dereference", "address", "memory", "null", "c"],
    "binary": ["search", "sorted", "logarithmic", "mid"],
    "dp": ["dynamic", "programming", "memoization", "tabulation", "knapsack"],
    "tree": ["bst", "traversal", "inorder", "preorder", "postorder"],
    "graph": ["bfs", "dfs", "shortest", "path", "dijkstra"],
    "hash": ["hashmap", "collision", "chaining", "probing", "bucket"],
    "dbms": ["normalization", "acid", "1nf", "2nf", "3nf", "bcnf", "sql"],
    "deadlock": ["coffman", "mutual", "exclusion", "circular", "banker"],
}


def _fnv1a(text: str, seed: int = 2166136261) -> int:
    h = seed & 0xFFFFFFFF
    for ch in text.encode("utf-8", errors="ignore"):
        h ^= ch
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def _hash_embed(text: str, dim: int = EMBED_DIM) -> List[float]:
    vec = np.zeros(dim, dtype=np.float32)
    cleaned = re.sub(r"[^a-z0-9_+\-#\s]", " ", (text or "").lower()).strip()
    if not cleaned:
        return vec.tolist()
    tokens = [t for t in cleaned.split() if len(t) >= 2 and t not in _STOP_WORDS][:350]
    for i, tok in enumerate(tokens):
        h1 = _fnv1a(f"w:{tok}", 2166136261)
        h2 = _fnv1a(f"w:{tok}", 0x9E3779B9)
        vec[h1 % dim] += (1.0 if (h2 & 1) == 0 else -1.0) * 1.6
        vec[(h2 >> 1) % dim] += (1.0 if (h1 & 1) == 0 else -1.0) * 0.8
        if i + 1 < len(tokens):
            bg = f"b:{tok}_{tokens[i + 1]}"
            hb = _fnv1a(bg)
            vec[hb % dim] += (1.0 if (hb & 2) == 0 else -1.0) * 1.3
        if len(tok) >= 4:
            for j in range(len(tok) - 2):
                hg = _fnv1a(f"c3:{tok[j:j+3]}")
                vec[hg % dim] += (1.0 if (hg & 4) == 0 else -1.0) * 0.35
        for syn in _SYNONYMS.get(tok, []):
            hs = _fnv1a(f"s:{syn}")
            vec[hs % dim] += (1.0 if (hs & 8) == 0 else -1.0) * 0.55

    norm = float(np.linalg.norm(vec))
    if norm > 0.0:
        vec /= norm
    return np.round(vec, 6).tolist()


class _BookLsiProjector:
    """Fast pure-NumPy 256-d Book-Trained TF-IDF + SVD semantic encoder."""

    def __init__(self, artifact_path: pathlib.Path):
        self.ready = False
        self.vocab: Dict[str, int] = {}
        self.idf: np.ndarray | None = None
        self.proj_T: np.ndarray | None = None  # shape (V, 256)
        self.lsi_dim = 256
        if artifact_path.exists():
            try:
                data = np.load(str(artifact_path), allow_pickle=True)
                terms = data["vocab_terms"].tolist()
                self.vocab = {str(t): idx for idx, t in enumerate(terms)}
                self.idf = data["idf"].astype(np.float32)
                self.proj_T = data["proj_T"].astype(np.float32)
                self.lsi_dim = int(self.proj_T.shape[1])
                self.ready = True
            except Exception:
                self.ready = False

    def encode_batch(self, texts: List[str]) -> np.ndarray:
        """Return L2-normalized [N, 384] matrix combining 256-d Book-LSI + 128-d Morphological Hash."""
        n = len(texts)
        out = np.zeros((n, EMBED_DIM), dtype=np.float32)
        if not self.ready or self.idf is None or self.proj_T is None:
            for i, txt in enumerate(texts):
                out[i] = np.array(_hash_embed(txt, EMBED_DIM), dtype=np.float32)
            return out

        hash_dim = EMBED_DIM - self.lsi_dim
        lsi_mat = np.zeros((n, self.lsi_dim), dtype=np.float32)
        hash_mat = np.zeros((n, hash_dim), dtype=np.float32)

        for i, raw in enumerate(texts):
            tokens = re.findall(r"[a-zA-Z0-9_+\-#]{2,}", (raw or "").lower())[:450]
            if not tokens:
                continue
            tf_counts: Dict[int, int] = {}
            for j, tok in enumerate(tokens):
                col = self.vocab.get(tok)
                if col is not None:
                    tf_counts[col] = tf_counts.get(col, 0) + 1
                if j + 1 < len(tokens):
                    bg_col = self.vocab.get(f"{tok} {tokens[j + 1]}")
                    if bg_col is not None:
                        tf_counts[bg_col] = tf_counts.get(bg_col, 0) + 1

            if tf_counts:
                cols = np.fromiter(tf_counts.keys(), dtype=np.int32)
                cnts = np.fromiter(tf_counts.values(), dtype=np.float32)
                weights = (1.0 + np.log(cnts)) * self.idf[cols]
                w_norm = float(np.linalg.norm(weights))
                if w_norm > 0.0:
                    weights /= w_norm
                lsi_vec = weights @ self.proj_T[cols]
                ln = float(np.linalg.norm(lsi_vec))
                if ln > 0.0:
                    lsi_mat[i] = lsi_vec / ln

            if hash_dim > 0:
                hv = np.array(_hash_embed(raw, hash_dim), dtype=np.float32)
                hash_mat[i] = hv

        # Concatenate weighted 256-d Book-LSI (0.82) + 128-d Hash (0.18) -> 384-d unit vector
        out[:, : self.lsi_dim] = lsi_mat * 0.88
        if hash_dim > 0:
            out[:, self.lsi_dim :] = hash_mat * 0.47
        norms = np.linalg.norm(out, axis=1, keepdims=True)
        norms[norms == 0.0] = 1.0
        out /= norms
        return out


class EmbeddingEngine:
    def __init__(self):
        self._st_model = None
        self._lsi = _BookLsiProjector(ROOT_DIR / "slm_engine" / "data" / "book_lsi_256.npz")
        self.model_name = "book-lsi-hash-384v2" if self._lsi.ready else "bge-compat-hash-384v1"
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
            self.model_name = "book-lsi-hash-384v2" if self._lsi.ready else "bge-compat-hash-384v1"

    def embed(self, texts: List[str]) -> Tuple[List[List[float]], str]:
        if not texts:
            return [], self.model_name
        self._maybe_load_bge()
        if self._st_model is not None:
            embs = self._st_model.encode(texts, normalize_embeddings=True)
            return [e.tolist() for e in embs], self.model_name
        if self._lsi.ready:
            mat = self._lsi.encode_batch(texts)
            return np.round(mat, 6).tolist(), self.model_name
        return [_hash_embed(t) for t in texts], self.model_name


def _cosine(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    va = np.asarray(a, dtype=np.float32)
    vb = np.asarray(b, dtype=np.float32)
    na = float(np.linalg.norm(va))
    nb = float(np.linalg.norm(vb))
    return float(np.dot(va, vb) / (na * nb)) if na > 0.0 and nb > 0.0 else 0.0


def _keyword_score(query: str, content: str, topic: str = "", title: str = "") -> float:
    terms = list({t for t in re.sub(r"[^a-z0-9_+\-#\s]", " ", query.lower()).split() if len(t) >= 2 and t not in _STOP_WORDS})
    if not terms:
        return 0.0
    lc = content.lower()
    lt = f"{topic} {title}".lower()
    hits = 0.0
    expanded_hits = 0.0
    for t in terms:
        if t in lt:
            hits += 1.45
        elif t in lc:
            hits += 1.0
        else:
            syns = _SYNONYMS.get(t, [])
            if any(s in lt or s in lc for s in syns):
                expanded_hits += 0.45
    return min(1.0, (hits + expanded_hits) / (len(terms) * 1.15))


def chunk_educational_text(text: str, max_chars: int = 1350) -> List[str]:
    raw = re.sub(r"(?m)^\s*---+\s*$", "", (text or "").replace("\r\n", "\n")).strip()
    if not raw:
        return []
    sections = re.split(r"\n(?=#{1,3}\s+)", raw)
    merged_sections: List[str] = []
    pending_header = ""
    for sec in sections:
        sec = sec.strip()
        if not sec:
            continue
        combined_sec = f"{pending_header}\n\n{sec}" if pending_header else sec
        body_only = re.sub(r"(?m)^#{1,4}\s+.*$", "", combined_sec).strip()
        if len(body_only) < 60:
            pending_header = combined_sec
            continue
        pending_header = ""
        merged_sections.append(combined_sec)
    if pending_header:
        if merged_sections:
            merged_sections[-1] = f"{merged_sections[-1]}\n\n{pending_header}"
        else:
            merged_sections.append(pending_header)

    chunks: List[str] = []
    for sec in merged_sections:
        if len(sec) <= max_chars:
            chunks.append(sec)
        else:
            paras = re.split(r"\n{2,}|(?=\n[-*]\s+\*\*)", sec)
            cur = ""
            for p in paras:
                p = p.strip()
                if not p or re.fullmatch(r"[-*_]{2,}", p):
                    continue
                if cur and len(cur) + len(p) + 2 > max_chars:
                    chunks.append(cur.strip())
                    cur = p
                else:
                    cur = f"{cur}\n\n{p}" if cur else p
            if cur.strip():
                cur_clean = cur.strip()
                if chunks and len(re.sub(r"(?m)^#{1,4}\s+.*$", "", cur_clean).strip()) < 80:
                    chunks[-1] = f"{chunks[-1]}\n\n{cur_clean}"
                else:
                    chunks.append(cur_clean)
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
    {
        "title": "Core Computer Science: DBMS, Operating Systems, Networks & OOP/SOLID",
        "category": "Core Computer Science",
        "topic": "DBMS Normalization, ACID, OS Deadlock, TCP vs UDP, OOP SOLID",
        "difficulty": "Intermediate",
        "source": "CodeAssess Core CS Guide",
        "content": """# Core Computer Science Reference

## DBMS & SQL
- **Normalization:** 1NF (atomic columns), 2NF (no partial dependency), 3NF (no transitive dependency), BCNF (every determinant is a candidate key).
- **ACID Properties:** Atomicity, Consistency, Isolation, Durability.
- **SQL Commands:** DELETE (DML, row-level, rollbackable), TRUNCATE (DDL, fast deallocation), DROP (removes schema + data).

## Operating Systems
- **Deadlock Coffman Conditions:** Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.
- **Virtual Memory & Scheduling:** TLB caches page translations; Thrashing occurs when active working sets exceed RAM.

## Computer Networks & OOP
- **TCP vs UDP:** TCP is reliable & connection-oriented (3-way handshake SYN, SYN-ACK, ACK); UDP is connectionless low-latency datagram delivery.
- **SOLID:** Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.""",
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
- **Boats & Streams:** Downstream $= u + v$, Upstream $= u - v$.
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
- **Coding-Decoding:** Compare letter positions (A=1..Z=26) for constant shifts, reverse alphabet (A<->Z, sum=27), EJOTY (5,10,15,20,25), or alternating +/- patterns.

## Data Interpretation & Puzzles
- **DI Percentage Growth:** $\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100$. Pie chart angle conversion: $360^\\circ = 100\\%$, so $1\\% = 3.6^\\circ$.
- **Handshake / Round-Robin Puzzle:** With $n$ participants where every pair meets once, count $= \\frac{n(n-1)}{2}$.
- **Clock Angle:** $\\theta = |30H - 5.5M|$, smaller angle $= \\min(\\theta, 360 - \\theta)$.""",
    },
]


class DualRagService:
    """Manages two independent high-speed hybrid vector + FTS5 knowledge bases: `programming` and `aptitude`."""

    def __init__(self, sqlite_path: str | None = None):
        self.sqlite_path = sqlite_path or settings.rag_sqlite_path
        pathlib.Path(self.sqlite_path).parent.mkdir(parents=True, exist_ok=True)
        self.embedder = EmbeddingEngine()
        self.use_postgres = bool(
            settings.database_url and settings.database_url.startswith(("postgres://", "postgresql://"))
        )
        self._fts_ready = False
        self._cache_lock = threading.Lock()
        self._domain_cache: Dict[str, Dict[str, Any]] = {}
        self._init_sqlite_schema()

    def _conn(self) -> sqlite3.Connection:
        con = sqlite3.connect(self.sqlite_path)
        con.row_factory = sqlite3.Row
        return con

    def _invalidate_cache(self, domain: Optional[str] = None) -> None:
        with self._cache_lock:
            if domain:
                self._domain_cache.pop(domain, None)
            else:
                self._domain_cache.clear()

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
            try:
                con.execute(
                    """
                    CREATE VIRTUAL TABLE IF NOT EXISTS ai_document_chunks_fts USING fts5(
                        chunk_id UNINDEXED,
                        domain UNINDEXED,
                        scope UNINDEXED,
                        owner_id UNINDEXED,
                        header,
                        content,
                        tokenize='porter unicode61'
                    )
                    """
                )
                self._fts_ready = True
                self._backfill_fts(con)
            except Exception:
                self._fts_ready = False

    def _backfill_fts(self, con: sqlite3.Connection) -> None:
        if not self._fts_ready:
            return
        chunk_cnt = con.execute("SELECT COUNT(*) FROM ai_document_chunks").fetchone()[0]
        fts_cnt = con.execute("SELECT COUNT(*) FROM ai_document_chunks_fts").fetchone()[0]
        if chunk_cnt != fts_cnt:
            con.execute("DELETE FROM ai_document_chunks_fts")
            con.execute(
                """
                INSERT INTO ai_document_chunks_fts (chunk_id, domain, scope, owner_id, header, content)
                SELECT id, domain, scope, COALESCE(owner_id, ''), (title || ' ' || category || ' ' || COALESCE(topic, '')), content
                FROM ai_document_chunks
                """
            )

    def upgrade_embeddings_if_needed(self) -> int:
        """Re-embed older chunks to the active BookLSI model so all vectors share the same latent space."""
        target_model = self.embedder.model_name
        with self._conn() as con:
            stale = con.execute(
                "SELECT id, domain, category, topic, content FROM ai_document_chunks WHERE embedding_model != ?",
                (target_model,),
            ).fetchall()
            if not stale:
                return 0
            texts = [f"[{r['domain']} | {r['category']} | {r['topic'] or ''}]\n{r['content']}" for r in stale]
            vecs, used_model = self.embedder.embed(texts)
            updates = [(used_model, json.dumps(vec), r["id"]) for r, vec in zip(stale, vecs)]
            con.executemany(
                "UPDATE ai_document_chunks SET embedding_model = ?, embedding_json = ? WHERE id = ?",
                updates,
            )
            self._invalidate_cache()
            return len(updates)

    def count_documents(self, domain: str) -> int:
        with self._conn() as con:
            row = con.execute(
                "SELECT COUNT(*) AS c FROM ai_knowledge_documents WHERE domain = ?", (domain,)
            ).fetchone()
            return int(row["c"]) if row else 0

    def count_chunks(self, domain: str) -> int:
        with self._conn() as con:
            row = con.execute(
                "SELECT COUNT(*) AS c FROM ai_document_chunks WHERE domain = ?", (domain,)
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
            chunk_rows = []
            fts_rows = []
            for idx, (chunk_text, vec) in enumerate(zip(chunks, vectors)):
                cid = str(uuid.uuid4())
                chunk_rows.append((
                    cid, doc_id, domain, idx, title, category, topic, difficulty, source, scope,
                    owner_id, chunk_text, model_used, json.dumps(vec),
                ))
                fts_rows.append((
                    cid, domain, scope, owner_id or "", f"{title} {category} {topic}", chunk_text,
                ))

            con.executemany(
                """INSERT INTO ai_document_chunks
                   (id, document_id, domain, chunk_index, title, category, topic, difficulty, source, scope, owner_id, content, embedding_model, embedding_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                chunk_rows,
            )
            if self._fts_ready:
                con.executemany(
                    """INSERT INTO ai_document_chunks_fts (chunk_id, domain, scope, owner_id, header, content)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    fts_rows,
                )

        self._invalidate_cache(domain)
        return {"document_id": doc_id, "duplicate": False, "chunks": len(chunks), "embedding_model": model_used}

    def _purge_short_seeded_chunks_if_needed(self) -> None:
        """One-time migration: rebuild seeded DB docs if legacy header-only/`---` chunks exist."""
        with self._conn() as con:
            row = con.execute(
                "SELECT COUNT(*) AS c FROM ai_document_chunks WHERE scope = 'GLOBAL' AND (trim(content) = '---' OR length(trim(content)) < 85)"
            ).fetchone()
            bad_count = int(row["c"]) if row else 0
            if bad_count <= 15:
                return
            doc_ids = [
                r["id"]
                for r in con.execute(
                    "SELECT id FROM ai_knowledge_documents WHERE scope = 'GLOBAL' AND source != 'Admin Upload'"
                ).fetchall()
            ]
            if not doc_ids:
                return
            placeholders = ",".join("?" * len(doc_ids))
            if self._fts_ready:
                con.execute(
                    f"DELETE FROM ai_document_chunks_fts WHERE chunk_id IN (SELECT id FROM ai_document_chunks WHERE document_id IN ({placeholders}))",
                    doc_ids,
                )
            con.execute(f"DELETE FROM ai_document_chunks WHERE document_id IN ({placeholders})", doc_ids)
            con.execute(f"DELETE FROM ai_knowledge_documents WHERE id IN ({placeholders})", doc_ids)
        self._invalidate_cache()

    def seed_default_knowledge(self) -> Dict[str, int]:
        """Seed Programming & Aptitude RAG stores from references, 24SD311 curriculum, DB banks, and all 3 Textbooks."""
        self._purge_short_seeded_chunks_if_needed()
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

        # Load CodeAssess curriculum + Book Knowledge Packs from backend/assets/knowledge/
        knowledge_dir = pathlib.Path(settings.curriculum_json_path).parent
        pack_files = [
            (knowledge_dir / "codeassess_curriculum.json", "codeassess_curriculum.json"),
            (knowledge_dir / "book_quant_agg_rag.json", "R.S. Aggarwal — Quantitative Aptitude"),
            (knowledge_dir / "book_reasoning_agg_rag.json", "R.S. Aggarwal — Verbal & Non-Verbal Reasoning"),
            (knowledge_dir / "book_english_bakshi_rag.json", "S.P. Bakshi — Objective General English"),
        ]
        for json_fp, default_src in pack_files:
            if not json_fp.exists():
                continue
            try:
                items = json.loads(json_fp.read_text(encoding="utf-8"))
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
                        source=str(it.get("source") or default_src),
                    )
                    if not res.get("duplicate"):
                        if target_dom == "programming":
                            prog_added += 1
                        else:
                            apt_added += 1
            except Exception:
                pass

        # Ingest published platform questions from dev.db when co-located (read-only)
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

        upgraded = self.upgrade_embeddings_if_needed()
        return {
            "programming_docs_added": prog_added,
            "aptitude_docs_added": apt_added,
            "embeddings_upgraded": upgraded,
        }

    def _get_domain_matrix(self, domain: str, q_model: str) -> Dict[str, Any]:
        """Return cached vectorized Float32 embedding matrix & chunk metadata for instant BLAS search."""
        with self._cache_lock:
            cached = self._domain_cache.get(domain)
            if cached and cached["model"] == q_model:
                return cached

        with self._conn() as con:
            rows = con.execute(
                """SELECT id, document_id, domain, title, category, topic, difficulty, source, scope, owner_id, content, embedding_model, embedding_json
                   FROM ai_document_chunks WHERE domain = ?""",
                (domain,),
            ).fetchall()

        metas: List[Dict[str, Any]] = []
        id_to_idx: Dict[str, int] = {}
        vecs: List[np.ndarray] = []

        for r in rows:
            idx = len(metas)
            id_to_idx[r["id"]] = idx
            metas.append({
                "chunk_id": r["id"],
                "document_id": r["document_id"],
                "domain": r["domain"],
                "title": r["title"],
                "category": r["category"],
                "topic": r["topic"] or "",
                "difficulty": r["difficulty"],
                "source": r["source"],
                "scope": r["scope"],
                "owner_id": r["owner_id"],
                "content": r["content"],
                "embedding_model": r["embedding_model"],
            })
            if r["embedding_model"] == q_model:
                try:
                    arr = np.asarray(json.loads(r["embedding_json"]), dtype=np.float32)
                    if arr.shape[0] == EMBED_DIM:
                        vecs.append(arr)
                        continue
                except Exception:
                    pass
            vecs.append(np.zeros(EMBED_DIM, dtype=np.float32))

        mat = np.vstack(vecs).astype(np.float32) if vecs else np.zeros((0, EMBED_DIM), dtype=np.float32)
        bundle = {"model": q_model, "metas": metas, "id_to_idx": id_to_idx, "matrix": mat}
        with self._cache_lock:
            self._domain_cache[domain] = bundle
        return bundle

    def _fts_candidates(self, domain: str, query: str, student_id: Optional[str], limit: int = 45) -> Dict[str, float]:
        if not self._fts_ready:
            return {}
        raw_terms = [t for t in re.findall(r"[a-zA-Z0-9_]{2,}", query.lower()) if t not in _STOP_WORDS][:10]
        if not raw_terms:
            return {}

        expanded: List[str] = []
        for t in raw_terms:
            expanded.append(f'"{t}"')
            for s in _SYNONYMS.get(t, [])[:2]:
                expanded.append(f'"{s}"')
        fts_expr = " OR ".join(dict.fromkeys(expanded))

        try:
            with self._conn() as con:
                if student_id:
                    rows = con.execute(
                        """SELECT chunk_id, -bm25(ai_document_chunks_fts, 2.0, 1.0) AS score
                           FROM ai_document_chunks_fts
                           WHERE ai_document_chunks_fts MATCH ?
                             AND domain = ?
                             AND (scope = 'GLOBAL' OR (scope = 'STUDENT_PRIVATE' AND owner_id = ?))
                           ORDER BY bm25(ai_document_chunks_fts, 2.0, 1.0)
                           LIMIT ?""",
                        (fts_expr, domain, student_id, limit),
                    ).fetchall()
                else:
                    rows = con.execute(
                        """SELECT chunk_id, -bm25(ai_document_chunks_fts, 2.0, 1.0) AS score
                           FROM ai_document_chunks_fts
                           WHERE ai_document_chunks_fts MATCH ?
                             AND domain = ?
                             AND scope = 'GLOBAL'
                           ORDER BY bm25(ai_document_chunks_fts, 2.0, 1.0)
                           LIMIT ?""",
                        (fts_expr, domain, limit),
                    ).fetchall()
            if not rows:
                return {}
            max_s = max(max(float(r["score"]), 0.001) for r in rows)
            return {r["chunk_id"]: min(1.0, max(0.0, float(r["score"]) / max_s)) for r in rows}
        except Exception:
            return {}

    def retrieve(
        self,
        domain: str,
        query: str,
        top_k: int = 4,
        min_score: float = 0.22,
        student_id: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Retrieve relevant chunks from the requested domain using Vectorized LSI/Cosine + FTS5 BM25 + RRF + Rerank."""
        if domain not in {"programming", "aptitude"} or not (query or "").strip():
            return []

        q_vecs, q_model = self.embedder.embed([query])
        q_vec = np.asarray(q_vecs[0], dtype=np.float32)

        bundle = self._get_domain_matrix(domain, q_model)
        metas: List[Dict[str, Any]] = bundle["metas"]
        if not metas:
            return []

        mat: np.ndarray = bundle["matrix"]
        sem_sims = (mat @ q_vec) if mat.shape[0] > 0 else np.zeros(0, dtype=np.float32)

        # Determine accessible indices
        accessible_mask = [
            m["scope"] == "GLOBAL" or (student_id is not None and m["scope"] == "STUDENT_PRIVATE" and m["owner_id"] == student_id)
            for m in metas
        ]

        # Candidate union: Top 45 Vector hits + Top 45 FTS5 BM25 hits
        fts_scores = self._fts_candidates(domain, query, student_id, limit=45)
        vec_order = np.argsort(-sem_sims)
        vec_top: List[Tuple[int, float]] = []
        for idx in vec_order:
            if not accessible_mask[idx]:
                continue
            s = float(sem_sims[idx])
            if s < 0.16 and len(vec_top) >= 12:
                break
            vec_top.append((int(idx), max(0.0, s)))
            if len(vec_top) >= 45:
                break

        dense_rank: Dict[int, int] = {idx: rk + 1 for rk, (idx, _s) in enumerate(vec_top)}
        fts_sorted = sorted(fts_scores.items(), key=lambda kv: kv[1], reverse=True)
        id_to_idx: Dict[str, int] = bundle["id_to_idx"]
        bm25_rank: Dict[int, int] = {}
        for rk, (cid, _sc) in enumerate(fts_sorted):
            idx = id_to_idx.get(cid)
            if idx is not None and accessible_mask[idx]:
                bm25_rank[idx] = rk + 1

        candidate_indices = set(dense_rank.keys()) | set(bm25_rank.keys())
        if not candidate_indices:
            return []

        q_clean = re.sub(r"\s+", " ", query.lower()).strip()
        max_rrf = 1.0 / (RRF_K + 1) + 1.15 / (RRF_K + 1)

        scored: List[Dict[str, Any]] = []
        for idx in candidate_indices:
            m = metas[idx]
            body_text = re.sub(r"(?m)^#{1,4}\s+.*$|^---+$", "", m["content"]).strip()
            if len(body_text) < 40:
                continue
            sem = max(0.0, float(sem_sims[idx])) if m["embedding_model"] == q_model else 0.0
            kw = _keyword_score(query, m["content"], m["topic"], m["title"])
            fts_n = fts_scores.get(m["chunk_id"], 0.0)
            lex = max(kw, 0.55 * kw + 0.45 * fts_n)

            dr = dense_rank.get(idx)
            br = bm25_rank.get(idx)
            rrf = ((1.0 / (RRF_K + dr) if dr else 0.0) + (1.15 / (RRF_K + br) if br else 0.0)) / max_rrf

            header_low = f"{m['title']} {m['category']} {m['topic']}".lower()
            phrase_bonus = 0.10 if len(q_clean) >= 6 and (q_clean in header_low or q_clean in m["content"].lower()) else 0.0

            # Noise gate prevents irrelevant high-norm fallback chunks from crossing min_score
            if kw == 0.0 and fts_n == 0.0 and sem < 0.48:
                continue

            combined = min(1.0, sem * 0.36 + lex * 0.38 + rrf * 0.18 + phrase_bonus)
            if combined >= min_score:
                scored.append({
                    "chunk_id": m["chunk_id"],
                    "document_id": m["document_id"],
                    "domain": m["domain"],
                    "title": m["title"],
                    "category": m["category"],
                    "topic": m["topic"],
                    "difficulty": m["difficulty"],
                    "source": m["source"],
                    "score": round(combined, 4),
                    "semantic_score": round(sem, 4),
                    "keyword_score": round(round(lex, 4), 4),
                    "content": m["content"],
                    "snippet": m["content"][:280].strip() + ("..." if len(m["content"]) > 280 else ""),
                })

        scored.sort(key=lambda x: x["score"], reverse=True)

        # Diversity-aware top-k deduplication (prevents near-identical chunks from flooding results)
        selected: List[Dict[str, Any]] = []
        seen_sigs: set[str] = set()
        for item in scored:
            sig = re.sub(r"\s+", " ", item["content"][:120].lower())
            if sig in seen_sigs:
                continue
            seen_sigs.add(sig)
            selected.append(item)
            if len(selected) >= top_k:
                break
        return selected
