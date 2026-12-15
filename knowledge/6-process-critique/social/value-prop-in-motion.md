---
id: value-prop-in-motion
layer: 6-process-critique
tags: [conversion, value-proposition, storytelling, kinetic-type]
applies_to: [2d, 3d, type, ui, dataviz]
confidence: medium   # "show the benefit early" is consistent platform guidance; transformation framing is established motion practice
sources: [meta-toluna-2025, google-abcd, tiktok-creative-codes, lang-1993-cuts, reber-2004]
---

# Value proposition in motion: show the transformation, don't list features

**Rule:** Express the value proposition as one visible before→after transformation of a single object (the problem state becomes the solved state), with at most one supporting claim of ≤ 7 words per shot, and land it in the first 5 s (tease) and again at the payoff (proof).

**Why it works:** A transformation is a causal story the eye can follow without reading; continuous, related shots preserve processing capacity (Lang 1993), and fluently processed messages are liked and believed more (processing fluency, Reber et al. 2004). Meta/Toluna associates brand + main message in the first 5 s with ~1.7× higher odds of top-quintile purchase intent; ABCD's "Connect" asks for a human/emotional or benefit link, not a spec sheet.

**Parameters:**
- Structure (for 12–20 s): problem state (0–2 s) → transformation starts (2–4 s, the promise) → 2–3 benefit shots, each one dimension of the change (2–3 s each) → full after-state payoff (60–85 %) → CTA.
- Benefit framing: outcome > feature. Convert each feature to a measurable result ("2× faster", "0 setup", "from 47 tabs to 1").
- Numbers: animate counting toward the result over 0.6–1.2 s (18–36 frames) with ease-out; final value held ≥ 1 s.
- Before/after contrast: ≥ 2 visual dimensions differ (e.g., chaos→order AND desaturated→brand color). Before state desaturated 40–70 %, cluttered; after state brand color, aligned to grid.
- Text: ≤ 7 words per shot, ≤ 2 lines, one idea per shot (doctrine). Split sentences across shots instead of lengthening a shot.
- Proof element (for ads): one credibility token (number, rating, recognisable client logo) ≤ 1.5 s near the payoff.

**Use when / Avoid when:** Any product/service/idea piece. Avoid when the brief is pure mood/brand film — then the "value" is the feeling and the transformation is aesthetic.

**Failure → Fix:**
- Feature list (5 bullets on screen) → one transformation + 2–3 outcome shots.
- Abstract benefit ("better workflow") → show the concrete object changing (calendar blocks collapsing into one).
- Benefit only stated in voice-over → also show it visually (sound-off viewing, see [[sound-off-text-strategy]]).
- Before and after shown in separate unrelated scenes → morph the same object (object-reuse).

**Verifiable check:** Storyboard has `valueProp.before` and `valueProp.after` on the same `objectId`; ≥ 2 changed visual attributes between them; teaser of the after-state appears ≤ 150 frames; each text element ≤ 7 words; at least one numeric or concrete outcome token in the text set.

**Implementation:**
```ts
// Same object, two states, interpolated — the value prop as a morph
const before = {sat: 0.4, jitter: 18, color: '#8a8a8a'};
const after  = {sat: 1.0, jitter: 0,  color: 'var(--brand)'};
export const vpState = (p: number) => ({ // p: 0→1 transformation progress
  saturate: before.sat + (after.sat - before.sat) * p,
  jitterPx: before.jitter * (1 - p) ** 2,
  colorMix: p, // mix(before.color, after.color, p)
});
```

**Related:** [[hook-first-3s-promise]] [[product-reveal-choreography]] [[cta-placement-timing]]
