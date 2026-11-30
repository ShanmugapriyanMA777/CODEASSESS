"""
CodeAssess Intelligent Whiteboard Engine — Reusable Manim Scene Registry (Section 7).

Never executes arbitrary model-generated Python code!
Instead, reads a validated `lesson_synced.json` storyboard with exact measured per-step
audio durations (`actual_duration_sec`) and dispatches each step to a pre-built,
typographically clean Manim template in `SCENE_REGISTRY`:
- Mathematical templates (`math_formula`, `math_calculation`, `fraction_ratio`, `equation_graph`, `geometry_diagram`)
- Logical Reasoning templates (`logic_pattern`, `venn_diagram`, `seating_puzzle`, `direction_map`)
- Programming templates (`code_execution`, `data_structure_viz`, `sorting_searching`, `flowchart`)
- Verbal & Summary templates (`verbal_grammar`, `concept_card`, `practice_prompt`, `recap_summary`, `title_intro`)
"""

from __future__ import annotations

import json
import os
from manim import *

# Consistent CodeAssess Digital Whiteboard Palette
BG_COLOR = "#FAFAF7"
NAVY = "#173B68"
BLUE = "#2563EB"
GOLD = "#D6A84B"
EMERALD = "#059669"
INK = "#1E293B"
MUTED = "#475569"
CARD_BG = "#FFFFFF"
CODE_BG = "#0F172A"
CODE_FG = "#E2E8F0"


def _make_wrapped_text(text: str, font_size: int = 28, color: str = INK, max_width: float = 11.4, font: str = "Sans") -> Mobject:
    lines = (text or "").splitlines() or [text]
    mobs = []
    for ln in lines[:9]:
        t = Text(ln if ln.strip() else " ", font_size=font_size, color=color, font=font)
        if t.width > max_width:
            t.scale_to_fit_width(max_width)
        mobs.append(t)
    grp = VGroup(*mobs).arrange(DOWN, aligned_edge=LEFT, buff=0.22)
    if grp.height > 4.2:
        grp.scale_to_fit_height(4.2)
    return grp


def _render_title_intro(step: dict) -> tuple[VGroup, list]:
    badge = RoundedRectangle(width=4.6, height=0.65, corner_radius=0.18, color=BLUE, fill_color="#EFF6FF", fill_opacity=1, stroke_width=2)
    badge_txt = Text("CODEASSESS AI LESSON", font_size=22, color=BLUE, weight=BOLD).move_to(badge.get_center())
    badge_grp = VGroup(badge, badge_txt).move_to(UP * 1.1)

    body = _make_wrapped_text(step.get("visual_text", ""), font_size=30, color=NAVY)
    body.next_to(badge_grp, DOWN, buff=0.45)

    card = SurroundingRectangle(body, color=GOLD, buff=0.4, corner_radius=0.18, fill_color=CARD_BG, fill_opacity=1, stroke_width=3)
    grp = VGroup(badge_grp, card, body)
    anims = [FadeIn(badge_grp, shift=DOWN * 0.2), Create(card), Write(body)]
    return grp, anims


def _render_math_formula(step: dict) -> tuple[VGroup, list]:
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=32, color=NAVY)
    body.move_to(DOWN * 0.2)
    box = SurroundingRectangle(body, color=GOLD, buff=0.42, corner_radius=0.15, fill_color="#FFFBEB", fill_opacity=0.95, stroke_width=3)
    underline = Line(box.get_left() + RIGHT * 0.3, box.get_right() + LEFT * 0.3, color=GOLD, stroke_width=4).next_to(box, DOWN, buff=0.15)
    grp = VGroup(box, body, underline)
    anims = [Create(box), Write(body), Create(underline)]
    return grp, anims


