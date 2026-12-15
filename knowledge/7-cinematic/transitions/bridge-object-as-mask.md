---
id: bridge-object-as-mask
layer: 7-cinematic
tags: [transitions, mask, matte, clip-path, reveal, object-reuse]
applies_to: [2d, 3d, type, logo]
confidence: medium
sources: [som-six-transitions, drei-portal, hefest-derived]
---

# Bridge: object as mask (the silhouette reveals the next scene)

**Rule:** Object A's silhouette becomes a window. Its fill is replaced by shot B's content, either all at once on a motion peak or with a wipe inside the silhouette. Then the silhouette expands (or the camera pushes) until B fills the frame. The object's outline is the only thing that changes role.

**Why it works:** The shape is continuous (same silhouette, same position), while the meaning flips from "object" to "window". The viewer's eye stays on the silhouette, and the new world is first seen as a texture *inside* a familiar shape. That makes B's arrival a reveal, not a cut. Letters, logos and product silhouettes are natural windows.

**Parameters:**
- **Silhouette size when the fill flips:** 25–60% of frame width, large enough that B reads inside.
- **Fill flip:** either (a) an instant flip at a carrier peak (a scale pulse 1 → 1.1, rotation or pop) with a sound accent, or (b) an internal wipe that sweeps across the silhouette in 6–10 frames, its direction matching the dominant motion vector.
- **B inside the mask:** at 1.1–1.3× its final scale (it settles to 1.0 by the end), with its motion already running. B's focal point is placed at the silhouette's visual centre.
- **Expansion:** after the flip, the mask scales in log space until it covers the frame. Cover factor = hypot of the farthest corner ÷ the silhouette's *inscribed* radius (not its bbox): concave shapes need more. Duration 10–18 frames. S (the cover frame) comes at 60–75% of the expansion.
- **Edge treatment:** 1–3 px stroke of A's colour on the mask edge during expansion, fading out by S. Or a 2–6 px feather. A hard aliased edge looks like a cheap matte.
- **Alternative (luma or alpha matte):** B is revealed through A's *texture* (for example the brightness of A's photo). Threshold animates 1 → 0 over 8–14 frames.

**Use when / Avoid when:** Use for logo → brand world, headline word → footage, product silhouette → lifestyle scene, map country → local scene, character → their dream. Avoid it for very thin or complex silhouettes (fine type, wireframes), where content inside is unreadable; use a heavier weight or the dive technique. Do not combine it with a fill flip that is also a colour flood in the same link (choose one).

**Failure → Fix:**
- B inside the mask is static, so it reads like a still image pasted in. B's timeline runs from ≥ 6 frames before the flip.
- Mask expands linearly, then stalls before covering. Use log-space scale and compute the cover factor from the inscribed radius.
- Corners of the frame never get covered by a star or letter shape (gaps). Overshoot the cover factor by 15%, or morph the mask toward a circle in the last 30%.
- The flip happens with no motion, so it is visible as a swap. Put the flip at a carrier peak (≥ 8% scale/frame or a fast rotation), or use the internal wipe.

**Verifiable check:**
- The mask path is identical (same `d`/geometry) to A's silhouette at the flip frame (pixel IoU ≥ 0.98 between A's alpha and the mask alpha).
- At S, mask coverage of the frame is 100%.
- B's local frame advances during the reveal.
- A feather or stroke exists on the mask edge between the flip and S.

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const MaskReveal: React.FC<{d: string; cx: number; cy: number; rIn: number; flip: number; S: number; A: React.ReactNode; B: React.ReactNode}> =
({d, cx, cy, rIn, flip, S, A, B}) => {
  const f = useCurrentFrame();
  const coverK = (Math.hypot(Math.max(cx, 1080 - cx), Math.max(cy, 1920 - cy)) / rIn) * 1.15;
  const t = interpolate(f, [flip, S], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = Math.exp(Math.log(coverK) * t * t);             // accelerating log expansion up to S
  const bScale = interpolate(t, [0, 1], [1.25, 1]);
  return (
    <AbsoluteFill>
      {f < flip ? A : null}
      <svg width={0} height={0}>
        <clipPath id="objMask" clipPathUnits="userSpaceOnUse">
          <path d={d} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`} />
        </clipPath>
      </svg>
      {f >= flip && (
        <AbsoluteFill style={{clipPath: 'url(#objMask)'}}>
          <AbsoluteFill style={{transform: `scale(${bScale})`, transformOrigin: `${cx}px ${cy}px`}}>{B}</AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
```
Note: in some browsers CSS `clip-path: url(#id)` applies to HTML elements; if unsupported in the renderer, wrap B in an SVG `<foreignObject>` or use CSS `mask-image` with an SVG data URL. 3D: use drei `MeshPortalMaterial` on A's mesh, or a stencil (`stencilWrite`, `stencilRef`) so B's objects render only where A's mesh wrote to the stencil buffer.

**Related:** [[bridge-dive-into-detail]] · [[bridge-glyph-portal]] · [[bridge-color-flood]] · [[mother-shape-morphability]]
