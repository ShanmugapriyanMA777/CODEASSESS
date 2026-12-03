"""
CodeAssess-SLM FastAPI Backend Service (Section 12).

Exposes all required endpoints:
- POST /api/ai/chat (JSON + optional SSE streaming)
- POST /api/ai/explain-code
- POST /api/ai/debug-code
- POST /api/ai/generate-code
- POST /api/ai/solve-aptitude
- POST /api/ai/generate-practice
- POST /api/ai/evaluate-answer
- POST /api/ai/evaluate-code
- GET  /api/ai/health
- GET  /api/ai/model-info

Plus supporting endpoints for conversations, saved explanations, feedback, RAG ingestion,
and personalized learning analytics.
"""

from __future__ import annotations

import collections
import json
import logging
import pathlib
import re
import sqlite3
import time
from typing import Any, Dict, List, Optional

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field, model_validator

from slm_engine.app.security import AuthUser, enforce_rate_limit, get_current_user
from slm_engine.config import settings
from slm_engine.engines.aptitude_solver import solve_aptitude_problem
from slm_engine.engines.programming_tutor import (
    debug_code_with_sandbox,
    detect_language,
    explain_code_line_by_line,
    generate_verified_template_code,
)
from slm_engine.engines.response_formatter import format_aptitude_response, format_programming_response
from slm_engine.inference.slm_client import slm_client
from slm_engine.rag.dual_rag import DualRagService
from slm_engine.router.intent_router import classify_intent
from slm_engine.sandbox.code_runner import SandboxCodeRunner
from slm_engine.storage.analytics_store import AnalyticsAndConversationStore

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("codeassess.slm")

app = FastAPI(
    title="CodeAssess-SLM Educational AI Engine",
    description="Domain-specialized Programming & Aptitude AI Tutor with Dual RAG, Deterministic Math Verification, and Isolated Code Sandbox.",
    version=settings.version,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

_CORS_ALLOWLIST = [
    "https://codeassess-st77.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    *[o.strip() for o in (settings.cors_origins or "").split(",") if o.strip() and o.strip() != "*"],
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(_CORS_ALLOWLIST)),
    allow_origin_regex=r"^https://codeassess(-[a-z0-9-]+)?\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled SLM error on %s", request.url.path)
    detail = "Internal server error" if settings.is_production else str(exc)
    return JSONResponse(status_code=500, content={"success": False, "detail": detail})

rag_service = DualRagService()
code_runner = SandboxCodeRunner()
analytics_store = AnalyticsAndConversationStore()

# Seed Dual RAG on startup cleanly (idempotent)
try:
    rag_service.seed_default_knowledge()
except Exception as exc:
    logger.warning("Initial RAG seed skipped/partial: %s", exc)


# ─── Request Schemas ──────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=12000)
    conversation_id: Optional[str] = None
    domain: Optional[str] = Field(default=None, description="Optional hint: programming | aptitude | auto")
    language: Optional[str] = None
    stream: bool = False


class GenerateRequest(BaseModel):
    prompt: Optional[str] = Field(default=None, max_length=12000)
    messages: Optional[List[Dict[str, str]]] = None
    system_prompt: Optional[str] = Field(default=None, max_length=4000)
    domain: Optional[str] = Field(default="auto", description="programming | aptitude | auto")
    language: Optional[str] = None
    temperature: float = Field(default=0.25, ge=0.0, le=1.5)
    max_tokens: int = Field(default=900, ge=16, le=1500)
    timeout_sec: Optional[float] = Field(default=None, ge=1.0, le=60.0)
    use_rag: bool = True

    @model_validator(mode="after")
    def validate_prompt_or_messages(self) -> "GenerateRequest":
        has_prompt = bool((self.prompt or "").strip())
        has_msgs = bool(self.messages and any((m.get("content") or "").strip() for m in self.messages))
        if not has_prompt and not has_msgs:
            raise ValueError("Either a non-empty `prompt` or non-empty `messages` list is required.")
        return self


class ExplainCodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=25000)
    language: Optional[str] = None
    question: Optional[str] = None


class DebugCodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=25000)
    language: Optional[str] = None
    error_message: str = ""
    stdin: str = ""


class GenerateCodeRequest(BaseModel):
    prompt: str = Field(..., min_length=3, max_length=4000)
    language: str = "python"


class SolveAptitudeRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=4000)
    category: Optional[str] = None


class PracticeRequest(BaseModel):
    domain: str = Field(default="aptitude", description="programming | aptitude")
    topic: Optional[str] = None
    difficulty: Optional[str] = None
    count: int = Field(default=3, ge=1, le=10)


class EvaluateAnswerRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=4000)
    student_answer: str = Field(..., min_length=1, max_length=2000)
    expected_answer: Optional[str] = None
    question_id: Optional[str] = None
    domain: str = "aptitude"
    topic: str = "General"


class TestCaseItem(BaseModel):
    input: str = ""
    expected_output: Optional[str] = None


