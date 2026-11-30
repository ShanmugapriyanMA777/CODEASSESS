"""
Adaptive Educational Response Formatter (Section 10).

Formats Programming and Aptitude tutor responses into clean, structured Markdown
with KaTeX math and syntax-highlighted code blocks—using ONLY the sections relevant
to the student's question instead of forcing unnecessary boilerplate onto simple queries.
"""

from __future__ import annotations

from typing import List, Optional

from slm_engine.engines.aptitude_solver import AptitudeSolution


def format_aptitude_response(
    question: str,
    sol: AptitudeSolution,
    rag_snippets: List[dict] | None = None,
    practice_prompt: Optional[str] = None,
) -> str:
    if sol.needs_clarification:
        return (
            "### Clarification Needed\n"
            f"I cannot compute a reliable numerical answer yet because part of the problem statement is underspecified:\n\n"
            f"> {sol.clarification_question}\n\n"
            "Please share the missing details and I will solve it step-by-step."
        )

    parts: List[str] = []
    parts.append(f"### 1. Understanding the Question\nSolving **{sol.topic}** problem: _{question.strip()}_")
    if sol.given_info:
        parts.append("### 2. Given Information\n" + "\n".join(f"- {g}" for g in sol.given_info))
    if sol.formula:
        parts.append(f"### 3. Required Formula\n{sol.formula}")
    if sol.steps:
        parts.append("### 4. Step-by-Step Calculation\n" + "\n".join(f"{i+1}. {s}" for i, s in enumerate(sol.steps)))
    if sol.shortcut:
        parts.append(f"### 5. Shortcut Method\n{sol.shortcut}")
    if sol.final_answer:
        parts.append(f"### 6. Final Answer\n**{sol.final_answer}** *(verified via `{sol.verified_by}`)*")
    if sol.alternative_solution:
        parts.append(f"### 7. Alternative Method\n{sol.alternative_solution}")
    if practice_prompt:
        parts.append(f"### 8. Related Practice Question\n{practice_prompt}")
    if rag_snippets:
        sources = ", ".join(f"`{h['title']}`" for h in rag_snippets[:2])
        parts.append(f"_Reference context: {sources}_")
    return "\n\n".join(parts)


def format_programming_response(
    understanding: str,
    concept: str = "",
    logic: str = "",
    language: str = "python",
    code: str = "",
    line_by_line: List[str] | None = None,
    expected_output: str = "",
    time_complexity: str = "",
    space_complexity: str = "",
    common_mistakes: List[str] | None = None,
    practice_question: str = "",
) -> str:
    """Adaptively include only populated educational sections (Section 10)."""
    sections: List[str] = []
    if understanding:
        sections.append(f"### 1. Understanding the Question\n{understanding}")
    if concept:
        sections.append(f"### 2. Concept Explanation\n{concept}")
    if logic:
        sections.append(f"### 3. Logic / Algorithm\n{logic}")
    if code:
        sections.append(f"### 4. Code Solution\n```{language.lower()}\n{code.strip()}\n```")
    if line_by_line:
        sections.append("### 5. Line-by-Line Explanation\n" + "\n".join(f"- {item}" for item in line_by_line))
    if expected_output:
        sections.append(f"### 6. Expected Output\n```text\n{expected_output.strip()}\n```")
    if time_complexity or space_complexity:
        comp_lines = []
        if time_complexity:
            comp_lines.append(f"- **Time Complexity:** {time_complexity}")
        if space_complexity:
            comp_lines.append(f"- **Space Complexity:** {space_complexity}")
        sections.append("### 7. Complexity Analysis\n" + "\n".join(comp_lines))
    if common_mistakes:
        sections.append("### 8. Common Mistakes to Avoid\n" + "\n".join(f"- {m}" for m in common_mistakes))
    if practice_question:
        sections.append(f"### 9. Practice Question\n{practice_question}")
    return "\n\n".join(sections)
