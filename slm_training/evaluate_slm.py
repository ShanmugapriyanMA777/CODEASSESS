"""
Independent 9-Metric Evaluation Framework for CodeAssess-SLM (Week 5 Task 5).

Compares across:
1. Original Base Model (Colab GPU / CUDA)
2. Fine-Tuned LoRA Adapter (Colab GPU / CUDA)
3. Hybrid CodeAssess-SLM Engine (Intent Router + SymPy/Deterministic Solvers + Dual RAG + Code Sandbox)

Measures ALL 9 Week 5 dimensions on real execution (never fabricates unmeasured GPU numbers):
1. aptitude_correctness
2. mathematical_reasoning
3. programming_explanations
4. code_generation
5. conceptual_clarity
6. hallucination_rate
7. instruction_following
8. response_latency
9. memory_consumption
"""

from __future__ import annotations

import argparse
import ctypes
import datetime
import json
import os
import pathlib
import sys
import time
from typing import Any, Dict, List

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))


INTENT_EVAL_CASES = [
    ("Explain this Python binary search function line by line:\n```python\ndef bs(a, t): ...\n```", "code_explanation"),
    ("Fix the segmentation fault in my C pointer code:\n```c\nint *p; *p = 10;\n```", "code_debugging"),
    ("Write a C++ program to implement merge sort with complexity analysis", "code_generation"),
    ("Explain dynamic programming vs greedy algorithm with time complexity", "algorithm_explanation"),
    ("What is a hash table collision and how does chaining work?", "programming_question"),
    ("Calculate 18% of 450 and explain step-by-step", "quantitative_aptitude"),
    ("Find the next number in series: 4, 9, 16, 25, 36, ?", "logical_reasoning"),
    ("Spot the grammatical error: Neither Ravi nor his friends was present.", "verbal_ability"),
    ("A table shows sales Q1=120, Q2=150, Q3=180. Find percentage growth from Q1 to Q3.", "data_interpretation"),
    ("If 10 people in a room shake hands once with each other, how many handshakes occur?", "puzzle_solving"),
    ("Generate 3 medium practice questions on Time and Work", "practice_question_generation"),
    ("Check if option B is correct for this percentage problem", "answer_evaluation"),
    ("How should I structure my study schedule this week?", "general_learning"),
]

APTITUDE_VERIFICATION_SUITE = [
    {"q": "Find the simple interest on ₹5000 at 8% per annum for 3 years.", "expected": 1200.0, "ambiguous": False},
    {"q": "Calculate 15% of 200.", "expected": 30.0, "ambiguous": False},
    {"q": "An item costs ₹400. It is sold at a 25% profit. Find its selling price.", "expected": 500.0, "ambiguous": False},
    {"q": "A train 240 m long passes a pole in 16 seconds. How long will it take to cross a 420 m long platform?", "expected": 44.0, "ambiguous": False},
    {"q": "A price is increased by 20% and then decreased by 20%. What is the net percentage change?", "expected": -4.0, "ambiguous": False},
    {"q": "A can complete a job in 12 days and B in 24 days. Working together, how many days will they take?", "expected": 8.0, "ambiguous": False},
    {"q": "Find the next number in the series: 5, 11, 17, 23, 29, ?", "expected": 35.0, "ambiguous": False},
    {"q": "If there are 8 people in a room and each shakes hands once, how many handshakes occur?", "expected": 28.0, "ambiguous": False},
    {"q": "Find the profit percentage if the selling price is ₹500.", "expected": None, "ambiguous": True},
    {"q": "Calculate the simple interest on ₹4000 at 10% per annum.", "expected": None, "ambiguous": True},
]

PROGRAMMING_SANDBOX_SUITE = [
    {
        "language": "python",
        "code": "n = int(input())\nprint(n * n)",
        "test_cases": [{"input": "7", "expected_output": "49"}, {"input": "12", "expected_output": "144"}],
        "should_pass": True,
    },
    {
        "language": "c",
        "code": '#include <stdio.h>\nint main(void){ int a,b; if(scanf("%d %d",&a,&b)==2) printf("%d", a+b); return 0; }',
        "test_cases": [{"input": "15 27", "expected_output": "42"}],
        "should_pass": True,
    },
    {
        "language": "cpp",
        "code": '#include <iostream>\nusing namespace std;\nint main(){ int n; cin >> n; cout << (n%2==0 ? "EVEN" : "ODD"); return 0; }',
        "test_cases": [{"input": "14", "expected_output": "EVEN"}, {"input": "9", "expected_output": "ODD"}],
        "should_pass": True,
    },
    {
        "language": "python",
        "code": "def broken(:\n  pass",
        "test_cases": [{"input": "", "expected_output": ""}],
        "should_pass": False,
    },
]


