"""Centralized runtime configuration for the CodeAssess-SLM FastAPI service."""

from __future__ import annotations

import os
import pathlib
from dataclasses import dataclass

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Settings:
    service_name: str = "CodeAssess-SLM Engine"
    version: str = "1.0.0"
    host: str = os.getenv("SLM_HOST", "0.0.0.0")
    port: int = int(os.getenv("SLM_PORT", "8000"))

    # Authentication (shares secret with existing Express backend when integrated)
    jwt_secret: str = os.getenv("JWT_SECRET") or "replace-with-a-secure-random-secret-key"
    service_api_key: str = os.getenv("SLM_INTERNAL_KEY") or "codeassess-local-dev-key"
    allow_anonymous_dev: bool = (os.getenv("SLM_ALLOW_ANON_DEV") or "false").lower() == "true"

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
