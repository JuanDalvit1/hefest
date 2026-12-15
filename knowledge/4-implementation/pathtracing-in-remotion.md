---
id: pathtracing-in-remotion
layer: 4-implementation
tags: [3d, path-tracing, remotion, r3f, three-gpu-pathtracer, hero-shot, brand]
applies_to: [3d, logo]
confidence: medium
sources: [three-gpu-pathtracer, remotion-three]
---

# Path tracing hero 3D frame by frame in Remotion

**Rule:** Any 3D shot that carries a brand (logo, product hero) is path traced, not rasterized: accumulate N samples per frame with `three-gpu-pathtracer`'s WebGL engine inside `<ThreeCanvas>`, holding the frame with `delayRender` until the samples are done.

**Why it works:** Rasterized three.js has no global illumination: emissive parts do not light their surroundings, edges get no bounce light, reflections are screen-space or faked. That is exactly what separates a "demo" look from a brand render. In a path tracer the molten bar *is* the light: the steel next to it, the chamfers and the wet floor pick up its colour physically. Measured on forge-01: rasterized version judged "~5% of the style frame"; the path-traced one reaches the same light logic.

**Parameters:**
- Package: `three-gpu-pathtracer@0.0.28` (last version with `WebGLPathTracer`; 0.0.29+ is WebGPU-only). Needs `three-mesh-bvh >= 0.9.17` → add `"overrides": {"three-mesh-bvh": "0.10.1"}` because drei pins 0.8.x.
- Tracer setup: `renderDelay = 0`, `fadeDuration = 0`, `minSamples = 1`, `rasterizeScene = false`, `tiles.set(1, 1)`, `bounces 6`, `filterGlossyFactor 0.3–0.5` (kills fireflies from small hot emitters on rough metal), MIS on.
- Per frame: update camera matrices → first frame `setScene(scene, camera)`, later `updateCamera()` + `updateMaterials()` (texture offsets animate) → `reset()` → wait `isCompiling` → loop `renderSample()` until `samples ≥ N`, yielding every 4 samples.
- Take over R3F's render with an empty `useFrame(() => {}, 1)`, or R3F's raster render overwrites the traced image.
- Samples: 96 for look-dev, 160–256 for delivery at 1080×1920. Geometry must stay static (BVH is built once); animate camera, materials and lights only. Particles go in a 2D/raster layer instead.
- Lights supported: emissive meshes, RectAreaLight, SpotLight, PointLight, DirectionalLight. Volumetric haze: `FogVolumeMaterial` on a box (density 0.01–0.03; above that the whole frame turns to flat brown).
- Tone mapping: ACES Filmic for fire/molten (AgX desaturates hot emitters to pink-white).
- Do **not** use `@react-three/postprocessing`'s `<EffectComposer>` in Remotion captures: it produced black frames (only the last frame of a worker batch had an image). If bloom is needed on raster scenes, use three's own `EffectComposer` rendered in `useFrame(…, 1)` (`src/hefest/three-finishing.tsx`).

**Use when / Avoid when:** Use for every hero/brand 3D shot. Avoid for shots with heavy particle counts or deforming geometry (BVH rebuild per frame), and for quick look-dev (render a few frames at 64–96 samples first).

**Failure → Fix:**
- Black frames with postprocessing → drop pmndrs composer (see above).
- Frame is the raster image, not traced → missing priority-1 `useFrame` takeover.
- Emissive part clips to pink-white → AgX → ACES; lower `emissiveIntensity` (6–8) and make the texture's hottest value orange-yellow, not white.
- Brown fog everywhere → `FogVolumeMaterial` density too high.
- Faces of dark metal read pure black → add a dim, large front key area light high camera-left (intensity ~1–2); dark metal needs something to reflect.
- Grain on glossy floor → more samples or lower floor roughness variation.

**Verifiable check:** Code: no `EffectComposer` from `@react-three/postprocessing` in files that use `ThreeCanvas`; the tracer component exists and holds `delayRender` per frame. Frames: render the shot's key frame next to the style frame; hero object's luminance histogram has both a lit emitter (top 1% > 0.9) and readable steel (median of the upright faces > 0.04, not crushed to 0).

**Implementation:** `engine/src/hefest/pathtrace.tsx` (`<PathTrace frame samples />`) and `engine/src/pieces/forge-01/Scene3D.tsx`.

**Related:** [[r3f-in-remotion-setup]] [[r3f-postprocessing-deterministic]] [[sculta-glb-to-r3f]] [[cheap-look-pitfalls]]
