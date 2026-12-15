---
id: brand-presence-without-retention-loss
layer: 6-process-critique
tags: [branding, conversion, retention, logo]
applies_to: [2d, 3d, logo, type]
confidence: medium   # Meta/Toluna and Google/Kantar agree on direction; correlational, platform-funded
sources: [meta-toluna-2025, google-abcd, instagram-originality]
---

# Brand presence without killing retention

**Rule:** Integrate the brand into the moving content (brand color, product, or logo-as-object) within the first 5 s, repeat it ≥ 2 times, but keep explicit logo/brand-only screen time under 25 % of runtime and never as a static intro.

**Why it works:** Meta/Toluna coding: brand + main message in the first 5 s ≈ 1.7× odds of top-quintile purchase intent; showing the brand more than once ≈ 1.8×; and ads whose explicit brand presence stayed under ~25 % of duration performed markedly better (reported ~4.8×) than brand-heavy ones. Google/Kantar ABCD: "brand early, often, richly" — richly meaning via sound, product and color, not just a corner logo. Viewers swipe ad-looking intros; branded *content* survives.

**Parameters:**
- First brand touch: ≤ 5 s (150 frames @30), as part of the action (product, branded object, brand color field), not a sting.
- Brand touches: ≥ 2 (e.g., early integrated touch + end card), ideally 3 for > 15 s.
- Explicit logo/brand-only time: ≤ 25 % of duration (for a 12 s piece ≤ 3 s total); static logo card ≤ 1.5 s.
- Brand color: hero/accent color present in ≥ 50 % of frames (cheap recognition, zero retention cost).
- Sonic branding: audio logo or brand mention combined with the visual increases performance per ABCD; keep sonic logo ≤ 1.5 s.
- Persistent corner watermark/logo bug: avoid in organic (looks like an ad, and Instagram reportedly downranks visible third-party watermarks); if mandatory for paid, ≤ 4 % of frame area, opacity 60–80 %, inside critical safe zone, not top-right (collides with UI on some placements).
- Never use another app's watermark (TikTok logo on Reels etc.).

**Use when / Avoid when:** Every branded piece. Organic creator-style pieces: lean on color/product, logo only at the end.

**Failure → Fix:**
- 2 s logo animation at the start → move logo to the end, open with product/action in brand color.
- Brand visible only in the end card → add an integrated touch ≤ 5 s.
- Logo on every frame → remove the bug; use brand color + 2–3 touches.
- Brand-heavy (logo/brand > 25 % duration) → cut brand-only shots; convert to product-in-use shots.

**Verifiable check:** From element timeline: first element with role `brand|product|brandColorField` starts ≤ 150; count of distinct brand touches ≥ 2; sum of frames where an element of role `logo` is the focal element ≤ 0.25·dur; no `logo` element visible in frames 0–30 unless `attachedTo: hero`; brand hue (ΔE < 10) present in ≥ 50 % of sampled frames.

**Implementation:**
```ts
export const brandAudit = (els: {role: string; start: number; end: number; focal?: boolean}[], dur: number) => {
  const touches = els.filter(e => ['brand','product','logo','brandColorField'].includes(e.role)).sort((a, b) => a.start - b.start);
  const logoFocal = els.filter(e => e.role === 'logo' && e.focal).reduce((s, e) => s + (e.end - e.start), 0);
  return {firstTouchOk: touches[0]?.start <= 150, touchesOk: touches.length >= 2, logoShareOk: logoFocal <= 0.25 * dur};
};
```

**Related:** [[hook-first-3s-promise]] [[end-card-conversion]] [[product-reveal-choreography]]
