---
id: camera-shake-intentional
layer: 7-cinematic
tags: [camera, shake, noise, handheld, impact]
applies_to: [3d, 2d, 2.5d]
confidence: medium
sources: [eiserloh-juicing-cameras, remotion-noise, brown-cinematography]
---

# Intentional camera shake (handheld drift and impact)

**Rule:** Shake is always smooth coherent noise (never `Math.random()` per frame), seeded and driven by frame number, in one of two named modes — *handheld drift* (low frequency, tiny, continuous) or *impact* (high frequency, decaying, triggered on a beat) — with amplitude scaled by `trauma²`.

**Why it works:** Real operated cameras have low-frequency body sway; real impacts produce a damped high-frequency burst. White-noise jitter has no temporal correlation, so it reads as a rendering bug. Squaring a 0–1 "trauma" value makes small hits nearly invisible and big hits pronounced, which matches how intensity is perceived (from the GDC "Juicing your cameras with math" model).

**Parameters (9:16, 1080×1920, @30 fps):**

| Mode | Translation amp | Rotation amp (roll / pitch-yaw) | Frequency | Envelope |
|---|---|---|---|---|
| Handheld drift ("alive") | 0.2–0.5% of frame width (2–5 px) | 0.15–0.4° | 0.3–1.2 Hz, 2 octaves fBm | constant |
| Nervous handheld | 0.5–1% (5–11 px) | 0.4–0.8° | 1–3 Hz | constant |
| Impact / bass hit | 1–3% (11–32 px) peak | 1–3° roll peak | 8–15 Hz | `trauma` decays to 0 in 6–12 f (200–400 ms); shake = trauma² |
| Earthquake / big reveal | 3–5% | 3–5° | 4–8 Hz | 15–30 f decay |

- 3D: shake **rotation** (pitch/yaw/roll) more than position; position shake ≤ 1% of camera-target distance.
- 2D: overscan the shaken layer by `scale = 1 + 2·maxAmp` (e.g. 1.06 for 3%) so edges never show.
- Independent noise channels per axis: different seed offsets (x, y, roll).
- Impact timing: trauma peak lands **on the audio transient frame**, 0–1 frames after, never before.
- Motion blur on for impacts (high-frequency shake at 30 fps without blur strobes).

**Use when / Avoid when:** Drift: long holds of 3D scenes, documentary/raw tone. Impact: bass drops, slams, object landings. Avoid shake on frames with text to be read (reduce to ≤ 0.2% / 0.1° while text is on screen), on luxury/calm tones (drift only, ≤ 0.2%), and stacked with a whip transition in the same 10 frames.

**Failure → Fix:**
- `Math.random()` jitter → `noise2D(seed, t·freq, 0)` from `@remotion/noise`.
- Shake never ends → exponential/linear trauma decay to exactly 0.
- Black edges visible in 2D → overscan.
- Shake on every beat → only on accented beats (≤ 1 per 2–3 s).

**Verifiable check:** Code: no `Math.random` in camera paths; noise is seeded. Frames: optical-flow global displacement spectrum — drift energy below 2 Hz, impact bursts decay within 12 f; no edge pixels from the background colour in 2D.

**Implementation:**
```tsx
import {noise2D} from '@remotion/noise';
import {useCurrentFrame, useVideoConfig} from 'remotion';

const fbm = (seed: string, t: number) => noise2D(seed, t, 0) * 0.7 + noise2D(seed, t * 2.1, 3.3) * 0.3;

export const useShake = (hitFrames: number[], drift = 0.3 /* % width */) => {
  const f = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = f / fps;
  // trauma from the most recent hit, linear decay over 9 frames
  const last = Math.max(-Infinity, ...hitFrames.filter((h) => h <= f));
  const trauma = Math.max(0, 1 - (f - last) / 9);
  const k = trauma * trauma;
  const driftPx = (drift / 100) * width;
  const hitPx = 0.02 * width * k;          // 2% peak
  const hitHz = 12, driftHz = 0.6;
  return {
    x: fbm('sx', t * driftHz) * driftPx + noise2D('hx', t * hitHz, 0) * hitPx,
    y: fbm('sy', t * driftHz) * driftPx + noise2D('hy', t * hitHz, 0) * hitPx,
    rotDeg: fbm('sr', t * driftHz) * 0.25 + noise2D('hr', t * hitHz, 0) * 2 * k,
    overscan: 1 + 2 * ((drift / 100) + 0.02),
  };
};
// 2D: <AbsoluteFill style={{transform: `translate(${s.x}px,${s.y}px) rotate(${s.rotDeg}deg) scale(${s.overscan})`}}>
// 3D: camera.rotation.z += rotDeg*π/180; camera.rotation.x += (y/width)*0.5 ...
```

**Related:** [[camera-push-in-pull-out]] [[motion-blur-shutter-angle]] [[parallax-depth-layering]]
