# 14 — Metrics, Growth and Monetisation

## The one metric that matters

**Stickers sent out of the app per active user per week.**

Not installs, not DAU, not session length. A sticker leaving Peel and landing
in a WhatsApp conversation is the entire product working: someone made
something, found it, and used it. Every other number is a leading or lagging
indicator of that one.

Target: **8 external sends per weekly active user.**

Session length is explicitly *not* optimised. A user who opens Peel, makes a
sticker in 6 seconds, sends it and leaves is the success case. An app that
measures itself by time-on-app will eventually build features designed to trap
people, which is the opposite of this product.

---

## Metric tree

```
Stickers sent per WAU
├── Creation rate
│   ├── Time-to-sticker (p50, p90)        ← the latency gate
│   ├── Cut-out acceptance rate            ← % saved without manual refine
│   └── Source mix (camera / gallery / share-in)
├── Findability
│   ├── Search usage rate
│   ├── Search success rate                ← % of searches ending in an action
│   ├── Categorisation correction rate     ← inverse quality signal
│   └── Unsorted share of library
└── Export
    ├── Share-sheet completion rate
    ├── Pack install rate (per platform)
    └── Repeat-send rate                   ← same sticker sent 3+ times
```

`Repeat-send rate` is the sleeper metric. A sticker sent once was a novelty; a
sticker sent five times is part of someone's vocabulary. Track the share of
library that reaches 3+ sends — that's the real measure of library quality.

## Health metrics

| Metric | Target |
|---|---|
| D1 / D7 / D30 retention | 55% / 35% / 20% |
| Crash-free sessions | ≥ 99.5% |
| Time-to-sticker p90 | < 5s |
| Cut-out acceptance (no manual refine) | ≥ 80% |
| Correction rate on categorisation | < 12% |
| Library size at day 30 | median ≥ 40 |

## Wall metrics (Phase 3+)

| Metric | Target |
|---|---|
| Posting rate (monthly actives who post) | 8–12% |
| Drop participation | ≥ 8% of MAU |
| Collect-to-view ratio | ≥ 3% |
| Comment rate per post | ≥ 0.4 |
| Reports per 1,000 posts | < 8 |
| Median time to moderation resolution | < 6h |
| Appeal overturn rate | < 10% |
| Sunday-evening usage spike vs baseline | ≥ 1.6× |

That last one is the direct test of whether the weekly Drop rhythm works. If
there's no Sunday spike, the ceremony isn't landing and the whole weekly
structure needs rethinking.

## Instrumentation rules

- Events defined *before* a feature ships, in a versioned schema file
- No image data, no image hashes, no caption text in any analytics event
- No third-party SDK gets raw event access; events flow through your own
  collector so you can audit what leaves
- Every experiment declares its metric and its stopping rule before it starts

---

## Growth

### The built-in loop
Every sticker sent into WhatsApp is seen by everyone in that group. A cleanly
cut sticker with a caption looks visibly better than a screenshot, and people
ask where it came from. That question is the acquisition channel.

Amplify it without ruining the sticker:
- A 4-pixel corner mark on Wall-posted stickers only (C6), never on Workshop
  stickers
- Pack tray icons carry a small Peel mark — visible in the WhatsApp sticker
  drawer, not on the sticker itself
- Sticker metadata contains a maker credit and a deep link

**Never** put a visible watermark across a sticker. It's the single most hated
pattern in this category and it's why Sticker.ly has the reputation it has.

### Seeding
1. **Phase 1 beta:** 200 people in active group chats, recruited from the
   communities where sticker culture already lives
2. **College campuses:** highest density of group chats per person; a campus
   Drop theme is a cheap, self-contained growth experiment
3. **Regional language communities:** Hindi, Odia, Bengali, Tamil, Telugu
   sticker culture is enormous and poorly served by English-first apps. This is
   the most underrated channel available.
4. **Existing meme accounts:** invite them as founding makers before the Wall
   opens, so it isn't empty on day one

### What not to do
- No paid installs before D7 retention hits 35%. Paying to fill a leaky bucket
  is how seed money disappears.
- No contact-list upload for friend-finding (file 10).
- No fake activity to make the Wall look busy. It gets noticed, and it
  permanently costs more trust than it buys attention.

---

## Monetisation

**Not before Phase 5.** Monetising before the creator ecosystem exists extracts
from an audience you haven't built yet.

### Principles
1. Core creation is free forever. Cut-out, categorisation, packs, export — free.
   Charging for the basic promise would kill the growth loop.
2. No ads in the Wall feed. An ad-funded feed requires maximising attention,
   which requires the engagement mechanics this document has spent fourteen
   files avoiding.
3. Creators earn before the platform takes a large cut.

### Revenue lines, in recommended order

**1. Peel Pro — subscription (₹99/month or ₹799/year)**
- Unlimited animated stickers (free tier: 10/month, because encoding costs
  battery and the constraint is honest)
- Cloud backup and multi-device sync
- Advanced refine tools (edge smoothing, shadow, custom borders)
- Priority processing on low-end devices
- Custom keyboard themes
- Early access to Drop themes

What Pro deliberately does **not** include: no ranking advantage, no extra
visibility, no badge. Paying must never buy standing in the community — that
corrupts the leaderboard, which is the thing people came for.

**2. Creator tips and paid packs (Phase 5)**
Makers sell packs or receive tips. Platform takes 15% after payment
processing — below the industry norm, deliberately, because creator supply is
the scarce resource. Only original content is eligible; anything with an IP
question is excluded (file 11).

**3. Brand Drops (Phase 5)**
A sponsored weekly theme, clearly labelled, with a prize. Works because it fits
the existing format rather than interrupting it. Hard rules: labelled as
sponsored in the theme banner, no influence on ranking, and no brand may sponsor
a theme that requires using their product.

**4. API / B2B (speculative)**
The cut-out pipeline has standalone value to e-commerce and design tools. A
different business with a different sales motion — note it, don't chase it.

### Unit economics sketch

Per monthly active user:
- Storage and CDN: ₹1.20 (only posted content hits the server)
- Compute (feeds, ranking): ₹0.80
- Moderation: ₹2.50 ← the dominant cost, and it scales with posts, not users
- Total: ~₹4.50/MAU/month

Pro at ₹99 with 3% conversion yields ₹2.97/MAU. Add tips and brand Drops and
break-even sits somewhere around 4–5% Pro conversion, which is ambitious but
not unheard of for a tool people use daily.

The number to watch is moderation cost. It's the reason on-device inference
matters so much: creation is free to serve, and only the small fraction of
content that gets posted carries a cost.
