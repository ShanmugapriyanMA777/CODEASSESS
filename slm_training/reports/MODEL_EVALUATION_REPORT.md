# CodeAssess-SLM Week 5 9-Metric Evaluation Report

Measured at: `2026-11-30T15:39:03.021833+00:00`

## 1. Week 5 Core 9-Metric Scorecard (Hybrid SLM + SymPy/Deterministic + Dual RAG)
- **1. Aptitude Correctness:** `100.0%` (8/8)
- **2. Mathematical Reasoning:** `50.0%`
- **3. Programming Explanations:** `100.0%`
- **4. Code Generation & Sandbox Pass Rate:** `100.0%`
- **5. Conceptual Clarity:** `75.0%`
- **6. Hallucination Rate (Ambiguity Overclaim Guard):** `0.0%`
- **7. Instruction Following:** `75.0%`
- **8. Response Latency:** avg E2E chat `1016.76 ms`, p50 `0.82 ms`, p95 `2254.26 ms`
- **9. Memory Consumption:** Process RSS `115.19 MB` (CUDA VRAM: `None`)

## 2. Subsystem Verification Details
- **13-Intent Router Accuracy:** `13/13` (**100.0%**) in `5.23 ms`
- **Ambiguity Detection & Clarification Rate:** `2/2` (**100.0%**, avg `1.5 ms`)
- **Programming RAG KB:** `20` documents (top score `0.5751`, topic match `True`)
- **Aptitude RAG KB:** `42` documents (top score `0.5858`, topic match `True`)
- **Cross-Domain RAG Leakage Check:** `0` off-domain hits
- **Code Sandbox Verification:** `100.0%` expected compile/error detection, `5/5` test cases passed

## 3. Base SLM vs. Fine-Tuned LoRA vs. Hybrid SLM Comparison
- **GPU SLM Comparison Status:** `PENDING_COLAB_GPU_RUN` (no CUDA GPU available on local Windows CPU host; run `slm_training/CodeAssess_SLM_Training.ipynb` in Google Colab T4/L4 to populate Base vs. LoRA vs. LoRA+RAG GPU metrics without fabricating numbers).
