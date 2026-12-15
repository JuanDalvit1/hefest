---
id: springs-character-presets
layer: 1-fundamentals
tags: [springs, character, presets]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [remotion-spring, remotion-spring-source, apple-wwdc23-springs, m3-motion-android, hefest-sim]
---

# Spring presets mapped to perceived character

**Rule:** Pick one spring preset per *character* for the whole piece (plus at most one contrasting preset for the
hero/emphasis), using the table below; do not hand-tune a different spring per element.

**Why it works:** Perceived character comes from two numbers: how fast it gets there (time to 90%) and how much it
overshoots (ζ). Consistency of these across a piece is what makes motion feel like one "material" (Apple advises
keeping bounce consistent with the product's personality). Numbers below were measured by replicating Remotion's
integrator at 30 fps.

**Parameters:** (m = mass, k = stiffness, c = damping; f90 = frame reaching 90%; settle = within 0.5%)

| Preset | m | k | c | ζ | Overshoot | f90 @30 | settle @30 | Character / use |
|---|---|---|---|---|---|---|---|---|
| `snap` | 1 | 300 | 30 | 0.87 | 0.4% | 6 | 8 | Crisp UI, tech, premium; chips, cards |
| `smooth` (Apple 0.5 s, b 0) | 1 | 158 | 25.1 | 1.0 | 0% | 10 | 17 | Calm, corporate, luxury |
| `lively` | 1 | 200 | 20 | 0.71 | 4.2% | 6 | 14 | Default for social; energetic but clean |
| `playful` | 1 | 180 | 12 | 0.45 | 20.7% | 5 | 26 | Icons, stickers, emoji, kids |
| `bouncy` | 1 | 200 | 10 | 0.35 | 30% | 4 | 30 | Cartoon; never for text blocks |
| `heavy` | 3 | 100 | 30 | 0.87 | 0.4% | 17 | 25 | Large product, 3D hero object, slab type |
| `gentle` | 1 | 60 | 15 | 0.97 | ~0% | 15 | 26 | Background layers, slow reveals |
| Remotion default | 1 | 100 | 10 | 0.5 | 16.3% | 7 | 27 | Rarely right as-is: too bouncy for text |
| M3 fast spatial | 1 | 1400 | 67.3 | 0.9 | 0.1% | 3 | 4 | Micro-interactions; 2–3 frame moves |

- Text blocks: ζ ≥ 0.7 (overshoot ≤ 5%); letters in a kinetic cascade may go to ζ 0.5.
- Scale pops: overshoot applies to the *travel*, not the target. Scale 0→1: lively peaks 1.042, playful 1.207.
  Scale 0.6→1: lively peaks 1.017, playful 1.083. Choose the `from` value with this in mind.
- Heavy: raise mass rather than lowering stiffness when you want inertia at the *start* (slower acceleration)
  with the same bounce.
- Fixed-length fitting: `durationInFrames` stretches the curve; keep the stretch within 0.7–1.4× of the natural
  settle or the character changes noticeably.

**Use when / Avoid when:** Settles and arrivals. Avoid `bouncy`/`playful` for luxury, finance, health, legal tone;
avoid `heavy` for elements < 10% of frame (reads as sluggish).

**Failure → Fix:**
- Every element on the Remotion default → set a piece-level preset (social default: `lively`).
- Paragraph text with 16% overshoot wobbling → `snap` or `lively`.
- Two different springs on sibling elements of equal importance → unify.

**Verifiable check:** Collect all spring configs in the composition; distinct (ζ rounded to 0.05, ω₀ rounded to 10%)
pairs must be ≤ 2 (+1 for micro). FAIL if a text layer uses ζ < 0.7 without `intent: playful`. FAIL if tone tag ∈
{luxury, corporate, finance, health} and any ζ < 0.7.

**Implementation:**
```ts
import {spring, SpringConfig} from 'remotion';
export const SPRING: Record<string, Partial<SpringConfig>> = {
  snap: {mass: 1, stiffness: 300, damping: 30},
  smooth: {mass: 1, stiffness: 158, damping: 25.1},
  lively: {mass: 1, stiffness: 200, damping: 20},
  playful: {mass: 1, stiffness: 180, damping: 12},
  bouncy: {mass: 1, stiffness: 200, damping: 10},
  heavy: {mass: 3, stiffness: 100, damping: 30},
  gentle: {mass: 1, stiffness: 60, damping: 15},
  micro: {mass: 1, stiffness: 1400, damping: 67.3},
};
const scale = (frame: number, fps: number, delay = 0) =>
  0.6 + 0.4 * spring({frame, fps, delay, config: SPRING.lively});
```

**Related:** [[springs-physics-parameters]] [[weight-mass-inertia]] [[principle-exaggeration]] [[easing-curve-library]]
