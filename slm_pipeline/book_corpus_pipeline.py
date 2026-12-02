"""
Book Corpus Distillation, Book-Trained SFT Builder & CPU ML Trainer for CodeAssess-SLM & RAG.

Ingests extracted pages from the 3 reference textbooks:
  1. R.S. Aggarwal — Quantitative Aptitude for Competitive Examinations (961 pp)
  2. R.S. Aggarwal — A Modern Approach to Verbal & Non-Verbal Reasoning (1,171 pp)
  3. S.P. Bakshi — Objective General English (739 OCR pp)

Produces:
  1. Compact, clean, noise-filtered Textbook Knowledge Packs in `backend/assets/knowledge/`:
     - `book_quant_agg_rag.json`
     - `book_reasoning_agg_rag.json`
     - `book_english_bakshi_rag.json`
  2. Zero-leakage, deduplicated Book + Platform ChatML Instruction Corpus in:
     `slm_pipeline/processed/book_master_sft/{train,validation,test}.jsonl`
  3. Real CPU-trained Lightweight Retrieval & Routing Models saved in `slm_engine/data/`:
     - `book_lsi_256.npz` (TF-IDF + TruncatedSVD 256-d semantic projection learned from all books + coding)
     - `intent_classifier.npz` (TF-IDF + LogisticRegression 13-intent disambiguator)
  4. Honest measured report in `slm_pipeline/reports/BOOK_CORPUS_REPORT.md` & `book_training_report.json`.
"""

from __future__ import annotations

import collections
import datetime
import json
import pathlib
import random
import re
import sys
from typing import Any, Dict, List, Tuple

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT_DIR / "slm_pipeline") not in sys.path:
    sys.path.insert(0, str(ROOT_DIR / "slm_pipeline"))

from dataset_pipeline import (  # noqa: E402
    check_split_leakage,
    enrich_week5_schema,
    group_stratified_split,
    normalize_prompt,
    write_jsonl,
)

RAW_BOOKS_DIR = ROOT_DIR / "slm_pipeline" / "books_raw"
KNOWLEDGE_OUT_DIR = ROOT_DIR / "backend" / "assets" / "knowledge"
CURATED_5K_DIR = ROOT_DIR / "slm_pipeline" / "processed" / "curated_5k"
BOOK_SFT_OUT_DIR = ROOT_DIR / "slm_pipeline" / "processed" / "book_master_sft"
SLM_DATA_DIR = ROOT_DIR / "slm_engine" / "data"
REPORTS_DIR = ROOT_DIR / "slm_pipeline" / "reports"

SYSTEM_PROMPT = (
    "You are CodeAssess AI, a specialized programming, aptitude, logical reasoning, and English grammar tutor. "
    "Explain concepts clearly step-by-step, cite verified formulas or grammar rules, verify math accurately, "
    "state time/space complexity for code, and never invent unverified facts."
)

# Verified Bakshi exact PDF page chapters (from OCR chapter header scan)
EXACT_BAKSHI_CHAPTERS: List[Tuple[int, int, str, str]] = [
    (5, 21, "Unit I", "The Function of Tenses"),
    (22, 31, "Unit I", "Voice (Active & Passive)"),
    (32, 41, "Unit I", "Modals"),
    (42, 49, "Unit I", "Answers & Review (Tenses, Voice, Modals)"),
    (50, 62, "Unit II", "Kinds of Sentences & Clauses"),
    (63, 70, "Unit II", "Clause Analysis"),
    (71, 84, "Unit II", "Non-finite Verbs (Infinitives, Gerunds, Participles)"),
    (85, 110, "Unit II", "Verbs & Revision Exercises"),
    (111, 121, "Unit II", "Answers & Review (Clauses, Non-Finites, Verbs)"),
    (122, 132, "Unit III", "Articles"),
    (133, 140, "Unit III", "Nouns"),
    (141, 154, "Unit III", "Pronouns"),
    (155, 159, "Unit III", "Answers & Review (Articles, Nouns, Pronouns)"),
    (160, 168, "Unit IV", "Adjectives"),
    (169, 175, "Unit IV", "Adverbs"),
    (176, 211, "Unit IV", "Prepositions"),
    (212, 217, "Unit IV", "Answers & Review (Adjectives, Adverbs, Prepositions)"),
    (218, 231, "Unit V", "Phrasal Verbs"),
    (232, 277, "Unit V", "Idioms and Phrases"),
    (278, 279, "Unit V", "Answers (Phrasal Verbs & Idioms)"),
    (280, 301, "Unit VI", "Spotting Errors"),
    (302, 337, "Unit VI", "Sentence Improvement"),
    (338, 349, "Unit VI", "Selecting the Correct Sentences"),
    (350, 357, "Unit VI", "Answers (Unit VI)"),
    (358, 376, "Part B", "Paronyms and Homonyms"),
    (377, 396, "Part B", "One Word Substitutions"),
    (397, 459, "Part B", "Words with Meanings"),
    (460, 532, "Part B", "Synonyms and Antonyms"),
    (533, 537, "Part B", "Foreign Words and Expressions"),
    (538, 554, "Part B", "Sentence Completion"),
    (555, 567, "Part B", "Cloze Test"),
    (568, 572, "Part B", "Answers (Part B)"),
    (573, 593, "Part C", "Sequence of Sentences (Para-Jumbles)"),
    (594, 621, "Part C", "Objective Comprehension"),
    (622, 624, "Part C", "Answers (Part C)"),
    (625, 638, "Part D", "Narration (Direct & Indirect Speech)"),
    (639, 661, "Part D", "Synthesis of Sentences"),
    (662, 688, "Part D", "Transformation of Sentences"),
    (689, 739, "Part D", "Punctuation, Spelling Rules & Contractions"),
]


