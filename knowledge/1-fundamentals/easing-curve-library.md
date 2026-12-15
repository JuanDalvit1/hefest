---
id: easing-curve-library
layer: 1-fundamentals
tags: [easing, bezier, spacing]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [m3-motion-android, m1-duration-easing, carbon-motion, easings-net, remotion-easing, hefest-sim]
---

# Easing by function: the bezier library

**Rule:** Choose the curve by the move's *function* — entrance = ease-out (decelerate), exit = ease-in (accelerate),
on-screen transfer = ease-in-out, settle = spring or soft ease-out, emphasis = overshoot — and pick only from this
library unless a card in layer 5 overrides it.

**Why it works:** Objects entering are already moving (they arrive and brake), objects leaving start from rest and
accelerate away, objects moving within the frame start and stop at rest. Matching the curve to that physical story
is what makes code-driven motion read as "directed". The published systems (Material, Carbon) converge on the same
split: a decelerate curve for in, an accelerate curve for out, an asymmetric standard curve for transfer.

**Parameters:** (t50/t90 = fraction of duration to reach 50%/90% of distance; peak = max speed vs linear; computed)

| Role | Name | cubic-bezier | t50 | t90 | Notes |
|---|---|---|---|---|---|
| Entrance (premium) | expo-out | 0.16, 1, 0.3, 1 | .10 | .33 | Default hero entrance; see [[easing-expo-out-premium]] |
| Entrance | M3 emphasized decelerate | 0.05, 0.7, 0.1, 1 | .06 | .36 | Very fast start, long tail |
| Entrance (soft) | quint-out | 0.22, 1, 0.36, 1 | .13 | .37 | Slightly less "snap" than expo |
| Entrance (calm/corporate) | Carbon expressive entrance | 0, 0, 0.3, 1 | .24 | .64 | |
| Exit | M3 emphasized accelerate | 0.3, 0, 0.8, 0.15 | .81 | .97 | Leaves fast at the end |
| Exit (soft) | M3 standard accelerate | 0.3, 0, 1, 1 | .61 | .93 | |
| Exit (Carbon) | productive exit | 0.2, 0, 1, 0.9 | .61 | .95 | |
| Transfer A→B on screen | M3 standard | 0.2, 0, 0, 1 | .20 | .54 | Asymmetric: quick start, long brake |
| Transfer (symmetric) | in-out cubic | 0.65, 0, 0.35, 1 | .50 | .71 | Camera moves, loops between rests |
| Transfer (dramatic) | in-out quint | 0.83, 0, 0.17, 1 | .50 | .66 | Peak 5.9× linear speed: blur it |
| Legacy/neutral | Material 2 standard | 0.4, 0, 0.2, 1 | .35 | .63 | Safe fallback |
| Emphasis/overshoot | back-out | 0.34, 1.56, 0.64, 1 | .13 | .30 | Peaks at ≈ 1.098 (9.8% overshoot) |
| Settle | spring | see [[springs-character-presets]] | | | Preferred over beziers for physical settle |

- Material 3 standard (0.2,0,0,1) and emphasized decelerate/accelerate are the official M3 tokens; Material 1/2 used
  0.4,0,0.2,1 (standard), 0,0,0.2,1 (decel), 0.4,0,1,1 (accel), 0.4,0,0.6,1 (sharp).
- Carbon distinguishes productive (efficient) vs expressive (moments of delight) curves — map productive to UI-like
  explainer content, expressive to hero beats.
- Pairing rule: an exit followed by an entrance across a cut uses accel → decel so peak velocity sits at the cut
  (velocity continuity; see layer 7).

**Use when / Avoid when:** Entrance curves only on things arriving; never apply an ease-out to an exit (it brakes
while leaving → looks like it hesitates). Avoid CSS `ease` (0.25,0.1,0.25,1) and `ease-in-out` defaults: they are
generic and mark the work as untuned.

**Failure → Fix:**
- Same curve on everything → assign by role from the table.
- Exit with ease-out → swap to emphasized accelerate.
- Overshoot curve on large/heavy elements → use spring with ζ ≥ 0.8 or expo-out.
- In-out quint on a short (< 10 f) move → peak speed too high, strobes; use M3 standard or lengthen.

**Verifiable check:** Lint the motion spec: every animation must declare `role ∈ {enter, exit, transfer, settle,
emphasis, linear-ok}`; curve must match the role's family (enter: t50 ≤ 0.25; exit: t50 ≥ 0.6; transfer: 0.2 ≤ t50
≤ 0.5). FAIL on mismatch or on a curve not in the library without an override reference.

**Implementation:**
```ts
import {Easing} from 'remotion';
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  enterM3: Easing.bezier(0.05, 0.7, 0.1, 1),
  enterSoft: Easing.bezier(0.22, 1, 0.36, 1),
  exit: Easing.bezier(0.3, 0, 0.8, 0.15),
  exitSoft: Easing.bezier(0.3, 0, 1, 1),
  transfer: Easing.bezier(0.2, 0, 0, 1),
  transferSym: Easing.bezier(0.65, 0, 0.35, 1),
  emphasis: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;
// three.js / R3F: reuse the same functions on a normalized t computed from the Remotion frame.
```

**Related:** [[easing-expo-out-premium]] [[linear-ban-and-exceptions]] [[principle-slow-in-slow-out]] [[graph-editor-curves]] [[springs-character-presets]]
