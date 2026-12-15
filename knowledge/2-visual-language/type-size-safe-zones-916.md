---
id: type-size-safe-zones-916
layer: 2-visual-language
tags: [kinetic-type, legibility, mobile, safe-zone, 9x16]
applies_to: [type, ui, 2d]
confidence: medium
sources: [legge-critical-print-size, bababekova-viewing-distance, safe-zones-third-party, caption-size-guides, wcag-contrast]
---

# Type size and safe zones for 9:16 mobile

> **Canon override:** where this card disagrees with [Canon C4 — 9:16 safe zones](../CANON.md#c4--916-safe-zones-1080×1920), the canon wins.

**Rule:** On a 1080×1920 canvas, readable text has font-size ≥ 56 px (absolute floor 48 px), headlines 110–180 px, hero words 200–320 px. Readable text sits inside the TEXT zone x ∈ [60, 930], y ∈ [220, 1440]; CTAs, logos, prices and claims inside the CRITICAL zone (Canon C4).

**Why it works:**
- **Critical print size:** reading speed is at its maximum once x-height ≥ ≈ 0.2° of visual angle and stays flat up to ≈ 2° (Legge). Below that it drops fast.
- **Viewing geometry:** smartphones are held at ≈ 32–36 cm, and a full-screen 9:16 video is ≈ 140–150 mm tall. At 33 cm, 1° ≈ 5.8 mm ≈ 75–80 px of a 1920 px-tall frame. So 0.2° ≈ 15 px of x-height, roughly a 30 px font. That is the static-page minimum.
- **Video needs a margin:** text in video is glanced at, often moving, compressed, and over imagery. Use 2.5–3× the critical print size: x-height ≥ 0.5° ≈ 38 px, i.e. a ≈ 70 px font for a sans with x-height ≈ 0.53 em.
- **Practice agrees:** caption guides land on 48 px minimum and 60–75 px comfortable at 1080×1920, and some broadcast-derived guides go up to 7–8% of frame height for large captions.
- **Safe-zone pixels:** no official TikTok spec exists. Third-party figures range from top 108–220, bottom 320–480, right 120–150, left 40–60 px. Taking the union of the worst cases protects the layout on TikTok, Reels and Shorts at once.

**Parameters (1080×1920; scale linearly for other sizes):**
| Role | Font size | Weight | Max chars/line | Notes |
|---|---|---|---|---|
| Hero word | 200–320 px | 700–900 | 6–8 | 1–2 words per shot |
| Headline | 110–180 px | 600–800 | 12–16 | ≤ 2 lines |
| Body / caption | 56–80 px | 500–700 | 22–28 | ≤ 2 lines |
| Legal / handle | 40–48 px | 500 | — | ≥ 1.5 s hold, never during motion |
- **Line height** 1.0–1.1 for headlines, 1.2–1.3 for body. **Tracking** −1% to −3% at ≥ 110 px, 0 to +2% at ≤ 64 px.
- **Safe area (conservative):** left 60, right 150, top 220, bottom 480 → 870 × 1220 px. Place the primary text block's optical center at y ≈ 760–900 (slightly above frame center).
- **Contrast:** text vs its immediate background ≥ 4.5:1 (WCAG AA). For text over moving imagery, aim for ≥ 7:1 via a scrim, a 20–40% dark gradient, or a 2–4 px soft shadow (see [[luminance-contrast-in-motion]]).
- **Stroke weight:** avoid weights < 400 at < 80 px. Hairlines turn to mush under platform compression (≈ 2–6 Mbps for 1080p).
- **Motion legibility:** text that must be read moves at ≤ 0.5% of frame height per frame during the hold (a slow drift is fine; a pan is not).

**Use when / Avoid when:** Use for all 9:16 deliveries. For 1:1/16:9 deliveries viewed on phones, scale by the shorter dimension. Avoid placing the hook text in the bottom 480 px: platform captions and the username cover it.

**Failure → Fix:**
- 36 px subtitle "because it looks elegant" → raise to ≥ 56 px, or cut words so it fits.
- The CTA sits at y = 1650 → move it up to y ≤ 1440. The bottom band is UI.
- A long headline auto-shrinks to fit → never auto-shrink below the role minimum. Split the text across shots instead (see [[reading-time-budget]]).

**Verifiable check:** From layout: every text node's computed font-size ≥ its role minimum, and its bounding box ⊂ [60, 930] × [220, 1440] (scaled to the canvas). Frames: overlay the safe-zone mask on all keyframes and fail on any text pixel outside it. Compute the contrast ratio between text color and the median background luminance under the text box: fail if < 4.5.

**Implementation:**
```ts
export const SAFE_916 = {left: 60, right: 150, top: 220, bottom: 480}; // px @1080x1920
export const ROLE_MIN_PX = {hero: 200, headline: 110, body: 56, legal: 40} as const;

export const scaleFor = (width: number) => width / 1080;
export const fontPx = (role: keyof typeof ROLE_MIN_PX, width: number, k = 1) =>
  Math.round(ROLE_MIN_PX[role] * k * scaleFor(width));

export const inSafe = (b: {x: number; y: number; w: number; h: number}, W = 1080, H = 1920) => {
  const s = scaleFor(W);
  return b.x >= SAFE_916.left * s && b.y >= SAFE_916.top * s &&
    b.x + b.w <= W - SAFE_916.right * s && b.y + b.h <= H - SAFE_916.bottom * s;
};
```

**Related:** [[reading-time-budget]] · [[luminance-contrast-in-motion]] · [[text-reveal-methods]]
