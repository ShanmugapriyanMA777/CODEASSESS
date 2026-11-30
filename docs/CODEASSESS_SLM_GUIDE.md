# CodeAssess-SLM — Unified AI Learning & Assessment Engine Guide

## 1. Architecture Overview
CodeAssess-SLM extends the existing **CodeAssess** platform (React 18 + TypeScript + Express + Prisma) with a domain-specialized Python AI subsystem without replacing or disrupting existing authentication, assessments, proctoring, or question banks.

```text
React Frontend (:5173)
   ├── AI Tutor / Programming Tutor / Aptitude Tutor / History / Saved / Learning Progress
   ▼
Express Web Gateway (:5000)  <── Preserves all existing auth, assessments, reports, PDFs
   │  (slmBridgeService.ts with graceful fallback)
   ▼
CodeAssess-SLM FastAPI Engine (:8000)
   ├── 13-Intent Classification & Confidence Router (slm_engine/router/intent_router.py)
   ├── Programming RAG Pipeline (programming_kb)  |  Aptitude RAG Pipeline (aptitude_kb)
   ├── Deterministic Aptitude Solver & Verifier (SymPy + Fractions + Ambiguity Detector)
   ├── Programming Tutor (AST + Sandbox Debugging + Line-by-line Explanation)
   ├── Isolated Code Sandbox (Docker --network none --read-only / restricted subprocess)
   └── Pluggable SLM Gateway (vLLM / TGI / Ollama / PEFT Adapter / Verified RAG Hybrid)
```

---

## 2. Dataset Audit, Cleaning & Zero-Leakage Corpus (`slm_pipeline/`)
Run the dataset validation, deduplication, deterministic/sandbox verification, and split pipeline:

```bash
cd slm_pipeline
python dataset_pipeline.py \
  --input-dir "C:\Users\shaisty priya\Downloads\CodeAssess_Master_Dataset\CodeAssess_Master_Dataset" \
  --output-dir processed
```

Measured findings are automatically written to [DATASET_QUALITY_REPORT.md](file:///C:/Users/shaisty%20priya/Music/coding-assessment-platform/coding-assessment-platform/slm_pipeline/reports/DATASET_QUALITY_REPORT.md):
- **Supplied Starter Corpus**: 5,000 rows contained **3,344 exact/normalized duplicates** (1,656 unique `(prompt, answer)` pairs) and **cross-split prompt leakage** (`179` train/val, `186` train/test, `84` val/test).
- **Cleaned Deduplicated Master (`processed/dedup_master/`)**: `1,656` unique rows (`471` programming, `1,185` aptitude) with `0` prompt overlap across `1,324 / 166 / 166` splits (`1,272` deterministic formula verified, `165` local sandbox/AST verified, `219` marked `generated_requires_review`).
- **Curated 5,000-Example Corpus (`processed/curated_5k/`)**: `5,000` unique examples (`2,500` programming, `2,500` aptitude), `0` duplicates, `0` cross-split prompt leakage (`3,998 / 501 / 501`).

---

## 3. Benchmarking & QLoRA Fine-Tuning on Google Colab GPU (`slm_training/`)
Because training 1.5B–3B models requires a CUDA GPU:
1. Open [CodeAssess_SLM_Training.ipynb](file:///C:/Users/shaisty%20priya/Music/coding-assessment-platform/coding-assessment-platform/slm_training/CodeAssess_SLM_Training.ipynb) in Google Colab with a **T4 / L4 / A100 GPU runtime**.
2. Upload the project archive or `CodeAssess_Master_Dataset.zip`.
3. Run candidate benchmarking:
   ```bash
   python slm_training/benchmark_models.py --test-file slm_pipeline/processed/dedup_master/test.jsonl
   ```
4. Fine-tune with 4-bit NF4 QLoRA (`r=16, lora_alpha=32`, completion-only masking):
   ```bash
   python slm_training/train_qlora.py --model-name Qwen/Qwen2.5-3B-Instruct --data-dir slm_pipeline/processed/curated_5k
   ```
5. Evaluate Base vs. Fine-Tuned LoRA vs. Local Verification Tools:
   ```bash
   python slm_training/evaluate_slm.py --mode gpu
   ```

---

## 4. Running Locally (Development)
### Terminal 1 — FastAPI CodeAssess-SLM Engine (`:8000`)
```bash
uvicorn slm_engine.app.main:app --host 0.0.0.0 --port 8000 --reload
```
OpenAPI docs available at `http://localhost:8000/docs`.

### Terminal 2 — Express Backend (`:5000`)
```bash
cd backend
npm run dev
```

### Terminal 3 — React Frontend (`:5173`)
```bash
cd frontend
npm run dev
```

### Optional Live SLM Connection
- **GPU Server (vLLM / TGI)**: set `SLM_INFERENCE_URL="http://<gpu-host>:8001"`
- **Local Ollama**: install Ollama, load exported GGUF using `Modelfile`, set `OLLAMA_MODEL="codeassess-slm"`

---

## 5. Production Docker Deployment
```bash
cd docker
docker build -f Dockerfile.sandbox -t codeassess-sandbox:latest ..
docker-compose up --build -d
```
Services:
- Reverse Proxy (`nginx`): `http://localhost:8080`
- Frontend: `http://localhost:5173`
- Express API: `http://localhost:5000`
- FastAPI SLM Engine: `http://localhost:8000`
- PostgreSQL + `pgvector`: `localhost:5432` (runs `migrations_slm_engine.sql` automatically on fresh DB; run manually on existing DBs)
- Redis: `localhost:6379`

---

## 6. FastAPI Endpoints Reference
| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/ai/chat` | Intent-routed tutor chat (JSON & SSE streaming) |
| `POST` | `/api/ai/explain-code` | Line-by-line explanation + complexity + sandbox output |
| `POST` | `/api/ai/debug-code` | Sandbox error capture + root-cause & fix guidance |
| `POST` | `/api/ai/generate-code` | Verified template / SLM code generation |
| `POST` | `/api/ai/solve-aptitude` | Deterministic solver + ambiguity detection + steps |
| `POST` | `/api/ai/generate-practice` | Domain/topic/difficulty filtered practice sets |
| `POST` | `/api/ai/evaluate-answer` | Verified answer evaluation + topic mastery update |
| `POST` | `/api/ai/evaluate-code` | Isolated multi-test-case sandbox evaluation |
| `GET` | `/api/ai/health` | Service, Dual RAG, and Docker sandbox status |
| `GET` | `/api/ai/model-info` | Active inference mode, embedding engine, supported languages |
| `GET` | `/api/ai/analytics/progress` | Personalized performance & minimum-3-attempt guardrails |
| `GET/POST` | `/api/ai/saved-explanations` | Save and review study explanations |
