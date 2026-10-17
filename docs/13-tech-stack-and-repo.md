# 13 — Tech Stack and Repository Structure

## Client

**Recommended: React Native with Expo, plus native modules for the heavy parts.**

| Concern | Choice | Reasoning |
|---|---|---|
| Framework | React Native (new architecture) | You already work in React and JavaScript. One codebase, two platforms, at a solo or small-team scale that's decisive. |
| Inference | Native modules — Core ML (iOS), TFLite + NNAPI/GPU delegate (Android) | Segmentation must not run in JS. This is the one place to write platform code. |
| Image ops | Native (Skia via `@shopify/react-native-skia`, plus a native matting module) | Alpha compositing and matting in JS would miss the latency target badly. |
| Local DB | SQLite via `op-sqlite` or WatermelonDB | Fast, sync-friendly, supports the embedding blobs. |
| State | Zustand | Small, no boilerplate. Redux is overkill here. |
| Navigation | React Navigation (native stack) | |
| Animation | Reanimated 3 + Gesture Handler | The Peel animation and brush gestures both need UI-thread work. |
| Camera | VisionCamera with a frame processor | Frame processors are what make Peel Live possible. |

**The honest alternative:** fully native (Swift + Kotlin) gives better
performance headroom and cleaner platform-API access, especially for the
keyboard extension and sticker-pack APIs. If you had a native team, take it.
For one or two developers, RN plus targeted native modules is the right trade.

**Not recommended:** Flutter (weaker RN-equivalent ML ecosystem and you'd be
learning Dart for no benefit here), or a PWA (no share targets, no sticker-pack
APIs, no keyboard — three of the most important features).

## Backend

| Concern | Choice | Reasoning |
|---|---|---|
| Runtime | Node.js + TypeScript (Fastify) | Shares a language with the client; typed contracts end to end. |
| Alternative | Python + FastAPI | Equally fine, and closer to your ML background. Pick one and don't mix. |
| DB | PostgreSQL 16 | Relational data with real relationships. |
| Cache/queue | Redis | Feeds, counters, sessions, rate limits. |
| Workers | BullMQ | Same language, simple operationally. |
| Objects | S3-compatible (Cloudflare R2) | R2 has no egress fees, which matters enormously for an image-heavy app. |
| CDN | Cloudflare | |
| Moderation ML | Hosted API first, self-hosted later | Do not build nudity and CSAM classifiers yourself. Use established providers; the hash-matching databases in particular are only available through proper channels. |
| Auth | Own it, don't outsource | Phone OTP with the token rules in file 10. |
| Hosting | Managed containers (Fly.io / Railway) at launch; Kubernetes only if forced | |
| CI | GitHub Actions | |
| Errors | Sentry, with image data scrubbing verified | |

## Models

| Purpose | Model family | Size (quantised) |
|---|---|---|
| Segmentation, general | IS-Net / U²-Net lite | ~18 MB |
| Segmentation, person | MODNet | ~25 MB |
| Classification | EfficientNet-Lite with three heads | ~12 MB |
| Embedding | MobileCLIP-S0 | ~60 MB |
| Face embedding (opt-in) | MobileFaceNet | ~5 MB |

Total bundle addition: roughly 120 MB, which is acceptable if the embedding
and face models are downloaded on first use rather than shipped in the binary.
Ship segmentation and classification in the bundle so the app works fully on
first launch with no network.

Check each model's licence before committing. Several popular saliency models
are non-commercial.

---

## Repository structure

Monorepo. One version, atomic cross-cutting changes, shared types.

