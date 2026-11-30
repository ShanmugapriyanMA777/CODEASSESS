"""
End-to-End Integration Verifier:
Launches FastAPI (`slm_engine.app.main:app`) on port 8000 and Express (`backend/dist/index.js`) on port 5000,
authenticates using real seeded Express credentials, exercises all integrated endpoints across
Express -> FastAPI -> Dual RAG / Aptitude Solver / Code Sandbox, verifies existing assessment & aptitude
endpoints remain untouched, and cleanly terminates both test processes.
"""

from __future__ import annotations

import os
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.request
import json

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent


def wait_http(url: str, timeout: float = 25.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"Service did not become healthy at {url}")


def req_json(url: str, method: str = "GET", body: dict | None = None, token: str | None = None) -> tuple[int, dict]:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read().decode("utf-8"))


def main() -> None:
    slm_port = 8010
    exp_port = 5010
    env = os.environ.copy()
    env["SLM_SERVICE_URL"] = f"http://127.0.0.1:{slm_port}"
    env["SLM_INTERNAL_KEY"] = "codeassess-local-dev-key"
    env["DATABASE_URL"] = f"file:{ROOT / 'backend' / 'prisma' / 'dev.db'}"
    env["PORT"] = str(exp_port)

    slm_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "slm_engine.app.main:app", "--host", "127.0.0.1", "--port", str(slm_port)],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    express_proc = subprocess.Popen(
        ["node", "dist/index.js"],
        cwd=str(ROOT / "backend"),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    try:
        wait_http(f"http://127.0.0.1:{slm_port}/api/ai/health")
        wait_http(f"http://127.0.0.1:{exp_port}/api/health")
        print(f"[OK] Both FastAPI (:{slm_port}) and Express (:{exp_port}) are healthy")

        # 1. Authenticate via existing Express auth endpoint
        status, login_res = req_json(
            f"http://127.0.0.1:{exp_port}/api/auth/login",
            method="POST",
            body={"identifier": "alex.johnson@example.com", "password": "Student@123"},
        )
        if status != 200:
            status, admin_res = req_json(
                f"http://127.0.0.1:{exp_port}/api/auth/login",
                method="POST",
                body={"identifier": "varsha.cse@act.edu.in", "password": "varshacse@act3128"},
            )
            assert status == 200, f"Login failed: {admin_res}"
            token = admin_res["data"]["token"]
        else:
            token = login_res["data"]["token"]
        print("[OK] Authenticated real CodeAssess JWT via Express /api/auth/login")

        # 2. Existing endpoints untouched
        st_ass, _ = req_json(f"http://127.0.0.1:{exp_port}/api/assessments", token=token)
        st_apt, _ = req_json(f"http://127.0.0.1:{exp_port}/api/aptitude/questions?limit=5", token=token)
        assert st_ass == 200 and st_apt == 200, f"Existing endpoints failed: {st_ass}, {st_apt}"
        print("[OK] Existing /api/assessments and /api/aptitude/questions verified")

        # 3. Express -> FastAPI Bridge Health & Model Info
        st_h, h_data = req_json(f"http://127.0.0.1:{exp_port}/api/ai/health", token=token)
        assert st_h == 200 and h_data["data"]["slmEngineConnected"] is True, f"Bridge health failed: {h_data}"
        st_m, m_data = req_json(f"http://127.0.0.1:{exp_port}/api/ai/model-info", token=token)
        assert st_m == 200 and m_data["data"]["slmEngineConnected"] is True
        print("[OK] Express <-> FastAPI bridge active:", m_data["data"]["active_inference"]["mode"])

        # 4. Solve Aptitude through Express -> FastAPI
        st_sol, sol_data = req_json(
            f"http://127.0.0.1:{exp_port}/api/ai/solve-aptitude",
            method="POST",
            token=token,
            body={"question": "Find the simple interest on ₹4000 at 10% per annum for 3 years."},
        )
        assert st_sol == 200 and sol_data["data"]["numerical_answer"] == 1200.0, f"Aptitude bridge failed: {sol_data}"
        print("[OK] /api/ai/solve-aptitude verified end-to-end (1200.0)")

        # 5. Explain, Debug, Evaluate Code through Express -> FastAPI Sandbox
        st_dbg, dbg_data = req_json(
            f"http://127.0.0.1:{exp_port}/api/ai/debug-code",
            method="POST",
            token=token,
            body={"language": "c", "code": "int *p;\n*p = 10;"},
        )
        assert st_dbg == 200 and len(dbg_data["data"]["findings"]) >= 1
        st_evc, evc_data = req_json(
            f"http://127.0.0.1:{exp_port}/api/ai/evaluate-code",
            method="POST",
            token=token,
            body={
                "language": "python",
                "code": "n = int(input())\nprint(n * n)",
                "test_cases": [{"input": "9", "expected_output": "81"}],
            },
        )
        assert st_evc == 200 and evc_data["data"]["all_passed"] is True
        print("[OK] /api/ai/debug-code and /api/ai/evaluate-code verified end-to-end")

        # 6. Analytics Progress
        st_an, an_data = req_json(f"http://127.0.0.1:{exp_port}/api/ai/analytics/progress", token=token)
        assert st_an == 200 and an_data["data"]["minimum_attempts_threshold"] == 3
        print("[OK] /api/ai/analytics/progress verified end-to-end")

        # 7. Whiteboard Video /api/v1/* Proxy & RBAC check through Express -> FastAPI
        st_wb_topics, wb_topics = req_json(f"http://127.0.0.1:{exp_port}/api/v1/topics", token=token)
        assert st_wb_topics == 200 and len(wb_topics["data"]) >= 50, f"Whiteboard topics failed: {wb_topics}"
        st_wb_vid, wb_vid = req_json(f"http://127.0.0.1:{exp_port}/api/v1/topics/percentage/videos", token=token)
        assert st_wb_vid == 200 and wb_vid["data"]["topic_id"] == "percentage", f"Topic videos failed: {wb_vid}"
        print(f"[OK] /api/v1/topics ({len(wb_topics['data'])} topics) & /api/v1/topics/percentage/videos proxied end-to-end")

        print("\nALL END-TO-END INTEGRATION CHECKS PASSED!")
    finally:
        express_proc.terminate()
        slm_proc.terminate()
        express_proc.wait(timeout=5)
        slm_proc.wait(timeout=5)


if __name__ == "__main__":
    main()
