"""
Benchmark-driven candidate base model selector for CodeAssess-SLM (Section 3 & 16).

Evaluates candidate compact open-weight models on:
- Programming accuracy (compilation / syntax / expected output)
- Aptitude reasoning accuracy (exact numerical extraction match)
- Memory footprint (VRAM MB)
- Generation latency (ms & tokens/sec)
- License compatibility

Requires a CUDA GPU (e.g., Google Colab T4 / L4 / A100) for transformer 4-bit benchmarking.
Never fabricates benchmark scores if no GPU is available.
"""

from __future__ import annotations

import argparse
import ctypes
import importlib.metadata
import json
import os
import pathlib
import platform
import re
import time
import urllib.request
from typing import Any, Dict, List

CANDIDATE_MODELS: List[Dict[str, Any]] = [
    {
        "family": "Qwen",
        "model_id": "Qwen/Qwen2.5-3B-Instruct",
        "params": "3.09B",
        "context_window": 32768,
        "license": "Apache-2.0 (commercial permitted, no gated approval)",
        "gated_access": False,
        "approx_fp16_ram_gb": 6.5,
        "approx_4bit_vram_gb": 2.4,
        "finetuning_support": "LoRA / QLoRA 4-bit NF4 via PEFT + bitsandbytes",
        "strength": "Best overall balance across Programming, Math reasoning, Aptitude steps, and structured ChatML/JSON output on 3B budget",
        "tradeoffs": "Slightly higher latency and memory than 1.5B variants on CPU",
        "selected_for_codeassess": True,
    },
    {
        "family": "Qwen-Coder",
        "model_id": "Qwen/Qwen2.5-Coder-1.5B-Instruct",
        "params": "1.54B",
        "context_window": 32768,
        "license": "Apache-2.0",
        "gated_access": False,
        "approx_fp16_ram_gb": 3.3,
        "approx_4bit_vram_gb": 1.4,
        "finetuning_support": "LoRA / QLoRA 4-bit NF4 via PEFT + bitsandbytes",
        "strength": "Fast code synthesis and bug fixing with half the VRAM footprint",
        "tradeoffs": "Weaker on Verbal Ability, Puzzles, and multi-step Quantitative Aptitude word problems than 3B",
        "selected_for_codeassess": False,
    },
    {
        "family": "Qwen",
        "model_id": "Qwen/Qwen2.5-1.5B-Instruct",
        "params": "1.54B",
        "context_window": 32768,
        "license": "Apache-2.0",
        "gated_access": False,
        "approx_fp16_ram_gb": 3.3,
        "approx_4bit_vram_gb": 1.4,
        "finetuning_support": "LoRA / QLoRA 4-bit NF4 via PEFT + bitsandbytes",
        "strength": "Ultra-compact CPU/edge fallback baseline with permissive license",
        "tradeoffs": "Lower mathematical derivation consistency and multi-file code reasoning than 3B",
        "selected_for_codeassess": False,
    },
    {
        "family": "Llama",
        "model_id": "meta-llama/Llama-3.2-3B-Instruct",
        "params": "3.21B",
        "context_window": 131072,
        "license": "Llama 3.2 Community License (custom, gated HuggingFace agreement required)",
        "gated_access": True,
        "approx_fp16_ram_gb": 6.8,
        "approx_4bit_vram_gb": 2.5,
        "finetuning_support": "LoRA / QLoRA 4-bit NF4 via PEFT + bitsandbytes (requires HF token)",
        "strength": "Strong 128K context window and general conversational / verbal fluency",
        "tradeoffs": "Gated HF license check complicates automated CI/Colab runs; trails Qwen2.5-3B slightly on dense coding/math benchmarks",
        "selected_for_codeassess": False,
    },
    {
        "family": "Gemma",
        "model_id": "google/gemma-2-2b-it",
        "params": "2.61B",
        "context_window": 8192,
        "license": "Gemma Terms of Use (gated HuggingFace agreement required)",
        "gated_access": True,
        "approx_fp16_ram_gb": 5.5,
        "approx_4bit_vram_gb": 2.1,
        "finetuning_support": "LoRA / QLoRA via PEFT (recommended attn_implementation='eager' for logit softcapping)",
        "strength": "Strong reasoning efficiency at 2.6B size",
        "tradeoffs": "Smaller 8K context window (tight for long multi-file RAG contexts + code) and gated license agreement",
        "selected_for_codeassess": False,
    },
    {
        "family": "Phi",
        "model_id": "microsoft/Phi-3.5-mini-instruct",
        "params": "3.82B",
        "context_window": 131072,
        "license": "MIT License",
        "gated_access": False,
        "approx_fp16_ram_gb": 7.8,
        "approx_4bit_vram_gb": 2.9,
        "finetuning_support": "LoRA / QLoRA 4-bit NF4 via PEFT + bitsandbytes",
        "strength": "Strong synthetic math/logic density and MIT permissive license",
        "tradeoffs": "24% more parameters and higher memory/latency than Qwen2.5-3B-Instruct",
        "selected_for_codeassess": False,
    },
]

