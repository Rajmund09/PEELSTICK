# 04 — Information Architecture

## Navigation model

Three tabs, plus a persistent create action. Three is the maximum a
single-purpose app should have; five tabs is how apps admit they don't know
what they are.

```
┌──────────────────────────────────────────────┐
│                                              │
│                  CONTENT                     │
│                                              │
├──────────────────────────────────────────────┤
│   Library        (  +  )         Wall        │
│   ▣                ⦿              ◈          │
└──────────────────────────────────────────────┘
```

- **Library** (left) — the Workshop. Default tab for logged-out users.
- **Create** (centre, raised) — opens the capture sheet. Not a tab, an action.
- **Wall** (right) — the social layer. Shows a lock-lite state if logged out:
  browsable, but liking/posting prompts signup.

Profile lives in the top-right of both Library and Wall, not as a fourth tab.

---

## Screen map

```
Library (tab)
├── Home grid
│   ├── Filter rail: All · People · Animals · Objects · Text · Unsorted
│   ├── Vibe chips: Reactions · Funny · Angry · Sad · Celebration
│   ├── Memories card (dismissible, P2)
│   └── Auto-pack suggestion card (dismissible, P2)
├── Search
│   └── Results (grouped: Stickers / Packs / People)
├── Packs
│   ├── Pack list
│   └── Pack detail → reorder, rename, tray icon, export targets
└── Sticker detail
    ├── Preview (checkerboard + light/dark preview toggle)
    ├── Labels (editable)
    ├── Lineage tree (P2, if remixed or remix-of)
    └── Actions: Share · Add to pack · Edit · Post to Wall · Delete

Create (action)
├── Source sheet: Camera · Gallery · Recent screenshots · Paste
├── Capture / Pick
├── Cut-out preview
│   └── Refine (keep / remove brushes)
├── Style (border, text, background-restore)
└── Save
    └── Post-save sheet: Share now · Add to pack · Post to Wall · Done

Wall (tab)
├── Drop
│   ├── This week's theme banner + countdown
│   ├── Entries grid
│   └── Last week's results (top 50)
├── Following
├── Fresh
├── Post detail
│   ├── Sticker(s), caption, tags
│   ├── Like · Save · Remix · Share · Report
│   ├── Comments
│   └── Maker card → profile
└── Search (users, tags, packs)

Profile
├── Own profile
│   ├── Posted · Packs · Book · Badges
│   └── Settings
│       ├── Account (handle, email/phone, delete account)
│       ├── Privacy (people clustering, backup, discoverability)
│       ├── Notifications
│       ├── Export my data
│       ├── Blocked accounts
│       └── About / legal
└── Other profile (follow, block, report)
```

---

## The taxonomy

Three independent axes. A sticker holds one value on each, plus free tags.

### Axis 1 — Subject (what it is)

```
person
├── face-closeup
├── half-body
├── full-body
├── group
├── hand / gesture
└── body-part-other

animal
├── dog
├── cat
├── bird
├── farm        (cow, goat, horse, buffalo)
├── wild        (lion, elephant, monkey, deer)
├── aquatic
├── insect
└── animal-other

object
├── food-drink
├── vehicle
├── plant
├── clothing-accessory
├── electronics
├── household
├── toy-figure
├── sports-equipment
├── document-signage
└── object-other

text        (screenshot text, sign, handwriting made into a sticker)
scene       (landscape, building, room — no clear single subject)
other       (abstract, unclassifiable, artistic)
```

Rules:
- Exactly one leaf per sticker.
- Confidence < 0.55 → `unsorted`, shown in its own filter, never silently guessed.
- A user correction overrides the model permanently for that sticker and is
  fed to the on-device personalisation layer.

### Axis 2 — Vibe (what it feels like)

`happy · laughing · sad · angry · shocked · confused · smug · cute · cool ·
chaotic · neutral`

Derived from facial expression where a face exists, from scene and colour
cues otherwise. Lower confidence bar (0.45) because being roughly right is
more useful than being absent — this is a browsing aid, not a claim.

### Axis 3 — Intent (what you'd use it for)

`reaction · greeting · agreement · refusal · celebration · teasing ·
love-affection · announcement · decoration`

Inferred from vibe + subject + any baked-in caption text. This axis is the
one users actually search by, even though they'd never name it.

### Free tags
User-added, max 10 per sticker, 24 chars each. Normalised to lowercase,
deduplicated. Used on the Wall for discovery. Not moderated pre-publish but
scanned post-publish (file 11).

---

## Naming and vocabulary

Consistency here is what makes an interface learnable. One word per concept,
everywhere — in UI, in code, in this documentation, in support articles.

| Concept | Use this | Never use |
|---|---|---|
| The cut-out image | **sticker** | cutout, PNG, image, asset |
| The act of making one | **peel** | cut, extract, remove background |
| A set of stickers | **pack** | album, collection, set, folder |
| Private area | **Library** | gallery, my stuff, home |
| Public area | **Wall** | feed, explore, community, social |
| Weekly theme | **Drop** | challenge, contest, event, competition |
| Saving another's sticker | **collect** | save, bookmark, favourite, download |
| Your collected shelf | **Book** | saved, favourites, collection |
| Derivative sticker | **remix** | repost, edit, fork, duplicate |
| Publishing to the Wall | **post** | share, upload, publish |
| Sending outside the app | **send** | share, export |

Note the last two: **post** goes to the Wall, **send** goes to WhatsApp. Using
"share" for both is the most common way this kind of app confuses people.

---

## Empty states

Empty screens are the most-seen screens in a new install and the least
designed. Each one gets a job.

| Screen | Copy | Action |
|---|---|---|
| Library, zero stickers | "Nothing peeled yet. Point the camera at anything." | Open camera |
| Library, filtered to empty | "No animals in here yet." | Clear filter |
| Unsorted, empty | "Everything's filed." | — |
| Packs, zero | "Packs are how stickers get into WhatsApp. Make one from any five stickers." | Create pack |
| Search, no results | "Nothing matches 'xyz'. Try a shorter word." | — |
| Wall, logged out | "This is where the good ones go. Look around — sign in when you want to post." | Browse / Sign in |
| Following, zero | "You're not following anyone. The Drop is a good place to start." | Go to Drop |
| Book, zero | "Collect a sticker and it lands here." | Go to Drop |
| Offline on Wall | "No connection. Your Library still works." | Go to Library |

---

## Notifications

Default set (all individually toggleable, none on by default except the first two):

| Trigger | Default | Timing |
|---|---|---|
| Someone collected your sticker | On | Batched, max 1/hour |
| Drop results published | On | Sunday 20:00 local |
| New Drop theme | On | Monday 09:00 local |
| Comment on your post | On | Immediate, batched above 3 |
| New follower | Off | Daily digest |
| Someone remixed your sticker | On | Immediate |
| Memories card ready | Off | Sunday 11:00 local |

Hard rules: no streak notifications, no "people are posting without you",
no re-engagement guilt, absolute quiet hours 22:00–08:00 local, and a
maximum of 3 pushes per user per day regardless of activity.
