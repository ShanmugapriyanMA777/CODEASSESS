"""
Exact Placement-Training PDF & DOCX Digitization Engine for CodeAssess.

Preserves original questions, options, formulas, tables, worked solutions,
exact source filenames, page numbers, and embedded diagrams/equation figures
without fabricating content or altering numerical values.

Supports:
  - Single-PDF pilot extraction & inspection (`--file <path>`)
  - Full-folder / ZIP batch digitization with cross-document deduplication
  - JSON CLI output suitable for both Node Express Admin uploads & DB seeding
"""

from __future__ import annotations

import argparse
import collections
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass, field
from typing import Any, Dict, List, Optional, Tuple

import fitz  # PyMuPDF

# ---------------------------------------------------------------------------
# Helpers: Hashing, Noise Cleaning, Subject/Topic Classification
# ---------------------------------------------------------------------------

WATERMARK_LINE_PATTERNS = [
    re.compile(r"https?://(?:www\.)?freshersnow\.com/\S*", re.I),
    re.compile(r"^\s*Accenture Aptitude Questions and Answers with Explanation\s*$", re.I),
    re.compile(r"^\s*BRANCH WISE TCS QUESTIONS TECH-MR-HR ROUND BY SENIORS OF 2020 BATCH\s*$", re.I),
    re.compile(r"^\s*TCS (?:NQT|DIGITAL)[^\n]{0,60}(?:Slot|MODAL QUESTION PAPER)[^\n]*$", re.I),
    re.compile(r"^\s*COGNIZANT ON-CAMPUS EXAM PAPER[^\n]*$", re.I),
    re.compile(r"^\s*SAP Model Question Paper\s*$", re.I),
    re.compile(r"^\s*\d+\s*\|\s*P\s*a\s*g\s*e\s*$", re.I),
    re.compile(r"^\s*S-\d+\s*$"),
    re.compile(r"^\s*101 Shortcuts in Quantitative Aptitude\s*$", re.I),
    re.compile(r"^\s*Home\s*$", re.I),
    re.compile(r"^\s*prepin(?:ts?|sta?)\s*$", re.I),
]

AD_BLOCK_STOPPERS = [
    "Like this page?",
    "Read more papers:",
    "Companies List:",
    "Home » Interview Questions",
]

DEFAULT_MEDIA_SUBDIR = "placement-media"


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    return s[:72] or "general"


def normalize_for_hash(text: str) -> str:
    cleaned = re.sub(r"\s+", " ", re.sub(r"[^\w\s]", "", (text or "").lower())).strip()
    return hashlib.sha256(cleaned.encode("utf-8")).hexdigest()


def clean_raw_text(text: str, *, keep_math_glyphs: bool = False) -> str:
    if not text:
        return ""
    s = (
        text.replace("\u200b", "")
        .replace("\ufeff", "")
        .replace("\u00ad", "")
        .replace("\xa0", " ")
        .replace("\r\n", "\n")
        .replace("\r", "\n")
    )
    if keep_math_glyphs:
        # Preserve math operators accurately where old symbol fonts mapped them
        s = re.sub(r"(\w|\d|\))\s*¸\s*(\w|\d|\()", r"\1 ÷ \2", s)
        s = s.replace("¥", "∞")
        s = s.replace("Þ", "⇒")
        s = re.sub(r"(?m)^\s*\\\s*$", "∴", s)
    lines = []
    for raw_ln in s.splitlines():
        ln = raw_ln.rstrip()
        stripped = ln.strip()
        if any(pat.match(stripped) for pat in WATERMARK_LINE_PATTERNS):
            continue
        lines.append(ln)
    return "\n".join(lines).strip()


def infer_company_tag(filename: str, head_text: str = "") -> str:
    low = f"{filename} {(head_text or '')[:400]}".lower()
    if "tcs nqt" in low:
        return "TCS NQT"
    if "tcs digital" in low:
        return "TCS Digital"
    if "tcs" in low:
        return "TCS"
    if "accenture" in low or "aecenture" in low:
        return "Accenture"
    if "wipro" in low:
        return "Wipro NLTH"
    if "infosys" in low:
        return "Infosys"
    if "cognizant" in low:
        return "Cognizant"
    if "goldman sachs" in low:
        return "Goldman Sachs"
    if "hcl" in low:
        return "HCL"
    if "sap" in low:
        return "SAP"
    if "java" in filename.lower() or "dbms" in filename.lower() or "oops" in filename.lower() or "quant" in filename.lower() or "hr round" in filename.lower():
        return "Core Placement"
    return "General"


def classify_subject_topic(
    text: str,
    section_hint: str = "",
    filename: str = "",
    default_qtype: str = "MCQ",
) -> Tuple[str, str, str]:
    """
    Maps a question/material accurately to (Subject, Topic, Subtopic) using ONLY
    evidence from section headers, PDF filename, and original text.
    """
    low_fn = filename.lower()
    low_sec = (section_hint or "").lower()
    low_txt = (text or "").lower()
    combined = f"{low_sec} {low_txt[:450]}"

    # 1. File-domain anchors for single-subject books/guides
    if "top 30 hr" in low_fn:
        return ("HR & Managerial Interview Preparation", "HR Interview Round Q&A", "Behavioral & Personality")
    if "top 100 java" in low_fn:
        return ("Technical Interview Preparation", "Java Programming Q&A", "Core Java & OOP")
    if "dbms" in low_fn:
        return ("Technical Interview Preparation", "DBMS & SQL Concepts", "Database Fundamentals & SQL")
    if "oops" in low_fn:
        return ("Technical Interview Preparation", "Object-Oriented Programming (OOPs)", "Core OOP Concepts")
    if "wipro nlth" in low_fn or "goldman sachs" in low_fn:
        if any(k in low_txt for k in ("anagram", "string", "palindrome", "char")):
            return ("Coding & Programming", "Arrays, Strings & Numbers", "String Manipulation")
        if any(k in low_txt for k in ("sort", "ugly", "chessboard", "overflow", "dp", "dynamic")):
            return ("Coding & Programming", "Sorting, Math & Algorithms", "Algorithmic Problem Solving")
        return ("Coding & Programming", "C, C++ & Python Problem Solving", "Logic & Implementation")
    if "5_6055159642542047335" in low_fn:
        return ("Technical Interview Preparation", "C, C++ & Pointers Q&A", "Arrays & Memory")

    # 2. Branch-wise TCS table rounds
    if "branch_wise_tcs" in low_fn:
        if "hr" in low_sec:
            return ("HR & Managerial Interview Preparation", "HR Interview Round Q&A", "TCS Campus Interviews")
        if "mr" in low_sec:
            return ("HR & Managerial Interview Preparation", "Managerial Round & Situational Questions", "TCS MR Scenarios")
        if "email" in low_sec:
            return ("Verbal Ability", "Email Writing", "Business & Campus Emails")
        if "aptitude" in low_sec:
            return ("Quantitative Aptitude", "TCS Aptitude Round Questions", "Campus Test Archive")
        return ("Technical Interview Preparation", f"Branch Technical Round ({section_hint or 'TCS'})", "Senior Interview Archive")

    # 3. Section & Content Keyword Classification for Multi-Section Papers
    if default_qtype == "CODING" or any(k in low_sec for k in ("programming", "coding", "handson", "hands-on")):
        return ("Coding & Programming", "Placement Coding Questions", "Program Implementation")

    # Data Interpretation check
    if any(k in combined for k in ("bar graph", "pie-chart", "pie chart", "production rating factor", "prf for", "expenditures of a company", "male-female ratio")):
        return ("Data Interpretation", "Charts, Tables & Caselets", "Graphical & Tabular DI")

    # Verbal Ability
    if any(k in low_sec for k in ("verbal", "english")) or any(
        k in low_txt
        for k in (
            "fill the blank",
            "fill in blank",
            "nearest in meaning",
            "opposite in meaning",
            "grammatical error",
            "error in it",
            "part of the sentence",
            "antonym",
            "synonym",
            "read the passage",
            "rearrange the",
            "suitable article",
            "direct speech",
            "indirect speech",
            "active voice",
            "passive voice",
        )
    ):
        if any(k in combined for k in ("synonym", "nearest in meaning", "antonym", "opposite in meaning")):
            return ("Verbal Ability", "Synonyms & Antonyms", "Vocabulary")
        if any(k in combined for k in ("passage", "according to the passage", "primarily concerned", "inferred")):
            return ("Verbal Ability", "Reading Comprehension", "Passage Inference")
        if any(k in combined for k in ("rearrange", "jumbled", "sequence")):
            return ("Verbal Ability", "Para Jumbles & Sentence Ordering", "Coherence")
        if any(k in combined for k in ("error", "spotting", "best fits", "grammatical")):
            return ("Verbal Ability", "Sentence Correction & Error Spotting", "Grammar")
        return ("Verbal Ability", "Fill in the Blanks & Usage", "Prepositions, Articles & Vocabulary")

    # Logical Reasoning & Puzzles
    if any(k in low_sec for k in ("reasoning", "logical", "analytical", "attention to detail")) or any(
        k in low_txt
        for k in (
            "conclusions:",
            "statements:",
            "assumptions:",
            "arguments:",
            "cause and",
            "effect of",
            "syllogism",
            "data sufficiency",
            "alike",
            "stands for",
            "means +",
            "blood relation",
            "pointed to a",
            "pointing to",
            "sitting around",
            "circular table",
            "south-east",
            "north-west",
            "opposite directions",
            "knights",
            "criteria",
            "represented to",
            "arrange the given words",
            "word and number arrangement",
        )
    ):
        if any(k in combined for k in ("conclusions:", "statements:", "implicit", "arguments:", "assumptions:")):
            return ("Logical Reasoning", "Syllogisms, Statements & Arguments", "Deductive Logic")
        if any(k in combined for k in ("alike", "detail", "stands for", "means +", "addition", "subtraction")):
            return ("Logical Reasoning", "Symbol Substitution & Attention to Detail", "Coding & Clerical Check")
        if any(k in combined for k in ("data sufficiency", "sufficient to answer", "criteria", "candidate must satisfy")):
            return ("Logical Reasoning", "Data Sufficiency & Decision Criteria", "Analytical Filtering")
        if any(k in combined for k in ("sitting", "circular", "knights", "teams", "arrangement", "rearrangement", "puzzle")):
            return ("Puzzles and Brain Teasers", "Seating & Analytical Puzzles", "Constraint Solving")
        if any(k in combined for k in ("uncle", "brother", "father", "mother", "south", "north", "east", "west", "direction")):
            return ("Logical Reasoning", "Blood Relations & Direction Sense", "Family & Spatial")
    if re.search(r"(?:\d+(?:\.\d+)?\s+){3,}\?", low_txt):
        return ("Logical Reasoning", "Number & Letter Series", "Numeric Sequence")
        return ("Logical Reasoning", "Series, Coding & Analytical Reasoning", "Pattern Recognition")

    # Quantitative Aptitude granular topic detection
    if any(k in combined for k in ("profit", "loss", "discount", "cost price", "selling price", "marked price", "dishonest")):
        return ("Quantitative Aptitude", "Profit, Loss & Discount", "Commercial Arithmetic")
    if any(k in combined for k in ("simple interest", "compound interest", "p.a.", "rate of interest", "sum of money")):
        return ("Quantitative Aptitude", "Simple & Compound Interest", "Interest Calculations")
    if any(k in combined for k in ("work", "men take", "boys can do", "pipe", "cistern", "tank", "efficiency")):
        return ("Quantitative Aptitude", "Time, Work & Pipes", "Work Rate & Cisterns")
    if any(k in combined for k in ("speed", "train", "boat", "stream", "upstream", "downstream", "km/hr", "distance")):
        return ("Quantitative Aptitude", "Time, Speed, Distance & Boats", "Relative Motion")
    if any(k in combined for k in ("mixture", "alloy", "milk", "water", "liters", "ratio", "proportion", "partner")):
        return ("Quantitative Aptitude", "Ratio, Mixtures & Partnership", "Alligation & Proportions")
    if any(k in combined for k in ("average", "age", "ages", "son", "daughter", "marriage")):
        return ("Quantitative Aptitude", "Averages & Problems on Ages", "Linear Equations")
    if any(k in combined for k in ("percent", "%")):
        return ("Quantitative Aptitude", "Percentages", "Fraction & Change Calculations")
    if any(k in combined for k in ("probability", "permutation", "combination", "dice", "coins", "cards", "marbles", "arrange")):
        return ("Quantitative Aptitude", "Permutation, Combination & Probability", "Counting Principles")
    if any(k in combined for k in ("divisible", "remainder", "hcf", "lcm", "prime", "digit", "number", "zeroes", "square", "cube", "surds", "log")):
        return ("Quantitative Aptitude", "Number System, HCF/LCM & Algebra", "Divisibility & Numbers")
    if any(k in combined for k in ("circle", "triangle", "rectangle", "square", "area", "volume", "hectare", "clock", "radius", "angle")):
        return ("Quantitative Aptitude", "Geometry, Mensuration & Clocks", "Shapes & Measurement")

    if "sap" in low_fn:
        return ("Logical Reasoning", "SAP Reasoning & Analytical Test", "Mixed Reasoning")

    return ("Quantitative Aptitude", "General Aptitude & Problem Solving", "Mixed Quantitative")


