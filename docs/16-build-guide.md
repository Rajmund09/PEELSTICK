# 16 — Build Guide, Start to End

The other fifteen files say *what* to build and *why*. This one says what to do
on Monday morning, in order, and how to know when each step is done.

Written for one developer. If there are more of you, the ordering still holds;
the durations shrink.

**How to use it:** work top to bottom. Do not skip a checkpoint. Every
checkpoint is a gate, and a gate you walk past is a problem you'll meet again
later when it's expensive.

---

## Before you write anything (2–3 days)

### Step 0.1 — Settle the three decisions that block everything

| Decision | Where it's discussed | Why it blocks |
|---|---|---|
| App name | `[OPEN-5]`, file 15 | Bundle IDs, store listings and design assets all bake it in |
| Launch market | `[OPEN-6]`, file 15 | Changes language support, compliance and device tiers |
| Native vs React Native | `[OPEN-7]`, files 13 and 15 | Decided provisionally as RN; confirmed by Phase 0 benchmarks |

Check the name against the Indian trademark register, both app stores, and
domain availability before committing. Write each decision as an ADR in
`docs/decisions/` — one page, context / decision / consequences / date.

### Step 0.2 — Accounts and access

- Apple Developer account (₹8,000/year, 24–48h to activate — start now, it's
  the longest lead time in the whole project)
- Google Play Console (one-time ~₹2,000)
- GitHub org or repo
- Cloudflare account (R2 + CDN)
- Sentry free tier

### Step 0.3 — Buy a cheap phone

An Android device in the ₹8,000–12,000 range, 4GB RAM. This is your Tier C
reference device and it decides whether the product works for a large share of
your market. Testing only on your own phone is how a 4.5-second cut-out ships
as "fast."

### Step 0.4 — Skeleton repo

Create the monorepo structure from file 13. Empty folders with a `README.md`
in each is fine. Put this documentation set in `docs/`. Commit.

**Checkpoint 0:** three ADRs written, developer accounts active, repo pushed,
cheap phone in hand.

---

## Phase 0 — Prove the cut-out (3–4 weeks)

**Nothing else matters until this passes.** Do not build UI. Do not build a
database. Do not register a domain.

### Week 1 — Build the evaluation set

Before touching a model, build the thing that judges models.

1. Collect 500 images matching the composition in file 08 (120 people including
   30 complex-hair / 20 dark-skinned-under-poor-lighting / 20 glasses /
   20 occluded; 100 animals; 120 objects; 80 text and screenshots; 80 low-light
   or blurred).
   Sources: your own photos, open-licensed datasets, friends who consent. Do not
   scrape.
2. Hand-label the ground-truth alpha masks. This is tedious and takes most of
   the week. Use any free matting/annotation tool. 500 masks at ~90 seconds each
   is about 12 hours of work.
3. Version the set in `ml/eval/dataset/` with Git LFS. Freeze it. Never add to
   it casually — a changing eval set makes every comparison meaningless.
4. Write `ml/eval/run_eval.py`: takes a model, outputs mean IoU, boundary F1 at
   3px, per-subset IoU, catastrophic failure rate, and the skin-tone-band gap.

### Week 2 — Benchmark three model families

Candidates from file 08: IS-Net/U²-Net lite, MODNet, and one matting-refinement
variant. For each:

1. **Check the licence first.** Several popular saliency models are
   non-commercial. Record the licence in the ADR. A model you can't ship is
   a week wasted.
2. Run `run_eval.py`, commit the results file to `ml/eval/results/`.
3. Convert to Core ML and TFLite. Quantise to int8.
4. Measure latency on all three device tiers.

### Week 3 — The throwaway app

One screen. Pick a photo, show the cut-out, show the elapsed time on screen.
No styling, no navigation, no persistence. Its only job is to let you feel the
latency and look at real edges.

Add the refinement chain from file 06: guided filter, alpha matting on a 12px
boundary band, 3px morphological open, 1px feather. Measure the IoU gain from
each step — some will earn their latency and some won't.

