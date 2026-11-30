"""
Domain Classification and 13-Intent Routing Layer for CodeAssess-SLM (Section 9).

Supported intents:
1. programming_question
2. code_generation
3. code_debugging
4. code_explanation
5. algorithm_explanation
6. quantitative_aptitude
7. logical_reasoning
8. verbal_ability
9. data_interpretation
10. puzzle_solving
11. practice_question_generation
12. answer_evaluation
13. general_learning

Uses weighted signal scoring, confidence thresholds, and a safe fallback mechanism.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Dict, List, Optional

SUPPORTED_INTENTS = (
    "programming_question",
    "code_generation",
    "code_debugging",
    "code_explanation",
    "algorithm_explanation",
    "quantitative_aptitude",
    "logical_reasoning",
    "verbal_ability",
    "data_interpretation",
    "puzzle_solving",
    "practice_question_generation",
    "answer_evaluation",
    "general_learning",
)


@dataclass
class IntentRouteResult:
    intent: str
    domain: str  # "programming" | "aptitude" | "general"
    confidence: float
    rag_target: str  # "programming" | "aptitude" | "both" | "none"
    needs_math_solver: bool
    needs_code_sandbox: bool
    fallback_triggered: bool
    matched_signals: List[str]


_INTENT_PATTERNS: Dict[str, List[tuple[re.Pattern[str], float, str]]] = {
    "code_debugging": [
        (re.compile(r"\b(debug|fix|bug|error|exception|traceback|segfault|segmentation fault|syntaxerror|indexerror|undefined behav|not terminating|infinite loop|wrong output|fails?)\b", re.I), 0.55, "debug_keyword"),
        (re.compile(r"```(?:c|cpp|c\+\+|py|python|java)\b", re.I), 0.25, "code_fence"),
    ],
    "code_explanation": [
        (re.compile(r"\b(explain\s+(?:this\s+)?code|line\s+by\s+line|what\s+does\s+this\s+(?:code|program|loop|function|snippet)\s+(?:do|print|compute)|trace\s+(?:this|the)\s+(?:code|output)|predict\s+the\s+output)\b", re.I), 0.65, "explain_code_phrase"),
        (re.compile(r"```(?:c|cpp|c\+\+|py|python|java)\b", re.I), 0.25, "code_fence"),
    ],
    "code_generation": [
        (re.compile(r"\b(write\s+(?:a|an)?\s*(?:c|c\+\+|cpp|python|java)?\s*(?:program|function|code|script)|implement\s+(?:a|an)?|generate\s+(?:a\s+)?(?:program|code|solution))\b", re.I), 0.78, "codegen_phrase"),
        (re.compile(r"\b(in\s+(?:python|java|c\+\+|c)|using\s+(?:dp|recursion|kadane|hash\s*map|binary\s+search))\b", re.I), 0.22, "codegen_target"),
    ],
    "algorithm_explanation": [
        (re.compile(r"\b(binary\s+search|merge\s+sort|quick\s*sort|bubble\s+sort|dynamic\s+programming|greedy|dijkstra|bfs|dfs|recursion|time\s+complexity|space\s+complexity|big\s*o|kadane|knapsack|sorting|searching)\b", re.I), 0.62, "algo_term"),
        (re.compile(r"\b(explain|compare|difference|how\s+does|why\s+does)\b", re.I), 0.22, "explanatory_verb"),
    ],
    "programming_question": [
        (re.compile(r"\b(pointer|array|linked\s+list|stack|queue|binary\s+search\s+tree|bst|graph|hash\s*table|collision|constructor|inheritance|interface|abstract\s+class|overloading|encapsulation|tuple|list|python|java|c\+\+|clang|malloc|oop)\b", re.I), 0.65, "prog_concept"),
    ],
    "practice_question_generation": [
        (re.compile(r"\b(generate|give\s+me|create|provide)\s+(?:\d+\s+)?(?:(?:easy|medium|hard|beginner|intermediate|advanced|more)\s+){0,2}(?:practice\s+questions?|mcqs?|problems?|coding\s+questions?|quiz)\b", re.I), 0.85, "practice_request"),
    ],
    "answer_evaluation": [
        (re.compile(r"\b(check\s+(?:my|if)\s+(?:answer|option|solution)|evaluate\s+(?:my|this)\s+(?:answer|code|solution)|is\s+option\s+[abcd]\s+correct|did\s+i\s+get\s+this\s+right)\b", re.I), 0.85, "eval_request"),
    ],
    "data_interpretation": [
        (re.compile(r"(?<!hash\s)\b(table\s+shows|data\s+table|sales\s+table|revenue\s+table|bar\s+chart|pie\s+chart|line\s+graph|caselet|quarterly\s+sales|units\s+sold|data\s+interpretation)\b", re.I), 0.72, "di_term"),
        (re.compile(r"\b[A-Z][0-9]?\s*=\s*\d+", re.M), 0.25, "tabular_pairs"),
    ],
    "puzzle_solving": [
        (re.compile(r"\b(shake\s+hands?|handshakes?|round-robin|tournament\s+matches|clock\s+angle|hour\s+hand|minute\s+hand|brain\s+teaser|puzzle)\b", re.I), 0.72, "puzzle_term"),
    ],
    "logical_reasoning": [
        (re.compile(r"\b(number\s+series|next\s+(?:number|term)\s+in\s+(?:the\s+)?series|blood\s+relation|direction\s+sense|walks?\s+\d+\s*(?:km|m)|north|south|east|west|syllogism|all\s+\w+\s+are\s+\w+|seating\s+arrangement|coded\s+as|coding\s+and\s+decoding|letter\s+series)\b", re.I), 0.72, "logic_term"),
    ],
    "verbal_ability": [
        (re.compile(r"\b(grammar|grammatical|synonym|antonym|closest\s+meaning|preposition|article|tense|subject[- ]verb|spot\s+the\s+error|sentence\s+correction|complete\s+the\s+sentence|reading\s+comprehension|vocabulary)\b", re.I), 0.74, "verbal_term"),
    ],
    "quantitative_aptitude": [
        (re.compile(r"\b(simple\s+interest|compound\s+interest|percentage|percent|%|profit|loss|discount|ratio|proportion|average|mean|time\s+and\s+work|workers?|speed|distance|train|platform|pole|probability|permutation|combination|mixture|alligation|hcf|lcm|age|ages|calculate|solve)\b", re.I), 0.64, "quant_term"),
        (re.compile(r"\d"), 0.16, "numeric_presence"),
    ],
}

_APTITUDE_INTENTS = {
    "quantitative_aptitude",
    "logical_reasoning",
    "verbal_ability",
    "data_interpretation",
    "puzzle_solving",
}
_PROGRAMMING_INTENTS = {
    "programming_question",
    "code_generation",
    "code_debugging",
    "code_explanation",
    "algorithm_explanation",
}


def classify_intent(
    query: str,
    domain_hint: Optional[str] = None,
    language_hint: Optional[str] = None,
    confidence_threshold: float = 0.55,
) -> IntentRouteResult:
    """Classify a student prompt into one of the 13 supported intents with confidence scoring."""
    text = (query or "").strip()
    if not text:
        return IntentRouteResult(
            intent="general_learning",
            domain="general",
            confidence=0.0,
            rag_target="none",
            needs_math_solver=False,
            needs_code_sandbox=False,
            fallback_triggered=True,
            matched_signals=["empty_query"],
        )

    scores: Dict[str, float] = {k: 0.0 for k in SUPPORTED_INTENTS}
    signals: Dict[str, List[str]] = {k: [] for k in SUPPORTED_INTENTS}

    for intent_name, rules in _INTENT_PATTERNS.items():
        for regex, weight, label in rules:
            if regex.search(text):
                scores[intent_name] += weight
                signals[intent_name].append(label)

    # Disambiguation boosts
    if domain_hint:
        dh = domain_hint.lower().strip()
        if dh == "programming":
            for k in _PROGRAMMING_INTENTS:
                scores[k] += 0.15
        elif dh == "aptitude":
            for k in _APTITUDE_INTENTS:
                scores[k] += 0.15

    if language_hint and language_hint.lower() in {"c", "c++", "cpp", "python", "java"}:
        scores["code_explanation"] += 0.10
        scores["code_debugging"] += 0.10
        scores["code_generation"] += 0.10

    # Prevent numeric presence alone from dominating conceptual/programming queries
    if scores["quantitative_aptitude"] <= 0.20:
        scores["quantitative_aptitude"] = 0.0

    # Prioritize explicit practice / evaluation over passive topic keywords
    if scores["practice_question_generation"] >= 0.70:
        best_intent = "practice_question_generation"
    elif scores["answer_evaluation"] >= 0.70:
        best_intent = "answer_evaluation"
    else:
        best_intent = max(scores, key=lambda k: scores[k])

    raw_conf = min(0.99, round(scores[best_intent], 3))
    fallback = raw_conf < confidence_threshold

    if fallback:
        final_intent = "general_learning"
        domain = domain_hint.lower() if domain_hint and domain_hint.lower() in {"programming", "aptitude"} else "general"
        rag_target = domain if domain in {"programming", "aptitude"} else "both"
    else:
        final_intent = best_intent
        if final_intent in _PROGRAMMING_INTENTS:
            domain = "programming"
            rag_target = "programming"
        elif final_intent in _APTITUDE_INTENTS:
            domain = "aptitude"
            rag_target = "aptitude"
        else:
            # practice_question_generation / answer_evaluation inherits domain signal
            has_prog = max(scores[k] for k in _PROGRAMMING_INTENTS)
            has_apt = max(scores[k] for k in _APTITUDE_INTENTS)
            if domain_hint and domain_hint.lower() in {"programming", "aptitude"}:
                domain = domain_hint.lower()
            elif has_prog > has_apt:
                domain = "programming"
            elif has_apt > has_prog:
                domain = "aptitude"
            else:
                domain = "general"
            rag_target = domain if domain in {"programming", "aptitude"} else "both"

    needs_math = final_intent in {"quantitative_aptitude", "data_interpretation", "puzzle_solving"} or (
        final_intent == "logical_reasoning" and bool(re.search(r"series|walks?\s+\d+", text, re.I))
    )
    needs_sandbox = final_intent in {"code_debugging", "code_explanation"} and ("```" in text or bool(language_hint))

    return IntentRouteResult(
        intent=final_intent,
        domain=domain,
        confidence=raw_conf,
        rag_target=rag_target,
        needs_math_solver=needs_math,
        needs_code_sandbox=needs_sandbox,
        fallback_triggered=fallback,
        matched_signals=signals.get(final_intent, []),
    )
