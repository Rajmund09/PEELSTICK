# Runbook: On-Device Model Rollout & Evaluation Gate

- **Owner:** ML Engineering
- **Applies to:** Segmentation models (U²-Net lite / MODNet), 3-head classifiers, MobileCLIP embeddings

---

## The Frozen Evaluation Gate

No model may be incorporated into a mobile client build or promoted to production without passing the frozen 500-image evaluation benchmark.

### 1. Running the Benchmark

Execute the standardized evaluation harness:
```bash
python ml/eval/run_eval.py --model-path ml/models/candidate_vX.onnx --eval-set ml/eval/dataset/
```

### 2. Quality Thresholds (Hard Blockers)

| Metric | Target | Action on Failure |
|---|---|---|
| **Mean IoU** | ≥ 0.88 | Block release. Refine training dataset. |
| **Boundary F1 @ 3px** | ≥ 0.82 | Block release. Inspect guided filter & matting step. |
| **Hair / Fur Subset IoU** | ≥ 0.80 | Block release. Tune alpha matting trimap width. |
| **Catastrophic Failure Rate (IoU < 0.50)** | ≤ 2.0% | Block release. Investigate false-positive background cuts. |
| **Skin-Tone Parity Gap** | ≤ 0.04 | Block release. Balance representation in training loss. |
| **Human Review "Would Send"** | ≥ 90 / 100 | Block release. Inspect visual edge fringing. |

### 3. Commit Evaluation Artifacts

Every benchmark execution produces a structured JSON report. Commit the results directly to version control:
```bash
git add ml/eval/results/eval_vX_YYYY-MM-DD.json
git commit -m "chore(ml): record benchmark results for model vX"
```

### 4. Quantisation & Device Profiling
Convert candidate PyTorch/ONNX models:
- iOS: Convert to Core ML with FP16/INT8 weight quantization (`coremltools`).
- Android: Convert to TFLite with full integer quantization (`tf.lite.TFLiteConverter`).
Measure p90 latency across Tier A (≤1.2s), Tier B (≤2.5s), and Tier C (≤4.5s) reference devices before merging.
