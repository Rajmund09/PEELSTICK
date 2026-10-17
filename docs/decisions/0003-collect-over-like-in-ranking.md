# ADR 0003: Collect-Over-Like in Ranking Formula

- **Status:** Accepted
- **Date:** 2026-10-24
- **Deciders:** Product Lead / Founder

## Context

Social discovery algorithms typically prioritize low-effort signals such as likes and views. In a sticker ecosystem, likes represent passive consumption rather than utility. A sticker's true value lies in whether users save it to use inside real conversations with friends. Furthermore, naive like-based leaderboards favor established accounts with large follower graphs, discouraging new creators and degrading weekly Drop competition.

## Decision

The weekly Drop ranking formula prioritizes high-intent utility signals and normalizes by reach:

```
raw = 5.0 * collects + 3.0 * remixes + 2.0 * unique_commenters + 1.0 * likes + 2.0 * external_sends
quality = raw / (raw + 30)
reach = log10(impressions + 10)
score = (quality / reach) * 100 * newcomer_boost * penalty
```

- **Collects (5.0):** Weighted 5x higher than likes. Saving to one's Book indicates high intent to use in real conversation.
- **Reach Normalization (`log10(impressions + 10)`):** Equalizes competition between accounts with 50,000 followers and fresh creators.
- **Newcomer Boost:** Applies 1.25x for authors who have never placed in the Top 50, sunsetting upon placement.
- **Integrity Window & Frozen Score:** Score calculation freezes Saturday 23:59 UTC, with an automated 20-hour integrity/moderation window before Sunday 20:00 local publication.

## Consequences

### Positive
- Incentivizes creating genuinely usable, high-quality stickers rather than clickbait or engagement loops.
- Democratizes Drop leaderboards, allowing high-craft newcomers to reach top spots.
- Prevents post-publication rank manipulation due to immutable `frozen_score` records.

### Negative / Trade-offs
- Requires strict anti-gaming heuristics and rate limiting on Book collections to prevent bot syndicates.
