---
id: principle-appeal
layer: 1-fundamentals
tags: [12-principles, appeal, shape, rhythm, silhouette]
applies_to: [2d, 3d, ui, type]
confidence: low
sources: [illusion-of-life, survival-kit]
---

# Principle 12 — Appeal (readable silhouettes and rhythmic variety)

**Rule:** Make every hero element readable as a silhouette at thumbnail size, and give the composition rhythm through
deliberate contrast — sizes, durations and spacings vary by clear ratios (≥ 1.5×), never by tiny amounts and never
all equal.

**Why it works:** Thomas & Johnston describe appeal as the quality that makes the audience want to look: clear design,
simplicity, and charm — not prettiness. Animators avoid "twinning" (both sides doing the same thing) because sameness
reads as lifeless. In motion graphics, appeal fails in two ways: muddy silhouettes (busy detail, low contrast) and
monotony (equal sizes, equal timings, equal gaps).

**Parameters:**
- Silhouette test: hero recognizable when rendered as solid black at 10% size (108 px wide for 1080 frame).
- Size rhythm: neighbouring hierarchy levels differ by ≥ 1.5× (e.g. type scale 1 : 1.5 : 2.25 or golden 1 : 1.618);
  differences < 1.2× read as errors.
- Timing rhythm: within a shot, durations of distinct elements differ by ≥ 20%; do not repeat an identical
  (duration, curve, offset) triplet for more than 3 siblings without variation (except intentional stagger
  patterns).
- Twinning: no two simultaneous elements mirror each other in position, timing and curve unless symmetry is the
  concept; offset one by 2–4 f or 10–20% amplitude.
- Shape language consistency: one dominant corner radius family / stroke weight per piece (± 1 token step).
- Negative space: ≥ 25% of the frame free of elements in hero beats.

**Use when / Avoid when:** Every piece. Symmetric, perfectly even rhythms are legitimate only when the concept is
"system/precision/grid" — then declare `rhythm: even` and keep it strict everywhere.

**Failure → Fix:**
- Heading 48 px, subheading 44 px → make it 48/32 (1.5×) or merge levels.
- Four cards animate with identical timing at the same moment → stagger 3 f and vary the hero's duration +25%.
- Hero icon detailed with thin strokes illegible at small size → simplify, thicken strokes to ≥ 4% of icon width.

**Verifiable check:** Render the hero mask at 10% scale and run a template-match/IoU against the full-size mask
downsampled (IoU ≥ 0.85 expected for clean silhouettes). Compute ratios between consecutive hierarchy sizes: FAIL if
any ratio is in (1.0, 1.2). Count siblings with identical (duration, easing, delay-step) triplets beyond a declared
stagger: WARN if > 3.

**Implementation:**
```ts
export const TYPE_SCALE = (base: number, ratio = 1.5) => [base * ratio ** 2, base * ratio, base];
export const varied = (baseFrames: number, i: number) =>
  Math.round(baseFrames * [1, 0.75, 1.25, 1.5][i % 4]); // adjacent values differ >= 20%, no twins
```

**Related:** [[principle-staging]] [[principle-exaggeration]] [[principle-solid-drawing]] [[duration-by-size-distance-importance]]
