---
id: particle-systems
layer: 3-techniques
tags: [particles, emitters, seeded-random, instancing, determinism]
applies_to: [2d, 3d]
confidence: high
sources: [remotion-docs, remotion-noise, threejs-docs, reeves-1983-particles]
---

# Particles (deterministic, frame-driven)

**Rule:** Particles in a renderer like Remotion must be stateless functions of `(frame, index, seed)`. No `Math.random()`, no accumulated simulation state, no `useFrame` clock. Each particle has birth, lifetime, initial velocity, drag, and a size or opacity curve. Particles are secondary action: they never out-contrast the lead.

**Why it works:** Remotion renders frames in parallel and out of order. Any stateful or random logic produces flicker and differs between renders. A closed-form trajectory `p(t) = p0 + v0·(1−e^{−kt})/k + ½·g·t²` (drag plus gravity) is exact for any frame. Particle systems model fuzzy phenomena as many simple, stochastically parameterized points (the classic description from the original particle-system paper).

**Parameters:**
- Count: 2D SVG/DOM ≤ ~300. Canvas 2D ≤ ~5k. WebGL points or instancing 10k–200k.
- Lifetime 20–60 f, with ±30% variation. Birth staggered across the emission window, never all on one frame unless it is a burst on a beat.
- Burst: initial speed 15–45 px/f, drag k = 0.06–0.12 per frame, gravity 0.2–0.6 px/f² (sparks) or negative (embers rising).
- Size over life: start at 100%, end at 0–30%, with ease-in. Opacity: fade in over 3 f, fade out over the final 40% of life.
- Variation: size ±40%, speed ±35%, hue ±8°. Too much variation reads as noise. Too little reads as clones.
- Ambient dust: 40–120 particles, drift ≤ 0.5 px/f via noise, opacity 0.1–0.35, with depth layering (3 size bands, parallax ratio 1 : 0.6 : 0.3).
- Motion blur on fast particles: stretch them along velocity (length = speed × 0.5) instead of applying an expensive blur.

**Use when / Avoid when:** Use for impact accents on beats, magical or energy reveals, ambient life in "static" shots (secondary action), and dissolve or reassemble transitions. Avoid confetti and sparkle as default decoration, and avoid particles over text during a reading hold.

**Failure → Fix:**
- Flicker between renders or in preview → replace `Math.random()` with `random(seed)` from remotion.
- Particles all identical → add the variation ranges above.
- A burst that is a uniform circle → bias directions (a cone of 60–120° along the motion vector), and randomize speed per particle.
- Particles pop out at end of life → apply the opacity and size fade.

**Verifiable check:**
- Code: no `Math.random`/`Date.now`/`useFrame` in the composition. Render twice and hash the frames: they must be identical.
- Frames: the particle region's mean contrast is less than the lead element's contrast during the lead's beat.

**Implementation:**
```tsx
import { random, useCurrentFrame } from 'remotion';
const N = 140, K = 0.09, G = 0.35;
export const Burst: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return <svg viewBox="0 0 1080 1920">{Array.from({ length: N }, (_, i) => {
    const life = 30 + random(`l${i}`) * 25; if (f > life) return null;
    const ang = -Math.PI / 2 + (random(`a${i}`) - 0.5) * 1.8;
    const v0 = 18 + random(`v${i}`) * 25; const drag = (1 - Math.exp(-K * f)) / K;
    const px = x + Math.cos(ang) * v0 * drag, py = y + Math.sin(ang) * v0 * drag + 0.5 * G * f * f;
    const u = f / life; const r = (2 + random(`s${i}`) * 4) * (1 - u * u);
    return <circle key={i} cx={px} cy={py} r={r} fill="#FFD9A0" opacity={Math.min(1, f / 3) * (u > 0.6 ? (1 - u) / 0.4 : 1)} />;
  })}</svg>;
};
```

**Related:** [[instancing-cloners]] [[procedural-noise-motion]] [[fail-everything-at-once]]
