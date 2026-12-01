"""
Synchronized English Narration + Manim Whiteboard + FFmpeg MP4 Rendering Pipeline (Sections 2, 7, 8).

Pipeline:
1. Synthesize per-scene English audio (`tts_engine.py`) & measure actual durations.
2. Write synchronized `lesson_synced.json` (containing exact `actual_duration_sec` per step) + `subtitles.vtt`.
3. Concatenate per-scene audio cleanly via FFmpeg concat demuxer.
4. Render Manim scene (`CodeAssessWhiteboardScene`) at 1920x1080 30fps.
5. Mux video + narration audio with FFmpeg into H.264 / AAC (`yuv420p`, `+faststart`, 1920x1080).
6. Return video path, subtitle path, exact duration, file size, chapters, and transcript.
"""

from __future__ import annotations

import json
import os
import pathlib
import shutil
import subprocess
import sys
from typing import Any, Callable, Dict, List, Optional

from slm_engine.whiteboard.schemas import LessonPlan
from slm_engine.whiteboard.tts_engine import synthesize_lesson_audio_sync


def resolve_ffmpeg_executable() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as exc:
        raise RuntimeError("FFmpeg executable not found on PATH and imageio-ffmpeg is unavailable.") from exc


def select_render_engine(plan: LessonPlan, requested_engine: str = "auto") -> str:
    """
    Hybrid renderer selector: chooses between Fast HD (1280x720 Pillow+FFmpeg)
    and Advanced Manim (1920x1080) based on config & scene complexity.
    """
    env_override = os.getenv("WHITEBOARD_RENDER_ENGINE", "").strip().lower()
    mode = (requested_engine or plan.render_engine or "auto").strip().lower()
    if mode not in {"auto", "fast_hd", "manim"}:
        mode = "auto"

    if mode == "fast_hd" or env_override == "fast_hd":
        return "fast_hd"
    if mode == "manim" or env_override == "manim":
        return "manim"

    # Under auto mode, upgrade to Manim for geometric/calculus complexity when opted in
    if os.getenv("WHITEBOARD_ENABLE_AUTO_MANIM", "false").lower() == "true":
        manim_templates = {"equation_graph", "geometry_diagram", "math_derivation"}
        if any(s.scene_template in manim_templates for s in plan.steps):
            try:
                import importlib.util
                if importlib.util.find_spec("manim") is not None:
                    return "manim"
            except Exception:
                pass
    return "fast_hd"


