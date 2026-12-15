---
id: bridge-scale-through
layer: 7-cinematic
tags: [transitions, scale, zoom, object-reuse, set]
applies_to: [2d, 3d, ui, logo]
confidence: medium
sources: [som-six-transitions, remotion-motion-blur, hefest-derived]
---

# Bridge: scale-through (the object grows into the next set)

**Rule:** Object A scales up, exponentially and about a fixed anchor point, until a flat region of it (its face, its fill, an inner panel) covers the whole frame. That region *is* the background of shot B. Shot B's elements enter on top of it while the scale is still decelerating.

**Why it works:** The surface the viewer has been looking at never leaves the screen. It just stops being an object and starts being a space. Exponential scaling gives constant perceived approach speed, so there is no lurch at the end, and the fast mid-section hides the moment the object's edges leave frame.

**Parameters:**
- **Scale curve:** interpolate ln(scale), not scale: `s = exp(lerp(ln s0, ln s1, ease(t)))`. Typical range is s0 = 1 to s1 = 8–40, depending on how small the flat region is relative to frame.
- **Cover condition:** the region's on-screen bbox must contain the frame. For a circle of radius r centred at (cx, cy) in a W×H frame, cover requires `r·s ≥ hypot(max(cx, W−cx), max(cy, H−cy))`. For 1080×1920 from centre that is ≥ 1102 px.
- **Duration:** 12–20 frames at 30 fps. S is the first frame of full cover. Place it at 55–65% of the scale curve, so cover happens while still fast and the remaining 35–45% is deceleration *inside* shot B.
- **Peak log-speed:** |Δln s| ≥ 0.15/frame (≈ 16%/frame) around S.
- **Anchor:** the anchor must sit inside the flat region, ideally at its visual centre, or the region slides out sideways. Move the anchor toward the landing zone (50%, 42%) during the first 30% of the scale.
- **Colour:** the region's colour equals B's background exactly (same hex). If the region has texture or a gradient, B's background starts with the same texture, then evolves after S+6.
- **Shot B entry:** B's first elements appear at S+1…S+4, moving *outward* (continuing the expansion vector) or settling at 1.15 → 1.0 scale. That continues the zoom energy.

**Use when / Avoid when:** Use for card → page, button → screen, product face → background, dot → world, icon → app UI. It is the default "go deeper" move. Avoid it when the object's only flat region is tiny and textured (use dive-into-detail with a portal instead), and when it would repeat right after another zoom-in (alternate with set-becomes-object, the inverse move).

**Failure → Fix:**
- Linear scale lurches: slow at start, then a violent jump at the end. Use log-space interpolation.
- Edges of A visible at S (cover not reached when B elements appear). Recompute the cover radius; B's elements wait until full cover + 1 frame.
- The region colour differs slightly from B's background, so a flat flash of colour shift is visible. Use exactly the same token.
- Vector graphics stroke widths scale up and become huge slabs at 20×. Use `vector-effect: non-scaling-stroke`, or fade strokes out before s = 4.
- Raster textures pixelate at large scale. Render the region as vector or solid colour beyond s = 3, or swap to a high-resolution version before S−4.

**Verifiable check:**
- Frames S…S+2: every pixel of the frame lies inside the region mask (coverage = 100%).
- Mean colour of the frame at S is within ΔE ≤ 2 of B's background.
- |Δln s| at S ≥ 0.12.
- The second difference of ln s is continuous (no spikes greater than 2× neighbours).

**Implementation:**
```tsx
import {interpolate, Easing, useCurrentFrame} from 'remotion';

export const useLogScale = (start: number, dur: number, s0: number, s1: number) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.25, 1),
  });
  return Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * t);
};

// cover radius for a circular region centred at (cx, cy)
export const coverRadius = (cx: number, cy: number, W = 1080, H = 1920) =>
  Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
```
3D: move the camera along its forward axis toward the face with distance `d = d0·exp(-k·t)` (equivalent to log scale), and keep `near` small enough that the face is not clipped. Swap the face material to B's background colour by S−6.

**Related:** [[bridge-dive-into-detail]] · [[bridge-color-flood]] · [[bridge-set-becomes-object]] · [[motion-blur-at-swap]]