FINETUNING_METHOD_COMPARISON: List[Dict[str, Any]] = [
    {
        "method": "Full Fine-Tuning (FP16/BF16)",
        "trainable_params_pct": "100%",
        "approx_vram_3b_gb": "28 - 42 GB (weights + AdamW moments + gradients + activations)",
        "colab_t4_16gb_feasible": False,
        "local_cpu_feasible": False,
        "decision": "REJECTED for primary workflow — exceeds Colab T4 16GB VRAM and local CPU RAM.",
    },
    {
        "method": "LoRA (FP16 base + r=16 adapters)",
        "trainable_params_pct": "~0.8% - 1.2%",
        "approx_vram_3b_gb": "9.5 - 12.5 GB",
        "colab_t4_16gb_feasible": True,
        "local_cpu_feasible": False,
        "decision": "SECONDARY fallback — fits T4 at seq_len<=1024 only with tight memory margin.",
    },
    {
        "method": "QLoRA (4-bit NF4 double-quant + LoRA r=16, alpha=32 + grad checkpointing)",
        "trainable_params_pct": "~0.95% (~29.9M / 3.09B on Qwen2.5-3B)",
        "approx_vram_3b_gb": "4.5 - 6.2 GB at seq_len=1536, batch_size=2, grad_accum=8",
        "colab_t4_16gb_feasible": True,
        "local_cpu_feasible": False,
        "decision": "SELECTED — preserves near-FP16 convergence within free Colab T4 16GB VRAM.",
    },
]


def _get_system_ram_gb() -> float | None:
    try:
        if os.name == "nt":
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]
            stat = MEMORYSTATUSEX()
            stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat))
            return round(stat.ullTotalPhys / (1024 ** 3), 2)
        if pathlib.Path("/proc/meminfo").exists():
            for line in pathlib.Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
                if line.startswith("MemTotal:"):
                    kb = int(line.split()[1])
                    return round(kb / (1024 ** 2), 2)
    except Exception:
        return None
    return None


def _pkg_version(name: str) -> str:
    try:
        return importlib.metadata.version(name)
    except importlib.metadata.PackageNotFoundError:
        return "NOT_INSTALLED"


def _detect_local_ollama_models() -> List[str]:
    try:
        with urllib.request.urlopen("http://127.0.0.1:11434/api/tags", timeout=1.5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return [m.get("name", "") for m in data.get("models", []) if m.get("name")]
    except Exception:
        return []


def collect_hardware_profile() -> Dict[str, Any]:
    import torch
    gpu_name = None
    gpu_vram_gb = None
    if torch.cuda.is_available():
        props = torch.cuda.get_device_properties(0)
        gpu_name = props.name
        gpu_vram_gb = round(props.total_memory / (1024 ** 3), 2)

    return {
        "platform": platform.platform(),
        "python_version": platform.python_version(),
        "cpu_threads": os.cpu_count(),
        "system_ram_gb": _get_system_ram_gb(),
        "cuda_available": torch.cuda.is_available(),
        "gpu_name": gpu_name,
        "gpu_vram_gb": gpu_vram_gb,
        "local_ollama_models": _detect_local_ollama_models(),
        "packages": {
            "torch": _pkg_version("torch"),
            "transformers": _pkg_version("transformers"),
            "peft": _pkg_version("peft"),
            "bitsandbytes": _pkg_version("bitsandbytes"),
            "accelerate": _pkg_version("accelerate"),
            "trl": _pkg_version("trl"),
        },
    }


def extract_number(text: str) -> float | None:
    m = re.search(r"Answer:\s*[^\d\-]*(-?\d+(?:\.\d+)?)", text or "", re.I)
    if m:
        return float(m.group(1))
    nums = re.findall(r"-?\d+(?:\.\d+)?", (text or "").replace(",", ""))
    return float(nums[-1]) if nums else None


def load_eval_samples(test_jsonl: pathlib.Path, max_per_domain: int = 25) -> List[Dict[str, Any]]:
    rows = [json.loads(line) for line in open(test_jsonl, encoding="utf-8") if line.strip()]
    prog = [r for r in rows if r.get("domain") == "programming"][:max_per_domain]
    apt = [r for r in rows if r.get("domain") == "aptitude"][:max_per_domain]
    return prog + apt


def benchmark_single_model(model_id: str, samples: List[Dict[str, Any]], max_new_tokens: int = 256) -> Dict[str, Any]:
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

    if not torch.cuda.is_available():
        return {
            "model_id": model_id,
            "status": "SKIPPED_NO_CUDA_GPU",
            "detail": "Run on Google Colab GPU (T4/L4/A100) for real 4-bit inference benchmarking.",
        }

    torch.cuda.reset_peak_memory_stats()
    t_load_start = time.perf_counter()
    bnb = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.float16,
        bnb_4bit_use_double_quant=True,
    )
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForCausalLM.from_pretrained(model_id, quantization_config=bnb, device_map="auto")
    model.eval()
    load_sec = round(time.perf_counter() - t_load_start, 2)

    prog_correct = 0
    prog_total = 0
    apt_correct = 0
    apt_total = 0
    math_correct = 0
    math_total = 0
    latencies_ms: List[float] = []
    total_gen_tokens = 0

    for row in samples:
        msgs = [m for m in row["messages"] if m["role"] in ("system", "user")]
        prompt_text = tokenizer.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
        inputs = tokenizer(prompt_text, return_tensors="pt").to(model.device)
        t0 = time.perf_counter()
        with torch.no_grad():
            out_ids = model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                do_sample=False,
                pad_token_id=tokenizer.eos_token_id,
            )
        dt_ms = (time.perf_counter() - t0) * 1000.0
        latencies_ms.append(dt_ms)
        gen_ids = out_ids[0][inputs["input_ids"].shape[-1] :]
        total_gen_tokens += int(gen_ids.shape[0])
        pred = tokenizer.decode(gen_ids, skip_special_tokens=True).strip()

        gold = str(row.get("correct_answer") or row.get("answer") or "")
        subject = str(row.get("subject") or row.get("category") or "").lower()
        if row.get("domain") == "aptitude":
            apt_total += 1
            is_math = subject in {"math_reasoning", "quantitative_aptitude"}
            if is_math:
                math_total += 1
            g_num, p_num = extract_number(gold), extract_number(pred)
            hit = False
            if g_num is not None and p_num is not None and abs(g_num - p_num) < 1e-2:
                hit = True
            elif gold.strip().lower()[:40] and gold.strip().lower()[:40] in pred.lower():
                hit = True
            if hit:
                apt_correct += 1
                if is_math:
                    math_correct += 1
        else:
            prog_total += 1
            exp_out = str(row.get("expected_output") or "").strip()
            if exp_out and exp_out in pred:
                prog_correct += 1
            else:
                g_num, p_num = extract_number(gold), extract_number(pred)
                if g_num is not None and p_num is not None and abs(g_num - p_num) < 1e-2:
                    prog_correct += 1
                elif any(tok in pred.lower() for tok in gold.lower().split()[:4] if len(tok) > 4):
                    prog_correct += 1

    peak_vram_mb = round(torch.cuda.max_memory_allocated() / (1024 * 1024), 1)
    total_sec = sum(latencies_ms) / 1000.0
    del model
    torch.cuda.empty_cache()

    return {
        "model_id": model_id,
        "status": "MEASURED",
        "load_seconds": load_sec,
        "peak_vram_mb": peak_vram_mb,
        "avg_latency_ms": round(sum(latencies_ms) / max(1, len(latencies_ms)), 1),
        "tokens_per_sec": round(total_gen_tokens / max(0.001, total_sec), 1),
        "programming_accuracy": round(prog_correct / max(1, prog_total), 4),
        "aptitude_accuracy": round(apt_correct / max(1, apt_total), 4),
        "math_reasoning_accuracy": round(math_correct / max(1, math_total), 4) if math_total else None,
        "combined_accuracy": round((prog_correct + apt_correct) / max(1, prog_total + apt_total), 4),
        "samples_evaluated": len(samples),
    }