def _bakshi_meta(pno: int) -> Tuple[str, str]:
    for lo, hi, unit, ch in EXACT_BAKSHI_CHAPTERS:
        if lo <= pno <= hi:
            return unit, ch
    return "Front Matter", "Preface & Contents"


def _strip_pdf_math_noise(text: str) -> str:
    # Remove giant PDF stretchy parenthesis glyphs & running watermarks
    txt = re.sub(r"[\uf8eb-\uf8fe\u239b-\u23b1]", "", text or "")
    txt = re.sub(r"(?im)^office\s+365\s+off.*$", "", txt)
    txt = re.sub(r"(?im)^copyrighted\s+material.*$", "", txt)
    txt = re.sub(r"(?im)^object[ivwe]+\s+general\s+english.*$", "", txt)
    txt = re.sub(r"(?im)^\s*\d{1,4}\s+quantitative\s+aptitude\s*$", "", txt)
    txt = re.sub(r"(?im)^\s*quantitative\s+aptitude\s+\d{1,4}\s*$", "", txt)
    # Collapse vertical single-token math line wraps (lines <= 3 chars stacked 3+ times) while preserving prose
    lines = txt.splitlines()
    out_lines: List[str] = []
    short_buf: List[str] = []
    for raw_ln in lines:
        s = raw_ln.strip()
        if not s:
            if short_buf:
                out_lines.append(" ".join(short_buf))
                short_buf = []
            continue
        if len(s) <= 3 and not re.match(r"^(?:Ex\.|Sol|No\.|\d+\.)", s):
            short_buf.append(s)
            if len(short_buf) >= 10:
                out_lines.append(" ".join(short_buf))
                short_buf = []
        else:
            if short_buf:
                out_lines.append(" ".join(short_buf))
                short_buf = []
            out_lines.append(s)
    if short_buf:
        out_lines.append(" ".join(short_buf))
    cleaned = "\n".join(out_lines)
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    return cleaned.strip()


def _clean_bakshi_text(text: str) -> str:
    txt = _strip_pdf_math_noise(text)
    replacements = [
        (r"\bfom\b", "form"),
        (r"\bnere are\b", "There are"),
        (r"\bvshat\b", "What"),
        (r"\bBhat\b", "What"),
        (r"\bmrat\b", "What"),
        (r"\bnapter\b", "Chapter"),
        (r"\bøapter\b", "Chapter"),
        (r"\bOrdtnary\b", "Ordinary"),
        (r"\bAuxilary\b", "Auxiliary"),
        (r"\bauth'\b", "truth'"),
        (r"\boccassionally\b", "occasionally"),
        (r"\be\. g\.\b", "e.g."),
    ]
    for pat, rep in replacements:
        txt = re.sub(pat, rep, txt)
    # Remove isolated page numbers on first/last line
    lines = [ln for ln in txt.splitlines() if not re.fullmatch(r"\d{1,3}", ln.strip())]
    return "\n".join(lines).strip()


def _is_answer_key_only(text: str) -> bool:
    """Detect raw MCQ answer-key dumps like '1. (a) 2. (c) 3. (d) ...'."""
    ans_pairs = re.findall(r"\b\d{1,3}\s*\.\s*\([a-e]\)", text.lower())
    words = len(re.findall(r"[a-z]{4,}", text.lower()))
    return len(ans_pairs) >= 10 and words < len(ans_pairs) * 3


def _good_prose_ratio(text: str) -> float:
    words = re.findall(r"[A-Za-z0-9]+", text)
    if not words:
        return 0.0
    normal_words = sum(1 for w in words if len(w) >= 2 and not re.search(r"[^a-zA-Z0-9]", w))
    return normal_words / len(words)


# ─── 1. Distill Compact RAG Knowledge Packs ───────────────────────────────────

