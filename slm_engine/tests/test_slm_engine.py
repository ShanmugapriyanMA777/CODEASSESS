"""Comprehensive unit & integration test suite for CodeAssess-SLM Engine."""

from __future__ import annotations

import pathlib
import sys
import uuid

import jwt
from fastapi.testclient import TestClient

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from slm_engine.app.main import app  # noqa: E402
from slm_engine.config import settings  # noqa: E402
from slm_engine.engines.aptitude_solver import solve_aptitude_problem  # noqa: E402
from slm_engine.router.intent_router import classify_intent  # noqa: E402


def _make_token(user_id: str = "test-student-1", role: str = "STUDENT") -> str:
    return jwt.encode({"id": user_id, "email": "student@example.com", "role": role}, settings.jwt_secret, algorithm="HS256")


client = TestClient(app)


def test_health_and_model_info():
    r1 = client.get("/api/ai/health")
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["status"] == "healthy"
    assert d1["rag_documents"]["programming"] >= 3
    assert d1["rag_documents"]["aptitude"] >= 2

    r2 = client.get("/api/ai/model-info")
    assert r2.status_code == 200
    d2 = r2.json()
    assert set(d2["supported_languages"]) == {"C", "C++", "Python", "Java"}
    assert d2["rag_pipelines"] == ["programming_kb", "aptitude_kb"]


def test_auth_required():
    r = client.post("/api/ai/chat", json={"message": "Hello"})
    assert r.status_code == 401


def test_13_intent_classification_and_fallback():
    assert classify_intent("Fix bug in C:\n```c\nint *p; *p = 10;\n```").intent == "code_debugging"
    assert classify_intent("Explain this Python code line by line:\n```python\nprint(1+2)\n```").intent == "code_explanation"
    assert classify_intent("Write a C++ program for binary search").intent == "code_generation"
    assert classify_intent("Explain merge sort time complexity").intent == "algorithm_explanation"
    assert classify_intent("What is a hash table collision?").intent == "programming_question"
    assert classify_intent("Find simple interest on 4000 at 10% for 3 years").intent == "quantitative_aptitude"
    assert classify_intent("Find next number in series: 2, 4, 6, 8, ?").intent == "logical_reasoning"
    assert classify_intent("Spot the grammatical error in this sentence").intent == "verbal_ability"
    assert classify_intent("A table shows quarterly sales Q1=10, Q2=20").intent == "data_interpretation"
    assert classify_intent("If 6 people shake hands once, how many handshakes occur?").intent == "puzzle_solving"
    assert classify_intent("Generate 3 practice questions on Percentages").intent == "practice_question_generation"
    assert classify_intent("Check if option B is correct").intent == "answer_evaluation"
    fb = classify_intent("Hello how are you today?")
    assert fb.intent == "general_learning"
    assert fb.fallback_triggered is True


def test_aptitude_solver_and_ambiguity_handling():
    s1 = solve_aptitude_problem("Find the simple interest on ₹4000 at 10% per annum for 3 years.")
    assert s1.solved and s1.numerical_answer == 1200.0

    s2 = solve_aptitude_problem("A train 240 m long passes a pole in 16 seconds. How long will it take to cross a 420 m long platform?")
    assert s2.solved and s2.numerical_answer == 44.0

    # Ambiguity check: missing Time
    amb = solve_aptitude_problem("Calculate the simple interest on ₹4000 at 10% per annum.")
    assert amb.needs_clarification is True
    assert amb.solved is False