class EvaluateCodeRequest(BaseModel):
    language: str = Field(..., min_length=1, max_length=20)
    code: str = Field(..., min_length=1, max_length=30000)
    test_cases: List[TestCaseItem] = Field(default_factory=list)
    topic: Optional[str] = "Coding Practice"


class SaveExplanationRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    domain: str = "general"
    topic: str = ""
    content: str = Field(..., min_length=1, max_length=20000)


class FeedbackRequest(BaseModel):
    message_id: str = Field(..., min_length=1)
    rating: str = Field(..., pattern="^(UP|DOWN)$")
    comment: str = ""


class IngestRagRequest(BaseModel):
    domain: str = Field(..., pattern="^(programming|aptitude)$")
    title: str = Field(..., min_length=2, max_length=200)
    category: str = "General"
    topic: str = ""
    difficulty: str = "Intermediate"
    content: str = Field(..., min_length=20, max_length=100000)


class RagSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=4000)
    domain: str = Field(default="auto", description="programming | aptitude | auto")
    top_k: int = Field(default=5, ge=1, le=12)


_EXCERPT_STOPWORDS = {
    "what", "when", "where", "which", "whom", "whose", "why", "how",
    "is", "are", "was", "were", "the", "a", "an", "and", "or", "for",
    "of", "in", "on", "to", "from", "with", "by", "at", "as", "into",
    "this", "that", "these", "those", "can", "could", "should", "would",
    "explain", "define", "describe", "give", "find", "solve", "tell", "me",
    "about", "please", "book", "examples", "example", "rule", "rules",
}


def _extract_relevant_excerpt(query: str, content: str, max_chars: int = 950) -> str:
    """Return the query-matching rules/examples from a textbook chunk instead of blind prefix truncation."""
    text = (content or "").strip()
    if len(text) <= max_chars:
        return text

    raw_tokens = [t.lower() for t in re.findall(r"[A-Za-z0-9_+#]+", query or "")]
    terms = [t for t in raw_tokens if len(t) >= 2 and t not in _EXCERPT_STOPWORDS]
    if not terms:
        terms = [t for t in raw_tokens if len(t) >= 2]
    if not terms:
        return text[:max_chars].rsplit("\n", 1)[0] or text[:max_chars]

    paragraphs = [p.strip() for p in re.split(r"\n{2,}|(?=\n#{2,4}\s+)", text) if p.strip()]
    if len(paragraphs) <= 1:
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        paragraphs = ["\n".join(lines[i : i + 3]) for i in range(0, len(lines), 3)]

    bigrams = [f"{terms[i]} {terms[i + 1]}" for i in range(len(terms) - 1)]
    scored = []
    for idx, para in enumerate(paragraphs):
        pl = para.lower()
        score = 0.0
        for bg in bigrams:
            if bg in pl:
                score += 4.5
        for term in terms:
            if re.search(rf"\b{re.escape(term)}\b", pl):
                score += 2.6
            elif term in pl:
                score += 1.2
        if score > 0 and any(k in pl for k in ("example", "sol.", "formula", "rule", "shortcut", "e.g.", "=>", "=")):
            score += 1.4
        if para.startswith("#") and "\n" not in para and len(para) < 90:
            score *= 0.45
        scored.append((score, -idx, idx, para))

    if max((s[0] for s in scored), default=0.0) <= 0.0:
        return text[:max_chars].rsplit("\n", 1)[0] or text[:max_chars]

    picked: List[str] = []
    used_idx = set()
    budget = max_chars

    first_para = paragraphs[0]
    if first_para.startswith("#") and len(first_para) <= 180:
        picked.append(first_para)
        used_idx.add(0)
        budget -= len(first_para) + 2

    ranked = sorted(scored, key=lambda x: (x[0], x[1]), reverse=True)
    for sc, _neg_idx, idx, para in ranked:
        if sc <= 0 or idx in used_idx:
            continue
        snippet = para if len(para) <= budget else (para[: max(120, budget - 3)].rsplit("\n", 1)[0] or para[: max(120, budget - 3)]) + "..."
        picked.append(snippet)
        used_idx.add(idx)
        budget -= len(snippet) + 2
        if idx + 1 < len(paragraphs) and (idx + 1) not in used_idx and budget >= 180 and len(paragraphs[idx + 1]) <= budget:
            picked.append(paragraphs[idx + 1])
            used_idx.add(idx + 1)
            budget -= len(paragraphs[idx + 1]) + 2
        if budget < 140 or len(picked) >= 4:
            break

    return "\n\n".join(picked)


