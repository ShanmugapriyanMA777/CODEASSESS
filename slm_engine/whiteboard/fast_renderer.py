from __future__ import annotations

import logging
import pathlib
import re
import subprocess
import time
from typing import Any, Callable, Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFont

from slm_engine.whiteboard.lesson_generator import _clean_for_board
from slm_engine.whiteboard.schemas import LessonPlan, LessonStep
from slm_engine.whiteboard.tts_engine import synthesize_lesson_audio_sync

logger = logging.getLogger("codeassess.whiteboard.fast_renderer")

WIDTH = 1280
HEIGHT = 720


def _resolve_ffmpeg() -> str:
    try:
        from slm_engine.whiteboard.renderer import resolve_ffmpeg_executable
        return resolve_ffmpeg_executable()
    except Exception:
        return "ffmpeg"


def _load_font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates: List[str] = []
    if mono:
        candidates = [
            "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
            "C:/Windows/Fonts/courbd.ttf" if bold else "C:/Windows/Fonts/cour.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ]
    else:
        candidates = [
            "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
    for path in candidates:
        p = pathlib.Path(path)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def _wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont, max_width: int) -> List[str]:
    lines: List[str] = []
    for raw_para in (text or "").replace("\r\n", "\n").split("\n"):
        para = raw_para.strip()
        if not para:
            continue
        words = para.split()
        cur = ""
        for w in words:
            trial = f"{cur} {w}".strip()
            bbox = draw.textbbox((0, 0), trial, font=font)
            if (bbox[2] - bbox[0]) <= max_width or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    return lines


def _draw_rounded_card(
    draw: ImageDraw.ImageDraw,
    box: Tuple[int, int, int, int],
    fill: Tuple[int, int, int],
    outline: Tuple[int, int, int],
    radius: int = 18,
    width: int = 2,
    left_accent: Tuple[int, int, int] | None = None,
) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)
    if left_accent:
        x0, y0, _, y1 = box
        draw.rounded_rectangle((x0, y0, x0 + 10, y1), radius=6, fill=left_accent)


def _split_step_visuals(step: LessonStep) -> Tuple[str, List[str], bool]:
    """
    Derive (callout_box_text, bullet_lines, is_code) cleanly from LessonStep fields.
    """
    raw_lines = [ln.rstrip() for ln in (step.visual_text or "").replace("\r\n", "\n").split("\n") if ln.strip()]
    is_code = (
        step.visual_kind == "code"
        or step.scene_template == "code_execution"
        or any(
            re.search(pat, step.visual_text or "", re.MULTILINE)
            for pat in (r"^\s*def\s+", r"^\s*class\s+", r"^\s*return\s+", r"\bconsole\.log\(", r"\bSELECT\s+", r"\bfor\s*\(", r"\bwhile\s*\(")
        )
    )

    if is_code and raw_lines:
        return "\n".join(raw_lines[:12]), [], True

    cleaned_block = _clean_for_board("\n".join(raw_lines), max_len=2400)
    raw_lines = [ln.strip() for ln in cleaned_block.splitlines() if ln.strip()]

    callout = ""
    bullets: List[str] = []

    if len(raw_lines) >= 2:
        # Promote key unnumbered formula/rule line to the highlighted amber callout when present
        formula_idx = None
        for i, ln in enumerate(raw_lines):
            if not re.match(r"^\d+[\.\)]\s+", ln) and any(k in ln for k in ("Formula", "=", "Shortcut", "Rule", "Complexity", "->")):
                formula_idx = i
                break
        if formula_idx is not None:
            callout = raw_lines[formula_idx]
            bullets = [ln for idx, ln in enumerate(raw_lines) if idx != formula_idx]
        else:
            bullets = raw_lines
    else:
        bullets = raw_lines

    if step.scene_data and step.scene_data.get("verified_answer") and not callout:
        callout = f"Verified Result: {step.scene_data['verified_answer']}"

    return callout, [re.sub(r"^(?:[•\-*]|\d+[\.\)])\s*", "", b).strip() for b in bullets if b.strip()][:6], False


