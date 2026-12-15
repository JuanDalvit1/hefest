---
id: bridge-whip-pan-object
layer: 7-cinematic
tags: [transitions, whip-pan, swish, motion-blur, camera, object-continuity]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [whip-pan-guides, smooth-pursuit, saccadic-suppression, remotion-motion-blur]
---

# Bridge: whip pan with object continuity

**Rule:** The camera whips (a very fast pan or tilt) away from A's hero. During the blurred peak the world is swapped, and the whip decelerates onto B's hero. The bridge is legal in Hefest *only* if an object travels with the whip: it either remains in frame throughout (a tracked object) or is the same object in both shots (same colour and shape entering the blur and leaving it). A whip without a shared object is a template transition.

**Why it works:** Peak whip speed is far above the ~30°/s pursuit limit. The eye cannot track, the image is pure directional blur, and swapping content under that blur is undetectable. The shared object provides the reuse: the viewer either tracks it through the whip, or recognizes it immediately after, which fuses the two shots into one camera move.

**Parameters:**
- **Duration:** 8–12 frames at 30 fps for the whole whip (a common editor default is about 10 frames: about 5 before and 5 after the swap). At 60 fps, 16–24 frames.
- **Speed profile:** ease-in to peak at S, then ease-out: `cubic-bezier(0.75, 0, 0.25, 1)`. Peak displacement ≥ 50% of frame width per frame (the world moves ≥ 540 px/frame in 1080 width) for 2–3 frames.
- **Blur:** directional, along the pan axis, at shutter 270–360° on S−2…S+2 ([[motion-blur-at-swap]]). Blur length at peak ≥ 30% of frame width.
- **Both halves match:** the same direction and peak speed on both sides (ratio 0.8–1.25). A slow-to-fast mismatch exposes the seam.
- **Tracked-object variant:** the hero object (a product, a ball, a character) stays near frame centre while the background whips behind it. The object gets only slight blur (shutter 90°). The background changes at S.
- **Same-object variant:** A's hero exits in the blur direction. B's hero, the same object or a strongly matched one (colour and shape), enters from the opposite side and *lands* in the landing zone at S+4…S+8 with 2–5% overshoot.
- **Direction:** horizontal whips read as "meanwhile / next", vertical as "up a level / down to detail". Keep the direction consistent with the video's grammar.

**Use when / Avoid when:** Use for energetic montages, location jumps with the product travelling along, social-native "swipe"-feeling sequences, and beat drops. Avoid it more than twice in 15 s (it becomes a tic), on text that must be read through the transition, and on calm or luxury tones (use a soft morph or dive).

**Failure → Fix:**
- Whip with no shared object (generic swish). Add a tracked hero or make the same object exit and enter.
- Mismatched speeds between halves. Drive both halves from one global ease.
- Blur missing on a few frames, so crisp frames pop mid-whip. Blur all frames where speed ≥ 5% width/frame.
- Background swap visible because the blur is too short at S. Increase peak speed or shutter, and ensure ≥ 2 frames at peak.
- Exposed frame edges (2D layers sliding, leaving empty canvas). Make layers ≥ 1.5× frame width, or wrap them (repeat) along the pan axis.

**Verifiable check:**
- World displacement per frame ≥ 50% of frame width on ≥ 2 frames including S.
- The swap frame is within the peak-speed plateau.
- Directional blur present on S−2…S+2 (anisotropy test).
- A shared hero exists: either the tracked object's mask is continuous across all bridge frames, or the post-S hero matches the pre-S hero by colour histogram (Bhattacharyya distance ≤ 0.3) and silhouette (IoU ≥ 0.6 after normalization).
- No empty-canvas pixels (alpha < 1) in any bridge frame.

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';

export const Whip: React.FC<{start: number; dur?: number; A: React.ReactNode; B: React.ReactNode; Hero: React.ReactNode}> =
({start, dur = 10, A, B, Hero}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.75, 0, 0.25, 1)});
  const S = start + Math.floor(dur / 2);
  // world offset: A slides left out by 1.5W, B arrives from the right
  const c = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const x = f < S ? interpolate(t, [0, 0.5], [0, -1.5 * 1080], c) : interpolate(t, [0.5, 1], [1.5 * 1080, 0], c);
  return (
    <CameraMotionBlur shutterAngle={300} samples={8}>
      <AbsoluteFill style={{transform: `translateX(${x}px)`}}>{f < S ? A : B}</AbsoluteFill>
      <AbsoluteFill>{Hero /* tracked object: rides through the whip, near centre */}</AbsoluteFill>
    </CameraMotionBlur>
  );
};
```
Note that the world speed at S is set by the ease. Verify with the displacement check and adjust the 1.5W travel. 3D: rotate the camera's yaw by 60–120° over the whip (peak ≥ 15°/frame). At S, teleport the camera rig to B's set with the identical yaw rate, so the deceleration happens in B. The tracked hero is parented to the camera rig.

**Related:** [[motion-blur-at-swap]] · [[bridge-foreground-pass]] · [[motion-vector-continuity]] · [[cut-on-peak-velocity]]
