---
id: camera-push-in-pull-out
layer: 7-cinematic
tags: [camera, move, dolly, push-in, easing]
applies_to: [3d, 2.5d, 2d]
confidence: medium
sources: [brown-cinematography, mascelli-five-cs, remotion-docs]
---

# Push-in / pull-out (dolly in/out)

**Rule:** Every "static" shot gets a slow motivated push-in (attention, tension, importance) or pull-out (reveal, context, ending); move the camera *position* along its view axis, never scale the subject or animate fov, and give the camera heavier, longer easing than the objects it films.

**Why it works:** A dolly changes perspective (foreground grows faster than background), which the eye reads as real space; a scale or fov zoom magnifies everything uniformly and reads as flat. Slow forward movement is read as "this matters", backward movement as "see the bigger picture". A camera with mass (long ease) feels operated by a person; snappy camera curves feel like UI.

**Parameters:**

| Intent | Screen-size change of subject over the shot | Speed (2D scale-equivalent) | Duration |
|---|---|---|---|
| "Breathing" / alive hold | +3–6% | 1.5–3% per second | whole shot (2–3 s = 60–90 f @30) |
| Emphasis / tension | +10–20% | 5–8% per second | 1.5–3 s (45–90 f) |
| Dramatic slam-in (on a beat) | +30–60% | front-loaded, 70% of travel in first 35% of time | 0.4–0.8 s (12–24 f) |
| Reveal pull-out | −20–50% | slow start, steady middle | 2–4 s (60–120 f), can span a cut |

- 3D distance for a target size ratio r (new/old): `d_new = d_old / r` (e.g. +15% size → d × 0.87).
- Easing (camera): full in-shot move `cubic-bezier(0.45, 0, 0.55, 1)` (symmetric, soft). Move that starts *on* a cut and must already be moving: `cubic-bezier(0.25, 0.1, 0.25, 1)` from t=0 with non-zero initial velocity, or simply linear for 80% with an ease-out tail. Slam-in: `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out).
- Objects inside the shot use shorter, snappier curves (≤ half the camera's duration) so the camera feels heavier.
- Add 0.5–1.0° of slight rotation drift or 1–2% lateral drift to a long push in 3D so it does not feel rail-perfect (optional).
- Velocity continuity across cuts: if shot A ends pushing at v (scale %/s), shot B starts at ≈ v in the same direction (±20%).

**Use when / Avoid when:** Use on holds > 1 s, hero reveals, text beats. Avoid stacking push-in with simultaneous object scale-up on the same subject (double motion reads as a pop); avoid pushes on dense UI that must be read (keep ≤ 3% then).

**Failure → Fix:**
- Fov "zoom" or `scale()` on the whole layer stack → move camera Z (3D) or scale layers by depth (2.5D, see [[parallax-depth-layering]]).
- Camera stops dead at end of shot → end with ease-out, or keep 20–40% velocity into the cut.
- Push and subject entrance both peak at the same frame → offset the camera's peak velocity 6–10 frames after the subject's.
- Every shot pushes in at the same speed → alternate: push, static-with-drift, lateral truck, pull-out.

**Verifiable check:** Code: camera position z (or layer depth scale) is a function of `useCurrentFrame()` with an easing, not `fov`. Frames: measure subject bbox height at first/last frame; change within the band chosen for the intent; on cuts compare the last-two-frame and first-two-frame velocity (should be same sign, ratio 0.8–1.25).

**Implementation:**
```tsx
import {useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';

export const PushIn: React.FC<{from: number; to: number; target?: [number, number, number]}> = ({from, to, target = [0, 0, 0]}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const z = interpolate(frame, [0, durationInFrames - 1], [from, to], {
    easing: Easing.bezier(0.45, 0, 0.55, 1),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  useLayoutEffect(() => {
    camera.position.set(0, 0.15, z);
    camera.lookAt(...target);
  }, [camera, z, target]);
  return null;
};
// e.g. from=6, to=5.2  → subject ~ +15% bigger over the shot
```

**Related:** [[focal-length-narrative]] [[camera-truck-crane-orbit]] [[dolly-zoom]] [[camera-shake-intentional]]
