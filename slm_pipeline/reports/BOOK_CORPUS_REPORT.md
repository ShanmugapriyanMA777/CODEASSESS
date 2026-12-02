# CodeAssess Book-Trained RAG & SLM Corpus Report

Generated: `2026-12-02T10:05:16.535689+00:00`

## 1. Textbook RAG Knowledge Packs (`backend/assets/knowledge/`)
- Quantitative Aptitude (R.S. Aggarwal): **34** structured guides
- Logical Reasoning (R.S. Aggarwal): **26** structured guides
- Objective General English (S.P. Bakshi): **126** structured grammar/verbal units
- Updated CodeAssess & 24SD311 Curriculum: **30** guides

## 2. Book-Trained Zero-Leakage SFT Corpus (`slm_pipeline/processed/book_master_sft/`)
- Total unique examples: **6062** (`train=4852, val=605, test=605`)
- Leakage check: `{'prompt_overlap_train_val': 0, 'prompt_overlap_train_test': 0, 'prompt_overlap_val_test': 0, 'id_overlap_train_val': 0, 'id_overlap_train_test': 0, 'id_overlap_val_test': 0}`

## 3. CPU-Trained Models (`slm_engine/data/`)
- **BookLSI-256 Semantic Projection:** vocab `8000`, explained variance `0.7101`, size `3697.68 KB`
- **IntentRouter Linear Classifier:** 5-fold CV accuracy `0.9831` (+/- `0.0035`), size `149.74 KB`
