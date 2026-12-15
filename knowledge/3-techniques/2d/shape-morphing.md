---
id: shape-morphing
layer: 3-techniques
tags: [morph, shape, svg, interpolation, bridge]
applies_to: [2d, logo, ui]
confidence: high
sources: [remotion-paths, flubber, hefest-doctrine]
---

# Shape morphing (A becomes B)

**Rule:** Morph between shapes with resampled, rotation-matched paths, and move the morph along a transform (position, scale, rotation) so it is never a morph in place. The morph is the primary bridge for the mother-shape chain (circle → lens → planet → button).

**Why it works:** Topological continuity convinces the eye that A *is* B, so a cut disappears. Naive point-by-point interpolation between paths with different point counts or starting points twists and self-intersects, which reads as a glitch.

**Parameters:**
- Duration 10–18 f (330–600 ms) for a bridge. Use 18–30 f for a hero transformation that is itself the message.
- Easing `(0.65,0,0.35,1)`, or a spring with stiffness 140 and damping 20 and overshoot clamped (shape overshoot causes inversion).
- Resampling: both shapes sampled to the same count. Use flubber `maxSegmentLength` 2–10 px (lower is smoother and costs more).
- Start-point alignment: rotate the point order of B to minimize the summed distance to A. flubber does this automatically.
- Combine with transform: during the morph, translate or scale toward B's position. Color crossfades in the same window (interpolate in OKLCH or Lab, not RGB, to avoid muddy midpoints).
- Multi-shape morphs (1 → N pieces): use flubber `separate`/`combine`, or fade sub-pieces with a 2–3 f stagger.

**Use when / Avoid when:** Use for bridges between iconic shapes, logo formation, state changes in UI icons (play→pause, menu→close). Avoid morphing between complex detailed illustrations (it turns into mush mid-way). Instead, morph silhouettes and cross-reveal the detail inside a mask.

**Failure → Fix:**
- The path twists or flips during the morph → start points are misaligned. Use flubber, or reorder points manually and keep the same winding direction.
- Muddy grey midpoint color → interpolate in OKLCH.
- Morph happens at a standstill → add travel and rotation, and put the cut at peak morph speed.
- Different point counts with `interpolatePath` → resample first, or use flubber for robust results.

**Verifiable check:**
- Frames: the shape's area changes smoothly, with no frame-to-frame area delta > 15% except at intended peaks. No self-intersections, checked by rendering mid-morph frames and verifying a single connected silhouette (connected components = 1).
- Code: the path pair goes through a resampling or interpolator library, not a raw string lerp.

**Implementation:**
```tsx
import { interpolate as flubber } from 'flubber';
import { interpolate, Easing, useCurrentFrame } from 'remotion';
import { useMemo } from 'react';
const CIRCLE = 'M540,760a200,200 0 1,0 0.1,0z';
const LENS = 'M340,760 h400 a40,40 0 0 1 40,40 v200 a40,40 0 0 1 -40,40 h-400 a40,40 0 0 1 -40,-40 v-200 a40,40 0 0 1 40,-40z';
export const Morph: React.FC = () => {
  const f = useCurrentFrame();
  const lerp = useMemo(() => flubber(CIRCLE, LENS, { maxSegmentLength: 4 }), []);
  const t = interpolate(f, [0, 14], [0, 1], { easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const s = interpolate(t, [0, 1], [1, 1.4]);
  return <svg viewBox="0 0 1080 1920"><g transform={`translate(540 860) scale(${s}) translate(-540 -860)`}><path d={lerp(t)} fill="#FF6A3D" /></g></svg>;
};
```

**Related:** [[liquid-metaball-blobs]] [[fail-generic-transitions]] [[kinetic-logo-reveal]]
