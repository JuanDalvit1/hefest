---
id: fail-flat-lighting-demo-3d
layer: 6-process-critique
tags: [failure, lighting, 3d, cinematography, materials, tonemapping]
applies_to: [3d]
confidence: high
sources: [threejs-docs, drei-docs, pmndrs-postprocessing, cinematography-lighting]
---

# Failure: flat lighting and the "three.js demo" look

**Rule:** No 3D shot ships with default lights or a static camera. Every shot uses an environment map (IBL) plus a key light with a ratio between 2:1 and 8:1, a rim light that separates the silhouette, a contact shadow or ambient occlusion, tone mapping (ACES Filmic or AgX), and a camera with a chosen focal length and an eased move.

**Why it works:** Form is read from light gradients: a lit side, a terminator and a shadow side. Ambient-only or hemisphere-only light flattens volume. With no rim, a dark object merges with a dark background. No reflections (no environment) makes PBR metals look black or plastic. The look of an unlit sRGB-clipped render with a fixed orbit camera is instantly recognizable as a demo.

**Parameters:**
- Environment: an HDRI or `<Environment preset="studio">` with intensity 0.6–1.2. For product shots, use custom lightformers (rect strips) to place long specular highlights.
- Key: a directional or spot light at 30–45° off camera axis and 20–40° above. Key:fill 2:1 (soft, friendly) up to 8:1 (dramatic).
- Rim: placed behind the subject, opposite the key, at 1.5–3× the key intensity on its edge. Its target is edge luma ≥ 1.5× the background.
- Grounding: `<ContactShadows opacity 0.4–0.7 blur 2–3>` or AO. Objects must never float unintentionally.
- Tone mapping: ACES Filmic or AgX, exposure 0.8–1.2. Output color space is sRGB. Never ship linear values without tone mapping.
- Lens: FOV for 9:16 product shots of 18–30° vertical (around 50–85 mm full-frame equivalent). Below 15° the shot flattens. Above 50° it distorts.
- Material: roughness never exactly 0 or 1. Use a roughness variation map or a clearcoat for premium surfaces.

**Use when / Avoid when:** Use for every 3D shot. Flat or toon looks are allowed only when the thesis declares a flat style. They must then be consistent: an unlit or toon material on everything, with a drawn rim.

**Failure → Fix:**
- `ambientLight` + a single `directionalLight` → `<Environment>` + key + rim + contact shadows.
- Black metal → add an environment map. Metals reflect, they are not lit.
- Washed-out highlights or clipped whites → enable tone mapping and lower exposure. Check that < 0.5% of pixels are clipped.
- Default 75° FOV with the camera orbiting at constant speed → 25° FOV and an eased push-in (from 1.0 to 0.85 of the distance over the shot).

**Verifiable check:**
- Code: the scene contains an environment, ≥ 2 lights with distinct positions, a tone-mapping setting other than none, a camera FOV ≠ 75 (the three.js example default), and camera position keyed over time.
- Frames: the hero mask's luma histogram spans ≥ 50% of the range. Edge luma contrast against the background is ≥ 1.5:1. Clipped highlights are < 0.5%.

**Implementation:**
```tsx
import { Environment, ContactShadows, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
<ThreeCanvas width={1080} height={1920} gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
  camera={{ fov: 24, position: [0, 0.4, 6] }}>
  <Environment resolution={256}>
    <Lightformer form="rect" intensity={4} position={[3, 2, 2]} scale={[1, 5, 1]} />   {/* key strip */}
    <Lightformer form="rect" intensity={8} position={[-2, 1, -4]} scale={[0.4, 6, 1]} /> {/* rim */}
  </Environment>
  <directionalLight position={[3, 4, 2]} intensity={1.2} castShadow />
  <ContactShadows position={[0, -1, 0]} opacity={0.55} blur={2.5} scale={6} />
  <Product />
</ThreeCanvas>
```

**Related:** [[product-hero-turntable-macro]] [[glow-bloom-done-right]] [[rubric-surface-criteria]]
