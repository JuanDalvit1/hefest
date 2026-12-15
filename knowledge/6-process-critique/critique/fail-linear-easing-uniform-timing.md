---
id: fail-linear-easing-uniform-timing
layer: 6-process-critique
tags: [failure, easing, timing, spacing]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [illusion-of-life, williams-survival-kit, som-common-mistakes, material-motion, remotion-docs]
---

# Failure: linear easing and uniform timing

**Rule:** Physical moves never use linear interpolation, and one shot never uses the same duration and curve for every element. Choose the curve by role and the duration by distance and mass.

**Why it works:** Real objects accelerate and decelerate (slow in / slow out). Constant velocity reads as mechanical, because the eye sees even spacing between frames. Identical durations remove rhythm. Linear interpolation is the default in keyframe tools and in `interpolate()`, which is why it is the most common amateur and template tell.

**Parameters:**
- Role curves at 30 fps (cubic-bezier):
  - Enter: decelerate, `(0.0, 0.0, 0.2, 1)` or a stronger `(0.16, 1, 0.3, 1)`, over 10–18 f (330–600 ms).
  - Exit: accelerate, `(0.4, 0, 1, 1)` or `(0.7, 0, 0.84, 0)`, over 7–12 f. Exits are about 70% of the entrance duration.
  - Transfer on screen: `(0.65, 0, 0.35, 1)` or `(0.4, 0, 0.2, 1)`, over 12–24 f.
  - Settle: a spring of `mass 1, stiffness 120–200, damping 14–20` (see the weight card).
- Duration by travel: `frames ≈ 8 + 10·√(distance / frameDiagonal)`, clamped to 8–30 f for UI or type. Large or heavy objects get +30–50%.
- Exceptions where linear is allowed: constant mechanical loops (rotating rings, tickers, marquee), the progress of a camera already at cruise speed, and opacity cross-dissolves shorter than 6 f. Document each exception in code with a comment.
- Variety: within one beat, stagger offsets of 2–5 f. Across a shot, durations of co-moving elements should vary by ≥ 20%.

**Use when / Avoid when:** Use this card to audit any interpolated property: position, scale, rotation, clip and mask. Constant-speed is allowed only for the exceptions above.

**Failure → Fix:**
- `interpolate(frame,[0,20],[0,500])` with no easing → add `easing: Easing.bezier(0.16,1,0.3,1)` plus `extrapolateRight:'clamp'`.
- Ease-in-out on an entrance (the element starts slow from off-screen, so nothing appears to happen in the first frames) → use ease-out. The element should appear moving at full speed.
- Ease-out on an exit (the element lingers on its way out) → use ease-in.
- Every element animates over 20 f → scale by distance and importance, and use a lead plus followers.
- Easing applied to the camera *and* to every object in the same direction → motion reads as doubled. Ease only one of them in each move.

**Verifiable check:**
- Code: grep for `interpolate(` calls without `easing` on transform props. Flag them unless an `// linear-ok:` comment is present.
- Frames: a run of ≥ 6 f with constant 95th-percentile flow speed > 1 px/f = linear ([[automated-metrics-toolkit]]).
- Uniform: the coefficient of variation of element animation durations in a shot is < 0.15.

**Implementation:**
```ts
import { Easing, interpolate, useCurrentFrame } from 'remotion';
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  move: Easing.bezier(0.65, 0, 0.35, 1),
};
export const dur = (distPx: number, diag: number, mass = 1) =>
  Math.round(Math.min(30, Math.max(8, (8 + 10 * Math.sqrt(distPx / diag)) * (1 + 0.4 * (mass - 1)))));

const f = useCurrentFrame();
const d = dur(600, 2203);
const y = interpolate(f, [0, d], [600, 0], { easing: EASE.enter, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
```

**Related:** [[fail-weightless-stops]] [[fail-everything-at-once]] [[rubric-structure-criteria]]
