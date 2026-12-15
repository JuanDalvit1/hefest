---
id: luminance-contrast-in-motion
layer: 2-visual-language
tags: [color, contrast, luminance, mobile, motion-perception, legibility]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [cavanagh-isoluminance, equiluminant-popout, wcag-contrast, apca]
---

# Luminance carries motion: contrast rules for mobile

**Rule:** Anything that moves or must be read differs from its background in *lightness*, not just hue. Text needs ≥ 4.5:1 (target 7:1 over imagery). Moving focal objects need ΔL* ≥ 30 against their background. The piece must still read as a grayscale render.

**Why it works:**
- **Motion runs mainly on luminance.** Isoluminant color motion is perceived as slower and more irregular than it is, and can even look stationary.
- **The eye struggles to follow it.** Smooth pursuit of isoluminant targets starts ≈ 50 ms later, with lower acceleration (Hawken/Gegenfurtner; Cavanagh & Anstis).
- **Hue changes don't pop out.** A color change on an equiluminant background failed to pop out until a small luminance change was added.
- **Phones are viewed in poor conditions:** outdoors, at reduced brightness, with night-shift filters, which compress contrast further.
- **Text needs a margin.** WCAG sets 4.5:1 for normal text and 3:1 for large text. Moving, briefly shown text over video needs more headroom than that.

**Parameters:**
- **Text vs immediate background:** ≥ 4.5:1 minimum (WCAG AA), with 7:1 the default for Hefest. In APCA terms, Lc ≥ 75 for body/caption and Lc ≥ 60 for headlines ≥ 110 px.
- **Focal object vs local background:** ΔL* ≥ 30 (OKLab ΔL ≥ 0.3). Secondary ≤ 20, so the hierarchy holds in luminance.
- **Text over footage/3D:** add a scrim: a 20–40% black gradient under the text, a 30–60 px soft shadow at 25–40% opacity, or a solid plate in a base color. Check the contrast against the 90th-percentile brightest background pixel under the glyphs, not the average.
- **Pure black/white:** avoid #000 on #FFF at full screen in 9:16 (harsh halation on OLED). Use near-black (L* 6–12) and near-white (L* 95–98).
- **Dark-mode bias:** social feeds are mostly viewed in dark UIs. A dark base with a light focal keeps the eye in the frame; full-white frames are reserved for flash/flood moments (see [[color-as-transition]]).
- **Compression:** gradients with ΔL* < 3 across > 300 px band after platform encoding. Add 1–2% noise/grain or increase the slope.

**Use when / Avoid when:** Always. The only exception is a deliberate fog/dissolve beat where reduced contrast is the point (≤ 0.5 s).

**Failure → Fix:**
- Red text on a green background with equal lightness → it vibrates and is hard to read or track. Shift one color by ≥ 30 L*.
- White text over a bright sky in footage → add a gradient scrim, or move the text over a darker region.
- A transition relies only on a hue shift (blue → purple wipe) → the edge is barely visible in motion. Add a lightness step of ≥ 15 L* at the wipe edge.

**Verifiable check:** Render keyframes. (1) For every text box, compute the WCAG ratio between the text color and the 90th-percentile luminance of the background pixels inside the box: fail < 4.5 (warn < 7). (2) Grayscale render: the focal box must keep the maximum local RMS contrast (see [[secondary-suppression]]). (3) For moving focal objects, compute mean ΔL* between the object mask and a 20 px ring around it: fail < 30.

**Implementation:**
```ts
// WCAG relative luminance & contrast ratio for sRGB hex colors
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const luminance = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
// lint: contrast(textColor, bgColor) >= 7 (warn), >= 4.5 (fail threshold)
```

**Related:** [[type-size-safe-zones-916]] · [[accent-and-palette-evolution]] · [[attention-magnets]] · [[color-as-transition]]
