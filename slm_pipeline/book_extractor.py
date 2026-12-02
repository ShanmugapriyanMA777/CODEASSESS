"""
High-Speed Full 3-Book Extraction & Parallel Windows WinRT OCR Pipeline.

Extracts all pages cleanly from:
1. R.S. Aggarwal - Quantitative Aptitude for Competitive Examinations (PDF text + TOC tagging)
2. R.S. Aggarwal - A Modern Approach to Verbal & Non-Verbal Reasoning (PDF text + OCR artifact cleanup)
3. S.P. Bakshi - Objective General English (Scanned PDF -> parallel PyMuPDF render + WinRT OcrEngine)

Outputs resumable page-level JSONL files in `slm_pipeline/books_raw/`.
"""

from __future__ import annotations

import argparse
import collections
import concurrent.futures
import json
import pathlib
import re
import shutil
import subprocess
import tempfile
import time
from typing import Any, Dict, List, Tuple

import fitz

DEFAULT_BOOK_DIR = pathlib.Path(r"C:\Users\shaisty priya\Downloads\book")
DEFAULT_OUT_DIR = pathlib.Path(__file__).resolve().parent / "books_raw"

REASONING_SECTION_I_CHAPTERS = [
    (17, "01 Analogy"),
    (111, "02 Classification"),
    (155, "03 Series Completion"),
    (185, "04 Coding-Decoding"),
    (236, "05 Blood Relations"),
    (258, "06 Puzzle Test"),
    (334, "07 Sequential Output Tracing"),
    (340, "08 Direction Sense Test"),
    (362, "09 Logical Venn Diagrams"),
    (400, "10 Alphabet Test"),
    (433, "11 Number, Ranking & Time Sequence Test"),
    (449, "12 Mathematical Operations"),
    (471, "13 Logical Sequence of Words"),
    (475, "14 Arithmetical Reasoning"),
    (491, "15 Inserting the Missing Character"),
    (511, "16 Data Sufficiency"),
    (523, "17 Decision Making"),
    (556, "18 Assertion and Reason"),
    (567, "19 Situation Reaction Test"),
    (572, "20 Verification of Truth of the Statement"),
]

BAKSHI_CHAPTER_RANGES = [
    (5, 31, "Unit I: The Function of Tenses"),
    (32, 41, "Unit I: Voice (Active & Passive)"),
    (42, 62, "Unit I: Modals"),
    (63, 84, "Unit II: Kinds of Sentences & Clauses"),
    (85, 96, "Unit II: Clause Analysis"),
    (97, 110, "Unit II: Non-finite Verbs"),
    (111, 140, "Unit II: Verbs"),
    (141, 154, "Unit III: Articles"),
    (155, 168, "Unit III: Nouns"),
    (169, 178, "Unit III: Pronouns"),
    (179, 204, "Unit IV: Adjectives"),
    (205, 213, "Unit IV: Adverbs"),
    (214, 275, "Unit IV: Prepositions & Review"),
    (276, 302, "Unit V: Phrasal Verbs"),
    (303, 376, "Unit V: Idioms and Phrases"),
    (377, 396, "Unit VI: Spotting Errors"),
    (397, 435, "Unit VI: Sentence Improvement & Correct Sentences"),
    (436, 460, "Part B: Paronyms and Homonyms"),
    (461, 500, "Part B: One Word Substitutions"),
    (501, 532, "Part B: Words with Meanings"),
    (533, 554, "Part B: Synonyms and Antonyms"),
    (555, 572, "Part B: Foreign Words, Sentence Completion & Cloze Test"),
    (573, 622, "Part C: Sequence of Sentences & Objective Comprehension"),
    (623, 739, "Part D: Narration, Synthesis, Transformation, Punctuation & Spelling"),
]

_WINRT_PS_TEMPLATE = r'''
param([string]$Folder)
$ErrorActionPreference = "SilentlyContinue"
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime] | Out-Null

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]
function Await($WinRtTask, $ResultType) {
    $netTask = $asTaskGeneric.MakeGenericMethod($ResultType).Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

$ocr = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if ($null -eq $ocr) {
    Write-Error "WinRT OCR engine unavailable"
    exit 2
}

$out = @{}
Get-ChildItem -LiteralPath $Folder -Filter *.png | Sort-Object Name | ForEach-Object {
    try {
        $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($_.FullName)) ([Windows.Storage.StorageFile])
        $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
        $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $res = Await ($ocr.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        $txt = ($res.Lines | ForEach-Object { $_.Text }) -join "`n"
        $out[$_.BaseName] = $txt
        $bitmap.Dispose()
        $stream.Dispose()
    } catch {
        $out[$_.BaseName] = ""
    }
}
$out | ConvertTo-Json -Compress
'''


