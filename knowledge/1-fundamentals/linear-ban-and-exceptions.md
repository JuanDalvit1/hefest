---
id: linear-ban-and-exceptions
layer: 1-fundamentals
tags: [easing, linear, rules]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [illusion-of-life, survival-kit, m3-motion-android, carbon-motion]
---

# Linear interpolation: banned for physical motion, allowed on a whitelist

**Rule:** Never use linear spacing on a property that represents a physical object starting or stopping
(position, rotation, scale of an object, camera move between rests); linear is allowed only on the whitelist below.

**Why it works:** Real masses cannot change velocity instantly; linear motion has infinite acceleration at both ends,
which the visual system reads as a mechanical jolt (the "robot" look the Hefest doctrine lists as a top symptom).
Slow in/slow out is one of the original 12 principles precisely because of this. But some quantities are not
masses — constant processes, continuous rotation, and time itself are honestly linear.

**Parameters — whitelist (linear OK):**
1. Continuous loops already in motion: spinning loader, planet rotation, conveyor/ticker/marquee scroll,
   background texture drift, seamless loop where the segment is mid-motion at both ends.
2. Time-representing values: progress bars that represent real time, countdown clocks, timeline playheads.
3. Number count-ups *only* if they represent clock time; otherwise ease-out (values arriving).
4. Color/opacity cross-fades ≤ 6 f @30 (too short to perceive spacing).
5. Noise/seed parameters fed into procedural functions (the function supplies the organic variation).
6. Constant-velocity camera drift during a hold (secondary life), velocity ≤ 1% of frame per 10 f.
7. Inner segment of a composite curve whose ends are eased (e.g. ease-in → linear cruise → ease-out for a long
   camera travel), provided the velocities match at the joins.

**Use when / Avoid when:** Whitelist only. Any entrance, exit, settle or A→B transfer of an object: never.

**Failure → Fix:**
- `interpolate(frame,[0,20],[0,500])` with no easing on position → add `easing` by role ([[easing-curve-library]]).
- Linear loop that starts from rest (visible jerk at loop start) → ease the first and last cycle, or start the
  composition mid-loop.
- Composite curve with velocity mismatch at joins (visible hiccup) → set cruise speed = peak speed of the ease
  segments; check derivative continuity.

**Verifiable check:** For every interpolation without `easing`, require a tag `linear: <whitelist #>`. Rendered-frame
check: track object centroid; if velocity jumps from 0 to > 70% of its max in 1 frame at a start, or from > 70% of max
to 0 in 1 frame at a stop (without an impact event) → FAIL.

**Implementation:**
```ts
import {interpolate, Easing} from 'remotion';
// whitelisted: continuous rotation
const rot = (frame: number) => (frame * 3) % 360; // linear: #1 continuous loop
// composite: ease-in, linear cruise, ease-out with matched velocity
export const cruise = (t: number, a = 0.2) => {
  // a = fraction for each ramp; quadratic ramps give velocity v = 1/(1-a) in cruise
  const v = 1 / (1 - a);
  if (t < a) return (v / (2 * a)) * t * t;
  if (t > 1 - a) return 1 - (v / (2 * a)) * (1 - t) * (1 - t);
  return v * (t - a / 2);
};
const x = (frame: number) => interpolate(frame, [0, 90], [0, 1], {easing: cruise, extrapolateRight: 'clamp'});
```

**Related:** [[principle-slow-in-slow-out]] [[easing-curve-library]] [[graph-editor-curves]]