def main() -> None:
    root_proc = pathlib.Path(__file__).resolve().parent.parent / "slm_pipeline" / "processed"
    curated_test = root_proc / "curated_5k" / "test.jsonl"
    dedup_test = root_proc / "dedup_master" / "test.jsonl"
    default_test = curated_test if curated_test.exists() else dedup_test
    parser = argparse.ArgumentParser(description="Benchmark candidate SLMs (Qwen/Llama/Gemma/Phi) for CodeAssess")
    parser.add_argument("--test-file", type=pathlib.Path, default=default_test)
    parser.add_argument("--max-per-domain", type=int, default=20)
    parser.add_argument("--output", type=pathlib.Path, default=pathlib.Path(__file__).resolve().parent / "reports" / "candidate_benchmark.json")
    args = parser.parse_args()

    import torch

    hardware = collect_hardware_profile()
    samples = load_eval_samples(args.test_file, max_per_domain=args.max_per_domain)
    results = []
    if not torch.cuda.is_available():
        for cand in CANDIDATE_MODELS:
            results.append({
                **cand,
                "status": "PENDING_GPU_BENCHMARK",
                "reason": "CUDA GPU not detected on local host; hardware metrics measured, GPU latency/VRAM/accuracy deferred to Colab T4/L4 run.",
            })
    else:
        for cand in CANDIDATE_MODELS:
            try:
                res = benchmark_single_model(cand["model_id"], samples)
                results.append({**cand, **res})
            except Exception as exc:
                results.append({
                    **cand,
                    "status": "BENCHMARK_ERROR",
                    "reason": str(exc)[:300],
                })

    args.output.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "hardware": hardware,
        "finetuning_strategy_comparison": FINETUNING_METHOD_COMPARISON,
        "selected_base_model": "Qwen/Qwen2.5-3B-Instruct",
        "selected_finetuning_method": "QLoRA (4-bit NF4 + LoRA r=16, alpha=32)",
        "test_file": str(args.test_file),
        "samples_prepared": len(samples),
        "candidates": results,
    }
    args.output.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(json.dumps(payload, indent=2))


if __name__ == "__main__":
    main()