def _format_rag_grounded_markdown(query: str, rag_hits: List[Dict[str, Any]], route: Any) -> str:
    """Format multi-passage RAG hits using query-focused excerpts and textbook citations."""
    supporting = "\n\n".join(
        f"#### Reference {i + 1}: {h['title']} _({h.get('source', 'Knowledge Base')}, relevance `{h['score']}`)_\n{_extract_relevant_excerpt(query, h['content'], 1100)}"
        for i, h in enumerate(rag_hits[:3])
    )
    out = format_programming_response(
        understanding=f"Grounded textbook & curriculum explanation for your **{route.domain}** question (`{route.intent}`):",
        concept=supporting,
    )
    if len(rag_hits) > 3:
        out += "\n\n**Additional Sources Consulted:**\n" + "\n".join(
            f"- **{h['title']}** ({h.get('source', 'Reference')}, relevance `{h['score']}`)" for h in rag_hits[3:]
        )
    return out


# ─── Core Synthesis Helper ────────────────────────────────────────────────────
def _synthesize_chat_turn(req: ChatRequest, user: AuthUser) -> Dict[str, Any]:
    t0 = time.perf_counter()
    route = classify_intent(
        req.message,
        domain_hint=None if (req.domain in (None, "", "auto")) else req.domain,
        language_hint=req.language,
        confidence_threshold=settings.intent_confidence_threshold,
    )

    rag_hits: List[Dict[str, Any]] = []
    if route.rag_target == "programming":
        rag_hits = rag_service.retrieve("programming", req.message, top_k=4, student_id=user.user_id)
    elif route.rag_target == "aptitude":
        rag_hits = rag_service.retrieve("aptitude", req.message, top_k=4, student_id=user.user_id)
    else:
        p_hits = rag_service.retrieve("programming", req.message, top_k=3, student_id=user.user_id)
        a_hits = rag_service.retrieve("aptitude", req.message, top_k=3, student_id=user.user_id)
        rag_hits = sorted(p_hits + a_hits, key=lambda x: x["score"], reverse=True)[:4]

    answer_text = ""
    tool_used = None

    # 1. Deterministic Aptitude Calculation / Ambiguity Check
    if route.domain == "aptitude" or route.needs_math_solver:
        sol = solve_aptitude_problem(req.message)
        if sol.needs_clarification or sol.solved:
            answer_text = format_aptitude_response(req.message, sol, rag_hits)
            tool_used = "deterministic_aptitude_solver"

    # 2. Code Explanation / Debugging / Generation
    if not answer_text and route.intent == "code_debugging":
        dbg = debug_code_with_sandbox(req.message, req.language)
        answer_text = dbg["markdown"]
        tool_used = "code_sandbox_debugger"
    elif not answer_text and route.intent == "code_explanation" and ("```" in req.message or req.language):
        exp = explain_code_line_by_line(req.message, req.language)
        answer_text = exp["markdown"]
        tool_used = "code_line_explainer"
    elif not answer_text and route.intent == "code_generation":
        gen = generate_verified_template_code(req.message, req.language or "python")
        if gen:
            answer_text = gen["markdown"]
            tool_used = "verified_code_template"

    # 3. Live SLM generation (vLLM / Ollama / PEFT) grounded in RAG if available
    if not answer_text:
        context_block = "\n\n".join(f"[{i+1}] {h['title']} ({h['source']}):\n{h['content']}" for i, h in enumerate(rag_hits))
        sys_msg = (
            "You are CodeAssess AI, a domain-specialized Programming & Aptitude tutor. "
            "Use retrieved references faithfully, show step-by-step reasoning and time/space complexity where relevant, "
            "and state clearly if information is missing."
        )
        user_msg = f"Question: {req.message}\n\nRetrieved Context:\n{context_block}" if context_block else req.message
        slm_out = slm_client.generate([{"role": "system", "content": sys_msg}, {"role": "user", "content": user_msg}])
        if slm_out and slm_out.get("text"):
            answer_text = slm_out["text"]
            tool_used = f"slm:{slm_out['model']}"

    # 4. RAG-grounded structured multi-passage synthesis when no GPU/Ollama model server is active
    if not answer_text:
        if rag_hits:
            answer_text = _format_rag_grounded_markdown(req.message, rag_hits, route)
            tool_used = f"{route.domain}_rag_retriever"
        else:
            answer_text = (
                "I routed this under **General Learning** (`fallback_triggered="
                f"{route.fallback_triggered}`, confidence `{route.confidence}`), and no high-confidence RAG document matched directly.\n\n"
                "For precise step-by-step help, you can:\n"
                "- Paste your **C, C++, Python, or Java code** in the Programming Tutor to run, explain, or debug it.\n"
                "- Enter a **Quantitative, Logical Reasoning, Verbal English, or Puzzle** question to search our textbook-trained RAG and deterministic solver."
            )
            tool_used = "confidence_fallback"

    latency_ms = int((time.perf_counter() - t0) * 1000)
    ver_info = slm_client.get_version_info()
    runtime_backend = slm_client.detect_active_backend()
    used_slm = bool(tool_used and tool_used.startswith("slm:"))
    model_used = tool_used.split("slm:", 1)[1] if used_slm else settings.fallback_model_name
    conv_id = analytics_store.ensure_conversation(user.user_id, req.conversation_id, req.message, route.domain)
    analytics_store.add_message(conv_id, "user", req.message, route.intent, route.domain, route.confidence)
    msg_id = analytics_store.add_message(
        conv_id,
        "assistant",
        answer_text,
        route.intent,
        route.domain,
        route.confidence,
        sources=rag_hits,
        metadata={
            "tool_used": tool_used,
            "fallback_triggered": route.fallback_triggered,
            "model_version": ver_info["model_version"],
        },
        latency_ms=latency_ms,
    )
    analytics_store.log_interaction_topic(user.user_id, route.domain, route.intent)
    analytics_store.log_inference(
        user_id=user.user_id,
        endpoint="/api/ai/chat",
        model_name=model_used,
        model_version=ver_info["model_version"],
        backend_mode=runtime_backend["mode"],
        fallback_used=not used_slm,
        prompt_chars=len(req.message),
        completion_chars=len(answer_text),
        latency_ms=latency_ms,
        status="ok",
    )

    return {
        "conversation_id": conv_id,
        "message_id": msg_id,
        "intent": route.intent,
        "domain": route.domain,
        "confidence": route.confidence,
        "fallback_triggered": route.fallback_triggered,
        "tool_used": tool_used,
        "model_version": ver_info["model_version"],
        "answer": answer_text,
        "sources": [{"title": h["title"], "category": h["category"], "source": h["source"], "score": h["score"]} for h in rag_hits],
        "latency_ms": latency_ms,
    }


