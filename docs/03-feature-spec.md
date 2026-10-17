# 03 — Feature Specification

User stories with acceptance criteria. Anything without acceptance criteria is
not a feature, it's a wish.

Format: `US-nn` · priority · epic.

---

## Epic 1 — Capture & Create

### US-01 · P0 · Create a sticker from a gallery image
> As a user, I pick a photo and get a cut-out sticker without any manual work.

**Acceptance criteria**
- Given any image up to 8000×8000px, when the user selects it, then a cut-out
  preview appears within 2.5s on a mid-range device (Snapdragon 6-series class).
- The cut-out MUST have anti-aliased edges; no hard 1px jaggies at 2× zoom.
- If the model finds no confident subject, the app MUST show manual lasso
  selection rather than an error.
- Output MUST be 512×512 WebP, transparent background, ≤ 500 KB.
- No watermark on Workshop-created stickers, ever, on any plan.

### US-02 · P0 · Create from the camera
> I point my camera at something and get a sticker.

- Shutter tap → sticker preview in under 3s end to end.
- If the device supports it, a live segmentation preview SHOULD dim the
  background before capture (see A1).
- Flash, front/rear toggle, and pinch zoom MUST be present. Nothing else.

### US-03 · P0 · Refine the cut-out
> The auto cut-out missed part of my subject, so I fix it.

- Two brushes: **keep** and **remove**. Brush size slider. Undo/redo with at
  least 20 steps.
- Pinch-zoom to 8× with the brush preview scaling correctly.
- A "restore original" action MUST be one tap away.
- Edits MUST be non-destructive until the user taps Save.

### US-04 · P0 · Add text and border
> I caption my sticker.

- Three typefaces, five colours, outline on/off, drag to position, pinch to
  scale and rotate.
- Four border styles per A4.
- Text MUST remain legible at 96×96 (the size stickers render at in chat) —
  enforce a minimum font size relative to canvas.

### US-05 · P1 · Multi-subject split
- When ≥2 subjects are detected with confidence ≥ 0.7, offer "Make N stickers".
- Each becomes a separate sticker in one action, auto-added to the same new pack.

### US-06 · P2 · Motion sticker
- Long-press shutter records 1–3s, output animated WebP ≤ 500 KB, ≤ 30 frames.
- MUST degrade gracefully: if the device can't encode in under 8s, offer a
  static frame instead.

---

## Epic 2 — Library & Organisation

### US-07 · P0 · Automatic categorisation
> I never tag anything, and my stickers are still sorted.

- Every sticker MUST receive, within 5s of creation, at minimum: a top-level
  class (person / animal / object / text / scene / other), a subtype, and a
  confidence score.
- Classification MUST run on-device.
- Confidence < 0.55 → filed under "Unsorted", never guessed into a wrong bucket.
- The user MUST be able to correct any label in two taps, and a correction
  MUST persist and influence future suggestions for that user.

### US-08 · P0 · Browse the library
- Grid view, newest first, with a category filter rail.
- Scroll MUST hold 60fps with 2000 stickers (lazy thumbnail loading, fixed-size
  cells, no layout thrash).
- Long-press a sticker → share / add to pack / edit / delete / details.

### US-09 · P1 · Vibe and intent axes
- In addition to the object taxonomy, each sticker gets an emotion tag and a
  use-intent tag (see B1).
- These appear as their own filter chips: "reactions", "angry", "celebration".

### US-10 · P1 · Search
- Text search over labels, captions, pack names, and user corrections. Results
  in under 300ms for a 2000-sticker library.
- P2: natural-language semantic search over on-device embeddings (B2).

### US-11 · P0 · Packs
- Create a pack, name it, set a tray icon, reorder by drag, max 30 stickers.
- A sticker MAY belong to multiple packs.
- Deleting a pack MUST NOT delete its stickers; confirm this in the dialog copy.

### US-12 · P2 · Auto-pack suggestions
- When ≥8 stickers share a cluster, surface a dismissible suggestion card.
- A dismissed suggestion MUST NOT return for 30 days.

### US-13 · P2 · People clustering
- Opt-in only, with a plain-language explanation screen before the first run.
- Face embeddings stored on-device only, in encrypted storage, never uploaded.
- One switch turns the whole feature off and deletes all embeddings within 24h.

