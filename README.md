<div align="center">

# Peel

**Peel anything. Stick it anywhere.**

Instant sticker creation with automatic categorisation, native sharing, and a sticker-native social layer.

*Repo and package name: `peelstick` · Product/display name: Peel*

[![Status](https://img.shields.io/badge/status-planning-blue)]()
[![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-lightgrey)]()
[![License](https://img.shields.io/badge/license-TBD-inactive)]()

[Product Vision](docs/01-product-vision.md) · [Feature Spec](docs/03-feature-spec.md) · [System Design](docs/06-system-design.md) · [Build Guide](docs/16-build-guide.md)

</div>

---

## What this is

Making a sticker today takes three apps and four minutes: screenshot, background
remover, upload, watermark, save, switch apps, import. A sticker is a reaction,
and a reaction has a shelf life of about fifteen seconds — any tool slower than
that has already lost.

Peel cuts that down to one tap. Point a camera or pick a photo, get a clean
transparent-background sticker in under five seconds, and it's automatically
filed the way Google Photos files faces and places — by subject, by vibe, by
what you'd actually use it for. Send it to WhatsApp, Telegram, Instagram, or
anywhere else with a native share sheet, or post the good ones to **the Wall**
— a sticker-only social feed with weekly themed rankings, likes, comments, and
full remix attribution.

Two products in one app:

| | The Workshop | The Wall |
|---|---|---|
| **What** | Private creation and library | Public social feed |
| **Requires an account** | No | Yes |
| **Works offline** | Fully | No |
| **Who it's for** | Everyone | Makers who want an audience |

The Workshop is a complete product on its own. The Wall is what makes people
come back.

## Why it's different

Nobody currently does fast creation *and* automatic organisation *and* a
sticker-native social layer — each existing player only does one:

- **Sticker.ly** — big library, weak creation, watermarked
- **Picsart / Canva** — powerful but heavy, slow, subscription-walled
- **WhatsApp's built-in tool** — convenient but locked inside WhatsApp, no library
- **Google Photos** — excellent auto-organisation, not built for stickers
- **Instagram** — a real social graph, but stickers are a footnote

Peel's position is the intersection.

## Core principles

1. **Five seconds or it failed.** Camera to finished sticker, measured as a
   hard p90 metric, treated as a bug when it regresses.
2. **On-device by default.** Cut-out and categorisation run locally. Nothing
   leaves the phone unless you post it.
3. **No account required to create.** The Workshop needs no login, no upload,
   no connectivity. Accounts exist only for the Wall.
4. **Organisation is invisible.** No manual tagging. Open the library a week
   later and it's already sorted.
5. **Credit is structural.** Remix lineage is data, not a caption someone can
   delete.

## Status

The repository skeleton and architectural foundations are initialized (Checkpoint 0 complete):
- The complete product and engineering specification lives in [`docs/`](docs/00-README.md).
- Architectural Decision Records are in [`docs/decisions/`](docs/decisions/).
- Operational runbooks are in [`docs/runbooks/`](docs/runbooks/).
- Monorepo packages (`@peelstick/taxonomy`, `@peelstick/shared-types`, `@peelstick/config`) and app scaffolds (`apps/api`, `apps/mobile`) are established.
- The ML evaluation harness is ready in `ml/eval/run_eval.py`.

Next active milestone: **Phase 0 — Prove the Cut-out** (evaluating candidate on-device segmentation models against the 500-image frozen benchmark).

## Tech stack

| Layer | Choice |
|---|---|
| Mobile | React Native (new architecture) + native modules for inference |
| On-device ML | Core ML (iOS) / TFLite (Android) — segmentation, classification, embeddings |
| Backend | Node.js + TypeScript (Fastify) |
| Data | PostgreSQL 16, Redis, Cloudflare R2 + CDN |
| Local storage | SQLite |

Full rationale in [`docs/13-tech-stack-and-repo.md`](docs/13-tech-stack-and-repo.md).

## Repository structure

```
peelstick/
├── docs/           product, design, and engineering specification (start here)
│   ├── decisions/  architectural decision records (ADRs)
│   └── runbooks/   operational runbooks (incident, model rollout, moderation)
├── apps/
│   ├── mobile/     React Native client + native ML modules
│   └── api/        backend services (Fastify + TypeScript)
├── packages/       shared types, taxonomy (single source of truth), config
├── ml/             model training, conversion, and the frozen evaluation set
├── infra/          terraform, docker
└── design/         design assets and references
```

## Getting started

```bash
# Install dependencies across all workspaces
npm install

# Build shared packages
npm run build

# Start local infrastructure (Postgres, Redis, MinIO)
cd infra/docker && docker compose up -d

# Start backend API in dev mode
npm run dev:api

# Run ML model evaluation benchmark
python ml/eval/run_eval.py
```

## License

TBD — added before the first public release.

## Author

Built by [Raj](https://github.com/Rajmund09) · [portfolio](https://prabhu-shankar-portfolio.vercel.app)