# ---------------------------------------------------------------------------
# OCR & Image Extraction Helpers
# ---------------------------------------------------------------------------

def run_windows_ocr_batch(image_paths: List[pathlib.Path]) -> Dict[str, str]:
    """Runs Windows WinRT OCR on a batch of images in a single PowerShell subprocess for speed."""
    results: Dict[str, str] = {}
    if os.name != "nt" or not image_paths:
        return results
    existing = [p for p in image_paths if p.exists()]
    if not existing:
        return results

    ps_script = r"""
$ErrorActionPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime] | Out-Null
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function AwaitOp($op, $resType) {
  $m = $asTaskGeneric.MakeGenericMethod($resType)
  $t = $m.Invoke($null, @($op))
  $t.Wait()
  return $t.Result
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$paths = $env:CA_OCR_LIST | ConvertFrom-Json
$outMap = @{}
foreach ($p in $paths) {
  try {
    $file = AwaitOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])
    $stream = AwaitOp ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $decoder = AwaitOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bitmap = AwaitOp ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $ocrRes = AwaitOp ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    $outMap[$p] = ($ocrRes.Text -join "`n").Trim()
  } catch {
    $outMap[$p] = ""
  }
}
$outMap | ConvertTo-Json -Compress
"""
    env = {
        "PATH": os.environ.get("PATH", ""),
        "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""),
        "WINDIR": os.environ.get("WINDIR", ""),
        "CA_OCR_LIST": json.dumps([str(p) for p in existing]),
    }
    try:
        res = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=35,
            env=env,
        )
        if res.returncode == 0 and res.stdout.strip():
            parsed = json.loads(res.stdout.strip())
            if isinstance(parsed, dict):
                return parsed
    except Exception:
        pass
    return results


def run_windows_ocr_on_file(image_path: pathlib.Path) -> str:
    return run_windows_ocr_batch([image_path]).get(str(image_path), "")


def extract_unique_page_images(
    doc: fitz.Document,
    source_slug: str,
    media_root: Optional[pathlib.Path],
) -> Dict[int, List[Dict[str, Any]]]:
    """
    Extracts non-watermark images per page (1-indexed) and batched OCR text for equation/chart images.
    Watermarks (identical xrefs repeated across >= 2 pages or small icons) are skipped.
    """
    xref_counts: collections.Counter = collections.Counter()
    total_pages = len(doc)
    for page in doc:
        seen_on_page = set()
        for im in page.get_images(full=True):
            xref = im[0]
            if xref not in seen_on_page:
                xref_counts[xref] += 1
                seen_on_page.add(xref)

    page_media: Dict[int, List[Dict[str, Any]]] = collections.defaultdict(list)
    if media_root is None:
        return page_media

    doc_dir = media_root / source_slug
    saved_xrefs: Dict[int, Dict[str, Any]] = {}
    ocr_queue: List[Tuple[pathlib.Path, Dict[str, Any]]] = []

    for page_idx, page in enumerate(doc):
        page_num = page_idx + 1
        page_text_len = len((page.get_text("text") or "").strip())
        imgs = page.get_images(full=True)
        img_counter = 0

        for im in imgs:
            xref, _, width, height = im[0], im[1], im[2], im[3]
            if total_pages >= 2 and xref_counts[xref] >= 2:
                continue
            if width < 32 or height < 14:
                continue

            img_counter += 1
            if xref in saved_xrefs:
                page_media[page_num].append(saved_xrefs[xref])
                continue

            try:
                base = doc.extract_image(xref)
                ext = base.get("ext", "png")
                img_bytes = base.get("image", b"")
                if not img_bytes or len(img_bytes) < 200:
                    continue
                doc_dir.mkdir(parents=True, exist_ok=True)
                fname = f"p{page_num}_img{img_counter}.{ext}"
                out_file = doc_dir / fname
                out_file.write_bytes(img_bytes)
                rec = {
                    "url": f"/{DEFAULT_MEDIA_SUBDIR}/{source_slug}/{fname}",
                    "page": page_num,
                    "width": width,
                    "height": height,
                    "ocrText": "",
                }
                if width >= 60 and height >= 18 and len(ocr_queue) < 40:
                    ocr_queue.append((out_file, rec))
                saved_xrefs[xref] = rec
                page_media[page_num].append(rec)
            except Exception:
                continue

        if page_text_len < 30 and not page_media[page_num] and len(imgs) > 0:
            try:
                doc_dir.mkdir(parents=True, exist_ok=True)
                fname = f"p{page_num}_full.png"
                out_file = doc_dir / fname
                pix = page.get_pixmap(dpi=160)
                pix.save(str(out_file))
                rec = {
                    "url": f"/{DEFAULT_MEDIA_SUBDIR}/{source_slug}/{fname}",
                    "page": page_num,
                    "width": pix.width,
                    "height": pix.height,
                    "ocrText": "",
                    "isFullPageScan": True,
                }
                ocr_queue.append((out_file, rec))
                page_media[page_num].append(rec)
            except Exception:
                pass

    if ocr_queue:
        ocr_map = run_windows_ocr_batch([p for p, _ in ocr_queue])
        for p, rec in ocr_queue:
            txt = (ocr_map.get(str(p)) or "").strip()
            if txt:
                rec["ocrText"] = txt[:2500]

    return page_media


