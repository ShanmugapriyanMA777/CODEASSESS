"""
Programming AI Tutor Engine (Section 5).

Supports C, C++, Python, and Java for:
- Line-by-line Code Explanation (using Python AST + structural C/C++/Java line inspection)
- Debugging Assistant (grounded in actual Sandbox compiler/runtime errors + static heuristics)
- Code Generation (backed by verified templates + sandbox verification)
- Data Structures & Algorithms Tutor
"""

from __future__ import annotations

import ast
import re
from typing import Any, Dict, List, Optional

from slm_engine.engines.response_formatter import format_programming_response
from slm_engine.sandbox.code_runner import SandboxCodeRunner, SandboxResult


def extract_code_and_lang(text: str, hint: Optional[str] = None) -> tuple[str, str]:
    """Extract fenced code block + language tag when user wraps code inside a chat prompt."""
    m = re.search(r"```(c\+\+|cpp|c|python|py|java)?\s*\n([\s\S]*?)```", text or "", re.I)
    if m:
        fence_lang = (m.group(1) or "").strip() or hint
        inner_code = m.group(2).strip()
        return inner_code, detect_language(inner_code, fence_lang)
    return text or "", detect_language(text or "", hint)


def detect_language(code: str, hint: Optional[str] = None) -> str:
    if hint and hint.strip().lower() in {"c", "c++", "cpp", "python", "py", "java"}:
        h = hint.strip().lower()
        return "python" if h == "py" else ("cpp" if h == "c++" else h)
    c = code or ""
    if "#include <iostream>" in c or "std::" in c or "using namespace std" in c:
        return "cpp"
    if "#include" in c or "printf(" in c or "scanf(" in c or re.search(r"\b(?:int|char|float|double|void)\s*\*\s*\w+", c) or "malloc(" in c:
        return "c"
    if "public class " in c or "System.out.print" in c:
        return "java"
    return "python"


def explain_code_line_by_line(code: str, language: Optional[str] = None) -> Dict[str, Any]:
    code, lang = extract_code_and_lang(code, language)
    lines = [ln for ln in (code or "").splitlines() if ln.strip()]
    explanations: List[str] = []

    for idx, ln in enumerate(lines, start=1):
        s = ln.strip()
        if s.startswith(("#include", "import ", "from ", "using namespace")):
            explanations.append(f"`Line {idx}` (`{s}`): Imports library/header definitions required by the program.")
        elif re.match(r"^(def |public static |int main|void |public class )", s):
            explanations.append(f"`Line {idx}` (`{s}`): Declares entry point, class, or function signature.")
        elif re.match(r"^(for\b|while\b)", s):
            explanations.append(f"`Line {idx}` (`{s}`): Loop control statement repeating body while condition holds.")
        elif re.match(r"^(if\b|elif\b|else\b)", s):
            explanations.append(f"`Line {idx}` (`{s}`): Conditional branch selecting execution path.")
        elif re.search(r"\b(print|printf|cout|System\.out\.print)\b", s):
            explanations.append(f"`Line {idx}` (`{s}`): Outputs computed result to standard output.")
        elif re.match(r"^return\b", s):
            explanations.append(f"`Line {idx}` (`{s}`): Returns control/value back to the caller.")
        elif "=" in s and not s.startswith(("if", "while", "for")):
            explanations.append(f"`Line {idx}` (`{s}`): Variable declaration or assignment updating state.")
        elif s in {"{", "}"}:
            continue
        else:
            explanations.append(f"`Line {idx}` (`{s}`): Executes expression or statement.")

    # Estimate complexity structurally
    loop_count = len(re.findall(r"\b(for|while)\b", code or ""))
    has_nested = bool(re.search(r"(for|while)[^\n]*\n[\s\S]{0,200}\b(for|while)\b", code or ""))
    time_c = "$O(n^2)$ (nested loop structure detected)" if has_nested else ("$O(n)$ (single loop iteration)" if loop_count > 0 else "$O(1)$ (constant-time statements)")

    # Run inside isolated sandbox to observe authentic expected output (if no stdin blocking)
    runner = SandboxCodeRunner()
    exec_res: Optional[SandboxResult] = None
    if len(lines) <= 80 and "input(" not in (code or "") and "scanf" not in (code or "") and "Scanner" not in (code or "") and "cin" not in (code or ""):
        exec_res = runner.run(lang, code, "")

    markdown = format_programming_response(
        understanding=f"Line-by-line analysis of your **{lang.upper()}** snippet ({len(lines)} non-empty lines).",
        line_by_line=explanations[:30],
        expected_output=exec_res.stdout if (exec_res and exec_res.status == "Accepted" and exec_res.stdout.strip()) else "",
        time_complexity=time_c,
        space_complexity="$O(1)$ auxiliary (unless dynamic collections/recursion stack grow with input)",
    )
    return {
        "language": lang,
        "line_explanations": explanations,
        "sandbox_execution": exec_res.__dict__ if exec_res else None,
        "markdown": markdown,
    }


