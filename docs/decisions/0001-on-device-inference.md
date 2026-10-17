# ADR 0001: On-Device Inference by Default

- **Status:** Accepted
- **Date:** 2026-10-24
- **Deciders:** Engineering Lead / Founder

## Context

Peel's core value proposition is instant cut-out sticker creation under 5 seconds ("Five seconds or it failed"). Traditional cloud-based segmentation (uploading an uncompressed image over 4G/5G, queuing, processing on GPU clusters, and returning a transparent WebP) introduces network latency, variable throughput in low-connectivity areas (e.g. transit, crowds), egress/compute costs that scale linearly with creation volume, and massive privacy liabilities when users cut out photos of friends, family, and children.

## Decision

All sticker segmentation, boundary refinement, and 3-axis auto-categorisation for the private creation area ("The Workshop") will run **100% on-device** using platform-native hardware acceleration:
- **iOS:** Core ML running on the Apple Neural Engine (ANE) / GPU.
- **Android:** TensorFlow Lite (TFLite) using NNAPI and GPU delegates.
- **Image Operations:** Native C++/Skia matting pipeline (guided filter, morphological opening, feathering, Lanczos downsampling).

Stickers are saved to application-private sandboxed storage and indexed in local SQLite. Network requests occur exclusively when a user explicitly chooses to post a sticker to the public Wall.

## Consequences

### Positive
- **Zero marginal inference cost:** Server infrastructure costs do not grow with the number of stickers created.
- **True offline functionality:** Users can create stickers on flights, trains, and with intermittent cellular coverage.
- **Uncompromised privacy:** Private images never leave the physical handset; no user photos touch any remote server during Workshop operations.
- **Ultra-low latency:** Bypasses network round-trip times, consistently hitting p90 < 2.5s on mid-tier hardware.

### Negative / Trade-offs
- **Bundle size:** On-device quantised models add ~30–40 MB to initial binary downloads (embeddings downloaded on-demand).
- **Device tier fragmentation:** Hardware capability varies across tiers; low-end (Tier C) devices require quantised int8 models and downscaled inputs (512px).
- **Release cycle dependency:** Model updates must ship through standard app-store release channels rather than instantaneous backend deployment.
