# 15 — Risks and Open Questions

## Risk register

Scored 1–5 for likelihood (L) and impact (I).

### R-01 · Cut-out quality isn't good enough · L2 I5
The whole product rests on this. If edges are ragged on hair and fur, people
won't send the stickers, and no amount of design or community fixes it.
**Mitigation:** Phase 0 exists solely to answer this before any other money is
spent. Hard exit criteria. A person-specialised matting path. Excellent manual
refine as the safety net.

### R-02 · The Wall never reaches critical mass · L4 I3
Most social features in tool apps are ghost towns. This is the most *likely*
risk in the register.
**Mitigation:** The Workshop is a complete product without it — this is why the
phasing is what it is. Seed with invited makers before opening. The weekly Drop
gives a reason to return that doesn't depend on having a following. If the Wall
underperforms after two quarters, the honest move is to shrink it, not to add
engagement mechanics to prop it up.

### R-03 · Harassment defines the app's reputation · L3 I5
One well-publicised bullying incident can end a product like this.
**Mitigation:** The whole of file 11. Structural prevention first, staffed
moderation before launch, expedited "this is me" reporting. Accept slower
growth as the price. `[OPEN-4]` would reduce this further at a cost in friction.

### R-04 · Platform dependency · L3 I4
WhatsApp, Instagram or the app stores could change sticker-pack APIs, restrict
share targets, or reject the app outright.
**Mitigation:** Support many export targets, never just one. Keep the raw file
export path working so users always have a manual route. Read the store
policies on user-generated content carefully before submitting — app-store
rejections for UGC apps are usually about missing moderation tooling, which
file 11 covers.

### R-05 · Copyright pressure at scale · L4 I2
Most stickers will come from films, cricket and TV.
**Mitigation:** Notice-and-takedown, a working rights-holder channel, an
enforced repeat-infringer policy, and no monetisation of third-party IP.
High likelihood, manageable impact — this is the normal operating condition of
every meme platform.

### R-06 · Moderation cost outruns revenue · L3 I4
Moderation is the dominant per-user cost (file 14) and it scales with posts.
**Mitigation:** Structural prevention reduces volume at source. Automation
handles the high-volume low-severity categories. If the ratio breaks, throttle
posting rates rather than lowering the safety bar.

### R-07 · A big player ships this feature · L3 I3
Google Photos, WhatsApp or Instagram adding a good sticker-maker would remove
the novelty of the creation layer.
**Mitigation:** The creation layer is not the moat — the organised library, the
lineage graph and the maker community are. A platform can copy a button; it
can't copy 50,000 people's libraries and a year of Drop archives. Build the
parts that compound.

### R-08 · On-device models too slow on low-end devices · L3 I3
A large share of the target market in India is on Tier C hardware.
**Mitigation:** Three-tier model strategy (file 08). Honest progress states.
Never a silent 8-second freeze. Test on the cheapest device you can buy, not
the one in your pocket.

### R-09 · Solo-developer burnout · L4 I5
An 11-month roadmap executed alone, across mobile, backend and ML.
**Mitigation:** Phase 1 is genuinely shippable alone and is most of the value.
Treat Phase 3 as a decision point requiring collaborators or funding, not an
assumption. Shipping the Workshop and stopping there would be a good outcome,
not a failure.

### R-10 · Face clustering triggers regulatory attention · L2 I4
Biometric processing carries specific obligations in many jurisdictions.
**Mitigation:** Opt-in, on-device, never uploaded, deletable, and no cross-user
matching ever. If the compliance burden looks heavy in a target market, ship
without the feature there — B3 is a convenience, not a core mechanic.

### R-11 · Ranking gets gamed and loses credibility · L3 I3
**Mitigation:** The reach divisor, minimum thresholds, the 20-hour integrity
window, frozen scores, and clique detection (file 09). Publish how the formula
works. A leaderboard people believe in is worth more than a sophisticated one.

### R-12 · Model licence problem discovered late · L2 I4
Several popular saliency models are non-commercial.
**Mitigation:** Verify every model licence during Phase 0, before any
integration work. Record it in an ADR.

---

## Open questions

Every `[OPEN-n]` marker in this document set, collected. None of these block
Phase 1.

**`[OPEN-1]` Limited-edition collectible packs?** (file 02, C4)
Scarcity mechanics drive collecting hard, but they turn a friendly tool into a
status game. *Decide by Phase 4. Lean no unless the community asks for it.*

**`[OPEN-2]` Federated learning for model improvement?** (file 08)
Would fold aggregate corrections back into the base model without uploading
images. Attractive, and requires expertise nobody on a small team has.
*Revisit Phase 5.*

**`[OPEN-3]` An algorithmic "For You" feed?** (file 09)
Would increase engagement and would change the product's character. *Decide
only after the Wall has run for two quarters, and write the ADR honestly.*

**`[OPEN-4]` Default face-detected posts to followers-only?** (file 11)
Would meaningfully reduce the harassment surface at the cost of friction on the
most common legitimate use. *Test in the Phase 3 closed beta.*

**`[OPEN-5]` App name.** "Peel" is a placeholder that happens to work well.
Check trademark availability in India and the target app stores, and domain
availability, before any design work bakes it in. *Decide before Phase 1 ends.*

**`[OPEN-6]` Launch markets.** India-first is implied throughout (DPDP,
regional languages, device tiers, pricing in rupees). Confirm, because it
changes the moderation staffing, the language support and the compliance work.
*Decide before Phase 1.*

**`[OPEN-7]` Native vs React Native.** File 13 recommends RN with native
modules on team-size grounds. If the Phase 0 benchmarks show the RN bridge
adding meaningful latency to the create flow, revisit before Phase 1 rather
than after. *Decide at the end of Phase 0.*

---

## What would make me stop

Worth writing down now, while it's still cheap to be honest:

- Phase 0 exit criteria not met after two model families → the product doesn't
  work, and no other phase fixes it
- D7 retention below 20% in Phase 1 → people don't want the tool, so they
  certainly don't want the community
- Moderation cannot be staffed → the Wall doesn't open, and that's a decision,
  not a delay

Any of these is a reason to ship a smaller, honest product rather than push
through. A great sticker tool used daily by 50,000 people is a real success.
