---
id: style-liquid-blob
layer: 5-styles
tags: [style, liquid, blob, morph, organic, gooey]
applies_to: [2d, 3d]
confidence: medium
sources: [svg-gooey-technique, drei-transmission, illusion-of-life]
---

# Style: liquid / blob

**Rule:** Liquid motion comes from **continuous noise deformation + merge/split (metaball) behaviour + slow, soft springs**. Shapes never sit still: they breathe at 0.1–0.3 cycles/s with 3–8 % radius amplitude. Merges use a gooey threshold (blur 8–20 px then alpha contrast ×18–25, offset −7 to −10). Every transition is a morph or a split and merge.

**Why it works:** Organic, non-repeating deformation reads as living and fluid. Metaball merging is the one effect flat shapes cannot fake, which makes it instantly "liquid". Because the shape can morph into anything, the style makes the doctrine's shape morph and fragment-and-reassemble bridges native.

**Parameters:**

| Dimension | Value |
|---|---|
| Idle deformation | simplex noise on radius: frequency 1.5–3 lobes around the perimeter, amplitude 3–8 % of radius, time speed 0.1–0.3 cycles/s (non-periodic; avoid a clean 0.2 Hz sine — see HIG oscillation note) |
| Gooey merge (2D) | `feGaussianBlur stdDeviation 8–20` (@1080) → `feColorMatrix` alpha row `0 0 0 18–25 −7…−10` |
| Morph | path morph with equal point counts (resample both paths to 64–128 points); 18–36 f; ease 0.37, 0, 0.63, 1 (sine in-out) |
| Springs | soft: ζ 0.35–0.5, k 60–120 (16–30 % overshoot, slow wobble) for jelly settle; ζ 0.7 for big background blobs |
| Enter | 600–1200 ms → 18–36 f |
| Stagger | 4–8 f (blobs bud off one another) |
| Shots | 1.5–3 s; cut rate 0.35–0.6 / s; cuts hidden inside merges |
| Palette | 2–4 analogous hues (hue span ≤ 90°), chroma 0.12–0.25; gradient fills across blobs; on dark bg L 0.1–0.18 or light pastel bg |
| 3D variant | vertex displacement by 3D noise, amplitude 0.05–0.15 units; `MeshTransmissionMaterial` distortion 0.3–0.6 or iridescence 0.5–1 for chrome-liquid |
| Texture | none or 1–2 % grain; subtle inner gradient/highlight to show volume |
| Camera | energy 1; slow drift; the shapes do the moving |
| Type | rounded or soft grotesk 600–800; type may sit inside a blob as a mask (blob = text container) |
| Bridges (ranked) | shape morph · fragment & reassemble (split into droplets → merge into next form) · color flood (blob expands to fill frame) · object as mask (scene seen through the blob) |

**Use when / Avoid when:** Use for wellness, beauty, beverage, audio and music, AI "fluid intelligence", and "calm, organic, futuristic-soft". Avoid for precision, data or B2B-serious work, and for brands with rigid geometric logos unless the blob resolves into the logo.

**Failure → Fix:**
- Morph with unequal point counts, so the path twists or spikes → resample both paths to the same N and align the start points.
- Visible periodic breathing (pure sine), which looks mechanical → noise-driven, with 2+ incommensurate frequencies.
- Gooey filter on text, which melts legibility → apply goo to shape layers only and composite type above.
- Too many hues → analogous span ≤ 90°.

**Verifiable check:** Shape areas change continuously (no frame-to-frame area jump > 5 % except during a declared merge). Morph paths have equal point counts. The hue span of the rendered palette is ≤ 90°. The text layer sits outside the goo filter group.

**Implementation:**
```tsx
import {noise2D} from '@remotion/noise';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/** Noise-deformed blob path (closed, N points) */
export const blobPath = (cx: number, cy: number, r: number, t: number, seed = 'b', N = 96, amp = 0.06) => {
  const pts = Array.from({length: N}, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const n = noise2D(seed, Math.cos(a) * 1.2 + t, Math.sin(a) * 1.2 + t * 0.7);
    const rr = r * (1 + amp * n);
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  return 'M' + pts.map((p) => p.join(',')).join('L') + 'Z';
};

export const Blob: React.FC<{r: number}> = ({r}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = (frame / fps) * 0.2; // 0.2 noise units per second
  return (
    <svg width={width} height={height}>
      <filter id="goo">
        <feGaussianBlur stdDeviation="14" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
      </filter>
      <g filter="url(#goo)"><path d={blobPath(width / 2, height / 2, r, t)} fill="#7C5CFF" /></g>
    </svg>
  );
};
```

**Related:** [[style-glass-3d]] [[style-clay-soft-3d]] [[spring-config-translation]]