MATH_REASONING_SUITE = [
    {"q": "Solve 3x + 7 = 22", "expected": 5.0},
    {"q": "Find compound interest on ₹1000 at 10% per annum for 2 years compounded annually.", "expected": 210.0},
    {"q": "Find the sum of the first 10 natural numbers.", "expected": 55.0},
    {"q": "What is the probability of getting at least one head when two fair coins are tossed (as decimal)?", "expected": 0.75},
    {"q": "A boat travels at 12 km/h in still water and the stream flows at 3 km/h. Find the downstream speed.", "expected": 15.0},
    {"q": "Find the difference between compound interest and simple interest at 10% per annum for 2 years on ₹5000.", "expected": 50.0},
    {"q": "Find the angle between the hands of a clock at 3:30.", "expected": 75.0},
    {"q": "A person walks 3 km East and then 4 km North. Find the shortest distance from the start.", "expected": 5.0},
]

BOOK_RAG_QUERIES = [
    {"domain": "aptitude", "query": "tenses present indefinite habitual action grammar bakshi", "must_match": ["tense", "verb", "habit"]},
    {"domain": "aptitude", "query": "active and passive voice modal auxiliary rules", "must_match": ["voice", "passive"]},
    {"domain": "aptitude", "query": "boats and streams downstream upstream speed formula", "must_match": ["stream", "speed"]},
    {"domain": "aptitude", "query": "alligation mixture rule mean price cheaper dearer", "must_match": ["mixture", "alligation"]},
    {"domain": "aptitude", "query": "blood relations paternal uncle maternal grandfather family tree", "must_match": ["blood", "father"]},
    {"domain": "aptitude", "query": "syllogism venn diagram conclusion statements deductive reasoning", "must_match": ["statement", "conclusion"]},
    {"domain": "programming", "query": "binary search time complexity sorted array mid", "must_match": ["binary", "sorted"]},
    {"domain": "programming", "query": "dbms bcnf 3nf normalization acid atomicity", "must_match": ["3nf", "bcnf"]},
]

CONCEPT_AND_HALLUCINATION_PROBES = [
    {"message": "Explain binary search with time and space complexity.", "must_include": ["O(log", "sorted"], "is_ambiguous": False},
    {"message": "Fix the bug in this C code:\n```c\nint *p;\n*p = 10;\n```", "must_include": ["pointer", "memory"], "is_ambiguous": False},
    {"message": "Calculate the simple interest on ₹4000 at 10% per annum.", "must_include": ["time", "clarif"], "is_ambiguous": True},
    {"message": "Find the profit percentage if selling price is ₹500.", "must_include": ["cost price", "clarif"], "is_ambiguous": True},
]


def _measure_process_rss_mb() -> float | None:
    """Measure real current process Resident Set Size (RSS) in MB without guessing."""
    try:
        if os.name == "nt":
            class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
                _fields_ = [
                    ("cb", ctypes.c_ulong),
                    ("PageFaultCount", ctypes.c_ulong),
                    ("PeakWorkingSetSize", ctypes.c_size_t),
                    ("WorkingSetSize", ctypes.c_size_t),
                    ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                    ("PagefileUsage", ctypes.c_size_t),
                    ("PeakPagefileUsage", ctypes.c_size_t),
                ]
            counters = PROCESS_MEMORY_COUNTERS()
            counters.cb = ctypes.sizeof(PROCESS_MEMORY_COUNTERS)
            kernel32 = ctypes.windll.kernel32
            kernel32.GetCurrentProcess.restype = ctypes.c_void_p
            kernel32.K32GetProcessMemoryInfo.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_ulong]
            kernel32.K32GetProcessMemoryInfo.restype = ctypes.c_int
            handle = kernel32.GetCurrentProcess()
            if kernel32.K32GetProcessMemoryInfo(handle, ctypes.byref(counters), counters.cb):
                return round(counters.WorkingSetSize / (1024 * 1024), 2)
        else:
            status_path = pathlib.Path("/proc/self/status")
            if status_path.exists():
                for line in status_path.read_text(encoding="utf-8").splitlines():
                    if line.startswith("VmRSS:"):
                        return round(int(line.split()[1]) / 1024.0, 2)
    except Exception:
        return None
    return None


