# Model Conversion & Quantisation Guide

Guidelines for porting PyTorch/ONNX models to on-device mobile formats.

## Pipeline

1. **PyTorch -> ONNX:**
   Export with fixed batch size (1) and dynamic image dimensions or fixed 1024x1024 input.
2. **ONNX -> Core ML (iOS):**
   Use `coremltools`. Quantise to FP16 or INT8 using post-training quantization. Enable Apple Neural Engine (ANE) target.
3. **ONNX -> TFLite (Android):**
   Use `tf.lite.TFLiteConverter`. Apply full INT8 quantization with representative dataset calibration. Configure GPU and NNAPI delegates for Tier A/B devices.
