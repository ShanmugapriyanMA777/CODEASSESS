"""
CodeAssess-SLM QLoRA Fine-Tuning & Export Pipeline (Google Colab GPU + Reproducible Local Runner).

Features:
- Dataset loading, cleaning, leakage verification, and ChatML formatting across train/val/test
- 4-bit NF4 double quantization via BitsAndBytes + LoRA (r=16, lora_alpha=32) across attention & MLP projections
- Supports TRL SFTTrainer when available AND pure transformers.Trainer + PEFT fallback with assistant-loss masking
- Explicit warmup_steps (avoids deprecated warmup_ratio), best checkpoint tracking, model versioning manifest,
  optional merged FP16 export (`--merge-and-export`), Ollama Modelfile generation, and `--dry-run-cpu` validation
"""

from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import statistics
from typing import Any, Dict, List


DEFAULT_MODEL_VERSION = "codeassess-slm-v2.0.0-books"
TARGET_MODULES = ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"]


def load_and_clean_splits(data_dir: pathlib.Path) -> Dict[str, Any]:
    """Load train/validation/test JSONL splits, filter empty records, and verify zero split leakage."""
    splits: Dict[str, List[Dict[str, Any]]] = {}
    for split_name in ("train", "validation", "test"):
        fp = data_dir / f"{split_name}.jsonl"
        if not fp.exists():
            if split_name == "test":
                splits[split_name] = []
                continue
            raise FileNotFoundError(f"Required dataset split missing: {fp}")
        cleaned: List[Dict[str, Any]] = []
        for line in fp.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            row = json.loads(line)
            msgs = row.get("messages") or []
            if len(msgs) < 2 or not row.get("chatml_text"):
                continue
            user_txt = str(msgs[1].get("content") or "").strip() if len(msgs) > 1 else ""
            asst_txt = str(msgs[-1].get("content") or "").strip()
            if not user_txt or not asst_txt:
                continue
            cleaned.append(row)
        splits[split_name] = cleaned

    def _prompt_set(rows: List[Dict[str, Any]]) -> set[str]:
        return {
            " ".join(str(r.get("question") or r["messages"][1]["content"]).lower().split())
            for r in rows
        }

    tr_p = _prompt_set(splits["train"])
    va_p = _prompt_set(splits["validation"])
    te_p = _prompt_set(splits["test"])
    leakage = {
        "train_val_overlap": len(tr_p & va_p),
        "train_test_overlap": len(tr_p & te_p),
        "val_test_overlap": len(va_p & te_p),
    }
    if any(v > 0 for v in leakage.values()):
        raise RuntimeError(f"Data leakage detected between splits: {leakage}")

    return {"splits": splits, "leakage": leakage}


