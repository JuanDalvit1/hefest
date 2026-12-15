---
id: bridge-shape-morph
layer: 7-cinematic
tags: [transitions, morph, svg, path, logo, object-reuse]
applies_to: [2d, 3d, logo, ui]
confidence: high
sources: [flubber, gsap-morphsvg, remotion-paths, som-six-transitions, threejs-morph-targets, threejs-surface-sampler]
---

# Bridge: shape morph (A becomes B)

**Rule:** Object A's outline continuously interpolates into object B's outline at the same screen position. The geometry morph happens inside a carrier motion (rotation, scale pulse or drift) whose velocity peaks at S = 50% of the morph. Then shot B's world builds around the finished B.

**Why it works:** There is never a moment without a single coherent object under the viewer's gaze. Identity is carried by continuity of the silhouette, so the change reads as a transformation rather than a replacement. The carrier motion keeps pursuit busy, so the viewer accepts the in-between frames without scrutinizing them.

**Parameters:**
- **Duration:** 10–18 frames at 30 fps (20–36 at 60) for a hero morph, 6–10 frames for a fast accent morph. Under 6 frames reads as a pop. Over 24 frames lingers and exposes awkward in-between shapes.
- **Ease:** a single in-out curve on progress, `cubic-bezier(0.65, 0, 0.35, 1)` to `(0.83, 0, 0.17, 1)`. Add an overshoot of 3–6% in scale (not in shape) on settle: B lands slightly large and springs back (spring damping 12–16, stiffness 150–220, mass 1).
- **Carrier motion:** add one of rotation 30–120° over the morph, scale pulse 1 → 1.08–1.15 → 1 peaking at S, or drift 3–8% of frame width. Peak carrier speed at S.
- **Colour:** interpolate fill in OKLCH/OKLab between A and B over the middle 60% of the morph (20%–80%). Do not run it linearly in sRGB, because that produces muddy midpoints.
- **Points:** see [[mother-shape-morphability]]. Use N = 64–400 points, matched winding, optimized start index, IoU ≥ 0.55 (or route through the mother shape).
- **Detail staging:** internal details of A (strokes, highlights, small parts) fade or scale out over the first 30% of the morph. B's details scale in from 0.6 over the last 30%, with 2-frame offsets between pieces. Only the outer silhouette is morphed.
- **World handoff:** shot B's surroundings (background, secondary elements) begin entering at S+2 to S+6, after the silhouette has been recognized as B.

**Use when / Avoid when:** Use when A and B are both "things" with similar mass (logo → product, icon → icon, circle → lens, drop → pin). Use it for brand storytelling where the transformation itself is the message. Avoid it when IoU < 0.35 and no intermediate shape helps (use split-merge or shatter), when B is a full scene rather than an object (use scale-through or flood), and for photoreal 3D meshes with unrelated topology (use particle morph or a mask instead).

**Failure → Fix:**
- In-between frames self-intersect or spin. Fix winding and start index (`shapeIndex` concept); see [[mother-shape-morphability]].
- The morph is the only motion, so the object morphs in place and looks like a cheap tween. Add a carrier (rotation or scale pulse peaking at S).
- Inner details morph too, creating a spaghetti tangle of strokes. Morph only the outer silhouette; fade details out and in.
- Colour midpoint goes grey or brown. Interpolate in OKLCH and keep the hue path short (≤ 180°).
- Morph computed every frame (slow renders). Build the interpolator once (module scope or `useMemo`) and call it with t each frame.

**Verifiable check:**
- The morph path at t ∈ {0.25, 0.5, 0.75} has no self-intersections.
- Silhouette area at any t stays within [0.6, 1.6] × the linear interpolation of A and B areas (catches collapse).
- The centroid stays within 2% of the diagonal of the A→B line.
- Carrier speed peaks within ±1 frame of S.
- t = 0 renders A exactly and t = 1 renders B exactly (pixel diff of the final frame against the B asset < 1%).

**Implementation:**
```tsx
import {interpolate as flubber} from 'flubber';
import {interpolate, Easing, useCurrentFrame} from 'remotion';
import {interpolatePath} from '@remotion/paths'; // works when both paths already share structure

const CIRCLE = 'M540,760a200,200 0 1,0 0.1,0Z';
const LENS = 'M...Z';
const morph = flubber(CIRCLE, LENS, {maxSegmentLength: 3}); // module scope: computed once

export const MorphBridge: React.FC<{start: number; dur?: number}> = ({start, dur = 14}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const rot = interpolate(t, [0, 1], [0, 90]);              // carrier: rotation
  const pulse = 1 + 0.12 * Math.sin(Math.PI * t);           // carrier: scale pulse peaking at S
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(540 760) rotate(${rot}) scale(${pulse}) translate(-540 -760)`}>
        <path d={morph(t)} fill="currentColor" />
      </g>
    </svg>
  );
};
```
3D (R3F): give both shapes identical vertex count (same base geometry deformed into each target) and drive `mesh.morphTargetInfluences[0] = t` from the frame. For unrelated meshes, sample N points per surface (`MeshSurfaceSampler`), store them as `position` and `aTarget` attributes, and in the vertex shader use `mix(position, aTarget, uT)`, with a per-point delay `uT' = clamp((uT - d) / (1 - dMax), 0, 1)` so the flow travels across the object.

**Related:** [[mother-shape-morphability]] · [[bridge-split-merge]] · [[bridge-silhouette-match]] · [[cut-on-peak-velocity]]
