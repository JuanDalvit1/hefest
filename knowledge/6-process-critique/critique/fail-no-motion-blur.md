---
id: fail-no-motion-blur
layer: 6-process-critique
tags: [failure, motion-blur, shutter, strobing, finishing]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-motion-blur, cinematography-shutter-180, pmndrs-postprocessing]
---

# Failure: no motion blur (strobing and stepping on fast moves)

**Rule:** Any element moving faster than about 8 px/frame (at 1080 w) gets motion blur equivalent to a 180° shutter. Blur at the exact frame of every invisible cut is mandatory.

**Why it works:** Real cameras integrate light over the exposure. A 180° shutter exposes for half the frame interval, which is the cinematic norm. Rendered frames are instantaneous, so fast objects appear as discrete sharp copies. The eye reads that as strobing or stutter, which is the "raw digital" tell. Blur also hides the swap at bridge cuts.

**Parameters:**
- Shutter: 180° = exposure of `0.5 / fps` (16.7 ms @30 fps). Use 90–135° for crisp UI or sports energy, and 270–360° for dreamy, smeary moves.
- Expected smear length ≈ speed × (shutterAngle/360). An object moving 40 px/f at 180° smears about 20 px.
- Remotion `<CameraMotionBlur shutterAngle={180} samples={6–10}>`: the docs recommend 5–10 samples. Render time scales roughly linearly with samples. Children must be absolutely positioned. It can shift colors, so verify the result.
- Cheap 2D alternative: a directional blur equal to the per-frame displacement × shutter fraction (CSS `filter: blur()` is isotropic, so use an SVG `feGaussianBlur stdDeviation="sx 0"` on a rotated group) for single-axis moves.
- 3D: render the subframes and average them (the same idea as the accumulation buffer), or use a velocity-buffer motion-blur pass. Keep camera and objects consistent.
- Threshold: skip blur when speed is < 3 px/f, since it only softens.

**Use when / Avoid when:** Use for whips, fast slides, spins, scale-throughs and particles at speed. Avoid on text during its reading hold and on static UI. Avoid stacking `<Trail>` and `<CameraMotionBlur>` on the same layer (Remotion documents this as a common mistake).

**Failure → Fix:**
- Whip transition with sharp ghost copies → wrap it in `CameraMotionBlur` (180°, 8 samples), or add a directional blur proportional to velocity.
- Blur on everything including static text → scope the wrapper to the moving layer only.
- Banding or color shift from sample averaging → raise samples to 10 and add grain afterwards ([[grain-texture-overlay]]).
- 60 fps delivery looks too sharp with the same settings → keep the 180° angle. Blur halves automatically per frame, which is correct.

**Verifiable check:**
- Frames: for frames where the 95th-percentile flow is > 8 px/f, measure the edge profile along the motion direction (gradient width at the object boundary). A width ≤ 2 px means no blur → fail.
- At each cut frame ±1, the bridge object's edge width must be ≥ 0.3 × speed.

**Implementation:**
```tsx
import { CameraMotionBlur } from '@remotion/motion-blur';
import { AbsoluteFill } from 'remotion';
export const Whip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CameraMotionBlur shutterAngle={180} samples={8}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </CameraMotionBlur>
);
```

**Related:** [[per-cut-audit-procedure]] [[fail-aliasing-jitter-banding]] [[rubric-surface-criteria]]
