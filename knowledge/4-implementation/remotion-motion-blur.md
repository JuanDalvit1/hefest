---
id: remotion-motion-blur
layer: 4-implementation
tags: [remotion, motion-blur, shutter-angle, finishing]
applies_to: [2d, 3d, ui, type, logo]
confidence: high
sources: [remotion-camera-motion-blur, remotion-trail, remotion-threecanvas-src]
---

# Remotion: real motion blur with `<CameraMotionBlur>` (and when `<Trail>`)

**Rule:** Wrap fast-moving layers (not the whole video) in `<CameraMotionBlur shutterAngle={180} samples={6–10}>`; use `<Trail>` only as a deliberate echo/streak style, never as "motion blur".

**Why it works:** `CameraMotionBlur` renders its children at several sub-frame time offsets inside the shutter window and averages them — the same thing a film shutter does — so blur length scales automatically with speed. `Trail` stacks *delayed copies* (whole frames apart) with falling opacity: visible discrete ghosts, not a smear.

**Parameters:**
- `shutterAngle`: default 180 (film standard: exposure = ½ frame). 90 = crisp/staccato action; 270–360 = dreamy, heavy smear. Blur length ∝ shutterAngle / fps, so at 60 fps the same angle gives half the smear of 30 fps.
- `samples`: default 10; docs recommend 5–10. Render cost ≈ × samples for the wrapped subtree. Use 6 for text/UI, 10 for large fast shapes, 12+ only for whip pans where stepping is visible.
- Target smear (layer-7 rule of thumb): text-sized movers peak at 6–12 px, full-frame moves 15–20 px at the fastest frame.
- `<Trail layers={n} lagInFrames={x} trailOpacity={o}>`: e.g. `layers 6, lagInFrames 0.5, trailOpacity 0.6` for a speed-streak look. (Old names: `<MotionBlur>`, `blurOpacity`.)
- Children must be absolutely positioned (`<AbsoluteFill>`).
- For `<Video>`/`<Gif>`/`<AnimatedImage>` (v4.0.545+) all samples share the same decoded media frame; only transforms are sub-sampled.

**Use when / Avoid when:** Use on whips, zoom-throughs, fast type slams, logo hits, object-reuse transitions. Avoid wrapping static layers or the full composition (cost and colour loss for nothing), avoid on slow moves (< ~2 px/frame), avoid stacking `Trail` inside `CameraMotionBlur`.
- **3D caveat (inference, verify per project):** wrapping a `<ThreeCanvas>` re-renders the canvas once per sample → N WebGL contexts and N× GPU time; Chrome caps live WebGL contexts (~16). Keep 3D samples ≤ 6, or wrap only the 3D shot's fastest segment in a separate Sequence.

**Failure → Fix:**
- Banding / washed colours on blurred layers (docs: technique is colour-destructive) → lower `samples`, keep blur only on the mover's layer, add grain after ([[cheap-look-pitfalls]]).
- Strobing on fast moves (distinct copies visible) → raise `samples` to 10–16 or reduce `shutterAngle`.
- Using `Trail` expecting blur → swap for `CameraMotionBlur`.
- Blur on a CSS `filter: blur()` that's keyed by hand → replace with shutter blur; manual directional blur is acceptable only for a one-off whip (ease the blur amount with the velocity curve).

**Verifiable check:** In code: every `CameraMotionBlur` wraps ≤ the moving subtree; `samples` in [5, 16]. In frames: on the fastest frame of each move, measure smear length along the motion vector; expect ≈ speed(px/frame) × shutterAngle/360 (±30 %). Zero smear on a > 20 px/frame mover = fail.

**Implementation:**
```tsx
import {CameraMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';

const Slam: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 8], [-1200, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return <AbsoluteFill style={{justifyContent: 'center'}}><h1 style={{translate: `${x}px 0px`, fontSize: 160}}>NOW</h1></AbsoluteFill>;
};

export const Shot: React.FC = () => (
  <AbsoluteFill>
    <Background />{/* static: not blurred */}
    <CameraMotionBlur shutterAngle={180} samples={8}>
      <AbsoluteFill><Slam /></AbsoluteFill>
    </CameraMotionBlur>
  </AbsoluteFill>
);
declare const Background: React.FC;
```

**Related:** [[remotion-performance]] [[hyperframes-premium-output]] [[cross-tool-equivalence]] [[r3f-postprocessing-deterministic]]
