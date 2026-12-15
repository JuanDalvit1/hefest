---
id: r3f-deterministic-camera
layer: 4-implementation
tags: [r3f, threejs, camera, lens, dolly, orbit, lookat, animation-mixer]
applies_to: [3d]
confidence: medium
sources: [remotion-threecanvas-src, three-docs, hyperframes-skill]
---

# R3F: frame-driven camera (lens, path, aim) and GLB clips without clock drift

**Rule:** The camera is a pure function of the frame: position from an eased curve, aim via `lookAt` applied in a `useLayoutEffect` keyed on `frame`, lens set in millimetres with `setFocalLength`; embedded GLB animations are scrubbed with `mixer.setTime(frame / fps)`, never `mixer.update(delta)`.

**Why it works:** ThreeCanvas draws in a passive effect after commit; child layout effects run before it, so imperative camera updates done in `useLayoutEffect` are in place for that frame's draw. `setTime` makes clip pose a function of time; `update(delta)` accumulates wall-clock deltas and drifts.

**Parameters:**
- Lens (35 mm film gauge, `camera.setFocalLength(mm)`): 24 mm dramatic/wide (strong perspective, use for reveals and scale), 35 mm natural-wide, 50 mm neutral product, 85–135 mm compression/intimate hero (flattens, isolates). Vertical 9:16 frames feel wider than landscape at the same mm — go ~1 stop longer (35→50) for products.
- Moves (layer 7 values): push-in/dolly 1.5–3 s, ease in-out `bezier(0.65,0,0.35,1)`, travel 10–40 % of subject distance; orbit 3–5°/s for held beauty shots; crane rise 0.2–0.5 m per 2 s on a 1 m object. One move per shot; motivated start/stop.
- Arcs: move the camera on a `THREE.CatmullRomCurve3` (`getPointAt(u)`), u from eased interpolate — no straight-line moves between keys.
- Dolly-zoom (vertigo): keep subject size constant with `distance = H / (2·tan(fov/2))`, animate fov 20°→50°.
- Micro life on held shots: noise breathing 0.3–0.8 % position, never on locked UI ([[remotion-noise-seeded-randomness]]).
- Near/far: near ≥ 0.05, far/near ≤ 10⁴ to avoid z-fighting/precision shimmer.
- GLB clips: `mixer.clipAction(clip).play()` once, then each frame `mixer.setTime(t)` (pose evaluated at absolute t).

**Use when / Avoid when:** Every animated camera in Remotion/HyperFrames. Avoid `OrbitControls`/`CameraControls` damping (time-integrated), `PerspectiveCamera` re-created per frame, and `useFrame` for camera motion.

**Failure → Fix:**
- Camera jitters at render but not in Studio → delta-based damping; replace with interpolate/spring of frame.
- "Floaty demo" feel → constant orbit on everything; one motivated move per shot, hold otherwise.
- Product looks distorted in 9:16 → focal length too short at close distance; ≥ 50 mm and step back.
- Clip plays at different speeds per render → `setTime` not `update`.

**Verifiable check:** No `controls`, `mixer.update`, `clock` in render code. Camera position per frame is smooth: second difference (acceleration) has no spikes > 3× median except at intentional cuts.

**Implementation:**
```tsx
import {PerspectiveCamera} from '@react-three/drei';
import {useLayoutEffect, useMemo, useRef} from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

export const DirectedCamera: React.FC<{focalMm?: number}> = ({focalMm = 50}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const path = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.2, 0.4, 5), new THREE.Vector3(0.8, 0.6, 3.6), new THREE.Vector3(0, 0.3, 2.6),
  ]), []);
  const u = interpolate(frame, [0, 2.5 * fps], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const pos = path.getPointAt(u);
  useLayoutEffect(() => {
    const c = cam.current!;
    c.aspect = width / height;
    c.setFocalLength(focalMm);      // also updates projection
    c.lookAt(0, 0.1, 0);
  }, [frame, focalMm, width, height]);
  return <PerspectiveCamera ref={cam} makeDefault position={[pos.x, pos.y, pos.z]} near={0.05} far={100} />;
};

// Scrubbing a GLB's embedded animation deterministically
import {useGLTF} from '@react-three/drei';
import {staticFile} from 'remotion';
export const Clip: React.FC = () => {
  const {scene, animations} = useGLTF(staticFile('character.glb'));
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  useMemo(() => animations[0] && mixer.clipAction(animations[0]).play(), [mixer, animations]);
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  useLayoutEffect(() => { mixer.setTime(frame / fps); }, [mixer, frame, fps]);
  return <primitive object={scene} />;
};
```

**Related:** [[r3f-in-remotion-setup]] [[r3f-postprocessing-deterministic]] [[remotion-spring-configs]]