---

## Epic 3 — Sharing & Export

### US-14 · P0 · Share to any app
- System share sheet with the sticker as a transparent WebP *and* a PNG
  fallback, because some targets reject WebP.
- Direct buttons for the three most-used targets on that device, learned from
  the user's own history — not hardcoded.

### US-15 · P0 · Install a pack into WhatsApp
- Uses the platform sticker-pack API. One tap, one system confirm dialog, done.
- MUST validate pack constraints before offering (size, count, tray icon
  dimensions) and explain precisely what's wrong if not, e.g. "Tray icon must
  be 96×96 — tap to pick a different sticker."

### US-16 · P1 · Telegram / Discord export
- Telegram via its pack format; Discord via a zip of correctly sized PNGs.

### US-17 · P2 · Keyboard extension
- Search and insert any owned sticker from inside any other app.
- MUST work with no network. MUST NOT request full keyboard access.

---

## Epic 4 — Account & Profile

### US-18 · P0 · Use the app with no account
- Every Workshop feature works logged out. No nag screens, no counters,
  no "sign up to continue". The only gate is posting publicly.

### US-19 · P1 · Create an account
- Sign up with phone OTP, Google, or Apple. Handle chosen at signup,
  3–20 chars, changeable once per 30 days.
- Age gate at signup; under-13 blocked, 13–17 given a restricted mode (file 11).

### US-20 · P1 · Profile
- Avatar, handle, display name, one-line bio, link field (nofollow, moderated).
- Tabs: Posted / Packs / Book (collected) / Badges.
- Counts shown: followers, saves received, best Drop finish. **Not** a like total.

### US-21 · P2 · Backup and sync
- Opt-in encrypted cloud backup of the library. Off by default.
- Full export of everything the user owns as a zip, self-serve, within the app.

---

## Epic 5 — The Wall (social)

### US-22 · P1 · Post a sticker
- Choose sticker(s), add a caption ≤140 chars, up to 5 tags, choose the current
  Drop or "no theme".
- Posting MUST run the content-safety check before the post is visible (file 11).
- A post MAY be a single sticker or a pack.

### US-23 · P1 · Feed
- Three tabs: **Drop** (this week's theme entries), **Following**, **Fresh**
  (chronological, all posts, no algorithm).
- No infinite autoplay. Pull to refresh. Explicit "you're all caught up" end state.

### US-24 · P1 · Like, comment, save
- Like is a reflex signal. Save adds to the user's Book and is the strong signal.
- Comments: 280 chars, one level of replies only, no threads-of-threads.
- Comment rate limit: 10 per minute, 100 per hour per account.

### US-25 · P1 · Weekly rank
- Published Sunday 20:00 in the user's local timezone from a frozen Saturday
  23:59 UTC snapshot (see file 09 for why these differ).
- Top 50 shown. Top 3 get persistent profile badges.
- The user's own rank is always visible to them, even if it's #4,882.

### US-26 · P2 · Remix with lineage
- Any public post MAY be marked remixable by its maker (default on, toggleable).
- A remix stores `parent_sticker_id`; the ancestry chain is walkable and shown
  as a tree on the sticker's detail screen.
- The original maker receives 20% weight of each descendant's engagement score
  in their own ranking. Depth-capped at 3 generations to prevent farming.

### US-27 · P2 · Follow
- Follow a user or a pack. Following a pack notifies on new additions.
- Follower counts MUST NOT feed the weekly rank.

### US-28 · P1 · Report and block
- Report on every post, comment and profile, reachable in ≤2 taps.
- Block hides both directions immediately and irreversibly until unblocked.

---

## Epic 6 — System

### US-29 · P0 · Offline
- Creation, library, organisation, export all work with no connectivity.
- The Wall shows a clear offline state, not a spinner or a crash.

### US-30 · P0 · Accessibility
- Every sticker gets auto-generated alt text from its classification; the user
  can edit it. Alt text travels with the post.
- Full screen-reader labelling, 4.5:1 contrast minimum, 44×44pt touch targets,
  respects reduced-motion and system font scaling up to 200%.

### US-31 · P1 · Deletion
- Deleting a sticker removes it from the library and all packs immediately.
- Deleting an account removes public content within 24h and all backing data
  within 30 days, with a 14-day grace period to cancel.
