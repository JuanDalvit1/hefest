---
id: motion-blur-at-swap
layer: 7-cinematic
tags: [transitions, motion-blur, shutter-angle, swap-frame, smear]
applies_to: [2d, 3d, type]
confidence: medium
sources: [remotion-motion-blur, whip-pan-guides, saccadic-suppression, backward-masking]
---

# Motion blur at the swap

**Rule:** On the 2–4 frames around the swap frame S, render true motion blur (or a directional smear) whose length equals the element's per-frame displacement × shutter fraction. Use shutter 180° by default and up to 270–360° on the S−1…S+1 frames of hide-type bridges. Elsewhere use 0–180°.

**Why it works:** A blurred frame contains neither A's nor B's crisp edges, so there is no sharp before/after pair for change detection to compare. Blur also signals "this is too fast to look at". It matches what the eye gets during a catch-up saccade (smeared, suppressed input), so the viewer accepts the gap. A sudden high-contrast onset right after a brief image masks the earlier image (backward masking is strongest at onset gaps of roughly 40–150 ms, about 1–4 frames at 30 fps). A blurred S frame followed by a crisp S+2 frame uses this window.

**Parameters:**
- **Shutter angle θ:** blur length = displacement per frame × θ/360. Use 180° as the cinematic default (blur equals half the per-frame travel). On S−1, S, S+1 of hide bridges use 270–360°. Never exceed 360°: longer smears look like trails or ghosting, not blur.
- **Frame-rate dependence:** at 60 fps the same θ gives half the blur per frame. To get equal perceived blur, keep θ and let the doubled frame count carry it. Do not double θ.
- **Samples:** Remotion `<CameraMotionBlur samples>` 6–10 (recommended range 5–10). Fewer than 6 at high speed produces visible stepped copies ("strobing ghosts").
- **When blur is required:** when tracked speed at S is ≥ 5% of frame width per frame (≥ 54 px/frame in 1080 width) or rotation speed is ≥ 15°/frame. Below that, blur is optional and may look mushy.
- **Directional smear fallback** (2D, cheap): SVG `feGaussianBlur stdDeviation="σx 0"` aligned to the motion axis, with σ ≈ 0.25 × blur length. Rotate the element's local frame so x matches the motion direction.
- **Window:** blur ramps 0 → max over S−3…S−1, holds through S+1, and ramps to 0 by S+4. Text must be fully sharp by S+4 at the latest.
- **Radial or zoom blur** for scale-through and dive bridges: blur strength ∝ |Δln scale| per frame, max 3–6% of frame diagonal.

**Use when / Avoid when:** Use on whip, scale-through, dive, pass-through, rotation reveal, fast morphs and shatter scatter. Avoid it on soft morphs that are meant to be *watched* (slow line-art morphs, logo reveals). There, blur hides the transformation you want seen. Avoid blur on text that must be read during the bridge.

**Failure → Fix:**
- Blur only on A (or only on B) creates an asymmetric seam where sharpness flips at S. Blur both sides symmetrically around S.
- Ghost copies (stepped samples) at high speed. Raise samples to 10 or reduce shutter to 180°.
- Blur at 360° throughout the whole video looks soapy and unreadable. Limit high shutter to the bridge window.
- `CameraMotionBlur` wrapping the whole composition makes render time explode (cost ×samples). Wrap only the bridge `<Sequence>` (about 10–16 frames).
- Colours shift (averaging is destructive to color in Remotion). Keep samples as low as acceptable and verify the S frame against the palette (ΔE ≤ 3 on flat areas).
- 3D renders sharp at speed. Accumulate sub-frames (see code) or use a velocity-buffer motion-blur pass. Do not fake it with a 2D blur over a 3D frame, because the blur direction is wrong for rotation.

**Verifiable check:**
- For frames S−1…S+1, measure edge sharpness of the tracked element (variance of the Laplacian inside its bbox). It must be ≤ 50% of its value at S−6.
- It must recover to ≥ 80% by S+4.
- Blur direction (principal axis of the gradient-energy anisotropy) is within 20° of the motion vector.
- In code: assert the bridge `<Sequence>` is wrapped in `CameraMotionBlur`, a smear filter, or a 3D accumulation component, whenever speed at S exceeds the threshold.

**Implementation:**
```tsx
// 2D, Remotion: true temporal blur only around the swap
import {CameraMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill, Sequence} from 'remotion';

export const BridgeWithBlur: React.FC<{S: number}> = ({S}) => (
  <Sequence from={S - 6} durationInFrames={12}>
    <CameraMotionBlur shutterAngle={270} samples={8}>
      <AbsoluteFill>{/* bridge layers, positioned absolutely */}</AbsoluteFill>
    </CameraMotionBlur>
  </Sequence>
);

// Cheap directional smear for a single SVG element
export const Smear = ({id, sigma}: {id: string; sigma: number}) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation={`${sigma} 0`} />
  </filter>
);
// apply on a <g> rotated so its local +x equals the motion direction

// 3D (R3F inside Remotion): render N sub-frame times and average them.
// The simplest deterministic path: wrap <ThreeCanvas> in <CameraMotionBlur>,
// since every sample re-renders the scene at its own time offset.
```

**Related:** [[cut-on-peak-velocity]] · [[bridge-whip-pan-object]] · [[bridge-scale-through]] · [[bridge-qa-gate]]
