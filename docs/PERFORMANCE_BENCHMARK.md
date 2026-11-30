# CodeAssess — Week 1 Performance Baseline Report

**Measurement Date:** 2026-11-30  
**Host Hardware:** Windows 10/11 (`Windows-10-10.0.26200-SP0`), `Intel64 Family 6 Model 140 Stepping 2` (`8` CPU cores), Python `3.11.5`.  
**Inference Configuration:** Zero-API-Key Mode (`OPENAI_API_KEY` unset, Ollama offline, `slm_client` in `deterministic_rag_hybrid` mode).

---

## 1. Live HTTP Endpoint & Database Read Latencies

| Endpoint / Operation | Samples (`N`) | Min (ms) | p50 (ms) | p95 (ms) | Max (ms) | Avg (ms) |
|---|---:|---:|---:|---:|---:|---:|
| `GET /api/health` (Express) | `10` | `2.72` | `4.36` | `28.87` | `30.42` | `12.53` |
| `GET /api/assessments` | `8` | `24.53` | `39.22` | `48.09` | `78.52` | `40.82` |
| `GET /api/aptitude/questions?limit=20` | `8` | `15.49` | `20.36` | `35.44` | `38.56` | `25.09` |
| `GET /api/ai/student-context` | `8` | `43.02` | `50.57` | `82.29` | `93.61` | `59.30` |
| `GET /api/ai/admin/usage` | `6` | `24.26` | `43.69` | `68.71` | `81.31` | `47.89` |
| `GET :8000/api/ai/health` (SLM) | `10` | `9.52` | `23.88` | `93.77` | `109.64` | `41.33` |
| `GET /api/v1/topics` (Proxy → SLM) | `8` | `23.73` | `31.96` | `52.14` | `113.87` | `44.43` |

---

## 2. RAG Retrieval Baselines

### A. Express `vectorSearchService.hybridSearch` (`8` Subject Queries via `/api/ai/admin/search-inspect`)
- **Average Latency:** `29.07 ms` (`p95 = 54.13 ms`), `0 / 8` zero-hit queries, **Avg Top-1 Hybrid Score:** `0.626`.
- Sample breakdown: Percentages (`0.744`, `42.43 ms`), Binary Search (`0.568`, `30.91 ms`), DBMS (`0.464`, `22.31 ms`), OS Deadlock (`0.554`, `22.65 ms`), TCP/UDP (`0.745`, `19.82 ms`), Coding-Decoding (`0.671`, `54.13 ms`), Subject-Verb Agreement (`0.823`, `19.63 ms`), TCS NQT (`0.442`, `20.65 ms`).

### B. Python `DualRagService.retrieve` (`2` Domain Queries)
- Aptitude query (`112.06 ms`, top score `0.5012`, `4` hits); Programming query (`18.92 ms`, top score `0.4799`, `4` hits); mean `65.49 ms`.

---

## 3. AI Tutor SSE Streaming, Concurrency & Sandbox Baselines

### A. `POST /api/ai/chat` (SSE Stream, `codeassess-hybrid-rag-v1`)
| Prompt | Classified Intent | First-Token (ms) | Total (ms) | Total Tokens | Citations Returned |
|---|---|---:|---:|---:|---:|
| `"Solve 20% of 450 + 15% of 200"` | `MATH_CALCULATION` | `133.42` | `177.03` | `78` | `0` |
| `"Explain binary search in Python with complexity"` | `PROGRAMMING_HELP` | `96.19` | `155.45` | `359` | **`0`** *(needsRag bug!)* |
| `"Explain 3NF vs BCNF in DBMS"` | `PROGRAMMING_HELP` | `182.88` | `248.59` | `595` | `5` |
| `"Analyze my progress and weak topics"` | `STUDENT_PROGRESS` | `138.25` | `187.16` | `218` | `0` |
| `"Explain Newton second law of motion"` | `GENERAL_ACADEMIC` | `232.83` | `279.73` | `879` *(fallback menu)* | `0` |

### B. Concurrency, Sandbox, Video & Resource Footprint
- **10-Request Parallel Burst (`/api/ai/student-context` + `/api/v1/topics`):** `10 / 10` succeeded (`0%` failure), `240.32 ms` total wall time, **`41.61 req/s`** throughput, avg per-request latency `149.48 ms`.
- **SLM `SandboxCodeRunner` (Python `n*n`):** `131 ms` execution time, `1,842.19 ms` wall time on cold Docker detection (`docker_available = false`, mode `restricted_subprocess`).
- **Whiteboard Video Jobs (`video_jobs` DB history + Fast HD):** `6` completed jobs (`0` failed); historical Manim-weighted mean `127,644.17 ms` (`127.64s`), compared to recently measured Fast HD custom renders (`~7–15s` end-to-end).
- **Live Server Memory Snapshot:** `7` `node` processes (`1.3 MB` – `102.2 MB` working set, `128.3 MB` total) + `2` `python` processes (`27.8 MB` + `21.4 MB` = `49.2 MB`).

---

## 4. Automated Test & Type-Check Baseline (Week 1)

- `pytest slm_engine/tests/ -v`: **`10 passed in 22.93s`** (`test_slm_engine.py`: `5`, `test_whiteboard_system.py`: `5`).
- `backend` (`npx tsc --noEmit`): **PASSED** (`B_TSC=0`).
- `frontend` (`npx tsc --noEmit`): **PASSED** (`F_TSC=0`).
