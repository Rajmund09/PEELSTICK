# Peel Specification and Documentation Index

Welcome to the **Peel** specification repository. This folder contains the complete product, design, engineering, and operational documentation for Peel (`peelstick`).

---

## Document Index

| Document | Topic | Key Focus |
|---|---|---|
| [01 — Product Vision](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/01-product-vision.md) | Vision & Core Philosophy | Workshop vs Wall, 5s latency rule, on-device default, target personas |
| [03 — Feature Spec](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/03-feature-spec.md) | User Stories & Acceptance Criteria | Epics: Capture & Create, Library & Organisation, Sharing & Export, Social & Wall |
| [04 — Information Architecture](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/04-information-architecture.md) | Screen Map & Taxonomy | 3-tab navigation, 3-axis taxonomy (Subject, Vibe, Intent), naming conventions |
| [05 — UI/UX Design System](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/05-ui-ux-design-system.md) | Physical Vinyl & Liner Metaphor | Color palette (Liner, Press, Magenta, Cyan, Yellow), typography, motion, tokens |
| [06 — System Design](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/06-system-design.md) | Architecture & Request Flows | On-device pipeline, backend services (Identity, Content, Social, Moderation) |
| [07 — Data Model and API](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/07-data-model-and-api.md) | Schema & Contracts | PostgreSQL tables, SQLite local schema, OpenAPI REST endpoints |
| [08 — Cut-out & ML Spec](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/08-ml-categorization-spec.md) | Inference & Quality Gates | Saliency segmentation, alpha matting, multi-head classifier, 500-image eval suite |
| [09 — Ranking and Feed Design](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/09-ranking-and-feed.md) | The Wall Leaderboard Algorithm | Collect-weighted formula, reach normalization, newcomer boost, integrity window |
| [10 — Security and Privacy](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/10-security-and-privacy.md) | Threat Model & Controls | Zero image upload for Workshop, encrypted keystore, EXIF stripping, IDOR tests |
| [11 — Trust, Safety & Moderation](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/11-trust-safety-moderation.md) | Multi-layered Defense | Layer 0 structural, Layer 1 automated scan, Layer 2 human queue, appeal workflow |
| [12 — Development Phases](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/12-development-phases.md) | Phased Roadmap | Phase 0 (Feasibility), Phase 1 (Workshop v1.0), Phase 2 (Depth), Phase 3 (Wall v2.0) |
| [13 — Tech Stack and Monorepo](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/13-tech-stack-and-repo.md) | Tech Choices & Structure | React Native + Expo, Fastify, PostgreSQL, BullMQ, package breakdown |
| [14 — Metrics & Monetization](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/14-metrics-growth-monetization.md) | Growth & Unit Economics | Time-to-sticker, retention metrics, server/moderation cost models, Peel Pro |
| [15 — Risks & Open Questions](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/15-risks-and-open-questions.md) | Risk Register | 10 key risks & mitigations, open architecture decisions (ADRs) |
| [16 — Build Guide](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/16-build-guide.md) | Step-by-Step Execution Plan | Week-by-week implementation guide, gates, and checkpoints |

---

## Architectural Decision Records (ADRs)

Key architectural decisions are recorded in `docs/decisions/`:
- [0001: On-Device Inference by Default](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/decisions/0001-on-device-inference.md)
- [0002: React Native with Native Modules over Pure Native](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/decisions/0002-react-native-over-native.md)
- [0003: Collect-Over-Like Weighting in Ranking Formula](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/decisions/0003-collect-over-like-in-ranking.md)

---

## Operational Runbooks

Standard operational procedures live in `docs/runbooks/`:
- [Incident Response](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/runbooks/incident-response.md)
- [Model Rollout & Evaluation Gate](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/runbooks/model-rollout.md)
- [Moderation Escalation Protocol](file:///c:/Users/prabh/OneDrive/study/PEELSTICK/docs/runbooks/moderation-escalation.md)
