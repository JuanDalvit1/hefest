---
id: dolly-zoom
layer: 7-cinematic
tags: [camera, dolly-zoom, vertigo, fov, perspective]
applies_to: [3d, 2.5d]
confidence: high
sources: [brown-cinematography, threejs-perspective-camera]
---

# Dolly zoom (vertigo / contra-zoom)

**Rule:** To make the world "warp" around a subject that stays the same size, move the camera along the view axis and simultaneously change FOV so that `distance × tan(vFOV/2)` stays constant at the subject's depth — use it at most once per piece, for a single revelation beat.

**Why it works:** The subject's framing is locked, but the perspective (ratio of foreground to background size) changes continuously. The brain receives "nothing moved" and "space is stretching" at the same time — a perceptual conflict read as realisation, shock or vertigo.

**Parameters:**
- Invariant: `W = 2 · d · tan(vFOV/2)` (visible height at subject depth). Given `d(t)`, `vFOV(t) = 2 · atan(W / (2·d(t)))`.
- Useful range: focal from **24 → 85 mm** (pull back + zoom in: background compresses, "walls close in") or **85 → 24 mm** (push in + zoom out: background flies away, "world opens"). In 9:16 with a 36 mm-tall sensor that is 73.7° ↔ 23.9° vFOV; distance ratio ≈ 3.5×.
- Subtle version (felt, not noticed): 35 → 50 mm (distance ratio 1.43) over 2–3 s.
- Duration: **1.0–2.5 s** (30–75 f @30). Under 0.6 s it reads as a glitch.
- Easing: `bezier(0.65, 0, 0.35, 1)` (strong in-out) on `d`; derive fov — never ease fov independently.
- Needs a background with strong depth cues (lines converging, repeated elements at multiple depths); on a flat backdrop it is invisible.

**Use when / Avoid when:** Use for a single "aha" beat (price drop, before/after, a reveal). Avoid on text-heavy frames, logos without environment, or more than once in a 30 s piece.

**Failure → Fix:**
- Subject breathes in size → you eased fov and distance separately; compute fov from d each frame.
- Effect not visible → background too flat/far; add mid-ground objects at 2–5× subject distance or widen the range.
- Near-clip artefacts at wide end → set `near` ≤ 0.05 × d_min.

**Verifiable check:** Subject bbox height varies < 2% across the shot while a background marker's scale changes > 30%. In code: fov is derived from distance via the invariant.

**Implementation:**
```tsx
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import * as THREE from 'three';

export const DollyZoom: React.FC<{dFrom: number; dTo: number; frames: number; subjectH: number}> = ({dFrom, dTo, frames, subjectH}) => {
  const f = useCurrentFrame();
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const d = interpolate(f, [0, frames], [dFrom, dTo], {easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateRight: 'clamp'});
  const W = subjectH / 0.6; // subject fills 60% of frame height
  useLayoutEffect(() => {
    cam.position.set(0, 0, d);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(W / (2 * d)));
    cam.updateProjectionMatrix();
    cam.lookAt(0, 0, 0);
  }, [cam, d, W]);
  return null;
};
```

**Related:** [[focal-length-narrative]] [[camera-push-in-pull-out]]