def distill_quant_book() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    pages = [json.loads(l) for l in (RAW_BOOKS_DIR / "quant_pages.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    by_chapter: Dict[str, List[Dict[str, Any]]] = collections.OrderedDict()
    for row in pages:
        if row["page"] < 12:
            continue
        by_chapter.setdefault(row["chapter"], []).append(row)

    rag_docs: List[Dict[str, Any]] = []
    sft_rows: List[Dict[str, Any]] = []
    seen_q: set[str] = set()

    for ch_title, ch_pages in by_chapter.items():
        theory_blocks: List[str] = []
        solved_blocks: List[str] = []
        cat = ch_pages[0]["category"]

        for p in ch_pages:
            cleaned = _strip_pdf_math_noise(p["text"])
            if not cleaned or _is_answer_key_only(cleaned):
                continue

            # Extract IMPORTANT FACTS AND FORMULAE / FUNDAMENTAL CONCEPTS section cleanly
            if "IMPORTANT FACTS AND FORMULAE" in cleaned or "FUNDAMENTAL CONCEPTS" in cleaned:
                part = re.split(r"\bSOLVED EXAMPLES\b|\bILLUSTRATIVE EXAMPLES\b|\bEXERCISE\b", cleaned, maxsplit=1)[0]
                if len(part) >= 120:
                    theory_blocks.append(f"[Book p.{p['page']}] {part[:3500]}")

            # Extract Ex. N ... Sol. ... pairs
            for m in re.finditer(
                r"(?:^|\n)Ex\.\s*(\d*)\s*\.?\s*(.+?)\nSol\.\s*(.+?)(?=(?:\nEx\.|\nEXERCISE|\nDIRECTIONS|\Z))",
                cleaned,
                flags=re.DOTALL,
            ):
                ex_q = re.sub(r"\s+", " ", m.group(2)).strip()
                ex_sol = re.sub(r"\s+", " ", m.group(3)).strip()
                if 28 <= len(ex_q) <= 450 and 20 <= len(ex_sol) <= 900 and _good_prose_ratio(ex_q) >= 0.72:
                    q_norm = normalize_prompt(ex_q)
                    if q_norm not in seen_q:
                        seen_q.add(q_norm)
                        solved_blocks.append(f"- **Example (p.{p['page']}):** {ex_q}\n  - **Solution:** {ex_sol}")
                        sft_rows.append({
                            "domain": "aptitude",
                            "category": "data_interpretation" if cat == "Data Interpretation" else "quantitative_aptitude",
                            "topic": re.sub(r"^\d+\s+", "", ch_title),
                            "difficulty": "intermediate",
                            "task_type": "textbook_solved_example",
                            "question": ex_q,
                            "answer": f"### Step-by-Step Solution ({ch_title})\n\n{ex_sol}\n\n*Reference: R.S. Aggarwal, {ch_title} (p.{p['page']}).*",
                            "explanation": ex_sol,
                            "source": "rs_aggarwal_quantitative_aptitude",
                        })

        # Build Theory + Concept RAG Doc for Chapter
        if theory_blocks or solved_blocks:
            ch_clean = re.sub(r"^\d+\s+", "", ch_title)
            sections: List[str] = [f"# {ch_clean} — R.S. Aggarwal Quantitative Reference"]
            if theory_blocks:
                sections.append("## Core Concepts & Important Formulae\n" + "\n\n".join(theory_blocks[:4])[:6000])
            if solved_blocks:
                sections.append("## Selected Solved Examples\n" + "\n\n".join(solved_blocks[:14])[:6500])

            rag_docs.append({
                "title": f"Book Reference (R.S. Aggarwal Quant): {ch_clean}",
                "category": cat,
                "subCategory": ch_clean,
                "difficulty": "Intermediate",
                "sourceType": "TEXTBOOK",
                "source": "R.S. Aggarwal — Quantitative Aptitude",
                "markdown": "\n\n".join(sections),
            })

            # Also emit a Theory/Formula summary Q&A row per chapter into SFT
            if theory_blocks:
                q_theo = f"Summarize the key concepts and formulas for {ch_clean} in Quantitative Aptitude."
                ans_theo = f"### Key Concepts & Formulae — {ch_clean}\n\n" + "\n\n".join(theory_blocks[:2])[:2000]
                sft_rows.append({
                    "domain": "aptitude",
                    "category": "data_interpretation" if cat == "Data Interpretation" else "quantitative_aptitude",
                    "topic": ch_clean,
                    "difficulty": "beginner",
                    "task_type": "concept_explanation",
                    "question": q_theo,
                    "answer": ans_theo,
                    "explanation": ans_theo[:300],
                    "source": "rs_aggarwal_quantitative_aptitude",
                })

    return rag_docs, sft_rows


def distill_reasoning_book() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    pages = [json.loads(l) for l in (RAW_BOOKS_DIR / "reasoning_pages.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    by_chapter: Dict[str, List[Dict[str, Any]]] = collections.OrderedDict()
    for row in pages:
        if row["page"] < 17 or "Non-Verbal" in row["section"]:
            continue
        by_chapter.setdefault(row["chapter"], []).append(row)

    rag_docs: List[Dict[str, Any]] = []
    sft_rows: List[Dict[str, Any]] = []
    seen_q: set[str] = set()

    for ch_title, ch_pages in by_chapter.items():
        ch_clean = re.sub(r"^\d+\s+", "", ch_title)
        intro_blocks: List[str] = []
        solved_blocks: List[str] = []

        for idx, p in enumerate(ch_pages):
            txt = _strip_pdf_math_noise(p["text"])
            if not txt or _is_answer_key_only(txt):
                continue

            # Capture opening concept/rules pages of each chapter (first 3 pages)
            if idx < 3 and len(txt) >= 180 and _good_prose_ratio(txt) >= 0.72:
                intro_blocks.append(f"[Book p.{p['page']}] {txt[:2800]}")

            # Extract "Ex." solved examples
            for m in re.finditer(
                r"(?:^|\n)Ex\.\s*\d*\.?\s*(.+?)(?=(?:\nEx\.|\nEXERCISE|\Z))",
                txt,
                flags=re.DOTALL,
            ):
                block = re.sub(r"\s+", " ", m.group(1)).strip()
                if 45 <= len(block) <= 700 and _good_prose_ratio(block) >= 0.75:
                    solved_blocks.append(f"- **Worked Example (p.{p['page']}):** {block}")
                    # Split question & explanation if "Sol." exists
                    if "Sol." in block:
                        q_part, a_part = block.split("Sol.", 1)
                        q_part, a_part = q_part.strip(), a_part.strip()
                        qn = normalize_prompt(q_part)
                        if len(q_part) >= 25 and len(a_part) >= 15 and qn not in seen_q:
                            seen_q.add(qn)
                            sft_rows.append({
                                "domain": "aptitude",
                                "category": "logical_reasoning",
                                "topic": ch_clean,
                                "difficulty": "intermediate",
                                "task_type": "textbook_solved_example",
                                "question": q_part,
                                "answer": f"### Reasoning Walkthrough ({ch_clean})\n\n{a_part}\n\n*Reference: R.S. Aggarwal Reasoning (p.{p['page']}).*",
                                "explanation": a_part,
                                "source": "rs_aggarwal_logical_reasoning",
                            })

            # Extract explanatory notes like "15. (b) : ..."
            for m in re.finditer(r"(?:^|\n)(\d{1,3})\.\s*\(([a-e])\)\s*:?\s*([A-Z][^.\n]{15,350}(?:\.[^.\n]{5,200})?)", txt):
                qno, opt, expl = m.group(1), m.group(2), re.sub(r"\s+", " ", m.group(3)).strip()
                if _good_prose_ratio(expl) >= 0.78 and len(solved_blocks) < 18:
                    solved_blocks.append(f"- **Explanatory Note Q{qno} ({opt}, p.{p['page']}):** {expl}")

        if intro_blocks or solved_blocks:
            sections = [f"# {ch_clean} — R.S. Aggarwal Reasoning Guide"]
            if intro_blocks:
                sections.append("## Concepts, Types & Rules\n" + "\n\n".join(intro_blocks[:3])[:5500])
            if solved_blocks:
                sections.append("## Solved Examples & Explanatory Notes\n" + "\n".join(solved_blocks[:14])[:5500])

            rag_docs.append({
                "title": f"Book Reference (R.S. Aggarwal Reasoning): {ch_clean}",
                "category": "Logical Reasoning",
                "subCategory": ch_clean,
                "difficulty": "Intermediate",
                "sourceType": "TEXTBOOK",
                "source": "R.S. Aggarwal — Verbal & Non-Verbal Reasoning",
                "markdown": "\n\n".join(sections),
            })

            if intro_blocks:
                q_con = f"Explain {ch_clean} concepts, types of relationships, and solving strategy in Logical Reasoning."
                ans_con = f"### {ch_clean} — Concepts & Approach\n\n" + "\n\n".join(intro_blocks[:2])[:1800]
                sft_rows.append({
                    "domain": "aptitude",
                    "category": "logical_reasoning",
                    "topic": ch_clean,
                    "difficulty": "beginner",
                    "task_type": "concept_explanation",
                    "question": q_con,
                    "answer": ans_con,
                    "explanation": ans_con[:300],
                    "source": "rs_aggarwal_logical_reasoning",
                })

    return rag_docs, sft_rows


def distill_english_bakshi_book() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    pages = [json.loads(l) for l in (RAW_BOOKS_DIR / "english_pages.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    by_chapter: Dict[str, List[Dict[str, Any]]] = collections.OrderedDict()
    for row in pages:
        pno = int(row["page"])
        if pno < 5:
            continue
        unit, ch = _bakshi_meta(pno)
        if ch.startswith("Answers"):
            continue
        row["unit"] = unit
        row["chapter"] = ch
        by_chapter.setdefault(f"{unit}: {ch}", []).append(row)

    rag_docs: List[Dict[str, Any]] = []
    sft_rows: List[Dict[str, Any]] = []
    seen_q: set[str] = set()

    for full_ch, ch_pages in by_chapter.items():
        ch_clean = full_ch.split(": ", 1)[1]
        rule_blocks: List[str] = []

        # Collect clean substantive pages (skip pure answer sheets & broken noise)
        for p in ch_pages:
            cleaned = _clean_bakshi_text(p["text"])
            if len(cleaned) < 120 or _is_answer_key_only(cleaned):
                continue
            if _good_prose_ratio(cleaned) < 0.65:
                continue
            rule_blocks.append(f"[Book p.{p['page']}]\n{cleaned[:1900]}")

        # Split large Bakshi chapters into compact focused sub-documents (~max 7000 chars per RAG doc)
        if rule_blocks:
            batch_size = 4
            for b_idx in range(0, min(len(rule_blocks), 20), batch_size):
                part_num = (b_idx // batch_size) + 1
                sub_blocks = rule_blocks[b_idx : b_idx + batch_size]
                suffix = f" (Part {part_num})" if len(rule_blocks) > batch_size else ""
                rag_docs.append({
                    "title": f"Book Reference (S.P. Bakshi English): {ch_clean}{suffix}",
                    "category": "Verbal Ability & Grammar",
                    "subCategory": ch_clean,
                    "difficulty": "Intermediate",
                    "sourceType": "TEXTBOOK",
                    "source": "S.P. Bakshi — Objective General English",
                    "markdown": f"# {ch_clean}{suffix} — S.P. Bakshi Grammar & Verbal Reference\n\n" + "\n\n---\n\n".join(sub_blocks),
                })

            # Generate structured SFT concept summary Q&A per grammar/verbal unit
            q_gram = f"Explain the English grammar rules and usage examples for {ch_clean}."
            ans_gram = f"### {ch_clean} — S.P. Bakshi Grammar & Verbal Guide\n\n" + "\n\n".join(rule_blocks[:2])[:1800]
            if normalize_prompt(q_gram) not in seen_q:
                seen_q.add(normalize_prompt(q_gram))
                sft_rows.append({
                    "domain": "aptitude",
                    "category": "verbal_ability",
                    "topic": ch_clean,
                    "difficulty": "beginner",
                    "task_type": "concept_explanation",
                    "question": q_gram,
                    "answer": ans_gram,
                    "explanation": ans_gram[:300],
                    "source": "sp_bakshi_general_english",
                })

        # Extract Synonym/Antonym entries specifically (clean SFT vocabulary Q&A)
        if "Synonyms and Antonyms" in ch_clean:
            joined = "\n".join(_clean_bakshi_text(p["text"]) for p in ch_pages)
            for m in re.finditer(
                r"(?m)^([A-Z]{4,20})\s*\n(?:[Ss]yn\.?:\s*([^\n]+)\n)(?:[Aa]nt\.?:\s*([^\n]+))",
                joined,
            ):
                word, syn, ant = m.group(1).title(), m.group(2).strip(), m.group(3).strip()
                q_voc = f"Give synonyms and antonyms for the English word '{word}'."
                qn = normalize_prompt(q_voc)
                if qn not in seen_q and len(syn) > 4 and len(ant) > 4:
                    seen_q.add(qn)
                    ans_voc = f"**Word:** {word}\n- **Synonyms:** {syn}\n- **Antonyms:** {ant}\n\n*Reference: S.P. Bakshi — Objective General English.*"
                    sft_rows.append({
                        "domain": "aptitude",
                        "category": "verbal_ability",
                        "topic": "Synonyms and Antonyms",
                        "difficulty": "intermediate",
                        "task_type": "vocabulary_qa",
                        "question": q_voc,
                        "answer": ans_voc,
                        "explanation": f"Synonyms: {syn}; Antonyms: {ant}",
                        "source": "sp_bakshi_general_english",
                    })

        # Extract One Word Substitutions entries cleanly
        if "One Word Substitutions" in ch_clean:
            joined = "\n".join(_clean_bakshi_text(p["text"]) for p in ch_pages)
            for m in re.finditer(r"(?m)^\d{1,3}\.\s*([A-Z][a-zA-Z-]{3,22})\s+([A-Z][^\n]{12,160}\.)", joined):
                term, defn = m.group(1).strip(), m.group(2).strip()
                q_ows = f"What is the one-word substitution for: {defn}"
                qn = normalize_prompt(q_ows)
                if qn not in seen_q:
                    seen_q.add(qn)
                    sft_rows.append({
                        "domain": "aptitude",
                        "category": "verbal_ability",
                        "topic": "One Word Substitutions",
                        "difficulty": "intermediate",
                        "task_type": "vocabulary_qa",
                        "question": q_ows,
                        "answer": f"**One Word Substitution:** **{term}**\n\n*Definition:* {defn}\n\n*Reference: S.P. Bakshi — Objective General English.*",
                        "explanation": f"{term}: {defn}",
                        "source": "sp_bakshi_general_english",
                    })

    return rag_docs, sft_rows


def extract_curriculum_sft_rows() -> List[Dict[str, Any]]:
    """Turn the updated 24SD311 & Mastery Guide lessons into crisp ChatML SFT pairs."""
    curr_path = KNOWLEDGE_OUT_DIR / "codeassess_curriculum.json"
    if not curr_path.exists():
        return []
    rows: List[Dict[str, Any]] = []
    for item in json.loads(curr_path.read_text(encoding="utf-8")):
        title = str(item.get("title") or "")
        sub = str(item.get("subCategory") or title)
        cat_raw = str(item.get("category") or "")
        md = str(item.get("markdown") or "").strip()
        if not md:
            continue
        cat = (
            "logical_reasoning"
            if "Logical" in cat_raw
            else "verbal_ability"
            if "Verbal" in cat_raw
            else "data_interpretation"
            if "Data" in cat_raw
            else "quantitative_aptitude"
        )
        rows.append({
            "domain": "aptitude",
            "category": cat,
            "topic": sub,
            "difficulty": "intermediate",
            "task_type": "curriculum_study_guide",
            "question": f"Explain {sub} completely with rules, flowchart solving steps, and exam shortcuts.",
            "answer": md[:3500],
            "explanation": md[:300],
            "source": "codeassess_24sd311_curriculum",
        })
    return rows


# ─── 2. Assemble Zero-Leakage Book-Trained SFT Corpus ─────────────────────────

def build_book_sft_corpus(book_sft_rows: List[Dict[str, Any]]) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]], Dict[str, int]]:
    base_rows: List[Dict[str, Any]] = []
    for split in ("train", "validation", "test"):
        fp = CURATED_5K_DIR / f"{split}.jsonl"
        if fp.exists():
            for ln in fp.read_text(encoding="utf-8").splitlines():
                if ln.strip():
                    base_rows.append(json.loads(ln))

    seen_prompts = {normalize_prompt(r.get("question") or "") for r in base_rows}
    added_book_rows: List[Dict[str, Any]] = []
    idx = 1

    # Cap total book supplement slightly so domain balance across Programming + Aptitude remains strong (~3,500 book rows + 5,000 curated_5k = ~8,500 rows)
    rng = random.Random(2026)
    rng.shuffle(book_sft_rows)

    for raw in book_sft_rows:
        qn = normalize_prompt(raw["question"])
        if not qn or len(qn) < 15 or qn in seen_prompts:
            continue
        seen_prompts.add(qn)
        row = enrich_week5_schema({
            "id": f"CA-BOOK-{idx:05d}",
            "domain": raw["domain"],
            "subject": raw["category"],
            "category": raw["category"],
            "topic": raw["topic"],
            "subtopic": raw["topic"],
            "difficulty": raw.get("difficulty", "intermediate"),
            "task_type": raw.get("task_type", "textbook_qa"),
            "question": raw["question"],
            "correct_answer": raw["answer"],
            "step_by_step_explanation": raw["answer"],
            "conceptual_explanation": raw.get("explanation", raw["answer"][:300]),
            "answer": raw["answer"],
            "explanation": raw.get("explanation", raw["answer"][:300]),
            "verification_status": "textbook_source_extracted",
            "verification_method": "book_corpus_pipeline_parser",
            "provenance": raw["source"],
            "source": raw["source"],
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": raw["question"]},
                {"role": "assistant", "content": raw["answer"]},
            ],
        })
        added_book_rows.append(row)
        idx += 1
        if len(added_book_rows) >= 3500:
            break

    all_rows = base_rows + added_book_rows
    tr, va, te = group_stratified_split(all_rows, val_ratio=0.1, test_ratio=0.1, seed=42)
    leakage = check_split_leakage(tr, va, te)
    if any(v > 0 for v in leakage.values()):
        raise RuntimeError(f"Leakage detected in book_master_sft splits: {leakage}")

    BOOK_SFT_OUT_DIR.mkdir(parents=True, exist_ok=True)
    write_jsonl(BOOK_SFT_OUT_DIR / "book_sft_master.jsonl", all_rows, include_chatml=True)
    write_jsonl(BOOK_SFT_OUT_DIR / "train.jsonl", tr, include_chatml=True)
    write_jsonl(BOOK_SFT_OUT_DIR / "validation.jsonl", va, include_chatml=True)
    write_jsonl(BOOK_SFT_OUT_DIR / "test.jsonl", te, include_chatml=True)
    return all_rows, tr, va, te, leakage


# ─── 3. Train CPU-Deployable Retrieval & Routing Models ───────────────────────

def train_book_lsi_model(
    all_rag_docs: List[Dict[str, Any]],
    sft_train_rows: List[Dict[str, Any]],
    out_path: pathlib.Path,
) -> Dict[str, Any]:
    """Train TF-IDF + TruncatedSVD 256-d semantic projection across Books + CodeAssess Curriculum + Programming."""
    corpus: List[str] = []
    for d in all_rag_docs:
        md = d.get("markdown", "")
        header = f"{d.get('title','')} {d.get('category','')} {d.get('subCategory','')}"
        # Slice large chapters into 1200-char training documents so vocabulary & co-occurrence match chunk granularity
        for i in range(0, len(md), 1100):
            corpus.append(f"{header}\n{md[i : i + 1200]}")

    for r in sft_train_rows:
        corpus.append(f"{r.get('category','')} {r.get('topic','')}\n{r.get('question','')}\n{r.get('answer','')[:900]}")

    vec = TfidfVectorizer(
        lowercase=True,
        max_features=8000,
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=2,
        token_pattern=r"(?u)\b[a-zA-Z0-9_+\-#]{2,}\b",
    )
    X = vec.fit_transform(corpus)
    svd = TruncatedSVD(n_components=256, n_iter=7, random_state=42)
    svd.fit(X)

    # Projection matrix of shape [vocab_size, 256]: q_lsi = (tfidf_vec @ components.T)
    vocab_items = sorted(vec.vocabulary_.items(), key=lambda kv: kv[1])
    vocab_terms = np.array([k for k, _ in vocab_items], dtype=object)
    idf_vec = vec.idf_.astype(np.float32)
    proj_matrix = svd.components_.T.astype(np.float16)  # shape (V, 256)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(
        out_path,
        vocab_terms=vocab_terms,
        idf=idf_vec,
        proj_T=proj_matrix,
        explained_variance=np.array([float(svd.explained_variance_ratio_.sum())], dtype=np.float32),
    )

    return {
        "training_passages": len(corpus),
        "vocab_size": int(len(vocab_terms)),
        "lsi_dimensions": 256,
        "explained_variance_ratio": round(float(svd.explained_variance_ratio_.sum()), 4),
        "artifact_path": str(out_path),
        "artifact_size_kb": round(out_path.stat().st_size / 1024.0, 2),
    }


def _map_row_to_intent(r: Dict[str, Any]) -> str:
    cat = str(r.get("category") or "").lower()
    task = str(r.get("task_type") or "").lower()
    q = str(r.get("question") or "").lower()

    if "debug" in cat or "fix the bug" in q or "fix " in q and "error" in q:
        return "code_debugging"
    if "code_explanation" in cat or "explain this" in q and ("code" in q or "```" in q):
        return "code_explanation"
    if "write a" in q or "implement a" in q or "program to" in q:
        return "code_generation"
    if cat in {"algorithms", "data_structures"} or "complexity" in q or "sort" in q or "search" in q:
        return "algorithm_explanation"
    if r.get("domain") == "programming":
        return "programming_question"
    if cat == "verbal_ability":
        return "verbal_ability"
    if cat == "logical_reasoning":
        return "logical_reasoning"
    if cat == "data_interpretation":
        return "data_interpretation"
    if cat == "puzzles":
        return "puzzle_solving"
    return "quantitative_aptitude"


def train_intent_classifier(
    sft_rows: List[Dict[str, Any]],
    out_path: pathlib.Path,
) -> Dict[str, Any]:
    """Train TF-IDF + LogisticRegression classifier across all 13 SLM intents for borderline queries."""
    texts: List[str] = []
    labels: List[str] = []

    for r in sft_rows:
        q = str(r.get("question") or "").strip()
        if len(q) >= 8:
            texts.append(q)
            labels.append(_map_row_to_intent(r))

    # Add explicit canonical training utterances for conversational intents
    extra_examples = [
        ("Generate 5 medium practice questions on Percentages", "practice_question_generation"),
        ("Give me 3 hard coding practice problems on arrays", "practice_question_generation"),
        ("Create a quick quiz on Subject-Verb Agreement", "practice_question_generation"),
        ("Check if option B is correct for this train problem", "answer_evaluation"),
        ("Did I get this logical reasoning answer right?", "answer_evaluation"),
        ("Evaluate my solution to the profit and loss question", "answer_evaluation"),
        ("How should I organize my study plan for placements?", "general_learning"),
        ("What topics should I revise first this week?", "general_learning"),
        ("Hello can you help me prepare effectively?", "general_learning"),
    ]
    for q_txt, lbl in extra_examples * 8:
        texts.append(q_txt)
        labels.append(lbl)

    vec = TfidfVectorizer(
        lowercase=True,
        max_features=6000,
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=2,
    )
    X = vec.fit_transform(texts)
    clf = LogisticRegression(max_iter=400, C=2.5, class_weight="balanced")

    cv_scores = cross_val_score(clf, X, labels, cv=5, scoring="accuracy")
    clf.fit(X, labels)

    vocab_items = sorted(vec.vocabulary_.items(), key=lambda kv: kv[1])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(
        out_path,
        vocab_terms=np.array([k for k, _ in vocab_items], dtype=object),
        idf=vec.idf_.astype(np.float32),
        coef=clf.coef_.astype(np.float16),
        intercept=clf.intercept_.astype(np.float32),
        classes=clf.classes_.astype(object),
    )

    return {
        "training_examples": len(texts),
        "num_classes": int(len(clf.classes_)),
        "vocab_size": int(len(vocab_items)),
        "cv_5fold_accuracy_mean": round(float(cv_scores.mean()), 4),
        "cv_5fold_accuracy_std": round(float(cv_scores.std()), 4),
        "artifact_path": str(out_path),
        "artifact_size_kb": round(out_path.stat().st_size / 1024.0, 2),
    }


def main() -> None:
    print("1/4 Distilling Quantitative Aptitude (R.S. Aggarwal)...")
    q_rag, q_sft = distill_quant_book()
    print(f"    -> {len(q_rag)} chapter guides, {len(q_sft)} Q&A rows")

    print("2/4 Distilling Verbal & Non-Verbal Reasoning (R.S. Aggarwal)...")
    r_rag, r_sft = distill_reasoning_book()
    print(f"    -> {len(r_rag)} chapter guides, {len(r_sft)} Q&A rows")

    print("3/4 Distilling Objective General English (S.P. Bakshi OCR)...")
    e_rag, e_sft = distill_english_bakshi_book()
    print(f"    -> {len(e_rag)} grammar/verbal units, {len(e_sft)} Q&A rows")

    KNOWLEDGE_OUT_DIR.mkdir(parents=True, exist_ok=True)
    (KNOWLEDGE_OUT_DIR / "book_quant_agg_rag.json").write_text(json.dumps(q_rag, ensure_ascii=False, indent=2), encoding="utf-8")
    (KNOWLEDGE_OUT_DIR / "book_reasoning_agg_rag.json").write_text(json.dumps(r_rag, ensure_ascii=False, indent=2), encoding="utf-8")
    (KNOWLEDGE_OUT_DIR / "book_english_bakshi_rag.json").write_text(json.dumps(e_rag, ensure_ascii=False, indent=2), encoding="utf-8")

    curr_sft = extract_curriculum_sft_rows()
    curr_docs = json.loads((KNOWLEDGE_OUT_DIR / "codeassess_curriculum.json").read_text(encoding="utf-8")) if (KNOWLEDGE_OUT_DIR / "codeassess_curriculum.json").exists() else []
    all_rag_docs = curr_docs + q_rag + r_rag + e_rag

    print("4/4 Building zero-leakage book_master_sft splits & training BookLSI + IntentClassifier...")
    all_rows, tr, va, te, leakage = build_book_sft_corpus(curr_sft + q_sft + r_sft + e_sft)

    lsi_stats = train_book_lsi_model(all_rag_docs, tr, SLM_DATA_DIR / "book_lsi_256.npz")
    cls_stats = train_intent_classifier(tr, SLM_DATA_DIR / "intent_classifier.npz")

    report = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "book_rag_packs": {
            "quant_docs": len(q_rag),
            "reasoning_docs": len(r_rag),
            "english_bakshi_docs": len(e_rag),
            "curriculum_docs": len(curr_docs),
            "total_rag_docs": len(all_rag_docs),
        },
        "sft_corpus": {
            "total_unique_rows": len(all_rows),
            "train": len(tr),
            "validation": len(va),
            "test": len(te),
            "leakage": leakage,
            "domains": dict(collections.Counter(r["domain"] for r in all_rows)),
            "categories": dict(collections.Counter(r["category"] for r in all_rows)),
            "sources": dict(collections.Counter(r["source"] for r in all_rows)),
        },
        "trained_models": {
            "book_lsi_256": lsi_stats,
            "intent_classifier": cls_stats,
        },
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    (REPORTS_DIR / "book_training_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    md_lines = [
        "# CodeAssess Book-Trained RAG & SLM Corpus Report",
        "",
        f"Generated: `{report['generated_at']}`",
        "",
        "## 1. Textbook RAG Knowledge Packs (`backend/assets/knowledge/`)",
        f"- Quantitative Aptitude (R.S. Aggarwal): **{len(q_rag)}** structured guides",
        f"- Logical Reasoning (R.S. Aggarwal): **{len(r_rag)}** structured guides",
        f"- Objective General English (S.P. Bakshi): **{len(e_rag)}** structured grammar/verbal units",
        f"- Updated CodeAssess & 24SD311 Curriculum: **{len(curr_docs)}** guides",
        "",
        "## 2. Book-Trained Zero-Leakage SFT Corpus (`slm_pipeline/processed/book_master_sft/`)",
        f"- Total unique examples: **{len(all_rows)}** (`train={len(tr)}, val={len(va)}, test={len(te)}`)",
        f"- Leakage check: `{leakage}`",
        "",
        "## 3. CPU-Trained Models (`slm_engine/data/`)",
        f"- **BookLSI-256 Semantic Projection:** vocab `{lsi_stats['vocab_size']}`, explained variance `{lsi_stats['explained_variance_ratio']}`, size `{lsi_stats['artifact_size_kb']} KB`",
        f"- **IntentRouter Linear Classifier:** 5-fold CV accuracy `{cls_stats['cv_5fold_accuracy_mean']}` (+/- `{cls_stats['cv_5fold_accuracy_std']}`), size `{cls_stats['artifact_size_kb']} KB`",
    ]
    (REPORTS_DIR / "BOOK_CORPUS_REPORT.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print("\nBOOK_PIPELINE_COMPLETE:", json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