```
peel/
├── README.md
├── docs/                          ← this document set lives here
│   ├── 00-README.md … 15-risks-and-open-questions.md
│   ├── decisions/                 ← ADRs, one file per decision
│   │   ├── 0001-on-device-inference.md
│   │   ├── 0002-react-native-over-native.md
│   │   └── 0003-collect-over-like-in-ranking.md
│   └── runbooks/
│       ├── incident-response.md
│       ├── model-rollout.md
│       └── moderation-escalation.md
│
├── apps/
│   ├── mobile/
│   │   ├── src/
│   │   │   ├── features/          ← organised by feature, not by file type
│   │   │   │   ├── capture/
│   │   │   │   ├── cutout/
│   │   │   │   ├── library/
│   │   │   │   ├── packs/
│   │   │   │   ├── export/
│   │   │   │   ├── wall/
│   │   │   │   ├── drops/
│   │   │   │   └── profile/
│   │   │   ├── design-system/     ← tokens, primitives, from file 05
│   │   │   │   ├── tokens/
│   │   │   │   ├── components/
│   │   │   │   └── motion/
│   │   │   ├── data/
│   │   │   │   ├── db/            ← SQLite schema + migrations
│   │   │   │   ├── api/           ← generated client from the OpenAPI spec
│   │   │   │   └── sync/
│   │   │   ├── ml/                ← JS-side wrappers over native modules
│   │   │   └── lib/
│   │   ├── ios/
│   │   │   └── PeelML/            ← Core ML native module
│   │   ├── android/
│   │   │   └── peelml/            ← TFLite native module
│   │   └── e2e/
│   │
│   └── api/
│       ├── src/
│       │   ├── modules/
│       │   │   ├── identity/
│       │   │   ├── content/
│       │   │   ├── social/
│       │   │   ├── drops/
│       │   │   └── moderation/
│       │   ├── workers/
│       │   │   ├── safety-scan/
│       │   │   ├── thumbnails/
│       │   │   ├── ranking/
│       │   │   └── notifications/
│       │   ├── db/migrations/
│       │   └── lib/
│       └── test/
│
├── packages/
│   ├── shared-types/              ← generated from the OpenAPI spec, used by both
│   ├── taxonomy/                  ← the single source of truth for file 04's tree
│   └── config/                    ← eslint, tsconfig, prettier
│
├── ml/
│   ├── eval/
│   │   ├── dataset/               ← the 500-image eval set, versioned
│   │   ├── run_eval.py
│   │   └── results/               ← one file per model version, committed
│   ├── training/
│   ├── conversion/                ← PyTorch → Core ML / TFLite
│   └── models/                    ← versioned artefacts, Git LFS
│
├── infra/
│   ├── terraform/
│   └── docker/
│
└── design/
    ├── figma-links.md
    └── exports/
```

### Notes on the structure

**`packages/taxonomy` is not optional.** The subject tree from file 04 appears
in the mobile app, the API, the ML training pipeline and the moderation tooling.
Four copies of a tree that changes is four ways to get out of sync. One package,
one definition, generated into whatever each consumer needs.

**`ml/eval/results` is committed to version control.** Every model version's
scores against the frozen eval set, in the repo, reviewable in a pull request.
This is the only way a quality regression is ever caught before users find it.

**Features, not layers.** `features/cutout/` holds the cutout screen, its state,
its hooks and its tests together. A `components/`, `screens/`, `hooks/` split
means every change touches four directories.

**`docs/decisions/`** — write an ADR whenever a choice would be expensive to
reverse. One page: context, decision, consequences, date. Six months from now
you will not remember why collect outweighs like in the ranking formula, and
the ADR is what stops you relitigating it.

---

## Conventions

- **Branches:** `main` always deployable; `feat/`, `fix/`, `chore/` prefixes
- **Commits:** Conventional Commits, so the changelog generates itself
- **Versioning:** SemVer for the app; the API is versioned in the path (`/v1`)
  and never breaks within a major version
- **Migrations:** forward-only, always reversible in the first 24 hours, never
  destructive in the same deploy that stops writing a column — drop columns one
  release *after* the code stops using them
- **Feature flags:** every user-facing feature ships behind one; flags are
  removed within 30 days of full rollout, and a flag older than 90 days is a bug
- **Tests:**
  - ML: the eval suite gates every model change
  - API: integration tests per endpoint including the IDOR assertions from file 10
  - Mobile: unit tests on pure logic, E2E on the create → save → export path
    (the one flow that must never break)
  - Performance: time-to-sticker measured in CI on a physical device farm if
    budget allows, otherwise on release candidates by hand
