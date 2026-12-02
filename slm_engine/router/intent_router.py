"""
Hybrid Domain Classification and 13-Intent Routing Layer for CodeAssess-SLM.

Combines:
1. High-precision regex & linguistic signal rules (including R.S. Aggarwal Quant/Reasoning
   and S.P. Bakshi General English / Grammar patterns).
2. Trained pure-NumPy Multinomial Logistic Regression Classifier (`intent_classifier.npz`)
   learned on the 3-book + coding corpus (98.3% 5-fold CV accuracy) to resolve borderline
   and paraphrased student prompts accurately at <0.5 ms latency.
"""

from __future__ import annotations

import pathlib
import re
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

import numpy as np

from slm_engine.config import ROOT_DIR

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
        (re.compile(r"\b(pointer|array|linked\s+list|stack|queue|binary\s+search\s+tree|bst|graph|hash\s*table|collision|constructor|inheritance|interface|abstract\s+class|overloading|encapsulation|tuple|list|python|java|c\+\+|clang|malloc|oop|dbms|normalization|acid|deadlock|tcp|udp|solid)\b", re.I), 0.65, "prog_concept"),
    ],
    "practice_question_generation": [
        (re.compile(r"\b(generate|give\s+me|create|provide)\s+(?:\d+\s+)?(?:(?:easy|medium|hard|beginner|intermediate|advanced|more)\s+){0,2}(?:practice\s+questions?|mcqs?|problems?|coding\s+questions?|quiz)\b", re.I), 0.85, "practice_request"),
    ],
    "answer_evaluation": [
        (re.compile(r"\b(check\s+(?:my|if)\s+(?:answer|option|solution)|evaluate\s+(?:my|this)\s+(?:answer|code|solution)|is\s+option\s+[abcd]\s+correct|did\s+i\s+get\s+this\s+right)\b", re.I), 0.85, "eval_request"),
    ],
    "data_interpretation": [
        (re.compile(r"(?<!hash\s)\b(table\s+shows|data\s+table|sales\s+table|revenue\s+table|bar\s+chart|bar\s+graph|pie\s+chart|line\s+graph|tabulation|caselet|quarterly\s+sales|units\s+sold|data\s+interpretation)\b", re.I), 0.72, "di_term"),
        (re.compile(r"\b[A-Z][0-9]?\s*=\s*\d+", re.M), 0.25, "tabular_pairs"),
    ],
    "puzzle_solving": [
        (re.compile(r"\b(shake\s+hands?|handshakes?|round-robin|tournament\s+matches|clock\s+angle|clocks?|hour\s+hand|minute\s+hand|brain\s+teaser|puzzle)\b", re.I), 0.72, "puzzle_term"),
    ],
    "logical_reasoning": [
        (re.compile(r"\b(number\s+series|next\s+(?:number|term)\s+in\s+(?:the\s+)?series|blood\s+relation|direction\s+sense|walks?\s+\d+\s*(?:km|m)|north|south|east|west|syllogism|venn\s+diagram|all\s+\w+\s+are\s+\w+|seating\s+arrangement|coded\s+as|coding\s+and\s+decoding|coding-decoding|letter\s+series|analogy|odd\s+man\s+out|classification|data\s+sufficiency|assumption|course\s+of\s+action|assertion\s+and\s+reason|logical\s+sequence)\b", re.I), 0.72, "logic_term"),
    ],
    "verbal_ability": [
        (re.compile(r"\b(grammar|grammatical|synonym|antonym|closest\s+meaning|opposite\s+in\s+meaning|preposition|article|tense|tenses|subject[- ]verb|spot\s+the\s+error|spotting\s+errors?|sentence\s+correction|sentence\s+improvement|complete\s+the\s+sentence|cloze\s+test|reading\s+comprehension|vocabulary|active\s+(?:and|or)\s+passive\s+voice|modals?|gerund|participle|infinitive|phrasal\s+verb|idiom|paronym|homonym|one[- ]word\s+substitution|narration|direct\s+and\s+indirect|para-?jumble|bakshi)\b", re.I), 0.74, "verbal_term"),
    ],
    "quantitative_aptitude": [
        (re.compile(r"\b(simple\s+interest|compound\s+interest|percentage|percent|%|profit|loss|discount|marked\s+price|ratio|proportion|average|mean|time\s+and\s+work|pipes?\s+and\s+cisterns?|workers?|speed|distance|train|platform|pole|boats?\s+and\s+streams?|downstream|upstream|probability|permutation|combination|mixture|alligation|hcf|lcm|age|ages|logarithm|surds?|indices|mensuration|partnership|calendar|calculate|solve|natural\s+numbers)\b", re.I), 0.64, "quant_term"),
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


class _IntentLinearClassifier:
    """Lightweight TF-IDF + LogisticRegression classifier trained on CodeAssess + Books."""

    def __init__(self, artifact_path: pathlib.Path):
        self.ready = False
        self.vocab: Dict[str, int] = {}
        self.idf: np.ndarray | None = None
        self.coef: np.ndarray | None = None
        self.intercept: np.ndarray | None = None
        self.classes: List[str] = []
        if artifact_path.exists():
            try:
                data = np.load(str(artifact_path), allow_pickle=True)
                self.vocab = {str(t): idx for idx, t in enumerate(data["vocab_terms"].tolist())}
                self.idf = data["idf"].astype(np.float32)
                self.coef = data["coef"].astype(np.float32)
                self.intercept = data["intercept"].astype(np.float32)
                self.classes = [str(c) for c in data["classes"].tolist()]
                self.ready = True
            except Exception:
                self.ready = False

    def predict_proba(self, text: str) -> Optional[Tuple[str, float]]:
        if not self.ready or self.idf is None or self.coef is None or self.intercept is None:
            return None
        tokens = re.findall(r"[a-zA-Z0-9_]{2,}", (text or "").lower())
        if len(tokens) < 2:
            return None
        tf: Dict[int, int] = {}
        for i, tok in enumerate(tokens):
            c = self.vocab.get(tok)
            if c is not None:
                tf[c] = tf.get(c, 0) + 1
            if i + 1 < len(tokens):
                bc = self.vocab.get(f"{tok} {tokens[i + 1]}")
                if bc is not None:
                    tf[bc] = tf.get(bc, 0) + 1
        if not tf:
            return None
        cols = np.fromiter(tf.keys(), dtype=np.int32)
        cnts = np.fromiter(tf.values(), dtype=np.float32)
        w = (1.0 + np.log(cnts)) * self.idf[cols]
        wn = float(np.linalg.norm(w))
        if wn > 0.0:
            w /= wn
        logits = (self.coef[:, cols] @ w) + self.intercept
        logits -= float(np.max(logits))
        probs = np.exp(logits)
        probs /= float(np.sum(probs))
        top_idx = int(np.argmax(probs))
        return self.classes[top_idx], round(float(probs[top_idx]), 4)


_ML_CLASSIFIER = _IntentLinearClassifier(ROOT_DIR / "slm_engine" / "data" / "intent_classifier.npz")


def classify_intent(
    query: str,
    domain_hint: Optional[str] = None,
    language_hint: Optional[str] = None,
    confidence_threshold: float = 0.55,
) -> IntentRouteResult:
    """Classify a student prompt into one of the 13 supported intents using rules + trained classifier."""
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

    # Consult book-trained ML linear classifier on borderline or tied queries (keeping genuine greeting fallback intact)
    is_conversational_greeting = bool(
        re.match(r"^(?:hi|hello|hey|good\s+(?:morning|evening)|how\s+are\s+you)\b", text, re.I)
    )
    if raw_conf < confidence_threshold and not is_conversational_greeting and len(text.split()) >= 4:
        ml_pred = _ML_CLASSIFIER.predict_proba(text)
        if ml_pred and ml_pred[1] >= 0.62 and ml_pred[0] != "general_learning":
            best_intent = ml_pred[0]
            raw_conf = max(raw_conf, min(0.95, ml_pred[1]))
            signals[best_intent].append(f"ml_classifier:{ml_pred[1]:.2f}")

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
