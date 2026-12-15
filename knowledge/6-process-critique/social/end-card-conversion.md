---
id: end-card-conversion
layer: 6-process-critique
tags: [conversion, end-card, cta, loop]
applies_to: [2d, 3d, type, logo, ui]
confidence: medium   # layout constraints derive from documented UI overlays (high); conversion effect of each element is practice (medium/low)
sources: [meta-reels-safe-zone, tiktok-ads-infeed-specs, google-abcd, meta-toluna-2025]
---

# End card that converts (and doesn't break the loop)

**Rule:** The end card is the last 1.5–2.5 s, born from the hero object (not a cut to a new slide), containing at most three elements — product/brand, one benefit line, one CTA — all inside the critical safe zone, and either transforming back into frame 0 (loop) or holding still for the final 0.5 s (conversion).

**Why it works:** The end is disproportionately remembered (peak-end). A card that appears as a separate "ad slide" signals "it's over" and triggers swipe before the CTA is read; a card that grows out of the payoff keeps continuity. Platform UI (caption, CTA button, icon rail) covers the lower third and right side, so cards laid out for a 16:9 safe area lose their CTA.

**Parameters:**
- Duration: 1.5–2.5 s (45–75 frames @30). Shorter for loops (1.5 s), longer if a URL/handle must be read (2.5 s).
- Elements (max 3): (1) product or logo, 20–35 % frame height; (2) benefit line ≤ 5 words, cap height ≥ 60 px; (3) CTA ≤ 4 words, cap height ≥ 56 px, with a directional cue toward the platform button area only if paid (arrow pointing down-right toward the native CTA).
- Layout: everything inside x 120–888, y 288–1248 (critical safe zone on 1080×1920); stack vertically, center-aligned, product top, CTA lowest but y ≤ 1248.
- Entry: the payoff object scales/morphs into the card in 12–18 frames; text enters stagger 3–4 frames per element.
- Contrast: text vs background ≥ 7:1 on end card (it will be read on phones in daylight).
- Handle/URL: only if no clickable native CTA; ≤ 20 characters; hold ≥ 2 s.
- Loop variant: the last 8–12 frames dissolve the card *into* the frame-0 state (object-reuse), so the replay continues.
- Organic variant: replace "Buy" with follow/save logic: "Follow for part 2", series promise = open loop to next post.

**Use when / Avoid when:** Conversion pieces. Skip on pure loops < 8 s — put the CTA in the post caption and brand in the action.

**Failure → Fix:**
- Cut to a white/black slide with logo + 4 lines → morph from hero, 3 elements max.
- CTA in the bottom 30 % → move up into the critical zone.
- 5-second end card → 1.5–2.5 s.
- Card kills the loop → add the 8–12 frame dissolve into frame 0.
- Thin weights/small type → ≥ 60 px cap height, medium/bold weight.

**Verifiable check:** End-card beat length ∈ [45, 75] frames; ≤ 3 visible element groups; all bboxes inside critical zone; contrast ≥ 7:1 (sample text vs local background); `entryLink = 'object'` (not `cut`); if `loop: true` then seamDelta check of [[seamless-loop-engineering]] passes.

**Implementation:**
```ts
export const END_CARD = {
  durFrames: [45, 75] as const,
  zone: {x0: 120, x1: 888, y0: 288, y1: 1248}, // 1080x1920 critical zone
  maxGroups: 3,
  minCapPx: {benefit: 60, cta: 56},
  loopDissolveFrames: [8, 12] as const,
};
```

**Related:** [[cta-placement-timing]] [[safe-zones-9x16]] [[seamless-loop-engineering]] [[brand-presence-without-retention-loss]]
