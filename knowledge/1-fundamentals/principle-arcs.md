---
id: principle-arcs
layer: 1-fundamentals
tags: [12-principles, arcs, paths, trajectory]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, hefest-sim]
---

# Principle 7 — Arcs

**Rule:** Organic, thrown, swung or "alive" objects travel on curved paths with a perpendicular bulge of 5–20% of the
chord length; mechanical/UI objects may travel straight, but camera moves and 3D object flights always get an arc
or an S-curve.

**Why it works:** Most natural motion is rotational (limbs pivot at joints, thrown objects follow parabolas), so the
Disney principles treat arcs as the default path of living motion; straight lines between keys read as mechanical.
In code, the straight line is the *default* (independent x and y interpolations with the same curve), so arcs must be
designed on purpose.

**Parameters:**
- Bulge (max perpendicular distance from the chord / chord length): UI/mechanical 0%; subtle organic 5–8%;
  standard 10–15%; thrown/playful 15–25%; gravity throw = parabola (y quadratic in t, x linear-ish in t).
- Direction of bulge: upward against gravity for lifts/throws; toward the camera/viewer side for 3D flights; on the
  outside of a turn for transfers that change direction.
- Rotation along arc: objects with a "front" orient to the path tangent ± 15°, with 2–4 f lag (follow-through).
- Implementation choices: quadratic bezier path (1 control point), or separate easings per axis
  (x ease-out, y ease-in-out) which yields an arc automatically.
- Arc continuity: through multi-key paths, tangent angle change at a key ≤ 20° unless it is an impact/bounce.
- 3D camera: orbit/crane arcs; dolly paths with 5–10% lateral bulge feel handheld/organic, 0% feels robotic-tech.

**Use when / Avoid when:** Use for object-reuse transfers across the frame, icons flying into place, product spins,
particles, thrown elements, camera travel. Avoid on UI elements snapping along a grid, data-viz bars, and text lines
during reading.

**Failure → Fix:**
- Element moves diagonally on a ruler-straight line → add a control point at chord midpoint offset by 10–15%.
- Arc with a kink at the key (two separate interpolations) → single bezier path or match tangents.
- Bulge > 30% on a short move → reads as a loop-the-loop; cap at 20%.

**Verifiable check:** Track the centroid path of each move; compute max perpendicular distance to the start–end
chord divided by chord length. For elements tagged `organic|thrown|3d-flight|camera`, FAIL if < 0.04. For `ui|data`
elements, FAIL if > 0.02 (unintended wobble). Tangent angle jump at any interior key > 20° without an impact tag → FAIL.

**Implementation:**
```ts
import {interpolate, Easing} from 'remotion';
// quadratic-bezier arc driven by one eased progress value
export const arcPoint = (p: number, a: [number, number], b: [number, number], bulge = 0.12) => {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy);
  // perpendicular (rotate -90deg), quadratic control offset = 2x desired bulge
  const [nx, ny] = [dy / len, -dx / len];
  const c = [mx + nx * len * bulge * 2, my + ny * len * bulge * 2];
  const x = (1 - p) ** 2 * a[0] + 2 * (1 - p) * p * c[0] + p * p * b[0];
  const y = (1 - p) ** 2 * a[1] + 2 * (1 - p) * p * c[1] + p * p * b[1];
  return {x, y};
};
const p = (frame: number) => interpolate(frame, [0, 18], [0, 1], {
  easing: Easing.bezier(0.2, 0, 0, 1), extrapolateRight: 'clamp'});
```

**Related:** [[principle-follow-through-overlap]] [[graph-editor-curves]] [[principle-straight-ahead-pose-to-pose]]
