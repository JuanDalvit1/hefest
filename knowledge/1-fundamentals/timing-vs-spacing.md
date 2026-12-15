---
id: timing-vs-spacing
layer: 1-fundamentals
tags: [timing, spacing, frames, fps]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [survival-kit, timing-for-animation, illusion-of-life, hefest-sim]
---

# Timing vs spacing (and frame math)

**Rule:** Decide *timing* (how many frames a move lasts, where the key poses fall) first and *spacing* (how the
value is distributed across those frames, i.e. the easing) second; they are separate parameters and Hefest must
specify both for every animated property: `{ startFrame, durationFrames, easing }`.

**Why it works:** Timing sets meaning (fast = light/urgent, slow = heavy/important); spacing sets physics (an even
distribution reads as mechanical, a clustered one near the keys reads as acceleration/deceleration). Williams'
classic demonstration: the same 2 keys with the same frame count read as different objects purely from how the
in-betweens are bunched. A property with correct duration but even spacing still looks robotic.

**Parameters:**
- Frame conversion: `frames = ms × fps / 1000`. 100 ms = 2.4 f @24, 3 f @30, 6 f @60. 1 s = 24/30/60 f.
- Smallest meaningful timing unit: 1 frame @30 = 33 ms; @24 = 42 ms; @60 = 17 ms. Offsets below 2 frames @30
  (< 67 ms) are rarely perceived as separate events — use them only for "texture" (e.g. per-letter cascades).
- Spacing description: for any move, report the % of distance covered at 25/50/75% of the time.
  Linear = 25/50/75. Expo-out (0.16,1,0.3,1) = 83/97/100; quint-out = 76/96/100; M3 standard = 61/88/98;
  ease-in-out cubic = 6/50/94 (computed).
- Even ("linear") spacing is allowed only on properties listed in [[linear-ban-and-exceptions]].
- Ones vs twos: cel animation shot on twos holds each drawing 2 frames (12 images/s at 24 fps). In code, every
  frame is unique by default ("on ones"). Stepped/"on twos" motion (`Math.floor(frame/2)*2`) is a *style choice*
  (hand-made, stop-motion feel), never a default.
- Delivery fps: social 9:16 → 30 fps default; 60 fps only for fast UI/sport content; 24 fps for cinematic tone
  (pair with motion blur, see layer 7).

**Use when / Avoid when:** Always. Avoid specifying motion only as "0.5 s ease" without start frame and curve.

**Failure → Fix:**
- Every element animates for the same 15 frames with the same curve → vary duration by ≥ 20% between hierarchy
  levels ([[duration-by-size-distance-importance]]) and give each a curve by function ([[easing-curve-library]]).
- Timing in ms not rounded to frames causes 1-frame jitter between layers → compute in frames, round once.
- "Fixing" stiffness by lengthening duration → the problem is spacing; change the curve, not the frame count.

**Verifiable check:** For each animated property, sample value at 25/50/75% of its duration. If |p − t| < 3% at all
three points (i.e. linear spacing) and the property is not on the linear whitelist → FAIL. If all elements in a
beat share identical `durationFrames` AND easing → WARN (uniform timing).

**Implementation:**
```ts
import {interpolate, Easing, useCurrentFrame} from 'remotion';
const msToFrames = (ms: number, fps: number) => Math.round((ms * fps) / 1000);
// timing: start 6, last 14 frames; spacing: expo-like ease-out
const frame = useCurrentFrame();
const x = interpolate(frame, [6, 6 + 14], [0, 400], {
  easing: Easing.bezier(0.16, 1, 0.3, 1),
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
});
// spacing audit helper
const spacingProfile = (f: (t: number) => number) => [0.25, 0.5, 0.75].map((t) => f(t));
```

**Related:** [[easing-curve-library]] [[graph-editor-curves]] [[duration-by-size-distance-importance]] [[principle-slow-in-slow-out]]