def _render_math_calculation(step: dict) -> tuple[VGroup, list]:
    lines = (step.get("visual_text") or "").splitlines()
    step_cards = []
    for idx, ln in enumerate(lines[:5]):
        is_last = idx == len(lines[:5]) - 1
        bg = "#ECFDF5" if is_last else CARD_BG
        stroke = EMERALD if is_last else "#CBD5E1"
        txt = Text(ln, font_size=27, color=EMERALD if is_last else INK, weight=BOLD if is_last else NORMAL)
        if txt.width > 10.6:
            txt.scale_to_fit_width(10.6)
        rect = RoundedRectangle(width=11.4, height=max(0.68, txt.height + 0.28), corner_radius=0.12, color=stroke, fill_color=bg, fill_opacity=1, stroke_width=2.5 if is_last else 1.5)
        txt.move_to(rect.get_center())
        step_cards.append(VGroup(rect, txt))
    stack = VGroup(*step_cards).arrange(DOWN, buff=0.18).move_to(DOWN * 0.25)
    if stack.height > 4.6:
        stack.scale_to_fit_height(4.6)
    anims = [FadeIn(c, shift=RIGHT * 0.25) for c in step_cards]
    return stack, anims


def _render_fraction_ratio(step: dict) -> tuple[VGroup, list]:
    # Visual percentage/fraction bar + formulas
    bar_bg = RoundedRectangle(width=10.0, height=0.72, corner_radius=0.12, color="#CBD5E1", fill_color="#E2E8F0", fill_opacity=1)
    bar_fill = RoundedRectangle(width=5.0, height=0.72, corner_radius=0.12, color=BLUE, fill_color=BLUE, fill_opacity=0.88).align_to(bar_bg, LEFT)
    pct_lbl = Text("50% = 50 / 100 = 1/2", font_size=24, color=WHITE, weight=BOLD).move_to(bar_fill.get_center())
    bar_grp = VGroup(bar_bg, bar_fill, pct_lbl).move_to(UP * 0.85)

    body = _make_wrapped_text(step.get("visual_text", ""), font_size=28, color=INK)
    body.next_to(bar_grp, DOWN, buff=0.45)
    grp = VGroup(bar_grp, body)
    anims = [Create(bar_bg), GrowFromEdge(bar_fill, LEFT), FadeIn(pct_lbl), Write(body)]
    return grp, anims


def _render_equation_graph(step: dict) -> tuple[VGroup, list]:
    axes = Axes(x_range=[0, 5, 1], y_range=[0, 10, 2], x_length=4.5, y_length=3.4, axis_config={"color": NAVY})
    curve = axes.plot(lambda x: 0.4 * x * x, color=BLUE, stroke_width=4)
    graph_grp = VGroup(axes, curve).to_edge(LEFT, buff=0.9).shift(DOWN * 0.35)

    body = _make_wrapped_text(step.get("visual_text", ""), font_size=25, color=INK, max_width=5.8)
    body.to_edge(RIGHT, buff=0.8).shift(DOWN * 0.25)
    grp = VGroup(graph_grp, body)
    anims = [Create(axes), Create(curve), Write(body)]
    return grp, anims


def _render_geometry_diagram(step: dict) -> tuple[VGroup, list]:
    tri = Polygon([-2.2, -1.2, 0], [1.2, -1.2, 0], [-2.2, 1.0, 0], color=BLUE, stroke_width=4, fill_color="#DBEAFE", fill_opacity=0.5)
    diag = VGroup(tri).to_edge(LEFT, buff=1.1).shift(DOWN * 0.2)
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=26, color=INK, max_width=6.2)
    body.to_edge(RIGHT, buff=0.9).shift(DOWN * 0.2)
    grp = VGroup(diag, body)
    anims = [Create(tri), Write(body)]
    return grp, anims


def _render_logic_pattern(step: dict) -> tuple[VGroup, list]:
    nodes = []
    for i, label in enumerate(["Term 1", "Term 2", "Term 3", "?"]):
        box = RoundedRectangle(width=2.1, height=1.0, corner_radius=0.14, color=GOLD if i == 3 else BLUE, fill_color="#EFF6FF" if i < 3 else "#FEF3C7", fill_opacity=1, stroke_width=2.5)
        txt = Text(label, font_size=22, color=NAVY, weight=BOLD).move_to(box.get_center())
        nodes.append(VGroup(box, txt))
    row = VGroup(*nodes).arrange(RIGHT, buff=0.45).move_to(UP * 0.65)
    arrows = VGroup(*[Arrow(nodes[i].get_right(), nodes[i+1].get_left(), buff=0.06, color=GOLD) for i in range(3)])
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=26, color=INK).next_to(row, DOWN, buff=0.55)
    grp = VGroup(row, arrows, body)
    anims = [FadeIn(row, lag_ratio=0.15), Create(arrows), Write(body)]
    return grp, anims


