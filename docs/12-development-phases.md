# 12 — Development Phases

Sequencing principle: **the Workshop must be a beloved product before the Wall
opens.** A social app with no content is dead on arrival; a social app built on
top of 50,000 people who already have full sticker libraries starts warm.

A second principle, worth stating because it's the most common way projects
like this die: *every phase ships to real users.* Nothing sits unreleased
waiting for the next phase.

---

## Phase 0 — Prove the hard part (3–4 weeks)

The entire product rests on one question: can the cut-out be good enough,
fast enough, on a cheap phone?

**Build**
- A throwaway app: pick photo → segment → show result. No UI polish, no DB.
- The 500-image evaluation set from file 08, hand-labelled.
- Benchmark 3 model candidates across 3 device tiers.

**Exit criteria**
- Mean IoU ≥ 0.88 on the eval set
- p90 latency under 2.5s on a mid-range device
- Fairness gap across skin-tone bands ≤ 0.04
- 90%+ "would send this" on a manual rating of 100 outputs

**If these fail:** stop and reconsider. A slow or ugly cut-out cannot be
recovered by good design, a clever social layer, or marketing. This is the
phase most teams skip and most regret skipping.

---

## Phase 1 — The Workshop (8–10 weeks)

A complete, shippable, offline sticker tool. No account, no server, no Wall.

**Build**
- Capture from camera, gallery, share-sheet inbound, paste
- Cut-out + refine brushes + undo
- Text and four border styles
- Local library with the three-axis auto-categorisation
- Filter rail, vibe chips, basic text search
- Packs, with native WhatsApp pack install
- Share sheet export with learned top-3 targets
- Full accessibility pass, both colour modes
- Analytics (aggregate only, no image data)

**Explicitly not in Phase 1:** any account, any server, any social feature.

**Exit criteria**
- p90 time-to-sticker under 5s, measured in production
- Crash-free sessions ≥ 99.5%
- 40%+ D7 retention in a closed beta of 200 users
- Median beta user creates ≥ 10 stickers in week one
- At least 30% of beta users install a pack into WhatsApp

**Release:** public launch, app stores, both platforms. This is a real product.

---

## Phase 2 — Depth in the Workshop (6–8 weeks)

Make the library genuinely good before asking anyone to show it off.

**Build**
- Peel Live (camera viewfinder cut-out) — A1
- Multi-subject split — A5
- Semantic natural-language search — B2
- Auto-pack suggestions — B6
- Repeel / background reuse — A3
- Telegram and Discord export
- Home-screen widget
- Correction-driven personalisation (file 08)

**Exit criteria**
- Search used by ≥ 25% of monthly actives
- Median library size ≥ 40 stickers
- D30 retention ≥ 20%

---

## Phase 3 — The Wall opens (10–12 weeks)

The largest phase, because it introduces the entire backend, accounts, and the
whole trust-and-safety apparatus at once. Do not compress it.

**Build — backend**
- Identity, Content, Social, Moderation services
- Postgres, Redis, S3, CDN, worker queue
- Full moderation stack (file 11) — Layers 0, 1, 2, 3, 4
- Rate limiting, audit logging, backup and restore rehearsal

**Build — client**
- Accounts, profiles, consent sheets
- Post, feed (Drop / Following / Fresh), like, collect, comment
- Weekly Drop and ranking with the integrity window
- Remix with lineage and the lineage tree
- Report and block
- Data export and self-serve account deletion

**Also in this phase**
- Motion stickers — A2
- People clustering, opt-in — B3
- Memories — B4
- Credit-in-metadata on exported public stickers — C6

**Exit criteria — all must hold before general release**
- Moderation reviewers hired, trained and rostered
- Automated scan p95 under 20s
- Security checklist (file 10) fully signed off
- Account deletion verified to genuinely purge
- Load test at 5× projected peak passes
- Closed launch first: invite-only Wall for 2,000 users for four weeks, with
  a real Drop cycle run end to end before opening it

**Do not open the Wall without staffed moderation.** If hiring slips, the Wall
slips. Phases 1 and 2 keep earning in the meantime.

---

## Phase 4 — Community depth (8–10 weeks)

**Build**
- Peel Keyboard extension — D2
- Collecting and the public Sticker Book — C4
- Maker tiers — C5
- Collaborative packs — C7
- Sticker Battles — C3
- Guardian-consent flow for 13–17 posting
- Optional encrypted cloud backup and multi-device sync
- First transparency report published

**Exit criteria**
- Keyboard used by ≥ 15% of actives weekly
- Drop participation ≥ 8% of monthly actives
- Moderation SLAs met for two consecutive months
- Appeal overturn rate under 10% (higher means Layer 1 is too aggressive)

---

## Phase 5 — Sustainability (ongoing)

**Candidate work, each requiring its own decision**
- Creator monetisation: tips, paid packs, revenue share
- Peel Pro subscription (file 14)
- Brand and artist partnerships for Drop themes
- Web app for pack management
- Text-to-sticker generation, *only* with a dedicated safety budget
- Federated learning for model improvement

Nothing here should start until the core loop is healthy and the moderation
stack is boring.

---

## Timeline summary

| Phase | Duration | Cumulative | Ships |
|---|---|---|---|
| 0 Feasibility | 3–4 wk | ~1 mo | Internal only |
| 1 Workshop | 8–10 wk | ~3.5 mo | **Public v1.0** |
| 2 Depth | 6–8 wk | ~5.5 mo | v1.5 |
| 3 Wall | 10–12 wk | ~8.5 mo | v2.0 |
| 4 Community | 8–10 wk | ~11 mo | v2.5 |
| 5 Sustainability | ongoing | — | — |

Roughly 11 months to the full vision, with a real product in users' hands at
month 3.5.

## Team shape

| Phase | People |
|---|---|
| 0 | 1 ML engineer |
| 1 | 2 mobile, 1 ML, 1 designer (part-time) |
| 2 | 2 mobile, 1 ML, 1 designer |
| 3 | 2 mobile, 2 backend, 1 ML, 1 designer, 1 T&S lead, 4 reviewers |
| 4+ | +1 backend, +1 mobile |

**If you are building this solo:** Phase 0 and Phase 1 are achievable alone and
are the whole of the value proposition. Phase 3 is not a solo project — not
because of the code, but because moderation requires humans with a rota. The
honest solo roadmap is: ship the Workshop, build an audience, then find
collaborators or funding for the Wall.

## Definition of done, every phase

- Feature-flagged and rolled out gradually
- Accessibility pass completed
- Both colour modes reviewed on a real device
- Analytics events defined before the feature ships, not after
- Error and empty states written and reviewed
- Crash-free rate and time-to-sticker checked against the previous release
- Documentation in this set updated — specifically file 15's open questions
