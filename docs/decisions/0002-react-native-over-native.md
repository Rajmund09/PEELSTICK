# ADR 0002: React Native with Native Modules over Pure Native

- **Status:** Accepted
- **Date:** 2026-10-24
- **Deciders:** Engineering Lead / Founder

## Context

Building Peel requires high cross-platform UI iteration velocity across iOS and Android, rich micro-animations (the signature Peel corner curl and die-line tracing), access to platform sticker-pack APIs (WhatsApp / Telegram), and high-throughput real-time image processing.

Two primary technical pathways were evaluated:
1. **Fully Native (Swift/SwiftUI + Kotlin/Jetpack Compose):** Maximum performance headroom, zero bridge overhead, direct access to platform APIs, but requires maintaining two disparate codebases and double the engineering effort for a solo/small team.
2. **React Native (New Architecture + Native Modules):** Unified TypeScript codebase for UI, state, database sync, and taxonomy logic, paired with C++ / TurboModules for the ML inference and Skia graphics pipeline.

## Decision

Adopt **React Native with the New Architecture (Fabric + TurboModules)**.
- High-level business logic, UI components, state management (Zustand), and offline database (SQLite) are implemented in TypeScript.
- Performance-critical paths (Core ML/TFLite inference, frame processing via VisionCamera, alpha matting, and WebP compression) are implemented in dedicated platform modules (`PeelML` on iOS, `peelml` on Android).
- Complex canvas operations and gestures execute on the UI thread using `@shopify/react-native-skia` and `react-native-reanimated`.

## Consequences

### Positive
- **Velocity:** 85%+ code sharing across platforms, enabling rapid delivery of Phase 1 Workshop and Phase 3 Wall features.
- **Type safety:** Shared TypeScript interfaces (`@peelstick/shared-types`) and shared taxonomy constants (`@peelstick/taxonomy`) between mobile client and Fastify backend.
- **Zero latency compromise:** The heavy compute never touches the JavaScript thread.

### Negative / Trade-offs
- Native module bridges require thorough maintenance and platform-specific build toolchain upkeep (Xcode, Android NDK).
- Keyboard extensions and WhatsApp sticker-pack provider hooks require targeted native glue code.
