---
id: remotion-frame-driven-animation
layer: 4-implementation
tags: [remotion, interpolate, easing, bezier, keyframes, determinism]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-interpolate, remotion-easing, remotion-skill]
---

# Remotion: frame-driven animation with `interpolate()` + `Easing.bezier`

**Rule:** Every animated value is `interpolate(frame, inputFrames, outputs, {easing, extrapolateLeft:'clamp', extrapolateRight:'clamp'})` computed from `useCurrentFrame()` — never from state, timers, CSS transitions/animations or `Date.now()`.

**Why it works:** Remotion renders frames out of order and in parallel tabs; a value that is a pure function of the frame number is identical in Studio, in every render worker, and on re-render. Anything else drifts or flickers.

**Parameters:**
- Always clamp both sides unless overshoot past the keyframes is the intent (default extrapolation is `'extend'`, which keeps moving after the last keyframe — a classic "element keeps creeping" bug).
- Express ranges in seconds × fps: `[0, 0.4 * fps]` (= 12 f @30, 10 f @24, 24 f @60). Round only at the end.
- Role curves (cubic-bezier, same numbers as CSS):
  - Arrival / decel ("expo-out"): `Easing.bezier(0.16, 1, 0.3, 1)`
  - Exit / accel: `Easing.bezier(0.7, 0, 0.84, 0)`
  - Camera / transfer (in-out): `Easing.bezier(0.65, 0, 0.35, 1)`
  - Gentle UI standard: `Easing.bezier(0.2, 0, 0, 1)`
- Multi-keyframe: `easing` may be an array with `inputRange.length − 1` entries, one per segment (v4.0.462+).
- Scale: add `output: 'perceptual-scale'` (v4.0.490+). It interpolates in squared space so a 0→1 zoom reads as constant perceived growth instead of "fast start, slow end".
- Stepped / on-twos look: `posterize: 2` (holds each value for 2 frames; v4.0.470+). Use only as a deliberate stylistic choice.
- Transform strings are interpolable directly (v4.0.472+): `interpolate(f, [0, 20], ['0px 40px', '0px 0px'])` on the `translate` style property.
- Colours: `interpolateColors(frame, [0, 20], ['#0b0b0f', '#f4f1ea'])` (not `interpolate`).

**Use when / Avoid when:** Use for every keyframed property. Avoid when the motion is physical and should settle with overshoot — use `spring()` ([[remotion-spring-configs]]).

**Failure → Fix:**
- Linear motion on physical objects (no easing passed) → pass a role curve; linear only for rotation loops, tickers, progress bars.
- Unclamped interpolate continues past the end → `extrapolateRight: 'clamp'`.
- Same `bezier` on every element → assign curves by role (arrival/exit/transfer).
- Animations in CSS `transition`/`@keyframes` → they run on wall-clock time and render wrong; move to `interpolate`.
- Scale 0→1 looks like it "pops then crawls" → `output: 'perceptual-scale'`.

**Verifiable check:** grep the composition for `transition:`, `animation:`, `setTimeout`, `setInterval`, `Date.now`, `requestAnimationFrame` → must be zero. Every `interpolate(` call has `extrapolateRight` set (or a comment justifying extension) and an `easing` unless the property is rotation/progress. Render frames N and N (twice, different `--concurrency`) and diff: byte-identical.

**Implementation:**
```tsx
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const arrive = Easing.bezier(0.16, 1, 0.3, 1);
const leave = Easing.bezier(0.7, 0, 0.84, 0);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const inEnd = Math.round(0.5 * fps);           // 15 f @30
  const outStart = durationInFrames - Math.round(0.3 * fps); // exit ~40% shorter than entry

  const y = interpolate(frame, [0, inEnd, outStart, durationInFrames], [60, 0, 0, -40], {
    ...clamp,
    easing: [arrive, Easing.linear, leave],
  });
  const opacity = interpolate(frame, [0, inEnd * 0.6, outStart, durationInFrames], [0, 1, 1, 0], {
    ...clamp,
    easing: [arrive, Easing.linear, leave],
  });
  const scale = interpolate(frame, [0, inEnd], [0.92, 1], {...clamp, easing: arrive, output: 'perceptual-scale'});

  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{translate: `0px ${y}px`, scale, opacity, fontSize: 120}}>Title</h1>
    </AbsoluteFill>
  );
};
```

**Related:** [[remotion-spring-configs]] [[remotion-sequencing]] [[cross-tool-equivalence]] [[cheap-look-pitfalls]]
