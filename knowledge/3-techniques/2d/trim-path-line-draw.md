---
id: trim-path-line-draw
layer: 3-techniques
tags: [trim-path, line-draw, svg, stroke, continuous-line]
applies_to: [2d, logo, dataviz, ui]
confidence: high
sources: [remotion-paths, mdn-svg-stroke-dasharray, som-trim-paths]
---

# Trim-path line draw

**Rule:** Draw strokes with dash offset (trim end), and pair every draw with a trailing trim start or a fill handoff. The line has a head (the leading tip) and must finish into something: a fill, a shape, or the next shot's line.

**Why it works:** A growing line is the purest form of directed attention. The tip is a single moving point the eye tracks. It also makes an ideal invisible bridge (the doctrine's "continuous line"), because the same stroke can keep drawing across a cut.

**Parameters:**
- Draw speed: aim for a constant *perceived* speed of 25–60 px/f at 1080 w. Total draw = path length / speed, clamped to 12–36 f (0.4–1.2 s). Draws longer than 1.5 s drag.
- Easing on progress: `(0.65,0,0.35,1)` for closed shapes. `(0.16,1,0.3,1)` when the draw should feel thrown. Linear only when the tip must keep constant speed into a cut.
- Trailing trim ("snake"): the start follows the end with a 6–12 f lag. The visible segment is 15–35% of the length.
- Multi-stroke logos: stagger strokes by 2–4 f in drawing order, by stroke direction. A fill fades or wipes in over 6–10 f, starting when the stroke reaches 85–95%. Then the stroke's opacity drops to 0 over 6 f, or it stays as an outline by design.
- Line cap `round` for organic moves, `butt` for technical ones. Stroke width ≥ 1.5 px at the output resolution.

**Use when / Avoid when:** Use for logo reveals, path or route animations, underline accents, chart line growth, and connecting elements across cuts. Avoid it for large solid shapes, which read better with a mask or scale. Avoid tracing text letter outlines for body copy (illegible during the draw).

**Failure → Fix:**
- All strokes draw simultaneously at the same speed → stagger them and normalize speed by length (longer strokes get proportionally more frames).
- The draw ends and the shape just sits there → fill handoff plus a slight scale settle (1.02→1, spring).
- Dash artifacts at the path start on closed paths → start the path on a corner. For a smooth closed path, set `strokeLinecap="round"` and slightly overdraw (progress to 1.001).
- The stroke appears in segments because of multiple subpaths in one `d` → split into one `<path>` per subpath, each with its own length.

**Verifiable check:**
- Frames: the tip position advances monotonically, with per-frame displacement CV < 0.4 during the draw (no stalls). The final frame shows the fill or handoff.
- Code: the path length comes from `getLength`, never a hard-coded dasharray guess.

**Implementation:**
```tsx
import { evolvePath, getLength } from '@remotion/paths';
import { interpolate, Easing, useCurrentFrame } from 'remotion';
const D = 'M100 900 C 300 600, 700 1200, 980 800';
export const Line: React.FC = () => {
  const f = useCurrentFrame();
  const len = getLength(D);
  const dur = Math.min(36, Math.max(12, Math.round(len / 40)));
  const p = interpolate(f, [0, dur], [0, 1], { easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateRight: 'clamp' });
  const { strokeDasharray, strokeDashoffset } = evolvePath(p, D);
  return <svg viewBox="0 0 1080 1920"><path d={D} fill="none" stroke="#F5F1E8" strokeWidth={6} strokeLinecap="round"
    strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} /></svg>;
};
// snake: compute a second progress lagged 8f and draw via a mask, or with values >1 (evolvePath devolves the start)
```

**Related:** [[kinetic-logo-reveal]] [[chart-growth-choreography]] [[fail-generic-transitions]]
