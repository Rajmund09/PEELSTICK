# 01 — Product Vision

## The problem, stated plainly

Making a sticker today takes three apps and four minutes. You screenshot, open a
background remover, wait for an upload, get a watermark, save it, open WhatsApp,
find the sticker menu, import it. By the time it's ready the conversation has
moved on.

A sticker is a *reaction*. Reactions have a shelf life of about fifteen seconds.
Any tool that takes longer than that has already lost.

Second problem: people who make good stickers have nowhere to put them. They sit
in a phone gallery next to screenshots of parking receipts. There is no sticker
equivalent of Dribbble, or of a subreddit, or of a Friday-night leaderboard.

## The bet

If cut-out-to-shareable takes under five seconds and the result is automatically
filed somewhere findable, stickers stop being one-off artefacts and start being
a personal library. Once people have libraries, they want them seen. That's the
social layer — and it only works *after* the library exists, never before.

## Who this is for

**Primary — the Reactor (≈70% of users).**
16–28. Lives in group chats. Makes stickers of friends, pets, film scenes and
memes. Wants speed and zero friction. Will never post publicly. Success for this
user = "I made a sticker of my friend's face mid-sneeze and sent it before he
finished sneezing."

**Secondary — the Collector (≈20%).**
Has 400+ stickers. Cares deeply about organisation, packs, search. Will use
Memories and smart albums heavily. Success = "I typed 'dog sad' and found the
one from last October."

**Tertiary — the Maker (≈10%).**
Actually designs. Wants reach, credit, a following, and eventually money. This
user generates the content everyone else consumes. Success = "I hit #3 on the
weekly wall and 200 people saved my pack."

The Maker is a small minority but the whole social layer exists to serve them,
because they feed the other 90%.

## Positioning

|  | What they do | What Peel does differently |
|---|---|---|
| Sticker.ly | Big library, weak creation, watermarks | Creation-first, no watermark, on-device |
| Picsart / Canva | Powerful editors, heavy, slow, subscription walls | One tap to a finished sticker |
| WhatsApp built-in | Convenient, locked inside WhatsApp, no organisation | Portable everywhere, with a real library |
| Google Photos | Great auto-organisation, not a sticker tool | Same organisation intelligence, aimed at stickers |
| Instagram | Social graph, but stickers are a footnote | A social graph where stickers are the only citizen |

The defensible position is the **intersection**: nobody currently does
fast creation + automatic organisation + a sticker-native social layer.
Any one alone is a commodity.

## Product principles

1. **Five seconds or it failed.** Camera or gallery → finished sticker → share
   sheet. Measure this as a hard metric (p90 under 5s) and treat regressions as bugs.
2. **The Workshop works without an account.** Offline, no login, no upload.
   Accounts are only required to post publicly. This is a privacy stance and a
   conversion strategy at once — people sign up because they want to post, not
   because a wall blocked them.
3. **On-device by default.** The cut-out and the categorisation run locally.
   Nothing leaves the phone unless the user posts it. This is the single
   biggest trust differentiator available and it should be said out loud in the UI.
4. **Organisation is invisible.** The user never tags anything. They open the
   app one week later and their stickers are already sorted. If they have to
   maintain the system, the system failed.
5. **The Wall is opt-in and quiet.** No autoplay, no infinite scroll designed to
   trap, no streak guilt. The weekly rhythm is the engagement engine, not
   compulsive checking.
6. **Credit is structural.** When a sticker is remixed, the original maker is
   carried along in the data, not as a courtesy caption.

## One-line pitch

*Peel turns anything into a sticker in one tap, files it for you like Google
Photos, sends it to any app, and gives the good ones a weekly stage.*

## What success looks like at 12 months

- 500k installs, 120k monthly actives
- Median user has 60+ stickers in their library
- 35% of stickers created get shared out of the app within 24 hours
- 8–12% of actives post to the Wall at least monthly
- Weekly leaderboard drives a measurable Sunday-evening usage spike
- Zero paid-acquisition dependency — growth comes from the sticker itself
  carrying a subtle maker credit into other chat apps

## Explicit non-goals

- Not a general photo editor. No filters, no skin smoothing, no collage maker.
- Not a chat app. Peel never tries to own the conversation; it feeds other apps.
- Not an AI image generator at launch. Generating stickers from text prompts
  is a different product with different cost, safety and legal shape. Revisit
  at Phase 4, not before.
- Not a marketplace at launch. Money comes later, and only after makers exist.
