---
id: bridge-split-merge
layer: 7-cinematic
tags: [transitions, morph, split, merge, one-to-many, object-reuse]
applies_to: [2d, 3d, logo, ui, dataviz]
confidence: medium
sources: [flubber, gsap-morphsvg, hefest-derived]
---

# Bridge: split and merge (one becomes many, many become one)

**Rule:** One shape divides into n shapes that become shot B's set of objects (a logo becoming 3 feature icons, a circle becoming bars of a chart). Or n objects converge and fuse into one (icons merge into the product). Every piece's outline is continuous from start to finish, with no fades.

**Why it works:** This is a shape morph whose topology change is staged. The single silhouette splits along visible seams, so the count change is seen as a cause (a cell dividing), not as pop-in. It is the natural bridge between "one idea" and "its parts", a constant structure in explainers and ads (product → features → product).

**Parameters:**
- **n:** 2–6 for readable splits (beyond 6, use [[bridge-shatter-reassemble]]).
- **Stage 1, divide (6–10 frames):** the source shape is partitioned into n regions (vertical slices, pie wedges or Voronoi by target positions). Each region morphs to a pill or circle first (the mother shape) while the regions separate by 4–10% of frame width. Mother-shape routing avoids slivers.
- **Stage 2, travel and become (10–16 frames):** each piece flies to its target slot on an arc and morphs into its target icon. Stagger 2–3 frames between pieces, ordered left → right or by distance.
- **S:** the instant the pieces separate (the silhouette count changes 1 → n), placed on a carrier peak (a scale pulse of +8–12% or a short squash: 0.92 scale on the split axis, 1.06 on the other).
- **Gooey connection (optional):** during the split, render the pieces with a metaball/goo filter (SVG `feGaussianBlur` σ 8–16 px + `feColorMatrix` alpha threshold `0 0 0 18 -7`) for 4–6 frames, so they stretch apart like liquid before snapping clean.
- **Merge (inverse):** pieces converge with ease-in (accelerating). Fusion happens on the beat, with an impact accent and a 3–6% overshoot of the merged shape.
- **Area:** keep total area roughly constant (±25%) through the divide. If the target icons are much smaller in total, scale the pieces in stage 2, not in stage 1.

**Use when / Avoid when:** Use for product → features, team → individuals, a single stat → breakdown chart, ingredients → product (merge), and an app icon → its tabs. Avoid it when n targets have no logical relation to the source (arbitrary splitting reads as a gimmick), and when n > 6.

**Failure → Fix:**
- Pieces pop out of the shape (count change without a seam). Partition the source shape first so the pieces are its regions.
- Thin slivers mid-split. Route each piece through a circle or pill.
- All pieces move in sync, which looks robotic. Stagger 2–3 frames.
- Merge lands without weight. Accelerate into the merge, overshoot 3–6%, and add an impact sound.

**Verifiable check:**
- Silhouette count timeline: exactly one transition 1 → n (or n → 1), at S ±1 frame.
- At S the union of the pieces equals the source silhouette (IoU ≥ 0.95).
- No piece has area < 15% of the mean piece area at any frame (sliver check).
- Total area stays within ±25% during the divide.

**Implementation:**
```ts
import {separate, combine, splitPathString} from 'flubber';

// source: one path; targets: n icon paths (single outer contour each)
const splitters = separate(SOURCE_D, TARGET_DS, {maxSegmentLength: 4});   // array of n interpolators
const mergers = combine(TARGET_DS, PRODUCT_D, {maxSegmentLength: 4});     // inverse

// per piece i: local t_i = clamp((t - 0.12*i/n) / 0.88); position along arc; d = splitters[i](t_i)
// Goo filter for the split moment (apply on the <g> containing the pieces):
export const Goo = () => (
  <filter id="goo">
    <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b" />
    <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
  </filter>
);
// splitPathString() first when a target icon string contains multiple subpaths; morph only the outer contour.
```
3D: split one mesh into n parts with pre-cut geometry (modelled seams or CSG slices). Each part is an independent mesh that morphs via its own morph target toward a primitive and then is swapped (at a hidden moment, mid-spin) into the target model of the same silhouette.

**Related:** [[bridge-shape-morph]] · [[bridge-shatter-reassemble]] · [[mother-shape-morphability]]
