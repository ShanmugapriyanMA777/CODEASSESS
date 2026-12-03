"""Automated security regression tests for CodeAssess-SLM FastAPI service & Sandbox."""

from __future__ import annotations

import os
import sys
import pathlib

import jwt
from fastapi.testclient import TestClient

ROOT = pathlib.Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from slm_engine.app.main import app  # noqa: E402
from slm_engine.app.security import _sanitize_role  # noqa: E402
from slm_engine.config import settings  # noqa: E402
from slm_engine.sandbox.code_runner import SandboxCodeRunner  # noqa: E402

client = TestClient(app)


def _mint_token(user_id: str = "sec-student-1", role: str = "STUDENT", secret: str | None = None) -> str:
    return jwt.encode(
        {"id": user_id, "email": f"{user_id}@act.edu.in", "role": role},
        secret or settings.jwt_secret,
        algorithm="HS256",
    )


def test_unauthenticated_requests_are_rejected():
    for method, url, payload in [
        ("POST", "/api/ai/chat", {"message": "hello"}),
        ("POST", "/api/ai/rag/search", {"query": "binary search"}),
        ("GET", "/api/v1/admin/whiteboard/overview", None),
    ]:
        resp = client.request(method, url, json=payload)
        assert resp.status_code == 401, f"Expected 401 for {url}, got {resp.status_code}"


def test_forged_and_alg_none_jwts_are_rejected():
    bad_sig = _mint_token(secret="wrong-secret-key-at-least-32-chars!!")
    alg_none = jwt.encode({"id": "attacker", "role": "ADMIN"}, "", algorithm="none")

    for tok in (bad_sig, alg_none):
        resp = client.post(
            "/api/ai/rag/search",
            headers={"Authorization": f"Bearer {tok}"},
            json={"query": "arrays"},
        )
        assert resp.status_code == 401


def test_student_cannot_access_admin_endpoints_or_spurious_roles():
    student_tok = _mint_token(user_id="std-sec-1", role="STUDENT")
    r1 = client.get("/api/v1/admin/whiteboard/overview", headers={"Authorization": f"Bearer {student_tok}"})
    assert r1.status_code == 403

    r2 = client.post(
        "/api/ai/rag/ingest",
        headers={"Authorization": f"Bearer {student_tok}"},
        json={
            "domain": "programming",
            "title": "Unauthorized KB Upload",
            "content": "This is at least twenty characters of unauthorized content payload.",
            "category": "DSA",
            "topic": "DSA",
        },
    )
    assert r2.status_code == 403

    assert _sanitize_role("SUPERADMIN") == "STUDENT"
    assert _sanitize_role("ADMIN\n") == "ADMIN"


def test_internal_key_forgery_rejected():
    resp = client.get(
        "/api/v1/admin/whiteboard/overview",
        headers={
            "x-internal-key": "wrong-internal-key",
            "x-user-id": "attacker",
            "x-user-role": "ADMIN",
        },
    )
    assert resp.status_code == 401


def test_cors_blocks_untrusted_origins_and_sets_security_headers():
    resp = client.get("/api/ai/health", headers={"Origin": "https://evil-phishing.example.com"})
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") != "https://evil-phishing.example.com"
    assert resp.headers.get("access-control-allow-origin") != "*"
    assert resp.headers.get("x-content-type-options") == "nosniff"
    assert resp.headers.get("x-frame-options") == "DENY"

    allowed_resp = client.get("/api/ai/health", headers={"Origin": "https://codeassess-st77.vercel.app"})
    assert allowed_resp.headers.get("access-control-allow-origin") == "https://codeassess-st77.vercel.app"


def test_signed_media_rejects_path_traversal():
    resp = client.get("/api/v1/media/signed?path=../../secret.mp4&exp=9999999999&type=video&sig=0123456789abcdef")
    assert resp.status_code in (400, 403)


def test_sandbox_strips_host_secrets_and_enforces_size_limit():
    runner = SandboxCodeRunner()
    os.environ["SUPER_SECRET_TEST_TOKEN"] = "do-not-leak-me"
    os.environ["JWT_SECRET"] = "top-secret-jwt-value-for-test"
    try:
        res = runner._run_in_restricted_subprocess(
            "python",
            "import os\nprint(os.environ.get('SUPER_SECRET_TEST_TOKEN', 'CLEAN'))\nprint(os.environ.get('JWT_SECRET', 'CLEAN'))\n",
            "",
        )
        assert res.status == "Accepted"
        lines = [line.strip() for line in res.stdout.splitlines() if line.strip()]
        assert lines == ["CLEAN", "CLEAN"]

        oversized = runner.run("python", "x = 1\n" * 30000, "")
        assert oversized.status == "Compilation Error"
    finally:
        os.environ.pop("SUPER_SECRET_TEST_TOKEN", None)
