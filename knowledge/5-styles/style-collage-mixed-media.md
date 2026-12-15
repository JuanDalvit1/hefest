---
id: style-collage-mixed-media
layer: 5-styles
tags: [style, collage, mixed-media, stop-motion, texture]
applies_to: [2d, type]
confidence: medium
sources: [trend-roundups, illusion-of-life]
---

# Style: collage / mixed media

**Rule:** Collage motion is **stepped, not smooth**. Animate on twos (12 fps) or threes (8 fps) inside a 24/30 fps render. Elements "slap" on in 2–3 f with a 10–20 % scale overshoot. Every cutout carries a hard paper shadow and a ±1–3° rotation jitter per step. Mix one photographic layer (grayscale or duotone), one paper layer and one bold type layer.

**Why it works:** Quantized time reads as handmade, the frame-by-frame logic of stop motion, and it contrasts with the "too polished" automated look. The 2026 trend roundups consistently name grain, paper edges, tape and jump energy as signals of human craft. Step jitter makes static cutouts feel alive at zero animation cost.

**Parameters:**

| Dimension | Value |
|---|---|
| Time stepping | hold each pose 2 f (on twos) default; 3 f for calmer/retro; camera may stay smooth for contrast |
| Slap-in | 2–3 f: scale 1.2 → 0.95 → 1.0, rotation random ±6° → settle ±2° |
| Exit | 1–2 f pull-off or tear; or covered by the next layer (preferred) |
| Jitter (per step) | position ±1–3 px @1080, rotation ±0.5–1.5°, seeded (deterministic) |
| Overshoot | 10–20 % on slap-ins only |
| Stagger | 2–4 f (one step = 2 f); layer order = paste order |
| Shots | 0.8–2.0 s; cut rate 0.6–1.2 / s |
| Palette | paper base (L 0.92–0.95, warm, chroma 0.01–0.03) + 1–2 ink colors (chroma 0.15–0.25) + photo in grayscale or duotone |
| Shadows | hard offset 4–10 px, blur 0–4 px, opacity 0.2–0.35, same light direction for all pieces |
| Texture | paper grain 3–6 %, torn edges (displacement noise amplitude 4–12 px), tape strips (40–60 % alpha) |
| Type | mixed: 1 bold grotesk + 1 serif or cut-letter treatment; ≤ 3 families; letters may be individually rotated ±4° |
| Camera | energy 1; steady or tiny 1–2 % push; stepped camera is allowed for “animation stand” feel |
| Bridges (ranked) | object as mask (torn paper hole reveals next scene) · scene becomes object (whole frame becomes a pasted cutout) · foreground pass (hand/paper sheet wipes) · fragment & reassemble |

**Use when / Avoid when:** Use for culture, editorial, music, fashion, education, nonprofit, creator brands and "authentic or human" briefs. Avoid for precision tech and medical work, and for UI demos, where the jitter undermines accuracy.

**Failure → Fix:**
- Smooth 30 fps interpolation on cutouts, which reads as cheap template motion → quantize time `Math.floor(frame/2)*2`.
- Random jitter that changes on every render → seed it with `random('id'+step)` from Remotion.
- Shadow directions differing between pieces, which breaks the "same table" illusion → one global light vector.
- More than 3 fonts → cap at 3.

**Verifiable check:** For cutout layers, the frame-to-frame transform changes only on step frames (every N f). All shadow offsets have the same angle within ±5°. Two renders are byte-identical (deterministic seeding).

**Implementation:**
```ts
import {interpolate, random, useCurrentFrame} from 'remotion';

export const STEP = 2; // on twos

export const useStepped = () => {
  const frame = useCurrentFrame();
  return Math.floor(frame / STEP) * STEP;
};

export const jitter = (id: string, steppedFrame: number) => ({
  x: (random(`${id}-x-${steppedFrame}`) - 0.5) * 4,      // ±2 px
  y: (random(`${id}-y-${steppedFrame}`) - 0.5) * 4,
  rot: (random(`${id}-r-${steppedFrame}`) - 0.5) * 2,    // ±1°
});

/** Slap-in: 1.2 -> 0.95 -> 1.0 over 3 stepped frames */
export const slap = (steppedFrame: number, at: number) =>
  interpolate(steppedFrame - at, [0, 2, 4], [1.2, 0.95, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const paperShadow = '6px 8px 2px rgba(20,15,10,0.28)';
```

**Related:** [[style-retro-grain-print]] [[style-bold-maximalist-social]] [[style-parallax-2-5d]]
