# Committed Model Evaluation Results

This folder tracks historical benchmark runs produced by `ml/eval/run_eval.py`.
Every pull request introducing or modifying an inference model MUST include an updated evaluation report here.

Required JSON format:
```json
{
  "model_version": "isnet_lite_v1.0",
  "evaluated_at": "2026-10-24T20:00:00Z",
  "mean_iou": 0.892,
  "boundary_f1_3px": 0.835,
  "hair_fur_iou": 0.812,
  "catastrophic_failure_rate": 0.012,
  "skin_tone_band_gap": 0.028,
  "p90_latency_sec": 1.85,
  "passed_all_gates": true
}
```