# ---------------------------------------------------------------------------
# Data Structures
# ---------------------------------------------------------------------------

@dataclass
class ExtractedOption:
    optionKey: str
    optionText: str
    isCorrect: bool = False
    orderIndex: int = 0


@dataclass
class ExtractedQuestion:
    questionNumberInSource: str
    questionText: str
    questionType: str
    subject: str
    topic: str
    subtopic: str
    companyTag: str
    sourceFilename: str
    sourcePageNumber: int
    sharedContext: Optional[str] = None
    options: List[ExtractedOption] = field(default_factory=list)
    answerText: str = "Answer Not Available"
    correctOptionKey: Optional[str] = None
    isAnswerAvailable: bool = False
    explanationText: str = ""
    formulaUsed: Optional[str] = None
    codeSnippet: Optional[str] = None
    sampleAnswers: List[str] = field(default_factory=list)
    media: List[Dict[str, Any]] = field(default_factory=list)
    verificationStatus: str = "VERIFIED"  # VERIFIED | NEEDS_VERIFICATION | PENDING_REVIEW
    verificationNotes: str = ""
    contentHash: str = ""


@dataclass
class ExtractedLearningMaterial:
    title: str
    materialType: str
    subject: str
    topic: str
    subtopic: str
    contentMarkdown: str
    formulas: List[str] = field(default_factory=list)
    tables: List[Dict[str, Any]] = field(default_factory=list)
    examples: List[str] = field(default_factory=list)
    media: List[Dict[str, Any]] = field(default_factory=list)
    sourceFilename: str = ""
    sourcePageNumber: int = 1
    verificationStatus: str = "VERIFIED"
    contentHash: str = ""


# ---------------------------------------------------------------------------
# Core Parsers
# ---------------------------------------------------------------------------

def _match_option_answer(
    raw_ans: str, options: List[ExtractedOption]
) -> Tuple[str, Optional[str], bool]:
    """Maps extracted answer strings (e.g. 'Option B - 839', 'c) 40%', '9438', 'of') to option key + clean text."""
    ans = clean_raw_text(raw_ans or "").strip()
    if not ans or re.fullmatch(r"[-–:\s]*", ans):
        return ("Answer Not Available", None, False)

    # Reject garbage single punctuation
    if len(ans) > 500:
        ans = ans[:500].strip()

    key_match = re.match(
        r"^(?:\(\s*)?(?:Option\s*)?\(?\s*([A-Ea-e1-5])\s*\)?(?:\s*[-.):–]+\s*(.*)|\s+(the\s+.*))?$",
        ans,
        re.I | re.S,
    )
    opt_keys = {o.optionKey.upper(): o for o in options}

    if key_match:
        cand_key = key_match.group(1).upper()
        trailing = (key_match.group(2) or "").strip()
        # Handle numeric keys when options are A..E
        if cand_key in {"1", "2", "3", "4", "5"} and "A" in opt_keys and cand_key not in opt_keys:
            idx_letter = chr(ord("A") + int(cand_key) - 1)
            if idx_letter in opt_keys:
                cand_key = idx_letter
        if cand_key in opt_keys:
            opt_obj = opt_keys[cand_key]
            opt_obj.isCorrect = True
            return (trailing or f"{cand_key}. {opt_obj.optionText}".strip(), cand_key, True)

    # Try matching value text directly against options (e.g., Answer: 9438, Answer: 7h 20 minutes)
    low_ans = re.sub(r"\s+", " ", ans.lower().strip(" .-"))
    cmp_ans = re.sub(r"\s+", "", low_ans)
    for o in options:
        low_opt = re.sub(r"\s+", " ", o.optionText.lower().strip(" .-"))
        cmp_opt = re.sub(r"\s+", "", low_opt)
        if low_opt and (
            low_ans == low_opt
            or cmp_ans == cmp_opt
            or (len(low_ans) >= 2 and (low_ans in low_opt or low_opt in low_ans))
            or (len(cmp_ans) >= 3 and (cmp_ans in cmp_opt or cmp_opt in cmp_ans))
        ):
            o.isCorrect = True
            return (f"{o.optionKey}. {o.optionText}", o.optionKey, True)

    return (ans, None, True)


def _split_inline_options(block_text: str) -> Tuple[str, List[ExtractedOption], str]:
    """
    Splits a question stem + options + trailing answer/explanation cleanly.
    Handles options formatted inline ('A. 5  B. 8  C. 9  D. 10') OR one-per-line.
    """
    text = block_text.strip()
    # Locate explicit Answer / Explanation markers first so options parsing stops before them
    ans_split = re.split(
        r"(?im)^(?=\s*(?:Ans(?:wer)?(?:\s*[-:–.\)]|\s+is|\b)|Sol(?:ution)?\s*[:\-–]|Explanation\s*[:\-–]))",
        text,
        maxsplit=1,
    )
    head_part = ans_split[0].strip()
    tail_part = ans_split[1].strip() if len(ans_split) > 1 else ""

    # Also catch inline trailing "Ans... a" at end of option line
    inline_ans = ""
    m_inline_ans = re.search(r"\s+Ans(?:\.{2,}|\s*[:\-–\)])\s*([A-Ea-e1-5](?:\s*[-.)]\s*[^\n]+)?)\s*$", head_part, re.I)
    if m_inline_ans and not tail_part:
        inline_ans = m_inline_ans.group(1).strip()
        head_part = head_part[: m_inline_ans.start()].strip()

    # Clean explicit "Options:" label
    head_clean = re.sub(r"(?im)^\s*Options?\s*:?\s*$", "", head_part).strip()

    # Find option markers: newline or spaced inline A./a./A)/1), plus tight inline B.val / C.val / D.val
    opt_pattern = re.compile(
        r"(?:(?<=\n)|(?<=^)|(?<=\s))\(?\s*([A-Ea-e])\s*[\.\)]\s*"
        r"|(?:(?<=\n)|(?<=^))\s*\(?\s*([1-5])\s*[\.\)]\s*",
        re.M,
    )
    matches = list(opt_pattern.finditer(head_clean))

    # Filter false positives: ensure A/1 starts the sequence and each subsequent marker follows strictly (B after A, etc.)
    filtered: List[re.Match] = []
    seen_keys: List[str] = []
    for m in matches:
        key = (m.group(1) or m.group(2) or "").upper()
        matched_str = m.group(0)
        # If no space after '.'/' )', only accept at start-of-line OR exact next uppercase option letter (e.g. "D.Rs.210")
        at_line_start = m.start() == 0 or head_clean[m.start() - 1] == "\n"
        has_trailing_space = matched_str.endswith((" ", "\t"))
        if not has_trailing_space and not at_line_start:
            # Must be exact uppercase next option (B..E) preceded by whitespace
            raw_ch = m.group(1) or ""
            if not raw_ch or not raw_ch.isupper() or not seen_keys:
                continue
            expected_next = chr(ord(seen_keys[-1]) + 1)
            if raw_ch != expected_next:
                continue
        if not has_trailing_space and at_line_start and key not in ("A", "B", "C", "D", "E", "1", "2", "3", "4", "5"):
            continue

        if not seen_keys and key not in ("A", "1"):
            continue
        if seen_keys:
            prev = seen_keys[-1]
            # Handle occasional PDF typo like duplicate 'b.' instead of 'd.' (see TCS Digital Q1)
            if key in seen_keys and len(seen_keys) == 3 and key == "B":
                filtered.append(m)
                seen_keys.append("D")
                continue
            if ord(key) != ord(prev) + 1:
                continue
        filtered.append(m)
        seen_keys.append(key)

    options: List[ExtractedOption] = []
    stem = head_clean
    if len(filtered) >= 2:
        stem = head_clean[: filtered[0].start()].strip()
        stem = re.sub(r"(?im)\s*Options?\s*:?\s*$", "", stem).strip()
        for i, m in enumerate(filtered):
            raw_key = seen_keys[i]
            val_start = m.end()
            val_end = filtered[i + 1].start() if i + 1 < len(filtered) else len(head_clean)
            val = re.sub(r"\s+", " ", head_clean[val_start:val_end]).strip()
            options.append(
                ExtractedOption(optionKey=raw_key, optionText=val, orderIndex=i + 1)
            )

    if inline_ans and not tail_part:
        tail_part = f"Answer: {inline_ans}"
    return stem, options, tail_part


