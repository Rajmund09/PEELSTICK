<div align="center">

<img src="apps/mobile/assets/logo.jpg" width="96" height="96" alt="Peel Logo" style="border-radius: 22px;" />

# Peel

**Peel anything. Stick it anywhere.**

Instant sticker creation with automatic categorisation, tactile 3D design, native sharing, and a sticker-native social layer.

*Repo and package name: `peelstick` · Product / display name: Peel*

[![Status](https://img.shields.io/badge/status-active-00D97E)]()
[![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android%20%7C%20Web-FF2E97)]()
[![API](https://img.shields.io/badge/api-Fastify%20%2B%20TypeScript-00B8FF)]()
[![License](https://img.shields.io/badge/license-TBD-inactive)]()

[Product Vision](docs/01-product-vision.md) · [Feature Spec](docs/03-feature-spec.md) · [System Design](docs/06-system-design.md) · [Build Guide](docs/16-build-guide.md)

</div>

---

## What this is

Making a sticker today takes three apps and four minutes: screenshot, background remover, upload, watermark, save, switch apps, import. A sticker is a reaction, and a reaction has a shelf life of about fifteen seconds—any tool slower than that has already lost.

Peel cuts that down to one tap. Pick a photo, drop an image, or use the camera, get a die-cut sticker in seconds, and automatically organise it across **Subject**, **Vibe**, and **Intent**. Save packs for WhatsApp/Telegram export, or share your best stickers to **The Wall**—a sticker-only social feed with **Weekly Drops**, rankings, likes, collects, comments, and full remix attribution.

Two products in one app:

| | The Workshop | The Wall |
|---|---|---|
| **What** | Private creation & Pinterest-style masonry library | Public sticker-only social feed |
| **Requires an account** | No | Optional (demo maker sign-in supported) |
| **Works offline** | Fully | Cached locally |
| **Who it's for** | Everyone | Makers who want an audience |

---

## Key Features Built

### Mobile & Web Client (`apps/mobile`)
- **Custom App Identity & Design System**
  - Matrix obsidian dark palette (`#0A0F0D`, `#151E1A`) with neon emerald (`#00D97E`), hot magenta (`#FF2E97`), and electric cyan (`#00B8FF`) accents, plus full **System / Light / Dark** switching.
  - **Duolingo-style 3D tactile buttons & chips** with solid bottom bevel lips and spring press animations.
  - **Custom Peel app logo** (`apps/mobile/assets/logo.jpg`) and **6 bundled 3D glossy die-cut sticker assets** (`apps/mobile/assets/stickers/`) that render offline on Android, iOS, and Web.
  - Animated **MatrixSweepLine**, pulsing **Streak (`7`) & live `XP` pills**, **PeelSpinner**, **ScanBeamOverlay**, **ShimmerCard**, floating frosted **Toast** notifications, and native **Ionicons** via `@expo/vector-icons`.
- **The Workshop (`LibraryScreen`)**
  - Responsive **Pinterest-style masonry grid** (2 columns phone, 3 tablet, 4 desktop).
  - Instant search, sort (`Newest / Subject / Vibe`), live category counts, and vibe filter chips.
  - **Sticker Packs Builder** (WhatsApp-ready, up to 30 stickers per pack) with preview carousel and pack management modal.
  - Sticker detail modal with **Post to The Wall**, **Share / Save**, **Edit / Remix**, **Add to Pack**, and **Delete**.
- **Interactive Cutout Studio (`CutoutScreen`)**
  - **Magic Auto-Peel** with animated cyan **ScanBeamOverlay** and sensitivity presets (`18 / 36 / 54 / 70%`).
  - **Real HTML5 Canvas** pixel flood-fill removal, Remove/Keep brush strokes, and `ImageData` Undo/Redo on **Web**.
  - Interactive **Cut Shapes (`Squircle / Circle / Card`)**, **Vinyl Borders (`White / Die-Line / Shadow / None`)**, native `PanResponder` brush strokes, live caption pill overlay, and editable **3-axis smart tags** on **Android, iOS & Web**.
- **Capture Sheet (`CaptureSheet`)**
  - Web **drag-and-drop** zone, **Clipboard paste**, **Camera**, **Gallery file picker**, and instant bundled sample stickers.
- **The Wall (`WallScreen`) & Profile (`ProfileModal`)**
  - **Weekly Drop #38** hero banner with live countdown timer and **Rankings Leaderboard** modal.
  - `Trending`, `New`, and `Drop #38` filters, maker tier badges (`Foil`, `Die-Cutter`, `Cutter`, `Peeler`), likes, collects, remixes with attribution, and keyboard-safe comments drawer.
  - **Profile & Settings** modal with maker sign-in, library stats, appearance toggle, **JSON Backup Export**, and **Reset Showcase**.

### Backend API (`apps/api`)
Fastify + TypeScript service with Helmet, CORS, rate limiting, and passing `node:test` integration tests:

| Endpoint | Description |
|---|---|
| `GET /health` | Service health status |
| `GET /v1/taxonomy` | Single-source-of-truth 3-axis taxonomy (`subjects`, `vibes`, `intents`) |
| `GET /v1/wall/posts` | Wall feed (`?filter=trending\|new\|drop`) |
| `POST /v1/wall/posts` | Create a new Wall post (with optional Drop entry) |
| `POST /v1/wall/posts/:id/like` | Like a post |
| `POST /v1/wall/posts/:id/comments` | Add a comment |
| `GET /v1/drops/current` | Active Weekly Drop metadata |
| `GET /v1/drops/current/leaderboard` | Ranked Drop #38 leaderboard |
| `POST /v1/reports` | Safety report intake |

---

## Core Principles

1. **Five seconds or it failed.** Fast capture-to-sticker workflow.
2. **On-device by default.** Creation and library live locally until you choose to post.
3. **No account required to create.** The Workshop works fully offline.
4. **Organisation is invisible.** Automatic 3-axis categorisation (`Subject · Vibe · Intent`).
5. **Credit is structural.** Remix lineage is stored and displayed.

---

## Repository Structure

```text
peelstick/
├── apps/
│   ├── mobile/     Expo React Native client (iOS, Android, Web) + assets
│   └── api/        Fastify + TypeScript backend API & integration tests
├── packages/       @peelstick/taxonomy, @peelstick/shared-types, @peelstick/config
├── docs/           Product spec, ADRs, and operational runbooks
├── ml/             Model evaluation harness (ml/eval/run_eval.py)
├── infra/          Docker & Terraform configuration
└── design/         Design references and exports
```

---

## Tech Stack

| Layer | Choice |
|---|---|
| Mobile & Web | React Native / Expo 52 + TypeScript + `@expo/vector-icons` |
| Backend | Node.js + TypeScript (Fastify 4) |
| Data (planned / local) | PostgreSQL 16, Redis, Cloudflare R2 · Local persistence store |
| Shared Packages | `@peelstick/taxonomy`, `@peelstick/shared-types`, `@peelstick/config` |

---

## Getting Started

```bash
# Install dependencies across workspaces
npm install

# Build shared packages & API
npm run build

# Run API integration tests
npm test --workspace=@peelstick/api

# Typecheck the mobile/web client
npx tsc --noEmit -p apps/mobile/tsconfig.json

# Start the Expo client (scan QR in Expo Go for Android/iOS)
npm run start --workspace=apps/mobile

# Or run in the browser
npm run web --workspace=apps/mobile

# Start backend API in dev mode (http://localhost:4000)
npm run dev:api
```

---

## License

TBD — to be added before public release.

## Author

Built by [Raj](https://github.com/Rajmund09) · [portfolio](https://prabhu-shankar-portfolio.vercel.app)
