---
id: procedural-noise-motion
layer: 3-techniques
tags: [noise, perlin, simplex, drift, secondary-action, organic]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [remotion-noise, perlin-2002, hefest-cinematic-layer]
---

# Procedural noise motion (drift, breathing, organic life)

**Rule:** "Still" shots get secondary life from coherent noise (Perlin or simplex), not from random jitter or sine waves alone. Sample noise with frame-based coordinates at low frequency, with amplitude well below the primary motion, and use separate seeds per axis and per element.

**Why it works:** Gradient noise is smooth and band-limited, so it reads as natural drift (breathing, floating, handheld). Per-frame random values are white noise and read as vibration. Pure sines are visibly periodic after about 2 cycles.

**Parameters:**
- `@remotion/noise` `noise2D/3D/4D(seed, ...)` returns −1…1 and is deterministic per seed.
- Frequency (input step per frame): float or drift 0.005–0.015. Handheld camera 0.02–0.05. Nervous or energetic 0.08–0.15. Above 0.2 it is vibration.
- Amplitude:
  - Float drift: 4–16 px (0.4–1.5% of the width) and rotation ±1–3°.
  - Handheld camera: 0.2–0.6% of the width in translation, ±0.3° roll.
  - Breathing scale: ±1–2%.
- Layering (fBm): 2–3 octaves, each with ×2 frequency and ×0.5 amplitude.
- Field flow (for particle swarms or line fields): angle = noise3D(seed, x·0.002, y·0.002, f·0.01) × 2π, and the speed follows that angle.
- Phase offset: per element, use a seed or offset in the z coordinate so elements don't move in lockstep.

**Use when / Avoid when:** Use for floating products, idle logos, camera life in 2.5D and 3D, organic line fields, and blob centers. Avoid noise on text during a reading hold (keep it ≤ 2% of the width per second), on data values, and anywhere precision is the message.

**Failure → Fix:**
- Jittery motion → the frequency is too high, or Math.random is being used. Use noise at 0.01.
- Every element drifts identically → use a unique seed per element.
- Drift competes with the lead → amplitude ≤ 25% of the lead's motion amplitude in that beat.
- Loops don't close → sample noise on a circle: `noise3D(seed, cos(2πf/L)·r, sin(2πf/L)·r, 0)` for a seamless loop of length L.

**Verifiable check:**
- Code: noise frequency per frame ≤ 0.05 for anything labelled drift. Seeds are unique per element.
- Frames: in "hold" shots, flow speed is between 0.1 and 2 px/f (alive but calm). The ambient motion's spectrum has no strong single peak (not a pure sine).

**Implementation:**
```ts
import { noise3D } from '@remotion/noise';
export const drift = (seed: string, f: number, amp = 10, freq = 0.01, loop?: number) => {
  const [a, b] = loop ? [Math.cos((2 * Math.PI * f) / loop), Math.sin((2 * Math.PI * f) / loop)] : [f * freq, 0];
  const r = loop ? freq * loop / (2 * Math.PI) : 1;
  return {
    x: amp * noise3D(seed + 'x', a * r, b * r, 0),
    y: amp * noise3D(seed + 'y', a * r, b * r, 10),
    rot: 2 * noise3D(seed + 'r', a * r, b * r, 20),
  };
};
```

**Related:** [[particle-systems]] [[liquid-metaball-blobs]] [[product-hero-turntable-macro]]
