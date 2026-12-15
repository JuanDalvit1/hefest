---
id: pattern-interrupt-cadence
layer: 6-process-critique
tags: [retention, pacing, cuts, attention]
applies_to: [2d, 3d, type, ui]
confidence: medium   # orienting-response research is solid; the exact 2–3 s cadence is industry practice
sources: [lang-1993-cuts, lang-1999-pacing, lang-orienting-review, tiktok-creative-codes]
---

# Pattern-interrupt cadence: a new stimulus every 1.5–3 s, related not random

**Rule:** Change at least one salient dimension (scale, direction, color/value, speed, framing, or layout) every 1.5–3.0 s, and make each change *related* to the previous shot (shared object, color or motion vector) rather than unrelated.

**Why it works:** Structural changes such as camera changes trigger an orienting response (a brief automatic attention boost, measurable as heart-rate deceleration) that keeps firing even after many repetitions — unlike many audio features that habituate. Lang et al. (1993) found related cuts (continuous content) preserve processing capacity and memory, while unrelated cuts raise load and hurt memory. Lang et al. (1999): faster pacing raised arousal and attention, but combined with already-arousing content it overloaded viewers and reduced encoding. So: frequent change, low cognitive cost per change. This is exactly what object-reuse transitions provide.

**Parameters:**
- Interrupt interval: 1.5–3.0 s (45–90 frames @30; 36–72 @24; 90–180 @60). Never > 3.0 s without a change (doctrine max shot length).
- Micro-accents: 0.5–1.0 s shots (15–30 frames) at most 2 in a row, then a longer shot ≥ 2 s to let encoding catch up.
- Rhythm variety: coefficient of variation of shot lengths 0.25–0.6 (e.g., 2.5·2·0.75·0.75·3 s). CV < 0.15 = metronomic, > 0.7 = chaotic.
- Magnitude: a "change" = ≥ 1.5× scale change, ≥ 90° direction change, ≥ 30 % luminance shift, hue shift ≥ 60°, or speed change ≥ 2×.
- High-arousal content (fast motion, loud audio, dense data): lengthen shots toward 2.5–3 s and cap simultaneous changes at 1 per cut.
- Cuts on beat: interval = n × (60 / BPM); at 120 BPM, 3–6 beats per shot.

**Use when / Avoid when:** Every feed piece. Avoid in the final payoff hold (let it breathe 0.8–1.5 s) and inside a loop seam (seam must be invisible).

**Failure → Fix:**
- Three changes at once on every cut (scale + color + direction + new text) → change 1–2 dimensions, carry the rest.
- Unrelated shot sequence (random B-roll feel) → bridge via shared object/color/vector ([[seamless-loop-engineering]], 7-cinematic object-reuse cards).
- Same shot length everywhere (all 2.0 s) → apply the CV range.
- Long static hold mid-piece (> 3 s) → split into two shots with a scale or angle change.

**Verifiable check:**
- Shot-boundary detection (histogram delta or storyboard `cuts[]`): max gap ≤ 90 frames @30; CV of shot durations ∈ [0.25, 0.6]; no run of > 2 shots < 30 frames.
- Per cut, count changed dimensions from storyboard metadata: 1 ≤ n ≤ 2 (warn if ≥ 3).
- Each cut has `link: 'object'|'color'|'vector'|'shape'` (related cut); warn if `link: none` on > 20 % of cuts.

**Implementation:**
```ts
export const cadenceReport = (cutFrames: number[], fps = 30) => {
  const d = cutFrames.slice(1).map((c, i) => (c - cutFrames[i]) / fps);
  const mean = d.reduce((a, b) => a + b, 0) / d.length;
  const cv = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length) / mean;
  return {maxShot: Math.max(...d), cv, ok: Math.max(...d) <= 3 && cv >= 0.25 && cv <= 0.6};
};
```

**Related:** [[open-loops-curiosity-gap]] [[payoff-timing-peak-end]] [[hook-first-frame-motion]]
