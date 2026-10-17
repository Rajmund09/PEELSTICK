# 05 — UI/UX and Design System

## Where the visual language comes from

Not from "modern app design." From the physical object: a **vinyl sticker on a
silicone backing liner, printed on a four-colour press.**

That world supplies everything:

- the **backing liner** — matte, slightly warm-grey paper with a fine texture,
  which becomes the app's background
- the **die-line** — the thin cyan cut path printers use to tell the machine
  where to cut. In Peel, a cyan hairline traces a sticker whenever it's being
  cut, selected or processed. This is the single strongest brand motif available
  and it's *functional*: it literally shows the cut boundary
- **registration marks** — the small crosshair targets in the margin of a print
  sheet. Used sparingly as corner markers on the Drop results and badges
- **process inks** — magenta, cyan, yellow. A palette from the subject's own
  industry rather than a mood board
- the **peel** — the corner curl and the moment of separation. This is the
  app's one orchestrated animation

The checkerboard transparency pattern every designer recognises is used
honestly, as the backdrop behind a sticker preview, never as decoration.

---

## Colour

```
Liner        #ECEEEA   Background. Cool paper-grey, not cream.
Press        #16232E   Primary text and UI ink. A deep press blue-black,
                       not a tinted grey-black.
Magenta      #EC008C   Primary action. Process magenta.
Cyan         #00AEEF   The die-line. Selection, cut paths, progress. Never
                       used for buttons — it means "this is the cut edge."
Yellow       #FFD200   Badges, Drop results, rank #1. Used about four times
                       in the whole app.
Liner Deep   #D9DCD6   Dividers, disabled, secondary surfaces.
```

**Dark mode** is not an inversion. It's the same sheet under a different light:

```
Liner        #171A18   Press → #EDEFEA   Liner Deep → #2A2E2C
```

Magenta drops to `#FF3FA4` for contrast on dark; cyan and yellow hold.

**Rules**
- Magenta appears at most twice per screen. One primary action, one accent.
- Cyan means *cut boundary or in-progress*. Nothing else, ever.
- No gradients as decoration. One exception: the glossy vinyl highlight on
  sticker previews — a narrow 8% white diagonal sweep that makes a cut-out read
  as a physical object.
- Contrast floor 4.5:1 for text, 3:1 for UI boundaries, verified in both modes.

---

## Typography

Two families, clearly distinct.

**Display — Bricolage Grotesque.** Variable weight and width. Slightly
irregular, a bit hand-cut, which matches the subject. Used for screen titles,
the Drop theme, rank numbers, and empty-state lines. Set tight: `-0.02em`
tracking, `0.95` line-height at large sizes.

**Text — Figtree.** Neutral, wide apertures, very legible small. Everything
else: body, buttons, labels, comments, captions. Tabular figures on for all
counts and ranks so numbers don't jitter when they change.

No monospace anywhere. No all-caps labels. No eyebrow text above headings.

### Scale

Modular, ratio 1.25, base 16.

| Token | Size / line-height | Family, weight | Use |
|---|---|---|---|
| `display-xl` | 44 / 42 | Bricolage 700, width 110 | Drop theme, rank #1 |
| `display-l` | 32 / 34 | Bricolage 700 | Screen titles |
| `display-m` | 24 / 28 | Bricolage 600 | Section heads, empty states |
| `body-l` | 18 / 27 | Figtree 400 | Lead paragraphs |
| `body` | 16 / 24 | Figtree 400 | Default |
| `body-s` | 14 / 20 | Figtree 400 | Comments, meta |
| `label` | 13 / 16 | Figtree 600 | Buttons, chips, tabs |
| `micro` | 11 / 14 | Figtree 500 | Counts, timestamps |

Body line length caps at 66 characters. Sentence case throughout, including
buttons.

---

## Layout and spacing