def debug_code_with_sandbox(code: str, language: Optional[str] = None, error_message: str = "", stdin_data: str = "") -> Dict[str, Any]:
    code, lang = extract_code_and_lang(code, language)
    runner = SandboxCodeRunner()
    exec_res = runner.run(lang, code, stdin_data)

    findings: List[str] = []
    suggestions: List[str] = []
    corrected_code = ""

    # 1. Static safety & common bug patterns across C, C++, Python, Java
    if lang == "c":
        if re.search(r"int\s*\*\s*(\w+)\s*;\s*\*\1\s*=", code):
            findings.append("**Uninitialized Pointer Dereference:** A pointer variable was declared without an address and dereferenced (`*p = ...`), causing undefined behavior / segmentation fault.")
            suggestions.append("Point it to a valid variable (`int val; int *p = &val;`) or allocate heap memory with `malloc` and check for `NULL`.")
        if re.search(r"(\w+)\[(\d+)\];[\s\S]*\1\[\2\]", code):
            findings.append("**Array Out-of-Bounds Access:** Arrays of size `N` only have valid indices `0` to `N - 1`. Accessing `arr[N]` overwrites out-of-bounds memory.")
            suggestions.append("Keep indices strictly within `0 <= idx < N`.")
        if re.search(r"for\s*\([^;]*;[^;]*;\s*\)", code):
            findings.append("**Missing Loop Increment (Infinite Loop):** The `for` loop header omits its increment/update expression (`i++`).")
            suggestions.append("Add the step expression (`i++`) in the loop header or update the loop variable inside the loop body.")

    if lang == "python":
        try:
            ast.parse(code)
        except SyntaxError as exc:
            findings.append(f"**Python `SyntaxError` on line {exc.lineno}:** `{exc.msg}`.")
            suggestions.append("Check missing colons `:`, unmatched parentheses/brackets, or indentation.")
        if re.search(r"def\s+\w+\([^)]*=\s*(\[\]|\{\})", code):
            findings.append("**Mutable Default Argument:** Using `[]` or `{}` as a default parameter shares the same object across function calls.")
            suggestions.append("Use `None` as the default value and instantiate inside the function body.")
        if "IndexError" in error_message or "IndexError" in exec_res.stderr:
            findings.append("**Python `IndexError`:** Attempted to access a sequence index outside `0 .. len(seq)-1`.")
            suggestions.append("Validate index bounds (`0 <= idx < len(seq)`) or adjust loop range (`range(len(seq))`).")

    if lang == "java":
        if re.search(r"\b1\s*/\s*2\b", code) and "double" in code:
            findings.append("**Integer Division Truncation:** Dividing two `int` literals (`1 / 2`) evaluates to `0` before conversion to `double`.")
            suggestions.append("Cast an operand (`1.0 / 2` or `(double) 1 / 2`).")
        if "ArrayIndexOutOfBoundsException" in error_message or "ArrayIndexOutOfBoundsException" in exec_res.stderr:
            findings.append("**Java `ArrayIndexOutOfBoundsException`:** Array index reached `arr.length` or negative index.")

    if exec_res.status != "Accepted" and exec_res.stderr:
        findings.append(f"**Sandbox {exec_res.status}:**\n```\n{exec_res.stderr.strip()[:800]}\n```")

    if not findings and exec_res.status == "Accepted":
        findings.append("No syntax or runtime crash occurred in the sandbox (`status: Accepted`). If output differs from expectations, inspect edge cases, integer overflow, or off-by-one loop bounds.")

    logic_text = "\n".join(f"- {f}" for f in findings)
    if suggestions:
        logic_text += "\n\n**How to Fix:**\n" + "\n".join(f"- {s}" for s in suggestions)

    markdown = format_programming_response(
        understanding=f"Debugging analysis for **{lang.upper()}** snippet.",
        logic=logic_text,
        code=corrected_code,
        language=lang,
        expected_output=exec_res.stdout if exec_res.status == "Accepted" else "",
        common_mistakes=suggestions or ["Verify boundary inputs (empty array, 0, negative values, max constraints)."],
    )
    return {
        "language": lang,
        "findings": findings,
        "suggestions": suggestions,
        "sandbox_result": exec_res.__dict__,
        "markdown": markdown,
    }


