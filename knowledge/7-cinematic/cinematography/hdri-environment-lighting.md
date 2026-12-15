---
id: hdri-environment-lighting
layer: 7-cinematic
tags: [lighting, hdri, environment, ibl, lightformer, reflections, r3f]
applies_to: [3d]
confidence: high
sources: [drei-docs, threejs-docs, brown-cinematography, polyhaven]
---

# HDRI / environment lighting and Lightformers

**Rule:** Every PBR scene gets image-based lighting: a local HDRI (or a custom Lightformer "studio") provides fill and, above all, reflections; rotate it to place the main reflection highlight on the hero's form, and add analytic lights only for the key shadow and rim.

**Why it works:** Metals, glass and glossy plastics are seen almost entirely through what they reflect. With no environment, metal renders black and gloss looks like matte plastic — the "cheap CG" look. Large soft rectangles in the reflection (softboxes, strip lights) are what make product renders read as studio photography.

**Parameters:**
- drei `<Environment>`: `files` (.hdr/.exr/.jpg gainmap/.webp), `environmentIntensity` (default 1), `environmentRotation` (default 0), `background` (false | true | "only"), `backgroundBlurriness` (0–1, default 0), `backgroundIntensity` (default 1), `resolution` (256 default for children-based env), `frames`.
- `preset` values (apartment, city, dawn, forest, lobby, night, park, studio, sunset, warehouse) load from a CDN — the docs say not for production. Hefest bundles HDRIs locally (CC0 sources such as Poly Haven) at **1k–2k** for lighting only, **4k** only if visible as background.
- Intensity bands: env as fill under analytic key → **0.2–0.6**; env as the only light (product turntable) → **0.8–1.5**.
- Rotation: rotate in 15° steps (`environmentRotation={[0, θ, 0]}`) until the brightest reflection sits along the hero's main curvature, not on a flat face or the logo.
- Background: hide the HDRI (`background={false}`) for graphic backdrops; if shown, `backgroundBlurriness 0.05–0.3` so it reads as out-of-focus space and doesn't compete.
- **Lightformer studio** (`<Environment resolution={256}>` with `<Lightformer form="rect"|"ring"|"circle" intensity color scale position />` children): 1 large overhead rect (intensity 2–4), 2 vertical side strips (1–2, scale [0.3–0.5, 4–6]) for long edge highlights, optional ring (catchlight for round products). Static env: `frames={1}` (rendered once — fast, deterministic). Animated Lightformers (sweeping reflection): `frames={Infinity}` and drive positions from `useCurrentFrame()`.
- Sweeping highlight move: a strip lightformer travelling across the product over 1–2 s is a premium reveal grammar.

**Use when / Avoid when:** Always for PBR/glossy/metal/glass. Avoid HDRIs with recognisable locations visible in reflections of hero products (looks like a stock render) — prefer Lightformer studios; avoid colourful sunset HDRIs unless the grade is warm (colour clash with the palette).

**Failure → Fix:**
- Metal looks black → no environment; add one.
- Reflections look like a random room → replace with Lightformer studio or a neutral studio HDRI, blur ≥ 0.
- Lighting pops in after first frames → HDRI loaded asynchronously; load inside Suspense within the canvas and check the first rendered frame is lit (use `delayRender` for manual loads).
- Over-bright, washed specular everywhere → lower `environmentIntensity`, raise roughness.

**Verifiable check:** Code: an `<Environment>` (or `scene.environment`) exists whenever a `MeshStandard/PhysicalMaterial` with metalness > 0.5 or roughness < 0.3 exists; no `preset` in production code. Frames: the hero shows at least one continuous highlight band ≥ 5% of its length on glossy/metal surfaces.

**Implementation:**
```tsx
import {Environment, Lightformer} from '@react-three/drei';
import {useCurrentFrame, interpolate, Easing} from 'remotion';

export const StudioEnv: React.FC<{sweep?: boolean}> = ({sweep = false}) => {
  const f = useCurrentFrame();
  const x = sweep ? interpolate(f, [0, 45], [-6, 6], {easing: Easing.bezier(0.45, 0, 0.55, 1)}) : -4;
  return (
    <Environment resolution={256} frames={sweep ? Infinity : 1} environmentIntensity={1}>
      <Lightformer form="rect" intensity={3} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[6, 4, 1]} />
      <Lightformer form="rect" intensity={1.5} position={[x, 1, 2]} rotation-y={Math.PI / 2} scale={[0.4, 6, 1]} />
      <Lightformer form="rect" intensity={1} position={[4, 1, 1]} rotation-y={-Math.PI / 2} scale={[0.4, 6, 1]} />
      <Lightformer form="ring" intensity={0.8} position={[0, 0.5, 5]} scale={1.5} />
    </Environment>
  );
};
```

**Related:** [[three-point-lighting-ratios]] [[pbr-material-ranges]] [[glass-transmission]] [[tonemapping-choice]]
