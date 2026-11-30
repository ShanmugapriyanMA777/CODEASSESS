"""
Deterministic Aptitude Calculation, Step-by-Step Solver, Ambiguity Detector & Verifier (Section 7).

Never invents assumptions for underspecified questions: detects ambiguity and returns
clear clarification prompts. Performs exact numerical computation using `fractions.Fraction`,
`math`, and `sympy`, then provides structured formula + steps + shortcut + verified answer.
"""

from __future__ import annotations

import fractions
import math
import re
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class AptitudeSolution:
    solved: bool
    needs_clarification: bool = False
    clarification_question: str = ""
    category: str = "quantitative_aptitude"
    topic: str = ""
    given_info: List[str] = field(default_factory=list)
    formula: str = ""
    steps: List[str] = field(default_factory=list)
    shortcut: str = ""
    alternative_solution: str = ""
    final_answer: str = ""
    numerical_answer: Optional[float] = None
    verified_by: str = "python_deterministic_engine"


def _fmt_num(val: float | fractions.Fraction) -> str:
    if isinstance(val, fractions.Fraction):
        if val.denominator == 1:
            return str(val.numerator)
        f = float(val)
        return f"{val.numerator}/{val.denominator} (≈ {round(f, 4)})"
    if abs(val - round(val)) < 1e-9:
        return str(int(round(val)))
    return f"{round(val, 4):g}"


def _detect_ambiguity(text: str) -> Optional[str]:
    """Detect underspecified aptitude problems rather than fabricating missing inputs."""
    t = text.lower()
    # Simple/compound interest missing principal, rate, or time
    if ("simple interest" in t or "compound interest" in t) and "principal" not in t:
        has_p = bool(re.search(r"(?:₹|rs\.?|on)\s*\d+", t))
        has_r = bool(re.search(r"\d+(?:\.\d+)?\s*%", t))
        has_t = bool(re.search(r"for\s+\d+(?:\.\d+)?\s*(?:year|month|yr)", t))
        if has_p and has_r and not has_t:
            return "The time period (T in years or months) is missing. Please specify the duration so I can compute the exact interest."
        if has_p and has_t and not has_r:
            return "The annual rate of interest (R%) is missing. Please provide the interest rate."
        if has_r and has_t and not has_p and "what principal" not in t and "find the sum" not in t:
            return "The principal amount (P) is missing. Please specify the principal amount."

    # Profit / loss percentage given only SP without CP
    if re.search(r"\b(profit|loss)\s*(?:%|percentage|percent)\b", t) and re.search(r"selling\s+price\s+(?:is|=)\s*₹?\s*\d+", t) and not re.search(r"cost\s+price|costs?|cp\b", t):
        return "To compute profit or loss percentage, both Selling Price (SP) and Cost Price (CP) (or the markup relationship) are required. Could you provide the Cost Price?"

    # Time & work single person asked "together"
    if "working together" in t and len(re.findall(r"\d+\s*days?", t)) == 1:
        return "Only one worker's completion time was given for a 'working together' problem. Please provide the second worker's time as well."

    return None


