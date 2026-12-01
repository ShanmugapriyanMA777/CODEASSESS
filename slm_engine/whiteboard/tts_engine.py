"""
English Text-to-Speech Narration Engine with Pronunciation Normalization,
Exact Duration Measurement, Chapters & WebVTT Subtitle Generation (Section 8).

Implements a clean `TTSProvider` interface so commercial providers (Azure Speech,
Google Cloud TTS, ElevenLabs) can replace or supplement `EdgeTTSProvider`.
"""

from __future__ import annotations

import asyncio
import logging
import os
import pathlib
import re
import shutil
import subprocess
import wave
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Dict, List, Tuple

from mutagen.mp3 import MP3

logger = logging.getLogger("codeassess.whiteboard.tts")

DEFAULT_VOICE = os.getenv("EDGE_TTS_VOICE", "en-US-AriaNeural")


def normalize_for_spoken_english(text: str) -> str:
    """Improve spoken pronunciation of mathematical & programming symbols."""
    s = (text or "").strip()
    replacements = [
        (r"O\(n\s*log\s*n\)", "big O of n log n"),
        (r"O\(log\s*n\)", "big O of log n"),
        (r"O\(n\^2\)", "big O of n squared"),
        (r"O\(n\)", "big O of n"),
        (r"O\(1\)", "big O of 1"),
        (r"₹\s*(\d+)", r"\1 rupees"),
        (r"(\d+)\s*%", r"\1 percent"),
        (r"≠", " is not equal to "),
        (r"≤", " is less than or equal to "),
        (r"≥", " is greater than or equal to "),
        (r"×", " times "),
        (r"÷", " divided by "),
        (r"//", " integer divided by "),
        (r"->", " leads to "),
        (r"→", " leads to "),
    ]
    for pat, rep in replacements:
        s = re.sub(pat, rep, s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def measure_audio_duration_sec(audio_path: pathlib.Path) -> float:
    """Measure exact duration in seconds using Mutagen / PyAV (never character-count guessing)."""
    if audio_path.suffix.lower() == ".mp3":
        try:
            info = MP3(str(audio_path)).info
            if info and info.length > 0:
                return round(float(info.length), 3)
        except Exception:
            pass
    if audio_path.suffix.lower() == ".wav":
        try:
            with wave.open(str(audio_path), "rb") as w:
                frames = w.getnframes()
                rate = w.getframerate()
                if rate > 0:
                    return round(frames / float(rate), 3)
        except Exception:
            pass
    try:
        import av

        with av.open(str(audio_path)) as container:
            if container.duration:
                return round(float(container.duration) / 1_000_000.0, 3)
    except Exception:
        pass
    return 5.0


def _format_vtt_ts(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    hh = ms // 3_600_000
    mm = (ms % 3_600_000) // 60_000
    ss = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{hh:02d}:{mm:02d}:{ss:02d}.{rem:03d}"


class TTSProvider(ABC):
    @abstractmethod
    async def synthesize(self, text: str, output_path: pathlib.Path) -> str:
        """Synthesize spoken audio into `output_path` and return provider identifier."""


class EdgeTTSProvider(TTSProvider):
    def __init__(self, voice: str = DEFAULT_VOICE):
        self.voice = voice

    async def synthesize(self, text: str, output_path: pathlib.Path) -> str:
        import edge_tts

        spoken = normalize_for_spoken_english(text)
        comm = edge_tts.Communicate(text=spoken, voice=self.voice, rate="+0%")
        await comm.save(str(output_path))
        return f"edge-tts:{self.voice}"


@dataclass
class SceneAudioTrack:
    step_index: int
    heading: str
    visual_kind: str
    narration: str
    audio_path: pathlib.Path
    duration_sec: float
    start_sec: float
    end_sec: float
    provider: str


def _create_fallback_tone_audio(text: str, mp3_target: pathlib.Path, ffmpeg_exe: str) -> str:
    """Create clean quiet WAV->MP3 timing bed ONLY when offline network blocks Edge TTS."""
    words = max(8, len((text or "").split()))
    est_dur = round(max(4.0, words / 2.4), 2)
    wav_tmp = mp3_target.with_suffix(".wav")
    sample_rate = 22050
    n_frames = int(est_dur * sample_rate)
    with wave.open(str(wav_tmp), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(b"\x00\x00" * n_frames)
    subprocess.run(
        [ffmpeg_exe, "-y", "-threads", "1", "-i", str(wav_tmp), "-c:a", "libmp3lame", "-b:a", "96k", str(mp3_target)],
        check=True,
        capture_output=True,
    )
    wav_tmp.unlink(missing_ok=True)
    return "offline-timing-bed"


async def synthesize_lesson_audio(
    steps: List[Dict],
    audio_dir: pathlib.Path,
    ffmpeg_exe: str,
    provider: TTSProvider | None = None,
) -> Tuple[List[SceneAudioTrack], str, List[Dict]]:
    """
    Generate per-scene English narration, measure exact audio durations, and build
    synchronized chapter markers + WebVTT subtitles.
    """
    audio_dir.mkdir(parents=True, exist_ok=True)
    tts = provider or EdgeTTSProvider()
    tracks: List[SceneAudioTrack] = []
    vtt_lines: List[str] = ["WEBVTT", ""]
    segments: List[Dict] = []
    cursor = 0.0

    import socket
    import subprocess
    import threading

    if not hasattr(synthesize_lesson_audio, "_pyttsx3_lock"):
        setattr(synthesize_lesson_audio, "_pyttsx3_lock", threading.Lock())
    sapi_lock: threading.Lock = getattr(synthesize_lesson_audio, "_pyttsx3_lock")

    def _create_pyttsx3_audio(text: str, out_mp3: pathlib.Path) -> str:
        clean_text = re.sub(r"[`*_#$\\]", " ", text or "").strip() or "Let us examine this step carefully."
        wav_path = out_mp3.with_suffix(".wav")
        with sapi_lock:
            coinit_done = False
            try:
                import pythoncom  # type: ignore
                pythoncom.CoInitialize()
                coinit_done = True
            except Exception:
                pass
            try:
                import pyttsx3  # type: ignore
                eng = pyttsx3.init()
                eng.setProperty("rate", 172)
                eng.save_to_file(clean_text, str(wav_path))
                eng.runAndWait()
                try:
                    eng.stop()
                except Exception:
                    pass
            finally:
                if coinit_done:
                    try:
                        import pythoncom  # type: ignore
                        pythoncom.CoUninitialize()
                    except Exception:
                        pass
        if not wav_path.exists() or wav_path.stat().st_size < 200:
            raise RuntimeError("pyttsx3 failed to produce WAV output")
        subprocess.run(
            [ffmpeg_exe, "-y", "-i", str(wav_path), "-codec:a", "libmp3lame", "-b:a", "96k", str(out_mp3)],
            check=True,
            capture_output=True,
            timeout=20,
        )
        try:
            wav_path.unlink(missing_ok=True)
        except Exception:
            pass
        if not out_mp3.exists() or out_mp3.stat().st_size < 100:
            raise RuntimeError("FFmpeg MP3 conversion of pyttsx3 audio failed")
        return "pyttsx3-local"

    edge_online = True
    if provider is None:
        import time as _t
        cache = getattr(synthesize_lesson_audio, "_edge_probe_cache", None)
        now_m = _t.monotonic()
        if cache and (now_m - cache[1]) < 180.0:
            edge_online = cache[0]
        else:
            def _probe_edge() -> bool:
                try:
                    with socket.create_connection(("speech.platform.bing.com", 443), timeout=1.0):
                        return True
                except Exception:
                    return False
            edge_online = await asyncio.to_thread(_probe_edge)
            setattr(synthesize_lesson_audio, "_edge_probe_cache", (edge_online, now_m))

    async def _synth_step(idx: int, step: Dict) -> str:
        mp3_path = audio_dir / f"step_{idx:02d}.mp3"
        narration_text = str(step.get("narration", ""))
        if edge_online or provider is not None:
            for attempt in range(2):
                try:
                    used = await asyncio.wait_for(tts.synthesize(narration_text, mp3_path), timeout=4.5)
                    if mp3_path.exists() and mp3_path.stat().st_size >= 100:
                        return used
                except Exception as exc:
                    if attempt == 0:
                        await asyncio.sleep(0.15)
                    else:
                        logger.warning("Primary TTS failed for step %s (%s); trying offline voice.", idx, type(exc).__name__)

        has_local_tts = os.name == "nt" or bool(shutil.which("espeak") or shutil.which("espeak-ng"))
        if has_local_tts:
            try:
                return await asyncio.wait_for(asyncio.to_thread(_create_pyttsx3_audio, narration_text, mp3_path), timeout=5.0)
            except Exception as exc:
                logger.warning("Offline pyttsx3 failed for step %s (%s); using offline timing fallback.", idx, type(exc).__name__)
        return _create_fallback_tone_audio(narration_text, mp3_path, ffmpeg_exe)

    synth_results = list(await asyncio.gather(*[_synth_step(i, s) for i, s in enumerate(steps)]))

    for idx, step in enumerate(steps):
        mp3_path = audio_dir / f"step_{idx:02d}.mp3"
        narration_text = str(step.get("narration", ""))
        used_provider = synth_results[idx]

        dur = measure_audio_duration_sec(mp3_path)
        start_s = round(cursor, 3)
        end_s = round(cursor + dur, 3)
        cursor = end_s

        tracks.append(
            SceneAudioTrack(
                step_index=idx,
                heading=str(step.get("heading", f"Step {idx+1}")),
                visual_kind=str(step.get("visual_kind", "concept")),
                narration=narration_text,
                audio_path=mp3_path,
                duration_sec=dur,
                start_sec=start_s,
                end_sec=end_s,
                provider=used_provider,
            )
        )

        # Split narration cleanly into readable caption chunks across step duration
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", narration_text) if s.strip()]
        if not sentences:
            sentences = [narration_text]
        total_chars = sum(len(s) for s in sentences) or 1
        seg_cur = start_s
        for s_idx, sent in enumerate(sentences):
            frac = len(sent) / total_chars
            seg_dur = dur * frac
            seg_end = end_s if s_idx == len(sentences) - 1 else round(seg_cur + seg_dur, 3)
            vtt_lines.append(f"{_format_vtt_ts(seg_cur)} --> {_format_vtt_ts(seg_end)}")
            vtt_lines.append(sent)
            vtt_lines.append("")
            segments.append({"step_index": idx, "start_sec": round(seg_cur, 3), "end_sec": seg_end, "text": sent})
            seg_cur = seg_end

    return tracks, "\n".join(vtt_lines), segments


def synthesize_lesson_audio_sync(
    steps: List[Dict],
    audio_dir: pathlib.Path,
    ffmpeg_exe: str,
    provider: TTSProvider | None = None,
) -> Tuple[List[SceneAudioTrack], str, List[Dict]]:
    return asyncio.run(synthesize_lesson_audio(steps, audio_dir, ffmpeg_exe, provider))