def _draw_arrow_h(draw: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, color: Tuple[int, int, int]) -> None:
    draw.line([(x0, y0), (x1, y0)], fill=color, width=3)
    draw.polygon([(x1, y0), (x1 - 10, y0 - 6), (x1 - 10, y0 + 6)], fill=color)


def _draw_comparison_table(
    draw: ImageDraw.ImageDraw,
    step: LessonStep,
    top_y: int,
    bottom_y: int,
    f_section: ImageFont.ImageFont,
    f_body: ImageFont.ImageFont,
    f_small: ImageFont.ImageFont,
) -> None:
    sdata = step.scene_data or {}
    headers = list(sdata.get("table_headers") or [])
    rows = list(sdata.get("table_rows") or [])
    if not headers or not rows:
        parsed_rows = [
            [c.strip() for c in ln.split("|") if c.strip()]
            for ln in (step.visual_text or "").splitlines()
            if "|" in ln
        ]
        if len(parsed_rows) >= 2:
            headers = headers or parsed_rows[0]
            rows = rows or parsed_rows[1:]
        else:
            headers = ["Aspect", "Key Rule / Detail"]
            rows = [[f"Point {i+1}", ln.strip()[:52]] for i, ln in enumerate((step.visual_text or "").splitlines()[:4])]

    cols = max(2, min(4, len(headers)))
    x0, x1 = 48, WIDTH - 48
    col_w = (x1 - x0) // cols
    row_h = min(66, max(44, (bottom_y - top_y - 54) // max(2, len(rows) + 1)))

    # Header bar
    _draw_rounded_card(draw, (x0, top_y, x1, top_y + 46), fill=(37, 99, 235), outline=(29, 78, 216), radius=12)
    for c_i in range(cols):
        draw.text((x0 + c_i * col_w + 16, top_y + 12), str(headers[c_i])[:26], font=f_section, fill=(255, 255, 255))

    ry = top_y + 52
    for r_idx, row in enumerate(rows[:5]):
        if ry + row_h > bottom_y:
            break
        bg = (255, 255, 255) if r_idx % 2 == 0 else (239, 246, 255)
        draw.rounded_rectangle((x0, ry, x1, ry + row_h - 4), radius=10, fill=bg, outline=(191, 219, 254), width=1)
        for c_i in range(cols):
            val = str(row[c_i])[:30] if c_i < len(row) else "-"
            draw.text((x0 + c_i * col_w + 16, ry + 12), val, font=f_small if len(val) > 22 else f_body, fill=(15, 23, 42))
        ry += row_h


def _draw_algorithm_or_ds_canvas(
    draw: ImageDraw.ImageDraw,
    step: LessonStep,
    stage: int,
    stages: int,
    top_y: int,
    bottom_y: int,
    f_section: ImageFont.ImageFont,
    f_body: ImageFont.ImageFont,
    f_small: ImageFont.ImageFont,
) -> None:
    sdata = step.scene_data or {}
    arr = list(sdata.get("array") or sdata.get("elements") or [2, 5, 8, 12, 16, 23, 38])
    pointers = dict(sdata.get("pointers") or {})
    struct_type = str(sdata.get("structure_type") or ("array" if step.scene_template != "data_structure_viz" else "stack")).upper()

    _draw_rounded_card(draw, (48, top_y, WIDTH - 48, bottom_y), fill=(255, 255, 255), outline=(147, 197, 253), radius=16, left_accent=(37, 99, 235))
    draw.text((74, top_y + 14), f"{struct_type} VISUALIZATION", font=f_section, fill=(29, 78, 216))

    n = max(1, min(8, len(arr)))
    cell_w = min(124, (WIDTH - 200) // n)
    start_x = 74 + max(0, ((WIDTH - 148) - (n * cell_w + (n - 1) * 12)) // 2)
    box_y = top_y + 82
    box_h = 74

    visible = n if stage >= stages - 1 else max(2, int(round((max(1, stage) / max(1, stages - 1)) * n)))
    mid_idx = pointers.get("mid", n // 2)

    for idx in range(min(visible, n)):
        cx = start_x + idx * (cell_w + 12)
        is_mid = idx == mid_idx and stage >= 1
        fill = (254, 243, 199) if is_mid else (239, 246, 255)
        outline = (217, 119, 6) if is_mid else (59, 130, 246)
        draw.rounded_rectangle((cx, box_y, cx + cell_w, box_y + box_h), radius=12, fill=fill, outline=outline, width=2)
        draw.text((cx + 14, box_y + 22), str(arr[idx])[:8], font=f_body, fill=(15, 23, 42))
        draw.text((cx + 14, box_y + box_h + 8), f"idx {idx}", font=f_small, fill=(100, 116, 139))

    # Draw pointer legend badges
    py = box_y + box_h + 44
    px = start_x
    for p_name, p_idx in pointers.items():
        badge_txt = f"{str(p_name).upper()} = {p_idx}"
        draw.rounded_rectangle((px, py, px + 140, py + 32), radius=10, fill=(219, 234, 254), outline=(59, 130, 246), width=1)
        draw.text((px + 14, py + 7), badge_txt, font=f_small, fill=(29, 78, 216))
        px += 154

    # Explanatory footer lines
    note_y = py + 48
    for ln in (step.visual_text or "").splitlines()[:3]:
        if note_y + 26 > bottom_y - 12:
            break
        draw.text((74, note_y), f"• {ln.strip()[:84]}", font=f_small, fill=(30, 41, 59))
        note_y += 28


def _draw_flowchart_canvas(
    draw: ImageDraw.ImageDraw,
    step: LessonStep,
    stage: int,
    stages: int,
    top_y: int,
    bottom_y: int,
    f_section: ImageFont.ImageFont,
    f_small: ImageFont.ImageFont,
) -> None:
    sdata = step.scene_data or {}
    nodes = list(sdata.get("flow_nodes") or [ln.strip() for ln in (step.visual_text or "").splitlines() if ln.strip()][:4])
    if len(nodes) < 2:
        nodes = ["Input State", "Condition Check", "Core Transform", "Final Output"]
    nodes = nodes[:4]

    _draw_rounded_card(draw, (48, top_y, WIDTH - 48, bottom_y), fill=(255, 255, 255), outline=(147, 197, 253), radius=16, left_accent=(37, 99, 235))
    draw.text((74, top_y + 14), "PROCESS FLOWCHART", font=f_section, fill=(29, 78, 216))

    n = len(nodes)
    gap = 46
    box_w = min(240, (WIDTH - 160 - (n - 1) * gap) // n)
    start_x = 74 + max(0, ((WIDTH - 148) - (n * box_w + (n - 1) * gap)) // 2)
    by = top_y + 92
    bh = 108
    show_n = n if stage >= stages - 1 else max(1, int(round((max(1, stage) / max(1, stages - 1)) * n)))

    for i in range(min(show_n, n)):
        bx = start_x + i * (box_w + gap)
        is_last = i == n - 1
        bg = (236, 253, 245) if is_last else (239, 246, 255)
        ol = (16, 185, 129) if is_last else (59, 130, 246)
        draw.rounded_rectangle((bx, by, bx + box_w, by + bh), radius=14, fill=bg, outline=ol, width=2)
        draw.text((bx + 12, by + 10), f"STAGE {i + 1}", font=f_small, fill=ol)
        wrapped = _wrap_text(draw, str(nodes[i]), f_small, box_w - 22)[:3]
        ty = by + 34
        for wl in wrapped:
            draw.text((bx + 12, ty), wl, font=f_small, fill=(15, 23, 42))
            ty += 22
        if i + 1 < min(show_n, n):
            _draw_arrow_h(draw, bx + box_w + 4, by + bh // 2, bx + box_w + gap - 4, (37, 99, 235))

    ny = by + bh + 34
    for ln in (step.visual_text or "").splitlines()[:3]:
        if ny + 26 > bottom_y - 10:
            break
        draw.text((74, ny), ln.strip()[:88], font=f_small, fill=(51, 65, 85))
        ny += 26


def _draw_logic_or_math_diagram(
    draw: ImageDraw.ImageDraw,
    step: LessonStep,
    top_y: int,
    bottom_y: int,
    f_section: ImageFont.ImageFont,
    f_body: ImageFont.ImageFont,
    f_small: ImageFont.ImageFont,
) -> bool:
    tpl = step.scene_template
    if tpl == "venn_diagram":
        _draw_rounded_card(draw, (48, top_y, WIDTH - 48, bottom_y), fill=(255, 255, 255), outline=(147, 197, 253), radius=16)
        draw.text((74, top_y + 14), "LOGICAL VENN RELATION", font=f_section, fill=(29, 78, 216))
        cx1, cy1 = 360, top_y + 150
        cx2, cy2 = 520, top_y + 150
        r = 100
        draw.ellipse((cx1 - r, cy1 - r, cx1 + r, cy1 + r), outline=(37, 99, 235), width=3)
        draw.ellipse((cx2 - r, cy2 - r, cx2 + r, cy2 + r), outline=(217, 119, 6), width=3)
        draw.text((cx1 - 70, cy1 - 12), "Set A", font=f_body, fill=(37, 99, 235))
        draw.text((415, cy1 - 12), "A ∩ B", font=f_small, fill=(15, 23, 42))
        draw.text((cx2 + 24, cy2 - 12), "Set B", font=f_body, fill=(217, 119, 6))
        ty = top_y + 72
        for ln in (step.visual_text or "").splitlines()[:5]:
            draw.text((680, ty), f"• {ln.strip()[:38]}", font=f_small, fill=(30, 41, 59))
            ty += 34
        return True

    if tpl == "fraction_ratio":
        _draw_rounded_card(draw, (48, top_y, WIDTH - 48, bottom_y), fill=(255, 255, 255), outline=(147, 197, 253), radius=16)
        draw.text((74, top_y + 14), "PROPORTION & PERCENTAGE BAR MODEL", font=f_section, fill=(29, 78, 216))
        bar_x, bar_y, bar_w, bar_h = 74, top_y + 64, WIDTH - 148, 44
        draw.rounded_rectangle((bar_x, bar_y, bar_x + bar_w, bar_y + bar_h), radius=10, fill=(226, 232, 240), outline=(148, 163, 184), width=2)
        draw.rounded_rectangle((bar_x, bar_y, bar_x + bar_w // 2, bar_y + bar_h), radius=10, fill=(59, 130, 246))
        draw.text((bar_x + bar_w // 4 - 45, bar_y + 11), "50% = 1/2", font=f_small, fill=(255, 255, 255))
        draw.text((bar_x + (bar_w * 3) // 4 - 45, bar_y + 11), "50% = 1/2", font=f_small, fill=(30, 41, 59))
        ty = bar_y + 70
        for ln in (step.visual_text or "").splitlines()[:5]:
            if ty + 28 > bottom_y - 10:
                break
            draw.text((74, ty), ln.strip()[:82], font=f_body, fill=(15, 23, 42))
            ty += 34
        return True

    if tpl == "direction_map":
        _draw_rounded_card(draw, (48, top_y, WIDTH - 48, bottom_y), fill=(255, 255, 255), outline=(147, 197, 253), radius=16)
        draw.text((74, top_y + 14), "DIRECTION SENSE COMPASS MAP", font=f_section, fill=(29, 78, 216))
        cx, cy = 280, top_y + 160
        draw.line([(cx, cy - 85), (cx, cy + 85)], fill=(37, 99, 235), width=3)
        draw.line([(cx - 85, cy), (cx + 85, cy)], fill=(37, 99, 235), width=3)
        draw.text((cx - 8, cy - 112), "N", font=f_body, fill=(29, 78, 216))
        draw.text((cx - 8, cy + 90), "S", font=f_body, fill=(29, 78, 216))
        draw.text((cx - 108, cy - 14), "W", font=f_body, fill=(29, 78, 216))
        draw.text((cx + 94, cy - 14), "E", font=f_body, fill=(29, 78, 216))
        ty = top_y + 72
        for ln in (step.visual_text or "").splitlines()[:5]:
            draw.text((460, ty), f"• {ln.strip()[:48]}", font=f_small, fill=(30, 41, 59))
            ty += 34
        return True

    return False


def _render_step_frames(
    plan: LessonPlan,
    step_idx: int,
    step: LessonStep,
    total_steps: int,
    duration_sec: float,
    frames_dir: pathlib.Path,
) -> List[Tuple[pathlib.Path, float]]:
    """
    Render progressive reveal frames (keyframes) for one whiteboard step
    matching CodeAssess's light-blue educational theme across rich scene templates.
    """
    f_brand = _load_font(18, bold=True)
    f_badge = _load_font(17, bold=True)
    f_title = _load_font(32, bold=True)
    f_section = _load_font(19, bold=True)
    f_body = _load_font(22, bold=False)
    f_callout = _load_font(23, bold=True)
    f_code = _load_font(20, bold=False, mono=True)
    f_small = _load_font(16, bold=False)

    callout, bullets, is_code = _split_step_visuals(step)
    stages = 5 if (callout or len(bullets) >= 2 or step.scene_template in {"comparison_table", "sorting_searching", "algorithm_viz", "data_structure_viz", "flowchart"}) else 3
    intro_per_stage = min(0.28, max(0.14, (duration_sec * 0.35) / stages))
    stage_outputs: List[Tuple[pathlib.Path, float]] = []

    topic_short = (plan.topic or "Lesson")
    if len(topic_short) > 48:
        topic_short = topic_short[:45].rstrip() + "..."

    for stage in range(stages):
        img = Image.new("RGB", (WIDTH, HEIGHT), (247, 251, 255))
        draw = ImageDraw.Draw(img)

        # Light-sky whiteboard grid
        for gx in range(0, WIDTH, 48):
            draw.line([(gx, 80), (gx, HEIGHT - 54)], fill=(232, 241, 252), width=1)
        for gy in range(80, HEIGHT - 54, 48):
            draw.line([(0, gy), (WIDTH, gy)], fill=(232, 241, 252), width=1)

        # Top header bar
        draw.rectangle((0, 0, WIDTH, 80), fill=(239, 246, 255))
        draw.line([(0, 80), (WIDTH, 80)], fill=(191, 219, 254), width=2)

        draw.rounded_rectangle((36, 20, 268, 60), radius=12, fill=(37, 99, 235))
        draw.text((54, 29), "CodeAssess AI Tutor", font=f_brand, fill=(255, 255, 255))

        draw.text((288, 30), topic_short, font=f_brand, fill=(30, 58, 138))

        tpl_label = step.scene_template.replace("_", " ").upper()[:22]
        draw.rounded_rectangle((WIDTH - 410, 22, WIDTH - 208, 58), radius=10, fill=(239, 246, 255), outline=(191, 219, 254), width=1)
        draw.text((WIDTH - 398, 30), tpl_label, font=f_small, fill=(59, 130, 246))

        step_label = f"STEP {step_idx + 1} / {total_steps}"
        draw.rounded_rectangle((WIDTH - 196, 20, WIDTH - 36, 60), radius=12, fill=(219, 234, 254), outline=(147, 197, 253), width=2)
        draw.text((WIDTH - 172, 29), step_label, font=f_badge, fill=(29, 78, 216))

        # Heading card
        _draw_rounded_card(draw, (48, 102, WIDTH - 48, 184), fill=(255, 255, 255), outline=(191, 219, 254), radius=16, left_accent=(37, 99, 235))
        wrapped_title = _wrap_text(draw, step.heading, f_title, WIDTH - 150)[:2]
        ty = 110 if len(wrapped_title) > 1 else 124
        for line in wrapped_title:
            draw.text((74, ty), line, font=f_title, fill=(15, 23, 42))
            ty += 34

        cursor_y = 202
        avail_bottom = HEIGHT - 72

        if step.scene_template == "comparison_table" and stage >= 1:
            _draw_comparison_table(draw, step, cursor_y, avail_bottom, f_section, f_body, f_small)
        elif step.scene_template in {"sorting_searching", "algorithm_viz", "data_structure_viz"} and stage >= 1 and not (is_code and "\n" in (step.visual_text or "") and "def " in (step.visual_text or "")):
            _draw_algorithm_or_ds_canvas(draw, step, stage, stages, cursor_y, avail_bottom, f_section, f_body, f_small)
        elif step.scene_template == "flowchart" and stage >= 1:
            _draw_flowchart_canvas(draw, step, stage, stages, cursor_y, avail_bottom, f_section, f_small)
        elif step.scene_template in {"venn_diagram", "fraction_ratio", "direction_map"} and stage >= 1 and _draw_logic_or_math_diagram(draw, step, cursor_y, avail_bottom, f_section, f_body, f_small):
            pass
        elif is_code and callout:
            # Progressive code line reveal
            code_lines = callout.split("\n")
            if stage >= 1:
                show_n = len(code_lines) if stage >= stages - 1 else max(2, int(round((stage / (stages - 1)) * len(code_lines))))
                _draw_rounded_card(
                    draw,
                    (48, cursor_y, WIDTH - 48, avail_bottom),
                    fill=(241, 245, 249),
                    outline=(147, 197, 253),
                    radius=16,
                    left_accent=(37, 99, 235),
                )
                draw.text((74, cursor_y + 14), "CODE WALKTHROUGH & TRACE", font=f_section, fill=(29, 78, 216))
                cy = cursor_y + 50
                f_code_draw = _load_font(18, bold=False, mono=True)
                for c_idx in range(min(show_n, len(code_lines))):
                    if cy + 28 > avail_bottom - 14:
                        break
                    raw_code = code_lines[c_idx]
                    lead_len = len(raw_code) - len(raw_code.lstrip(" "))
                    indent_str = " " * min(lead_len, 12)
                    wrapped_code = _wrap_text(draw, raw_code.lstrip(" "), f_code_draw, WIDTH - 220) or [""]
                    for w_i, w_ln in enumerate(wrapped_code):
                        if cy + 26 > avail_bottom - 14:
                            break
                        prefix = f"{c_idx + 1:02d}  {indent_str}" if w_i == 0 else f"    {indent_str}"
                        draw.text((74, cy), f"{prefix}{w_ln}", font=f_code_draw, fill=(15, 23, 42))
                        cy += 27
        else:
            # Optional highlighted formula/rule callout card
            if callout and stage >= 1:
                c_lines = _wrap_text(draw, callout, f_callout, WIDTH - 158)[:3]
                card_h = max(78, 38 + len(c_lines) * 30)
                _draw_rounded_card(
                    draw,
                    (48, cursor_y, WIDTH - 48, cursor_y + card_h),
                    fill=(255, 251, 235),
                    outline=(252, 211, 77),
                    radius=16,
                    left_accent=(217, 119, 6),
                )
                draw.text((74, cursor_y + 10), "KEY FORMULA / RULE", font=f_small, fill=(180, 83, 9))
                fy = cursor_y + 34
                for cl in c_lines:
                    draw.text((74, fy), cl, font=f_callout, fill=(15, 23, 42))
                    fy += 30
                cursor_y += card_h + 16

            # Progressive bullets card
            if bullets and stage >= (2 if callout else 1) and cursor_y + 70 < avail_bottom:
                if stage >= stages - 1:
                    visible_count = len(bullets)
                else:
                    base_stage = 2 if callout else 1
                    denom = max(1, (stages - 1) - base_stage + 1)
                    frac = (stage - base_stage + 1) / denom
                    visible_count = max(1, int(round(frac * len(bullets))))

                _draw_rounded_card(
                    draw,
                    (48, cursor_y, WIDTH - 48, avail_bottom),
                    fill=(255, 255, 255),
                    outline=(203, 213, 225),
                    radius=16,
                )
                draw.text((74, cursor_y + 14), "WHITEBOARD BREAKDOWN", font=f_section, fill=(37, 99, 235))
                by = cursor_y + 48
                for b_idx in range(min(visible_count, len(bullets))):
                    if by + 32 > avail_bottom - 14:
                        break
                    b_lines = _wrap_text(draw, bullets[b_idx], f_body, WIDTH - 180)[:2]
                    draw.ellipse((74, by + 2, 102, by + 30), fill=(219, 234, 254), outline=(59, 130, 246), width=2)
                    draw.text((84, by + 5), str(b_idx + 1), font=f_small, fill=(29, 78, 216))
                    for bl in b_lines:
                        if by + 28 > avail_bottom - 10:
                            break
                        draw.text((118, by), bl, font=f_body, fill=(30, 41, 59))
                        by += 29
                    by += 10

        # Highlight pills at bottom-right if room and final stage
        if step.highlight_terms and stage >= stages - 1:
            px = 68
            py = HEIGHT - 108
            for term in step.highlight_terms[:3]:
                t_clean = str(term).strip()[:32]
                if not t_clean:
                    continue
                tb = draw.textbbox((0, 0), t_clean, font=f_small)
                pw = (tb[2] - tb[0]) + 22
                if px + pw > WIDTH - 64:
                    break
                draw.rounded_rectangle((px, py, px + pw, py + 26), radius=13, fill=(219, 234, 254), outline=(147, 197, 253), width=1)
                draw.text((px + 11, py + 4), t_clean, font=f_small, fill=(29, 78, 216))
                px += pw + 10

        # Footer progress strip
        draw.rectangle((0, HEIGHT - 54, WIDTH, HEIGHT), fill=(239, 246, 255))
        draw.line([(0, HEIGHT - 54), (WIDTH, HEIGHT - 54)], fill=(191, 219, 254), width=2)
        footer_text = f"{plan.category.replace('_', ' ').title()}  |  Level: {plan.level.title()}"
        draw.text((48, HEIGHT - 36), footer_text, font=f_small, fill=(71, 85, 105))

        bar_x0, bar_y0, bar_x1, bar_y1 = WIDTH - 380, HEIGHT - 33, WIDTH - 48, HEIGHT - 19
        draw.rounded_rectangle((bar_x0, bar_y0, bar_x1, bar_y1), radius=7, fill=(219, 234, 254))
        progress_ratio = (step_idx + (stage + 1) / stages) / max(1, total_steps)
        fill_x1 = max(bar_x0 + 14, int(bar_x0 + (bar_x1 - bar_x0) * min(1.0, progress_ratio)))
        draw.rounded_rectangle((bar_x0, bar_y0, fill_x1, bar_y1), radius=7, fill=(37, 99, 235))

        frame_path = frames_dir / f"step_{step_idx:02d}_s{stage}.png"
        img.save(frame_path, format="PNG", compress_level=1)

        if stage < stages - 1:
            dur = intro_per_stage
        else:
            used_intro = intro_per_stage * (stages - 1)
            dur = max(0.25, duration_sec - used_intro)
        stage_outputs.append((frame_path, dur))

    return stage_outputs


def render_fast_whiteboard_video(
    plan: LessonPlan,
    job_id: str,
    work_root: pathlib.Path,
    progress_cb: Optional[Callable[[int], None]] = None,
) -> Dict[str, Any]:
    """
    Fast HD (1280x720) animated whiteboard renderer backed by parallel TTS +
    progressive Pillow keyframes + low-memory single-thread FFmpeg concat muxing.
    """
    t0 = time.time()
    ffmpeg_exe = _resolve_ffmpeg()
    job_dir = pathlib.Path(work_root) / job_id
    audio_dir = job_dir / "audio"
    frames_dir = job_dir / "frames"
    job_dir.mkdir(parents=True, exist_ok=True)
    frames_dir.mkdir(parents=True, exist_ok=True)

    step_dicts = [s.model_dump() for s in plan.steps]

    # 1. Parallel TTS narration synthesis + WebVTT captions
    tracks, vtt_content, segments = synthesize_lesson_audio_sync(step_dicts, audio_dir, ffmpeg_exe)
    if progress_cb:
        progress_cb(62)

    # 2. Concatenate per-step audio into temporary PCM WAV (avoids double lossy encode & saves ~10s CPU on 0.1-vCPU hosts)
    audio_concat_txt = audio_dir / "concat.txt"
    audio_concat_txt.write_text(
        "\n".join(f"file '{pathlib.Path(t.audio_path).resolve().as_posix()}'" for t in tracks),
        encoding="utf-8",
    )
    full_audio = job_dir / "audio_track.wav"
    subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-threads",
            "1",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(audio_concat_txt),
            "-ar",
            "44100",
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(full_audio),
        ],
        check=True,
        capture_output=True,
        timeout=60,
    )
    if progress_cb:
        progress_cb(70)

    # 3. Render progressive whiteboard keyframes for every step
    video_concat_entries: List[str] = []
    last_frame_path: pathlib.Path | None = None
    total_steps = len(plan.steps)

    for idx, step in enumerate(plan.steps):
        track = tracks[idx] if idx < len(tracks) else None
        dur = float(track.duration_sec) if track else max(3.5, float(step.duration_hint))
        step_frames = _render_step_frames(plan, idx, step, total_steps, dur, frames_dir)
        for frame_path, f_dur in step_frames:
            video_concat_entries.append(f"file '{frame_path.resolve().as_posix()}'")
            video_concat_entries.append(f"duration {f_dur:.3f}")
            last_frame_path = frame_path

    if last_frame_path is not None:
        video_concat_entries.append(f"file '{last_frame_path.resolve().as_posix()}'")

    video_concat_txt = job_dir / "video_concat.txt"
    video_concat_txt.write_text("\n".join(video_concat_entries), encoding="utf-8")
    if progress_cb:
        progress_cb(78)

    # 4. Single-pass FFmpeg encode (single-thread stillimage H.264 + AAC -> low RAM, faststart MP4)
    final_mp4 = job_dir / "lesson.mp4"
    subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-threads",
            "1",
            "-filter_threads",
            "1",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(video_concat_txt),
            "-i",
            str(full_audio),
            "-fps_mode",
            "cfr",
            "-r",
            "2",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-tune",
            "stillimage",
            "-x264-params",
            "rc-lookahead=10:ref=1:bframes=0:threads=1",
            "-crf",
            "23",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(final_mp4),
        ],
        check=True,
        capture_output=True,
        timeout=120,
    )

    subtitle_vtt = job_dir / "subtitles.vtt"
    subtitle_vtt.write_text(vtt_content, encoding="utf-8")

    total_duration = round(tracks[-1].end_sec if tracks else sum(s.duration_hint for s in plan.steps), 3)
    file_size = final_mp4.stat().st_size if final_mp4.exists() else 0

    chapters = []
    full_transcript_parts = []
    for idx, step in enumerate(plan.steps):
        t = tracks[idx] if idx < len(tracks) else None
        s_sec = t.start_sec if t else 0.0
        e_sec = t.end_sec if t else total_duration
        chapters.append(
            {
                "step_index": idx,
                "heading": t.heading if t else step.heading,
                "visual_kind": t.visual_kind if t else step.visual_kind,
                "start_time_sec": s_sec,
                "end_time_sec": e_sec,
            }
        )
        full_transcript_parts.append(f"[{s_sec:.1f}s - {e_sec:.1f}s] {step.heading}: {step.narration}")

    logger.info("Fast whiteboard render completed for job %s in %.2fs (%d bytes)", job_id, time.time() - t0, file_size)

    return {
        "work_dir": job_dir,
        "video_file": final_mp4,
        "subtitle_file": subtitle_vtt,
        "duration_seconds": total_duration,
        "file_size_bytes": file_size,
        "chapters": chapters,
        "segments": segments,
        "full_transcript": "\n".join(full_transcript_parts),
        "vtt_content": vtt_content,
        "tts_providers": list({t.provider for t in tracks}),
    }
