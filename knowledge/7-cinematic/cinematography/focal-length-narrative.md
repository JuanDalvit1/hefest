---
id: focal-length-narrative
layer: 7-cinematic
tags: [camera, lens, focal-length, fov, perspective]
applies_to: [3d, 2.5d]
confidence: high
sources: [brown-cinematography, threejs-perspective-camera, mascelli-five-cs]
---

# Focal length as a narrative choice (mm → three.js FOV)

**Rule:** Pick a focal length in millimetres for its *meaning* first (wide = energy/space/distortion, normal = neutral/honest, long = intimacy/compression/premium), then convert it to a three.js vertical FOV with a declared sensor; never leave the R3F default `fov: 75`.

**Why it works:** Focal length itself does not change perspective; *camera distance* does. But to keep the subject the same size on screen, a wide lens forces the camera close (exaggerated depth, bulging foreground, fast parallax) and a long lens forces it far (flattened depth, stacked planes, slow parallax). Audiences read those spatial cues emotionally. Three.js' default 75° vertical FOV corresponds to ~23 mm on a 36 mm-tall portrait sensor: a "GoPro" look that is the #1 tell of an undirected 3D scene.

**Parameters:**

Convention for 9:16: treat the frame as a full-frame sensor turned portrait: **36 mm vertical × 20.25 mm horizontal** (diagonal 41.3 mm ≈ full-frame 43.3 mm, so classic mm intuitions hold). In three.js set `camera.filmGauge = 36`; for aspect < 1, `getFilmHeight()` returns the full gauge, so `setFocalLength(mm)` yields `vFOV = 2·atan(18/mm)`.

| mm | vFOV 9:16 (36 mm tall) | hFOV 9:16 | vFOV 16:9 (24 mm tall) | Narrative use |
|---|---|---|---|---|
| 14 | 104.3° | 71.7° | 81.2° | extreme, cartoonish, avoid on faces/products |
| 18 | 90.0° | 58.7° | 67.4° | immersive environment, fly-throughs |
| 24 | 73.7° | 45.7° | 53.1° | dramatic, energetic, hero low-angle |
| 35 | 54.4° | 32.3° | 37.8° | "storytelling wide", environment + subject |
| 50 | 39.6° | 22.9° | 27.0° | neutral, honest, explainer default |
| 85 | 23.9° | 13.6° | 16.1° | intimate, portrait, premium product |
| 100 | 20.4° | 11.6° | 13.7° | product macro feel, logo reveals |
| 135 | 15.2° | 8.6° | 10.2° | compression, stacked layers, luxury |
| 200 | 10.3° | 5.8° | 6.9° | tele flatten, near-orthographic |

- Hefest defaults: product/logo hero **85–135 mm**; UI/device mock **50–85 mm** (wider bends screens); environments **24–35 mm**; data/abstract **50 mm**.
- Faces/rounded products: **≥ 50 mm** (below 35 mm the nearest feature grows ≥ 15% vs the far edge at typical framing).
- Camera distance to keep a subject of height H filling fraction p of frame height: `d = H / (2·p·tan(vFOV/2))`.
- Keep one focal family per piece: max **2–3 distinct focal lengths** in a 15–30 s video (coherence, see doctrine). Change lens on a cut, never by drifting fov mid-shot (except dolly-zoom on purpose).

**Use when / Avoid when:** Always declare a lens. Use orthographic only for flat infographic/isometric looks — never for "cinematic" product shots.

**Failure → Fix:**
- `fov: 75` default → set `filmGauge=36`, `setFocalLength(50)` or a chosen mm.
- Product looks distorted/cheap at corners → move camera back and go to 85–135 mm.
- Scene feels flat/no depth on a 135 mm → add foreground elements or go 35 mm and move closer.
- Animating `fov` to "zoom" → replace with a physical push-in (dolly) unless a zoom is the intended stylistic grammar.

**Verifiable check:** In code: `camera.fov` must be set explicitly and map to a mm in the table (compute `camera.getFocalLength()` with `filmGauge=36`); flag `fov >= 70` on any shot tagged product/face. In frames: a known-square object near the frame edge should not stretch more than ~10% relative to centre.

**Implementation:**
```tsx
import {PerspectiveCamera} from '@react-three/drei';
import {useLayoutEffect, useRef} from 'react';
import type * as THREE from 'three';

export const mmToVFov = (mm: number, sensorTallMm = 36) =>
  (2 * Math.atan(sensorTallMm / 2 / mm) * 180) / Math.PI;

export const distanceToFill = (objH: number, fill: number, vFovDeg: number) =>
  objH / (2 * fill * Math.tan((vFovDeg * Math.PI) / 360));

export const Lens: React.FC<{mm: number; position: [number, number, number]}> = ({mm, position}) => {
  const cam = useRef<THREE.PerspectiveCamera>(null!);
  useLayoutEffect(() => {
    cam.current.filmGauge = 36;          // 36 mm long side = full-frame in portrait
    cam.current.setFocalLength(mm);      // writes cam.fov and updates projection
  }, [mm]);
  return <PerspectiveCamera makeDefault ref={cam} position={position} near={0.05} far={200} />;
};
```

**Related:** [[camera-push-in-pull-out]] [[dolly-zoom]] [[depth-of-field-rack-focus]] [[composition-9x16]]