### Week 4 — Judge it honestly

Run 100 random real photos through it. For each, ask yourself one question:
**would I send this to a group chat?** Not "is the IoU good" — would you send it.

Check every Phase 0 exit criterion from file 12:

- [ ] Mean IoU ≥ 0.88
- [ ] Boundary F1 @ 3px ≥ 0.82
- [ ] Hair/fur subset IoU ≥ 0.80
- [ ] Catastrophic failure rate ≤ 2%
- [ ] Skin-tone-band IoU gap ≤ 0.04
- [ ] p90 latency ≤ 2.5s on the mid-range device
- [ ] "Would send this" ≥ 90/100
- [ ] Model licence permits commercial use

**Checkpoint 1 — the real gate.** If these fail after two model families, stop
and reconsider the product. This is the one place in the whole project where
stopping is the right answer, and it costs you one month instead of eleven.

Also confirm `[OPEN-7]` here: if the RN bridge adds meaningful latency to the
create path, go native now, not in month six.

---

## Phase 1 — The Workshop (8–10 weeks)

A complete offline sticker tool. No account. No server. Ship it.

### Week 5 — Foundations

1. Initialise the RN app in `apps/mobile/`. New architecture on.
2. Build the design system **first**, from file 05: colour tokens (both modes),
   type scale, spacing, radii, the four core components (StickerTile,
   StickerPreview, FilterChip, PrimaryButton). Retrofitting a design system onto
   built screens is a rewrite.
3. Build `packages/taxonomy/` — the subject tree from file 04, as the single
   source of truth. Generate the TypeScript union and the Python enum from it.
4. SQLite schema from file 07, with a migration runner from day one.
5. Navigation shell: Library tab, Create action, Wall tab (empty placeholder).

### Week 6 — Port the cut-out into the real app

Move the Phase 0 native modules into `apps/mobile/ios/PeelML/` and
`apps/mobile/android/peelml/`. Wrap them behind a single JS interface in
`src/ml/` so the rest of the app never knows which platform it's on.

Wire the full pipeline from file 06: downscale → segment → refine → trim →
512×512 → WebP → write file + DB row.

**Strip EXIF here**, on device, before the file is written (file 10). Not at
upload. Verify it on both platforms with a photo you know has GPS data.

### Week 7 — Capture

Camera (VisionCamera), gallery picker, share-sheet inbound registration, paste
from clipboard. The share-sheet inbound target is more valuable than it looks —
it removes the "switch apps and go find the photo" step entirely.

### Week 8 — Refine and style

Keep/remove brushes on the UI thread via Reanimated + Skia. Undo/redo stack of
20. Pinch-zoom to 8×. Four border styles. Text with three fonts.

Enforce the minimum font size rule from US-04 — text must stay legible at
96×96, which is the size stickers actually render at in chat. Test by looking
at one in WhatsApp, not in your simulator.

### Week 9 — Classification and the library

1. Integrate the three-head classifier. Store `model_version` on every row
   (file 07) — without it a future regression is unattributable.
2. Confidence thresholds exactly as file 08 specifies. Below threshold goes to
   `unsorted`, never a guess.
3. Library grid, fixed cell height, lazy thumbnails. Test with 2,000 seeded
   stickers and confirm 60fps.
4. Filter rail and vibe chips.
5. Auto alt-text from the template in file 08.
6. Correction flow: two taps, persists, feeds the local k-NN.

### Week 10 — Packs and export

1. Pack CRUD, drag reorder, tray icon, 30-item cap enforced in the DB.
2. Share sheet with WebP + PNG fallback.
3. **WhatsApp native pack install.** This is the fiddliest integration in the
   project — the tray icon dimensions, file size caps and pack metadata are all
   strictly validated. Read the platform docs properly and build the validation
   *before* offering the action, so the error copy can say "tray icon must be
   96×96" rather than failing opaquely.
4. `export_log` writes on every send, powering the learned top-3 targets.

### Week 11 — The Peel animation and polish