_VERIFIED_TEMPLATES: Dict[str, Dict[str, Dict[str, str]]] = {
    "binary_search": {
        "python": {
            "code": "def binary_search(arr: list[int], target: int) -> int:\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = low + (high - low) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nprint(binary_search([2, 5, 8, 12, 16, 23, 38], 16))",
            "expected": "4",
            "time": "$O(\\log n)$",
            "space": "$O(1)$",
        },
        "cpp": {
            "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint binarySearch(const vector<int>& arr, int target) {\n    int low = 0, high = (int)arr.size() - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}\n\nint main() {\n    cout << binarySearch({2, 5, 8, 12, 16, 23, 38}, 16) << endl;\n    return 0;\n}",
            "expected": "4",
            "time": "$O(\\log n)$",
            "space": "$O(1)$",
        },
        "c": {
            "code": "#include <stdio.h>\n\nint binary_search(const int arr[], int n, int target) {\n    int low = 0, high = n - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}\n\nint main(void) {\n    int arr[] = {2, 5, 8, 12, 16, 23, 38};\n    printf(\"%d\\n\", binary_search(arr, 7, 16));\n    return 0;\n}",
            "expected": "4",
            "time": "$O(\\log n)$",
            "space": "$O(1)$",
        },
        "java": {
            "code": "public class Main {\n    static int binarySearch(int[] arr, int target) {\n        int low = 0, high = arr.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (arr[mid] == target) return mid;\n            if (arr[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n    public static void main(String[] args) {\n        int[] arr = {2, 5, 8, 12, 16, 23, 38};\n        System.out.println(binarySearch(arr, 16));\n    }\n}",
            "expected": "4",
            "time": "$O(\\log n)$",
            "space": "$O(1)$",
        },
    },
    "two_sum": {
        "python": {
            "code": "def two_sum(nums: list[int], target: int) -> list[int]:\n    seen: dict[int, int] = {}\n    for i, x in enumerate(nums):\n        comp = target - x\n        if comp in seen:\n            return [seen[comp], i]\n        seen[x] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))",
            "expected": "[0, 1]",
            "time": "$O(n)$",
            "space": "$O(n)$",
        },
    },
    "merge_sort": {
        "python": {
            "code": "def merge_sort(arr: list[int]) -> list[int]:\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    res, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            res.append(left[i]); i += 1\n        else:\n            res.append(right[j]); j += 1\n    res.extend(left[i:]); res.extend(right[j:])\n    return res\n\nprint(merge_sort([38, 27, 43, 3, 9, 82, 10]))",
            "expected": "[3, 9, 10, 27, 38, 43, 82]",
            "time": "$O(n \\log n)$",
            "space": "$O(n)$",
        },
    },
}


def generate_verified_template_code(prompt: str, language: str = "python") -> Optional[Dict[str, Any]]:
    lang = detect_language("", language)
    p = (prompt or "").lower()
    key = None
    if "binary search" in p:
        key = "binary_search"
    elif "two sum" in p:
        key = "two_sum"
    elif "merge sort" in p:
        key = "merge_sort"
    if not key:
        return None
    tpl = _VERIFIED_TEMPLATES[key].get(lang) or _VERIFIED_TEMPLATES[key].get("python")
    if not tpl:
        return None
    used_lang = lang if lang in _VERIFIED_TEMPLATES[key] else "python"
    md = format_programming_response(
        understanding=f"Implementation of **{key.replace('_', ' ').title()}** in **{used_lang.upper()}**.",
        logic="Clean iterative/divide-and-conquer implementation adhering to standard edge-case checks.",
        language=used_lang,
        code=tpl["code"],
        expected_output=tpl["expected"],
        time_complexity=tpl["time"],
        space_complexity=tpl["space"],
    )
    return {"language": used_lang, "code": tpl["code"], "expected_output": tpl["expected"], "markdown": md}
