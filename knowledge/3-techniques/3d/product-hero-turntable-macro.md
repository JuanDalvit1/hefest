---
id: product-hero-turntable-macro
layer: 3-techniques
tags: [3d, product, turntable, macro, hero-shot, camera, dof]
applies_to: [3d]
confidence: medium
sources: [remotion-three, drei-docs, threejs-docs, pmndrs-postprocessing, cinematography-lighting]
---

# 3D product hero shots: eased turntable and macro reveal

**Rule:** Never spin a product at constant speed for a whole shot. A hero shot is **reveal → feature → resolve**. The camera (not just the product) moves on an eased arc. Rotation runs at 20–90° per shot with ease-in-out. A macro detail pass uses a long lens, shallow depth of field and a moving specular highlight, so material quality reads.

**Why it works:** Constant spinning is the "turntable demo" tell. It shows every angle equally and nothing deliberately. Eased partial rotations stop on the product's best angle (its 3/4 hero view) on a beat. Specular highlights sliding across a surface are how viewers perceive gloss, curvature and material. Shallow focus on macro shots signals physical scale and premium quality.

**Parameters:**
- Hero view: a 3/4 angle (yaw 25–40°, pitch 8–15° from above).
- Turntable segment: 30–90° over 45–90 f with `(0.65,0,0.35,1)`. Cut on the rotation's peak speed to the next angle (rotation-matched cut). A full 360° only for loops, and then linear is acceptable (mechanical loop exception).
- Camera: FOV 18–30° (vertical). A push-in from distance 1.0 → 0.8 over the shot. Add an orbit offset of 5–15° opposite the product rotation for parallax. Add a noise handheld of 0.2–0.4% ([[procedural-noise-motion]]).
- Macro: FOV 10–16° at a distance of 0.15–0.35 × the product size. DoF focus on the feature, bokehScale 2–6. Move the camera 2–5% of the product size across the shot (a slow slider move).
- Light sweep: animate a lightformer strip across 60–100% of the product width over 20–40 f, so the highlight travels across the surface.
- Reveal from darkness: start exposure at 0.2–0.4 and raise it to 1.0 over 18–30 f, with the rim light first (silhouette), then the key.
- Grounding: contact shadows or a reflective floor (roughness 0.3–0.6, reflectivity 0.3–0.5).
- Remotion: drive everything from `useCurrentFrame()` inside `<ThreeCanvas>`. Never use R3F's `useFrame` clock. Load HDRIs and models from local static files (`staticFile`) with `delayRender`, never from a CDN at render time.

**Use when / Avoid when:** Use for physical products, devices, packaging and 3D logos. Avoid a macro on low-detail or low-poly assets (it exposes facets). Raise subdivision first or skip the macro.

**Failure → Fix:**
- Constant-speed 360° spin for 3 s → two 45° eased segments, cut between them at peak speed, ending on the 3/4 view.
- Plastic-looking metal → an environment with lightformer strips, plus roughness 0.15–0.35 and clearcoat.
- DoF so shallow that the whole product is blurry → set focus with world-space focusDistance on the feature, and reduce bokehScale.
- Frames differ between renders → a time source other than the frame was used (`useFrame` or a clock). Replace it.

**Verifiable check:**
- Code: rotation keyframes span ≤ 90° per shot unless the shot is flagged as a loop. Camera position or FOV is animated. `useFrame` is absent.
- Frames: the specular highlight centroid moves ≥ 20% of the product bbox width across the shot. The final frame of a hero shot matches the declared hero yaw ±5°.

**Implementation:**
```tsx
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { Environment, Lightformer, ContactShadows, PerspectiveCamera } from '@react-three/drei';
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const e = (a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const yaw = e(0, 75, -0.9, 0.55);                 // ~83°, lands on 3/4 view
  const dist = e(0, 75, 6, 4.8);                    // push-in
  const sweep = e(20, 55, -3, 3);                   // light strip crosses product
  return <>
    <PerspectiveCamera makeDefault fov={24} position={[Math.sin(-yaw * 0.15) * dist, 0.9, Math.cos(-yaw * 0.15) * dist]} />
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={6} position={[sweep, 1.5, 3]} scale={[0.6, 6, 1]} />
      <Lightformer form="rect" intensity={10} position={[-2, 1, -4]} scale={[0.3, 6, 1]} />
    </Environment>
    <group rotation={[0, yaw, 0]}><Product /></group>
    <ContactShadows position={[0, -1, 0]} opacity={0.5} blur={2.5} scale={5} />
  </>;
};
export const Hero = () => { const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}><Scene /></ThreeCanvas>; };
```

**Related:** [[fail-flat-lighting-demo-3d]] [[glow-bloom-done-right]] [[extruded-3d-type]]