def _render_venn_diagram(step: dict) -> tuple[VGroup, list]:
    c1 = Circle(radius=1.35, color=BLUE, fill_color="#BFDBFE", fill_opacity=0.45).shift(LEFT * 0.75)
    c2 = Circle(radius=1.35, color=EMERALD, fill_color="#A7F3D0", fill_opacity=0.45).shift(RIGHT * 0.75)
    venn = VGroup(c1, c2).to_edge(LEFT, buff=1.1).shift(DOWN * 0.2)
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=26, color=INK, max_width=6.0).to_edge(RIGHT, buff=0.8).shift(DOWN * 0.2)
    grp = VGroup(venn, body)
    anims = [Create(c1), Create(c2), Write(body)]
    return grp, anims


def _render_seating_direction(step: dict) -> tuple[VGroup, list]:
    n_arrow = Arrow(ORIGIN, UP * 1.2, color=BLUE)
    e_arrow = Arrow(ORIGIN, RIGHT * 1.2, color=EMERALD)
    lbl_n = Text("N", font_size=22, color=BLUE, weight=BOLD).next_to(n_arrow, UP, buff=0.1)
    lbl_e = Text("E", font_size=22, color=EMERALD, weight=BOLD).next_to(e_arrow, RIGHT, buff=0.1)
    compass = VGroup(n_arrow, e_arrow, lbl_n, lbl_e).to_edge(LEFT, buff=1.3).shift(DOWN * 0.2)
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=26, color=INK, max_width=6.8).to_edge(RIGHT, buff=0.8).shift(DOWN * 0.2)
    grp = VGroup(compass, body)
    anims = [Create(n_arrow), Create(e_arrow), FadeIn(lbl_n), FadeIn(lbl_e), Write(body)]
    return grp, anims


def _render_code_execution(step: dict) -> tuple[VGroup, list]:
    code_lines = (step.get("visual_text") or "").splitlines() or [""]
    rendered = []
    for idx, ln in enumerate(code_lines[:10], start=1):
        num = Text(f"{idx:02d} ", font_size=20, color="#64748B", font="Monospace")
        code_t = Text(ln, font_size=21, color=CODE_FG, font="Monospace")
        row = VGroup(num, code_t).arrange(RIGHT, buff=0.12)
        rendered.append(row)
    code_grp = VGroup(*rendered).arrange(DOWN, aligned_edge=LEFT, buff=0.14)
    if code_grp.width > 10.6:
        code_grp.scale_to_fit_width(10.6)
    if code_grp.height > 4.0:
        code_grp.scale_to_fit_height(4.0)
    code_grp.move_to(DOWN * 0.25)
    panel = SurroundingRectangle(code_grp, color=GOLD, buff=0.35, corner_radius=0.16, fill_color=CODE_BG, fill_opacity=1, stroke_width=2.5)
    grp = VGroup(panel, code_grp)
    anims = [FadeIn(panel), *[Write(r) for r in rendered]]
    return grp, anims


def _render_data_structure(step: dict) -> tuple[VGroup, list]:
    cells = []
    for val in ["10", "20", "30", "40"]:
        b = Square(side_length=1.05, color=BLUE, fill_color="#EFF6FF", fill_opacity=1, stroke_width=2.5)
        t = Text(val, font_size=24, color=NAVY, weight=BOLD).move_to(b.get_center())
        cells.append(VGroup(b, t))
    row = VGroup(*cells).arrange(RIGHT, buff=0.35).move_to(UP * 0.65)
    ptrs = VGroup(*[Arrow(cells[i].get_right(), cells[i+1].get_left(), buff=0.05, color=GOLD) for i in range(3)])
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=25, color=INK).next_to(row, DOWN, buff=0.55)
    grp = VGroup(row, ptrs, body)
    anims = [FadeIn(row, lag_ratio=0.15), Create(ptrs), Write(body)]
    return grp, anims


def _render_verbal_grammar(step: dict) -> tuple[VGroup, list]:
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=29, color=INK)
    body.move_to(DOWN * 0.2)
    box = SurroundingRectangle(body, color="#EC4899", buff=0.38, corner_radius=0.16, fill_color="#FDF2F8", fill_opacity=0.95, stroke_width=2.5)
    grp = VGroup(box, body)
    anims = [Create(box), Write(body)]
    return grp, anims


