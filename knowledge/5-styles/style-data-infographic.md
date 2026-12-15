---
id: style-data-infographic
layer: 5-styles
tags: [style, dataviz, infographic, trustworthy, numbers]
applies_to: [2d, dataviz, type]
confidence: medium
sources: [carbon-motion, m3-motion-tokens-src, ms-consensus-derived]
---

# Style: data-driven / infographic

**Rule:** In data motion **the value never lies, even for a frame**. Values, bars and lines animate with a decelerating curve and **0 % overshoot**. Counters land exactly on the final value and hold for ≥ 1 s (30 f). Containers may spring at ≤ 3 %. One highlight hue marks the insight and everything else is gray.

**Why it works:** Overshoot on a bar or counter briefly shows a false number, and in finance or health that destroys trust. A decelerating approach lets the viewer track the growth and then read the final value. A single highlight hue on gray is the most reliable pre-attentive cue for "this is the point". Carbon's productive set exists for exactly this case (data tables, updates).

**Parameters:**

| Dimension | Value |
|---|---|
| Bar / area grow | 400–800 ms → 12–24 f; ease cubic-out 0.33, 1, 0.68, 1 or Carbon productive entrance 0, 0, 0.38, 0.9; grow from the baseline only |
| Line draw | stroke-dashoffset 18–36 f, ease 0.65, 0, 0.35, 1; a leading dot rides the tip |
| Counter | same curve as its bar; round to display precision every frame; tabular figures so width doesn’t jitter |
| Final hold | ≥ 30 f on the key number; ≥ 45 f if it is the thesis of the piece |
| Overshoot | 0 % on values, axes, labels; ≤ 3 % on container cards (spring ζ ≥ 0.75) |
| Stagger | 2–4 f in reading order (left→right, top→bottom, or by rank for the reveal) |
| Shots | 1.5–3 s (data needs read time); cut rate 0.35–0.6 / s; ONE insight per shot |
| Palette | grays L 0.35–0.75 chroma ≤ 0.01; 1 highlight (chroma 0.15–0.22); optional 1 negative (red-orange) for loss; never rainbow categories > 5 |
| Gridlines | 1 px at 10–15 % opacity; animate in first (4–6 f) then data |
| Texture | none; flat fills |
| Camera | energy 1; push into the highlighted value 3–8 % over the hold |
| Type | grotesk or mono, tabular numerals; key number 3–5× label size; weight 700 for the number, 400 for the unit |
| Bridges (ranked) | line continuation (chart line leaves the chart and draws the next shape) · dive into detail (zoom into a data point that becomes a scene) · morph (bar becomes the next card/button) · scale-through (the highlight bar grows to become the background) |

**Use when / Avoid when:** Use for reports, fintech, health, SaaS metrics, social proof ("2M users"), before/after and "trustworthy, smart, serious". Avoid as the *only* style in hype pieces. There, wrap the data shot in the main style's camera and palette, but keep the zero-overshoot rule.

**Failure → Fix:**
- Bouncy bars (spring on height) → bezier ease-out, `overshootClamping: true`.
- Counter overshooting or stopping at 99,997 instead of 100,000 → interpolate to the exact value and `Math.round` to precision. The final frame must equal the target.
- Several insights in one shot → one per shot. Split the rest.
- Rainbow categories → gray plus 1 highlight.
- Truncated y-axis exaggerating growth → start at 0 for bars, or label the break.

**Verifiable check:** For every value track, max(value) ≤ target throughout. The key number's final value is held ≥ 30 f. Non-highlight data pixels have chroma ≤ 0.02. Bars start at the baseline (y0 is constant).

**Implementation:**
```ts
import {Easing, interpolate} from 'remotion';

export const DATA = {
  grow: Easing.bezier(0.33, 1, 0.68, 1),
  draw: Easing.bezier(0.65, 0, 0.35, 1),
  growFrames: 20, holdFrames: 30, stagger: 3,
} as const;

export const animatedValue = (frame: number, start: number, target: number, decimals = 0) => {
  const t = interpolate(frame, [start, start + DATA.growFrames], [0, 1], {
    easing: DATA.grow, extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const p = 10 ** decimals;
  return Math.round(target * t * p) / p;     // never exceeds target, lands exactly
};

export const formatCount = (n: number) =>
  new Intl.NumberFormat('en-US').format(n); // render with font-variant-numeric: tabular-nums
```

**Related:** [[ms-ibm-carbon-motion]] [[style-isometric]] [[adjective-parameter-map]]
