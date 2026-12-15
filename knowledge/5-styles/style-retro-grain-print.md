---
id: style-retro-grain-print
layer: 5-styles
tags: [style, retro, grain, print, halftone, nostalgic]
applies_to: [2d, type, 3d]
confidence: medium
sources: [trend-roundups, valdez-mehrabian-1994, illusion-of-life]
---

# Style: retro / grain / print

**Rule:** "Retro" is made from **imperfections of old reproduction**, applied with numbers. Use animated grain at 4–10 %, halftone or riso dots, ink misregistration of 1–3 px per channel, 3–5 muted spot inks on a warm paper base, gate weave of 0.5–1 px, and time stepped at 12 fps. Motion curves are gentle in-outs with ≤ 5 % overshoot.

**Why it works:** Nostalgia is triggered by artifacts tied to old media (film grain, print dots, registration error, limited ink sets), not by "old" subjects. Muted saturation lowers arousal (Valdez & Mehrabian) and gives the calm, warm feel associated with memory. Stepped timing imitates limited-frame animation.

**Parameters:**

| Dimension | Value |
|---|---|
| Grain | luminance noise 4–10 % RMS, new pattern every frame (film) or every 2 f (print/riso); size 1–2 px @1080 |
| Halftone | dot grid 45° (K) / 15°, 75° (spot); cell 6–12 px @1080; applied to photos and gradients only |
| Misregistration | per-ink offset 1–3 px, constant per shot (print) or jittering ±0.5 px per step (riso) |
| Gate weave | whole-frame translate ±0.5–1 px, low-frequency noise (0.5–2 Hz) |
| Vignette | 10–25 % darkening at corners |
| Halation / bloom | warm (orange-red) glow radius 4–10 px around highlights > L 0.9 |
| Time stepping | 12 fps for 2D elements (on twos); camera may stay smooth |
| Palette | paper L 0.9–0.94 warm (hue 70–90, chroma 0.02–0.04); 3–5 inks chroma 0.08–0.16 (mustard, teal, brick, navy, pink); black is never pure (L ≥ 0.15) |
| Enter | 400–700 ms → 12–21 f; ease 0.45, 0, 0.55, 1 (gentle in-out) or 0.25, 0.1, 0.25, 1 |
| Overshoot | 0–5 % |
| Stagger | 3–5 f |
| Shots | 1.5–3 s; cut rate 0.4–0.6 / s |
| Camera | energy 1; slow zoom 1–3 %/s; optional 2D pan across print |
| Type | period serif/slab or condensed grotesk, 600–800; slight ink spread (0.5 px blur + threshold); tracking 0 to +4 % for caps |
| Bridges (ranked) | color flood (ink bleed fills screen) · line continuation (printed rule becomes path) · dive into detail (zoom into a halftone dot that becomes the next world) · silhouette match |

Signature bridge: **dive into a halftone dot**. Push in on one dot over 12–18 f with ease 0.7, 0, 0.84, 0. At peak speed the dot fills the frame and becomes the next shot's color field (doctrine §4.2).

**Use when / Avoid when:** Use for heritage brands, food and beverage, music, culture, fashion throwback, local business and "authentic, nostalgic". Avoid for cutting-edge tech unless the contrast is deliberate, and for heavy UI and data detail, where grain kills thin lines.

**Failure → Fix:**
- A static grain overlay image, which reads as a dirty lens → regenerate the noise per frame or per step.
- Grain so strong that text breaks up → limit grain to 3 % over text areas, or render text above the grain.
- Pure black and pure white → lift blacks to L 0.15 and warm the whites.
- Every effect at maximum at once → pick at most 3 of the 6 artifacts per piece.

**Verifiable check:** Frame-difference energy in flat areas is > 0 on every grain step (grain is animated). Rendered black point L ≥ 0.12 and white point L ≤ 0.96. Hue count ≤ 5. Text-region SNR is high enough that OCR succeeds.

**Implementation:**
```tsx
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

export const GRAIN_STEP = 2;

/** SVG turbulence grain whose seed changes every step */
export const Grain: React.FC<{amount?: number}> = ({amount = 0.07}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / GRAIN_STEP);
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: amount * 6, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const gateWeave = (frame: number) => ({
  x: (random(`wx${Math.floor(frame / 3)}`) - 0.5) * 1.5,
  y: (random(`wy${Math.floor(frame / 3)}`) - 0.5) * 1.5,
});
```

**Related:** [[style-collage-mixed-media]] [[adjective-parameter-map]] [[style-tokens-schema]]