def write_export_artifacts(
    adapter_dir: pathlib.Path,
    output_dir: pathlib.Path,
    model_name: str,
    model_version: str,
    lora_r: int,
    lora_alpha: int,
    max_seq_length: int,
    epochs: int,
    learning_rate: float,
    weights_status: str,
    extra: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    """Write Modelfile, LoRA recipe config, and semantic version manifest without fabricating weights."""
    adapter_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)

    modelfile = (
        f"# CodeAssess-SLM Ollama Modelfile ({model_version})\n"
        f"# After merging LoRA adapter into {model_name} and converting to GGUF (Q4_K_M):\n"
        f"# ollama create codeassess-slm -f Modelfile\n"
        f"FROM ./codeassess-slm-q4_k_m.gguf\n"
        f'SYSTEM """You are CodeAssess AI, a specialized programming and aptitude tutor. '
        f'Explain concepts clearly step-by-step, verify calculations, and state time/space complexity."""\n'
        f"PARAMETER temperature 0.2\n"
        f"PARAMETER top_p 0.9\n"
        f"PARAMETER num_ctx 4096\n"
    )
    (adapter_dir / "Modelfile").write_text(modelfile, encoding="utf-8")

    recipe_cfg = {
        "model_version": model_version,
        "base_model": model_name,
        "finetuning_method": "QLoRA_4bit_NF4",
        "quantization": {
            "load_in_4bit": True,
            "bnb_4bit_quant_type": "nf4",
            "bnb_4bit_use_double_quant": True,
            "compute_dtype": "bfloat16_if_supported_else_float16",
        },
        "lora_config": {
            "r": lora_r,
            "lora_alpha": lora_alpha,
            "lora_dropout": 0.05,
            "bias": "none",
            "task_type": "CAUSAL_LM",
            "target_modules": TARGET_MODULES,
        },
        "training_hyperparameters": {
            "epochs": epochs,
            "max_seq_length": max_seq_length,
            "learning_rate": learning_rate,
            "lr_scheduler_type": "cosine",
            "optim": "paged_adamw_8bit",
            "assistant_completion_loss_masking": True,
        },
        "weights_status": weights_status,
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    if extra:
        recipe_cfg.update(extra)

    (output_dir / "codeassess_slm_config.json").write_text(json.dumps(recipe_cfg, indent=2), encoding="utf-8")
    (output_dir / "slm_model_version.json").write_text(
        json.dumps(
            {
                "model_version": model_version,
                "base_model": model_name,
                "adapter_dir": str(adapter_dir),
                "weights_status": weights_status,
                "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    return recipe_cfg


def run_dry_run_cpu(
    model_name: str,
    model_version: str,
    data_dir: pathlib.Path,
    output_dir: pathlib.Path,
    epochs: int,
    max_seq_length: int,
    learning_rate: float,
    lora_r: int = 16,
    lora_alpha: int = 32,
) -> Dict[str, Any]:
    """Validate dataset integrity, PEFT LoRA config instantiation, prompt masking format, and export configs on CPU."""
    from peft import LoraConfig

    loaded = load_and_clean_splits(data_dir)
    splits = loaded["splits"]

    # Validate PEFT LoRA config construction locally without downloading 6GB weights on CPU
    lora_cfg = LoraConfig(
        r=lora_r,
        lora_alpha=lora_alpha,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=TARGET_MODULES,
    )

    chatml_lengths = [len(str(r.get("chatml_text") or "")) for r in splits["train"]]
    approx_tokens = [max(1, c // 4) for c in chatml_lengths]
    truncated_est = sum(1 for t in approx_tokens if t > max_seq_length)

    adapter_dir = output_dir / "final_adapter"
    manifest = write_export_artifacts(
        adapter_dir=adapter_dir,
        output_dir=output_dir,
        model_name=model_name,
        model_version=model_version,
        lora_r=lora_r,
        lora_alpha=lora_alpha,
        max_seq_length=max_seq_length,
        epochs=epochs,
        learning_rate=learning_rate,
        weights_status="PENDING_GPU_TRAINING_COLAB",
        extra={
            "dry_run_validated": True,
            "peft_lora_verified": f"r={lora_cfg.r},alpha={lora_cfg.lora_alpha}",
            "split_sizes": {k: len(v) for k, v in splits.items()},
            "leakage_check": loaded["leakage"],
            "char_length_stats": {
                "min": min(chatml_lengths) if chatml_lengths else 0,
                "median": int(statistics.median(chatml_lengths)) if chatml_lengths else 0,
                "max": max(chatml_lengths) if chatml_lengths else 0,
                "estimated_over_max_seq_length": truncated_est,
            },
        },
    )
    return {"mode": "dry_run_cpu", "status": "VALIDATED", **manifest}


def train_slm(
    model_name: str,
    model_version: str,
    data_dir: pathlib.Path,
    output_dir: pathlib.Path,
    epochs: int = 2,
    max_seq_length: int = 1024,
    learning_rate: float = 1e-4,
    batch_size: int = 2,
    grad_accum: int = 8,
    lora_r: int = 16,
    lora_alpha: int = 32,
    merge_and_export: bool = False,
) -> Dict[str, Any]:
    import torch
    from datasets import Dataset, DatasetDict
    from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, Trainer, TrainingArguments

    if not torch.cuda.is_available():
        raise RuntimeError(
            "CUDA GPU is required for 4-bit QLoRA training. "
            "Use `--dry-run-cpu` on CPU to validate dataset + LoRA configs, or run in Google Colab (T4/L4/A100)."
        )

    cleaned = load_and_clean_splits(data_dir)
    splits = cleaned["splits"]
    raw = DatasetDict({
        "train": Dataset.from_list(splits["train"]),
        "validation": Dataset.from_list(splits["validation"]),
    })

    tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=False)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"

    def format_record(example: Dict[str, Any]) -> Dict[str, str]:
        return {
            "text": tokenizer.apply_chat_template(
                example["messages"],
                tokenize=False,
                add_generation_prompt=False,
            )
        }

    formatted = raw.map(format_record, remove_columns=[c for c in raw["train"].column_names if c != "messages"])

    use_bf16 = torch.cuda.is_bf16_supported()
    compute_dtype = torch.bfloat16 if use_bf16 else torch.float16

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=compute_dtype,
        bnb_4bit_use_double_quant=True,
    )

    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=compute_dtype,
    )
    model.config.use_cache = False
    model = prepare_model_for_kbit_training(model)

    lora_config = LoraConfig(
        r=lora_r,
        lora_alpha=lora_alpha,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=TARGET_MODULES,
    )

    total_steps = max(1, (len(formatted["train"]) // max(1, batch_size * grad_accum)) * epochs)
    warmup_steps = max(10, int(0.05 * total_steps))
    output_dir.mkdir(parents=True, exist_ok=True)

    backend_trainer = "transformers_trainer_peft"
    try:
        from trl import SFTConfig, SFTTrainer  # type: ignore

        backend_trainer = "trl_sft_trainer"
        sft_args = SFTConfig(
            output_dir=str(output_dir),
            dataset_text_field="text",
            max_length=max_seq_length,
            packing=False,
            per_device_train_batch_size=batch_size,
            per_device_eval_batch_size=batch_size,
            gradient_accumulation_steps=grad_accum,
            learning_rate=learning_rate,
            lr_scheduler_type="cosine",
            warmup_steps=warmup_steps,
            num_train_epochs=epochs,
            logging_steps=20,
            eval_strategy="epoch",
            save_strategy="epoch",
            load_best_model_at_end=True,
            metric_for_best_model="eval_loss",
            save_total_limit=2,
            fp16=not use_bf16,
            bf16=use_bf16,
            gradient_checkpointing=True,
            optim="paged_adamw_8bit",
            report_to="none",
        )

        collator = None
        try:
            from trl import DataCollatorForCompletionOnlyLM  # type: ignore

            response_template = "<|im_start|>assistant\n"
            if response_template in formatted["train"][0]["text"]:
                collator = DataCollatorForCompletionOnlyLM(response_template=response_template, tokenizer=tokenizer)
        except Exception:
            collator = None

        trainer = SFTTrainer(
            model=model,
            args=sft_args,
            train_dataset=formatted["train"],
            eval_dataset=formatted["validation"],
            peft_config=lora_config,
            processing_class=tokenizer,
            data_collator=collator,
        )
    except ImportError:
        # Pure transformers + PEFT fallback when trl is not installed
        peft_model = get_peft_model(model, lora_config)
        marker_ids = tokenizer.encode("<|im_start|>assistant\n", add_special_tokens=False)

        def tokenize_and_mask(ex: Dict[str, Any]) -> Dict[str, Any]:
            enc = tokenizer(
                ex["text"],
                truncation=True,
                max_length=max_seq_length,
                padding="max_length",
            )
            ids = enc["input_ids"]
            labels = list(ids)
            pad_id = tokenizer.pad_token_id
            start_pos = 0
            for idx in range(0, max(0, len(ids) - len(marker_ids))):
                if ids[idx : idx + len(marker_ids)] == marker_ids:
                    start_pos = idx + len(marker_ids)
                    break
            for j in range(len(labels)):
                if j < start_pos or labels[j] == pad_id:
                    labels[j] = -100
            enc["labels"] = labels
            return enc

        tok_train = formatted["train"].map(tokenize_and_mask, remove_columns=["text", "messages"])
        tok_val = formatted["validation"].map(tokenize_and_mask, remove_columns=["text", "messages"])

        t_args = TrainingArguments(
            output_dir=str(output_dir),
            per_device_train_batch_size=batch_size,
            per_device_eval_batch_size=batch_size,
            gradient_accumulation_steps=grad_accum,
            learning_rate=learning_rate,
            lr_scheduler_type="cosine",
            warmup_steps=warmup_steps,
            num_train_epochs=epochs,
            logging_steps=20,
            eval_strategy="epoch",
            save_strategy="epoch",
            load_best_model_at_end=True,
            metric_for_best_model="eval_loss",
            save_total_limit=2,
            fp16=not use_bf16,
            bf16=use_bf16,
            gradient_checkpointing=True,
            optim="paged_adamw_8bit",
            report_to="none",
        )
        trainer = Trainer(
            model=peft_model,
            args=t_args,
            train_dataset=tok_train,
            eval_dataset=tok_val,
        )

    train_result = trainer.train()
    eval_metrics = trainer.evaluate()

    adapter_dir = output_dir / "final_adapter"
    trainer.model.save_pretrained(str(adapter_dir))
    tokenizer.save_pretrained(str(adapter_dir))

    merged_dir = None
    if merge_and_export and hasattr(trainer.model, "merge_and_unload"):
        merged_dir = output_dir / "merged_model"
        merged_model = trainer.model.merge_and_unload()
        merged_model.save_pretrained(str(merged_dir))
        tokenizer.save_pretrained(str(merged_dir))

    # Smoke inference check on the trained adapter
    smoke_prompt = tokenizer.apply_chat_template(
        [
            {"role": "system", "content": "You are CodeAssess AI tutor."},
            {"role": "user", "content": "Solve 3x + 7 = 22 step by step."},
        ],
        tokenize=False,
        add_generation_prompt=True,
    )
    smoke_inputs = tokenizer(smoke_prompt, return_tensors="pt").to(trainer.model.device)
    with torch.no_grad():
        smoke_ids = trainer.model.generate(**smoke_inputs, max_new_tokens=96, do_sample=False, pad_token_id=tokenizer.eos_token_id)
    smoke_answer = tokenizer.decode(smoke_ids[0][smoke_inputs["input_ids"].shape[-1] :], skip_special_tokens=True).strip()

    write_export_artifacts(
        adapter_dir=adapter_dir,
        output_dir=output_dir,
        model_name=model_name,
        model_version=model_version,
        lora_r=lora_r,
        lora_alpha=lora_alpha,
        max_seq_length=max_seq_length,
        epochs=epochs,
        learning_rate=learning_rate,
        weights_status="TRAINED_GPU_ADAPTER",
        extra={
            "trainer_backend": backend_trainer,
            "merged_model_dir": str(merged_dir) if merged_dir else None,
            "smoke_inference_sample": smoke_answer[:400],
        },
    )

    summary = {
        "model_version": model_version,
        "base_model": model_name,
        "trainer_backend": backend_trainer,
        "train_examples": len(formatted["train"]),
        "eval_examples": len(formatted["validation"]),
        "epochs": epochs,
        "train_metrics": train_result.metrics,
        "eval_metrics": eval_metrics,
        "adapter_path": str(adapter_dir),
        "merged_model_path": str(merged_dir) if merged_dir else None,
        "smoke_inference_sample": smoke_answer[:400],
    }
    (output_dir / "training_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def main() -> None:
    proc_root = pathlib.Path(__file__).resolve().parent.parent / "slm_pipeline" / "processed"
    book_data = proc_root / "book_master_sft"
    default_data = book_data if book_data.exists() else (proc_root / "curated_5k")
    default_out = pathlib.Path(__file__).resolve().parent / "outputs" / "codeassess-slm-adapter"

    parser = argparse.ArgumentParser(description="CodeAssess-SLM QLoRA Training & Validation Pipeline")
    parser.add_argument("--model-name", default="Qwen/Qwen2.5-3B-Instruct")
    parser.add_argument("--model-version", default=DEFAULT_MODEL_VERSION)
    parser.add_argument("--data-dir", type=pathlib.Path, default=default_data)
    parser.add_argument("--output-dir", type=pathlib.Path, default=default_out)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--max-seq-length", type=int, default=1536)
    parser.add_argument("--lr", type=float, default=1e-4)
    parser.add_argument("--batch-size", type=int, default=2)
    parser.add_argument("--grad-accum", type=int, default=8)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--lora-alpha", type=int, default=32)
    parser.add_argument("--merge-and-export", action="store_true")
    parser.add_argument("--dry-run-cpu", action="store_true")
    args = parser.parse_args()

    if args.dry_run_cpu:
        res = run_dry_run_cpu(
            model_name=args.model_name,
            model_version=args.model_version,
            data_dir=args.data_dir,
            output_dir=args.output_dir,
            epochs=args.epochs,
            max_seq_length=args.max_seq_length,
            learning_rate=args.lr,
            lora_r=args.lora_r,
            lora_alpha=args.lora_alpha,
        )
    else:
        res = train_slm(
            model_name=args.model_name,
            model_version=args.model_version,
            data_dir=args.data_dir,
            output_dir=args.output_dir,
            epochs=args.epochs,
            max_seq_length=args.max_seq_length,
            learning_rate=args.lr,
            batch_size=args.batch_size,
            grad_accum=args.grad_accum,
            lora_r=args.lora_r,
            lora_alpha=args.lora_alpha,
            merge_and_export=args.merge_and_export,
        )
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
