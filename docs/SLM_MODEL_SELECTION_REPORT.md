# Week 5 — CodeAssess-SLM Model Selection & Dataset Report

## 1. Local Host Hardware Profile & Training Strategy Decision
Measured via `python slm_training/benchmark_models.py` on the local execution environment:
- **OS / Platform:** `Windows-10-10.0.26200-SP0`
- **Python / PyTorch:** Python `3.11.5`, PyTorch `2.13.0` (`cuda_available: false`)
- **CPU & Physical RAM:** `8` logical CPU threads, `7.65 GB` total physical RAM
- **Local Ollama Models Detected:** `[]` (none running locally)
- **Installed AI Stack:** `transformers 5.7.0`, `peft 0.19.1`, `bitsandbytes 0.49.2`, `accelerate 1.13.0` (`trl` not installed locally; `train_qlora.py` supports both `trl.SFTTrainer` on Colab and pure `transformers.Trainer` + `peft.get_peft_model` fallback locally)

### Fine-Tuning Method Evaluation (Before Full Training)
| Method | Trainable Parameters | Estimated 3B VRAM | Colab T4 (16GB) | Local CPU (7.65GB RAM) | Decision |
|---|---|---|---|---|---|
| **Full Fine-Tuning (FP16/BF16)** | 100% | 28 – 42 GB | Infeasible | Infeasible | Rejected — exceeds Colab T4 VRAM and local RAM |
| **LoRA (FP16 Base + r=16)** | ~0.8% – 1.2% | 9.5 – 12.5 GB | Tight margin (`seq <= 1024`) | Infeasible | Secondary fallback |
| **QLoRA (4-bit NF4 + LoRA `r=16, alpha=32` + Grad Checkpointing)** | ~0.95% (~29.9M / 3.09B on Qwen2.5-3B) | 4.5 – 6.2 GB (`batch=2, accum=8`) | Feasible | Dry-run validated (`--dry-run-cpu`) | **Selected** — near-FP16 convergence inside 16GB T4 VRAM |

---

## 2. Candidate Compact Open-Weight Model Comparison
| Family | Model ID | Params | Context | License & Access | Est. FP16 RAM / 4-bit VRAM | Fine-Tuning Support | Local CPU Status |
|---|---|---|---|---|---|---|---|
| **Qwen** | `Qwen/Qwen2.5-3B-Instruct` | `3.09B` | `32,768` | Apache-2.0 (Open, Commercial) | `6.5 GB` / `2.4 GB` | PEFT LoRA / QLoRA NF4 | **Selected** (`PENDING_GPU_BENCHMARK` on Colab) |
| **Qwen-Coder** | `Qwen/Qwen2.5-Coder-1.5B-Instruct` | `1.54B` | `32,768` | Apache-2.0 | `3.3 GB` / `1.4 GB` | PEFT LoRA / QLoRA NF4 | `PENDING_GPU_BENCHMARK` |
| **Qwen** | `Qwen/Qwen2.5-1.5B-Instruct` | `1.54B` | `32,768` | Apache-2.0 | `3.3 GB` / `1.4 GB` | PEFT LoRA / QLoRA NF4 | `PENDING_GPU_BENCHMARK` |
| **Llama** | `meta-llama/Llama-3.2-3B-Instruct` | `3.21B` | `131,072` | Llama 3.2 Community (HF gated) | `6.8 GB` / `2.5 GB` | PEFT LoRA / QLoRA NF4 (HF token required) | `PENDING_GPU_BENCHMARK` |
| **Gemma** | `google/gemma-2-2b-it` | `2.61B` | `8,192` | Gemma Terms (HF gated) | `5.5 GB` / `2.1 GB` | PEFT LoRA (`attn_implementation='eager'`) | `PENDING_GPU_BENCHMARK` |
| **Phi** | `microsoft/Phi-3.5-mini-instruct` | `3.82B` | `131,072` | MIT License | `7.8 GB` / `2.9 GB` | PEFT LoRA / QLoRA NF4 | `PENDING_GPU_BENCHMARK` |

