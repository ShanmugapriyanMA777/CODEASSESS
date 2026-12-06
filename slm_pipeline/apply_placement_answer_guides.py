"""
Parses all unique Placement Preparation Answer Guide PDFs (Parts 1..20)
and merges every answer key, step-by-step explanation, and corrected
program solution cleanly and in strict sequential order into
backend/assets/placement_training/placement_corpus.json.
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import fitz  # PyMuPDF


ANSWER_GUIDE_DIR = Path(r"C:\Users\shaisty priya\Downloads\placement aner")
INPUT_CORPUS_JSON = Path(
    r"C:\Users\shaisty priya\.gemini\antigravity\brain\87d13cbd-1236-4cf6-8e6e-46b199d8e304\scratch\all_33_v2.json"
)
OUTPUT_CORPUS_JSON = Path(
    r"c:\Users\shaisty priya\Music\coding-assessment-platform\coding-assessment-platform\backend\assets\placement_training\placement_corpus.json"
)


NOISE_LINE_RE = re.compile(
    r"^(?:"
    r"Page\s+\d+|"
    r"Placement Preparation Answer Guide.*|"
    r"(?:Cognizant|Accenture|OOPs Technical|Wipro NLTH|HR Interview|DBMS Interview|Goldman Sachs).*Answer Guide\s*\|\s*Part\s*\d+|"
    r"End of Part\s+\d+.*|"
    r"(?:Important source(?:-quality)? corrections?|Source corrections?(?:\s+and\s+notes)?|Important (?:verification |C-language )?notes?|How to use this guide|Quick revision checklist|FAST REVISION.*|Interview Preparation Tips|Questions requiring source verification)\s*$"
    r")",
    re.I,
)


def norm_text(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\s]", " ", (s or "").lower())).strip()


def token_overlap(a: str, b: str) -> float:
    sa = {w for w in norm_text(a).split() if len(w) > 2}
    sb = {w for w in norm_text(b).split() if len(w) > 2}
    if not sa or not sb:
        return 0.0
    return len(sa & sb) / max(1, min(len(sa), len(sb)))


def clean_guide_lines(raw_text: str) -> List[str]:
    out: List[str] = []
    for ln in raw_text.splitlines():
        s = ln.strip()
        if not s:
            out.append("")
            continue
        if NOISE_LINE_RE.match(s):
            continue
        out.append(ln.rstrip())
    return out


def extract_option_and_clean_answer(raw_ans: str, explanation: str = "") -> Tuple[Optional[str], str, bool]:
    """
    Parses an answer headline like:
      'B – 839 (source answer)' -> ('B', 'B — 839', True)
      'Answer: (d) Rs. 35 lakhs.' -> ('D', 'D — Rs. 35 lakhs', True)
      'Correct answer: C — 3 years.' -> ('C', 'C — 3 years', True)
      'Source issue — no listed option matches. ... Answer: (c) Rs. 4.2 crores.' -> ('C', 'C — Rs. 4.2 crores', True)
      'Cannot be determined confidently from the extracted source.' -> (None, 'Answer Not Available', False)
    """
    ans_clean = re.sub(r"\s+", " ", (raw_ans or "").strip())
    exp_clean = re.sub(r"\s+", " ", (explanation or "").strip())
    combined = f"{ans_clean} {exp_clean}".strip()

    # Explicitly unresolvable items in the guides (puzzle cutoffs, corrupted logs, etc.)
    unsolved_head = re.search(
        r"^(?:Cannot (?:be )?(?:determine|solve)|Unsolved from|No clearly correct option|"
        r"Source (?:sequence is incomplete|expression is not sufficiently clear|alphametic is under-specified|"
        r"options are corrupted|formatting is)|The expression/options are corrupted)",
        ans_clean,
        re.I,
    )
    # Check if explanation/headline explicitly supplies a corrected Answer: (x) ... or Correct option: X
    m_corr = re.search(
        r"(?:Correct\s+(?:option|code|choice|answer)\s*[:\-]\s*\(?([A-Ea-e1-5])\)?(?:\s*[—–\-:]\s*([^\.;\n]+))?|"
        r"(?:^|\.\s+)Answer\s*:\s*\(?([A-Ea-e1-5])\)?\s*(?:[—–\-]\s*([^\.\n]+))?)",
        combined,
        re.I,
    )

    if unsolved_head and not m_corr:
        return None, "Answer Not Available", False

    # Direct prefix match like "Answer: A — Statement (1)..." or "B – About" or "Error: (B)." or "Likely intended: (b) ..."
    m_lead = re.match(
        r"^(?:Correct\s+answer\s*[:\-]\s*|Likely\s+intended\s*[:\-]\s*|Best\s+answer\s*[:\-]\s*|"
        r"Source\s+answer\s*[:\-]\s*|Answer\s*[:\-]\s*|Error\s*[:\-]\s*)?"
        r"\(?([A-Ea-e])\)?(?:\s*/\s*[A-Ea-e])?"
        r"(?:\s*[—–\-:]\s*(.+?)|\s+([^\(\s].+?))?\.?$",
        ans_clean,
        re.I,
    )

    # First check explicit override "Correct option: C, not B" or "Correct code: (C)"
    if m_corr:
        c_key = (m_corr.group(1) or m_corr.group(3) or "").upper()
        c_val = (m_corr.group(2) or m_corr.group(4) or "").strip(" .")
        if re.match(r"^[A-E]$", c_key):
            # Avoid picking note phrases like "C — not B" when C_val starts with "not "
            if c_val and re.match(r"^not\s+[A-E]\b", c_val, re.I):
                c_val = ""
            # Also reuse lead value if lead matches same key or had the real text (e.g. "28 m")
            if not c_val and m_lead and m_lead.group(1).upper() == c_key:
                c_val = (m_lead.group(2) or m_lead.group(3) or "").strip(" .")
            label = f"{c_key} — {c_val}" if c_val else c_key
            return c_key, label, True

    if m_lead:
        k = m_lead.group(1).upper()
        val = (m_lead.group(2) or m_lead.group(3) or "").strip(" .")
        val = re.sub(r"\s*\((?:source answer|printed key|as printed|best supported|closest option|wording caveat)\)\s*$", "", val, flags=re.I).strip()
        if val.lower() in ("source answer", "as printed"):
            val = ""
        return k, (f"{k} — {val}" if val else k), True

    # Numeric option like "x = 81 (option B)" or "22% (option 2)" or "Option C"
    m_opt_ref = re.search(r"\boption\s*([A-E1-5])\b", ans_clean, re.I)
    if m_opt_ref:
        raw_k = m_opt_ref.group(1).upper()
        key = chr(64 + int(raw_k)) if raw_k.isdigit() else raw_k
        cleaned = re.sub(r"\s*\(option\s*[A-E1-5]\)\s*", "", ans_clean, flags=re.I).strip(" .")
        return key, (f"{key} — {cleaned}" if cleaned and cleaned.lower() != key.lower() else key), True

    # Clean prose/value answer without letter option
    if ans_clean and not re.match(r"^(?:no (?:clearly )?correct option|cannot determine|unsolved)", ans_clean, re.I):
        return None, ans_clean.rstrip("."), True

    return None, "Answer Not Available", False


def load_unique_parts() -> Dict[int, Path]:
    seen: set[str] = set()
    parts: Dict[int, Path] = {}
    pdfs = sorted(ANSWER_GUIDE_DIR.glob("*.pdf"), key=lambda p: (len(p.name), p.name))
    for p in pdfs:
        m = re.search(r"Part_(\d+)", p.name)
        if not m:
            continue
        pno = int(m.group(1))
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        if h in seen:
            continue
        seen.add(h)
        parts[pno] = p
    return parts


def parse_table_part(pdf_path: Path) -> List[Dict[str, Any]]:
    doc = fitz.open(str(pdf_path))
    items: List[Dict[str, Any]] = []
    cur_sec = ""
    stop_notes = False

    for pg in doc:
        if stop_notes:
            break
        events: List[Tuple[float, str, Any]] = []
        for blk in pg.get_text("blocks"):
            txt = blk[4].strip()
            for ln in txt.splitlines():
                s = ln.strip()
                if re.match(r"^(?:SECTION|Section)\s+", s):
                    events.append((blk[1], "SEC", s))
                elif re.match(r"^Q\d+\s*[·\-]\s+.+", s) and len(txt) < 420:
                    events.append((blk[1], "BLK", txt))
                elif re.match(r"^(?:Important verification notes|Source accuracy notes|How to use this guide)", s, re.I):
                    events.append((blk[1], "STOP", s))
        for tab in pg.find_tables().tables:
            events.append((tab.bbox[1], "TAB", tab.extract()))

        events.sort(key=lambda e: e[0])
        for _, kind, val in events:
            if kind == "STOP":
                stop_notes = True
                break
            elif kind == "SEC":
                cur_sec = val
            elif kind == "BLK":
                lines = [l.strip() for l in val.splitlines() if l.strip()]
                if lines and re.match(r"^Q(\d+)\s*[·\-]", lines[0]):
                    qno = re.match(r"^Q(\d+)", lines[0]).group(1)
                    body = " ".join(lines[1:])
                    m_opt = re.search(r"\(option\s+([A-E])\)", body, re.I)
                    key = m_opt.group(1).upper() if m_opt else None
                    m_val = re.search(r"=\s*([^\.\n\(]+)\s*\(option", body, re.I)
                    ans_text = f"{key} — {m_val.group(1).strip()}" if (key and m_val) else (key or body[:100])
                    items.append({
                        "section": cur_sec,
                        "qnum": qno,
                        "title": lines[0],
                        "answerText": ans_text,
                        "correctOptionKey": key,
                        "isAnswerAvailable": True,
                        "explanationText": body,
                        "codeSnippet": None,
                    })
            elif kind == "TAB":
                for row in val:
                    c0 = (row[0] or "").strip()
                    c1 = re.sub(r"\s+", " ", (row[1] or "")).strip()
                    c2 = re.sub(r"\s+", " ", (row[2] or "")).strip() if len(row) > 2 else ""
                    if c0.isdigit():
                        k, atxt, avail = extract_option_and_clean_answer(c1, c2)
                        items.append({
                            "section": cur_sec,
                            "qnum": c0,
                            "title": "",
                            "answerText": atxt,
                            "correctOptionKey": k,
                            "isAnswerAvailable": avail,
                            "explanationText": c2,
                            "codeSnippet": None,
                        })
    doc.close()
    return items


def split_code_and_prose(lines: List[str]) -> Tuple[str, Optional[str]]:
    prose_lines: List[str] = []
    code_lines: List[str] = []
    in_code = False

    code_start_re = re.compile(
        r"^(?:#include\b|using namespace\b|int\s+\w+\s*\(|void\s+\w+\s*\(|bool\s+\w+\s*\(|long\s+|unsigned\s+|struct\s+|def\s+\w+\s*\(|SELECT\b|CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\b|size_t\b)"
    )
    prose_resume_re = re.compile(
        r"^(?:Complexity:|Example[s]?:|Expected output:|Calculation:|Important limitation:|Source correction|Problem \d+:)"
    )

    for ln in lines:
        s = ln.strip()
        if not s:
            if in_code:
                code_lines.append("")
            continue
        if in_code:
            if prose_resume_re.match(s):
                in_code = False
                prose_lines.append(s)
            else:
                code_lines.append(ln)
        else:
            if code_start_re.match(s):
                in_code = True
                code_lines.append(ln)
            else:
                prose_lines.append(s)

    code_str = "\n".join(code_lines).strip()
    prose_str = "\n".join(prose_lines).strip()
    return prose_str, (code_str if code_str else None)


def parse_block_guide(pdf_path: Path, part_no: int) -> List[Dict[str, Any]]:
    doc = fitz.open(str(pdf_path))
    pages_lines: List[str] = []
    for pno_idx, pg in enumerate(doc):
        if pno_idx == 0:
            continue  # Page 1 is cover sheet across Parts 7..20
        pages_lines.extend(clean_guide_lines(pg.get_text("text")))
    doc.close()

    sec_re = re.compile(
        r"^(?:SECTION\s+[IVX0-9]+.*|Section\s+\d+.*|Part\s+[A-Z]\s+[—–\-].*|Theory-Based DBMS Questions|SQL Query Practice|OOP Fundamentals|Language and Runtime Concepts|Arrays,\s+Structures.*|Programming Questions\s+[—–\-].*|30 Common HR Questions.*)$"
    )
    footer_stop_re = re.compile(
        r"^(?:Important source(?:\s+corrections)?|Important notes?|Source(?:-quality)?(?:\s+and\s+correction)?\s*notes?|"
        r"Source questions with caveats|Answer-key corrections|Corrections and source notes|"
        r"Source notes and corrections|FAST REVISION.*|Interview Preparation Tips|Important C-language notes)$",
        re.I,
    )

    # Item start patterns depend slightly on Part family
    if part_no in (10, 18):
        q_re = re.compile(r"^(\d{1,2})\.\s+([A-Z].+)$")
    elif part_no == 20:
        q_re = re.compile(r"^(\d{1,2})\.\s+([A-Z].+)$")
    elif part_no == 15:
        q_re = re.compile(
            r"^(?:(Warm-up\s+\d+)\.\s+(.+)|(\d{1,2})\.\s+(.+)|(Grammar\s+\d+|Fill blank\s+\d+|Passage\s+\d+|Word-number machine\s+\d+)\.\s+(.+)|([A-Z][a-zA-Z0-9\-\s]+puzzle\s*(?:—[^\.]+)?)\.\s+(.+))$"
        )
    else:
        q_re = re.compile(r"^Q\.?\s*(\d{1,3})\.\s*(.*)$")

    items: List[Dict[str, Any]] = []
    cur_sec = ""
    curr: Optional[Dict[str, Any]] = None

    def flush():
        nonlocal curr
        if not curr:
            return
        body_lines = curr["lines"]
        prose, code = split_code_and_prose(body_lines)
        headline = curr["head"].strip()

        # For Part 4, 10, 14, 17, 18, 19, 20: Q headline IS the prompt/title, prose IS explanation/answer!
        if part_no in (4, 10, 14, 17, 18, 19, 20):
            # Derive clean answer summary for Coding / Descriptive items
            if code:
                ans_text = prose.splitlines()[0][:240] if prose else f"Complete solution for {headline}"
                exp_text = prose
            else:
                ans_text = prose
                exp_text = prose
            items.append({
                "section": curr["section"],
                "qnum": curr["qnum"],
                "title": headline,
                "answerText": ans_text if ans_text else headline,
                "correctOptionKey": None,
                "isAnswerAvailable": bool(ans_text or code),
                "explanationText": exp_text,
                "codeSnippet": code,
            })
        else:
            k, atxt, avail = extract_option_and_clean_answer(headline, prose)
            items.append({
                "section": curr["section"],
                "qnum": curr["qnum"],
                "title": headline,
                "answerText": atxt,
                "correctOptionKey": k,
                "isAnswerAvailable": avail,
                "explanationText": prose,
                "codeSnippet": code,
            })
        curr = None

    for ln in pages_lines:
        s = ln.strip()
        if not s:
            continue
        if footer_stop_re.match(s):
            flush()
            break
        if sec_re.match(s):
            flush()
            cur_sec = s
            continue

        # Part 4 has headers like "Q1 · Security Key"
        if part_no == 4:
            m4 = re.match(r"^Q(\d{1,2})\s*[·\-]\s+(.+)$", s)
            if m4:
                flush()
                curr = {"section": cur_sec, "qnum": m4.group(1), "head": m4.group(2).strip(), "lines": []}
                continue

        # Part 15 special bullets
        if part_no == 15:
            m15 = q_re.match(s)
            if m15:
                flush()
                if m15.group(1):
                    qno = m15.group(1)
                    head = m15.group(2)
                elif m15.group(3):
                    qno = m15.group(3)
                    head = m15.group(4)
                elif m15.group(5):
                    qno = m15.group(5)
                    head = m15.group(6)
                else:
                    qno = m15.group(7)
                    head = m15.group(8)
                curr = {"section": cur_sec, "qnum": qno, "head": head, "lines": []}
                continue
        else:
            mq = q_re.match(s)
            if mq:
                flush()
                curr = {
                    "section": cur_sec,
                    "qnum": mq.group(1),
                    "head": mq.group(2).strip(),
                    "lines": [],
                }
                continue

        if curr is not None:
            curr["lines"].append(ln)

    flush()
    return items


def parse_part_3(pdf_path: Path) -> List[Dict[str, Any]]:
    # Hybrid: Section 1 is a Table (English 1..10); Section 2 (Quant 1..5) & Section 3 (Coding Q1..4) are Q blocks
    items = parse_table_part(pdf_path)
    doc = fitz.open(str(pdf_path))
    raw_tail: List[str] = []
    cur_sec = ""
    capture = False
    for pg in doc:
        for ln in clean_guide_lines(pg.get_text("text")):
            s = ln.strip()
            if re.match(r"^SECTION\s+[23]\b", s, re.I):
                capture = True
                cur_sec = s
                raw_tail.append(ln)
                continue
            if capture:
                raw_tail.append(ln)
    doc.close()

    curr: Optional[Dict[str, Any]] = None
    cur_sec = ""
    for ln in raw_tail:
        s = ln.strip()
        if not s:
            continue
        if re.match(r"^Quick revision checklist", s, re.I):
            break
        if re.match(r"^SECTION\s+[23]\b", s, re.I):
            if curr:
                items.append(curr)
                curr = None
            cur_sec = s
            continue
        mq = re.match(r"^(?:Coding\s+)?Q(\d+)\s*[·\-]\s*(.+)$", s)
        if mq:
            if curr:
                items.append(curr)
            curr = {
                "section": cur_sec,
                "qnum": mq.group(1),
                "title": mq.group(2).strip(),
                "lines": [],
            }
            continue
        if curr is not None:
            curr["lines"].append(ln)
    if curr:
        items.append(curr)

    final_items: List[Dict[str, Any]] = []
    for it in items:
        if "lines" not in it:
            final_items.append(it)
            continue
        prose, code = split_code_and_prose(it["lines"])
        if code:
            final_items.append({
                "section": it["section"],
                "qnum": it["qnum"],
                "title": it["title"],
                "answerText": f"C++17 Solution — {it['title']}",
                "correctOptionKey": None,
                "isAnswerAvailable": True,
                "explanationText": prose,
                "codeSnippet": code,
            })
        else:
            # Quant solution: look for "Answer: B – 69." or final "(A)" / "(C)" / "(D)" / "(B)"
            m_ans = re.search(r"Answer:\s*([A-E])\s*[—–\-]\s*([^\.\n]+)", prose, re.I)
            if m_ans:
                k = m_ans.group(1).upper()
                v = m_ans.group(2).strip()
                ans_text = f"{k} — {v}"
            else:
                m_tail = re.search(r"(?:^|[=\s])([A-Za-z0-9√.,₹Rs/\s]+)\s*\(([A-E])\)\.?\s*$", prose)
                if m_tail:
                    k = m_tail.group(2).upper()
                    v = m_tail.group(1).strip(" =")
                    ans_text = f"{k} — {v}" if v else k
                else:
                    k = None
                    ans_text = prose.splitlines()[-1] if prose else it["title"]
            final_items.append({
                "section": it["section"],
                "qnum": it["qnum"],
                "title": it["title"],
                "answerText": ans_text,
                "correctOptionKey": k,
                "isAnswerAvailable": bool(ans_text),
                "explanationText": prose,
                "codeSnippet": None,
            })
    return final_items


def sync_question_with_guide(q: Dict[str, Any], g: Dict[str, Any]) -> bool:
    """Applies a parsed Answer Guide entry cleanly to a CorpusQuestion dict."""
    changed = False
    options = q.get("options") or []
    g_key = g.get("correctOptionKey")
    g_ans = (g.get("answerText") or "").strip()
    g_exp = (g.get("explanationText") or "").strip()
    g_code = g.get("codeSnippet")
    g_avail = bool(g.get("isAnswerAvailable"))

    # Option key alignment against actual options on the question
    final_key = g_key
    if options and g_avail:
        val_part = ""
        if "—" in g_ans:
            val_part = g_ans.split("—", 1)[1].strip()
        elif "–" in g_ans:
            val_part = g_ans.split("–", 1)[1].strip()
        if val_part:
            nv = norm_text(val_part)
            matching_keys = []
            for o in options:
                no = norm_text(o.get("optionText", ""))
                if nv and no and (nv == no or nv in no or no in nv):
                    matching_keys.append(str(o.get("optionKey", "")).upper())
            if len(matching_keys) == 1:
                final_key = matching_keys[0]

    if g_avail:
        if options and final_key:
            matched_opt = next((o for o in options if str(o.get("optionKey", "")).upper() == final_key), None)
            if matched_opt:
                for o in options:
                    o["isCorrect"] = str(o.get("optionKey", "")).upper() == final_key
                q["correctOptionKey"] = final_key
                opt_txt = matched_opt.get("optionText", "").strip()
                q["answerText"] = f"{final_key}. {opt_txt}" if opt_txt else g_ans
            else:
                q["correctOptionKey"] = final_key
                q["answerText"] = g_ans
        else:
            q["answerText"] = g_ans
            if final_key:
                q["correctOptionKey"] = final_key
        q["isAnswerAvailable"] = True
        changed = True
    else:
        # Unresolved by source — still attach guide's diagnostic explanation without fabricating an answer!
        if not q.get("isAnswerAvailable"):
            q["answerText"] = "Answer Not Available"

    if g_exp:
        prev_exp = (q.get("explanationText") or "").strip()
        if len(g_exp) >= 12 and (not prev_exp or len(g_exp) > len(prev_exp) * 0.6):
            q["explanationText"] = g_exp
            changed = True

    if g_code:
        q["codeSnippet"] = g_code
        changed = True

    if q.get("isAnswerAvailable") and q.get("verificationStatus") == "NEEDS_VERIFICATION":
        q["verificationStatus"] = "VERIFIED"
        q["verificationNotes"] = ""

    return changed


def apply_all_guides() -> None:
    parts = load_unique_parts()
    print(f"Loaded {len(parts)} unique Answer Guide PDFs (Parts: {sorted(parts.keys())})")

    corpus = json.loads(INPUT_CORPUS_JSON.read_text(encoding="utf-8"))
    questions: List[Dict[str, Any]] = corpus["questions"]

    # Group by sourceFilename preserving exact extraction sequence
    by_src: Dict[str, List[Dict[str, Any]]] = {}
    for q in questions:
        by_src.setdefault(q["sourceFilename"], []).append(q)

    # Parse every Part cleanly
    parsed: Dict[int, List[Dict[str, Any]]] = {}
    for pno, ppath in sorted(parts.items()):
        if pno in (1, 2, 5, 6):
            parsed[pno] = parse_table_part(ppath)
        elif pno == 3:
            parsed[pno] = parse_part_3(ppath)
        else:
            parsed[pno] = parse_block_guide(ppath, pno)
        print(f"  Parsed Part {pno:02d} ({ppath.name}): {len(parsed[pno])} Q&A entries")

    match_stats: Dict[str, int] = {}

    def map_simple_by_qnum(filename: str, entries: List[Dict[str, Any]], start_idx: int = 0, end_idx: Optional[int] = None) -> int:
        qs = by_src.get(filename, [])
        sub = qs[start_idx:end_idx] if end_idx is not None else qs[start_idx:]
        emap = {str(e["qnum"]): e for e in entries if str(e["qnum"]).isdigit()}
        applied = 0
        for q in sub:
            qn = str(q.get("questionNumberInSource") or "")
            if qn in emap:
                if sync_question_with_guide(q, emap[qn]):
                    applied += 1
        match_stats[filename] = match_stats.get(filename, 0) + applied
        return applied

    # 1. Single-section / sequential Q1..QN papers
    map_simple_by_qnum("5_6055506645834793151.pdf", parsed[11])
    map_simple_by_qnum("5_6055159642542047333.pdf", parsed[12])
    map_simple_by_qnum("5_6055159642542047334.pdf", parsed[13])
    map_simple_by_qnum("5_6055506645834793155.pdf", parsed[9])
    map_simple_by_qnum("Accenture paper.pdf", parsed[1])
    map_simple_by_qnum("Accenture paper.pdf", parsed[9])  # Fills Q36..55 + verifies 1..35 cleanly
    # Fix Accenture Q28 where options are 25/43/44/45 ('C' == 44) across IDC variants
    for fn in ["Accenture paper.pdf", "5_6055159642542047334.pdf", "5_6055506645834793155.pdf"]:
        for q in by_src.get(fn, []):
            if str(q.get("questionNumberInSource")) == "28":
                sync_question_with_guide(q, next(e for e in parsed[13] if str(e["qnum"]) == "28"))

    map_simple_by_qnum("5_6055159642542047335.docx", parsed[14])
    map_simple_by_qnum("5_6226494280345583908.pdf", parsed[16])
    map_simple_by_qnum("Goldman Sachs Coding Round - 28th June 2021 .pdf", parsed[10])
    map_simple_by_qnum("OOPs Concept Technical Round CheatBook.pdf", parsed[17])
    map_simple_by_qnum("Top 30 HR Round Questions and Perfect Answers.pdf", parsed[19])
    map_simple_by_qnum("INFOSYS EXAM PAPER - 12th July 2021.pdf", parsed[6])
    map_simple_by_qnum("COGNIZANT ON-CAMPUS EXAM PAPER – 20th June 2021.pdf", parsed[7])

    # 2. Part 2 -> TCS NQT 13 Sept 2021 [Slot 1] (Sec 1 Numerical = Q0..25; Sec 2 Verbal = Q26..49)
    nqt_sec1 = [e for e in parsed[2] if "NUMERICAL" in e["section"].upper()]
    nqt_sec2 = [e for e in parsed[2] if "VERBAL" in e["section"].upper()]
    map_simple_by_qnum("TCS NQT Solved Paper - 13th Sept 2021 [Slot 1].pdf", nqt_sec1, 0, 26)
    map_simple_by_qnum("TCS NQT Solved Paper - 13th Sept 2021 [Slot 1].pdf", nqt_sec2, 26, 50)

    # 3. Part 3 -> TCS Digital Solved Question Paper (Eng [0..10], Quant [10..15], Coding [15..18])
    td_eng = [e for e in parsed[3] if "ENGLISH" in e["section"].upper()]
    td_qnt = [e for e in parsed[3] if "QUANT" in e["section"].upper()]
    td_cod = [e for e in parsed[3] if "CODING" in e["section"].upper()]
    map_simple_by_qnum("TCS Digital Solved Question Paper.pdf", td_eng, 0, 10)
    map_simple_by_qnum("TCS Digital Solved Question Paper.pdf", td_qnt, 10, 16)
    td_qs = by_src.get("TCS Digital Solved Question Paper.pdf", [])[15:]
    for q in td_qs:
        best_e = max(td_cod, key=lambda e: token_overlap(q["questionText"], f"{e['title']} {e['explanationText']}"), default=None)
        if best_e and token_overlap(q["questionText"], f"{best_e['title']} {best_e['explanationText']}") >= 0.2:
            if sync_question_with_guide(q, best_e):
                match_stats["TCS Digital Solved Question Paper.pdf"] = match_stats.get("TCS Digital Solved Question Paper.pdf", 0) + 1

    # 4. Part 5 -> Infosys Placement Paper (Sec I: indices 0..9, Sec II: indices 9..18, Sec III: indices 18..)
    inf_s1 = [e for e in parsed[5] if "SECTION I " in e["section"].upper() or e["section"].upper().endswith("THINKING")]
    inf_s2 = [e for e in parsed[5] if "SECTION II " in e["section"].upper()]
    inf_s3 = [e for e in parsed[5] if "SECTION III" in e["section"].upper()]
    map_simple_by_qnum("Infosys Placement Paper.pdf", inf_s1, 0, 9)
    map_simple_by_qnum("Infosys Placement Paper.pdf", inf_s2, 9, 18)
    map_simple_by_qnum("Infosys Placement Paper.pdf", inf_s3, 18, None)

    # 5. Part 8 -> Cognizant Placement Paper (Part A: [0..29], Part B: [29..44], Part C: [44..])
    cog_a = [e for e in parsed[8] if e["section"].startswith("Part A")]
    cog_b = [e for e in parsed[8] if e["section"].startswith("Part B")]
    cog_c = [e for e in parsed[8] if e["section"].startswith("Part C")]
    cog_qs = by_src.get("Cognizant Placement Paper.pdf", [])
    split_b = next((i for i, q in enumerate(cog_qs) if "VERVE : ENTHUSIASM" in q.get("questionText", "")), 29)
    split_c = next((i for i, q in enumerate(cog_qs) if "hardships" in q.get("questionText", "")), 44)
    map_simple_by_qnum("Cognizant Placement Paper.pdf", cog_a, 0, split_b)
    map_simple_by_qnum("Cognizant Placement Paper.pdf", cog_b, split_b, split_c)
    map_simple_by_qnum("Cognizant Placement Paper.pdf", cog_c, split_c, None)

    # 6. Part 4 & Part 18 -> Wipro NLTH (All Coding, Morning Slot, Afternoon Slot)
    p4_s1 = [e for e in parsed[4] if "ALL CODING" in e["section"].upper()]
    p4_s2 = [e for e in parsed[4] if "MORNING" in e["section"].upper()]
    p4_s3 = [e for e in parsed[4] if "AFTERNOON" in e["section"].upper()]
    map_simple_by_qnum("Wipro NLTH All Coding Answers 29th Jan.pdf", p4_s1, 0, 10)
    # Also match afternoon/morning problem names onto Q11..28 of All Coding if present!
    all_wipro_entries = p4_s1 + parsed[18] + p4_s3
    for q in by_src.get("Wipro NLTH All Coding Answers 29th Jan.pdf", [])[10:]:
        title_ln = (q.get("questionText") or "").splitlines()[0]
        best = max(all_wipro_entries, key=lambda e: token_overlap(title_ln, e["title"]), default=None)
        if best and token_overlap(title_ln, best["title"]) >= 0.45:
            if sync_question_with_guide(q, best):
                match_stats["Wipro NLTH All Coding Answers 29th Jan.pdf"] += 1

    map_simple_by_qnum("WIPRO NLTH CODING ANSWERS – 29TH JAN MORNING SLOT.pdf", p4_s2)
    map_simple_by_qnum("WIPRO NLTH CODING ANSWERS – 29TH JAN MORNING SLOT.pdf", parsed[18])  # richer malloc C code!
    map_simple_by_qnum("WIPRO NLTH CODING ANSWERS – 29TH JAN AFTERNOON SLOT.pdf", p4_s3)

    # 7. Part 15 -> Accenture.pdf (Warm-up 1..6 + Part A + Part B + Part C + Part D)
    acc_qs = by_src.get("Accenture.pdf", [])
    p15_warm = [e for e in parsed[15] if str(e["qnum"]).startswith("Warm-up")]
    p15_pa = [e for e in parsed[15] if "Part A" in e["section"] and str(e["qnum"]).isdigit()]
    p15_pb = [e for e in parsed[15] if "Part B" in e["section"] and str(e["qnum"]).isdigit()]
    p15_pc = [e for e in parsed[15] if "Part C" in e["section"] and str(e["qnum"]).isdigit()]
    p15_rest = [e for e in parsed[15] if not str(e["qnum"]).isdigit() and not str(e["qnum"]).startswith("Warm-up")]
    for idx_w, e in enumerate(p15_warm):
        if idx_w < len(acc_qs):
            sync_question_with_guide(acc_qs[idx_w], e)
            match_stats["Accenture.pdf"] = match_stats.get("Accenture.pdf", 0) + 1
    pa_map = {str(e["qnum"]): e for e in p15_pa}
    pb_map = {str(e["qnum"]): e for e in p15_pb}
    pc_map = {str(e["qnum"]): e for e in p15_pc}
    for q in acc_qs[6:]:
        qn = str(q.get("questionNumberInSource") or "")
        qt = q.get("questionText", "")
        if "log" in qt.lower() and qn in pa_map:
            sync_question_with_guide(q, pa_map[qn])
            match_stats["Accenture.pdf"] += 1
        elif qn in pb_map and q.get("sourcePageNumber", 99) <= 6:
            sync_question_with_guide(q, pb_map[qn])
            match_stats["Accenture.pdf"] += 1
        elif qn in pc_map:
            sync_question_with_guide(q, pc_map[qn])
            match_stats["Accenture.pdf"] += 1
        else:
            best = max(p15_rest, key=lambda e: token_overlap(qt, f"{e['title']} {e['explanationText']}"), default=None)
            if best and token_overlap(qt, f"{best['title']} {best['explanationText']}") >= 0.28:
                sync_question_with_guide(q, best)
                match_stats["Accenture.pdf"] += 1

    # 8. Part 20 -> Most Asked DBMS Interview Qns & Ans.pdf (match by text similarity!)
    dbms_qs = by_src.get("Most Asked DBMS Interview Qns & Ans.pdf", [])
    for q in dbms_qs:
        best = max(parsed[20], key=lambda e: token_overlap(q["questionText"], e["title"]), default=None)
        if best and token_overlap(q["questionText"], best["title"]) >= 0.35:
            sync_question_with_guide(q, best)
            match_stats["Most Asked DBMS Interview Qns & Ans.pdf"] = match_stats.get("Most Asked DBMS Interview Qns & Ans.pdf", 0) + 1

    # Also upgrade duplicate copies if their canonical source got solved? Keep duplicates flagged isDuplicate=True
    # Order questions strictly by (sourceFilename, extraction order) and assign explicit integer orderIndex = 1..N per file
    ordered_questions: List[Dict[str, Any]] = []
    for s in corpus["sources"]:
        fn = s["filename"]
        sqs = by_src.get(fn, [])
        for seq_i, q in enumerate(sqs, 1):
            q["orderIndex"] = seq_i
            ordered_questions.append(q)

        s["questionsDigitized"] = len(sqs)
        s["questionsVerified"] = sum(1 for q in sqs if q.get("verificationStatus") == "VERIFIED")
        s["questionsNeedingManualFix"] = sum(1 for q in sqs if q.get("verificationStatus") == "NEEDS_VERIFICATION")
        s["questionsMissingAnswer"] = sum(1 for q in sqs if not q.get("isAnswerAvailable"))
        s["duplicateCount"] = sum(1 for q in sqs if q.get("isDuplicate"))

    corpus["questions"] = ordered_questions
    corpus["summary"] = {
        "totalFiles": len(corpus["sources"]),
        "uniqueFiles": len({s["fileHash"] for s in corpus["sources"]}),
        "totalQuestions": len(ordered_questions),
        "totalLearningMaterials": len(corpus.get("learningMaterials", [])),
        "missingAnswers": sum(1 for q in ordered_questions if not q.get("isAnswerAvailable")),
        "withAnswers": sum(1 for q in ordered_questions if q.get("isAnswerAvailable")),
        "needsVerification": sum(1 for q in ordered_questions if q.get("verificationStatus") == "NEEDS_VERIFICATION"),
        "duplicates": sum(1 for q in ordered_questions if q.get("isDuplicate")),
    }

    OUTPUT_CORPUS_JSON.write_text(json.dumps(corpus, indent=2, ensure_ascii=False), encoding="utf-8")
    print("\n=== ANSWER GUIDE MERGE SUMMARY ===")
    for fn, cnt in sorted(match_stats.items()):
        sqs = by_src.get(fn, [])
        solved = sum(1 for q in sqs if q.get("isAnswerAvailable"))
        print(f"  {fn}: updated={cnt}/{len(sqs)}, nowAnswered={solved}/{len(sqs)}")
    print("FINAL CORPUS SUMMARY:", json.dumps(corpus["summary"], indent=2))


if __name__ == "__main__":
    apply_all_guides()