def _parse_answer_and_explanation(tail_part: str) -> Tuple[str, str]:
    if not tail_part:
        return ("", "")
    raw_ans = ""
    exp_text = ""

    # Separate Explanation / Solution if present
    exp_split = re.split(r"(?im)^(?=\s*(?:Explanation|Solution)\s*[:\-–])", tail_part, maxsplit=1)
    ans_chunk = exp_split[0].strip()
    if len(exp_split) > 1:
        exp_text = re.sub(r"(?im)^\s*(?:Explanation|Solution)\s*[:\-–]\s*", "", exp_split[1]).strip()

    # Extract answer from first line(s) of ans_chunk; lines after might also be explanation if no "Explanation:" header
    ans_lines = [ln for ln in ans_chunk.splitlines() if ln.strip()]
    if ans_lines:
        first = re.sub(r"(?im)^\s*Ans(?:wer|r)?\s*(?:is|[-:–\.\)]+)\s*", "", ans_lines[0]).strip()
        first = re.sub(r"(?im)^\s*Ans(?:wer|r)?\s*$", "", first).strip()
        first = re.sub(r"^\s*[:\-–]+\s*", "", first).strip()
        first = re.sub(r"\bprepin(?:ts?|sta?)\b", "", first, flags=re.I).strip()
        if first:
            raw_ans = first
            rest_ans = "\n".join(ans_lines[1:]).strip()
        elif len(ans_lines) > 1:
            second = re.sub(r"(?im)^\s*Ans(?:wer|r)?\s*(?:is|[-:–\.\)]+)\s*", "", ans_lines[1]).strip()
            second = re.sub(r"\bprepin(?:ts?|sta?)\b", "", second, flags=re.I).strip()
            raw_ans = second
            rest_ans = "\n".join(ans_lines[2:]).strip()
        else:
            rest_ans = ""
        if rest_ans:
            exp_text = f"{rest_ans}\n{exp_text}".strip() if exp_text else rest_ans

    return raw_ans, exp_text


def _extract_section_mcq_pdf(
    page_texts: List[Tuple[int, str]],
    page_media: Dict[int, List[Dict[str, Any]]],
    filename: str,
    company: str,
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial]]:
    """
    Universal parser for Placement Question Papers (TCS NQT, TCS Digital, Accenture,
    Cognizant, Infosys, HCL, SAP) keeping sections, directions, passages, options,
    answers, explanations, and embedded image references faithful.
    """
    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []

    # Flatten lines with exact page numbers tagged
    tagged_lines: List[Tuple[int, str]] = []
    for pnum, ptxt in page_texts:
        # Cut off noisy blog/website ad tails
        for stopper in AD_BLOCK_STOPPERS:
            if stopper in ptxt:
                ptxt = ptxt.split(stopper, 1)[0]
        for ln in ptxt.splitlines():
            tagged_lines.append((pnum, ln))

    current_section = ""
    active_directions = ""
    dir_start_page = 1
    dir_range_end: Optional[int] = None

    blocks: List[Dict[str, Any]] = []
    curr_block: Optional[Dict[str, Any]] = None

    sec_re = re.compile(
        r"^\s*(?:Section\s+[IVX0-9]+\s*[-:]\s*(.+)|"
        r"(?:Numerical|Reasoning|Verbal|Programming\s+Logic|Hands-on|Quantitative|Quants|"
        r"Logical|Technical|TCS\s+Digital\s+English\s+Questions|SAP\s+Reasoning\s+Test\s+Questions|"
        r"PAPER\s*[–-]\s*[IVX]+)\s*)$",
        re.I,
    )
    dir_re = re.compile(
        r"^\s*Directions?\s*(?:for\s+(?:the\s+)?(?:questions?|q\.?)\s*(\d+)\s*(?:to|-|–|and)\s*(\d+))?\s*[:.]?\s*(.*)$",
        re.I,
    )
    q_start_re = re.compile(
        r"^\s*(?:Question\s*[:\.\-–]?\s*(\d+)\s*[:\.\-–]?\s*(.*)|Q\.?\s*(\d+)\s*[\.\):\-]\s*(.*)|(\d{1,3})\s*[\.\)](?:\s+([A-Za-z0-9√(\"'$_*\[].*))?)$",
        re.I,
    )
    has_explicit_q_doc = any(
        re.match(r"^\s*(?:Question\s+\d+|Q\.?\s*\d+\s*[\.\):\-])", ln.strip(), re.I)
        for _, ln in tagged_lines
    )

    def flush_block():
        nonlocal curr_block
        if curr_block and curr_block["lines"]:
            blocks.append(curr_block)
        curr_block = None

    i = 0
    while i < len(tagged_lines):
        pnum, raw_ln = tagged_lines[i]
        stripped = raw_ln.strip()

        if not stripped:
            if curr_block:
                curr_block["lines"].append("")
            i += 1
            continue

        m_sec = sec_re.match(stripped)
        if m_sec and not q_start_re.match(stripped):
            flush_block()
            current_section = (m_sec.group(1) or stripped).strip()
            i += 1
            continue

        m_dir = dir_re.match(stripped)
        if m_dir:
            flush_block()
            d_start = int(m_dir.group(1)) if m_dir.group(1) else None
            d_end = int(m_dir.group(2)) if m_dir.group(2) else None
            dir_buf = [stripped]
            j = i + 1
            while j < len(tagged_lines):
                np, nln = tagged_lines[j]
                ns = nln.strip()
                m_dq = q_start_re.match(ns)
                if m_dq:
                    cand_num_s = (m_dq.group(1) or m_dq.group(3) or m_dq.group(5) or "").strip()
                    cand_body = (m_dq.group(2) or m_dq.group(4) or m_dq.group(6) or "").strip()
                    is_ds_legend = bool(
                        cand_num_s.isdigit()
                        and int(cand_num_s) <= 5
                        and (
                            re.match(r"^(?:if\s+|statement|both\b|neither\b|either\b|only\s+|none\s+of|data\s+in)", cand_body, re.I)
                            or (d_start is not None and d_start > 5 and int(cand_num_s) < d_start)
                        )
                    )
                    if not is_ds_legend:
                        break
                elif sec_re.match(ns):
                    break
                if len(dir_buf) > 45:
                    break
                dir_buf.append(nln)
                j += 1
            active_directions = "\n".join(dir_buf).strip()
            dir_start_page = pnum
            dir_range_end = d_end
            # Save substantial directions / comprehension passages as Learning Material too
            if len(active_directions) >= 120:
                subj, top, sub = classify_subject_topic(active_directions, current_section, filename)
                materials.append(
                    ExtractedLearningMaterial(
                        title=f"Directions & Reference Context ({filename} - p.{pnum})",
                        materialType="DIRECTION",
                        subject=subj,
                        topic=top,
                        subtopic=sub,
                        contentMarkdown=active_directions,
                        media=list(page_media.get(pnum, [])),
                        sourceFilename=filename,
                        sourcePageNumber=pnum,
                        verificationStatus="NEEDS_VERIFICATION" if page_media.get(pnum) else "VERIFIED",
                        contentHash=normalize_for_hash(f"{filename}:{pnum}:{active_directions[:200]}"),
                    )
                )
            i = j
            continue

        m_q = q_start_re.match(stripped)
        # Filter out numbered explanation list items or numeric options (1. / 2. / 3. / 4.) inside a question block
        is_valid_q = False
        q_num = ""
        first_body = ""
        is_explicit_marker = False
        if m_q:
            q_num = (m_q.group(1) or m_q.group(3) or m_q.group(5) or "").strip()
            raw_fb = (m_q.group(2) or m_q.group(4) or m_q.group(6) or "").strip()
            first_body = re.sub(r"^\s*[-:–]+\s*", "", raw_fb).strip() if (m_q.group(1) or m_q.group(3)) else raw_fb
            is_explicit_marker = bool(m_q.group(1) or m_q.group(3))
            if is_explicit_marker:
                is_valid_q = True
            elif curr_block is None:
                looks_like_cond_start = bool(re.match(r"^(?:if\s+only|statement\s+(?:I|II|1|2|alone|both)\b|none\s+of|both\s+)", first_body, re.I))
                if not looks_like_cond_start and (first_body or cur_n >= 1):
                    is_valid_q = True
            else:
                block_txt_so_far = "\n".join(curr_block["lines"])
                prev_num = int(curr_block["qNum"]) if curr_block["qNum"].isdigit() else 0
                cur_n = int(q_num) if q_num.isdigit() else 0
                in_explanation = bool(re.search(r"(?im)^\s*(?:Explanation|Solution|Ans)", block_txt_so_far))
                has_options_so_far = bool(re.search(r"(?m)^\s*(?:[A-Da-d][\.\)]|\([1-4]\)|[1-4][\.\)])", block_txt_so_far))
                looks_like_cond = bool(re.match(r"^(?:if\s+only|statement\s+(?:I|II|1|2|alone|both)\b|none\s+of|both\s+)", first_body, re.I))
                looks_like_numeric_opt = cur_n in (1, 2, 3, 4, 5) and (
                    curr_block.get("explicit") or has_explicit_q_doc
                ) and not in_explanation and bool(first_body)
                if not looks_like_cond and not looks_like_numeric_opt and (
                    (cur_n == prev_num + 1 and cur_n <= 200)
                    or (in_explanation and cur_n >= 1 and cur_n <= 200 and cur_n != prev_num)
                    or (not in_explanation and has_options_so_far and cur_n > prev_num and cur_n <= prev_num + 15)
                    or (cur_n == 1 and prev_num >= 10 and (has_options_so_far or in_explanation) and len(first_body) >= 24)
                ):
                    is_valid_q = True

        if is_valid_q:
            flush_block()
            if dir_range_end and q_num.isdigit() and int(q_num) > dir_range_end + 1:
                active_directions = ""
                dir_range_end = None
            curr_block = {
                "qNum": q_num,
                "explicit": is_explicit_marker,
                "page": pnum,
                "section": current_section,
                "directions": active_directions,
                "lines": [first_body] if first_body else [],
            }
        elif curr_block is not None:
            curr_block["lines"].append(raw_ln)

        i += 1

    flush_block()

    # Check if an end-of-document Answer Key section exists (e.g. "Answer Key" -> 1. A, 2. C)
    end_key_map: Dict[str, str] = {}
    full_tail = "\n".join(t for _, t in page_texts[-3:])
    m_key_sec = re.search(r"(?im)^\s*(?:Answer\s*Key|Key)\s*:?\s*\n([\s\S]+)$", full_tail)
    if m_key_sec:
        for km in re.finditer(r"(\d{1,3})\s*[\.\):\-]\s*\(?\s*([A-Ea-e1-5])\s*\)?", m_key_sec.group(1)):
            end_key_map[km.group(1)] = km.group(2).upper()

    for blk in blocks:
        raw_body = "\n".join(blk["lines"]).strip()
        if not raw_body or len(raw_body) < 8:
            continue

        # Detect Coding question embedded at end of TCS NQT/Digital papers
        if "coding" in (blk["section"] or "").lower() or re.search(r"#include\s*<|public\s+class\s+|def\s+\w+\(", raw_body):
            sol_split = re.split(r"(?im)^\s*(?:Solution(?:\s+in\s+\w+)?\s*:|Code\s*:)\s*$", raw_body, maxsplit=1)
            q_part = sol_split[0].strip()
            code_part = sol_split[1].strip() if len(sol_split) > 1 else ""
            subj, top, sub = classify_subject_topic(q_part, blk["section"] or "Coding", filename, "CODING")
            p_media = list(page_media.get(blk["page"], []))
            q_obj = ExtractedQuestion(
                questionNumberInSource=blk["qNum"],
                questionText=q_part,
                questionType="CODING",
                subject=subj,
                topic=top,
                subtopic=sub,
                companyTag=company,
                sourceFilename=filename,
                sourcePageNumber=blk["page"],
                sharedContext=blk["directions"] or None,
                answerText="See verified code solution below" if code_part else "Answer Not Available",
                isAnswerAvailable=bool(code_part),
                explanationText="Coding implementation extracted directly from placement paper." if code_part else "",
                codeSnippet=code_part or None,
                media=p_media,
                verificationStatus="NEEDS_VERIFICATION" if p_media else "VERIFIED",
                verificationNotes="Contains page diagram/image" if p_media else "",
                contentHash=normalize_for_hash(q_part),
            )
            questions.append(q_obj)
            continue

        stem, options, tail_part = _split_inline_options(raw_body)
        raw_ans, exp_text = _parse_answer_and_explanation(tail_part)
        if not raw_ans and blk["qNum"] in end_key_map:
            raw_ans = end_key_map[blk["qNum"]]

        ans_text, corr_key, has_ans = _match_option_answer(raw_ans, options)
        subj, top, sub = classify_subject_topic(f"{blk['directions']} {stem}", blk["section"], filename)

        qtype = "MCQ"
        if not options:
            if "true" in low_str(stem) and "false" in low_str(stem):
                qtype = "TRUE_FALSE"
            elif re.search(r"_{3,}", stem):
                qtype = "FILL_IN_BLANK"
            elif subj == "Logical Reasoning":
                qtype = "LOGICAL_REASONING"
            elif subj == "Verbal Ability":
                qtype = "VERBAL_ABILITY"
            else:
                qtype = "NUMERICAL" if re.search(r"find|calculate|how many|what %|value of", stem, re.I) else "SHORT_ANSWER"

        p_media = list(page_media.get(blk["page"], []))
        needs_fix = False
        notes: List[str] = []
        if p_media:
            needs_fix = True
            notes.append(f"Page {blk['page']} contains {len(p_media)} embedded figure/equation image(s)")
        if "mozilla" in stem.lower() or "mozilla" in raw_body.lower():
            needs_fix = True
            notes.append("Source PDF contains corrupted HTML header artifact")
        if (
            len(stem.strip()) < 15
            or re.search(r"(?:value of|calculate|if)\s*[,?:=]?$", stem.strip(), re.I)
            or re.search(r"\b(?:for|was)\s+th\s+of\s+the\b|The\s+value\s+of\s{3,}is|If\s*,\s*find\b|If\s{3,},| {4,}|,\s*=", stem)
        ):
            needs_fix = True
            notes.append("Question text contains missing inline equation/fraction glyph from source PDF")

        questions.append(
            ExtractedQuestion(
                questionNumberInSource=blk["qNum"],
                questionText=stem,
                questionType=qtype,
                subject=subj,
                topic=top,
                subtopic=sub,
                companyTag=company,
                sourceFilename=filename,
                sourcePageNumber=blk["page"],
                sharedContext=blk["directions"] or None,
                options=options,
                answerText=ans_text,
                correctOptionKey=corr_key,
                isAnswerAvailable=has_ans,
                explanationText=exp_text,
                media=p_media,
                verificationStatus="NEEDS_VERIFICATION" if needs_fix else "VERIFIED",
                verificationNotes="; ".join(notes),
                contentHash=normalize_for_hash(f"{stem}|{'|'.join(o.optionText for o in options)}"),
            )
        )

    return questions, materials