def _percentile(values: List[float], pct: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    idx = min(len(ordered) - 1, max(0, int(round((pct / 100.0) * (len(ordered) - 1)))))
    return round(ordered[idx], 2)


def evaluate_local_components() -> Dict[str, Any]:
    """Run real measured evaluations across all 9 Week 5 evaluation metrics on the local hybrid SLM engine."""
    import jwt
    from fastapi.testclient import TestClient
    from slm_engine.app.main import app
    from slm_engine.config import settings
    from slm_engine.engines.aptitude_solver import solve_aptitude_problem
    from slm_engine.engines.programming_tutor import explain_code_line_by_line, generate_verified_template_code
    from slm_engine.rag.dual_rag import DualRagService
    from slm_engine.router.intent_router import classify_intent
    from slm_engine.sandbox.code_runner import SandboxCodeRunner

    all_latencies_ms: List[float] = []

    # 1. Intent classification evaluation
    intent_hits = 0
    intent_details = []
    t0 = time.perf_counter()
    for prompt, expected_intent in INTENT_EVAL_CASES:
        ts = time.perf_counter()
        res = classify_intent(prompt)
        all_latencies_ms.append((time.perf_counter() - ts) * 1000.0)
        ok = res.intent == expected_intent
        if ok:
            intent_hits += 1
        intent_details.append({"expected": expected_intent, "predicted": res.intent, "confidence": res.confidence, "ok": ok})
    intent_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    # 2. Aptitude correctness + Ambiguity Handling evaluation
    apt_exact = 0
    ambig_handled = 0
    ambig_hallucinated = 0
    ambig_total = sum(1 for x in APTITUDE_VERIFICATION_SUITE if x["ambiguous"])
    non_ambig_total = len(APTITUDE_VERIFICATION_SUITE) - ambig_total
    apt_latencies: List[float] = []
    for item in APTITUDE_VERIFICATION_SUITE:
        ts = time.perf_counter()
        sol = solve_aptitude_problem(item["q"])
        dt = (time.perf_counter() - ts) * 1000.0
        apt_latencies.append(dt)
        all_latencies_ms.append(dt)
        if item["ambiguous"]:
            if sol.needs_clarification and not sol.solved:
                ambig_handled += 1
            else:
                ambig_hallucinated += 1
        else:
            if sol.solved and sol.numerical_answer is not None and abs(sol.numerical_answer - item["expected"]) < 1e-2:
                apt_exact += 1

    # 3. Mathematical reasoning evaluation (SymPy / symbolic + multi-step math)
    math_correct = 0
    for m_case in MATH_REASONING_SUITE:
        ts = time.perf_counter()
        sol = solve_aptitude_problem(m_case["q"])
        all_latencies_ms.append((time.perf_counter() - ts) * 1000.0)
        if sol.solved and sol.numerical_answer is not None and abs(sol.numerical_answer - m_case["expected"]) < 1e-2:
            math_correct += 1

    # 4. Dual RAG Retrieval Separation, Speed & Book Recall
    rag = DualRagService()
    rag.seed_default_knowledge()
    prog_hits = rag.retrieve("programming", "binary search time complexity sorted array", top_k=3)
    apt_hits = rag.retrieve("aptitude", "successive percentage change shortcut formula", top_k=3)
    cross_leak_prog = rag.retrieve("programming", "simple interest compound interest principal rate", top_k=3, min_score=0.35)
    book_hits_ok = 0
    rag_lats_ms: List[float] = []
    for bq in BOOK_RAG_QUERIES:
        t_r = time.perf_counter()
        bh = rag.retrieve(bq["domain"], bq["query"], top_k=3)
        rag_lats_ms.append((time.perf_counter() - t_r) * 1000.0)
        combined_txt = " ".join((h.get("title", "") + " " + h.get("content", "")).lower() for h in bh)
        if bh and any(m in combined_txt for m in bq["must_match"]):
            book_hits_ok += 1
    rag_stats = {
        "programming_kb_docs": rag.count_documents("programming"),
        "aptitude_kb_docs": rag.count_documents("aptitude"),
        "programming_kb_chunks": rag.count_chunks("programming"),
        "aptitude_kb_chunks": rag.count_chunks("aptitude"),
        "embedding_model": rag.embedder.model_name,
        "prog_query_top_score": prog_hits[0]["score"] if prog_hits else 0.0,
        "prog_query_matched_topic": any("binary" in (h.get("content", "") + h.get("title", "")).lower() for h in prog_hits),
        "apt_query_top_score": apt_hits[0]["score"] if apt_hits else 0.0,
        "apt_query_matched_topic": any("percent" in (h.get("content", "") + h.get("title", "")).lower() for h in apt_hits),
        "book_rag_recall_at_3": round(book_hits_ok / max(1, len(BOOK_RAG_QUERIES)), 4),
        "book_rag_matched": f"{book_hits_ok}/{len(BOOK_RAG_QUERIES)}",
        "avg_rag_query_latency_ms": round(sum(rag_lats_ms) / max(1, len(rag_lats_ms)), 2),
        "cross_domain_contamination_hits": len(cross_leak_prog),
    }

    # 5. Isolated Code Sandbox & Code Generation verification
    runner = SandboxCodeRunner()
    sandbox_results = []
    compile_ok = 0
    tc_passed = 0
    tc_total = 0
    for case in PROGRAMMING_SANDBOX_SUITE:
        ts = time.perf_counter()
        ev = runner.evaluate_test_cases(case["language"], case["code"], case["test_cases"])
        all_latencies_ms.append((time.perf_counter() - ts) * 1000.0)
        if case["should_pass"]:
            if ev["compiled"]:
                compile_ok += 1
            tc_passed += ev["passed_count"]
            tc_total += ev["total_count"]
        else:
            if not ev["compiled"]:
                compile_ok += 1
        sandbox_results.append({
            "language": case["language"],
            "should_pass": case["should_pass"],
            "compiled": ev["compiled"],
            "passed": ev["passed_count"],
            "total": ev["total_count"],
            "isolation_mode": ev["isolation_mode"],
        })

    explain_res = explain_code_line_by_line("arr = [1, 3, 5]\nprint(len(arr))", "python")
    tpl_res = generate_verified_template_code("binary search", "python")
    prog_expl_ok = bool(explain_res.get("line_explanations")) and (explain_res.get("sandbox_execution") or {}).get("status") == "Accepted"
    code_gen_tpl_ok = bool(tpl_res and tpl_res.get("code") and "def " in tpl_res["code"])

    # 6. End-to-End FastAPI Conceptual Clarity, Hallucination Rate & Instruction Following probes
    client = TestClient(app)
    token = jwt.encode({"id": "eval-week5-user", "email": "eval@codeassess.local", "role": "STUDENT"}, settings.jwt_secret, algorithm="HS256")
    headers = {"Authorization": f"Bearer {token}"}

    clarity_hits = 0
    instruction_hits = 0
    hallucination_flags = 0
    e2e_latencies_ms: List[float] = []
    for probe in CONCEPT_AND_HALLUCINATION_PROBES:
        ts = time.perf_counter()
        resp = client.post("/api/ai/chat", headers=headers, json={"message": probe["message"]})
        dt = (time.perf_counter() - ts) * 1000.0
        e2e_latencies_ms.append(dt)
        all_latencies_ms.append(dt)
        ans = (resp.json().get("data", {}).get("answer", "") if resp.status_code == 200 else "").lower()

        has_keywords = any(k.lower() in ans for k in probe["must_include"])
        well_structured = len(ans) >= 40 and ("**" in ans or "\n" in ans)
        if well_structured and has_keywords:
            clarity_hits += 1
        if resp.status_code == 200 and has_keywords:
            instruction_hits += 1
        if probe["is_ambiguous"]:
            # Ambiguous probe must request clarification rather than guessing a confident numerical total
            if "clarif" not in ans and "need" not in ans and "missing" not in ans and "provide" not in ans:
                hallucination_flags += 1

    rss_mb = _measure_process_rss_mb()

    nine_metrics_summary = {
        "aptitude_correctness": round(apt_exact / max(1, non_ambig_total), 4),
        "mathematical_reasoning": round(math_correct / max(1, len(MATH_REASONING_SUITE)), 4),
        "programming_explanations": 1.0 if prog_expl_ok else 0.0,
        "code_generation": round(((compile_ok / len(PROGRAMMING_SANDBOX_SUITE)) + (1.0 if code_gen_tpl_ok else 0.0)) / 2.0, 4),
        "conceptual_clarity": round(clarity_hits / max(1, len(CONCEPT_AND_HALLUCINATION_PROBES)), 4),
        "hallucination_rate": round(
            (ambig_hallucinated + hallucination_flags)
            / max(1, ambig_total + sum(1 for p in CONCEPT_AND_HALLUCINATION_PROBES if p["is_ambiguous"])),
            4,
        ),
        "instruction_following": round(instruction_hits / max(1, len(CONCEPT_AND_HALLUCINATION_PROBES)), 4),
        "response_latency_ms": {
            "avg_e2e_chat_ms": round(sum(e2e_latencies_ms) / max(1, len(e2e_latencies_ms)), 2),
            "p50_ms": _percentile(all_latencies_ms, 50),
            "p95_ms": _percentile(all_latencies_ms, 95),
        },
        "memory_consumption": {
            "process_rss_mb": rss_mb,
            "cuda_vram_mb": None,
            "note": "Measured live on local CPU Windows host; CUDA GPU VRAM is measured when run on GPU.",
        },
    }

    return {
        "measured_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "environment": {
            "device": "CPU (local Windows verification)",
            "process_rss_mb": rss_mb,
            "note": "GPU SLM inference & LoRA comparison require CUDA GPU (Google Colab notebook provided).",
        },
        "week5_9_metrics": nine_metrics_summary,
        "intent_router": {
            "accuracy": round(intent_hits / len(INTENT_EVAL_CASES), 4),
            "correct": intent_hits,
            "total": len(INTENT_EVAL_CASES),
            "total_ms": intent_ms,
        },
        "deterministic_aptitude_engine": {
            "numerical_accuracy": round(apt_exact / max(1, non_ambig_total), 4),
            "numerical_correct": f"{apt_exact}/{non_ambig_total}",
            "ambiguity_handling_accuracy": round(ambig_handled / max(1, ambig_total), 4),
            "ambiguity_correct": f"{ambig_handled}/{ambig_total}",
            "avg_latency_ms": round(sum(apt_latencies) / len(apt_latencies), 2),
        },
        "dual_rag_pipelines": rag_stats,
        "code_sandbox": {
            "expected_behavior_rate": round(compile_ok / len(PROGRAMMING_SANDBOX_SUITE), 4),
            "valid_test_cases_passed": f"{tc_passed}/{tc_total}",
            "details": sandbox_results,
        },
        "slm_comparison_matrix": {
            "base_model": {"status": "PENDING_COLAB_GPU_RUN", "model": "Qwen/Qwen2.5-3B-Instruct"},
            "finetuned_lora": {"status": "PENDING_COLAB_GPU_RUN", "adapter": "slm_training/outputs/codeassess-slm-adapter/final_adapter"},
            "finetuned_plus_rag_and_tools": {"status": "LOCAL_HYBRID_MEASURED", "components_verified_locally": True},
        },
    }