def render_lesson_video(
    plan: LessonPlan,
    job_id: str,
    work_root: pathlib.Path,
    quality_flag: str = "-qh",  # -qh = 1920x1080 60fps or --resolution 1920,1080
    render_engine: str = "auto",
    progress_cb: Optional[Callable[[int], None]] = None,
) -> Dict[str, Any]:
    chosen_engine = select_render_engine(plan, requested_engine=render_engine)
    if chosen_engine != "manim":
        from slm_engine.whiteboard.fast_renderer import render_fast_whiteboard_video
        out = render_fast_whiteboard_video(
            plan=plan,
            job_id=job_id,
            work_root=work_root,
            progress_cb=progress_cb,
        )
        out["render_engine_used"] = "fast_hd"
        out["resolution"] = "1280x720"
        return out

    ffmpeg_exe = resolve_ffmpeg_executable()
    root = pathlib.Path(work_root) / job_id
    audio_dir = root / "audio"
    media_dir = root / "manim_media"
    root.mkdir(parents=True, exist_ok=True)
    audio_dir.mkdir(exist_ok=True)

    raw_steps = [s.model_dump() for s in plan.steps]

    # 1. Per-scene English TTS + exact measured duration + WebVTT subtitles
    tracks, vtt_content, segments = synthesize_lesson_audio_sync(raw_steps, audio_dir, ffmpeg_exe)

    # Inject measured exact durations into storyboard JSON for Manim synchronization
    synced_plan = plan.model_dump()
    chapters: List[Dict[str, Any]] = []
    full_transcript_parts: List[str] = []
    for t in tracks:
        synced_plan["steps"][t.step_index]["actual_duration_sec"] = t.duration_sec
        chapters.append({
            "step_index": t.step_index,
            "heading": t.heading,
            "visual_kind": t.visual_kind,
            "start_time_sec": t.start_sec,
            "end_time_sec": t.end_sec,
        })
        full_transcript_parts.append(f"[{t.start_sec:.1f}s - {t.end_sec:.1f}s] {t.heading}: {t.narration}")

    plan_file = root / "lesson_synced.json"
    plan_file.write_text(json.dumps(synced_plan, indent=2), encoding="utf-8")

    vtt_file = root / "subtitles.vtt"
    vtt_file.write_text(vtt_content, encoding="utf-8")

    # 2. Concatenate audio cleanly (use resolved POSIX paths for FFmpeg concat demuxer on Windows)
    manifest = audio_dir / "concat.txt"
    manifest.write_text(
        "".join(f"file '{t.audio_path.resolve().as_posix()}'\n" for t in tracks),
        encoding="utf-8",
    )
    narration_mp3 = root / "narration.mp3"
    cat_proc = subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(manifest),
            "-ar",
            "44100",
            "-ac",
            "2",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(narration_mp3),
        ],
        capture_output=True,
        text=True,
    )
    if cat_proc.returncode != 0:
        raise RuntimeError(f"FFmpeg audio concatenation failed: {cat_proc.stderr[-800:]}")

    # 3. Render Manim whiteboard animation at exact 1920x1080
    env = os.environ.copy()
    env["CODEASSESS_LESSON_JSON"] = str(plan_file)
    # Ensure Manim can invoke bare `ffmpeg` even when bundled as versioned filename by imageio-ffmpeg
    ffmpeg_path_obj = pathlib.Path(ffmpeg_exe)
    ffmpeg_dir = str(ffmpeg_path_obj.parent)
    if ffmpeg_path_obj.stem.lower() != "ffmpeg":
        shim_dir = pathlib.Path(work_root) / "_ffmpeg_bin"
        shim_dir.mkdir(parents=True, exist_ok=True)
        shim_exe = shim_dir / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg")
        if not shim_exe.exists():
            shutil.copy2(ffmpeg_path_obj, shim_exe)
        ffmpeg_dir = str(shim_dir)
    env["PATH"] = ffmpeg_dir + os.pathsep + env.get("PATH", "")

    manim_file = pathlib.Path(__file__).parent / "manim_registry.py"
    manim_cmd = [
        sys.executable,
        "-m",
        "manim",
        "render",
        quality_flag,
        "--fps",
        "30",
        "--resolution",
        "1920,1080",
        "--media_dir",
        str(media_dir),
        str(manim_file),
        "CodeAssessWhiteboardScene",
    ]
    try:
        proc = subprocess.run(manim_cmd, env=env, capture_output=True, text=True, timeout=600)
        if proc.returncode != 0:
            raise RuntimeError(f"Manim rendering failed: {proc.stderr[-1000:] or proc.stdout[-1000:]}")

        candidates = list(media_dir.rglob("CodeAssessWhiteboardScene.mp4"))
        if not candidates:
            raise RuntimeError("Manim completed without producing CodeAssessWhiteboardScene.mp4")

        silent_video = candidates[0]
        final_mp4 = root / "lesson.mp4"

        # 4. Mux synchronized 1920x1080 H.264 video + AAC audio
        mux_cmd = [
            ffmpeg_exe,
            "-y",
            "-i",
            str(silent_video),
            "-i",
            str(narration_mp3),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-vf",
            "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2",
            "-movflags",
            "+faststart",
            str(final_mp4),
        ]
        mux_proc = subprocess.run(mux_cmd, env=env, capture_output=True, text=True, timeout=300)
        if mux_proc.returncode != 0:
            raise RuntimeError(f"FFmpeg muxing failed: {mux_proc.stderr[-800:]}")

        total_duration = round(sum(t.duration_sec for t in tracks), 2)
        return {
            "work_dir": root,
            "video_file": final_mp4,
            "subtitle_file": vtt_file,
            "duration_seconds": total_duration,
            "file_size_bytes": final_mp4.stat().st_size,
            "chapters": chapters,
            "segments": segments,
            "full_transcript": "\n".join(full_transcript_parts),
            "vtt_content": vtt_content,
            "tts_providers": list({t.provider for t in tracks}),
            "render_engine_used": "manim",
            "resolution": "1920x1080",
        }
    except Exception:
        # Resilient fallback to Fast HD (1280x720) renderer if Manim fails or times out
        from slm_engine.whiteboard.fast_renderer import render_fast_whiteboard_video
        fallback_out = render_fast_whiteboard_video(plan=plan, job_id=job_id, work_root=work_root)
        fallback_out["render_engine_used"] = "fast_hd_fallback"
        fallback_out["resolution"] = "1280x720"
        return fallback_out