def low_str(s: str) -> str:
    return (s or "").lower()


def _extract_qa_guide_pdf(
    page_texts: List[Tuple[int, str]],
    page_media: Dict[int, List[Dict[str, Any]]],
    filename: str,
    company: str,
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial]]:
    """Parses HR, Java, DBMS, OOPs interview Q&A guides cleanly across pages."""
    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []

    tagged_lines: List[Tuple[int, str]] = []
    for pnum, ptxt in page_texts:
        for ln in ptxt.splitlines():
            tagged_lines.append((pnum, ln))

    has_explicit_ques = any(re.match(r"^\s*(?:Ques\s*:|Q-\d+\s+)", ln.strip()) for _, ln in tagged_lines)
    uses_paren_nums = sum(1 for _, ln in tagged_lines if re.match(r"^\s*\d{1,3}\)\s+[A-Z]", ln.strip())) >= 5
    if has_explicit_ques:
        q_start = re.compile(r"^\s*(?:Q-(\d+)\s+(.*)|Ques\s*:\s*(.*))$")
    elif uses_paren_nums:
        q_start = re.compile(r"^\s*(?:Q-(\d+)\s+(.*)|Ques\s*:\s*(.*)|(\d{1,3})\)\s+([A-Za-z\"'][^\n]{4,}))$")
    else:
        q_start = re.compile(r"^\s*(?:Q-(\d+)\s+(.*)|Ques\s*:\s*(.*)|(\d{1,3})\s*[\.\)]\s+([A-Z][^.!?\n]{4,}[?]?.*))$")

    intro_lines: List[str] = []
    blocks: List[Dict[str, Any]] = []
    curr: Optional[Dict[str, Any]] = None

    for pnum, raw_ln in tagged_lines:
        st = raw_ln.strip()
        if not st:
            if curr:
                curr["lines"].append("")
            continue
        m = q_start.match(st)
        # Skip sub-numbered items inside answers unless Q/Ques/valid monotonic question
        is_new_q = False
        qnum = ""
        qtxt = ""
        if m:
            if m.group(1):  # Q-1
                is_new_q, qnum, qtxt = True, m.group(1), m.group(2).strip()
            elif m.group(3):  # Ques:
                is_new_q, qnum, qtxt = True, str(len(blocks) + 1), m.group(3).strip()
            elif m.lastindex and m.lastindex >= 4 and m.group(4):  # 1. or 1)
                n = int(m.group(4))
                prev_n = int(curr["qNum"]) if (curr and curr["qNum"].isdigit()) else 0
                cand = m.group(5).strip()
                in_ans = bool(curr and re.search(r"(?im)^\s*(?:Ans(?:wer)?\s*:|Sample\s+Answer)", "\n".join(curr["lines"])))
                looks_like_sublist = len(cand.split()) <= 3 and "?" not in cand and prev_n > 0 and n < prev_n
                if curr is None or (not looks_like_sublist and (n == prev_n + 1 or (n > prev_n and n <= prev_n + 4 and ("?" in cand or in_ans)))):
                    is_new_q, qnum, qtxt = True, str(n), cand

        if is_new_q:
            if curr and curr["lines"]:
                blocks.append(curr)
            curr = {"qNum": qnum, "page": pnum, "lines": [qtxt] if qtxt else []}
        elif curr is not None:
            curr["lines"].append(raw_ln)
        else:
            intro_lines.append(raw_ln)

    if curr and curr["lines"]:
        blocks.append(curr)

    subj, top, sub = classify_subject_topic("", "", filename, "DESCRIPTIVE")
    intro_text = "\n".join(intro_lines).strip()
    if len(intro_text) >= 60:
        materials.append(
            ExtractedLearningMaterial(
                title=f"{top} — Preparation Guide & Interview Tips",
                materialType="INTRODUCTION",
                subject=subj,
                topic=top,
                subtopic=sub,
                contentMarkdown=intro_text,
                sourceFilename=filename,
                sourcePageNumber=1,
                verificationStatus="VERIFIED",
                contentHash=normalize_for_hash(f"intro:{filename}:{intro_text[:200]}"),
            )
        )

    for blk in blocks:
        raw_blk = "\n".join(blk["lines"]).strip()
        ans_split = re.split(
            r"(?im)^(?=\s*(?:Ans(?:wer)?\s*[:\-]|Following are \d+ sample answers|Sample Answer))",
            raw_blk,
            maxsplit=1,
        )
        if len(ans_split) > 1:
            q_text = re.sub(r"\s+", " ", ans_split[0]).strip()
            ans_body = re.sub(r"(?im)^\s*Ans(?:wer)?\s*[:\-]\s*", "", ans_split[1]).strip()
        else:
            # First sentence/line up to '?' or '.' is question stem; remaining lines are answer
            lns = raw_blk.splitlines()
            q_lines = []
            ans_start_idx = 1
            for idx, ln in enumerate(lns):
                st_ln = ln.strip()
                q_lines.append(st_ln)
                if st_ln.endswith(("?", ".")) or idx >= 2:
                    ans_start_idx = idx + 1
                    break
            q_text = " ".join(q_lines).strip()
            ans_body = "\n".join(lns[ans_start_idx:]).strip()

        sample_answers: List[str] = []
        for sm in re.finditer(r"(?ims)(Sample Answer\s*\d*\s*:[\s\S]*?)(?=Sample Answer\s*\d*\s*:|Tips\b|What not to say\b|\Z)", ans_body):
            sample_answers.append(sm.group(1).strip())

        is_avail = bool(ans_body.strip())
        q_s, q_t, q_sub = classify_subject_topic(q_text, "", filename, "DESCRIPTIVE")
        questions.append(
            ExtractedQuestion(
                questionNumberInSource=blk["qNum"],
                questionText=q_text,
                questionType="DESCRIPTIVE" if ("hr" in filename.lower() or len(ans_body) > 220) else "SHORT_ANSWER",
                subject=q_s,
                topic=q_t,
                subtopic=q_sub,
                companyTag=company,
                sourceFilename=filename,
                sourcePageNumber=blk["page"],
                answerText=ans_body if is_avail else "Answer Not Available",
                isAnswerAvailable=is_avail,
                explanationText=ans_body if is_avail else "",
                sampleAnswers=sample_answers,
                media=list(page_media.get(blk["page"], [])),
                verificationStatus="VERIFIED" if is_avail else "NEEDS_VERIFICATION",
                contentHash=normalize_for_hash(q_text),
            )
        )

    return questions, materials


