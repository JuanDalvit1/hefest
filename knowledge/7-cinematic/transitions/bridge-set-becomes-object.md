---
id: bridge-set-becomes-object
layer: 7-cinematic
tags: [transitions, pull-out, zoom-out, shrink, icon, object-reuse]
applies_to: [2d, 3d, ui, logo]
confidence: medium
sources: [som-six-transitions, hefest-derived]
---

# Bridge: the set becomes an object (pull out into an icon)

**Rule:** The whole of shot A, with its frame and content still alive, shrinks (a log-space pull-out) and acquires a container shape: a rounded rect, a circle, a screen, a card, a bubble. It lands as an object inside shot B, which is revealed around it as it shrinks. This is the exact inverse of [[bridge-scale-through]] and [[bridge-dive-into-detail]].

**Why it works:** The viewer's gaze stays on the same pixels. The content they were watching is still there, only smaller. The reveal of B happens in the periphery while the fovea is occupied with A, so nothing is lost. It also tells a story: "everything you just saw fits *here*", in a phone, a product, a feed or a portfolio.

**Parameters:**
- **End size:** A ends at 15–45% of frame width as an object in B. Smaller than 12% and the A content becomes illegible (acceptable only if it is iconified, below).
- **Container emergence:** the frame edges of A become the object's edges. Animate corner radius from 0 to the object's radius (for example 0 → 48 px at final size) over the first 40% of the pull-out. Add a drop shadow (blur 2–6% of object width, 15–30% opacity) from 30% onward, which signals that this is now an object.
- **Curve:** log-space scale, 14–22 frames at 30 fps, `cubic-bezier(0.5, 0, 0.15, 1)`. S is the first frame where B's background is visible on all four sides (A's bbox is strictly inside the frame), typically at 15–25% of the curve. The swap is early; the rest is A settling as an object.
- **B's reveal:** B's surroundings must already exist behind A (render B full-frame underneath from S−2). Do not fade B in. Optionally counter-zoom B from 1.15 → 1.0 while A shrinks, which gives parallax and reads as the camera pulling back.
- **Iconify (optional):** when the final size is ≤ 12% of width, cross-morph A's live content into a flat icon over the last 30% (content opacity 1 → 0 while the icon glyph scales 0.7 → 1). The container shape persists, so the shape is the bridge.
- **Landing:** final position is where B's composition needs it (for example, the phone in a hand). Its path from frame centre to that spot is an arc (2D bezier with a control point offset 10–20% perpendicular to the path). Arcs read as natural; straight diagonals read as mechanical.

**Use when / Avoid when:** Use for scene → phone screen, scene → card in a feed, world → planet, product demo → product box, chapter → thumbnail in a grid. It is excellent for proof sections and CTAs ("all of this, in one app"). Avoid it when B has no logical place to hold A, and right after a dive-in unless the story is "zoom in, then zoom out to reveal the bigger picture" (a strong pair when used deliberately).

**Failure → Fix:**
- B fades in around A (a crossfade in disguise). B must be opaque and already present behind A.
- A's content freezes as it shrinks (a screenshot feel). Keep A's timeline running until it is iconified or settled.
- Straight-line travel to the landing spot. Use an arc path with an ease-out.
- Container radius appears only at the end, so it pops. Ramp the radius from the very start of the shrink.
- Shadow appears instantly. Ramp shadow opacity over ≥ 6 frames.

**Verifiable check:**
- At S, A's bbox is fully inside the frame and B's layer is fully opaque (alpha 1) in the composition tree from S−2.
- A's local timeline frame advances by 1 per frame throughout (it is not frozen).
- Corner radius > 0 from bridge frame 2 onward.
- The final A bbox equals B's planned slot within 1% of frame width.

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';

export const Shrink: React.FC<{start: number; dur: number; A: React.ReactNode; B: React.ReactNode;
  slot: {x: number; y: number; w: number}}> = ({start, dur, A, B, slot}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.15, 1)});
  const sEnd = slot.w / 1080;
  const s = Math.exp(Math.log(sEnd) * t);
  // arc path from centre to slot
  const p0 = {x: 540, y: 960}, p2 = {x: slot.x, y: slot.y};
  const p1 = {x: (p0.x + p2.x) / 2 + 0.15 * (p2.y - p0.y), y: (p0.y + p2.y) / 2 - 0.15 * (p2.x - p0.x)};
  const q = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
  const radius = interpolate(t, [0, 0.4], [0, 48 / sEnd], {extrapolateRight: 'clamp'});
  const B_zoom = interpolate(t, [0, 1], [1.15, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${B_zoom})`}}>{B}</AbsoluteFill>
      <AbsoluteFill style={{
        transform: `translate(${q(p0.x, p1.x, p2.x) - 540}px, ${q(p0.y, p1.y, p2.y) - 960}px) scale(${s})`,
        borderRadius: radius, overflow: 'hidden',
        boxShadow: `0 ${40 * t}px ${120 * t}px rgba(0,0,0,${0.3 * Math.min(1, t / 0.3)})`,
      }}>{A}</AbsoluteFill>
    </AbsoluteFill>
  );
};
```
3D: render A to a `RenderTexture` (drei) mapped onto a plane, rounded-box or phone-screen mesh. Dolly the camera back from the plane, which at the start fills the frustum exactly (distance = (h/2)/tan(fov/2)), so B's 3D set comes into view around it.

**Related:** [[bridge-scale-through]] · [[bridge-dive-into-detail]] · [[bridge-object-as-mask]]