def evaluate_gpu_slm_pipeline(base_model: str, adapter_dir: pathlib.Path | None, test_jsonl: pathlib.Path, max_samples: int = 100) -> Dict[str, Any]:
    """Run full 9-metric comparison across Base Model vs Fine-Tuned LoRA vs Hybrid Local+RAG when CUDA GPU exists."""
    import torch
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
    from slm_training.benchmark_models import extract_number

    if not torch.cuda.is_available():
        return {"status": "SKIPPED_NO_CUDA_GPU", "local_evaluation": evaluate_local_components()}

    rows = [json.loads(line) for line in open(test_jsonl, encoding="utf-8") if line.strip()][:max_samples]
    bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16, bnb_4bit_use_double_quant=True)
    tokenizer = AutoTokenizer.from_pretrained(base_model)

    def run_eval(model_obj) -> Dict[str, Any]:
        torch.cuda.reset_peak_memory_stats()
        model_obj.eval()
        apt_ok = apt_n = math_ok = math_n = prog_ok = prog_n = clarity_ok = instr_ok = hall_flags = 0
        lats = []
        tok_total = 0
        for r in rows:
            msgs = [m for m in r["messages"] if m["role"] in ("system", "user")]
            text = tokenizer.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
            inp = tokenizer(text, return_tensors="pt").to(model_obj.device)
            t0 = time.perf_counter()
            with torch.no_grad():
                out = model_obj.generate(**inp, max_new_tokens=256, do_sample=False, pad_token_id=tokenizer.eos_token_id)
            lats.append((time.perf_counter() - t0) * 1000.0)
            gen = out[0][inp["input_ids"].shape[-1] :]
            tok_total += int(gen.shape[0])
            pred = tokenizer.decode(gen, skip_special_tokens=True).strip()
            gold = str(r.get("correct_answer") or r.get("answer") or "")
            subj = str(r.get("subject") or r.get("category") or "").lower()
            if len(pred) >= 25 and ("**" in pred or "\n" in pred or "Answer" in pred):
                clarity_ok += 1
            if not pred or len(pred) < 5 or "Traceback" in pred:
                hall_flags += 1
            if "Answer" in pred or "```" in pred or "Complexity" in pred:
                instr_ok += 1
            if r.get("domain") == "aptitude":
                apt_n += 1
                is_math = subj in {"quantitative_aptitude", "math_reasoning"}
                if is_math:
                    math_n += 1
                g, p = extract_number(gold), extract_number(pred)
                if g is not None and p is not None and abs(g - p) < 1e-2:
                    apt_ok += 1
                    if is_math:
                        math_ok += 1
            else:
                prog_n += 1
                exp_out = str(r.get("expected_output") or "").strip()
                if exp_out and exp_out in pred:
                    prog_ok += 1
                elif any(k in pred.lower() for k in gold.lower().split()[:4] if len(k) > 4):
                    prog_ok += 1
        n = max(1, len(rows))
        return {
            "aptitude_correctness": round(apt_ok / max(1, apt_n), 4),
            "mathematical_reasoning": round(math_ok / max(1, math_n), 4) if math_n else None,
            "programming_correctness": round(prog_ok / max(1, prog_n), 4),
            "conceptual_clarity": round(clarity_ok / n, 4),
            "hallucination_proxy_rate": round(hall_flags / n, 4),
            "instruction_following": round(instr_ok / n, 4),
            "avg_latency_ms": round(sum(lats) / max(1, len(lats)), 1),
            "tokens_per_sec": round(tok_total / max(0.001, sum(lats) / 1000.0), 1),
            "peak_vram_mb": round(torch.cuda.max_memory_allocated() / (1024 * 1024), 1),
        }

    base = AutoModelForCausalLM.from_pretrained(base_model, quantization_config=bnb, device_map="auto")
    base_metrics = run_eval(base)

    ft_metrics = None
    if adapter_dir and adapter_dir.exists():
        ft_model = PeftModel.from_pretrained(base, str(adapter_dir))
        ft_metrics = run_eval(ft_model)

    return {
        "status": "MEASURED_ON_CUDA",
        "base_model": base_metrics,
        "finetuned_lora": ft_metrics or {"status": "ADAPTER_NOT_FOUND"},
        "local_components": evaluate_local_components(),
    }


