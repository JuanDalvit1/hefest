---
id: bridge-shatter-reassemble
layer: 7-cinematic
tags: [transitions, shatter, fragments, particles, voronoi, object-reuse]
applies_to: [2d, 3d, logo, type]
confidence: medium
sources: [threejs-surface-sampler, flubber, hefest-derived]
---

# Bridge: shatter and reassemble (A's pieces build B)

**Rule:** Object A breaks into fragments (cells, shards, particles, letters). The fragments fly along curved paths and dock into the slots of object B's assembled form. Each fragment keeps its identity for the whole flight. Its colour shifts from A's to B's at the midpoint of its own flight.

**Why it works:** Mass is conserved. The viewer tracks a swarm made of A that turns out to be B, so continuity is carried by the material, not by the silhouette. That frees B to have a completely different shape (low IoU) without breaking the reuse law. Staggered docking turns the reassembly into a readable build.

**Parameters:**
- **Fragment count:** 2D shards 12–60 (Voronoi cells over A's shape). Particles 2k–50k (3D). Text: one fragment per letter or word. Below 12 shards it reads like a puzzle; above 80 shards in 2D the rendering cost rises and the pieces become noise.
- **Phases:** break (2–4 frames: a crack-line flash or a shake of 1–2% width) → scatter (6–12 frames, ease-out, pieces expanding to 1.3–2× A's radius with 30–180° random spin) → regroup (10–16 frames, ease-in-out to B's slots) → settle (4–8 frames, spring overshoot 2–5%). S is the midpoint of the regroup phase (max swarm speed, max dispersion).
- **Assignment:** pair fragments to B's slots so that total travel is minimal. Sort both sets by polar angle around their centroids (cheap), or use greedy nearest neighbour (good). Use the Hungarian algorithm (optimal) for ≤ 200 pieces. Random assignment creates criss-crossing paths that read as chaos.
- **Stagger:** each fragment's delay d ∈ [0, 0.25] of the phase, ordered by distance from an impact point (break) and from B's focal point (dock). This produces a wavefront.
- **Paths:** quadratic or cubic Bézier with a control point offset 10–30% of the travel distance perpendicular to the straight line. Use the same side for neighbouring pieces (they flock), not random.
- **Shape of the fragments:** shards morph from their A cell polygon to their B cell polygon (flubber `interpolateAll`) during the regroup, so they dock seamlessly with no gaps.
- **Colour:** per-fragment OKLCH interpolation from 40–60% of its own flight.

**Use when / Avoid when:** Use for chaos → order (problem → solution), many features → one product, logo assembly, word → icon, data points → chart. Avoid it on subjects where breaking means destruction in a brand-negative way (a shattering bank card) unless that is the story. It is heavy, so use it at most once per 15 s.

**Failure → Fix:**
- Pieces cross each other randomly (spaghetti). Use spatially sorted or optimal assignment and same-side arcs.
- Gaps between docked pieces in B. Pieces must morph to B's tessellation cells, not keep A's shapes.
- Everyone arrives at the same time, which feels robotic. Stagger by distance (0–25% of the phase).
- Fragment edges aliasing and flickering at spin. Use a 0.5–1 px stroke of the same colour on each shard (closes hairline seams) and motion blur in the scatter.
- 3D particles: point sprites shrink to sub-pixel size and disappear when the camera is far. Set a size attenuation floor (≥ 1.5 px).

**Verifiable check:**
- Fragment count is equal at the break and at the dock (no pop-in or pop-out).
- Sum of fragment path lengths ≤ 1.3× the optimal-assignment sum (sorted or greedy is acceptable; random fails).
- On the settle frame, union of the fragment polygons vs. B's silhouette: IoU ≥ 0.98 and gap pixels < 0.5%.
- Swarm mean speed peaks within ±2 frames of S.

**Implementation:**
```ts
import {Delaunay} from 'd3-delaunay';
import {interpolateAll} from 'flubber';

// 1) Voronoi cells for A and for B (same count n), clipped to each silhouette's bbox (then masked by silhouette)
export const cells = (pts: [number, number][], bbox: [number, number, number, number]) =>
  Array.from(Delaunay.from(pts).voronoi(bbox).cellPolygons()).map((p) => p.map(([x, y]) => [x, y] as [number, number]));

// 2) Cheap assignment: sort both by polar angle around centroid
const polarSort = (polys: [number, number][][]) => {
  const c = (p: [number, number][]) => p.reduce((a, [x, y]) => [a[0] + x / p.length, a[1] + y / p.length], [0, 0]);
  const C = polys.map(c), g = C.reduce((a, [x, y]) => [a[0] + x / C.length, a[1] + y / C.length], [0, 0]);
  return polys.map((p, i) => ({p, a: Math.atan2(C[i][1] - g[1], C[i][0] - g[0])})).sort((u, v) => u.a - v.a).map((o) => o.p);
};

// 3) Per-shard shape interpolators (compute once)
export const buildShards = (Acells: [number, number][][], Bcells: [number, number][][]) =>
  interpolateAll(polarSort(Acells), polarSort(Bcells), {maxSegmentLength: 4});
// per frame: for shard i, local t_i = clamp((t - d_i)/(1 - dMax)), position = bezier(c0_i, ctrl_i, c1_i, t_i), d = shards[i](t_i)
```
3D: sample A and B surfaces with `MeshSurfaceSampler` to the same N. Sort both point sets by (angle around Y, then height). Store `aStart`, `aEnd` and `aDelay` attributes, and in the vertex shader compute `p = mix(aStart, aEnd, smoothstep(aDelay, aDelay + 0.75, uT)) + curlNoise(...) * sin(π·local) * amp`. The noise amplitude peaks mid-flight (S), which gives the swarm feel.

**Related:** [[bridge-split-merge]] · [[mother-shape-morphability]] · [[cut-on-peak-velocity]]
