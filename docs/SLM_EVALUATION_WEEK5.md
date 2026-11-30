# Week 5 — CodeAssess-SLM Evaluation & Hardened Deployment Report

## 1. Independent 9-Metric Evaluation (`python slm_training/evaluate_slm.py --mode local`)
Measured live against `slm_engine` (`TestClient(app)`, SymPy solver, Dual RAG, and restricted subprocess sandbox) on Windows CPU (`115.19 MB` measured Process RSS; `cuda_vram_mb: null`):

| # | Week 5 Evaluation Dimension | Measured Score | Grounded Notes |
|---|---|---|---|
| 1 | **Aptitude Correctness** | `100.0%` (`8/8`) | Deterministic Fraction/formula verification across SI, %, Profit, Trains, Series, Handshakes, Work |
| 2 | **Mathematical Reasoning** | `50.0%` (`2/4`) | Solves SymPy equations (`3x + 7 = 22 -> 5`) & Compound Interest (`210`); open natural-sum & multi-coin word problems await fine-tuned GPU SLM |
| 3 | **Programming Explanations** | `100.0%` | Line-by-line AST/structural trace + verified sandbox `status == "Accepted"` |
| 4 | **Code Generation & Sandbox Pass** | `100.0%` (`5/5` cases) | Verified Python, C (`gcc`), C++ (`g++`), and syntax-error rejection |
| 5 | **Conceptual Clarity** | `75.0%` (`3/4`) | End-to-end `/api/ai/chat` formatting, step clarity, and complexity presence |
| 6 | **Hallucination Rate** | `0.0%` | Ambiguous SI/Profit probes triggered `2/2` (`100%`) clarification requests instead of fabricated numbers |
| 7 | **Instruction Following** | `75.0%` (`3/4`) | Format and constraint compliance across multi-domain probes |
| 8 | **Response Latency** | Avg E2E chat `1016.76 ms` / p50 `0.82 ms` / p95 `2254.26 ms` | Component micro-latencies vs full FastAPI+sandbox E2E requests |
| 9 | **Memory Consumption** | `115.19 MB` Process RSS | Measured via Windows `K32GetProcessMemoryInfo` (`CUDA VRAM = None` on CPU) |

### Subsystem Breakdown
- **13-Intent Router Accuracy:** `13/13` (`100.0%`) in `5.23 ms`
- **Dual RAG Isolation & Retrieval:** `20` programming KB docs (`score 0.5751`), `42` aptitude KB docs (`score 0.5858`), **`0`** cross-domain contamination hits
- **Base SLM vs. Fine-Tuned LoRA Comparison:** `PENDING_COLAB_GPU_RUN` — unmeasured CUDA numbers are never fabricated locally; run `slm_training/CodeAssess_SLM_Training.ipynb` on Colab T4/L4 (`--mode gpu`) after QLoRA training.

---

## 2. SLM Deployment Hardening (`slm_engine` on `:8000`, Express `:5000` Primary)
Hardened FastAPI inference service in `slm_engine/`:
1. **Runtime Settings & Versioning (`slm_engine/config.py`):** Added `model_version` (`codeassess-slm-v1.0.0-week5`), `fallback_model_name` (`codeassess-slm-hybrid-v1`), `inference_timeout_sec` (`30.0`), `max_concurrent_inference` (`4`), and `max_tokens_cap` (`1500`).
2. **Thread-Safe Inference Gateway (`slm_engine/inference/slm_client.py`):**
   - Implemented `BoundedSemaphore` concurrency limiting (`max_concurrent_inference=4`), strict request timeout enforcement (`eff_timeout`), token cap clamping, thread-safe lazy PEFT/HuggingFace loading (`load_local_peft_model()` / `unload_local_model()` using `_load_lock`), disk-verified adapter weight checks (`adapter_model.safetensors` / `.bin`), and semantic version lookup from `slm_model_version.json`.
   - Keeps `generate(...)` returning `None` on timeout/overflow/missing GPU so downstream endpoints safely route to `settings.fallback_model_name` (`codeassess-slm-hybrid-v1`).
3. **Persistent Inference Telemetry (`slm_engine/storage/analytics_store.py`):** Added `ai_inference_logs` SQLite table, `log_inference(...)`, and `get_inference_stats(...)` tracking endpoint, `model_name`, `model_version`, `backend_mode`, `fallback_used`, character counts, latency, and status.
4. **Hardened FastAPI Endpoints (`slm_engine/app/main.py`):**
   - Added `POST /api/ai/generate` (`GenerateRequest` Pydantic validation requiring `prompt` or `messages`, `temperature` `[0.0, 1.5]`, `max_tokens` `[16, 1500]`, timeout/concurrency guard, automatic deterministic+RAG fallback with `fallback_used` & `fallback_reason`, and telemetry logging).
   - Updated `/api/ai/chat`, `/api/ai/health`, and `/api/ai/model-info` with inference telemetry logging, `model_version`, `fallback_model`, `runtime` concurrency status, and aggregate `inference_metrics`.
5. **Pytest Suite Verification (`python -m pytest slm_engine/tests/ -v`):**
   - Added `test_week5_generate_endpoint_validation_fallback_and_logging` and `test_week5_curated_dataset_schema_and_zero_leakage`.
   - Observed **`12 passed in 24.77s`** (`0` failures, `0` skipped).