The signature moment from file 05: corner curl, 260ms separation, cyan die-line
flash, source desaturates. Respect `prefers-reduced-motion` with a cross-fade.

Then every empty state and error state from file 04 and file 05. Write them
properly — they're the most-seen screens in a new install.

### Week 12 — Accessibility, performance, instrumentation

- Screen reader labels on everything; stickers announce alt text
- 200% font scale, 320pt width, keyboard focus rings
- Both colour modes reviewed on a real device in daylight
- Cold start under 1.5s; time-to-sticker p90 measured and logged
- Analytics events defined in a versioned schema file **before** they ship
- The automated test that fails the build if image bytes reach any third-party
  SDK (file 10)

### Week 13 — Closed beta

200 people in active group chats. Not friends who'll be polite — people who
will actually use it and complain.

Watch four numbers: time-to-sticker p90, cut-out acceptance rate (saved without
manual refine), D7 retention, and pack install rate.

**Checkpoint 2 — ship gate:**

- [ ] p90 time-to-sticker < 5s in production
- [ ] Crash-free sessions ≥ 99.5%
- [ ] D7 retention ≥ 40% in beta
- [ ] Median beta user creates ≥ 10 stickers in week one
- [ ] ≥ 30% of beta users install a pack into WhatsApp
- [ ] Accessibility pass complete
- [ ] EXIF stripping verified on both platforms

### Week 14 — Store submission

Both stores. Budget two weeks for review round-trips; UGC-adjacent apps get
extra scrutiny even without a social layer. Have your privacy policy, data
safety form and support contact ready before you submit, not after rejection.

**This is a real launch.** v1.0 is a complete product.

---

## Phase 2 — Depth (6–8 weeks)

Make the library genuinely good before asking anyone to show it off.

Order matters here — each builds on the last:

1. **Semantic search** (2 wk) — MobileCLIP embeddings, downloaded on first use
   rather than bundled. Brute-force cosine over the user's library. Ship the
   embedding infrastructure first because Peel Live and auto-packs both use it.
2. **Peel Live** (2 wk) — VisionCamera frame processor running segmentation on
   the preview. Throttle to whatever the device sustains; a stuttering preview
   is worse than none.
3. **Multi-subject split** (1 wk)
4. **Auto-pack suggestions** (1 wk) — cluster over the embeddings already there
5. **Repeel** (1 wk) — the background half of the cut-out is already being
   computed, so this is mostly UI
6. **Telegram + Discord export, widget** (1 wk)

**Checkpoint 3:** search used by ≥25% of monthly actives, median library ≥40
stickers, D30 retention ≥20%.

---

## Phase 3 — The Wall (10–12 weeks)

The biggest phase. It introduces the entire backend, accounts, and the whole
trust-and-safety apparatus at once.

### Before you write a line of backend code

**Answer the staffing question.** File 11 requires reviewers on a rota before
the Wall opens — roughly one per 3,000 posts/day, with wellbeing support and
four-hour limits on severe-category queues. If you cannot staff that, the Wall
does not open. Phases 1 and 2 keep running.

This is the single most important sentence in this guide, and it's the one most
likely to be ignored.

### Weeks 1–2 — Backend skeleton

Fastify + TypeScript, Postgres, Redis, R2. Schema from file 07. Migrations
forward-only. Health checks. Structured logs with propagated request IDs.

Write the OpenAPI spec first and generate both the server types and the mobile
client from it. Hand-written clients drift.

### Weeks 3–4 — Identity and Content

Phone OTP with the exact rate limits in file 10 (per phone *and* per IP).
Refresh-token rotation with reuse detection. UUIDv7 everywhere — never
sequential.

Presigned uploads direct to R2, never through the API. Re-encode every upload
server-side, which strips any surviving payload or EXIF.

**Write the IDOR tests now, not later.** One integration test per endpoint
asserting a 404 — not 403 — when a valid token requests someone else's object.
This is the most common vulnerability class in apps like this.

### Weeks 5–6 — Moderation

Build this **before** the social features, not after. If you build posting
first you will be tempted to launch without the scan.