# ─── Required Endpoints (Weeks 2-5 SLM Gateway) ────────────────────────────────
@app.get("/api/ai/health")
def health_check():
    runtime = slm_client.get_runtime_status()
    inf_stats = analytics_store.get_inference_stats(limit=10)
    return {
        "status": "healthy",
        "service": settings.service_name,
        "version": settings.version,
        "model_version": runtime["model_version"],
        "fallback_model": runtime["fallback_model"],
        "rag_documents": {
            "programming": rag_service.count_documents("programming"),
            "aptitude": rag_service.count_documents("aptitude"),
        },
        "sandbox_docker_available": code_runner.is_docker_available(),
        "runtime": runtime,
        "inference_metrics": {
            "total_calls": inf_stats["total_calls"],
            "avg_latency_ms": inf_stats["avg_latency_ms"],
            "fallback_rate": inf_stats["fallback_rate"],
            "error_calls": inf_stats["error_calls"],
        },
    }


@app.get("/api/ai/model-info")
def model_info():
    backend = slm_client.detect_active_backend()
    runtime = slm_client.get_runtime_status()
    return {
        "service": settings.service_name,
        "model_version": runtime["model_version"],
        "fallback_model": runtime["fallback_model"],
        "active_inference": backend,
        "runtime": runtime,
        "embedding_model": rag_service.embedder.model_name,
        "supported_languages": ["C", "C++", "Python", "Java"],
        "rag_pipelines": ["programming_kb", "aptitude_kb"],
        "intent_confidence_threshold": settings.intent_confidence_threshold,
    }