def _render_concept_or_recap(step: dict) -> tuple[VGroup, list]:
    is_recap = step.get("visual_kind") in {"recap", "practice"} or step.get("scene_template") in {"recap_summary", "practice_prompt"}
    stroke = EMERALD if is_recap else BLUE
    fill = "#ECFDF5" if is_recap else CARD_BG
    body = _make_wrapped_text(step.get("visual_text", ""), font_size=29, color=INK)
    body.move_to(DOWN * 0.2)
    box = SurroundingRectangle(body, color=stroke, buff=0.38, corner_radius=0.16, fill_color=fill, fill_opacity=1, stroke_width=2.5)
    grp = VGroup(box, body)
    anims = [FadeIn(box), Write(body)]
    return grp, anims


SCENE_REGISTRY = {
    "title_intro": _render_title_intro,
    "concept_card": _render_concept_or_recap,
    "math_formula": _render_math_formula,
    "math_calculation": _render_math_calculation,
    "fraction_ratio": _render_fraction_ratio,
    "equation_graph": _render_equation_graph,
    "geometry_diagram": _render_geometry_diagram,
    "logic_pattern": _render_logic_pattern,
    "venn_diagram": _render_venn_diagram,
    "seating_puzzle": _render_data_structure,
    "direction_map": _render_seating_direction,
    "code_execution": _render_code_execution,
    "data_structure_viz": _render_data_structure,
    "sorting_searching": _render_data_structure,
    "flowchart": _render_logic_pattern,
    "verbal_grammar": _render_verbal_grammar,
    "practice_prompt": _render_concept_or_recap,
    "recap_summary": _render_concept_or_recap,
}


class CodeAssessWhiteboardScene(Scene):
    def construct(self):
        self.camera.background_color = BG_COLOR
        lesson_path = os.environ["CODEASSESS_LESSON_JSON"]
        with open(lesson_path, encoding="utf-8") as f:
            lesson = json.load(f)

        # Top persistent lesson title banner
        title_txt = Text(lesson["title"], font_size=34, color=NAVY, weight=BOLD)
        if title_txt.width > 12.2:
            title_txt.scale_to_fit_width(12.2)
        title_txt.to_edge(UP, buff=0.38)
        rule = Line(LEFT * 6.3, RIGHT * 6.3, color=GOLD, stroke_width=3).next_to(title_txt, DOWN, buff=0.18)

        steps = lesson["steps"]
        # Dedicate intro banner animation inside Step 0 budget so cumulative timeline matches narration
        first_dur = float(steps[0].get("actual_duration_sec") or steps[0].get("duration_hint") or 10.0)
        intro_t = min(1.0, first_dur * 0.25)
        self.play(Write(title_txt), Create(rule), run_time=intro_t)

        previous_group = None
        for idx, step in enumerate(steps):
            target_dur = float(step.get("actual_duration_sec") or step.get("duration_hint") or 12.0)
            budget = max(1.0, target_dur - (intro_t if idx == 0 else 0.0))

            heading = Text(f"Step {idx + 1}: {step['heading']}", font_size=26, color=BLUE, weight=BOLD)
            if heading.width > 11.8:
                heading.scale_to_fit_width(11.8)
            heading.next_to(rule, DOWN, buff=0.28)

            tpl_key = step.get("scene_template", "concept_card")
            builder = SCENE_REGISTRY.get(tpl_key, _render_concept_or_recap)
            content_grp, content_anims = builder(step)

            full_step_grp = VGroup(heading, content_grp)

            # Budget animation duration strictly inside step's actual audio duration
            fade_t = 0.45 if previous_group is not None else 0.0
            anim_t = min(2.4, max(0.6, (budget - fade_t) * 0.35))

            if previous_group is not None:
                self.play(FadeOut(previous_group), FadeIn(heading, shift=DOWN * 0.12), run_time=fade_t)
            else:
                self.play(FadeIn(heading, shift=DOWN * 0.12), run_time=0.45)

            per_anim_t = max(0.2, anim_t / max(1, len(content_anims)))
            for anim in content_anims:
                self.play(anim, run_time=per_anim_t)

            spent = (fade_t if previous_group is not None else 0.45) + per_anim_t * len(content_anims)
            remaining = max(0.05, budget - spent)
            self.wait(remaining)
            previous_group = full_step_grp
