---
id: safe-zones-9x16
layer: 6-process-critique
tags: [safe-zone, layout, delivery, ui-overlay, legibility]
applies_to: [type, 2d, 3d, ui, logo]
confidence: medium   # ad-template values trace to official TikTok/Meta/Google files (high); organic values are third-party measurements that disagree (medium/low)
sources: [tiktok-ads-infeed-specs, clear-cortex-tiktok, meta-reels-safe-zone, youtube-ad-safe-zone, vidova-safe-zones, faceless-shorts, aicarousels-shorts]
---

# Safe zones for 9:16 UI overlays (1080×1920, Dec 2026)

> **Canon override:** where this card disagrees with [Canon C4 — 9:16 safe zones](../../CANON.md#c4--916-safe-zones-1080×1920), the canon wins.

**Rule:** Keep every legible element (text, CTA, logo, faces, key product detail) inside the **critical zone** for anything paid or cross-posted, or at minimum inside the **organic zone** for organic-only posts; let only background, motion and decorative elements bleed full-frame.

**Why it works:** Each app paints its UI over the video: top bar (Following/For You, search, live), right icon rail (avatar, like, comment, share, save, sound disc), bottom block (handle, caption that grows upward with length, sound line, "Sponsored", CTA button, progress bar). Paid placements add more chrome. Platforms publish ad templates (TikTok downloadable files, Meta percentages, Google template image) but no official organic maps; third-party measurements of organic UI disagree by ±150 px at the bottom.

**Parameters (px on 1080×1920; derived values in parentheses):**
| Source | Top | Bottom | Left | Right |
|---|---|---|---|---|
| TikTok In-Feed ad template (720×1280 file ×1.5) | 240 | 660 | 120 | 120; **300 for y ≥ 840** |
| TikTok ad with anchor/product card | 240 | 812 (1 caption line) → 1,014 (4 lines) | 120 | 300 below y 840 |
| Meta Reels ads (14 % / 35 % / 6 %) | (269) | (672); 40 % = 768 with disclaimer | (65) | (65) |
| YouTube vertical ads template (third-party read of Google file) | 288 | 672 | 48 | 192 |
| TikTok organic (third-party, varies) | 130 | 320–484 | 44 | 140 |
| Reels organic (third-party) | 108 | 320 | 60 | 120 |
| Shorts organic (third-party) | 144–180 | 380–470 | 40–65 | 150–178 |

- **Hefest CRITICAL zone (union of ad templates):** x 120–888, y 288–1248, and additionally x ≤ 780 for y ≥ 840 (TikTok right rail). Usable box 768×960 (upper part), 660 wide in the lower part. Use for CTA, price, logo, claims, captions in ads, and all cross-posted pieces.
- **Hefest ORGANIC zone (union of organic measurements):** x 65–900, y 180–1440 (835×1260). Use for organic-only text that isn't conversion-critical.
- Visual center for the hero: y ≈ 760–860 (center of critical zone ≈ y 768), not the geometric center 960.
- Faces/eyes of characters, product key details: inside critical zone.
- Long captions on TikTok push the bottom boundary up; if the post caption > 2 lines, treat bottom as 812+ px.
- Instagram profile grid crops to the center (3:4/1:1 area); keep the cover's title inside y 420–1500.
- Re-verify each quarter: UI changes ship without notice.

**Use when / Avoid when:** All 9:16 output. For 4:5 feed variants recompute (different UI).

**Failure → Fix:**
- CTA at bottom center (y 1500–1800) → move to y 1000–1248.
- Right-aligned text/logo hidden under icon rail → left- or center-align; keep x ≤ 780 below y 840.
- Headline at y 100 hidden by top tabs → y ≥ 288.
- Using 160/440/80 as 1080 values → those are 720×1280 numbers; multiply by 1.5.

**Verifiable check:** For every element with role ∈ {text, cta, logo, price, face, productDetail}: bbox ⊂ CRITICAL (ads/cross-post) or ⊂ ORGANIC (organic-only), accounting for transforms at every frame it is visible (check worst-case bbox over its lifetime, including overshoot). Overlay test: composite the three templates as PNGs over 5 sampled frames per shot and flag any text pixel under an opaque UI region.

**Implementation:**
```ts
type Box = {x: number; y: number; w: number; h: number};
export const CRITICAL = {x0: 120, x1: 888, y0: 288, y1: 1248, railY: 840, railX1: 780};
export const ORGANIC  = {x0: 65,  x1: 900, y0: 180, y1: 1440};
export const inCritical = (b: Box) =>
  b.x >= CRITICAL.x0 && b.y >= CRITICAL.y0 && b.y + b.h <= CRITICAL.y1 &&
  b.x + b.w <= (b.y + b.h > CRITICAL.railY ? CRITICAL.railX1 : CRITICAL.x1);
export const inOrganic = (b: Box) => b.x >= ORGANIC.x0 && b.x + b.w <= ORGANIC.x1 && b.y >= ORGANIC.y0 && b.y + b.h <= ORGANIC.y1;
```

**Related:** [[platform-specs-2026]] [[sound-off-text-strategy]] [[end-card-conversion]] [[cta-placement-timing]]
