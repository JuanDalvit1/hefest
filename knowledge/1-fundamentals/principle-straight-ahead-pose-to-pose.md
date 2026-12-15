---
id: principle-straight-ahead-pose-to-pose
layer: 1-fundamentals
tags: [12-principles, keyframes, simulation, procedural]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, remotion-random]
---

# Principle 4 — Straight ahead vs pose to pose (keyframes vs simulation)

**Rule:** Author intentional motion pose-to-pose (named key poses at chosen frames, interpolated with role curves);
generate chaotic or many-body motion straight-ahead (deterministic per-frame simulation/noise, seeded); combine them
by letting the simulation run *on top of* a pose-to-pose skeleton.

**Why it works:** Thomas & Johnston describe two methods: drawing each frame in sequence (spontaneous, fluid, hard to
control) versus planning key drawings and filling in between (clear, controllable). In code the same trade-off
appears: keyframed interpolation guarantees the storyboard poses land on beat; per-frame simulation produces organic
complexity (particles, liquid, cloth, crowds) no one would keyframe. Using simulation for intent loses control of
timing; using keyframes for chaos looks sterile.

**Parameters:**
- Pose-to-pose: each element has 2–5 key poses per shot; every key pose has a frame number and a purpose
  (`enter`, `hold`, `hit`, `exit`). Key poses aligned to beats/cuts within ±1 f.
- Breakdown poses (the in-between that defines the arc or overlap) are added only when the default interpolation
  breaks a rule (arc, overlap) — typical 0–2 per move.
- Straight-ahead (procedural): must be a pure function of (frame, seed) — no `Math.random()`, no accumulated
  state that depends on render order (Remotion renders frames out of order and in parallel).
- Layering: final = keyed base + procedural offset, with procedural amplitude ≤ 10–20% of the keyed motion for
  "organic" texture, or full for particles that have no intent.
- Noise frequency for organic drift: 0.2–1 cycles/s; amplitude 0.5–2% of frame.

**Use when / Avoid when:** Pose-to-pose: titles, logos, UI, product moves, camera. Straight-ahead: particles,
debris, smoke, liquid, flocks, confetti, glitch texture, handheld camera noise. Avoid simulation for anything that
must hit a beat exactly (unless the sim is driven to converge at the beat frame).

**Failure → Fix:**
- Particles via `Math.random()` flicker/differ between renders → `random(seed + i)` from Remotion.
- Physics engine stepping with accumulated state across frames → precompute the simulation (e.g. bake to an array
  of positions per frame in `calculateMetadata` or a JSON asset) then index by frame.
- Hero logo driven by noise only → key its poses; add noise as ≤ 10% overlay.

**Verifiable check:** Static check: no `Math.random`, `Date.now`, or `performance.now` in render code. Render
determinism: render frame N twice (and out of order) — pixel diff must be 0. Every hero element must have explicit
key frames listed in the motion spec.

**Implementation:**
```ts
import {interpolate, random, Easing} from 'remotion';
// keyed skeleton
const keyedX = (f: number) => interpolate(f, [0, 12, 60, 70], [-400, 0, 0, 400], {
  easing: Easing.bezier(0.2, 0, 0, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
// deterministic organic layer (smooth value noise from seeded randoms)
const noise1D = (t: number, seed: string) => {
  const i = Math.floor(t), fr = t - i, s = fr * fr * (3 - 2 * fr);
  return random(`${seed}-${i}`) * (1 - s) + random(`${seed}-${i + 1}`) * s - 0.5;
};
export const x = (f: number, fps: number) => keyedX(f) + noise1D((f / fps) * 0.5, 'hero') * 0.01 * 1080;
```

**Related:** [[principle-secondary-action]] [[principle-arcs]] [[timing-vs-spacing]]