def _find_book(book_dir: pathlib.Path, pattern: str) -> pathlib.Path:
    matches = list(book_dir.glob(pattern))
    if not matches:
        raise FileNotFoundError(f"Book matching '{pattern}' not found in {book_dir}")
    return matches[0]


def clean_book_text(raw: str, is_reasoning_ocr: bool = False) -> str:
    txt = (raw or "").replace("\r\n", "\n").replace("\r", "\n").replace("\f", "\n")
    # Fix backtick rupee glyph used in Indian competitive aptitude PDFs (` 68000 -> Rs. 68000)
    txt = re.sub(r"`\s*(\d)", r"Rs. \1", txt)
    txt = re.sub(r"(?m)^`\s*$", "Rs.", txt)
    # Rejoin hyphenated line breaks
    txt = re.sub(r"([A-Za-z]{3,})-\n([a-z]{2,})", r"\1\2", txt)
    # Collapse excessive tabs / spaces
    txt = re.sub(r"[ \t]+", " ", txt)
    if is_reasoning_ocr:
        # Clean common OCR option artifacts in R.S. Aggarwal Reasoning PDF
        txt = re.sub(r"(?m)(?:^|\s)(?:ia|la|1a)\)", " (a)", txt)
        txt = re.sub(r"(?m)(?:^|\s)(?:\(6\)|\(ft\)|\(b\]|ib\))", " (b)", txt)
        txt = re.sub(r"(?m)(?:^|\s)(?:ic|tc|1c|\(c:)\)", " (c)", txt)
        txt = re.sub(r"(?m)(?:^|\s)(?:<d|id|1d|Ad)\)", " (d)", txt)
        txt = re.sub(r"(?m)(?:^|\s)(?:ie|1e)\)", " (e)", txt)
        txt = re.sub(r"Sol\s*:", "Sol.", txt)
        txt = re.sub(r"\bfom\b", "form", txt, flags=re.I)
    lines = [ln.strip() for ln in txt.splitlines()]
    # Remove isolated noise lines (just single punctuation)
    cleaned_lines = [ln for ln in lines if ln and not re.fullmatch(r"[,.;:|\\/`~_]{1,2}", ln)]
    return "\n".join(cleaned_lines)


def _extract_quant_book(book_dir: pathlib.Path, out_path: pathlib.Path) -> Dict[str, Any]:
    pdf_path = _find_book(book_dir, "*quantitative-aptitude*.pdf")
    doc = fitz.open(pdf_path)
    toc = [e for e in doc.get_toc() if e[0] == 2 and e[2] > 0]
    toc.sort(key=lambda e: e[2])

    def get_chapter(pno_1based: int) -> Tuple[str, str]:
        if pno_1based < 12:
            return ("Front Matter", "Introduction & Contents")
        if 840 <= pno_1based <= 849:
            return ("Section 01 Arithmetical Ability", "29 Stocks and Shares")
        chosen = "01 Number System"
        for _lvl, title, start_p in toc:
            if pno_1based >= start_p:
                chosen = re.sub(r"\s+", " ", title.replace("Cistems", "Cisterns").replace("Compond", "Compound")).strip()
        sec = "Section 02 Data Interpretation" if pno_1based >= 894 else "Section 01 Arithmetical Ability"
        return (sec, chosen)

    t0 = time.perf_counter()
    count = 0
    total_chars = 0
    with open(out_path, "w", encoding="utf-8") as f:
        for i in range(len(doc)):
            pno = i + 1
            sec, chap = get_chapter(pno)
            txt = clean_book_text(doc[i].get_text("text"), is_reasoning_ocr=False)
            total_chars += len(txt)
            row = {
                "book": "R.S. Aggarwal — Quantitative Aptitude",
                "book_id": "rs_aggarwal_quant",
                "domain": "aptitude",
                "category": "Data Interpretation" if "Data Interpretation" in sec else "Quantitative Aptitude",
                "section": sec,
                "chapter": chap,
                "page": pno,
                "text": txt,
            }
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
            count += 1
    return {
        "book": "Quantitative Aptitude (R.S. Aggarwal)",
        "pages": count,
        "chars": total_chars,
        "elapsed_sec": round(time.perf_counter() - t0, 2),
        "output": str(out_path),
    }