Layer 1 pipeline from file 11, in order. Hash matching against known-bad
databases requires going through proper channels — start that paperwork in
week 1 of this phase, because it takes time. Use hosted providers for the
nudity, violence and minor-likeness classifiers; do not build these yourself.

Build the reviewer tooling: queue, blurred-by-default previews, action log,
appeal state. Append-only `moderation_actions`.

### Weeks 7–8 — Social

Posts, feeds (Drop / Following / Fresh), like, collect, comment, follow, report,
block. Read-time fan-out for Following up to 2,000 follows.

Ranking worker: hourly incremental scores, the formula from file 09, the
Saturday 23:59 UTC freeze, the 20-hour integrity window, Sunday 20:00 local
publish. `frozen_score` written once and never recomputed.

### Weeks 9–10 — Client social layer

Accounts, profiles, the three consent sheets, feed, post composer, Drop banner
and countdown, rank screens, remix and the lineage tree, report and block,
self-serve data export and account deletion.

Also in this phase: motion stickers, opt-in people clustering, Memories,
credit-in-metadata on exported public stickers.

### Weeks 11–12 — Hardening and closed launch

Work the security checklist at the end of file 10, line by line. Load test at
5× projected peak. Rehearse a database restore — an untested backup is a rumour.

Then an **invite-only Wall for 2,000 users, four weeks**, running at least
three full Drop cycles end to end before opening it. You need to see a real
Sunday publish, a real report queue and a real appeal before strangers arrive.

**Checkpoint 4 — Wall gate:**

- [ ] Reviewers hired, trained, rostered
- [ ] Automated scan p95 < 20s
- [ ] Every item in the file 10 security checklist signed off
- [ ] Account deletion verified to genuinely purge, CDN cache included
- [ ] Data export produces a complete, openable archive
- [ ] Load test at 5× peak passes
- [ ] Restore rehearsal completed
- [ ] Three Drop cycles run cleanly in closed beta
- [ ] Both consent sheets reviewed for dark patterns by someone who didn't
      write them

---

## Phase 4 and beyond

Follow file 12. The sequencing there is already dependency-ordered. The one
thing worth repeating: the keyboard extension (D2) is the highest-effort item
in the whole product and also the one most likely to make Peel indispensable.
Don't start it in the same sprint as anything else.

---

## Working rhythm

**Weekly.** Check time-to-sticker p90 and crash-free rate against last week.
Both are leading indicators of everything else.

**Every model change.** Run the eval suite, commit the results file, review the
diff in a pull request. No exceptions, including for "obviously better" models.

**Every release.** Both colour modes on a real device. The create → save →
export path end to end on the cheap phone. Crash-free rate versus the previous
release.

**Monthly.** Re-read file 15. Update the open questions — close the ones you've
decided, add the ones you've discovered. Documentation that stops matching the
product stops being read.

**Every expensive-to-reverse decision.** One ADR, one page. Six months from now
you will not remember why collect outweighs like in the ranking formula, and
the ADR is what stops you relitigating it at 1am.

---

## The order that actually matters

If you remember nothing else from this file, remember this sequence:

1. **Prove the cut-out before building anything else.** Everything rests on it.
2. **Design system before screens.** Retrofitting is a rewrite.
3. **Taxonomy package before four copies of the taxonomy.**
4. **Moderation before posting.** Build the brakes before the engine.
5. **IDOR tests before the endpoints ship**, not after a report.
6. **Ship the Workshop and let it live for a few months** before the Wall opens.

## If you fall behind

Cut scope, not gates. In priority order, the things to drop:

- Motion stickers (Phase 3) → push to Phase 4
- People clustering → push, it's a convenience with regulatory weight
- Sticker Battles, collaborative packs, maker tiers → all Phase 4+, all optional
- Repeel, widget → nice, not load-bearing
- The entire Wall → Phases 1 and 2 are a real, complete, shippable product

Things never to cut: the Phase 0 gate, moderation staffing, the security
checklist, accessibility, EXIF stripping, the eval suite.
