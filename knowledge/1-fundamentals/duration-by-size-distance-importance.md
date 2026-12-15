---
id: duration-by-size-distance-importance
layer: 1-fundamentals
tags: [timing, duration, principle-timing]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [m1-duration-easing, m3-motion-android, carbon-motion, illusion-of-life, timing-for-animation]
---

# Timing (principle 9): duration from distance, size, mass and importance

> **Canon override:** where this card disagrees with [Canon C3 — exit duration](../CANON.md#c3--exit-duration), the canon wins.

**Rule:** Derive every duration from (a) travel distance or size change, (b) perceived mass, (c) narrative
importance — larger/heavier/more important = longer, but grow sub-linearly (≈ square root of distance), and exits are
~15–20% shorter than entrances.

**Why it works:** Material and Carbon both state that bigger distance or surface change needs more time, and Carbon
uses a non-linear scale so perceived speed stays consistent across distances. Equal duration for a 5% and an 80%
move makes the big move look violent and the small one sluggish. Exits matter less (attention is leaving), so they
can be shorter (Material 1: enter 225 ms vs exit 195 ms ≈ 0.87×).

**Parameters:**
- Reference scales from UI systems (UI waits on the user; motion graphics can sit at the upper end):
  - Material 3 tokens: 50 → 1000 ms in 16 steps (short1 50 … medium2 300 … long2 500 … extraLong4 1000).
  - Carbon: 70 / 110 / 150 / 240 / 400 / 700 ms (micro → background dimming).
  - Material 1: mobile ≈ 300 ms, large full-screen 375 ms, > 400 ms feels slow for UI; tablet +30%, wearable −30%.
- Hefest travel formula (heuristic, calibrated to the scales above; D = travel in % of the frame's long side):
  `frames@30 = round(6 + 2·√D)` → D 4% ≈ 10 f (333 ms); 25% ≈ 16 f (533 ms); 100% ≈ 26 f (867 ms).
  At 24 fps multiply by 0.8; at 60 fps by 2.
- Scale/size changes: use D = |Δscale| × 100 (e.g. 0.6→1.0 = 40 → 19 f).
- Mass multiplier: light 0.8×, neutral 1×, heavy 1.3–1.6× (see [[weight-mass-inertia]]).
- Importance: hero element +20–30%; supporting elements −20%; micro-elements (icons, dots) 6–10 f.
- Exit = 0.75 × entrance (range 0.6–0.85, Canon C3); exits into a cut use the bridge curve instead. Opacity-only fades: 6–10 f @30 (200–333 ms).
- Short-form cap: no single move > 24 f (0.8 s) unless it *is* the shot (a camera push across a 2–3 s shot);
  hook-beat moves 8–14 f.

**Use when / Avoid when:** Every move. Avoid stretching durations to "fill" a shot — fill with holds plus
[[principle-secondary-action]], not slower primary moves.

**Failure → Fix:**
- All moves 30 f regardless of distance → apply the formula; expect 10–26 f range.
- Big hero move under 8 f (< 270 ms) with ease-out → reads as a glitch; raise to ≥ 14 f or add motion blur and make it
  an intentional "whip".
- Exit as long as entrance → multiply by 0.85.

**Verifiable check:** For each move compute D and expected frames; FAIL if actual is outside 0.6–1.6× of the formula
(unless tagged `intent: whip|drift`). FAIL if an exit is longer than its paired entrance. FAIL if any primary move
exceeds 24 f @30 in a shot ≤ 3 s without `intent: shot-move`.

**Implementation:**
```ts
type Mass = 'light' | 'neutral' | 'heavy';
const MASS = {light: 0.8, neutral: 1, heavy: 1.45} as const;
export const travelFrames = (
  distancePctOfLongSide: number, fps = 30, mass: Mass = 'neutral', hero = false, exit = false,
) => {
  const base30 = 6 + 2 * Math.sqrt(Math.max(0, distancePctOfLongSide));
  const f = base30 * MASS[mass] * (hero ? 1.25 : 1) * (exit ? 0.75 : 1);
  return Math.max(2, Math.round((f * fps) / 30));
};
```

**Related:** [[timing-vs-spacing]] [[weight-mass-inertia]] [[text-hold-reading-time]] [[easing-curve-library]]
