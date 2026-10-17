# 09 — Ranking and Feed Design

Your brief asks for a weekly rank. The design question isn't *how to sort* —
it's *what to reward*, because whatever the leaderboard rewards is what the
community will become within about six weeks.

## What the rank should reward

**Stickers people actually use.** Not stickers people glance at. The whole
point of Peel is that a sticker gets sent into a real conversation. So the
strongest signal is **collect** (someone put it in their own Book to use
later), not **like** (a reflex that costs nothing).

Signal weights:

| Signal | Weight | Reasoning |
|---|---|---|
| Collect | 5.0 | Costs intent. The nearest thing to "I will use this." |
| Remix | 3.0 | Someone built on it. Strong creative endorsement. |
| Comment (unique authors) | 2.0 | Costs effort. Unique-author-capped to stop reply-farming. |
| Like | 1.0 | Cheap, noisy, but real. |
| External send | 2.0 | Sticker exported out of the app by a non-author. The truest signal, and the hardest to fake. |

## The formula

```
raw = 5.0·collects + 3.0·remixes + 2.0·unique_commenters
    + 1.0·likes + 2.0·external_sends

quality  = raw / (raw + 30)                     saturating: prevents runaway
                                                 scores, compresses the top

reach    = log10(impressions + 10)              normalise for exposure

score    = (quality / reach) · 100 · newcomer_boost · penalty
```

### Why divide by reach
Without it, an account with 50k followers wins every week forever, the
leaderboard stops being informative, and new makers leave in month two. A
sticker seen 200 times and collected 60 times is objectively better than one
seen 90,000 times and collected 900 times. The rank should say so.

### newcomer_boost
```
1.25  if the author has never placed in a Drop top 50
1.10  if the author has fewer than 100 followers
1.00  otherwise
```
Sunsets automatically the first time someone places. This is a deliberate thumb
on the scale, and it should be stated publicly rather than hidden — an opaque
thumb on the scale is what people mean when they say an algorithm is unfair.

### penalty
```
0.0   removed by moderation
0.3   confirmed engagement manipulation
0.5   reused content without lineage (perceptual hash match to an existing sticker)
1.0   clean
```

### Minimum threshold
A post needs ≥ 25 impressions and ≥ 5 engagements to be ranked at all.
Otherwise a post with 1 impression and 1 collect scores infinitely well —
this is the single most common leaderboard exploit and it's cheap to close.

---

## The weekly cycle

```
Mon 09:00 local   New Drop theme announced, push sent, entries open
Mon–Sat           Entries accumulate, live provisional rank visible
Sat 23:59 UTC     FREEZE — engagement snapshot taken, scores written
Sun 00:00–20:00   Integrity pass: manipulation detection, moderation sweep,
                  manual review of top 20 by a human
Sun 20:00 local   Results published, ceremony animation, badges awarded
```

**Why the freeze is UTC but publication is local.** A single global freeze
instant means everyone competes on exactly the same window — no timezone
advantage. But a results *notification* at a uniform UTC time would land at
4am for a third of users. So: one global deadline, local celebration.

**Why 20 hours between freeze and publish.** It's the integrity window. A
leaderboard published without a manipulation sweep will be gamed within three
weeks and will never recover its credibility. The top 20 in particular get
human eyes before anyone sees them.

`frozen_score` is written once at freeze and never recomputed. A published
leaderboard that quietly changes afterwards destroys trust faster than a wrong
one.

---

## Anti-manipulation

| Attack | Detection | Response |
|---|---|---|
| Engagement pods (mutual liking rings) | Graph analysis: cliques with abnormally reciprocal interaction and near-zero outside engagement | Discount intra-clique signals to 0.2 weight |
| Fake accounts | Device fingerprint clustering, signup velocity per IP, phone-number reuse | Signals from accounts < 48h old weighted 0.3 |
| Bought engagement | Sudden rate spikes inconsistent with impression growth | Flag for review, apply 0.3 penalty if confirmed |
| Repost farming | Perceptual hash against the whole corpus | 0.5 penalty, offer to convert into a proper remix with lineage |
| Comment farming | Unique-author cap already in the formula | Structural, no action needed |
| Self-engagement | Author's own signals excluded at query level | Structural |

All of this is intentionally boring and mostly structural. Structural defences
don't need a team watching dashboards.

---

## Feed tabs

**Drop** — this week's entries. Sort: a light shuffle within score bands so the
top isn't frozen all week (otherwise the Monday leader wins by exposure alone,
reintroducing the problem the reach divisor solved). Bands of 50, shuffled
within, reshuffled per user session.

**Following** — strictly chronological, posts from followed accounts and packs.
No algorithm, ever. If someone chose to follow, they get the posts.

**Fresh** — everything live, newest first, with three filters: subject class,
"no theme", and language. This is the discovery surface for people who don't
care about the competition. Deliberately chronological at launch; any ranked
"For You" feed is a Phase 5 decision with a real discussion about what it
would do to the product's character. `[OPEN-3]`

**No infinite scroll.** Each tab loads 5 pages, then shows a genuine end
state: "That's this week. Come back Sunday for results." This is a product
values decision and it will slightly reduce session length. That's the intent.

---

## Badges

| Badge | Criteria | Persistence |
|---|---|---|
| Drop Winner | #1 in any Drop | Permanent, shows the week |
| Podium | Top 3 | Permanent |
| Top 50 | Top 50 | Permanent, count shown |
| First Peel | First published post | Permanent |
| Most Collected | Highest collect count in a Drop, even if not #1 overall | Permanent |
| Remixed | A sticker of yours has 25+ descendants | Permanent |

Notice what isn't here: nothing for streaks, nothing for daily logins, nothing
for posting volume. Badges reward outcomes, never attendance. Attendance badges
are how an app starts producing anxiety instead of stickers.
