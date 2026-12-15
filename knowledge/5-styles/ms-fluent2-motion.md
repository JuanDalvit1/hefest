---
id: ms-fluent2-motion
layer: 5-styles
tags: [motion-system, tokens, easing, duration]
applies_to: [2d, ui, type]
confidence: high
sources: [fluent2-motion, fluentui-tokens-src]
---

# Microsoft Fluent 2: the strongest decelerate/accelerate ladder

**Rule:** When Hefest needs a *graded* intensity dial for easing (subtle → dramatic), use Fluent's three-step decelerate and accelerate ladders (Min / Mid / Max). Pick the step from the adjective energy in [[adjective-parameter-map]] and keep durations on Fluent's 50 ms grid.

**Why it works:** Fluent publishes the same direction at three strengths. `decelerateMax` (0.1, 0.9, 0.2, 1) puts about 90 % of the travel in the first third, so it snaps in and glides to rest. `decelerateMid` (0, 0, 0, 1) is a pure exponential-style ease-out. `decelerateMin` (0.33, 0, 0.1, 1) starts gently. That gives Hefest a calibrated "how dramatic" knob that keeps one easing family.

**Parameters:**

| Easing token | Bezier | Character |
|---|---|---|
| curveDecelerateMax | 0.1, 0.9, 0.2, 1 | Snap in, long glide (energetic, tech) |
| curveDecelerateMid | 0, 0, 0, 1 | Strong ease-out (default enter) |
| curveDecelerateMin | 0.33, 0, 0.1, 1 | Soft start, firm stop (calm) |
| curveAccelerateMax | 0.9, 0.1, 1, 0.2 | Hold then whip away (aggressive exit, pre-cut) |
| curveAccelerateMid | 1, 0, 1, 1 | Hard ease-in (exit) |
| curveAccelerateMin | 0.8, 0, 0.78, 1 | Gentle ease-in |
| curveEasyEaseMax | 0.8, 0, 0.2, 1 | Steep in-out (transitions, camera whips) |
| curveEasyEase | 0.33, 0, 0.67, 1 | Symmetric in-out (camera drifts, loops) |
| curveLinear | 0, 0, 1, 1 | Rotation, continuous scroll |

| Duration token | ms | f @30 | f @60 |
|---|---|---|---|
| ultraFast | 50 | 1.5 | 3 |
| faster | 100 | 3 | 6 |
| fast | 150 | 4.5 | 9 |
| normal | 200 | 6 | 12 |
| gentle | 250 | 7.5 | 15 |
| slow | 300 | 9 | 18 |
| slower | 400 | 12 | 24 |
| ultraSlow | 500 | 15 | 30 |

Fluent principles reduced to checks: motion must be functional (signal the next step or a change), natural (inertia and weight: bigger things move slower), consistent and appealing. Durations grow with size and distance. Use linear only for rotation. Provide a reduced-motion path.

Cut-hiding tip: `curveAccelerateMax` peaks its velocity at the very end of the move. Ending an exit with it puts the speed peak exactly on the cut, which is the doctrine's "cut at peak velocity" rule.

**Use when / Avoid when:** Use for productivity and software promos and for any style needing a fixed easing family at different intensities. Avoid `curveAccelerateMid` (1, 0, 1, 1) on anything the viewer must read. It covers only about 22 % of the distance in the first 66 % of the time and then jumps, about 78 % in the last third.

**Failure → Fix:**
- Mixing curves from 4 different systems in one piece, which breaks the motion language → choose one ladder (Fluent) and vary only Min/Mid/Max.
- `easyEase` on a hero enter, which feels mushy and has no arrival → `decelerateMax` or `decelerateMid`.

**Verifiable check:** Every bezier in the piece belongs to one declared system. Exits that end on a cut use an accelerate curve whose last-10 % velocity is ≥ 1.5× its average velocity.

**Implementation:**
```ts
import {Easing} from 'remotion';

export const FLUENT = {
  decel: {max: Easing.bezier(0.1, 0.9, 0.2, 1), mid: Easing.bezier(0, 0, 0, 1), min: Easing.bezier(0.33, 0, 0.1, 1)},
  accel: {max: Easing.bezier(0.9, 0.1, 1, 0.2), mid: Easing.bezier(1, 0, 1, 1), min: Easing.bezier(0.8, 0, 0.78, 1)},
  easyEaseMax: Easing.bezier(0.8, 0, 0.2, 1),
  easyEase: Easing.bezier(0.33, 0, 0.67, 1),
  ms: {ultraFast: 50, faster: 100, fast: 150, normal: 200, gentle: 250, slow: 300, slower: 400, ultraSlow: 500},
} as const;

/** energy 0..1 -> decelerate step */
export const fluentEnter = (energy: number) =>
  energy > 0.66 ? FLUENT.decel.max : energy > 0.33 ? FLUENT.decel.mid : FLUENT.decel.min;
```

**Related:** [[ms-cross-system-consensus]] [[adjective-parameter-map]] [[ms-ibm-carbon-motion]]