def _extract_reasoning_book(book_dir: pathlib.Path, out_path: pathlib.Path) -> Dict[str, Any]:
    pdf_path = _find_book(book_dir, "*logical-reasoning*.pdf")
    doc = fitz.open(pdf_path)

    def get_chapter(pno_1based: int, page_text: str) -> Tuple[str, str]:
        if pno_1based < 17:
            return ("Front Matter", "Contents & Preface")
        if pno_1based <= 582:
            chosen = REASONING_SECTION_I_CHAPTERS[0][1]
            for start_p, ch in REASONING_SECTION_I_CHAPTERS:
                if pno_1based >= start_p:
                    chosen = ch
            return ("Section I: General Mental Ability", chosen)
        if pno_1based <= 750:
            # Section II header check
            first = " ".join(page_text.splitlines()[:3]).lower()
            if "assumption" in first:
                ch = "03 Statement - Assumptions"
            elif "argument" in first:
                ch = "02 Statement - Arguments"
            elif "course" in first and "action" in first:
                ch = "04 Statement - Courses of Action"
            elif "conclusion" in first and "passage" in first:
                ch = "06 Deriving Conclusions from Passages"
            elif "conclusion" in first:
                ch = "05 Statement - Conclusions"
            elif "theme detection" in first:
                ch = "07 Theme Detection"
            elif "puzzle" in first:
                ch = "09 Miscellaneous Logical Puzzles"
            else:
                ch = "01 Logic & Syllogisms"
            return ("Section II: Logical Deduction", ch)
        return ("Section III: Non-Verbal Reasoning", "Non-Verbal & Visual Reasoning")

    t0 = time.perf_counter()
    count = 0
    total_chars = 0
    with open(out_path, "w", encoding="utf-8") as f:
        for i in range(len(doc)):
            pno = i + 1
            txt = clean_book_text(doc[i].get_text("text"), is_reasoning_ocr=True)
            sec, chap = get_chapter(pno, txt)
            total_chars += len(txt)
            row = {
                "book": "R.S. Aggarwal — Verbal & Non-Verbal Reasoning",
                "book_id": "rs_aggarwal_reasoning",
                "domain": "aptitude",
                "category": "Logical Reasoning",
                "section": sec,
                "chapter": chap,
                "page": pno,
                "text": txt,
            }
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
            count += 1
    return {
        "book": "Modern Approach to Verbal & Non-Verbal Reasoning (R.S. Aggarwal)",
        "pages": count,
        "chars": total_chars,
        "elapsed_sec": round(time.perf_counter() - t0, 2),
        "output": str(out_path),
    }


def _ocr_bakshi_batch(args: Tuple[str, List[int], str]) -> List[Tuple[int, str]]:
    pdf_path_str, page_indices, ps_script_path = args
    doc = fitz.open(pdf_path_str)
    tmp_dir = pathlib.Path(tempfile.mkdtemp(prefix="bakshi_ocr_batch_"))
    try:
        for idx in page_indices:
            pix = doc[idx].get_pixmap(dpi=145)
            pix.save(str(tmp_dir / f"{idx:04d}.png"))
        raw_out = subprocess.check_output(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps_script_path, str(tmp_dir)],
            text=True,
            encoding="utf-8",
            errors="ignore",
        ).strip()
        # Extract JSON line safely
        json_line = raw_out.splitlines()[-1] if raw_out else "{}"
        parsed = json.loads(json_line)
        return [(idx, str(parsed.get(f"{idx:04d}", ""))) for idx in page_indices]
    finally:
        doc.close()
        shutil.rmtree(tmp_dir, ignore_errors=True)


