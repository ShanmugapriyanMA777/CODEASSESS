# CodeAssess-SLM Dataset Quality Report

Generated at: `2026-11-30T15:31:24.163502+00:00`

## 1. Supplied Starter Corpus Audit (`codeassess_master.jsonl` & `.csv`)
- **Raw JSONL rows:** 5000 (`{'programming': 2500, 'aptitude': 2500}`)
- **Raw CSV rows:** 5000 (UTF-8 BOM present: `True` — stripped on load)
- **Duplicate IDs:** 0
- **Schema errors:** 0
- **Malformed conversations:** 0
- **Missing answers:** 0
- **Exact/Normalized duplicate `(prompt, answer)` pairs removed:** 3344
- **Unique starter examples retained:** 1656

### Supplied Split Leakage (Before Cleaning)
- `prompt_overlap_train_val`: **179**
- `prompt_overlap_train_test`: **186**
- `prompt_overlap_val_test`: **84**
- `id_overlap_train_val`: **0**
- `id_overlap_train_test`: **0**
- `id_overlap_val_test`: **0**

## 2. Deduplicated & Independently Checked Starter Corpus (`processed/dedup_master/`)
- **Total unique examples:** 1656 (`{'programming': 471, 'aptitude': 1185}`)
- **Category breakdown (unique counts):**
  - `algorithms`: 202
  - `c_programming`: 70
  - `code_explanation`: 15
  - `cpp_programming`: 36
  - `data_interpretation`: 300
  - `data_structures`: 22
  - `debugging`: 4
  - `java_programming`: 33
  - `logical_reasoning`: 232
  - `puzzles`: 13
  - `python_programming`: 89
  - `quantitative_aptitude`: 615
  - `verbal_ability`: 25
- **Verification status (measured, never fabricated):**
  - `deterministic_formula_verified`: 1272
  - `generated_requires_review`: 219
  - `sandbox_executed_verified`: 165
- **Verification mismatches detected:** 0
- **Zero-leakage split sizes:** Train = 1324, Validation = 166, Test = 166
- **Leakage verification:** `{'prompt_overlap_train_val': 0, 'prompt_overlap_train_test': 0, 'prompt_overlap_val_test': 0, 'id_overlap_train_val': 0, 'id_overlap_train_test': 0, 'id_overlap_val_test': 0}`

## 3. Curated Zero-Duplicate 5,000-Example Training & Eval Corpus (`processed/curated_5k/`)
- Combines the deduplicated starter rows with deterministically verified programming & aptitude examples (tagged by provenance).
- **Total unique examples:** 5000 (`{'programming': 2500, 'aptitude': 2500}`)
- **Verification status breakdown:**
  - `deterministic_formula_verified`: 3423
  - `generated_requires_review`: 235
  - `sandbox_executed_verified`: 1342
- **Category breakdown (all 20 Week 5 domains covered):**
  - `ai_ml`: 264
  - `algorithms`: 732
  - `c_programming`: 184
  - `code_explanation`: 15
  - `computer_networks`: 10
  - `cpp_programming`: 49
  - `data_interpretation`: 660
  - `data_structures`: 506
  - `dbms`: 13
  - `debugging`: 63
  - `java_programming`: 50
  - `javascript`: 34
  - `logical_reasoning`: 625
  - `oop`: 29
  - `operating_systems`: 260
  - `puzzles`: 146
  - `python_programming`: 224
  - `quantitative_aptitude`: 1032
  - `software_engineering`: 67
  - `verbal_ability`: 37
- **Schema, Subject & Difficulty Validation:** `{'difficulty_consistency_errors': 0, 'subject_classification_errors': 0}`
- **Zero-leakage split sizes:** Train = 4002, Validation = 499, Test = 499
- **Leakage verification:** `{'prompt_overlap_train_val': 0, 'prompt_overlap_train_test': 0, 'prompt_overlap_val_test': 0, 'id_overlap_train_val': 0, 'id_overlap_train_test': 0, 'id_overlap_val_test': 0}`

## 4. Honesty & Review Notice
- Rows marked `generated_requires_review` (conceptual explanations, verbal ability, Java snippets where `javac` is absent locally, and debugging samples) require subject-matter review before final production release.
- No verification status was fabricated; only deterministic Python exact checks and local compiler/AST executions received verified status.