def _extract_coding_round_pdf(
    page_texts: List[Tuple[int, str]],
    page_media: Dict[int, List[Dict[str, Any]]],
    filename: str,
    company: str,
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial]]:
    """Extracts Wipro NLTH & Goldman Sachs coding problems with test cases & reference solutions."""
    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []

    tagged_lines: List[Tuple[int, str]] = []
    for pnum, ptxt in page_texts:
        for ln in ptxt.splitlines():
            tagged_lines.append((pnum, ln))

    # Matches "1. Group Anagrams Together | Goldman Sachs" OR "1)\nSecurity Key" OR "3) Sum of Adjacent Distances"
    prob_start = re.compile(r"^\s*(\d{1,2})\s*\)\s*(.*)$|^\s*(\d{1,2})\.\s+([A-Z][^\n]{4,80})$")
    blocks: List[Dict[str, Any]] = []
    curr: Optional[Dict[str, Any]] = None

    i = 0
    while i < len(tagged_lines):
        pnum, raw_ln = tagged_lines[i]
        st = raw_ln.strip()
        if not st:
            if curr:
                curr["lines"].append("")
            i += 1
            continue
        m = prob_start.match(st)
        # Do not split inside code blocks or Public Test Cases (# Input ... 1 ...)
        inside_code = bool(curr and re.search(r"#include|def\s+\w+\(|import\s+java\.", "\n".join(curr["lines"][-8:])))
        if m and not inside_code and not (st.lower().startswith(("1.", "2.", "3.")) and "sample input" in st.lower()):
            num = m.group(1) or m.group(3) or ""
            title = (m.group(2) or m.group(4) or "").strip()
            # Filter out tiny test-case rows like "1) foo" without title if inside Public Test Cases
            prev_tail = "\n".join(curr["lines"][-4:]).lower() if curr else ""
            if "public test cases" not in prev_tail:
                if curr:
                    blocks.append(curr)
                curr = {"qNum": num, "page": pnum, "title": title, "lines": [], "pages": {pnum}}
                i += 1
                continue
        if curr is not None:
            curr["lines"].append(raw_ln)
            curr["pages"].add(pnum)
        i += 1

    if curr:
        blocks.append(curr)

    for blk in blocks:
        body = "\n".join(blk["lines"]).strip()
        title_line = blk["title"]
        if not title_line and body:
            first_nl = body.splitlines()[0].strip()
            if len(first_nl) < 80:
                title_line = first_nl
                body = "\n".join(body.splitlines()[1:]).strip()

        full_title = f"{blk['qNum']}. {title_line}".strip()
        # Separate Solution Code from Problem Description
        code_split = re.split(
            r"(?im)^\s*(?:Code\s*$|Programming Language\s*:[^\n]*\n|#include\s*<|def\s+[a-z_][a-z0-9_]*\s*\()",
            body,
            maxsplit=1,
        )
        desc_part = code_split[0].strip()
        code_part = ""
        if len(code_split) > 1:
            # Re-attach #include or def if matched directly
            sep_match = re.search(
                r"(?im)^\s*(?:Code\s*$|Programming Language\s*:[^\n]*\n|#include\s*<|def\s+[a-z_][a-z0-9_]*\s*\()",
                body,
            )
            if sep_match:
                matched_tok = sep_match.group(0)
                after_tok = code_split[1].strip()
                if matched_tok.strip().startswith(("#include", "def ")):
                    code_part = f"{matched_tok.strip()} {after_tok}".strip()
                else:
                    code_part = after_tok

        # Collect media from all pages spanned by this problem (fixes Goldman Sachs code screenshots on p.3/p.5!)
        p_media: List[Dict[str, Any]] = []
        ocr_code_parts: List[str] = []
        for pg in sorted(blk["pages"]):
            for med in page_media.get(pg, []):
                p_media.append(med)
                if med.get("ocrText"):
                    ocr_code_parts.append(med["ocrText"])

        if not code_part and ocr_code_parts:
            code_part = "\n".join(ocr_code_parts)

        subj, top, sub = classify_subject_topic(f"{full_title}\n{desc_part}", "Coding", filename, "CODING")
        needs_fix = bool(p_media) or (not code_part)
        notes = []
        if p_media:
            notes.append("Solution code/diagram partially stored as image screenshot in PDF")
        if not code_part:
            notes.append("Code solution missing or image-only")

        q_stem = f"**{full_title}**\n\n{desc_part}".strip()
        questions.append(
            ExtractedQuestion(
                questionNumberInSource=blk["qNum"],
                questionText=q_stem,
                questionType="CODING",
                subject=subj,
                topic=top,
                subtopic=sub,
                companyTag=company,
                sourceFilename=filename,
                sourcePageNumber=blk["page"],
                answerText="See verified solution code" if code_part else "Answer Not Available",
                isAnswerAvailable=bool(code_part),
                explanationText=f"Company: {company} Programming Solution (Source: {filename}, Page {blk['page']}).",
                codeSnippet=code_part or None,
                media=p_media,
                verificationStatus="NEEDS_VERIFICATION" if needs_fix else "VERIFIED",
                verificationNotes="; ".join(notes),
                contentHash=normalize_for_hash(f"{title_line}|{desc_part[:240]}"),
            )
        )

    return questions, materials


