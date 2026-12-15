---
id: composition-9x16
layer: 7-cinematic
tags: [composition, 9x16, thirds, leading-lines, negative-space, framing, faces, text]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [brown-cinematography, mascelli-five-cs, wcag-contrast, safe-zone-guides]
---

# Composition for 9:16

**Rule:** In vertical frames compose on the *vertical* thirds (the frame is narrow, so horizontal placement stays in a central column), place one focal point per beat on a power line inside the safe area, give subjects headroom and lead room in the direction of gaze/motion, reserve 30–60% negative space for text and breathing, and use lines in the frame to point at the focal point.

**Why it works:** The eye goes to contrast, faces, text and convergence points; thirds and leading lines put those where scanning naturally lands and create tension instead of static centring. In 9:16 the width is only 1080 px on a phone held at arm's length, so off-centre horizontal placement quickly crowds the edges and collides with platform UI; the composition energy lives along the vertical axis (top-to-bottom reading, stacking, vertical moves).

**Parameters (1080×1920):**
- Thirds lines: x = 360 / 720, **y = 640 / 1280**. Power points: (360, 640), (720, 640), (360, 1280), (720, 1280).
- **Focal point** vertical position: 30–45% of height (y ≈ 580–860) for faces/heroes — eye level, above the bottom UI. Hero horizontal centre within x = 25–75%.
- **Faces:** eye line at 30–38% of frame height; headroom 4–8% (top of head to frame top, but below top UI band); close-up face width 45–70% of frame width; looking room: 55–65% of width on the side the subject faces.
- **Product hero:** 45–75% of frame width, centre slightly above middle (y 42–48%), ground line ≥ 60% height when showing a floor.
- **Negative space:** 30–60% of the frame free of detail on premium/editorial shots; text sits *in* negative space, never over busy texture (or add a 20–40% scrim).
- **Text:** headline 64–110 px cap height ~ 5–8% of width, 12–22 characters per line, ≤ 3 lines; body ≥ 40 px; contrast ≥ 4.5:1 (WCAG AA), ≥ 3:1 for ≥ 72 px bold; text block within safe area ([[safe-areas-9x16]]).
- **Leading lines:** at least one dominant diagonal/converging line pointing into the focal point (±10° of the vector to the focal point) on hero shots; horizon either on a third line or deliberately centred for symmetry — never at 45–55% by accident.
- **Visual weight balance:** if hero is on the left third, counterweight (text, secondary element, light) on the right/below.
- **Depth layering:** foreground element occupying 10–25% of an edge adds depth (frame-within-frame).
- Symmetry (centred) is allowed for logos, reveals, iconic product shots — then it must be exact (±0.5% of width).

**Use when / Avoid when:** Every frame. Avoid placing anything critical in the bottom ~35% or right ~10% (UI). Avoid three equally weighted elements (no hierarchy).

**Failure → Fix:**
- Hero dead centre with no reason → move to y ≈ 640 power line or make symmetry exact.
- Face cut by caption UI → raise eye line to 33%.
- Text over detailed background → move to negative space or add scrim/blur behind.
- Subject looks out of frame → flip to leave 60% looking room ahead.

**Verifiable check:** Saliency/face detection on key frames: dominant saliency centroid within 8% of a power point or the vertical centre line (symmetric shots); face eye line y ∈ [0.30, 0.38]·H; text bbox contrast ≥ 4.5:1; occupied-pixel ratio (edge density) ≤ 70% on premium shots.

**Implementation:**
```ts
// Layout helpers for 1080x1920
export const W = 1080, H = 1920;
export const thirds = {x: [W / 3, (2 * W) / 3], y: [H / 3, (2 * H) / 3]};
export const powerPoints = thirds.x.flatMap((x) => thirds.y.map((y) => ({x, y})));
export const placeFace = (faceWidthPx: number, lookingRight: boolean) => ({
  eyeY: Math.round(H * 0.34),
  centerX: Math.round(W * (lookingRight ? 0.42 : 0.58)), // leaves ~58–60% looking room ahead
  scale: (W * 0.55) / faceWidthPx,                         // face fills 55% of width
});
// 3D: project the hero's bbox centre with vector.project(camera) and nudge camera/target until
// NDC y ≈ +0.33 (upper third) and |NDC x| ≤ 0.5.
```

**Related:** [[safe-areas-9x16]] [[focal-length-narrative]] [[depth-of-field-rack-focus]] [[parallax-depth-layering]]
