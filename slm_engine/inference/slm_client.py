"""
Unified SLM Inference Client for CodeAssess-SLM (Hardened Production Gateway).

Resolution priority (zero hardcoded fake LLM answers):
1. External GPU Inference Server (`SLM_INFERENCE_URL` — e.g., vLLM / TGI serving fine-tuned CodeAssess-SLM).
2. Local Ollama Server (`OLLAMA_BASE_URL` serving `codeassess-slm` GGUF or base Qwen2.5).
3. Local HuggingFace + PEFT LoRA Adapter (`SLM_ADAPTER_PATH` when CUDA GPU + trained adapter weights exist).
4. Deterministic Educational Engine Fallback (`settings.fallback_model_name`, mode="deterministic_rag_hybrid"):
   Dual RAG + SymPy/Exact Aptitude Math Solver + Isolated Code Sandbox.
"""

from __future__ import annotations

import json
import os
import pathlib
import threading
import time
from typing import Any, Dict, List, Optional

import httpx

from slm_engine.config import settings


class SlmInferenceClient:
    def __init__(self) -> None:
        self._hf_model = None
        self._hf_tokenizer = None
        self._cached_backend: Optional[Dict[str, Any]] = None
        self._last_probe_ts: float = 0.0
        self._last_error: str = ""
        self._load_lock = threading.Lock()
        self._active_lock = threading.Lock()
        self._active_requests = 0
        self._semaphore = threading.BoundedSemaphore(max(1, settings.max_concurrent_inference))

    def _adapter_weights_present(self) -> bool:
        ap = pathlib.Path(settings.adapter_path)
        if not ap.exists():
            return False
        weight_files = ("adapter_model.safetensors", "adapter_model.bin", "pytorch_model.bin")
        return (ap / "adapter_config.json").exists() and any((ap / wf).exists() for wf in weight_files)

    def get_version_info(self) -> Dict[str, Any]:
        version_file = pathlib.Path(settings.adapter_path).parent / "slm_model_version.json"
        if version_file.exists():
            try:
                data = json.loads(version_file.read_text(encoding="utf-8"))
                return {
                    "model_version": data.get("model_version") or settings.model_version,
                    "base_model": data.get("base_model") or settings.base_model_name,
                    "weights_status": data.get("weights_status", "UNKNOWN"),
                }
            except Exception:
                pass
        return {
            "model_version": settings.model_version,
            "base_model": settings.base_model_name,
            "weights_status": "TRAINED_GPU_ADAPTER" if self._adapter_weights_present() else "HYBRID_DETERMINISTIC_FALLBACK",
        }

    def detect_active_backend(self, force_refresh: bool = False) -> Dict[str, Any]:
        now = time.monotonic()
        if not force_refresh and self._cached_backend is not None and (now - self._last_probe_ts) < 15.0:
            return self._cached_backend

        adapter_weights = self._adapter_weights_present()
        ver = self.get_version_info()

        if settings.slm_inference_url:
            self._cached_backend = {
                "mode": "remote_gpu_inference",
                "provider": "CodeAssess GPU Inference Server (vLLM/TGI)",
                "model": settings.base_model_name,
                "model_version": ver["model_version"],
                "adapter_loaded": adapter_weights,
                "endpoint": settings.slm_inference_url,
            }
            self._last_probe_ts = now
            return self._cached_backend

        # Quick non-blocking check for local Ollama (cached 15s; skip loopback probe in cloud containers unless configured)
        if not (os.getenv("RENDER") and not os.getenv("OLLAMA_BASE_URL")):
            try:
                with httpx.Client(timeout=0.35) as client:
                    r = client.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags")
                    if r.status_code == 200:
                        models = [m.get("name", "") for m in r.json().get("models", [])]
                        chosen = next(
                            (m for m in models if settings.ollama_model in m or "qwen2.5" in m.lower()),
                            models[0] if models else None,
                        )
                        if chosen:
                            self._cached_backend = {
                                "mode": "ollama_local",
                                "provider": f"Ollama Local SLM ({chosen})",
                                "model": chosen,
                                "model_version": ver["model_version"],
                                "adapter_loaded": adapter_weights,
                                "endpoint": settings.ollama_base_url,
                            }
                            self._last_probe_ts = now
                            return self._cached_backend
            except Exception:
                pass

        # Check CUDA + local trained PEFT weights only when actual weights exist on disk
        if adapter_weights:
            try:
                import torch

                if torch.cuda.is_available():
                    self._cached_backend = {
                        "mode": "local_peft_cuda",
                        "provider": "Local CUDA PEFT LoRA Adapter",
                        "model": settings.base_model_name,
                        "model_version": ver["model_version"],
                        "adapter_loaded": True,
                        "endpoint": settings.adapter_path,
                    }
                    self._last_probe_ts = now
                    return self._cached_backend
            except Exception:
                pass

        self._cached_backend = {
            "mode": "deterministic_rag_hybrid",
            "provider": "CodeAssess Verified RAG + Symbolic/Code Sandbox Engine",
            "model": settings.fallback_model_name,
            "model_version": ver["model_version"],
            "adapter_loaded": adapter_weights,
            "base_model_target": settings.base_model_name,
            "fallback_model": settings.fallback_model_name,
            "note": (
                "No live GPU inference server, Ollama daemon, or CUDA PEFT weights active locally. "
                "Running deterministic aptitude/SymPy verification, Dual RAG, and isolated code sandbox; "
                "attach SLM_INFERENCE_URL, Ollama, or trained PEFT CUDA adapter for generative synthesis."
            ),
        }
        self._last_probe_ts = now
        return self._cached_backend

    def load_local_peft_model(self) -> bool:
        """Lazy thread-safe loader for HuggingFace base model + local PEFT LoRA adapter."""
        if self._hf_model is not None and self._hf_tokenizer is not None:
            return True
        if not self._adapter_weights_present():
            return False
        with self._load_lock:
            if self._hf_model is not None and self._hf_tokenizer is not None:
                return True
            try:
                import torch
                from peft import PeftModel
                from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

                if not torch.cuda.is_available():
                    self._last_error = "CUDA GPU not available for local PEFT model loading"
                    return False

                bnb = BitsAndBytesConfig(
                    load_in_4bit=True,
                    bnb_4bit_quant_type="nf4",
                    bnb_4bit_compute_dtype=torch.float16,
                    bnb_4bit_use_double_quant=True,
                )
                tok = AutoTokenizer.from_pretrained(settings.base_model_name)
                if tok.pad_token is None:
                    tok.pad_token = tok.eos_token
                base = AutoModelForCausalLM.from_pretrained(
                    settings.base_model_name,
                    quantization_config=bnb,
                    device_map="auto",
                )
                peft_model = PeftModel.from_pretrained(base, settings.adapter_path)
                peft_model.eval()
                self._hf_tokenizer = tok
                self._hf_model = peft_model
                return True
            except Exception as exc:
                self._last_error = f"PEFT load failed: {exc}"
                return False

    def unload_local_model(self) -> None:
        """Release loaded HuggingFace/PEFT model references safely."""
        with self._load_lock:
            self._hf_model = None
            self._hf_tokenizer = None
            try:
                import torch

                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
            except Exception:
                pass

    def get_runtime_status(self) -> Dict[str, Any]:
        backend = self.detect_active_backend()
        ver = self.get_version_info()
        with self._active_lock:
            active = self._active_requests
        return {
            "backend_mode": backend["mode"],
            "active_model": backend["model"],
            "model_version": ver["model_version"],
            "fallback_model": settings.fallback_model_name,
            "adapter_weights_present": self._adapter_weights_present(),
            "hf_model_loaded": self._hf_model is not None,
            "concurrency_limit": max(1, settings.max_concurrent_inference),
            "active_inferences": active,
            "inference_timeout_sec": settings.inference_timeout_sec,
            "last_error": self._last_error or None,
        }

    def generate(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.25,
        max_tokens: int = 900,
        timeout_sec: Optional[float] = None,
    ) -> Optional[Dict[str, Any]]:
        """Attempt live SLM generation with concurrency Semaphore + strict timeout handling."""
        backend = self.detect_active_backend()
        mode = backend["mode"]
        if mode == "deterministic_rag_hybrid":
            return None

        eff_timeout = max(1.0, float(timeout_sec or settings.inference_timeout_sec))
        eff_max_tokens = max(16, min(int(max_tokens), settings.max_tokens_cap))
        acquired = self._semaphore.acquire(timeout=min(5.0, eff_timeout))
        if not acquired:
            self._last_error = "SLM concurrency limit reached"
            return None

        with self._active_lock:
            self._active_requests += 1
        try:
            if mode == "remote_gpu_inference":
                headers = {"Content-Type": "application/json"}
                if settings.slm_inference_api_key:
                    headers["Authorization"] = f"Bearer {settings.slm_inference_api_key}"
                try:
                    with httpx.Client(timeout=eff_timeout) as client:
                        resp = client.post(
                            f"{settings.slm_inference_url.rstrip('/')}/v1/chat/completions",
                            headers=headers,
                            json={
                                "model": backend["model"],
                                "messages": messages,
                                "temperature": temperature,
                                "max_tokens": eff_max_tokens,
                            },
                        )
                        if resp.status_code == 200:
                            data = resp.json()
                            txt = data["choices"][0]["message"]["content"]
                            return {
                                "text": txt,
                                "model": backend["model"],
                                "model_version": backend["model_version"],
                                "backend_mode": mode,
                                "usage": data.get("usage", {}),
                            }
                        self._last_error = f"Remote GPU HTTP {resp.status_code}"
                except Exception as exc:
                    self._last_error = str(exc)[:200]
                    return None

            if mode == "ollama_local":
                try:
                    with httpx.Client(timeout=eff_timeout) as client:
                        resp = client.post(
                            f"{settings.ollama_base_url.rstrip('/')}/v1/chat/completions",
                            json={
                                "model": backend["model"],
                                "messages": messages,
                                "temperature": temperature,
                                "max_tokens": eff_max_tokens,
                            },
                        )
                        if resp.status_code == 200:
                            data = resp.json()
                            txt = data["choices"][0]["message"]["content"]
                            return {
                                "text": txt,
                                "model": f"ollama:{backend['model']}",
                                "model_version": backend["model_version"],
                                "backend_mode": mode,
                                "usage": data.get("usage", {}),
                            }
                        self._last_error = f"Ollama HTTP {resp.status_code}"
                except Exception as exc:
                    self._last_error = str(exc)[:200]
                    return None

            if mode == "local_peft_cuda":
                if not self.load_local_peft_model():
                    return None
                try:
                    import torch

                    prompt = self._hf_tokenizer.apply_chat_template(
                        messages, tokenize=False, add_generation_prompt=True
                    )
                    inputs = self._hf_tokenizer(prompt, return_tensors="pt").to(self._hf_model.device)
                    with torch.no_grad():
                        out_ids = self._hf_model.generate(
                            **inputs,
                            max_new_tokens=eff_max_tokens,
                            do_sample=temperature > 0.0,
                            temperature=max(0.01, temperature) if temperature > 0.0 else None,
                            pad_token_id=self._hf_tokenizer.eos_token_id,
                            max_time=eff_timeout,
                        )
                    gen_ids = out_ids[0][inputs["input_ids"].shape[-1] :]
                    txt = self._hf_tokenizer.decode(gen_ids, skip_special_tokens=True).strip()
                    return {
                        "text": txt,
                        "model": f"peft:{backend['model']}",
                        "model_version": backend["model_version"],
                        "backend_mode": mode,
                        "usage": {"completion_tokens": int(gen_ids.shape[0])},
                    }
                except Exception as exc:
                    self._last_error = str(exc)[:200]
                    return None

            return None
        finally:
            with self._active_lock:
                self._active_requests = max(0, self._active_requests - 1)
            self._semaphore.release()


slm_client = SlmInferenceClient()