def _extract_tcs_branch_table_pdf(
    doc: fitz.Document,
    filename: str,
    company: str,
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial]]:
    """Extracts tabular senior interview experiences cleanly using PyMuPDF table detection."""
    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []

    seen_rows = 0
    for idx, page in enumerate(doc):
        pnum = idx + 1
        try:
            tf = page.find_tables()
            tables = tf.tables if tf else []
        except Exception:
            tables = []

        for tbl in tables:
            rows = tbl.extract() or []
            for row in rows:
                cells = [re.sub(r"\s+", " ", (c or "")).strip() for c in row]
                if len(cells) < 6:
                    continue
                if cells[0].lower() in ("sr", "sr.", "branch") or "category of" in " ".join(cells).lower():
                    continue
                # Column layout: [Sr, Candidate/BatchNo, Branch, Company, Category, QNo, Question, FigureRef]
                # Some pages omit Candidate col or align 7 vs 8 cols cleanly; find Category keyword
                cat_idx = -1
                for ci, val in enumerate(cells):
                    if val.upper() in ("HR", "MR", "TECHNICAL", "APTITUDE", "EMAIL"):
                        cat_idx = ci
                        break
                if cat_idx == -1 or cat_idx + 2 >= len(cells):
                    continue
                branch = cells[max(0, cat_idx - 2)]
                category = cells[cat_idx]
                qno_local = cells[cat_idx + 1]
                qtext = cells[cat_idx + 2]
                fig_ref = cells[cat_idx + 3] if cat_idx + 3 < len(cells) else ""

                if not qtext or len(qtext) < 4:
                    continue
                seen_rows += 1
                subj, top, sub = classify_subject_topic(qtext, category, filename, "DESCRIPTIVE")
                if category.upper() == "TECHNICAL" and branch:
                    top = f"TCS Technical Interview ({branch})"

                full_q = f"[{branch} | {category} Round] {qtext}" if branch else qtext
                questions.append(
                    ExtractedQuestion(
                        questionNumberInSource=cells[0] or str(seen_rows),
                        questionText=full_q,
                        questionType="DESCRIPTIVE" if category.upper() in ("HR", "MR", "EMAIL") else "SHORT_ANSWER",
                        subject=subj,
                        topic=top,
                        subtopic=branch or sub,
                        companyTag="TCS",
                        sourceFilename=filename,
                        sourcePageNumber=pnum,
                        answerText="Answer Not Available",
                        isAnswerAvailable=False,
                        explanationText="",
                        verificationStatus="NEEDS_VERIFICATION" if fig_ref else "VERIFIED",
                        verificationNotes=f"References diagram figure {fig_ref}" if fig_ref else "",
                        contentHash=normalize_for_hash(f"{branch}|{category}|{qtext}"),
                    )
                )

    materials.append(
        ExtractedLearningMaterial(
            title="TCS Campus Interview Question Archive Summary (Tech / MR / HR / Email / Aptitude)",
            materialType="INTRODUCTION",
            subject="HR & Managerial Interview Preparation",
            topic="HR Interview Round Q&A",
            subtopic="TCS Campus Interviews",
            contentMarkdown=f"Digitized {len(questions)} branch-wise TCS interview & aptitude questions directly from senior 2020 batch records (`{filename}`, {len(doc)} pages).",
            sourceFilename=filename,
            sourcePageNumber=1,
            verificationStatus="VERIFIED",
            contentHash=normalize_for_hash(f"summary:{filename}:{len(questions)}"),
        )
    )
    return questions, materials


def _extract_quant_shortcuts_pdf(
    page_texts: List[Tuple[int, str]],
    filename: str,
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial]]:
    """Extracts structured formula/shortcut sections & examples from 'QUANT SHORTCUTS 101 question.pdf'."""
    materials: List[ExtractedLearningMaterial] = []
    questions: List[ExtractedQuestion] = []

    KNOWN_TOPICS = {
        "NUMBER SYSTEM",
        "HCF AND LCM",
        "SQUARE AND CUBE ROOT",
        "SURDS AND INDICES",
        "SIMPLIFICATION",
        "PERCENTAGE",
        "PROFIT AND LOSS",
        "DISCOUNT",
        "SIMPLE INTEREST",
        "COMPOUND INTEREST",
        "AVERAGE",
        "RATIO AND PROPORTION",
        "PARTNERSHIP",
        "ALLIGATION OR MIXTURE",
        "MIXTURE AND ALLIGATION",
        "PROBLEMS ON AGES",
        "TIME AND WORK",
        "PIPES AND CISTERNS",
        "TIME AND DISTANCE",
        "TIME, SPEED AND DISTANCE",
        "PROBLEMS ON TRAINS",
        "BOATS AND STREAMS",
        "PERMUTATION AND COMBINATION",
        "PROBABILITY",
        "MENSURATION",
        "CLOCK",
        "CALENDAR",
        "ALGEBRA",
        "TRIGONOMETRY",
        "GEOMETRY",
        "DATA INTERPRETATION",
        "LOGARITHM",
    }

    current_topic = "Number System & Calculation Shortcuts"
    current_page = 1
    buf: List[str] = []

    def flush_material():
        nonlocal buf
        txt = "\n".join(buf).strip()
        if len(txt) < 40:
            buf = []
            return
        formulas = [ln.strip() for ln in txt.splitlines() if "=" in ln and len(ln.strip()) <= 140][:12]
        examples = [ln.strip() for ln in txt.splitlines() if re.match(r"^(?:e\.g\.|For example|Sol\.)", ln.strip(), re.I)][:10]
        materials.append(
            ExtractedLearningMaterial(
                title=f"{current_topic} — 101 Quant Shortcuts & Rules",
                materialType="FORMULA",
                subject="Quantitative Aptitude",
                topic=current_topic,
                subtopic="Shortcut Formulas & Solved Examples",
                contentMarkdown=txt,
                formulas=formulas,
                examples=examples,
                sourceFilename=filename,
                sourcePageNumber=current_page,
                verificationStatus="NEEDS_VERIFICATION" if any(c in txt for c in ("¸", "é", "ê", "ë")) else "VERIFIED",
                contentHash=normalize_for_hash(f"{filename}:{current_topic}:{txt[:220]}"),
            )
        )
        buf = []

    for pnum, raw_txt in page_texts:
        cleaned = clean_raw_text(raw_txt, keep_math_glyphs=True)
        for ln in cleaned.splitlines():
            st = ln.strip()
            up = st.upper().rstrip(": ")
            if up in KNOWN_TOPICS or (st.isupper() and 5 <= len(st) <= 42 and any(k in up for k in ("INTEREST", "PROPORTION", "WORK", "SPEED", "PROFIT", "SYSTEM", "RATIO", "PROBABILITY", "CLOCK", "MENSURATION", "ALGEBRA", "PERCENT"))):
                flush_material()
                current_topic = up.title()
                current_page = pnum
            else:
                buf.append(ln)
    flush_material()
    return questions, materials


def _extract_docx_document(
    path: pathlib.Path, company: str
) -> Tuple[List[ExtractedQuestion], List[ExtractedLearningMaterial], int]:
    """Parses DOCX files cleanly including XML paragraphs and tables."""
    with zipfile.ZipFile(path) as zf:
        xml_bytes = zf.read("word/document.xml")
    tree = ET.fromstring(xml_bytes)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}

    paras: List[str] = []
    for p in tree.findall(".//w:body/w:p", ns):
        txt = "".join(t.text for t in p.findall(".//w:t", ns) if t.text).strip()
        if txt:
            paras.append(txt)

    tables_md: List[str] = []
    tables_json: List[Dict[str, Any]] = []
    for tbl in tree.findall(".//w:tbl", ns):
        rows = []
        for tr in tbl.findall(".//w:tr", ns):
            row = []
            for tc in tr.findall(".//w:tc", ns):
                cell_txt = " ".join("".join(t.text for t in p.findall(".//w:t", ns) if t.text) for p in tc.findall(".//w:p", ns)).strip()
                row.append(cell_txt)
            if any(row):
                rows.append(row)
        if rows:
            tables_json.append({"headers": rows[0], "rows": rows[1:]})
            hdr = " | ".join(rows[0])
            sep = " | ".join(["---"] * len(rows[0]))
            body = "\n".join(" | ".join(r) for r in rows[1:])
            tables_md.append(f"{hdr}\n{sep}\n{body}")

    full_txt = "\n\n".join(paras + tables_md).strip()
    company = infer_company_tag(path.name, full_txt)
    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []

    if "5_6055159642542047335" in path.name or "technical placement paper" in full_txt.lower():
        # Technical Q&A pairs inside DOCX (questions ending in '?' OR imperative coding prompts)
        q_idx = 0
        for p_line in paras:
            line = clean_raw_text(p_line).strip()
            if len(line) < 20 or "placement paper 2011" in line.lower():
                continue
            q_idx += 1
            if "?" in line:
                parts = line.split("?", 1)
                q_text = parts[0].strip() + "?"
                ans_text = re.sub(r"^(?:Ans(?:wer)?\s*[:\-]\s*)", "", parts[1].strip(), flags=re.I)
            else:
                q_text = line
                ans_text = ""
            subj, top, sub = classify_subject_topic(q_text, "C C++ Pointers", path.name, "SHORT_ANSWER")
            questions.append(
                ExtractedQuestion(
                    questionNumberInSource=str(q_idx),
                    questionText=q_text,
                    questionType="CODING" if q_text.lower().startswith("write a program") else "SHORT_ANSWER",
                    subject=subj,
                    topic=top,
                    subtopic=sub,
                    companyTag=company,
                    sourceFilename=path.name,
                    sourcePageNumber=1,
                    answerText=ans_text or "Answer Not Available",
                    isAnswerAvailable=bool(ans_text),
                    explanationText=ans_text,
                    verificationStatus="VERIFIED",
                    contentHash=normalize_for_hash(q_text),
                )
            )
    elif len(full_txt) >= 120:
        subj, top, sub = ("Company Placement Patterns", f"{company} Exam Pattern & Guide", "Syllabus & Round Structure")
        if "lets code" in path.name.lower():
            subj, top, sub = ("HR & Managerial Interview Preparation", "Placement Resource Links & Preparation Notes", "Resource Index")
        materials.append(
            ExtractedLearningMaterial(
                title=f"{path.stem} — Reference Material",
                materialType="EXAM_PATTERN",
                subject=subj,
                topic=top,
                subtopic=sub,
                contentMarkdown=full_txt,
                tables=tables_json,
                sourceFilename=path.name,
                sourcePageNumber=1,
                verificationStatus="VERIFIED",
                contentHash=normalize_for_hash(full_txt[:400]),
            )
        )

    return questions, materials, 1


