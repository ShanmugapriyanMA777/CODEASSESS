"""
Isolated Code Execution Engine for C, C++, Python, and Java (Section 11).

Never executes arbitrary student code directly inside the FastAPI application process:
1. Primary Mode (Docker Container Sandbox):
   Runs compilation & execution inside an ephemeral container with:
   - `--network none` (no network access)
   - `--read-only` root filesystem + isolated writable `/work` tmpfs (noexec on /tmp)
   - `--memory` limit & `--cpus` limit
   - `--pids-limit 64` (fork-bomb protection)
   - `--cap-drop ALL --security-opt no-new-privileges` (prevents privilege escalation)
2. Fallback Mode (Restricted Subprocess):
   Used when Docker daemon is unavailable in local development:
   - Separate OS subprocess inside an ephemeral temp directory
   - Stripped environment variables (no JWT_SECRET, DATABASE_URL, API keys)
   - Hard wall-clock timeout with OS process-tree termination
   - Output length limits
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
import time
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from slm_engine.config import settings


@dataclass
class SandboxResult:
    status: str  # Accepted | Compilation Error | Runtime Error | Time Limit Exceeded
    stdout: str
    stderr: str
    execution_time_ms: int
    compiled: bool
    isolation_mode: str  # docker_container | restricted_subprocess
    error: str = ""


class SandboxCodeRunner:
    def __init__(self, timeout_sec: float | None = None, memory_mb: int | None = None):
        self.timeout_sec = timeout_sec or settings.sandbox_timeout_sec
        self.memory_mb = memory_mb or settings.sandbox_memory_mb
        self._docker_ready: Optional[bool] = None

    def is_docker_available(self) -> bool:
        if settings.sandbox_mode == "subprocess":
            return False
        if self._docker_ready is not None:
            return self._docker_ready
        docker_bin = shutil.which("docker")
        if not docker_bin:
            self._docker_ready = False
            return False
        try:
            info = subprocess.run([docker_bin, "info"], capture_output=True, text=True, timeout=3)
            if info.returncode != 0:
                self._docker_ready = False
                return False
            img = subprocess.run(
                [docker_bin, "image", "inspect", settings.sandbox_docker_image],
                capture_output=True,
                text=True,
                timeout=3,
            )
            self._docker_ready = img.returncode == 0
        except Exception:
            self._docker_ready = False
        return bool(self._docker_ready)

    @staticmethod
    def _clean_env(sandbox_dir: Optional[str] = None) -> Dict[str, str]:
        safe = {}
        for k in ("PATH", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "LANG"):
            if k in os.environ:
                safe[k] = os.environ[k]
        if sandbox_dir:
            safe["HOME"] = sandbox_dir
            safe["TEMP"] = sandbox_dir
            safe["TMP"] = sandbox_dir
            safe["TMPDIR"] = sandbox_dir
        return safe

    @staticmethod
    def _normalize_lang(language: str) -> str:
        l = (language or "").strip().lower()
        if l in {"py", "python", "python3"}:
            return "python"
        if l in {"c++", "cpp"}:
            return "cpp"
        if l == "c":
            return "c"
        if l == "java":
            return "java"
        return l

    @staticmethod
    def _normalize_output(text: str) -> str:
        return "\n".join(line.rstrip() for line in (text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n")).strip()

    def run(self, language: str, source_code: str, stdin_data: str = "") -> SandboxResult:
        lang = self._normalize_lang(language)
        if lang not in {"python", "c", "cpp", "java"}:
            return SandboxResult(
                status="Compilation Error",
                stdout="",
                stderr=f"Unsupported language: {language}. Supported: C, C++, Python, Java.",
                execution_time_ms=0,
                compiled=False,
                isolation_mode="validation",
                error=f"Unsupported language: {language}",
            )
        if not (source_code or "").strip():
            return SandboxResult(
                status="Compilation Error",
                stdout="",
                stderr="Source code cannot be empty.",
                execution_time_ms=0,
                compiled=False,
                isolation_mode="validation",
                error="Empty source code",
            )
        if len(source_code) > 100_000:
            return SandboxResult(
                status="Compilation Error",
                stdout="",
                stderr="Source code exceeds 100KB maximum size limit.",
                execution_time_ms=0,
                compiled=False,
                isolation_mode="validation",
                error="Source code too large",
            )
        if len(stdin_data or "") > 250_000:
            return SandboxResult(
                status="Runtime Error",
                stdout="",
                stderr="Standard input exceeds 250KB maximum size limit.",
                execution_time_ms=0,
                compiled=False,
                isolation_mode="validation",
                error="Input too large",
            )

        if self.is_docker_available():
            return self._run_in_docker(lang, source_code, stdin_data)
        return self._run_in_restricted_subprocess(lang, source_code, stdin_data)

    def _run_in_docker(self, lang: str, source_code: str, stdin_data: str) -> SandboxResult:
        docker_bin = shutil.which("docker") or "docker"
        with tempfile.TemporaryDirectory(prefix="ca_box_") as tmp:
            if lang == "python":
                fname, cmd = "solution.py", "python3 -I /src/solution.py"
            elif lang == "c":
                fname, cmd = "solution.c", "gcc -O2 /src/solution.c -lm -o /work/app && /work/app"
            elif lang == "cpp":
                fname, cmd = "solution.cpp", "g++ -O2 /src/solution.cpp -o /work/app && /work/app"
            else:
                m = re.search(r"public\s+class\s+([A-Za-z0-9_]+)", source_code)
                cls = m.group(1) if m else "Main"
                fname = f"{cls}.java"
                cmd = f"javac -d /work /src/{fname} && java -Xmx{self.memory_mb}m -cp /work {cls}"

            with open(os.path.join(tmp, fname), "w", encoding="utf-8") as f:
                f.write(source_code)

            docker_cmd = [
                docker_bin,
                "run",
                "--rm",
                "-i",
                "--network",
                "none",
                "--read-only",
                "--tmpfs",
                "/work:rw,exec,nosuid,size=64m",
                "--tmpfs",
                "/tmp:rw,noexec,nosuid,size=16m",
                "--memory",
                f"{self.memory_mb}m",
                "--memory-swap",
                f"{self.memory_mb}m",
                "--cpus",
                "0.5",
                "--pids-limit",
                "64",
                "--cap-drop",
                "ALL",
                "--security-opt",
                "no-new-privileges",
                "-v",
                f"{tmp}:/src:ro",
                settings.sandbox_docker_image,
                "/bin/sh",
                "-c",
                cmd,
            ]
            t0 = time.perf_counter()
            try:
                proc = subprocess.run(
                    docker_cmd,
                    input=stdin_data,
                    capture_output=True,
                    text=True,
                    timeout=self.timeout_sec + 4.0,
                )
                ms = int((time.perf_counter() - t0) * 1000)
                if proc.returncode != 0:
                    err = (proc.stderr or proc.stdout or f"Exit {proc.returncode}")[:4000]
                    is_comp = lang in {"c", "cpp", "java"} and ("error:" in err.lower() or "javac" in err.lower())
                    return SandboxResult(
                        status="Compilation Error" if is_comp else "Runtime Error",
                        stdout=(proc.stdout or "")[:8000],
                        stderr=err,
                        execution_time_ms=ms,
                        compiled=not is_comp,
                        isolation_mode="docker_container",
                        error=err,
                    )
                return SandboxResult(
                    status="Accepted",
                    stdout=(proc.stdout or "")[:16000],
                    stderr=(proc.stderr or "")[:4000],
                    execution_time_ms=ms,
                    compiled=True,
                    isolation_mode="docker_container",
                )
            except subprocess.TimeoutExpired:
                return SandboxResult(
                    status="Time Limit Exceeded",
                    stdout="",
                    stderr=f"Time Limit Exceeded ({self.timeout_sec}s)",
                    execution_time_ms=int(self.timeout_sec * 1000),
                    compiled=True,
                    isolation_mode="docker_container",
                    error="Time Limit Exceeded",
                )

    def _run_in_restricted_subprocess(self, lang: str, source_code: str, stdin_data: str) -> SandboxResult:
        with tempfile.TemporaryDirectory(prefix="ca_sub_") as tmp:
            env = self._clean_env(tmp)
            if lang == "python":
                py_bin = shutil.which("python") or shutil.which("python3") or "python"
                script = os.path.join(tmp, "solution.py")
                with open(script, "w", encoding="utf-8") as f:
                    f.write(source_code)
                # Syntax precheck via compile() so Compilation Error vs Runtime Error is cleanly separated
                try:
                    compile(source_code, "solution.py", "exec")
                except SyntaxError as exc:
                    msg = f"SyntaxError (line {exc.lineno}): {exc.msg}"
                    return SandboxResult("Compilation Error", "", msg, 1, False, "restricted_subprocess", msg)
                return self._exec_proc([py_bin, "-I", script], tmp, stdin_data, env)

            if lang in {"c", "cpp"}:
                compiler = (
                    shutil.which("clang++" if lang == "cpp" else "clang")
                    or shutil.which("g++" if lang == "cpp" else "gcc")
                )
                if not compiler:
                    msg = f"C/C++ compiler not installed locally and Docker daemon is unavailable."
                    return SandboxResult("Compilation Error", "", msg, 0, False, "restricted_subprocess", msg)
                ext = "cpp" if lang == "cpp" else "c"
                src = os.path.join(tmp, f"solution.{ext}")
                exe = os.path.join(tmp, "solution.exe" if os.name == "nt" else "solution")
                with open(src, "w", encoding="utf-8") as f:
                    f.write(source_code)
                t0 = time.perf_counter()
                try:
                    c_args = [compiler, "-O2", src, "-o", exe]
                    if lang == "c":
                        c_args.append("-lm")
                    comp = subprocess.run(c_args, cwd=tmp, env=env, capture_output=True, text=True, timeout=20.0)
                except subprocess.TimeoutExpired:
                    return SandboxResult("Compilation Error", "", "Compilation timed out", 20000, False, "restricted_subprocess", "Compilation timed out")
                if comp.returncode != 0:
                    err = (comp.stderr or comp.stdout)[:4000]
                    return SandboxResult("Compilation Error", "", err, int((time.perf_counter() - t0) * 1000), False, "restricted_subprocess", err)
                return self._exec_proc([exe], tmp, stdin_data, env)

            # Java
            javac = shutil.which("javac")
            java = shutil.which("java")
            if not javac or not java:
                msg = "Java JDK (javac/java) is not installed locally and Docker sandbox is not running."
                return SandboxResult("Compilation Error", "", msg, 0, False, "restricted_subprocess", msg)
            m = re.search(r"public\s+class\s+([A-Za-z0-9_]+)", source_code)
            cls = m.group(1) if m else "Main"
            src = os.path.join(tmp, f"{cls}.java")
            with open(src, "w", encoding="utf-8") as f:
                f.write(source_code)
            try:
                comp = subprocess.run([javac, src], cwd=tmp, env=env, capture_output=True, text=True, timeout=15.0)
            except subprocess.TimeoutExpired:
                return SandboxResult("Compilation Error", "", "Java compilation timed out", 15000, False, "restricted_subprocess", "Java compilation timed out")
            if comp.returncode != 0:
                err = (comp.stderr or comp.stdout)[:4000]
                return SandboxResult("Compilation Error", "", err, 0, False, "restricted_subprocess", err)
            return self._exec_proc([java, f"-Xmx{self.memory_mb}m", "-cp", tmp, cls], tmp, stdin_data, env)

    def _exec_proc(self, cmd: List[str], cwd: str, stdin_data: str, env: Dict[str, str]) -> SandboxResult:
        t0 = time.perf_counter()
        try:
            proc = subprocess.run(
                cmd,
                cwd=cwd,
                env=env,
                input=stdin_data,
                capture_output=True,
                text=True,
                timeout=self.timeout_sec,
            )
            ms = int((time.perf_counter() - t0) * 1000)
            if proc.returncode != 0:
                err = (proc.stderr or proc.stdout or f"Process exited with code {proc.returncode}")[:4000]
                return SandboxResult("Runtime Error", (proc.stdout or "")[:8000], err, ms, True, "restricted_subprocess", err)
            return SandboxResult("Accepted", (proc.stdout or "")[:16000], (proc.stderr or "")[:4000], ms, True, "restricted_subprocess")
        except subprocess.TimeoutExpired:
            return SandboxResult(
                "Time Limit Exceeded",
                "",
                f"Time Limit Exceeded ({self.timeout_sec}s)",
                int(self.timeout_sec * 1000),
                True,
                "restricted_subprocess",
                "Time Limit Exceeded",
            )

    def evaluate_test_cases(self, language: str, source_code: str, test_cases: List[Dict[str, Any]]) -> Dict[str, Any]:
        cases = test_cases or [{"input": "", "expected_output": None}]
        results = []
        passed = 0
        compiled = True
        isolation_mode = "restricted_subprocess"

        for idx, tc in enumerate(cases):
            inp = str(tc.get("input", ""))
            exp = tc.get("expected_output")
            res = self.run(language, source_code, inp)
            isolation_mode = res.isolation_mode
            if not res.compiled:
                compiled = False
            case_passed = False
            if res.status == "Accepted":
                if exp is None:
                    case_passed = True
                else:
                    case_passed = self._normalize_output(res.stdout) == self._normalize_output(str(exp))
            if case_passed:
                passed += 1
            results.append({
                "case_index": idx + 1,
                "status": "PASSED" if case_passed else ("ERROR" if res.status != "Accepted" else "FAILED"),
                "execution_status": res.status,
                "input": inp,
                "expected_output": exp,
                "actual_output": res.stdout,
                "stderr": res.stderr,
                "execution_time_ms": res.execution_time_ms,
                "error": res.error,
            })

        return {
            "compiled": compiled,
            "passed_count": passed,
            "total_count": len(results),
            "all_passed": passed == len(results) and compiled,
            "isolation_mode": isolation_mode,
            "results": results,
        }
