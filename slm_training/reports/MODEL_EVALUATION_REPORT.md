# CodeAssess-SLM Week 5 9-Metric Evaluation Report

Measured at: `2026-12-02T10:13:05.217231+00:00`

## 1. Week 5 Core 9-Metric Scorecard (Hybrid SLM + SymPy/Deterministic + Dual RAG)
- **1. Aptitude Correctness:** `100.0%` (8/8)
- **2. Mathematical Reasoning:** `100.0%`
- **3. Programming Explanations:** `100.0%`
- **4. Code Generation & Sandbox Pass Rate:** `100.0%`
- **5. Conceptual Clarity:** `100.0%`
- **6. Hallucination Rate (Ambiguity Overclaim Guard):** `0.0%`
- **7. Instruction Following:** `100.0%`
- **8. Response Latency:** avg E2E chat `789.26 ms`, p50 `0.21 ms`, p95 `1119.75 ms`
- **9. Memory Consumption:** Process RSS `174.03 MB` (CUDA VRAM: `None`)

## 2. Subsystem Verification Details
- **13-Intent Router Accuracy:** `13/13` (**100.0%**) in `1.83 ms`
- **Ambiguity Detection & Clarification Rate:** `2/2` (**100.0%**, avg `0.43 ms`)
- **Programming RAG KB:** `21` documents (top score `0.701`, topic match `True`)
- **Aptitude RAG KB:** `252` documents (top score `0.7405`, topic match `True`)
- **Cross-Domain RAG Leakage Check:** `0` off-domain hits
- **Code Sandbox Verification:** `100.0%` expected compile/error detection, `5/5` test cases passed

## 3. Base SLM vs. Fine-Tuned LoRA vs. Hybrid SLM Comparison
- **GPU SLM Comparison Status:** `PENDING_COLAB_GPU_RUN` (no CUDA GPU available on local Windows CPU host; run `slm_training/CodeAssess_SLM_Training.ipynb` in Google Colab T4/L4 to populate Base vs. LoRA vs. LoRA+RAG GPU metrics without fabricating numbers).
