---
id: bridge-dive-into-detail
layer: 7-cinematic
tags: [transitions, camera, zoom, portal, frame-within-frame, object-reuse]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [som-six-transitions, drei-portal, remotion-motion-blur, hefest-derived]
---

# Bridge: dive into a detail (the detail is the next world)

**Rule:** The camera pushes into a small *aperture* in shot A (a lens, a window, a pupil, a screen, the counter of a letter). Shot B is already playing *inside* that aperture before the dive starts. When the aperture's edges pass the frame edges, shot B owns the screen, with no swap of content at all.

**Why it works:** This is a frame-within-frame. The next scene is revealed through the current one, so continuity of the camera move replaces the cut. Unlike scale-through, B is visible (small) before S. That primes recognition, so when the viewer arrives the new world is already familiar. Many motion designers frame it as "find the sub-frames inside your design and zoom through them".

**Parameters:**
- **Aperture size at bridge start:** 8–25% of frame width. Smaller than 8% means B is unreadable inside and the dive must be very long. Larger than 25% gives too little travel and no sense of entering.
- **Inner content:** B renders inside the aperture from ≥ 12 frames before S, animated and at the correct perspective. Its animation clock is B's own; do not freeze it.
- **Camera curve:** log-space push (see [[bridge-scale-through]]). Total scale or camera-distance ratio is typically 6–30×. Duration 14–24 frames at 30 fps.
- **S:** the frame where the aperture's inner edge fully exits the frame (aperture bbox ⊇ frame). Place it at 60–70% of the dive. The last 30–40% is the camera decelerating inside B.
- **Parallax:** B's content should scale *slower* than A's frame during the dive. B's inner scale is ≈ the aperture scale^0.6–0.8, which reads as depth (B is "farther"). At S the two must agree, so inner scale = 1 relative to B's final framing within 2 frames after S.
- **Aperture rim:** give the rim a thickness or bevel (3D) or a highlight (2D). It passes the camera with directional or radial blur on S−2…S. That is the "passing through" sensation.
- **Exposure:** optionally lift exposure +0.3 to +0.7 EV (2D: brightness 1.1–1.3) on S−2…S+2 for a "light through glass" flash. It hides any registration error at S.

**Use when / Avoid when:** Use for lens → photo, phone → app scene, window → city, eye → memory, letter "O" → world, map pin → place. It is the strongest move for "going inside" a product or an idea. Avoid it if the aperture content cannot be prepared in advance (B must exist inside A). Avoid two dives in a row unless the second goes deeper with the same direction grammar (dive → dive becomes a "Powers of Ten" sequence, which is acceptable only as a deliberate motif).

**Failure → Fix:**
- B appears only at S (empty aperture before). Render B inside the aperture from ≥ 12 frames earlier.
- B's framing jumps at S because inner content was framed differently from B's real first frame. Use *one* B composition: render B to a texture or clip region, and transform that same render, never a separate "preview".
- The aperture drifts off-centre during the push. Anchor the zoom at the aperture centre and ease that centre into the landing zone over the first 30%.
- Dive too fast (< 10 frames), so the viewer doesn't register entering. Use ≥ 14 frames, with ≥ 4 frames of visible rim passing.

**Verifiable check:**
- In the composition tree, B's root is mounted inside A's aperture mask for ≥ 12 frames before S.
- At S, aperture bbox ⊇ frame.
- Pixel diff between frame S+3 and B rendered standalone at its local frame is < 2% (proves the same render was used).
- Camera log-speed peaks within S−4…S.

**Implementation:**
```tsx
// 2D (Remotion): B is literally the same component, clipped by the aperture, then released
import {AbsoluteFill, interpolate, Easing, useCurrentFrame, Sequence} from 'remotion';

export const Dive: React.FC<{start: number; dur: number; A: React.FC; B: React.FC; ap: {x: number; y: number; r: number}}> =
({start, dur, A, B, ap}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.55, 0, 0.2, 1)});
  const c = {x: 540, y: 960};                                // landing point (frame centre)
  const sEnd = (Math.hypot(540, 960) / ap.r) * 1.15;          // aperture radius covers frame corners +15%
  const s = Math.exp(Math.log(sEnd) * t);                     // log-space push: s goes 1 -> sEnd
  const k = Math.min(1, t * 1.5);                             // aperture centre glides to c in first 2/3
  const cx = ap.x + (c.x - ap.x) * k, cy = ap.y + (c.y - ap.y) * k;
  const R = ap.r * s;                                         // aperture radius on screen
  const inner = Math.pow(s / sEnd, 0.7);                      // parallax: B scales slower, equals 1 at t=1
  return (
    <AbsoluteFill>
      {/* A: scaled about the aperture centre, which itself moves to (cx, cy) */}
      <AbsoluteFill style={{transformOrigin: '0 0',
        transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-ap.x}px, ${-ap.y}px)`}}>
        <A />
      </AbsoluteFill>
      {/* B: the real B composition, clipped by the aperture, scaled about the same centre */}
      <AbsoluteFill style={{clipPath: `circle(${R}px at ${cx}px ${cy}px)`}}>
        <AbsoluteFill style={{transformOrigin: `${cx}px ${cy}px`, transform: `scale(${inner})`}}>
          <Sequence from={start - 12}><B /></Sequence>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// At t=1: R covers the frame, inner=1 and (cx,cy)=centre, so B is shown exactly as its standalone render.
// After the bridge, unmount A and render B unclipped (identical pixels, so there is no visible change).
```
3D (R3F): put B in drei `<MeshPortalMaterial>` on the aperture mesh (it uses a RenderTexture and corrects perspective). Push the camera toward the aperture and animate `blend` 0 → 1 over S−3…S. At blend = 1 only the portal scene renders. Then, at S+1, switch the active scene to B with an identical camera pose, so the portal is no longer needed.

**Related:** [[bridge-scale-through]] · [[bridge-glyph-portal]] · [[bridge-object-as-mask]] · [[bridge-virtual-oner]]
