"""Centralized runtime configuration for the CodeAssess-SLM FastAPI service."""

from __future__ import annotations

import hashlib
import hmac
import os
import pathlib
import secrets
from dataclasses import dataclass

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent

_TRIVIAL_JWT_SECRETS = {
    "",
    "replace-with-a-secure-random-secret-key",
    "fallback-secret",
    "secret",
    "changeme",
}

_TRIVIAL_INTERNAL_KEYS = {
    "",
    "codeassess-local-dev-key",
    "changeme",
}

_EPHEMERAL_JWT_SECRET = secrets.token_hex(32)
_EPHEMERAL_INTERNAL_KEY = secrets.token_hex(32)


def _is_production_runtime() -> bool:
    env = (os.getenv("SLM_ENV") or os.getenv("NODE_ENV") or "").strip().lower()
    return env == "production" or bool(os.getenv("RENDER"))


def _resolve_jwt_secret() -> str:
    val = (os.getenv("JWT_SECRET") or "").strip()
    if val and val not in _TRIVIAL_JWT_SECRETS and len(val) >= 16:
        return val
    seed = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("DATABASE_URL") or ""
    if seed:
        return hmac.new(seed.encode("utf-8"), b"codeassess-jwt-derived-v1", hashlib.sha256).hexdigest()
    return _EPHEMERAL_JWT_SECRET


def _resolve_internal_key() -> str:
    val = (os.getenv("SLM_INTERNAL_KEY") or "").strip()
    if val and val not in _TRIVIAL_INTERNAL_KEYS:
        return val
    if not _is_production_runtime():
        return val or "codeassess-local-dev-key"
    seed = os.getenv("JWT_SECRET") or os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("DATABASE_URL") or ""
    if seed:
        return hmac.new(seed.encode("utf-8"), b"codeassess-slm-internal-v1", hashlib.sha256).hexdigest()
    return _EPHEMERAL_INTERNAL_KEY


@dataclass(frozen=True)
class Settings:
    service_name: str = "CodeAssess-SLM Engine"
    version: str = "1.0.0"
    host: str = os.getenv("SLM_HOST", "0.0.0.0")
    port: int = int(os.getenv("SLM_PORT", "8000"))
    is_production: bool = _is_production_runtime()

    # Authentication (shares secret with existing Express backend when integrated)
    jwt_secret: str = _resolve_jwt_secret()
    service_api_key: str = _resolve_internal_key()
    allow_anonymous_dev: bool = (not _is_production_runtime()) and (
        (os.getenv("SLM_ALLOW_ANON_DEV") or "false").lower() == "true"
    )
    cors_origins: str = os.getenv("CORS_ORIGIN", "")

    # Database & Vector Storage
    database_url: str = os.getenv("DATABASE_URL", "")
    rag_sqlite_path: str = os.getenv(
        "SLM_RAG_DB_PATH",
        str(ROOT_DIR / "slm_engine" / "data" / "slm_rag_and_state.db"),
    )
    platform_sqlite_path: str = os.getenv(
        "CODEASSESS_PLATFORM_DB",
        str(ROOT_DIR / "backend" / "prisma" / "dev.db"),
    )
    curriculum_json_path: str = os.getenv(
        "CODEASSESS_CURRICULUM_JSON",
        str(ROOT_DIR / "backend" / "assets" / "knowledge" / "codeassess_curriculum.json"),
    )

    # Embeddings (BGE preferred, deterministic semantic fallback if offline/uninstalled)
    bge_model_name: str = os.getenv("SLM_EMBEDDING_MODEL", "BAAI/bge-small-en-v1.5")
    enable_bge_download: bool = os.getenv("SLM_ENABLE_BGE_DOWNLOAD", "false").lower() == "true"

    # SLM Inference Gateway & Model Versioning
    base_model_name: str = os.getenv("SLM_BASE_MODEL", "Qwen/Qwen2.5-3B-Instruct")
    model_version: str = os.getenv("SLM_MODEL_VERSION", "codeassess-slm-v2.0.0-books")
    fallback_model_name: str = os.getenv("SLM_FALLBACK_MODEL", "codeassess-slm-book-hybrid-v2")
    adapter_path: str = os.getenv(
        "SLM_ADAPTER_PATH",
        str(ROOT_DIR / "slm_training" / "outputs" / "codeassess-slm-adapter" / "final_adapter"),
    )
    slm_inference_url: str = os.getenv("SLM_INFERENCE_URL", "")  # vLLM / TGI / OpenAI-compatible URL
    slm_inference_api_key: str = os.getenv("SLM_INFERENCE_API_KEY", "")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "codeassess-slm")
    inference_timeout_sec: float = float(os.getenv("SLM_INFERENCE_TIMEOUT_SEC", "30.0"))
    max_concurrent_inference: int = int(os.getenv("SLM_MAX_CONCURRENT", "4"))
    max_tokens_cap: int = int(os.getenv("SLM_MAX_TOKENS_CAP", "1500"))

    # Isolated Sandbox Execution
    sandbox_mode: str = os.getenv("CODE_SANDBOX_MODE", "auto")  # auto | docker | subprocess
    sandbox_docker_image: str = os.getenv("CODE_SANDBOX_IMAGE", "codeassess-sandbox:latest")
    sandbox_timeout_sec: float = float(os.getenv("CODE_SANDBOX_TIMEOUT_SEC", "5.0"))
    sandbox_memory_mb: int = int(os.getenv("CODE_SANDBOX_MEMORY_MB", "128"))

    # Rate limiting & routing
    rate_limit_per_min: int = int(os.getenv("SLM_RATE_LIMIT_PER_MIN", "60"))
    intent_confidence_threshold: float = float(os.getenv("SLM_INTENT_THRESHOLD", "0.55"))


settings = Settings()
