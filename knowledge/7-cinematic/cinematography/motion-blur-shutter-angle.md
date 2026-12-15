---
id: motion-blur-shutter-angle
layer: 7-cinematic
tags: [motion-blur, shutter-angle, remotion, finishing]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [remotion-motion-blur-guide, remotion-html-in-canvas-motion-blur, remotion-camera-motion-blur, red-shutter-angle, brown-cinematography]
---

# Motion blur by shutter angle (Remotion)

**Rule:** Every piece renders with real temporal motion blur at a **180° shutter** by default (sub-frame samples averaged, not a directional blur filter); deviate only on purpose: 45–90° for staccato/hyper-crisp energy, 270–360° for dreamy smear.

**Why it works:** A film camera's shutter is open for part of each frame, so moving objects smear along their path; 180° (open half the frame) is the century-old baseline the eye associates with "cinema". Without blur, each frame is a sharp snapshot and fast motion strobes — the main reason code-rendered motion looks "digital". Blur also hides spacing gaps in fast eases.

**Parameters:**
- Exposure time = `(shutterAngle / 360) / fps`. 30 fps @180° = 1/60 s; 24 fps @180° = 1/48 s; 60 fps @180° = 1/120 s (less blur per frame).
- Angle grammar: **180°** default · **90°** (crisper, kinetic type with big moves, action) · **45°** (stutter/staccato, impacts, "strobe" energy, use for ≤ 1 s) · **270–360°** (smear, dreamy, liquid transitions).
- Samples (sub-frames averaged): sample spacing should be ≤ ~4–6 px of travel. `samples ≥ (px moved per frame × angle/360) / 5`, clamped 6–32. Typical: **8** for normal motion, **12–16** for whips/fast pans, **24–32** for spins of thin objects. Cost scales linearly with samples.
- Remotion components (`@remotion/motion-blur`):
  - `<HtmlInCanvasMotionBlur width height samples shutterAngle>` (v4.0.529+): recommended, true frame averaging. Defaults `samples 8` (1–64), `shutterAngle 180` (0–360), samples centred on the current frame. Preview needs Chrome with HTML-in-canvas enabled; server render works. Use `disabledInPreview` for fast Studio work.
  - `<CameraMotionBlur shutterAngle samples>` (defaults 180 / 10; docs suggest 5–10 samples): fallback; layered blending can shift colours and opacity — check output.
  - `<Trail layers lagInFrames trailOpacity>`: **not** motion blur; an echo/ghost effect. Use only as a stylistic trail.
  - `<TransitionSeries.Transition motionBlur>` (v4.0.545+) for blurred transitions.
- Animated children must call `useCurrentFrame()` *inside* the blur wrapper (separate child component), otherwise every sample gets the same time and no blur appears.

**Use when / Avoid when:** Always on moving elements. Lower the angle (or wrap only the moving layer) for small text that must remain legible while moving (> 20 px/frame text at 180° becomes unreadable). Avoid wrapping static UI/text overlays (wasted samples, possible colour shifts).

**Failure → Fix:**
- No visible blur → `useCurrentFrame()` called in the parent; move animation into a child.
- Strobing on whip/pan → raise samples to 16 or reduce speed.
- Colours/opacity slightly off with CameraMotionBlur → switch to HtmlInCanvasMotionBlur, or reduce samples.
- Using CSS `filter: blur()` in the motion direction as "motion blur" → replace with temporal samples (directional blur ignores curved paths, rotation and acceleration).
- Overlapping semi-transparent sample "ghosts" visible → too few samples for the speed; increase.

**Verifiable check:** Code: a blur wrapper with `shutterAngle` declared exists around moving content; samples follow the formula. Frames: for an element moving v px/frame, its edge smear length ≈ v × angle/360 (±25%); no discrete ghost copies (count of luminance steps along smear ≤ 1 per 6 px).

**Implementation:**
```tsx
import {HtmlInCanvasMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';

const Mover: React.FC = () => {
  const f = useCurrentFrame();                // read INSIDE the blur wrapper
  const x = interpolate(f, [0, 14], [-700, 0], {easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `translateX(${x}px)`}}><div className="card" /></AbsoluteFill>;
};

export const Shot: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <HtmlInCanvasMotionBlur width={width} height={height} samples={12} shutterAngle={180} disabledInPreview>
      <Mover />
    </HtmlInCanvasMotionBlur>
  );
};
```

**Related:** [[frame-rate-choice]] [[motion-blur-threejs]] [[camera-shake-intentional]] [[camera-truck-crane-orbit]]