@app.post("/api/ai/generate")
def generate_endpoint(req: GenerateRequest, user: AuthUser = Depends(enforce_rate_limit)):
    """Hardened SLM text generation endpoint with validation, timeout, concurrency semaphore, fallback, and telemetry."""
    t0 = time.perf_counter()
    query_text = (req.prompt or "").strip()
    if not query_text and req.messages:
        for m in reversed(req.messages):
            if m.get("role") == "user" and (m.get("content") or "").strip():
                query_text = m["content"].strip()
                break
        if not query_text:
            query_text = (req.messages[-1].get("content") or "").strip()

    route = classify_intent(
        query_text,
        domain_hint=None if (req.domain in (None, "", "auto")) else req.domain,
        language_hint=req.language,
        confidence_threshold=settings.intent_confidence_threshold,
    )

    rag_hits: List[Dict[str, Any]] = []
    if req.use_rag:
        if route.rag_target == "programming":
            rag_hits = rag_service.retrieve("programming", query_text, top_k=3, student_id=user.user_id)
        elif route.rag_target == "aptitude":
            rag_hits = rag_service.retrieve("aptitude", query_text, top_k=3, student_id=user.user_id)
        else:
            p_hits = rag_service.retrieve("programming", query_text, top_k=2, student_id=user.user_id)
            a_hits = rag_service.retrieve("aptitude", query_text, top_k=2, student_id=user.user_id)
            rag_hits = sorted(p_hits + a_hits, key=lambda x: x["score"], reverse=True)[:3]

    sys_msg = req.system_prompt or (
        "You are CodeAssess AI, a specialized programming and aptitude tutor. "
        "Explain clearly step-by-step, verify calculations, state complexity, and never invent unverified facts."
    )
    messages = list(req.messages) if req.messages else []
    if not messages:
        context_block = "\n\n".join(f"[{i+1}] {h['title']}: {h['content']}" for i, h in enumerate(rag_hits))
        user_content = f"{query_text}\n\nReference Context:\n{context_block}" if context_block else query_text
        messages = [{"role": "system", "content": sys_msg}, {"role": "user", "content": user_content}]

    ver_info = slm_client.get_version_info()
    runtime_backend = slm_client.detect_active_backend()
    slm_out = slm_client.generate(
        messages,
        temperature=req.temperature,
        max_tokens=req.max_tokens,
        timeout_sec=req.timeout_sec,
    )

    fallback_used = False
    fallback_reason = None
    model_used = ver_info["base_model"]
    backend_mode = runtime_backend["mode"]

    if slm_out and slm_out.get("text"):
        output_text = slm_out["text"]
        model_used = slm_out.get("model", model_used)
        backend_mode = slm_out.get("backend_mode", backend_mode)
    else:
        fallback_used = True
        fallback_reason = slm_client._last_error or "No live GPU/Ollama SLM backend active; served via verified deterministic/RAG fallback."
        model_used = settings.fallback_model_name
        backend_mode = "deterministic_rag_hybrid"
        output_text = ""

        if route.domain == "aptitude" or route.needs_math_solver:
            sol = solve_aptitude_problem(query_text)
            if sol.needs_clarification or sol.solved:
                output_text = format_aptitude_response(query_text, sol, rag_hits)
        if not output_text and route.intent == "code_debugging":
            output_text = debug_code_with_sandbox(query_text, req.language)["markdown"]
        elif not output_text and route.intent == "code_explanation" and ("```" in query_text or req.language):
            output_text = explain_code_line_by_line(query_text, req.language)["markdown"]
        elif not output_text and route.intent == "code_generation":
            gen = generate_verified_template_code(query_text, req.language or "python")
            if gen:
                output_text = gen["markdown"]
        if not output_text:
            if rag_hits:
                output_text = _format_rag_grounded_markdown(query_text, rag_hits, route)
            else:
                output_text = (
                    f"Routed under `{route.intent}` (`{route.domain}`). "
                    "Provide complete problem inputs, code snippet, or connect an external GPU SLM endpoint for open-ended synthesis."
                )

    latency_ms = int((time.perf_counter() - t0) * 1000)
    log_id = analytics_store.log_inference(
        user_id=user.user_id,
        endpoint="/api/ai/generate",
        model_name=model_used,
        model_version=ver_info["model_version"],
        backend_mode=backend_mode,
        fallback_used=fallback_used,
        prompt_chars=len(query_text),
        completion_chars=len(output_text),
        latency_ms=latency_ms,
        status="ok",
    )

    return {
        "success": True,
        "data": {
            "inference_id": log_id,
            "text": output_text,
            "model": model_used,
            "model_version": ver_info["model_version"],
            "backend_mode": backend_mode,
            "fallback_used": fallback_used,
            "fallback_reason": fallback_reason,
            "intent": route.intent,
            "domain": route.domain,
            "sources": [{"title": h["title"], "category": h["category"], "score": h["score"]} for h in rag_hits],
            "latency_ms": latency_ms,
        },
    }


@app.post("/api/ai/chat")
def chat_endpoint(req: ChatRequest, user: AuthUser = Depends(enforce_rate_limit)):
    result = _synthesize_chat_turn(req, user)
    if not req.stream:
        return {"success": True, "data": result}

    def event_stream():
        yield f"event: meta\ndata: {json.dumps({'conversation_id': result['conversation_id'], 'intent': result['intent'], 'domain': result['domain'], 'confidence': result['confidence'], 'sources': result['sources']})}\n\n"
        words = result["answer"].split(" ")
        for i in range(0, len(words), 6):
            chunk = " ".join(words[i : i + 6]) + (" " if i + 6 < len(words) else "")
            yield f"event: token\ndata: {json.dumps({'delta': chunk})}\n\n"
        yield f"event: done\ndata: {json.dumps(result)}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/api/ai/explain-code")