def solve_aptitude_problem(question: str) -> AptitudeSolution:
    """Deterministically solve structured aptitude, reasoning, DI, and puzzle questions."""
    q = (question or "").strip()
    if not q:
        return AptitudeSolution(
            solved=False,
            needs_clarification=True,
            clarification_question="Please enter the aptitude question you would like solved.",
        )

    ambig = _detect_ambiguity(q)
    if ambig:
        return AptitudeSolution(
            solved=False,
            needs_clarification=True,
            clarification_question=ambig,
            topic="ambiguity_check",
        )

    # 1. Simple Interest: SI = P * R * T / 100
    m = re.search(r"simple\s+interest.*?₹?\s*(\d+(?:\.\d+)?)\s+at\s+(\d+(?:\.\d+)?)%.*?for\s+(\d+(?:\.\d+)?)\s*year", q, re.I)
    if m:
        p, r, t = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2)), fractions.Fraction(m.group(3))
        si = (p * r * t) / 100
        amt = p + si
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Simple Interest",
            given_info=[f"Principal (P) = ₹{_fmt_num(p)}", f"Rate (R) = {_fmt_num(r)}% p.a.", f"Time (T) = {_fmt_num(t)} years"],
            formula="$$\\text{SI} = \\frac{P \\times R \\times T}{100}$$",
            steps=[
                f"Multiply principal, rate, and time: ${_fmt_num(p)} \\times {_fmt_num(r)} \\times {_fmt_num(t)} = {_fmt_num(p * r * t)}$",
                f"Divide by $100$: $\\text{{SI}} = \\frac{{{_fmt_num(p * r * t)}}}{{100}} = ₹{_fmt_num(si)}$",
                f"Total Amount = $P + \\text{{SI}} = ₹{_fmt_num(amt)}$",
            ],
            shortcut=f"Total interest is $R \\times T = {_fmt_num(r * t)}\\%$ of Principal: ${_fmt_num(r * t)}\\% \\text{{ of }} {_fmt_num(p)} = ₹{_fmt_num(si)}$.",
            final_answer=f"₹{_fmt_num(si)}",
            numerical_answer=float(si),
        )

    # 2. Compound Interest
    m = re.search(r"compound\s+interest.*?₹?\s*(\d+(?:\.\d+)?)\s+at\s+(\d+(?:\.\d+)?)%.*?for\s+(\d+)\s*year", q, re.I)
    if m:
        p, r, t = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2)), int(m.group(3))
        if 1 <= t <= 20:
            amt = p * (fractions.Fraction(100 + r, 100) ** t)
            ci = amt - p
            return AptitudeSolution(
                solved=True,
                category="quantitative_aptitude",
                topic="Compound Interest",
                given_info=[f"Principal (P) = ₹{_fmt_num(p)}", f"Rate (R) = {_fmt_num(r)}% p.a.", f"Time (T) = {t} years"],
                formula="$$A = P\\left(1 + \\frac{R}{100}\\right)^T, \\quad \\text{CI} = A - P$$",
                steps=[
                    f"Growth factor per year: $1 + \\frac{{{_fmt_num(r)}}}{{100}} = {_fmt_num(1 + r / 100)}$",
                    f"Compound Amount after {t} years: $A = {_fmt_num(p)} \\times ({_fmt_num(1 + r / 100)})^{t} = ₹{round(float(amt), 2)}$",
                    f"Compound Interest: $\\text{{CI}} = ₹{round(float(amt), 2)} - ₹{_fmt_num(p)} = ₹{round(float(ci), 2)}$",
                ],
                shortcut=f"For 2 years at {r}%, effective CI % = $2R + R^2/100$." if t == 2 else "",
                final_answer=f"₹{round(float(ci), 2)}",
                numerical_answer=round(float(ci), 4),
            )

    # 3. Successive Percentage Change
    m = re.search(r"(increased|decreased).*?(\d+(?:\.\d+)?)\s*%.*?(increased|decreased).*?(\d+(?:\.\d+)?)\s*%", q, re.I)
    if m:
        a = float(m.group(2)) * (1 if m.group(1).lower() == "increased" else -1)
        b = float(m.group(4)) * (1 if m.group(3).lower() == "increased" else -1)
        net = a + b + (a * b) / 100.0
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Successive Percentage Change",
            given_info=[f"First change (a) = {a:g}%", f"Second change (b) = {b:g}%"],
            formula="$$\\text{Net Change } \\% = a + b + \\frac{ab}{100}$$",
            steps=[
                f"Substitute $a = {a:g}$ and $b = {b:g}$ into the formula.",
                f"Compute interaction term: $\\frac{{({a:g})({b:g})}}{{100}} = {(a * b) / 100.0:g}$",
                f"Sum terms: ${a:g} + ({b:g}) + ({(a * b) / 100.0:g}) = {_fmt_num(net)}\\%$",
            ],
            shortcut="Starting from 100: multiply sequentially by $(1 + a/100)(1 + b/100)$.",
            final_answer=f"{_fmt_num(net)}%",
            numerical_answer=net,
        )

    # 4. Basic Percentage: X% of Y
    m = re.search(r"(?:what\s+is|calculate|find)?\s*(\d+(?:\.\d+)?)\s*%\s+of\s+(\d+(?:\.\d+)?)", q, re.I)
    if m and "remaining" not in q.lower():
        pct, base = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2))
        val = (pct * base) / 100
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Percentages",
            given_info=[f"Percentage = {_fmt_num(pct)}%", f"Base Value = {_fmt_num(base)}"],
            formula="$$\\text{Result} = \\frac{\\text{Percentage}}{100} \\times \\text{Base}$$",
            steps=[
                f"Convert {_fmt_num(pct)}% to fraction/decimal: $\\frac{{{_fmt_num(pct)}}}{{100}} = {float(pct/100):g}$",
                f"Multiply by {_fmt_num(base)}: ${float(pct/100):g} \\times {_fmt_num(base)} = {_fmt_num(val)}$",
            ],
            shortcut=f"10% of {_fmt_num(base)} is {_fmt_num(base / 10)}; 1% is {_fmt_num(base / 100)}. Scale accordingly.",
            final_answer=_fmt_num(val),
            numerical_answer=float(val),
        )

    # 5. Profit & Loss: CP + profit/loss % -> SP
    m = re.search(r"(?:costs?|cost\s+price(?:\s+is)?)\s*₹?\s*(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)\s*%\s*(profit|gain|loss)", q, re.I)
    if m:
        cp, pct = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2))
        is_profit = m.group(3).lower() in {"profit", "gain"}
        sp = cp * (1 + pct / 100) if is_profit else cp * (1 - pct / 100)
        delta = abs(sp - cp)
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Profit and Loss",
            given_info=[f"Cost Price (CP) = ₹{_fmt_num(cp)}", f"{'Profit' if is_profit else 'Loss'} % = {_fmt_num(pct)}%"],
            formula="$$\\text{SP} = \\text{CP} \\times \\left(1 \\pm \\frac{\\%}{100}\\right)$$",
            steps=[
                f"Compute {'profit' if is_profit else 'loss'} amount: ${_fmt_num(pct)}\\% \\text{{ of }} ₹{_fmt_num(cp)} = ₹{_fmt_num(delta)}$",
                f"{'Add to' if is_profit else 'Subtract from'} CP: $\\text{{SP}} = ₹{_fmt_num(cp)} {'+' if is_profit else '-'} ₹{_fmt_num(delta)} = ₹{_fmt_num(sp)}$",
            ],
            shortcut=f"Multiply CP directly by {float(1 + pct/100 if is_profit else 1 - pct/100):g}.",
            final_answer=f"₹{_fmt_num(sp)}",
            numerical_answer=float(sp),
        )

    # 6. Train Crossing Pole + Platform
    m = re.search(
        r"train.*?(\d+(?:\.\d+)?)\s*(?:m|meter|metre)s?.*?(?:pole|post|man).*?(\d+(?:\.\d+)?)\s*(?:s|sec|second)s?.*?(?:(\d+(?:\.\d+)?)\s*(?:m|meter|metre)s?(?:\s+long)?\s*(?:platform|bridge|tunnel)|(?:platform|bridge|tunnel).*?(\d+(?:\.\d+)?)\s*(?:m|meter|metre)s?)",
        q,
        re.I,
    )
    if m:
        train_len = fractions.Fraction(m.group(1))
        pole_t = fractions.Fraction(m.group(2))
        plat_len = fractions.Fraction(m.group(3) or m.group(4))
        if pole_t > 0:
            speed = train_len / pole_t
            total_dist = train_len + plat_len
            total_t = total_dist / speed
            return AptitudeSolution(
                solved=True,
                category="quantitative_aptitude",
                topic="Speed, Time and Distance (Trains)",
                given_info=[
                    f"Train Length = {_fmt_num(train_len)} m",
                    f"Pole Crossing Time = {_fmt_num(pole_t)} s",
                    f"Platform Length = {_fmt_num(plat_len)} m",
                ],
                formula="$$\\text{Speed} = \\frac{L_{\\text{train}}}{t_{\\text{pole}}}, \\quad T = \\frac{L_{\\text{train}} + L_{\\text{platform}}}{\\text{Speed}}$$",
                steps=[
                    f"Speed of train = $\\frac{{{_fmt_num(train_len)}}}{{{_fmt_num(pole_t)}}} = {_fmt_num(speed)}\\text{{ m/s}}$",
                    f"Total distance to cross platform = ${_fmt_num(train_len)} + {_fmt_num(plat_len)} = {_fmt_num(total_dist)}\\text{{ m}}$",
                    f"Time required = $\\frac{{{_fmt_num(total_dist)}}}{{{_fmt_num(speed)}}} = {_fmt_num(total_t)}\\text{{ seconds}}$",
                ],
                shortcut=f"Proportional scaling: $t = {_fmt_num(pole_t)} \\times \\frac{{{_fmt_num(total_dist)}}}{{{_fmt_num(train_len)}}} = {_fmt_num(total_t)}\\text{{ s}}$.",
                final_answer=f"{_fmt_num(total_t)} seconds",
                numerical_answer=float(total_t),
            )

    # 7. Speed * Time = Distance
    m = re.search(r"(\d+(?:\.\d+)?)\s*km/h\s+for\s+(\d+(?:\.\d+)?)\s*hours?", q, re.I)
    if m:
        s, t = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2))
        d = s * t
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Speed, Time and Distance",
            given_info=[f"Speed = {_fmt_num(s)} km/h", f"Time = {_fmt_num(t)} hours"],
            formula="$$\\text{Distance} = \\text{Speed} \\times \\text{Time}$$",
            steps=[f"Multiply speed and time: ${_fmt_num(s)} \\times {_fmt_num(t)} = {_fmt_num(d)}\\text{{ km}}$"],
            final_answer=f"{_fmt_num(d)} km",
            numerical_answer=float(d),
        )

    # 8. Time and Work (Two people together OR inverse workers)
    m = re.search(r"A\s+can\s+complete.*?in\s+(\d+)\s*days?.*?B.*?in\s+(\d+)\s*days?", q, re.I)
    if m:
        a_d, b_d = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2))
        together = (a_d * b_d) / (a_d + b_d)
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Time and Work",
            given_info=[f"A's time = {a_d} days", f"B's time = {b_d} days"],
            formula="$$T_{\\text{together}} = \\frac{A \\times B}{A + B}$$",
            steps=[
                f"A's 1-day work = $\\frac{{1}}{{{a_d}}}$, B's 1-day work = $\\frac{{1}}{{{b_d}}}$",
                f"Combined 1-day work = $\\frac{{1}}{{{a_d}}} + \\frac{{1}}{{{b_d}}} = \\frac{{{a_d + b_d}}}{{{a_d * b_d}}}$",
                f"Days together = $\\frac{{{a_d * b_d}}}{{{a_d + b_d}}} = {_fmt_num(together)}\\text{{ days}}$",
            ],
            shortcut=f"Take LCM of {a_d} and {b_d} as total work units, sum daily efficiencies, then divide.",
            final_answer=f"{_fmt_num(together)} days",
            numerical_answer=float(together),
        )

    m = re.search(r"(\d+)\s+workers?\s+complete.*?in\s+(\d+)\s+days?.*?(\d+)\s+workers?", q, re.I)
    if m:
        w1, d1, w2 = fractions.Fraction(m.group(1)), fractions.Fraction(m.group(2)), fractions.Fraction(m.group(3))
        if w2 > 0:
            d2 = (w1 * d1) / w2
            return AptitudeSolution(
                solved=True,
                category="quantitative_aptitude",
                topic="Time and Work (Man-Days)",
                given_info=[f"Workers₁ = {w1}, Days₁ = {d1}", f"Workers₂ = {w2}"],
                formula="$$W_1 \\times D_1 = W_2 \\times D_2$$",
                steps=[
                    f"Total work = ${w1} \\times {d1} = {w1 * d1}$ worker-days",
                    f"Days for {w2} workers = $\\frac{{{w1 * d1}}}{{{w2}}} = {_fmt_num(d2)}$ days",
                ],
                final_answer=f"{_fmt_num(d2)} days",
                numerical_answer=float(d2),
            )

    # 9. Probability (single draw from colored balls)
    m = re.search(r"(\d+)\s+red\s+balls?\s+and\s+(\d+)\s+blue\s+balls?.*?(red|blue)", q, re.I)
    if m:
        red, blue = int(m.group(1)), int(m.group(2))
        fav = red if m.group(3).lower() == "red" else blue
        total = red + blue
        prob = fractions.Fraction(fav, total)
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Probability",
            given_info=[f"Red = {red}, Blue = {blue}, Total = {total}"],
            formula="$$P(E) = \\frac{n(E)}{n(S)}$$",
            steps=[f"Favorable = {fav}, Sample space = {total}", f"$P = \\frac{{{fav}}}{{{total}}} = \\frac{{{prob.numerator}}}{{{prob.denominator}}}$"],
            final_answer=f"{prob.numerator}/{prob.denominator}",
            numerical_answer=float(prob),
        )

    # 10. Ratio Division
    m = re.search(r"divide\s*₹?\s*(\d+(?:\.\d+)?)\s+between.*?ratio\s+(\d+)\s*:\s*(\d+)", q, re.I)
    if m:
        total = fractions.Fraction(m.group(1))
        r1, r2 = fractions.Fraction(m.group(2)), fractions.Fraction(m.group(3))
        share1 = total * r1 / (r1 + r2)
        share2 = total * r2 / (r1 + r2)
        return AptitudeSolution(
            solved=True,
            category="quantitative_aptitude",
            topic="Ratio and Proportion",
            given_info=[f"Total = ₹{_fmt_num(total)}", f"Ratio = {r1}:{r2}"],
            formula="$$\\text{Share}_1 = \\text{Total} \\times \\frac{r_1}{r_1 + r_2}$$",
            steps=[
                f"Total ratio parts = ${r1} + {r2} = {r1 + r2}$",
                f"First share = ${total} \\times \\frac{{{r1}}}{{{r1 + r2}}} = ₹{_fmt_num(share1)}$ (Second share = ₹{_fmt_num(share2)})",
            ],
            final_answer=f"₹{_fmt_num(share1)}",
            numerical_answer=float(share1),
        )

    # 11. Number Series
    m = re.search(r"series:\s*([\d,\s]+),\s*\?", q, re.I)
    if m:
        seq = [int(x.strip()) for x in m.group(1).split(",") if x.strip().isdigit()]
        if len(seq) >= 4:
            diffs = [seq[i + 1] - seq[i] for i in range(len(seq) - 1)]
            if len(set(diffs)) == 1:
                nxt = seq[-1] + diffs[0]
                return AptitudeSolution(
                    solved=True,
                    category="logical_reasoning",
                    topic="Number Series",
                    given_info=[f"Sequence: {seq}"],
                    formula="$$a_{n+1} = a_n + d$$",
                    steps=[f"Constant difference $d = {diffs[0]}$", f"Next term = ${seq[-1]} + {diffs[0]} = {nxt}$"],
                    final_answer=str(nxt),
                    numerical_answer=float(nxt),
                )
            diffs2 = [diffs[i + 1] - diffs[i] for i in range(len(diffs) - 1)]
            if len(set(diffs2)) == 1:
                next_diff = diffs[-1] + diffs2[0]
                nxt = seq[-1] + next_diff
                return AptitudeSolution(
                    solved=True,
                    category="logical_reasoning",
                    topic="Number Series (Second-Order Difference)",
                    given_info=[f"Sequence: {seq}", f"1st differences: {diffs}"],
                    formula="$$\\Delta^2 a_n = \\text{const} = " + str(diffs2[0]) + "$$",
                    steps=[
                        f"Second differences are constant at $+{diffs2[0]}$",
                        f"Next difference = ${diffs[-1]} + {diffs2[0]} = {next_diff}$",
                        f"Next term = ${seq[-1]} + {next_diff} = {nxt}$",
                    ],
                    final_answer=str(nxt),
                    numerical_answer=float(nxt),
                )

    # 12. Handshakes / Round-Robin Puzzle
    m = re.search(r"(\d+)\s+(?:people|engineers|teams).*?(?:shake\s+hands|handshakes|plays?\s+every\s+other)", q, re.I)
    if m:
        n = int(m.group(1))
        ans = n * (n - 1) // 2
        return AptitudeSolution(
            solved=True,
            category="puzzles",
            topic="Combinatorial Handshake / Match Puzzle",
            given_info=[f"Count (n) = {n}"],
            formula="$$\\binom{n}{2} = \\frac{n(n - 1)}{2}$$",
            steps=[f"Each pair interacts once: $\\frac{{{n} \\times {n - 1}}}{{2}} = {ans}$"],
            final_answer=str(ans),
            numerical_answer=float(ans),
        )

    # 13. Data Interpretation (table sum / avg / % growth)
    pairs = re.findall(r"[A-Z]\s*=\s*(\d+(?:\.\d+)?)", q)
    if pairs:
        vals = [float(v) for v in pairs]
        ql = q.lower()
        if "total" in ql or "sum" in ql:
            tot = sum(vals)
            return AptitudeSolution(
                solved=True,
                category="data_interpretation",
                topic="Table Summation",
                given_info=[f"Values = {vals}"],
                formula="$$\\text{Total} = \\sum x_i$$",
                steps=[f"Add all listed entries: ${' + '.join(_fmt_num(v) for v in vals)} = {_fmt_num(tot)}$"],
                final_answer=_fmt_num(tot),
                numerical_answer=tot,
            )
        if "average" in ql or "mean" in ql:
            avg = sum(vals) / len(vals)
            return AptitudeSolution(
                solved=True,
                category="data_interpretation",
                topic="Table Average",
                given_info=[f"Values = {vals}"],
                formula="$$\\text{Average} = \\frac{\\sum x_i}{n}$$",
                steps=[f"Sum = {_fmt_num(sum(vals))}, Count = {len(vals)}, Average = ${_fmt_num(avg)}$"],
                final_answer=_fmt_num(avg),
                numerical_answer=avg,
            )

    # 14. Pure Arithmetic / SymPy Symbolic Fallback
    clean_expr = re.sub(r"^(?:calculate|compute|evaluate|solve)\s*[:\-]?\s*", "", q, flags=re.I).strip().rstrip("?.")
    if re.fullmatch(r"[0-9\s\+\-\*\/\^\(\)\.]+", clean_expr):
        try:
            import sympy as sp

            expr_val = sp.sympify(clean_expr.replace("^", "**"))
            num = float(expr_val.evalf())
            return AptitudeSolution(
                solved=True,
                category="quantitative_aptitude",
                topic="Arithmetic Evaluation",
                given_info=[f"Expression: `{clean_expr}`"],
                formula=f"$${clean_expr}$$",
                steps=[f"Evaluated using SymPy exact arithmetic: `{clean_expr} = {_fmt_num(num)}`"],
                final_answer=_fmt_num(num),
                numerical_answer=num,
                verified_by="sympy_exact_evaluator",
            )
        except Exception:
            pass

    if "solve" in q.lower() and "=" in q:
        eq_part = re.sub(r"^.*?solve\s*[:\-]?\s*", "", q, flags=re.I).strip().rstrip("?.")
        if re.fullmatch(r"[0-9a-zA-Z\s\+\-\*\/\^\(\)\.=]+", eq_part) and "=" in eq_part:
            try:
                import sympy as sp
                from sympy.parsing.sympy_parser import (
                    convert_xor,
                    implicit_multiplication_application,
                    parse_expr,
                    standard_transformations,
                )

                lhs_s, rhs_s = eq_part.split("=", 1)
                trans = standard_transformations + (implicit_multiplication_application, convert_xor)
                x = sp.Symbol("x")
                eq = sp.Eq(parse_expr(lhs_s, local_dict={"x": x}, transformations=trans), parse_expr(rhs_s, local_dict={"x": x}, transformations=trans))
                sols = sp.solve(eq, x)
                return AptitudeSolution(
                    solved=True,
                    category="quantitative_aptitude",
                    topic="Algebraic Equation Solving",
                    given_info=[f"Equation: `${eq_part}$`"],
                    formula="$$" + sp.latex(eq) + "$$",
                    steps=[f"Solve symbolically for $x$ via SymPy: $x \\in {sp.latex(sols)}$"],
                    final_answer=str(sols),
                    numerical_answer=float(sols[0]) if len(sols) == 1 and sols[0].is_real else None,
                    verified_by="sympy_symbolic_solver",
                )
            except Exception:
                pass

    return AptitudeSolution(solved=False, topic="unmatched_pattern")
