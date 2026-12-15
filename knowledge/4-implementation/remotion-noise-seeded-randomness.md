---
id: remotion-noise-seeded-randomness
layer: 4-implementation
tags: [remotion, noise, random, determinism, secondary-action, camera-shake, particles]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-noise, remotion-skill, hyperframes-skill]
---

# Remotion: organic life with `@remotion/noise` and seeded `random()`

**Rule:** Every "random" value is either `random(seed)` from `remotion` (static scatter) or `noise2D/3D/4D(seed, …)` sampled at a frame-derived coordinate (continuous drift/shake); `Math.random()` is banned in composition code.

**Why it works:** Render workers evaluate frames independently; unseeded randomness gives different values per worker/per re-render → flicker and particles that teleport. Simplex noise is smooth in its inputs, so sampling it at `frame * speed` gives drift with no velocity jumps — the "secondary action" every held shot needs (layer 7: no dead frames).

**Parameters:**
- `noise3D(seed, x, y, z)` → [-1, 1]; same inputs → same output.
- Frequency: `x = frame * s` where s = 0.005–0.02 for slow drift/breathing (one undulation every 2–7 s @30), 0.05–0.15 for handheld micro-shake, 0.3+ for impact shake (decay it).
- Amplitudes (1080×1920 frame): background drift 4–12 px, held-shot camera breathing 0.3–0.8 % scale or 0.2–0.5°, handheld shake 2–6 px, impact shake 15–30 px decaying to 0 over 6–10 f with ease-out.
- Use different seeds per axis (`'cam-x'`, `'cam-y'`), and offset y/z input per element (`i * 10`) to decorrelate.
- `random(\`star-${i}\`)` → [0,1) deterministic; for scatter positions, sizes, delays. `random(null)` is truly random — never use in renders.
- Particles: precompute positions from seeds once (`useMemo`), animate with noise; never integrate velocity frame-to-frame (state would depend on previous frames).

**Use when / Avoid when:** Ambient drift, light flicker, camera breathing/shake, particle fields, grain offsets, jittered staggers. Avoid noise on landed titles (a title that keeps wobbling after landing reads as generated — keep them dead still) and on UI chrome.

**Failure → Fix:**
- Particles different each render → replace `Math.random` with `random(seed)`.
- Shake looks like vibration → frequency too high for the amplitude; lower s to 0.05–0.1 and add a slower octave.
- Simulation state carried across frames (`useRef` accumulator) → precompute the simulation into an array at load (by frame index) and look up.
- Everything drifts in sync → per-element seed / input offset.

**Verifiable check:** grep composition sources for `Math.random(` and `random(null)` → zero. Render the same frame twice with different `--concurrency` and compare hashes → identical. In frames: landed-title bounding box must be constant (Δ < 0.5 px) over its hold.

**Implementation:**
```tsx
import {noise2D} from '@remotion/noise';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {useMemo} from 'react';

export const Dust: React.FC<{count?: number}> = ({count = 60}) => {
  const f = useCurrentFrame();
  const seeds = useMemo(
    () => Array.from({length: count}, (_, i) => ({
      x: random(`dust-x-${i}`) * 1080, y: random(`dust-y-${i}`) * 1920, r: 1 + random(`dust-r-${i}`) * 3,
    })),
    [count],
  );
  return (
    <AbsoluteFill>
      {seeds.map((s, i) => {
        const dx = noise2D('dust-dx', i * 7.1, f * 0.01) * 10;
        const dy = noise2D('dust-dy', i * 3.3, f * 0.01) * 10 - f * 0.15; // slow rise
        return <div key={i} style={{position: 'absolute', left: s.x + dx, top: ((s.y + dy) % 1920 + 1920) % 1920,
          width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: 'rgba(255,255,255,0.35)'}} />;
      })}
    </AbsoluteFill>
  );
};

// Impact shake that decays: frames [hit, hit+8]
export const useShake = (hit: number) => {
  const f = useCurrentFrame();
  const amp = interpolate(f, [hit, hit + 8], [24, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {x: noise2D('shake-x', f * 0.4, 0) * amp, y: noise2D('shake-y', 0, f * 0.4) * amp};
};
```

**Related:** [[cheap-look-pitfalls]] [[r3f-deterministic-camera]] [[remotion-frame-driven-animation]]
