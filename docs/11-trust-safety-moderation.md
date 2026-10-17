# 11 — Trust, Safety and Moderation

An app that makes it trivially easy to cut a person out of a photo and publish
it is an app that makes harassment trivially easy. This is not a
nice-to-have chapter. If the moderation stack isn't ready, the Wall doesn't
launch — the Workshop can ship alone, and should.

---

## Abuse cases, ranked by severity

| # | Abuse | Severity | Likelihood |
|---|---|---|---|
| A1 | CSAM uploaded or created | Critical | Low but non-zero |
| A2 | Non-consensual intimate imagery | Critical | Medium |
| A3 | Targeted harassment — stickers of a real person made to mock them | High | **High** |
| A4 | Sexual content involving minors' images that isn't explicit but is sexualising | Critical | Medium |
| A5 | Hate symbols, slurs, extremist imagery | High | Medium |
| A6 | Graphic violence / gore | High | Medium |
| A7 | Doxxing via stickers of documents, screenshots, ID cards | High | Medium |
| A8 | Impersonation of a real person or brand | Medium | High |
| A9 | Copyright / trademark infringement | Medium | **Very high** |
| A10 | Spam, scams, engagement farming | Low | Very high |

A3 is the one that will define this product's reputation. Cutting someone out
of a photo and adding a caption is *the* mechanic of school bullying, and Peel
makes it a one-tap operation. Design for it from day one.

---

## The moderation stack

### Layer 0 — Structural prevention
Cheapest and most effective. Nothing to review if it never happens.

- The Workshop is private by default; posting is an explicit, separate action
- No DMs, so no private harassment channel exists
- No follower-count-driven ranking, which removes most spam incentive
- Rate limits halved for accounts under 48h old
- Consent reminder when posting a sticker containing a detected face
- Comments are one level deep, which kills pile-on threads

### Layer 1 — Automated pre-publish scan
Runs on every post before it becomes visible. Target: under 20 seconds.

```
1. Perceptual hash → match against known-bad hash databases (CSAM,
   terrorist content). Any match: block, preserve evidence, report to the
   relevant authority per legal obligation, suspend the account.
2. Nudity / sexual content classifier          → block or age-gate
3. Violence / gore classifier                  → block or warn-screen
4. Hate symbol detector                        → human queue
5. OCR on baked-in text → slur and PII lexicon → human queue
6. Minor-likeness detector → if a minor is detected AND any sexual or
   violence signal fires → hard block, escalate immediately
7. Caption and tags → text classifier          → block or queue
```

Outcomes: `pass` → live · `uncertain` → human queue, author sees "in review" ·
`fail` → rejected with a reason and an appeal link.

Tune thresholds **toward over-blocking on categories A1, A2 and A4** and toward
under-blocking on A9. A wrongly blocked meme is an annoyance; a wrongly
published CSAM image is a catastrophe and a crime. These are not symmetric
errors and the thresholds must not be symmetric either.

### Layer 2 — Human review
Queue prioritised by: severity × report count × author reach.

Staffing model: one reviewer per ~3,000 posts/day, plus escalation cover. At
12k posts/day that's 4 reviewers. Budget for it before opening the Wall — an
unstaffed queue is the same as no moderation, except that it also generates
false confidence.

Reviewer requirements: mandatory wellbeing support and rotation limits for
anyone reviewing A1/A2 material, blurred-by-default previews, and no reviewer
working that queue for more than four hours in a day. This is a duty of care,
not an optional policy.

SLA: A1/A2 within 1 hour · A3–A7 within 12 hours · A8–A10 within 72 hours.

### Layer 3 — Community
- Report in ≤2 taps from every post, comment and profile
- Reporter identity never shown to the reported party
- Reports from historically accurate reporters weighted higher
- Deliberately abusive reporting is itself a violation
- Every reporter gets an outcome notification. Reporting into silence is why
  people stop reporting.

### Layer 4 — Enforcement ladder

| Strike | Action |
|---|---|
| 1 | Content removed, notice explaining which rule and why |
| 2 | Removal + 24h posting suspension |
| 3 | Removal + 7-day suspension |
| 4 | Account suspended pending review |
| Severe (A1, A2, A4) | Immediate permanent ban, no ladder, evidence preserved, reported to authorities as legally required |

Strikes expire after 180 days. Every action is appealable once, reviewed by a
different person than the one who actioned it.

---

## The consent problem, specifically

Peel's core mechanic is extracting a person from a photo. That person has no
account and no voice in the system.

**What's in place:**
- A reminder at post time when a face is detected (Layer 0)
- A first-class report reason: "This is me, or someone I know, posted without
  consent" — with expedited handling and removal as the default outcome when
  the claim is plausible and the content is plausibly of the reporter
- No cross-user face matching, ever (file 10), so the app cannot be used to
  find all stickers of a particular person
- Named individuals cannot be tagged in a post; you can caption, but there's no
  structural mechanism for aggregating content about a person

**What's honestly not solved:** someone can still make a cruel sticker of a
classmate and post it, and it will be visible until reported. The mitigations
reduce reach and speed up removal; they don't prevent the act. Anyone building
this should hold that clearly rather than assume a classifier fixes it.

`[OPEN-4]` Should a face-detected post default to followers-only visibility
unless the author confirms consent? It would cut A3 harm substantially and
would also add friction to the most common legitimate use — friends making
stickers of friends. Worth an experiment.

---

## Minors

- Under-13: blocked at signup. Detected later → account frozen, content hidden,
  guardian contact path offered.
- 13–17: private profile by default, no Wall posting until the guardian-consent
  flow exists (Phase 4), not discoverable in search, no link field on profile.
- Any post where the minor-likeness detector fires alongside a sexual or
  violent signal: hard block, immediate escalation, no automated appeal.
- A dedicated, prominent reporting path for content involving minors, reachable
  without an account.

---

## Copyright

The highest-volume issue and the lowest severity. Most stickers will be cut
from films, cricket matches, TV and memes.

Stance: notice-and-takedown. A clear, working rights-holder reporting channel.
No proactive content-ID matching at launch — the cost is enormous and the
volume of legitimate transformative use is very high. Repeat-infringer policy
documented and actually enforced, because that's the condition on which safe
harbour depends in most jurisdictions.

Explicitly *not* offered: monetisation of stickers made from third-party IP.
The moment money is involved the legal analysis changes, which is another
reason monetisation is Phase 5.

---

## Community guidelines — the public version

Short, plain, in the app's voice. Legalese is for the terms of service.

> **What Peel is for**
> Making stickers. Sending them to people. Showing off the good ones.
>
> **Don't post**
> - Anything sexual involving anyone under 18. This gets reported to the
>   authorities, not just removed.
> - Intimate images of anyone who didn't agree to them being shared.
> - Stickers made to humiliate a specific person.
> - Hate symbols, slurs, or content attacking people for who they are.
> - Gore, or violence presented as entertainment.
> - Someone's documents, address, phone number, or ID.
> - Pretending to be someone you're not.
> - Fake engagement, bought likes, or ring voting.
>
> **If you're in a sticker you didn't agree to**
> Report it. Tap the post, choose "This is me". It goes to the top of the
> queue and usually comes down the same day. You don't need an account.
>
> **If we get it wrong**
> Appeal once, and a different person looks at it.

---

## Transparency

Publish quarterly from the first quarter the Wall is live:
- Posts removed, by category
- Accounts actioned, by severity
- Reports received and median resolution time
- Appeals received and overturn rate
- Government and legal requests received

The overturn rate is the number that matters and the number nobody wants to
publish. Publish it — it's the only public evidence that the appeal process is
real.