**Honesty Notice:** Because `torch.cuda.is_available() == False` locally, `candidate_benchmark.json` records `PENDING_GPU_BENCHMARK` for GPU latency/accuracy rather than fabricating CUDA figures. `Qwen/Qwen2.5-3B-Instruct` is selected based on Apache-2.0 non-gated licensing, 32K context window for multi-document RAG injection, 2.4GB 4-bit footprint, and native PEFT QLoRA support across attention + MLP layers (`q_proj`, `k_proj`, `v_proj`, `o_proj`, `gate_proj`, `up_proj`, `down_proj`). Run `slm_training/CodeAssess_SLM_Training.ipynb` on a Google Colab T4/L4 GPU to populate live CUDA candidate benchmarks and train `adapter_model.safetensors`.

---

## 3. Master Training Corpus Validation (`slm_pipeline/processed/curated_5k`)
Generated and validated via `python slm_pipeline/dataset_pipeline.py`:
- **Supplied Starter Corpus (`codeassess_master.jsonl`):** `5,000` raw rows reduced to `1,656` unique records after removing `3,344` normalized `(prompt, answer)` duplicates; resolved prior split leakage (`179` train-val, `186` train-test, `84` val-test overlapping prompts in the raw starter splits).
- **Curated Week 5 Corpus (`curated_5k`):** **`5,000` unique examples** (`2,500` programming + `2,500` aptitude).
- **Zero-Leakage Splits:** `Train = 4,002` | `Validation = 499` | `Test = 499` (`0` prompt overlaps and `0` ID overlaps across all split pairs).
- **All 12 Required Schema Fields Present:** `id`, `subject`, `topic`, `subtopic`, `difficulty`, `question`, `correct_answer`, `step_by_step_explanation`, `conceptual_explanation`, `common_mistakes`, `verification_status`, `source` (plus `messages` & `chatml_text`).
- **Consistency Validation:** `difficulty_consistency_errors = 0`, `subject_classification_errors = 0`.
- **Verification Provenance Breakdown (`curated_5k`):**
  - `deterministic_formula_verified`: `3,423`
  - `sandbox_executed_verified`: `1,342`
  - `generated_requires_review`: `235` (conceptual CS explanations, Verbal Ability, and uncompiled items explicitly flagged rather than mislabeled)
- **All 20 Domain Categories Covered:** `ai_ml` (`264`), `algorithms` (`732`), `c_programming` (`184`), `code_explanation` (`15`), `computer_networks` (`10`), `cpp_programming` (`49`), `data_interpretation` (`660`), `data_structures` (`506`), `dbms` (`13`), `debugging` (`63`), `java_programming` (`50`), `javascript` (`34`), `logical_reasoning` (`625`), `oop` (`29`), `operating_systems` (`260`), `puzzles` (`146`), `python_programming` (`224`), `quantitative_aptitude` (`1,032`), `software_engineering` (`67`), `verbal_ability` (`37`).

---

## 4. QLoRA Dry-Run & Export Manifests (`--dry-run-cpu`)
Executed `python slm_training/train_qlora.py --dry-run-cpu` (`exit 0`):
- **Version Manifest (`slm_training/outputs/codeassess-slm-adapter/slm_model_version.json`):** `codeassess-slm-v1.0.0-week5`, `weights_status: "PENDING_GPU_TRAINING_COLAB"`.
- **Training Recipe (`slm_training/outputs/codeassess-slm-adapter/codeassess_slm_config.json`):** LoRA `r=16`, `lora_alpha=32`, `lr=0.0001`, `epochs=2`, `max_seq_length=1024`, `assistant_completion_loss_masking=true`.
- **Sequence Length Distribution (4,002 train records):** `min = 293` chars, `median = 503` chars, `max = 756` chars, `estimated_over_max_seq_length = 0`.
- **Ollama Template:** Written to `slm_training/outputs/codeassess-slm-adapter/final_adapter/Modelfile`.
