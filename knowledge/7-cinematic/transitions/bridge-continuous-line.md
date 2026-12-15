---
id: bridge-continuous-line
layer: 7-cinematic
tags: [transitions, trim-path, stroke, line, draw-on, eye-trace, object-reuse]
applies_to: [2d, 3d, type, dataviz, logo]
confidence: medium
sources: [remotion-paths, murch-blink, som-match-cuts, hefest-derived]
---

# Bridge: continuous line (one stroke draws across shots)

**Rule:** A single stroke (a trim path) is never interrupted. Its head travels out of shot A's drawing and into empty space, and the camera or world moves with it. It then draws shot B's first shape. The line's head is the eye's anchor, and the swap happens while the eye rides the head.

**Why it works:** A moving line head is the strongest eye-trace lead in motion design. The viewer follows the tip, not the frame, so the content behind or around it can change freely. As long as head speed, stroke width and colour stay continuous, the shot boundary has no visual edge.

**Parameters:**
- **Head speed:** constant in arc length per frame across the swap, 2–6% of frame height per frame for "drawing" moments and 6–12% for travel segments. Accelerate or decelerate only over ≥ 6 frames.
- **Tail:** either a drawn-on line (the tail stays) or a travelling segment (trim start follows trim end at a fixed length of 15–40% of the visible path). Travelling segments are cleaner for transitions, because shot A's drawing can erase itself behind the head.
- **Stroke:** width 0.6–1.5% of frame width (6–16 px at 1080), round caps, constant across shots. If B's style needs a different width, change it over ≥ 8 frames after S.
- **Camera:** the frame follows the head (2D: translate the world so the head stays inside the landing zone, x 30–70%, y 30–65%). The head may lead the frame by 5–15% of the dimension in its direction of travel.
- **S:** the frame where the head crosses the boundary between A's last drawn shape and B's first. Pick the point of highest head speed along a straight travel segment (not at a corner).
- **Path shape:** smooth (C1-continuous) at the junction between A's path and the connector. Insert a Bézier connector whose tangents match both ends. A kink at S betrays the join.
- **Draw-on of B:** B's first shape is completed within 10–20 frames after S. Its fill (if any) floods in from the closing point over 4–8 frames.

**Use when / Avoid when:** Use for line-art explainers, journeys and timelines, route maps, signature/handwriting, chart lines that become objects (graph line → mountain → path), and minimalist brand pieces. Avoid it with heavy textured visuals, where the line is too weak to carry attention, and when the line would need to cross busy content (the head gets lost).

**Failure → Fix:**
- Head speed jumps at S (two separate path animations stitched together). Compute one concatenated path and drive trim by arc length with a single timing curve.
- Visible kink at the join. Insert a connector with matching tangents (cubic control points along each end's tangent, length ≈ 1/3 of the gap).
- Stroke dashes visible from `strokeDasharray` rounding on very long paths. Use `evolvePath` on per-segment paths, or keep the path length < 20k px.
- Camera locked while the head runs off-screen. Follow the head; the frame exists to keep it in the landing zone.

**Verifiable check:**
- Head arc-length speed sampled per frame: max/min ratio within S−6…S+6 is ≤ 1.25.
- Tangent angle change at the junction is ≤ 10°.
- Stroke width and colour are constant (±5%, ΔE ≤ 3) through S±8.
- The head's screen position stays inside x 15–85% and y 20–75% for all bridge frames.

**Implementation:**
```tsx
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import {interpolate, useCurrentFrame} from 'remotion';

// One concatenated path: A's shape + tangent-matched connector + B's first shape
const D = 'M ... C ... C ... Z';
const L = getLength(D);

export const Line: React.FC<{start: number; dur: number; seg: number}> = ({start, dur, seg}) => {
  const f = useCurrentFrame();
  const head = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}); // linear = constant speed
  const tail = Math.max(0, head - seg);                       // travelling segment of length seg (0..1)
  const p = getPointAtLength(D, head * L);
  const camX = 540 - p.x, camY = 860 - p.y;                   // keep head near (50%, 45%)
  const dash = `${(head - tail) * L} ${L}`;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${camX} ${camY})`}>
        <path d={D} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round"
              strokeDasharray={dash} strokeDashoffset={-tail * L} />
      </g>
    </svg>
  );
};
// For simple draw-on without a moving tail: const {strokeDasharray, strokeDashoffset} = evolvePath(head, D);
```
Smooth the camera (lerp toward the head with 0.2–0.35 per frame, computed deterministically from frame-indexed positions) to avoid a rigid lock. 3D: use a `TubeGeometry` along a `CatmullRomCurve3` with `drawRange` animated, and a camera on the same curve offset behind the head.

**Related:** [[bridge-virtual-oner]] · [[motion-vector-continuity]] · [[bridge-shape-morph]]
