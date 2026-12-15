---
id: r3f-glb-materials-lights
layer: 4-implementation
tags: [r3f, threejs, glb, gltf, materials, pbr, lighting, environment, hdri, color-management]
applies_to: [3d, logo]
confidence: medium
sources: [r3f-canvas, remotion-threecanvas-src, hyperframes-skill, three-docs]
---

# R3F: loading GLB, PBR materials, lights and environment that don't look like a demo

**Rule:** Load GLBs with `useGLTF(staticFile(...))`, light every PBR scene with a **local** HDRI environment plus a warm key and cool rim, set materials by physical ranges (metalness 0 or 1, roughness 0.2–0.6), and keep colour management at R3F defaults (sRGB output, linear workflow) with one tone-mapping operator.

**Why it works:** `MeshStandardMaterial`/`MeshPhysicalMaterial` reflect the environment; without an env map, metals render near-black and everything looks like plastic under a default directional light — the #1 "3D demo" tell. A local HDRI file is deterministic and available offline; `<Environment preset>` downloads from a CDN at render time (network in render = fragility).

**Parameters:**
- Loading: `useGLTF(staticFile('model.glb'))` suspends → ThreeCanvas' Suspense holds `delayRender`. Premount the Sequence ≥ 1–2 s. Draco/meshopt-compressed GLBs pull decoders from a CDN by default → ship decoders locally or export uncompressed (Sculta GLBs are uncompressed).
- Environment: `<Environment files={staticFile('studio_2k.hdr')} environmentIntensity={0.4–1.0} />`; 1k–2k HDR is enough (reflections are blurred by roughness); `background={false}` for a graded solid/gradient backdrop. Rotate the environment (`environmentRotation`) over the shot so highlights sweep across a static product.
- Lights (on top of env): key 2–4 (warm ~3200–4500 K tint, e.g. `#ffe2c4`) at 30–45° above/side; rim 1.5–3 (cool `#bfd6ff`) behind-opposite; fill ≤ 0.3 or none — let the env fill. Ratio key:fill ≈ 4:1–8:1 for drama.
- Contact grounding: `<ContactShadows opacity={0.4–0.6} blur={2–3} far={1–2} />` or `<AccumulativeShadows>` baked once (frames=… is time-sliced — only use with `temporal={false}`, otherwise it accumulates across draws).
- Materials: metals `metalness 1, roughness 0.25–0.45` (≥ 0.45 under low light to avoid white streaks); plastics/ceramics `metalness 0, roughness 0.4–0.7`; glass `MeshPhysicalMaterial transmission 1, ior 1.45–1.5, thickness 0.2–1, roughness 0.05–0.15`; add `clearcoat 1, clearcoatRoughness 0.1` for car-paint/lacquer.
- Colour: hex colours in JSX are treated as sRGB and converted (ColorManagement on). Textures: base colour/emissive `SRGBColorSpace`, data maps (normal/roughness/metalness) linear — GLTFLoader does this automatically.
- Tone mapping: R3F default ACES Filmic; prefer `THREE.AgXToneMapping` (gentler highlight roll-off, fewer hue shifts on saturated brand colours) or `NeutralToneMapping` for exact brand colours. With `EffectComposer`, apply tone mapping as the last effect instead ([[r3f-postprocessing-deterministic]]).
- Gradients on dark materials band: set `dithering` on large smooth-shaded materials, or add grain in post.
- Flat-shaded polyhedral imports (e.g. Sculta) need smoothed normals for curved parts ([[sculta-glb-to-r3f]]).

**Use when / Avoid when:** Any 3D object shot. Avoid `meshBasicMaterial`/`meshLambertMaterial` for hero objects; avoid presets fetched from CDN; avoid both renderer tone mapping and a ToneMapping effect at once (double tone mapping = flat, grey).

**Failure → Fix:**
- Black metal → env map missing → `<Environment files=…/>`.
- Plastic-looking everything → all roughness 0.5 → vary roughness per part (0.25 hero metal, 0.6 matte), add clearcoat where lacquered.
- Washed-out/grey image → double tone mapping or `linear`+manual sRGB conversion; keep one operator.
- Neon brand colour turns pastel → ACES desaturation; switch to AgX/Neutral or lower exposure (`gl={{toneMappingExposure: 0.9}}`).
- Floating object → add contact shadow / AO.

**Verifiable check:** Code: `<Environment` present with `files=` (local) in every PBR scene; no `preset=` in render code. Frames: hero-object luminance histogram has highlights (top 2 % pixels > 0.85) and deep shadows (bottom 5 % < 0.1) — a compressed histogram = flat lighting. Brand colour patch ΔE2000 < 5 vs spec when lit by Neutral tone mapping.

**Implementation:**
```tsx
import {ContactShadows, Environment, useGLTF} from '@react-three/drei';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

export const Product: React.FC = () => {
  const {scene} = useGLTF(staticFile('part.glb'));
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      <Environment files={staticFile('studio_2k.hdr')} environmentIntensity={0.6}
        environmentRotation={[0, (frame / fps) * 0.25, 0]} background={false} />
      <directionalLight position={[3, 4, 2]} intensity={3} color="#ffe2c4" />
      <directionalLight position={[-3, 2, -4]} intensity={2} color="#bfd6ff" />
      <primitive object={scene} />
      <ContactShadows position={[0, -0.5, 0]} opacity={0.5} blur={2.5} far={1.5} />
    </>
  );
};
// Canvas: <ThreeCanvas ... dpr={1} gl={{toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1}}>
```

**Related:** [[r3f-in-remotion-setup]] [[r3f-postprocessing-deterministic]] [[sculta-glb-to-r3f]] [[cheap-look-pitfalls]]
