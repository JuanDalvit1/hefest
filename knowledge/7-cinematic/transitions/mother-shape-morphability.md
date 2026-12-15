---
id: mother-shape-morphability
layer: 7-cinematic
tags: [transitions, shape-language, morph, topology, point-matching, design-system]
applies_to: [2d, 3d, logo, type, ui]
confidence: medium
sources: [flubber, gsap-morphsvg, remotion-paths, threejs-morph-targets, threejs-surface-sampler]
---

# Mother shape and morph compatibility

**Rule:** Before animating, design every bridge object as a variation of one *mother shape*: one primitive plus a few parameters (corner radius, aspect, notch, stroke). Verify each consecutive pair (A → B) against the compatibility test: same contour count, same hole count (or a planned hole-birth), same winding, and normalized silhouette overlap IoU ≥ 0.55. If a pair fails, insert an intermediate shape or change the bridge type.

**Why it works:** Morph engines pair points by index. When the two shapes differ in topology (one contour vs. two, a hole vs. none) or in where their "mass" sits, the in-between frames fold, self-intersect or collapse to slivers. The eye reads those frames as glitches, not transformation. A shared mother shape keeps every in-between frame a plausible member of the same family. That is why a circle → lens → pupil → dot chain feels inevitable. It is also the visual-thesis cohesion that Hefest's doctrine asks for (one piece, one thread).

**Parameters:**
- **Mother-shape choice:** circle/superellipse (friendliest, morphs into almost anything convex), rounded rectangle with radius r ∈ [0, 50%] of the short side (covers screens, cards, buttons, pills and circles with one parameter), capsule/pill (lines, bars, buttons), triangle/chevron (direction, play icon). Pick one primary and at most one secondary per video.
- **Resampling:** resample both contours to the same N points at equal arc length. Use N = 64–128 for simple icons, 200–400 for detailed silhouettes and letterforms. Flubber's `maxSegmentLength` (default 10 px) controls this. Use 2–4 px for hero morphs. Lower values are smoother but slower to compute (compute once, outside render).
- **Start-point alignment:** rotate B's point index to minimize Σ|Aᵢ − B₍ᵢ₊ₖ₎|². This is GSAP MorphSVG's `shapeIndex` concept, and flubber does a similar search. A bad k makes the shape twist or spin during the morph.
- **Winding:** both clockwise (or both counter-clockwise). Opposite winding with good k still turns the shape inside-out mid-morph. Fix by reversing one point list.
- **Compatibility metrics** (normalize both shapes to the same centroid and bbox-diagonal first):
  - IoU ≥ 0.55: direct morph is fine. IoU 0.35–0.55: morph through the mother shape (A → circle/pill → B), with 40/60 timing. IoU < 0.35: do not morph directly; use split-merge, shatter or mask instead.
  - Area ratio ∈ [0.5, 2]. Outside that range, morph scale and shape on separate curves, scaling first.
  - Convexity defects: if one shape has deep concavities (more than 25% of bbox depth), morph to its convex hull first, then carve.
- **Topology:**
  - Contour count must match. Use flubber `separate`/`combine` for 1 ↔ n.
  - Holes: flubber ignores holes and SVG `d` morphs mishandle them. Animate each hole as its own path that grows from or shrinks to a point (radius → 0) inside the solid. Holes are born after S+2 and die before S−2.
- **3D:** three.js morph targets need identical vertex count and index order across targets. For unrelated meshes, sample both surfaces to the same particle count (MeshSurfaceSampler, 5k–50k points), sort the points (for example by polar angle around the centroid, then height) to reduce crossing paths, and interpolate positions in a shader.
- **Curves:** flubber polygonizes curves, so keep N high enough that circles stay round (≥ 64 points for a circle covering 50% of frame width). For curve-exact morphs use GSAP MorphSVG's cubic-to-cubic approach (`type: "rotational"` reduces mid-tween kinks) or pre-resample both paths to the same number of cubic segments yourself.

**Use when / Avoid when:** Do this during the visual-thesis step, before storyboarding the chain. Skip the IoU test for bridges that do not morph geometry (color flood, pass-through, whip). Those only need color/position compatibility.

**Failure → Fix:**
- Mid-morph self-intersection or "bow-tie". Fix the winding, then re-run the start-index search.
- Shape spins 90–180° during the morph. Bad start index; use `shapeIndex` or flubber's rotation search, or set the index manually.
- A thin sliver or collapse at t = 0.5 (IoU too low). Route through the mother shape.
- A ring (with hole) morphs to a disc and the hole snaps shut on one frame. Animate the hole radius to 0 over ≥ 6 frames, finishing before S.
- Letterforms with counters (A, B, O, e) used as morph targets. Treat counters as holes (rule above) or morph to the glyph's outer contour plus a separate counter shape.
- 3D morph between two different meshes "explodes" into a cloud of crossing points. Sort the sample points spatially on both meshes before pairing, or reduce to a shared proxy mesh (for example a subdivided sphere projected onto each surface).

**Verifiable check:** For each morph pair the planner stores `{contoursA, contoursB, holesA, holesB, iou, areaRatio, windingA, windingB}`. Fail the bridge if contour or hole counts differ without a declared split/merge or hole plan, if the winding differs, or if IoU < 0.35 for a direct morph. In rendered frames S−4…S+4, run a self-intersection test on the interpolated path (any segment crossing) and fail on any crossing.

**Implementation:**
```ts
// Pre-flight: normalized IoU + winding using polygon samples (compute once, not per frame)
import {interpolate as flub} from 'flubber';

const signedArea = (p: [number, number][]) =>
  p.reduce((s, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x * y2 - x2 * y; }, 0) / 2;

export const sameWinding = (a: [number, number][], b: [number, number][]) =>
  Math.sign(signedArea(a)) === Math.sign(signedArea(b));

// Rasterized IoU: draw both normalized paths on two OffscreenCanvas (256x256) and count overlap pixels.
// Morph builder (memoize at module level, never inside render):
export const makeMorph = (dA: string, dB: string, hero = false) =>
  flub(dA, dB, {maxSegmentLength: hero ? 2 : 6});
```

**Related:** [[bridge-shape-morph]] · [[bridge-split-merge]] · [[bridge-shatter-reassemble]] · [[transformation-chain]]