def explain_code_endpoint(req: ExplainCodeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    t0 = time.perf_counter()
    res = explain_code_line_by_line(req.code, req.language)
    rag_hits = rag_service.retrieve("programming", f"{res['language']} {req.question or ''} {req.code[:160]}", top_k=2, student_id=user.user_id)
    slm_out = None
    if slm_client.detect_active_backend()["mode"] != "deterministic_rag_hybrid":
        slm_out = slm_client.generate([
            {"role": "system", "content": "You are a programming tutor. Explain this code clearly line-by-line with time and space complexity."},
            {"role": "user", "content": f"Language: {res['language']}\n```{res['language']}\n{req.code}\n```\n{req.question or ''}"},
        ])
    analytics_store.log_interaction_topic(user.user_id, "programming", "code_explanation")
    return {
        "success": True,
        "data": {
            "language": res["language"],
            "explanation_markdown": slm_out["text"] if slm_out else res["markdown"],
            "line_explanations": res["line_explanations"],
            "sandbox_execution": res["sandbox_execution"],
            "sources": rag_hits,
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        },
    }


@app.post("/api/ai/debug-code")
def debug_code_endpoint(req: DebugCodeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    t0 = time.perf_counter()
    dbg = debug_code_with_sandbox(req.code, req.language, req.error_message, req.stdin)
    rag_hits = rag_service.retrieve("programming", f"debug {dbg['language']} {req.error_message} {req.code[:120]}", top_k=2, student_id=user.user_id)
    analytics_store.log_interaction_topic(user.user_id, "programming", "code_debugging")
    return {
        "success": True,
        "data": {
            "language": dbg["language"],
            "findings": dbg["findings"],
            "suggestions": dbg["suggestions"],
            "sandbox_result": dbg["sandbox_result"],
            "debug_markdown": dbg["markdown"],
            "sources": rag_hits,
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        },
    }


@app.post("/api/ai/generate-code")
def generate_code_endpoint(req: GenerateCodeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    t0 = time.perf_counter()
    lang = detect_language("", req.language)
    rag_hits = rag_service.retrieve("programming", f"{lang} {req.prompt}", top_k=3, student_id=user.user_id)
    slm_out = slm_client.generate([
        {"role": "system", "content": f"You are CodeAssess Programming Tutor. Generate clean {lang} code, expected output, and time/space complexity."},
        {"role": "user", "content": req.prompt},
    ])
    tpl = generate_verified_template_code(req.prompt, lang)
    if slm_out and slm_out.get("text"):
        md = slm_out["text"]
        code_str = ""
        expected_out = ""
    elif tpl:
        md = tpl["markdown"]
        code_str = tpl["code"]
        expected_out = tpl["expected_output"]
    else:
        snippet_ctx = rag_hits[0]["content"] if rag_hits else "No live GPU SLM server connected and no exact template matched."
        md = format_programming_response(
            understanding=f"Code generation request in **{lang.upper()}**: _{req.prompt}_",
            concept=snippet_ctx,
            logic="Connect a GPU SLM endpoint (`SLM_INFERENCE_URL` or Ollama `codeassess-slm`) for open-ended program synthesis.",
        )
        code_str = ""
        expected_out = ""

    analytics_store.log_interaction_topic(user.user_id, "programming", "code_generation")
    return {
        "success": True,
        "data": {
            "language": lang,
            "code": code_str,
            "expected_output": expected_out,
            "markdown": md,
            "sources": rag_hits,
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        },
    }


@app.post("/api/ai/solve-aptitude")
def solve_aptitude_endpoint(req: SolveAptitudeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    t0 = time.perf_counter()
    sol = solve_aptitude_problem(req.question)
    rag_hits = rag_service.retrieve("aptitude", req.question, top_k=3, student_id=user.user_id)
    if sol.needs_clarification or sol.solved:
        md = format_aptitude_response(req.question, sol, rag_hits)
    else:
        slm_out = slm_client.generate([
            {"role": "system", "content": "You are CodeAssess Aptitude Tutor. Show Given, Formula, Step-by-step calculation, Shortcut, and Final Answer."},
            {"role": "user", "content": req.question},
        ])
        if slm_out and slm_out.get("text"):
            md = slm_out["text"]
        elif rag_hits:
            excerpts = "\n\n".join(
                f"#### {h['title']} _({h.get('source', 'Book Reference')})_\n{_extract_relevant_excerpt(req.question, h['content'], 1200)}"
                for h in rag_hits[:2]
            )
            md = f"### Textbook & Concept Guide\n{excerpts}\n\n_Solved using retrieved textbook rules and worked examples (`Dual RAG`)._"
        else:
            md = "This problem did not match a deterministic solver pattern and no live SLM inference server is attached. Please rephrase with explicit numerical quantities or enable Ollama / GPU inference."
    analytics_store.log_interaction_topic(user.user_id, "aptitude", sol.topic or "aptitude_solving")
    return {
        "success": True,
        "data": {
            "solved_deterministically": sol.solved,
            "needs_clarification": sol.needs_clarification,
            "clarification_question": sol.clarification_question,
            "topic": sol.topic,
            "formula": sol.formula,
            "steps": sol.steps,
            "shortcut": sol.shortcut,
            "final_answer": sol.final_answer,
            "numerical_answer": sol.numerical_answer,
            "verified_by": sol.verified_by if sol.solved else None,
            "markdown": md,
            "sources": rag_hits,
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        },
    }


@app.post("/api/ai/generate-practice")
def generate_practice_endpoint(req: PracticeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    questions: List[Dict[str, Any]] = []
    plat_db = pathlib.Path(settings.platform_sqlite_path)
    if plat_db.exists():
        try:
            con = sqlite3.connect(str(plat_db))
            con.row_factory = sqlite3.Row
            if req.domain == "aptitude":
                rows = con.execute("SELECT id, category, subCategory, difficulty, question, optionsJson, correctOption, explanation, shortcutMethod FROM AptitudeQuestion WHERE isPublished = 1").fetchall()
                for r in rows:
                    if req.topic and req.topic.lower() not in (r["subCategory"] + " " + r["category"]).lower():
                        continue
                    if req.difficulty and req.difficulty.lower() != r["difficulty"].lower():
                        continue
                    questions.append({
                        "id": r["id"],
                        "domain": "aptitude",
                        "category": r["category"],
                        "topic": r["subCategory"],
                        "difficulty": r["difficulty"],
                        "question": r["question"],
                        "options": json.loads(r["optionsJson"] or "[]"),
                    })
                    if len(questions) >= req.count:
                        break
            else:
                rows = con.execute("SELECT id, title, description, difficulty, category, inputFormat, outputFormat FROM Question WHERE isPublished = 1").fetchall()
                for r in rows:
                    if req.topic and req.topic.lower() not in (r["category"] + " " + r["title"]).lower():
                        continue
                    if req.difficulty and req.difficulty.lower() != r["difficulty"].lower():
                        continue
                    questions.append({
                        "id": r["id"],
                        "domain": "programming",
                        "category": r["category"],
                        "title": r["title"],
                        "difficulty": r["difficulty"],
                        "description": r["description"],
                        "input_format": r["inputFormat"],
                        "output_format": r["outputFormat"],
                    })
                    if len(questions) >= req.count:
                        break
            con.close()
        except Exception as exc:
            logger.warning("Practice DB read warning: %s", exc)

    # Supplement from book-trained / curated deduplicated dataset if DB didn't fill requested count
    if len(questions) < req.count:
        proc_dir = pathlib.Path(__file__).resolve().parent.parent.parent / "slm_pipeline" / "processed"
        cand_path = proc_dir / "book_master_sft" / "test.jsonl"
        if not cand_path.exists():
            cand_path = proc_dir / "curated_5k" / "test.jsonl"
        if cand_path.exists():
            with open(cand_path, encoding="utf-8") as f:
                for line in f:
                    obj = json.loads(line)
                    if obj.get("domain") != req.domain:
                        continue
                    if req.topic and req.topic.lower() not in f"{obj.get('category','')} {obj.get('topic','')}".lower():
                        continue
                    if req.difficulty and req.difficulty.lower() != str(obj.get("difficulty", "")).lower():
                        continue
                    q_txt = next((m["content"] for m in obj["messages"] if m["role"] == "user"), "")
                    questions.append({
                        "id": obj["id"],
                        "domain": obj["domain"],
                        "category": obj["category"],
                        "topic": obj["topic"],
                        "difficulty": obj["difficulty"],
                        "question": q_txt,
                        "verification_status": obj.get("verification_status"),
                    })
                    if len(questions) >= req.count:
                        break

    return {"success": True, "data": {"count": len(questions), "questions": questions}}


@app.post("/api/ai/evaluate-answer")
def evaluate_answer_endpoint(req: EvaluateAnswerRequest, user: AuthUser = Depends(enforce_rate_limit)):
    # 1. Check platform AptitudeQuestion DB if question_id provided
    if req.question_id:
        plat_db = pathlib.Path(settings.platform_sqlite_path)
        if plat_db.exists():
            try:
                con = sqlite3.connect(str(plat_db))
                con.row_factory = sqlite3.Row
                is_admin = user.role.upper() in {"ADMIN", "FACULTY"}
                query_sql = (
                    "SELECT * FROM AptitudeQuestion WHERE id = ?"
                    if is_admin
                    else "SELECT * FROM AptitudeQuestion WHERE id = ? AND isPublished = 1"
                )
                row = con.execute(query_sql, (req.question_id,)).fetchone()
                con.close()
                if not row and not is_admin:
                    raise HTTPException(status_code=403, detail="Cannot evaluate unpublished assessment questions.")
                if row:
                    is_ok = req.student_answer.strip().upper() == str(row["correctOption"]).strip().upper()
                    analytics_store.record_topic_attempt(user.user_id, "aptitude", row["subCategory"], is_ok)
                    return {
                        "success": True,
                        "data": {
                            "correct": is_ok,
                            "student_answer": req.student_answer,
                            "correct_answer": row["correctOption"],
                            "explanation": row["explanation"],
                            "shortcut": row["shortcutMethod"],
                            "verified_by": "codeassess_question_bank",
                        },
                    }
            except Exception:
                pass

    # 2. Deterministic solver verification
    sol = solve_aptitude_problem(req.question)
    expected = req.expected_answer or sol.final_answer
    if sol.solved and sol.numerical_answer is not None:
        import re

        nums = re.findall(r"-?\d+(?:\.\d+)?", req.student_answer.replace(",", ""))
        if nums:
            stu_num = float(nums[-1])
            is_ok = abs(stu_num - sol.numerical_answer) < 1e-2
            analytics_store.record_topic_attempt(user.user_id, req.domain, sol.topic or req.topic, is_ok)
            return {
                "success": True,
                "data": {
                    "correct": is_ok,
                    "student_answer": req.student_answer,
                    "correct_answer": sol.final_answer,
                    "explanation": format_aptitude_response(req.question, sol),
                    "verified_by": sol.verified_by,
                },
            }

    if expected:
        is_ok = req.student_answer.strip().lower() == expected.strip().lower()
        analytics_store.record_topic_attempt(user.user_id, req.domain, req.topic, is_ok)
        return {
            "success": True,
            "data": {
                "correct": is_ok,
                "student_answer": req.student_answer,
                "correct_answer": expected,
                "verified_by": "exact_string_comparison",
            },
        }

    return {
        "success": True,
        "data": {
            "correct": None,
            "needs_clarification": True,
            "message": "Could not deterministically verify this answer without an expected_answer key or recognized numerical pattern.",
        },
    }


@app.post("/api/ai/evaluate-code")
def evaluate_code_endpoint(req: EvaluateCodeRequest, user: AuthUser = Depends(enforce_rate_limit)):
    cases = [tc.model_dump() for tc in req.test_cases]
    ev = code_runner.evaluate_test_cases(req.language, req.code, cases)
    analytics_store.record_topic_attempt(
        user.user_id,
        "programming",
        req.topic or "Coding Practice",
        bool(ev["all_passed"]),
        event_type="code_evaluation",
    )
    return {"success": True, "data": ev}


# ─── Supporting Persistence, Analytics & RAG Endpoints ────────────────────────
@app.get("/api/ai/analytics/progress")
def get_learning_progress(user: AuthUser = Depends(get_current_user)):
    return {"success": True, "data": analytics_store.get_personalized_analytics(user.user_id)}


@app.get("/api/ai/conversations")
def list_user_conversations(user: AuthUser = Depends(get_current_user)):
    return {"success": True, "data": analytics_store.list_conversations(user.user_id)}


@app.get("/api/ai/conversations/{conversation_id}")
def get_user_conversation(conversation_id: str, user: AuthUser = Depends(get_current_user)):
    conv = analytics_store.get_conversation_messages(user.user_id, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {"success": True, "data": conv}


@app.post("/api/ai/saved-explanations")
def save_explanation(req: SaveExplanationRequest, user: AuthUser = Depends(get_current_user)):
    saved = analytics_store.save_explanation(user.user_id, req.title, req.domain, req.content, req.topic)
    return {"success": True, "data": saved}


@app.get("/api/ai/saved-explanations")
def list_saved_explanations(user: AuthUser = Depends(get_current_user)):
    return {"success": True, "data": analytics_store.list_saved_explanations(user.user_id)}


@app.post("/api/ai/feedback")
def submit_feedback(req: FeedbackRequest, user: AuthUser = Depends(get_current_user)):
    rec = analytics_store.record_feedback(user.user_id, req.message_id, req.rating, req.comment)
    return {"success": True, "data": rec}


@app.post("/api/ai/rag/search")
def search_rag_endpoint(req: RagSearchRequest, user: AuthUser = Depends(enforce_rate_limit)):
    t0 = time.perf_counter()
    dom = (req.domain or "auto").strip().lower()
    if dom == "programming":
        hits = rag_service.retrieve("programming", req.query, top_k=req.top_k, student_id=user.user_id)
    elif dom == "aptitude":
        hits = rag_service.retrieve("aptitude", req.query, top_k=req.top_k, student_id=user.user_id)
    else:
        p_hits = rag_service.retrieve("programming", req.query, top_k=req.top_k, student_id=user.user_id)
        a_hits = rag_service.retrieve("aptitude", req.query, top_k=req.top_k, student_id=user.user_id)
        seen_ids = set()
        merged: List[Dict[str, Any]] = []
        for item in sorted(p_hits + a_hits, key=lambda x: x["score"], reverse=True):
            key = item.get("chunk_id") or (item.get("document_id"), item.get("snippet", "")[:60])
            if key not in seen_ids:
                seen_ids.add(key)
                merged.append(item)
        hits = merged[: req.top_k]

    enriched = []
    for h in hits:
        item = dict(h)
        item["excerpt"] = _extract_relevant_excerpt(req.query, h.get("content", ""), max_chars=1100)
        enriched.append(item)

    return {
        "success": True,
        "data": {
            "query": req.query,
            "domain": dom,
            "hits": enriched,
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        },
    }


@app.post("/api/ai/rag/ingest")
def ingest_rag_document(req: IngestRagRequest, user: AuthUser = Depends(get_current_user)):
    if user.role.upper() not in {"ADMIN", "FACULTY"}:
        raise HTTPException(status_code=403, detail="Admin privileges required for global RAG ingestion.")
    res = rag_service.ingest_document(
        domain=req.domain,
        title=req.title,
        content=req.content,
        category=req.category,
        topic=req.topic,
        difficulty=req.difficulty,
        source="Admin Upload",
    )
    return {"success": True, "data": res}


# ─── Whiteboard Video Learning Router (/api/v1/*) ─────────────────────────────
from slm_engine.whiteboard.router import router as whiteboard_router

app.include_router(whiteboard_router)
