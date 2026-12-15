---
id: camera-truck-crane-orbit
layer: 7-cinematic
tags: [camera, move, truck, crane, pedestal, orbit, arc]
applies_to: [3d, 2.5d]
confidence: medium
sources: [brown-cinematography, mascelli-five-cs, asc-manual, red-shutter-angle]
---

# Truck, crane/pedestal and orbit (arc) moves

**Rule:** Use a truck (lateral) to reveal along a line of elements, a crane/pedestal (vertical) to change status or reveal scale, and an orbit (arc around a target) to show volume of a hero object — always with the look-at target fixed and the angular/linear speed kept inside the strobing-safe limits below.

**Why it works:** Lateral and vertical moves generate parallax between depth planes, which is what makes a render read as 3D space. Orbiting around a fixed point reveals silhouette and material response (speculars sliding over surfaces), the strongest "premium object" cue. Too-fast pans/orbits strobe at 24–30 fps because consecutive frames are too far apart for motion blur to bridge.

**Parameters:**

- **Strobing limit (pans/orbits):** keep background feature travel ≤ **~1/7 of frame width per second at 24 fps** (classic ASC panning guideline: ~7 s for an object to cross frame) for sharp-detail scenes; with 180° motion blur you can go 2–3× faster. In practice for 9:16 @30 fps: ≤ **3–5% of frame width per frame** for detailed backgrounds.
- **Orbit (hero object):** 10–25° of arc over a 2–3 s shot (= 4–10°/s). "Turntable" showcase: 20–45°/s max; 360° in < 8 s only with motion blur. Elevation 5–20° above the object's equator; 0° looks like a catalogue, > 35° looks like a top-down diagram.
- **Truck:** move 0.2–0.6× subject width per shot; target stays locked via `lookAt` (a slight arc) or the camera stays parallel (pure truck, background slides more).
- **Crane/pedestal:** 0.3–1.0× subject height per shot. Crane up + tilt down = "overview / end"; crane down to a low angle (camera below subject's midline, 10–20° up-tilt) = "heroic / powerful".
- **Easing:** symmetric soft in-out `bezier(0.42, 0, 0.58, 1)` for contained moves; orbits that span cuts run at constant angular velocity with only the first/last shot easing.
- **Roll (dutch):** 0° default; 3–8° only for unease/energy; never animate roll > 2°/s except as shake.
- **Combine** at most **2 axes** of movement per shot (e.g. orbit + slight push). Three simultaneous axes read as a drone demo.

**Use when / Avoid when:** Orbit: products, logos extruded in 3D, devices. Truck: lists, timelines, rows of cards in 2.5D. Crane: scale reveals, endings. Avoid orbiting flat (2D-like) assets: the back/edge exposes them as cards.

**Failure → Fix:**
- Background judders/strobes → halve angular speed or enable 180° motion blur ([[motion-blur-shutter-angle]]).
- Orbit reveals the unmodelled back of an object → limit arc to ±30° or model the back.
- Camera target drifts off subject during the move → interpolate `target` separately and `lookAt` every frame.
- Orbit around the world origin instead of the object's visual centre → compute bbox centre and orbit around it.

**Verifiable check:** Compute per-frame camera angular velocity (deg/frame) and the screen-space displacement of a background marker; flag > 5% of width/frame (no blur) or > 12% (with blur). Count simultaneously animated camera axes per shot ≤ 2.

**Implementation:**
```tsx
import {useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';

export const Orbit: React.FC<{radius: number; fromDeg: number; toDeg: number; elevDeg?: number; center?: [number, number, number]}> =
({radius, fromDeg, toDeg, elevDeg = 12, center = [0, 0, 0]}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const az = interpolate(f, [0, durationInFrames - 1], [fromDeg, toDeg], {easing: Easing.bezier(0.42, 0, 0.58, 1)}) * Math.PI / 180;
  const el = elevDeg * Math.PI / 180;
  useLayoutEffect(() => {
    camera.position.set(
      center[0] + radius * Math.cos(el) * Math.sin(az),
      center[1] + radius * Math.sin(el),
      center[2] + radius * Math.cos(el) * Math.cos(az));
    camera.lookAt(...center);
  }, [camera, az, el, radius, center]);
  return null;
};
// 2.5 s shot: <Orbit radius={5} fromDeg={-12} toDeg={10} />
```

**Related:** [[camera-push-in-pull-out]] [[parallax-depth-layering]] [[motion-blur-shutter-angle]]
