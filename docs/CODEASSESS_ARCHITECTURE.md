# CodeAssess — Existing Architecture Documentation (Week 1 Baseline)

**Audit Date:** 2026-11-30  
**Scope:** Full read-only baseline of the three-tier CodeAssess repository prior to Week 2–8 upgrades.

---

## 1. Three-Tier Service Topology

```mermaid
flowchart TB
  U["Student / Admin Browser (:5173)"] -->|"React 18 + Vite 5 (/api proxy)"| E["Express API Gateway (:5000)"]
  E -->|"Prisma ORM"| PDB[("backend/prisma/dev.db\n36 Models | 2,289,664 B")]
  E -->|"HTTPS Client (Optional Fallback)"| SUP["Supabase Cloud / Storage"]
  E -->|"localAiEngine / OpenAI / Ollama"| NAI["Node AI Layer\n(aiTutorAgentService, vectorSearchService,\nagentToolsService, adaptiveLearningService)"]
  E -->|"Host spawn / Wandbox"| NCX["codeExecutionService\n(Assessment Grading)"]
  E -->|"HTTP Proxy /api/v1/* & /api/ai/video-explain"| SLM["Python FastAPI SLM Engine (:8000)"]
  SLM -->|"DualRagService & AnalyticsStore"| SDB[("slm_engine/data/slm_rag_and_state.db\n8 Tables | 1,220,608 B")]
  SLM -->|"Whiteboard Store & Async Thread Worker"| WDB[("slm_engine/data/whiteboard_video.db\n9 Tables | 425,984 B")]
  SLM -->|"SandboxCodeRunner"| SBX["Docker (--network none) or\nRestricted Subprocess"]
  SLM -->|"Pillow + FFmpeg / Manim + EdgeTTS/pyttsx3"| VID["Private MP4 & WebVTT Media Store"]
```

---

## 2. Verified Service Inventory

| Tier | Runtime | Entrypoint | Verified Modules | Role |
|---|---|---|---|---|
| **Frontend** | React 18, TypeScript, Vite 5 (`:5173`) | `frontend/src/App.tsx` | `38` pages (`auth/`: 2, `student/`: 13, `student/aptitude/`: 10, `admin/`: 13), `9` AI components, `2` whiteboard components | Assessments UI, IDE Arena, Aptitude Academy, Placement Training, DSA & Coding Prep, Universal AI Tutor, Admin KB & Reports |
| **Core Backend** | Node.js, Express, TypeScript (`:5000`) | `backend/src/index.ts` | `14` route modules (`13` mounted routers + `index.ts`), `12` controllers, `12` AI services, `4` platform services | Auth/JWT/RBAC, Assessments & Submissions, PDF Reports (`pdfkit`), AI Tutor SSE Streaming, RAG Admin, SLM & Whiteboard Proxy |
| **Python SLM Engine** | Python 3.11.5, FastAPI, Uvicorn (`:8000`) | `slm_engine/app/main.py` | `34` `.py` modules across `app/`, `router/`, `engines/`, `inference/`, `rag/`, `sandbox/`, `storage/`, `whiteboard/`, `tests/` | Dual RAG, 13-Intent Router, Deterministic Aptitude & SymPy Solver, Isolated Code Sandbox, Async Fast HD Whiteboard Video & TTS |
| **Dataset Pipeline** | Python CLI | `slm_pipeline/*.py` | `dataset_pipeline.py`, `curated_generators.py`, `verifier.py`, processed splits (`dedup_master/`, `curated_5k/`) | Deduplicated zero-leakage 5,000-row SFT/eval corpus (`2,500` programming, `2,500` aptitude) |

---

## 3. Authentication & Boundary Controls

- **Primary Auth (`backend/src/middleware/authMiddleware.ts`):** Bearer JWT (`requireAuth`) and Role Guard (`requireAdmin` permitting `ADMIN` and `FACULTY`). Rate limits enforced via `aiChatRateLimiter` (`30 req/min`) and `aiUploadRateLimiter` (`20 req/5 min`) in `backend/src/middleware/aiRateLimit.ts`.
- **Internal Proxy Auth (`slm_engine/app/security.py`):** Express-to-FastAPI requests authenticate via `x-internal-key`, `x-user-id`, and `x-user-role`, alongside Bearer HS256 JWT or Supabase fallback (`_verify_supabase_bearer`). Signed temporary HMAC URLs protect `/api/v1/media/signed` MP4 and WebVTT streams.