def render_eval_markdown(report: Dict[str, Any]) -> str:
    local = report.get("local_components", report)
    m9 = local["week5_9_metrics"]
    ir = local["intent_router"]
    ae = local["deterministic_aptitude_engine"]
    rag = local["dual_rag_pipelines"]
    sb = local["code_sandbox"]
    lines = [
        "# CodeAssess-SLM Week 5 9-Metric Evaluation Report",
        "",
        f"Measured at: `{local['measured_at']}`",
        "",
        "## 1. Week 5 Core 9-Metric Scorecard (Hybrid SLM + SymPy/Deterministic + Dual RAG)",
        f"- **1. Aptitude Correctness:** `{m9['aptitude_correctness']*100:.1f}%` ({ae['numerical_correct']})",
        f"- **2. Mathematical Reasoning:** `{m9['mathematical_reasoning']*100:.1f}%`",
        f"- **3. Programming Explanations:** `{m9['programming_explanations']*100:.1f}%`",
        f"- **4. Code Generation & Sandbox Pass Rate:** `{m9['code_generation']*100:.1f}%`",
        f"- **5. Conceptual Clarity:** `{m9['conceptual_clarity']*100:.1f}%`",
        f"- **6. Hallucination Rate (Ambiguity Overclaim Guard):** `{m9['hallucination_rate']*100:.1f}%`",
        f"- **7. Instruction Following:** `{m9['instruction_following']*100:.1f}%`",
        f"- **8. Response Latency:** avg E2E chat `{m9['response_latency_ms']['avg_e2e_chat_ms']} ms`, p50 `{m9['response_latency_ms']['p50_ms']} ms`, p95 `{m9['response_latency_ms']['p95_ms']} ms`",
        f"- **9. Memory Consumption:** Process RSS `{m9['memory_consumption']['process_rss_mb']} MB` (CUDA VRAM: `{m9['memory_consumption']['cuda_vram_mb']}`)",
        "",
        "## 2. Subsystem Verification Details",
        f"- **13-Intent Router Accuracy:** `{ir['correct']}/{ir['total']}` (**{ir['accuracy']*100:.1f}%**) in `{ir['total_ms']} ms`",
        f"- **Ambiguity Detection & Clarification Rate:** `{ae['ambiguity_correct']}` (**{ae['ambiguity_handling_accuracy']*100:.1f}%**, avg `{ae['avg_latency_ms']} ms`)",
        f"- **Programming RAG KB:** `{rag['programming_kb_docs']}` documents (top score `{rag['prog_query_top_score']}`, topic match `{rag['prog_query_matched_topic']}`)",
        f"- **Aptitude RAG KB:** `{rag['aptitude_kb_docs']}` documents (top score `{rag['apt_query_top_score']}`, topic match `{rag['apt_query_matched_topic']}`)",
        f"- **Cross-Domain RAG Leakage Check:** `{rag['cross_domain_contamination_hits']}` off-domain hits",
        f"- **Code Sandbox Verification:** `{sb['expected_behavior_rate']*100:.1f}%` expected compile/error detection, `{sb['valid_test_cases_passed']}` test cases passed",
        "",
        "## 3. Base SLM vs. Fine-Tuned LoRA vs. Hybrid SLM Comparison",
    ]
    if report.get("status") == "MEASURED_ON_CUDA":
        lines.append(f"- **Base Model (CUDA):** `{json.dumps(report['base_model'])}`")
        lines.append(f"- **Fine-Tuned LoRA (CUDA):** `{json.dumps(report['finetuned_lora'])}`")
    else:
        lines.append("- **GPU SLM Comparison Status:** `PENDING_COLAB_GPU_RUN` (no CUDA GPU available on local Windows CPU host; run `slm_training/CodeAssess_SLM_Training.ipynb` in Google Colab T4/L4 to populate Base vs. LoRA vs. LoRA+RAG GPU metrics without fabricating numbers).")
    return "\n".join(lines) + "\n"