# ---------------------------------------------------------------------------
# Public Unified Extraction Pipeline
# ---------------------------------------------------------------------------

def extract_document(
    file_path: pathlib.Path,
    media_root: Optional[pathlib.Path] = None,
) -> Dict[str, Any]:
    raw_bytes = file_path.read_bytes()
    file_hash = hashlib.sha256(raw_bytes).hexdigest()
    ext = file_path.suffix.lower()
    company = infer_company_tag(file_path.name)
    source_slug = slugify(file_path.stem)

    questions: List[ExtractedQuestion] = []
    materials: List[ExtractedLearningMaterial] = []
    total_pages = 1
    pages_processed = 0

    if ext == ".docx":
        questions, materials, total_pages = _extract_docx_document(file_path, company)
        pages_processed = 1
        doc_type = "STUDY_MATERIAL" if materials and not questions else "INTERVIEW_QA"
    elif ext == ".pdf":
        doc = fitz.open(file_path)
        total_pages = len(doc)
        first_txt = (doc[0].get_text("text") or "") if total_pages > 0 else ""
        company = infer_company_tag(file_path.name, first_txt)
        page_media = extract_unique_page_images(doc, source_slug, media_root)

        page_texts: List[Tuple[int, str]] = []
        for idx, page in enumerate(doc):
            pnum = idx + 1
            raw_ptxt = page.get_text("text") or ""
            if len(raw_ptxt.strip()) < 30 and page_media.get(pnum):
                ocr_fallback = "\n".join(m.get("ocrText", "") for m in page_media[pnum] if m.get("ocrText"))
                if ocr_fallback:
                    raw_ptxt = f"{raw_ptxt}\n{ocr_fallback}".strip()
            page_texts.append((pnum, clean_raw_text(raw_ptxt, keep_math_glyphs=("quant" in file_path.name.lower()))))
            pages_processed += 1

        low_fn = file_path.name.lower()
        if "branch_wise_tcs" in low_fn:
            doc_type = "INTERVIEW_QA"
            questions, materials = _extract_tcs_branch_table_pdf(doc, file_path.name, company)
        elif "quant shortcuts" in low_fn:
            doc_type = "STUDY_MATERIAL"
            questions, materials = _extract_quant_shortcuts_pdf(page_texts, file_path.name)
        elif any(k in low_fn for k in ("top 30 hr", "top 100 java", "dbms", "oops")):
            doc_type = "INTERVIEW_QA"
            questions, materials = _extract_qa_guide_pdf(page_texts, page_media, file_path.name, company)
        elif any(k in low_fn for k in ("wipro nlth", "goldman sachs")):
            doc_type = "CODING_ROUND"
            questions, materials = _extract_coding_round_pdf(page_texts, page_media, file_path.name, company)
        elif "accenture.pdf" in low_fn:
            doc_type = "STUDY_MATERIAL"
            q_mcq, m_mcq = _extract_section_mcq_pdf(page_texts, page_media, file_path.name, company)
            # Also capture exam pattern overview from pages 1-2
            pattern_txt = "\n\n".join(t for p, t in page_texts[:2] if t).strip()
            if pattern_txt:
                m_mcq.insert(
                    0,
                    ExtractedLearningMaterial(
                        title="Accenture (AMCAT) Exam Pattern & Syllabus Overview",
                        materialType="EXAM_PATTERN",
                        subject="Company Placement Patterns",
                        topic="Accenture Exam Pattern & Syllabus",
                        subtopic="Section Breakdown",
                        contentMarkdown=pattern_txt,
                        sourceFilename=file_path.name,
                        sourcePageNumber=1,
                        verificationStatus="VERIFIED",
                        contentHash=normalize_for_hash(pattern_txt[:300]),
                    ),
                )
            questions, materials = q_mcq, m_mcq
        else:
            doc_type = "MCQ_PAPER"
            questions, materials = _extract_section_mcq_pdf(page_texts, page_media, file_path.name, company)
            # Extract opening testimonial / exam guide for Accenturer On-Campus material
            if "on-campus" in low_fn and len(page_texts) > 0:
                materials.insert(
                    0,
                    ExtractedLearningMaterial(
                        title="Accenture On-Campus Placement Experience & Pattern Notes",
                        materialType="NOTE",
                        subject="Company Placement Patterns",
                        topic="Accenture Exam Pattern & Syllabus",
                        subtopic="Candidate Experience Notes",
                        contentMarkdown=page_texts[0][1][:2200],
                        sourceFilename=file_path.name,
                        sourcePageNumber=1,
                        verificationStatus="VERIFIED",
                        contentHash=normalize_for_hash(page_texts[0][1][:300]),
                    ),
                )
        doc.close()
    else:
        raise ValueError(f"Unsupported placement file extension: {ext}")

    missing_ans = sum(1 for q in questions if not q.isAnswerAvailable)
    needs_fix = sum(1 for q in questions if q.verificationStatus == "NEEDS_VERIFICATION")
    verified_cnt = sum(1 for q in questions if q.verificationStatus == "VERIFIED")

    report = {
        "filename": file_path.name,
        "fileHash": file_hash,
        "fileSizeBytes": len(raw_bytes),
        "companyTag": company,
        "documentType": doc_type,
        "totalPages": total_pages,
        "pagesProcessed": pages_processed,
        "questionsIdentified": len(questions),
        "questionsDigitized": len(questions),
        "questionsVerified": verified_cnt,
        "questionsNeedingManualFix": needs_fix,
        "questionsMissingAnswer": missing_ans,
        "learningMaterialsCount": len(materials),
    }

    return {
        "report": report,
        "questions": [asdict(q) for q in questions],
        "learningMaterials": [asdict(m) for m in materials],
    }


def main():
    parser = argparse.ArgumentParser(description="Digitize Placement PDF/DOCX into structured JSON.")
    parser.add_argument("--file", help="Extract a single PDF/DOCX file (pilot or single upload mode)")
    parser.add_argument("--dir", help="Extract an entire directory of PDF/DOCX files")
    parser.add_argument("--media-dir", default="", help="Directory to store extracted non-watermark figures/images")
    parser.add_argument("--out", default="", help="Write JSON output to file instead of stdout")
    args = parser.parse_args()

    media_root = pathlib.Path(args.media_dir).resolve() if args.media_dir else None

    if args.file:
        result = extract_document(pathlib.Path(args.file), media_root)
    elif args.dir:
        root = pathlib.Path(args.dir)
        files = sorted(f for f in root.rglob("*") if f.is_file() and f.suffix.lower() in {".pdf", ".docx"})
        seen_file_hashes: Dict[str, str] = {}
        seen_q_hashes: Dict[str, str] = {}
        sources = []
        all_questions = []
        all_materials = []

        for f in files:
            res = extract_document(f, media_root)
            fhash = res["report"]["fileHash"]
            if fhash in seen_file_hashes:
                res["report"]["isDuplicateFile"] = True
                res["report"]["duplicateOfFile"] = seen_file_hashes[fhash]
                res["report"]["duplicateCount"] = len(res["questions"])
                sources.append(res["report"])
                continue
            seen_file_hashes[fhash] = f.name

            dup_cnt = 0
            for idx, q in enumerate(res["questions"]):
                qh = q["contentHash"]
                q["uniqueCode"] = f"PT-{slugify(res['report']['companyTag']).upper()[:4]}-{len(all_questions)+1:04d}"
                if qh and qh in seen_q_hashes:
                    q["isDuplicate"] = True
                    q["duplicateOfCode"] = seen_q_hashes[qh]
                    dup_cnt += 1
                else:
                    q["isDuplicate"] = False
                    if qh:
                        seen_q_hashes[qh] = q["uniqueCode"]
                all_questions.append(q)

            res["report"]["duplicateCount"] = dup_cnt
            sources.append(res["report"])
            all_materials.extend(res["learningMaterials"])

        result = {
            "summary": {
                "totalFiles": len(files),
                "uniqueFiles": len(seen_file_hashes),
                "totalQuestions": len(all_questions),
                "totalLearningMaterials": len(all_materials),
                "missingAnswers": sum(1 for q in all_questions if not q["isAnswerAvailable"]),
                "needsVerification": sum(1 for q in all_questions if q["verificationStatus"] == "NEEDS_VERIFICATION"),
                "duplicates": sum(1 for q in all_questions if q.get("isDuplicate")),
            },
            "sources": sources,
            "learningMaterials": all_materials,
            "questions": all_questions,
        }
    else:
        parser.error("Provide --file or --dir")
        return

    payload = json.dumps(result, indent=2, ensure_ascii=False)
    if args.out:
        out_p = pathlib.Path(args.out)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(payload, encoding="utf-8")
        print(f"Wrote digitized output to {out_p}")
    else:
        sys.stdout.buffer.write(payload.encode("utf-8"))


if __name__ == "__main__":
    main()
