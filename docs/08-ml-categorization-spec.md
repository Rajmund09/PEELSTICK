# 08 — Cut-out and Auto-categorisation Spec

The two models that make or break this product. If the cut-out edge is bad, the
sticker is unusable. If the categorisation is wrong, the library is noise.

---

## Pipeline

```
source image
   │
   ├─► downscale to 1024px long edge (bicubic, preserve aspect)
   │
   ├─► SEGMENTATION ──► raw alpha mask (1024²)
   │        │
   │        └─► refinement
   │              ├── guided filter against the source luminance
   │              ├── alpha matting on a 12px band around the boundary
   │              ├── morphological open (3px) to kill speckle
   │              └── 1px feather
   │
   ├─► trim to alpha bounding box, pad 4%, resize 512×512 (Lanczos)
   │
   ├─► CLASSIFICATION (on the trimmed cut-out, not the original —
   │        classifying the subject alone is far more accurate)
   │        ├── subject head    → class + subtype + confidence
   │        ├── vibe head       → emotion + confidence
   │        └── intent          → rule layer over subject + vibe + OCR text
   │
   ├─► EMBEDDING → 512-dim vector for semantic search
   │
   └─► encode WebP, write, index
```

---

## Segmentation

**Approach:** a salient-object / matting model, not semantic segmentation.
Semantic models only know their training classes; the brief demands "anything."

Candidate families, in order of preference:
1. **U²-Net / IS-Net (DIS)** lineage — strong general saliency, ~4.7M params in
   the lite variant, well suited to mobile after quantisation
2. **MODNet** — excellent for people specifically, very fast; good as the
   person-specialised path
3. A two-stage **trimap + matting** refinement for hair and fur

**Recommended production shape:** a single general saliency model plus a person
detector. If a person occupies the salient region, route to the person-tuned
matting path — hair edges are where users judge quality, and a general model
will lose that comparison every time.

### Device tiers

| Tier | Detection | Model | Input | Target latency |
|---|---|---|---|---|
| A | NPU/GPU present, ≥6GB RAM | Full, fp16 | 1024px | ≤1.2s |
| B | Mid-range, ≥4GB RAM | Quantised int8 | 768px | ≤2.5s |
| C | Low-end | Lite quantised | 512px | ≤4.5s, plus a "this may take a moment" state |

Tier is detected once at first run and re-checked after any OS upgrade. Never
expose tier language to the user.

### Quality bar (MUST pass before shipping any model change)

Evaluation set: 500 images, hand-labelled, deliberately hard, composed as:
120 people (30 with complex hair, 20 dark-skinned subjects under poor lighting,
20 with glasses, 20 partially occluded), 100 animals (fur, feathers, whiskers),
120 objects (transparent, reflective, thin-structured), 80 screenshots and
text, 80 low-light or motion-blurred.

| Metric | Threshold |
|---|---|
| Mean IoU | ≥ 0.88 |
| Boundary F1 @ 3px | ≥ 0.82 |
| Hair/fur subset IoU | ≥ 0.80 |
| Catastrophic failure rate (IoU < 0.5) | ≤ 2% |
| Human-rated "would send this" | ≥ 90% |

The last metric is the only one that matters commercially, and it is the one
teams skip. Rate 100 random outputs by hand before every model release.

**Fairness requirement:** IoU must not vary by more than 0.04 across skin-tone
bands (measured with a Fitzpatrick-labelled subset) or across the lighting
bands. Segmentation models routinely underperform on darker skin, and the
failure shows up as a chewed-up edge around hair. Test for it explicitly, and
treat a gap as a release blocker, not a backlog item.

---

## Classification

**Approach:** a shared mobile backbone (EfficientNet-Lite / MobileNetV3 class)
with three heads, trained on the cut-out with a transparent-to-neutral
background composite.

### Subject head
Softmax over the 30-odd leaf classes in file 04. Hierarchy enforced at
inference: if the leaf confidence is below threshold but the parent class is
confident, file at the parent ("animal" rather than "animal → wild").

Thresholds: leaf ≥ 0.55, parent ≥ 0.70, else `unsorted`.

Filing something into the wrong bucket is far worse than leaving it unsorted.
A wrong label makes the user distrust the whole library; an unsorted item makes
them tap once.

### Vibe head
Multi-label sigmoid over 11 emotions. Threshold 0.45, top-1 stored, top-3 kept
for search. When a face is present, facial expression dominates; otherwise
colour, posture and scene cues carry it.

Be honest about the limits here: automatic emotion inference from images is
unreliable in general and varies across cultures. That's tolerable because the
stakes are "which chip does this sticker appear under," and the user can
correct it in two taps. It would not be tolerable for anything consequential,
and this axis must never be exported, sold, or used for ad targeting.

### Intent
Not a model. A rule layer, because rules are debuggable and this axis is small:

```
if caption OCR matches greeting lexicon      → greeting
elif vibe in {angry, shocked, confused}      → reaction
elif vibe in {happy, laughing} and group     → celebration
elif subject = person and vibe = smug        → teasing
elif subject = object/scene                  → decoration
else                                         → reaction
```

Tune the lexicon per language. Ship English and Hindi first, then Odia,
Bengali, Tamil and Telugu.

### Embedding
A small image-text dual encoder (MobileCLIP class, ~150MB quantised) producing
512-dim vectors, so "sad cat" as a *text query* can match a sticker that was
never tagged either word. Stored locally, brute-force cosine search — fast
enough to 5,000 stickers, which is well beyond any real library. Add an ANN
index only if that assumption breaks.

---

## Personalisation from corrections

When a user corrects a label:
1. Write the correction, mark `user_corrected = true`
2. Store the (embedding, corrected_label) pair locally
3. At classification time, run a local k-NN (k=5) over the user's corrections;
   if ≥3 neighbours above cosine 0.85 share a label that differs from the
   model's, prefer the user's label and mark the result as personalised

This is a per-device correction memory, not training. Nothing is uploaded. It
means a user who corrects "that's my dog Bruno, not a cat" three times stops
seeing the error, with no server involvement.

`[OPEN-2]` Federated learning to fold aggregate corrections back into the base
model is attractive and out of scope until there's a team to run it safely.

---

## Alt text generation

Template from the classification, not a captioning model — captioning models
hallucinate, and an alt text that confidently describes the wrong thing is
worse than a plain one.

```
"{vibe} {subtype}" → "laughing dog"
"{subtype}"        → "coffee cup"           (no confident vibe)
"sticker"          → fallback for unsorted
```

Always user-editable. Always required to be non-empty before posting.

---

## Model governance

- Every classification row stores `model_version`. Without it, a quality
  regression is unattributable.
- Models ship in the app bundle at launch. Over-the-air model updates are a
  Phase 3 capability and MUST be signature-verified before loading.
- Shadow-evaluate a new model against the frozen eval set *and* against 1,000
  recent real corrections before promoting it.
- Keep the previous model in the bundle for one release so a bad rollout can be
  reverted with a flag rather than an app-store submission.

## Known failure modes and the planned mitigation

| Failure | Mitigation |
|---|---|
| Low-contrast subject vs background | Fall back to the refine brush with a hint in the error copy |
| Multiple equally salient subjects | Offer multi-subject split (US-05) |
| Transparent or glass objects | Known-hard; accept, and make manual refine excellent |
| Motion blur | Detect blur variance, warn before processing |
| Screenshots of text | Route to the `text` class and skip matting — hard edges are correct here |
| Fine structures (wire, fence, whiskers) | Matting band widened to 20px for high-frequency boundaries |