4pt base grid. Spacing tokens: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64`.

Screen margin is 16 on phones, 24 on tablets. Content is left-aligned by
default — centred text only inside empty states and the Drop results ceremony,
where the content genuinely is a single focal statement.

### Radii — hierarchy carried by shape, not one value everywhere

```
sticker-tile   14   the sticker's own cell
sheet          20   bottom sheets, modals
control         8   buttons, inputs, chips
avatar        full
```

A single border-radius on every element is the fastest way to make an app look
generated. Three values, each meaning something.

### Elevation

No soft grey drop shadows under cards. Surfaces are distinguished by
background tone (`Liner` vs `Liner Deep`) and hairlines. The only real shadow in
the app is under a sticker being dragged — because a sticker being lifted off a
sheet *does* cast a shadow, and that's the point.

### Library grid wireframe

```
┌───────────────────────────────────────┐
│  Library                        ◉ RJ  │
│                                       │
│  ⟨ All · People · Animals · Objects ⟩ │   ← subject filter, scrolls x
│  ⟨ reactions · funny · angry ⟩        │   ← vibe chips, scrolls x
│                                       │
│  ┌─────┐ ┌─────┐ ┌─────┐              │
│  │ ▨   │ │ ▨   │ │ ▨   │              │   ▨ = sticker on checkerboard
│  └─────┘ └─────┘ └─────┘              │
│  ┌─────┐ ┌─────┐ ┌─────┐              │
│  │ ▨   │ │ ▨   │ │ ▨   │              │
│  └─────┘ └─────┘ └─────┘              │
│                                       │
├───────────────────────────────────────┤
│   ▣ Library      ⦿       ◈ Wall       │
└───────────────────────────────────────┘
```

Three columns on phones, six on tablets. Fixed cell height — never a masonry
layout, because ragged bottoms make a library feel disorganised, which is the
opposite of this app's promise.

### Drop results wireframe

```
┌───────────────────────────────────────┐
│  ┼                                 ┼  │   ← registration marks, corners
│                                       │
│        Animals pretending             │   display-xl, centred
│           to be people                │
│         week 38 · 4,102 entries       │   body-s
│                                       │
│            ┌───────────┐              │
│         1  │     ▨     │  @handle     │   yellow rule under the 1
│            └───────────┘              │
│                                       │
│         2  ┌───────┐ @handle          │
│         3  ┌───────┐ @handle          │
│                                       │
│         4 · 5 · 6 … 50   (list)       │
│                                       │
│  Your finish: 118 of 4,102            │
│  ┼                                 ┼  │
└───────────────────────────────────────┘
```

---

## Motion

One signature moment, plus functional feedback. Nothing else.

**The Peel (signature).** When a sticker is saved, the cut-out lifts off the
source photo: a corner curls, the shape separates with a 260ms ease, the die-line
flashes cyan along the boundary, and the source image beneath desaturates. It
happens once per creation, it explains what just happened, and it's the thing
people will imitate when they describe the app to a friend.

**Functional motion.**

| Event | Motion | Duration | Curve |
|---|---|---|---|
| Sheet open | Slide up + scrim fade | 240ms | ease-out-quart |
| Sheet close | Slide down | 180ms | ease-in-quad |
| Tab change | Cross-fade only, no slide | 120ms | linear |
| Like | Scale 1 → 1.25 → 1 | 200ms | spring 0.4 |
| Collect | Sticker flies to the Book tab | 320ms | ease-in-out |
| Processing | Cyan die-line traces the subject outline | loop | linear |
| Drop reveal | #3, then #2, then #1, 400ms apart | 1.2s total | ease-out |

Not permitted: fade-and-slide-up on every section, hover transitions on every
card, parallax, skeleton shimmer that runs longer than the actual load.

`prefers-reduced-motion` replaces the Peel with a cross-fade and disables the
Drop reveal stagger. The app must be equally legible with all motion off.

---

## Components

| Component | Notes |
|---|---|
| **StickerTile** | Checkerboard backdrop, 14pt radius, long-press menu, optional selection die-line |
| **StickerPreview** | Large. Toggle between light/dark/checkerboard backdrops so users can check edge quality against a real chat background. This one control prevents most "my sticker looks bad in WhatsApp" complaints |
| **FilterChip** | 8pt radius, `Liner Deep` fill, Press text; selected state is Press fill with Liner text. Never magenta — chips are navigation, not action |
| **PrimaryButton** | Magenta fill, Liner text, 48pt tall, full-width in sheets |
| **QuietButton** | No fill, 1pt Press outline |
| **PackCard** | Tray icon + 4-sticker fan, count, target-app badges showing where it's installed |
| **DropBanner** | Theme, countdown, entry count. Yellow hairline top and bottom. Only place countdowns exist |
| **RankRow** | Tabular rank number, sticker thumb, handle, collect count |
| **LineageTree** | Vertical tree, cyan connectors, original marked with a registration cross |
| **ConsentSheet** | Used before face clustering and before first upload. Plain language, one switch, no dark-pattern asymmetry between accept and decline |

---

## Voice and copy

Direct, dry, never cute for its own sake. The app is a tool that happens to be
fun; it doesn't perform enthusiasm.

**Do**
- "Peel anything." not "Let's create something amazing! ✨"
- "No connection. Your Library still works." not "Oops! Something went wrong 😕"
- "Pack is full — 30 is the WhatsApp limit." not "Maximum stickers reached"
- "Collected." after a collect — the verb on the button and the verb in the
  confirmation are the same word

**Don't**
- No apologising errors. State what happened and what fixes it.
- No exclamation marks outside the Drop results.
- No emoji in system copy. Users bring their own.
- No "Submit", "Proceed", "Continue" — say the actual action.

**Error copy pattern:** *what happened · why · what to do.*
> "Couldn't find a subject. The background and the subject are similar in
> colour. Try the keep brush, or pick a clearer photo."

---

## Quality floor

Non-negotiable before any release:

- Responsive from 320pt to tablet, tested at 200% system font scale
- Visible keyboard focus rings on every interactive element
- Screen reader labels on every control; stickers announce their alt text
- Colour never the sole carrier of meaning (rank uses number + position, not
  just yellow)
- 60fps scroll with 2000 items
- Cold start to interactive Library in under 1.5s on a mid-range device
- Both colour modes reviewed on a real device in daylight before sign-off