def _get_bakshi_chapter(pno: int) -> Tuple[str, str]:
    if pno < 5:
        return ("Front Matter", "Contents & Syllabus")
    for lo, hi, title in BAKSHI_CHAPTER_RANGES:
        if lo <= pno <= hi:
            part = title.split(":", 1)[0].strip()
            return (part, title)
    return ("Part D", "General English Practice")


def _extract_bakshi_book(
    book_dir: pathlib.Path,
    out_path: pathlib.Path,
    workers: int = 6,
    batch_size: int = 16,
    resume: bool = True,
) -> Dict[str, Any]:
    pdf_path = _find_book(book_dir, "*Bakshi*.pdf")
    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    doc.close()

    existing_pages: Dict[int, str] = {}
    if resume and out_path.exists():
        for ln in out_path.read_text(encoding="utf-8").splitlines():
            if not ln.strip():
                continue
            obj = json.loads(ln)
            existing_pages[int(obj["page"])] = obj.get("text", "")

    missing_indices = [i for i in range(total_pages) if (i + 1) not in existing_pages]
    t0 = time.perf_counter()

    if missing_indices:
        with tempfile.TemporaryDirectory(prefix="bakshi_ps_") as ps_dir:
            ps_path = pathlib.Path(ps_dir) / "batch_ocr.ps1"
            ps_path.write_text(_WINRT_PS_TEMPLATE, encoding="utf-8")
            batches = [
                (str(pdf_path), missing_indices[i : i + batch_size], str(ps_path))
                for i in range(0, len(missing_indices), batch_size)
            ]
            done_pages = 0
            with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
                for batch_res in ex.map(_ocr_bakshi_batch, batches):
                    for idx, raw_txt in batch_res:
                        existing_pages[idx + 1] = clean_book_text(raw_txt, is_reasoning_ocr=False)
                    done_pages += len(batch_res)
                    if done_pages % (batch_size * 4) == 0 or done_pages >= len(missing_indices):
                        print(f"  [Bakshi WinRT OCR] {done_pages}/{len(missing_indices)} new pages completed ({time.perf_counter()-t0:.1f}s)")

    total_chars = 0
    with open(out_path, "w", encoding="utf-8") as f:
        for pno in range(1, total_pages + 1):
            txt = existing_pages.get(pno, "")
            total_chars += len(txt)
            sec, chap = _get_bakshi_chapter(pno)
            row = {
                "book": "S.P. Bakshi — Objective General English",
                "book_id": "sp_bakshi_english",
                "domain": "aptitude",
                "category": "Verbal Ability & Grammar",
                "section": sec,
                "chapter": chap,
                "page": pno,
                "text": txt,
            }
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    return {
        "book": "Objective General English (S.P. Bakshi — WinRT OCR)",
        "pages": total_pages,
        "ocr_new_pages": len(missing_indices),
        "chars": total_chars,
        "elapsed_sec": round(time.perf_counter() - t0, 2),
        "output": str(out_path),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract all 3 reference textbooks + parallel OCR for S.P. Bakshi")
    parser.add_argument("--book-dir", type=pathlib.Path, default=DEFAULT_BOOK_DIR)
    parser.add_argument("--out-dir", type=pathlib.Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--no-resume", action="store_true")
    args = parser.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)
    print("1/3 Extracting R.S. Aggarwal Quantitative Aptitude...")
    q_stats = _extract_quant_book(args.book_dir, args.out_dir / "quant_pages.jsonl")
    print("   ->", q_stats)

    print("2/3 Extracting R.S. Aggarwal Verbal & Non-Verbal Reasoning...")
    r_stats = _extract_reasoning_book(args.book_dir, args.out_dir / "reasoning_pages.jsonl")
    print("   ->", r_stats)

    print("3/3 Running Parallel WinRT OCR on S.P. Bakshi Objective General English...")
    b_stats = _extract_bakshi_book(
        args.book_dir,
        args.out_dir / "english_pages.jsonl",
        workers=args.workers,
        resume=not args.no_resume,
    )
    print("   ->", b_stats)

    manifest = {
        "total_pages": q_stats["pages"] + r_stats["pages"] + b_stats["pages"],
        "total_chars": q_stats["chars"] + r_stats["chars"] + b_stats["chars"],
        "books": [q_stats, r_stats, b_stats],
    }
    (args.out_dir / "extraction_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("\nALL_THREE_BOOKS_EXTRACTED:", json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
