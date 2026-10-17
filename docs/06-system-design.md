# 06 — System Design

## Architectural stance

**The client is the product. The server is the Wall.**

All creation, cut-out, classification, storage and export happen on the device.
The backend exists only for things that are inherently multi-user: posting,
ranking, following, comments, moderation, and optional backup.

Consequences of this choice, which are all deliberate:
- Inference cost is zero regardless of how many stickers get made
- The app works on a train
- The privacy story is true rather than a policy page
- Model improvements ship with app releases, not instantly — accepted trade-off
- Some low-end devices will be slower — handled with a tiered model (file 08)

---

## High-level view

```
┌──────────────────────── DEVICE ────────────────────────┐
│                                                         │
│  Capture ──► Segmentation ──► Classification ──► Store  │
│    │            (on-device)     (on-device)       │     │
│    │                                              ▼     │
│    │                                     Local DB + FS  │
│    │                                              │     │
│    └──────────── Export / Share sheet ◄───────────┘     │
│                                                   │     │
└───────────────────────────────────────────────────┼─────┘
                                                    │ only when
                                                    │ the user posts
                          ┌─────────────────────────▼──────────────┐
                          │            API Gateway                  │
                          │         (auth, rate limit)              │
                          └─┬────────┬────────┬────────┬───────────┘
                            │        │        │        │
                     ┌──────▼─┐ ┌────▼───┐ ┌──▼─────┐ ┌▼────────┐
                     │Identity│ │ Content│ │ Social │ │Moderation│
                     └────┬───┘ └────┬───┘ └───┬────┘ └────┬─────┘
                          │          │         │           │
                     ┌────▼──────────▼─────────▼───────────▼────┐
                     │     PostgreSQL          Redis      S3     │
                     └───────────────────────────┬───────────────┘
                                                 │
                                        ┌────────▼────────┐
                                        │ Worker queue    │
                                        │ · thumbnails    │
                                        │ · safety scan   │
                                        │ · rank compute  │
                                        │ · notifications │
                                        └─────────────────┘
```

---

## Services

### Identity
Signup, OTP, OAuth (Google/Apple), sessions, handles, age gating, account
deletion. Issues short-lived access tokens (15 min) and rotating refresh
tokens (30 days, single-use, reuse-detection enabled).

### Content
Post creation, sticker upload, pack upload, CDN URL issuance, remix lineage
writes, deletion cascade. Owns the S3 object lifecycle.

### Social
Feeds, follows, likes, collects, comments, notification fan-out.
The only service allowed to write engagement counters.

### Moderation
Automated pre-publish scanning, report intake, queue management, enforcement
actions, appeal state. Deliberately a separate service so it can be given
different access controls and audit logging than everything else.

### Ranking (worker, not a service)
Hourly incremental score updates; weekly freeze and publish. See file 09.

---

## Key request flows

### Creating a sticker (no network at all)

```
1. User picks source
2. Downscale to 1024px long edge for inference
3. Segmentation model → alpha mask
4. Mask refinement: guided filter + 1px feather, alpha matting on hair edges
5. Trim to bounding box, pad 4%, resize to 512×512
6. Classification model → subject / vibe / intent + confidences
7. Encode WebP (quality 85, lossless alpha)
8. Write file to app-private storage, row to local DB
9. Generate alt text from labels
10. Show Peel animation, present post-save sheet
```

Target p90 on a mid-range device: 2.5s from selection to preview.
Steps 3 and 6 run concurrently with step 7's encoder warm-up.

### Posting to the Wall

```
1. Client checks auth; if none → signup
2. Client requests a presigned upload URL (Content service)
3. Client uploads the WebP directly to object storage — never through the API
4. Client POSTs post metadata with the object key
5. Content service creates the post in state `pending_review`
6. Worker runs the safety pipeline (file 11)
   ├── pass      → state `live`, fan out to feeds
   ├── uncertain → state `pending_review`, human queue, author sees "in review"
   └── fail      → state `rejected`, author notified with reason and appeal link
7. Thumbnails generated at 96, 256, 512
```

Nothing is publicly visible before step 6 resolves. Median time to live should
be under 20 seconds; the UI says "in review" rather than pretending it's live.

### Feed read

```
GET /feed?tab=drop&cursor=...
1. Gateway validates token, applies rate limit
2. Social service checks Redis for the precomputed feed page
   ├── hit  → return
   └── miss → query Postgres, cache 60s
3. Response contains CDN URLs with 24h signed expiry
4. Client caches images on disk, LRU capped at 200MB
```

Fan-out strategy: **read-time fan-out** for the Following tab (query who you
follow, pull their recent posts) up to 2,000 follows; above that, switch that
account to a precomputed timeline. Write-time fan-out for everyone from day one
would cost more than the product earns for the first year.

---

## Storage

| Data | Where | Why |
|---|---|---|
| Sticker files (local) | App-private FS, `/stickers/{uuid}.webp` | Not in the public gallery — no accidental exposure |
| Local metadata | SQLite | Fast local queries, works offline |
| On-device embeddings | SQLite, encrypted | Semantic search and clustering |
| Posted sticker files | S3 + CDN | Public read via signed URLs |
| Users, posts, graph | PostgreSQL | Relational, needs joins and transactions |
| Counters, feeds, sessions | Redis | Hot path |
| Moderation evidence | S3, separate bucket, restricted IAM, 90d retention | Legal defensibility, tight access |
| Analytics events | Event store / warehouse | Aggregated only, no raw image data |

Object key format: `stickers/{yyyy}/{mm}/{sticker_id}/{size}.webp`
Dated prefixes make lifecycle rules and cold-storage transitions trivial.

---

## Scale targets and what breaks first

Design for 100k MAU at launch scale, with a clear path to 1M.

| Metric | Launch | 1M MAU |
|---|---|---|
| Stickers created/day | 300k | 3M (99% never leave the device — zero server cost) |
| Posts/day | 12k | 150k |
| Feed reads/day | 900k | 12M |
| Peak RPS | 120 | 1,600 |
| S3 growth | 4 GB/day | 50 GB/day |

**What breaks first, in order:**
1. **Feed reads** — fix with aggressive Redis caching and CDN edge caching of
   the Drop tab, which is identical for everyone
2. **Ranking recompute** — becomes a batch job over millions of rows; move from
   hourly full recompute to incremental score deltas early
3. **Notification fan-out** on a viral post — cap fan-out, batch, and make
   like-notifications digest-only above 100/hour
4. **Moderation queue** — the human bottleneck; plan staffing against posts/day,
   not users

---

## Reliability

- Stateless services, minimum 2 replicas, rolling deploys
- Postgres primary + read replica; replicas serve feed reads
- Health checks at `/healthz` (liveness) and `/readyz` (dependency checks)
- Graceful degradation ladder, in this order:
  1. Ranking stale → show last published, never a blank screen
  2. Feed cache down → serve from Postgres, slower but alive
  3. Content service down → Wall becomes read-only, Library untouched
  4. Everything down → app is still fully functional for creation and export
- Backups: Postgres PITR with 7-day window, daily snapshot to a separate
  region, and a **restore rehearsal every quarter**. An untested backup is a
  rumour.

## Observability

- Structured JSON logs, request IDs propagated end to end
- Traces on the post-creation and feed-read paths
- Client metrics: time-to-sticker, segmentation failure rate, crash-free rate,
  export success rate per target app
- Alerts that page a human: p99 feed latency > 2s for 5 min; moderation queue
  depth > 500; post success rate < 98%; time-to-sticker p90 > 5s in a release
- Alerts that don't page: everything else
