---
id: remotion-svg-paths-morph
layer: 4-implementation
tags: [remotion, svg, paths, morph, line-draw, flubber, motion-path]
applies_to: [2d, logo, dataviz, ui]
confidence: high
sources: [remotion-paths, flubber]
---

# Remotion: SVG line-draw, motion paths and shape morphing

**Rule:** Draw strokes with `evolvePath`, move objects along curves with `getPointAtLength`/`getTangentAtLength`, morph **similar** shapes with `interpolatePath`, and morph **dissimilar** shapes (circle → logo, blob → icon) with flubber — always with progress from an eased `interpolate`.

**Why it works:** Morphs read as one object transforming (shape match cut) only if the intermediate frames stay plausible; point-matching quality decides that. `interpolatePath` (derived from d3-interpolate-path) is best when both paths share structure; flubber resamples both outlines into rings and finds the best rotation, which avoids self-intersecting "inside-out" frames between unrelated shapes.

**Parameters:**
- `evolvePath(progress, d)` → `{strokeDasharray, strokeDashoffset}`; progress 0 hidden, 1 complete; >1 un-draws from the start (write-on/write-off in one curve).
- Line-draw duration: 0.4–1.2 s (12–36 f @30) per stroke; stagger multi-stroke logos 3–6 f; ease `bezier(0.65,0,0.35,1)` so the pen accelerates and lands.
- Motion path: `getLength(d)`, then `getPointAtLength(d, L·p)`; orient with `Math.atan2(t.y, t.x)` from `getTangentAtLength`. Bank/turn into curves for life (arcs principle).
- `interpolatePaths(value, [d0, d1, d2], …)` for multi-keyframe morphs.
- flubber: `interpolate(from, to, {maxSegmentLength: 2–5})` for 1080-wide frames (default 10 px gets faceted at large scale); `toCircle`, `fromCircle`, `separate`, `combine` for 1↔N splits.
- Morph duration 8–18 f @30 (270–600 ms); add 6–12 px directional blur or `CameraMotionBlur` on the morph layer if the shape travels.
- Normalise first: `normalizePath`, and center both shapes (`centerPath`/`resetPath`) so the morph does not also translate unintentionally.

**Use when / Avoid when:** Logo reveals, icon-to-icon transitions, shape match cuts (circle → lens → planet → button), dataviz lines. Avoid flubber on shapes with holes or multiple subpaths — it keeps only the first outer ring (letters like "O", "B", "8" lose counters); split into subpaths and morph each, or crossfade the counter.

**Failure → Fix:**
- Morph flips/self-intersects mid-way → shapes too different for `interpolatePath`; switch to flubber.
- Faceted edges at large scale → lower `maxSegmentLength`.
- Holes vanish → `getSubpaths(d)` and morph pairs, or `separate`/`combine`.
- Stroke draw on a path with `stroke-linecap: round` shows a dot at progress 0 → hide when progress ≤ 0.001.
- Dash artefacts at 1.0 → clamp progress and swap to a plain stroke on the last frame.

**Verifiable check:** Code: progress values come from `interpolate(... easing ...)`, never raw `frame / n`. Frames: sample the morph at 25/50/75 %; compute polygon area via rasterised alpha — area should change monotonically (±10 %) between start and end areas; a dip to near zero = inside-out morph.

**Implementation:**
```tsx
import {evolvePath, getPointAtLength, getTangentAtLength, getLength} from '@remotion/paths';
import {interpolate as flubberInterpolate} from 'flubber';
import {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

const io = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const DrawAndMorph: React.FC<{track: string; circle: string; logo: string}> = ({track, circle, logo}) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 24], [0, 1], {...clamp, easing: io});
  const {strokeDasharray, strokeDashoffset} = evolvePath(draw, track);

  // object riding the path
  const L = getLength(track);
  const p = getPointAtLength(track, L * draw);
  const tan = getTangentAtLength(track, L * draw);
  const angle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

  // circle -> logo morph (dissimilar shapes)
  const morph = useMemo(() => flubberInterpolate(circle, logo, {maxSegmentLength: 3}), [circle, logo]);
  const m = interpolate(f, [24, 38], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <path d={track} fill="none" stroke="#f4f1ea" strokeWidth={6}
        strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
      <g transform={`translate(${p.x} ${p.y}) rotate(${angle})`}><circle r={14} fill="#ff5a1f" /></g>
      <path d={morph(m)} fill="#ff5a1f" />
    </svg>
  );
};
```

**Related:** [[remotion-object-reuse-transitions]] [[remotion-frame-driven-animation]] [[cross-tool-equivalence]]