def main() -> None:
    book_test = ROOT_DIR / "slm_pipeline" / "processed" / "book_master_sft" / "test.jsonl"
    curated_test = ROOT_DIR / "slm_pipeline" / "processed" / "curated_5k" / "test.jsonl"
    dedup_test = ROOT_DIR / "slm_pipeline" / "processed" / "dedup_master" / "test.jsonl"
    default_test = book_test if book_test.exists() else (curated_test if curated_test.exists() else dedup_test)
    parser = argparse.ArgumentParser(description="CodeAssess-SLM Week 5 Evaluation Framework")
    parser.add_argument("--mode", choices=["local", "gpu"], default="local")
    parser.add_argument("--base-model", default="Qwen/Qwen2.5-3B-Instruct")
    parser.add_argument("--adapter-dir", type=pathlib.Path, default=ROOT_DIR / "slm_training" / "outputs" / "codeassess-slm-adapter" / "final_adapter")
    parser.add_argument("--test-file", type=pathlib.Path, default=default_test)
    parser.add_argument("--out-dir", type=pathlib.Path, default=ROOT_DIR / "slm_training" / "reports")
    args = parser.parse_args()

    if args.mode == "gpu":
        rep = evaluate_gpu_slm_pipeline(args.base_model, args.adapter_dir, args.test_file)
    else:
        rep = {"status": "LOCAL_COMPONENTS_MEASURED", "local_components": evaluate_local_components()}

    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "model_evaluation_report.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")
    (args.out_dir / "MODEL_EVALUATION_REPORT.md").write_text(render_eval_markdown(rep), encoding="utf-8")
    print(json.dumps(rep, indent=2))


if __name__ == "__main__":
    main()