def test_all_post_endpoints_authenticated():
    fresh_uid = f"test-student-{uuid.uuid4().hex[:8]}"
    headers = {"Authorization": f"Bearer {_make_token(user_id=fresh_uid)}"}

    # 1. /chat (JSON)
    rc = client.post("/api/ai/chat", headers=headers, json={"message": "Calculate 15% of 200"})
    assert rc.status_code == 200
    assert "30" in rc.json()["data"]["answer"]

    # 2. /explain-code
    re = client.post("/api/ai/explain-code", headers=headers, json={"language": "python", "code": "x = 7\nprint(x * x)"})
    assert re.status_code == 200
    assert re.json()["data"]["sandbox_execution"]["stdout"].strip() == "49"

    # 3. /debug-code
    rd = client.post("/api/ai/debug-code", headers=headers, json={"language": "c", "code": "int *p;\n*p = 10;"})
    assert rd.status_code == 200
    assert len(rd.json()["data"]["findings"]) >= 1

    # 4. /generate-code
    rg = client.post("/api/ai/generate-code", headers=headers, json={"language": "python", "prompt": "Write binary search in python"})
    assert rg.status_code == 200
    assert "binary_search" in rg.json()["data"]["code"]

    # 5. /solve-aptitude
    rsa = client.post("/api/ai/solve-aptitude", headers=headers, json={"question": "An item costs ₹200. It is sold at a 20% profit. Find its selling price."})
    assert rsa.status_code == 200
    assert rsa.json()["data"]["numerical_answer"] == 240.0

    # 6. /generate-practice
    rgp = client.post("/api/ai/generate-practice", headers=headers, json={"domain": "aptitude", "count": 2})
    assert rgp.status_code == 200
    assert rgp.json()["data"]["count"] == 2

    # 7. /evaluate-answer & minimum-data analytics guardrail
    rea = client.post(
        "/api/ai/evaluate-answer",
        headers=headers,
        json={"question": "Calculate 15% of 200.", "student_answer": "30", "topic": "Percentages"},
    )
    assert rea.status_code == 200
    assert rea.json()["data"]["correct"] is True

    # 8. /evaluate-code (Python + C)
    rec = client.post(
        "/api/ai/evaluate-code",
        headers=headers,
        json={
            "language": "python",
            "code": "a, b = map(int, input().split())\nprint(a + b)",
            "test_cases": [{"input": "10 25", "expected_output": "35"}, {"input": "3 4", "expected_output": "7"}],
            "topic": "Basics",
        },
    )
    assert rec.status_code == 200
    assert rec.json()["data"]["all_passed"] is True

    # 9. /analytics/progress — verifies minimum attempt threshold guardrail (< 3 attempts -> insufficient data)
    ran = client.get("/api/ai/analytics/progress", headers=headers)
    assert ran.status_code == 200
    an_data = ran.json()["data"]
    assert an_data["minimum_attempts_threshold"] == 3
    assert len(an_data["insufficient_data_topics"]) >= 1


def test_week5_generate_endpoint_validation_fallback_and_logging():
    fresh_uid = f"test-week5-{uuid.uuid4().hex[:8]}"
    headers = {"Authorization": f"Bearer {_make_token(user_id=fresh_uid)}"}

    # Unauthenticated request rejected
    assert client.post("/api/ai/generate", json={"prompt": "Explain binary search"}).status_code == 401

    # Invalid payload validation (missing prompt/messages -> 422, invalid max_tokens -> 422)
    assert client.post("/api/ai/generate", headers=headers, json={}).status_code == 422
    assert client.post("/api/ai/generate", headers=headers, json={"prompt": "Hi", "temperature": 3.0}).status_code == 422

    # Valid aptitude + equation request falls back safely on CPU to verified deterministic solver & logs telemetry
    rg = client.post(
        "/api/ai/generate",
        headers=headers,
        json={"prompt": "Solve 3x + 7 = 22", "domain": "aptitude", "temperature": 0.2, "max_tokens": 300},
    )
    assert rg.status_code == 200
    data = rg.json()["data"]
    assert "5" in data["text"]
    assert data["fallback_used"] is True
    assert data["model_version"] == settings.model_version
    assert data["inference_id"]

    # Health & model-info reflect version, fallback, concurrency limit & logged inference counts
    rh = client.get("/api/ai/health")
    assert rh.status_code == 200
    hd = rh.json()
    assert hd["model_version"] == settings.model_version
    assert hd["runtime"]["concurrency_limit"] == settings.max_concurrent_inference
    assert hd["inference_metrics"]["total_calls"] >= 1


def test_week5_curated_dataset_schema_and_zero_leakage():
    import json

    proc_dir = ROOT / "slm_pipeline" / "processed" / "curated_5k"
    assert (proc_dir / "train.jsonl").exists()
    assert (proc_dir / "validation.jsonl").exists()
    assert (proc_dir / "test.jsonl").exists()

    required_week5_keys = {
        "id",
        "subject",
        "topic",
        "subtopic",
        "difficulty",
        "question",
        "correct_answer",
        "step_by_step_explanation",
        "conceptual_explanation",
        "common_mistakes",
        "verification_status",
        "source",
    }

    splits = {}
    for name in ("train", "validation", "test"):
        rows = [json.loads(ln) for ln in (proc_dir / f"{name}.jsonl").read_text(encoding="utf-8").splitlines() if ln.strip()]
        splits[name] = rows
        assert len(rows) > 0
        assert required_week5_keys.issubset(rows[0].keys())

    assert len(splits["train"]) + len(splits["validation"]) + len(splits["test"]) == 5000

    p_train = {" ".join(r["question"].lower().split()) for r in splits["train"]}
    p_val = {" ".join(r["question"].lower().split()) for r in splits["validation"]}
    p_test = {" ".join(r["question"].lower().split()) for r in splits["test"]}
    assert len(p_train & p_val) == 0
    assert len(p_train & p_test) == 0
    assert len(p_val & p_test) == 0
