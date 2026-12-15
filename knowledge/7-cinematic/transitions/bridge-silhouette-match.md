---
id: bridge-silhouette-match
layer: 7-cinematic
tags: [transitions, match-cut, graphic-match, silhouette, composition, object-reuse]
applies_to: [2d, 3d, type, logo, ui]
confidence: high
sources: [bordwell-graphic-match, smith-henderson-2008, smith-santacreu-2017, shimamura-2014, som-match-cuts, murch-blink]
---

# Bridge: silhouette / graphic match cut

**Rule:** Cut directly from object A to a *different* object B that occupies the same screen position, scale, silhouette and (ideally) colour and motion. The swap is a single frame with no in-betweens. It is invisible because everything the eye measures (where, how big, what outline, which way it is moving) is identical on both sides.

**Why it works:** Film theory calls this a graphic match: compositional features are carried from shot A to shot B (shapes, colour patches, lines and direction of movement). Viewers do miss cuts when composition and motion are continuous: about 32% of match-action cuts went unnoticed, versus about 9% for unrelated cuts (Smith & Henderson 2008). Post-cut motion and continuous audio drive most of that effect (Smith & Martin-Portugues Santacreu 2017). It is the only bridge that is a true cut. Hefest allows it *only* when the match is tight enough that the cut reads as a transformation.

**Parameters:**
- **Silhouette IoU** at S−1 vs S (binary masks, same frame coordinates): ≥ 0.75 required, ≥ 0.85 target.
- **Centroid delta:** ≤ 2% of frame diagonal. **Scale (bbox area) ratio:** 0.9–1.1. **Orientation** (principal axis): ≤ 10°.
- **Colour:** mean colour of the object ΔE ≤ 10, or deliberately inverted (a colour-contrast match) with an accent sound. Background luminance difference ≤ 20% unless the colour change is the point.
- **Motion:** both objects move with the same vector (see [[motion-vector-continuity]]), at ≥ 3% of width per frame or rotating ≥ 6°/frame. A static match is noticeable; a moving match is missed.
- **Overlap:** B's action resumes 1–3 frames "ahead" of where A's stopped (a 12-frame move cut at frame 6 resumes at frame 7). Overlap up to ~3 frames at 24 fps (about 125 ms) still reads as continuous.
- **Optional micro-morph:** if IoU is between 0.6 and 0.75, add a 3–5 frame shape morph of only the outline (A → B silhouette) centred on S, plus a 2-frame motion-blur smear.
- **Series (match montage):** 3–6 consecutive matched objects at 4–10 frames each (fast match montage), all on beats. The rhythm makes the device explicit and satisfying. Use it at most once per video.

**Use when / Avoid when:** Use for circle → planet → coin → eye, a product versus a similarly shaped everyday object, time passing (the same framing, different era), and "this is like that" metaphors. It is the cheapest strong bridge when two shots naturally share a shape. Avoid it when IoU < 0.6 (use a morph or mask), and when the two objects differ greatly in visual weight (a black solid vs. a thin outline), which causes a perceived flash.

**Failure → Fix:**
- B lands slightly off (5% shift), producing a jump-cut feel. Lay out B from A's last-frame mask; snap the centroid and scale.
- Both static at the cut, so the viewer notices it. Give both a shared motion (rotation, drift or scale), and keep B moving ≥ 8 frames after S.
- Background changes completely and dominates attention. Keep background luminance close, or make the background change a separate bridge (a flood behind the match).
- No sound, so the cut is more detectable. Keep music continuous across S and add a soft accent ([[bridge-sound-accent]]).

**Verifiable check:**
- Render S−1 and S. Extract the object masks (alpha of the hero layer).
- Assert IoU ≥ 0.75, centroid Δ ≤ 2% of the diagonal, area ratio 0.9–1.1, angle Δ ≤ 10°.
- Assert both sides have speed ≥ 3% width/frame (from the transform tracks).
- Assert the audio track has no gap at S (RMS over S±3 frames ≥ −30 dBFS).

**Implementation:**
```tsx
// Snap B's transform to A's at the cut, computed from both assets' normalized bounding data.
type Box = {cx: number; cy: number; w: number; h: number; angle: number};

export const snapBtoA = (a: Box, bNative: Box) => {
  const s = Math.sqrt((a.w * a.h) / (bNative.w * bNative.h));   // equal area
  return {x: a.cx - bNative.cx * s, y: a.cy - bNative.cy * s, scale: s, rotate: a.angle - bNative.angle};
};

// In the composition: A renders frames < S, B renders frames >= S, both driven by ONE motion function m(frame)
// e.g. rotation = 8 * (frame - start) deg for both, so the vector is continuous across S.
```
3D: put A and B in the same world position and switch `visible` at S, with both meshes driven by the same rotation and position functions of the frame. To verify the silhouette, render both from the S camera to two `WebGLRenderTarget`s with a flat white material and compare alpha masks.

**Related:** [[bridge-shape-morph]] · [[motion-vector-continuity]] · [[mother-shape-morphability]] · [[bridge-sound-accent]]
