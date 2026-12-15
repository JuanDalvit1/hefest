---
id: sculta-glb-to-r3f
layer: 4-implementation
tags: [sculta, glb, r3f, remotion, pipeline, normals, pivots, materials]
applies_to: [3d, logo]
confidence: medium
sources: [sculta-skill, sculta-types, codrops-sculta, remotion-threecanvas-src, three-docs]
---

# Pipeline: Sculta → GLB → R3F inside Remotion (or HyperFrames)

**Rule:** Generate GLBs from Sculta at **build time** into `public/`, load them with `useGLTF(staticFile())`, address parts by node name, then upgrade the look in three.js (smooth normals where needed, environment lighting, physical materials, postprocessing) and animate each named node from the frame.

**Why it works:** Sculta produces clean, watertight, named, metre-scaled, Y-up glTF with linear-space PBR factors — exactly what GLTFLoader expects — but it ships no textures, no animation and only a CPU preview renderer. Keeping generation outside the render loop keeps renders deterministic and fast; keeping animation in R3F keeps everything a function of the frame.

**Parameters:**
1. **Generate** (build step or MCP): `sculta eval --strict --scene --out public/<name>.glb script.sculta`. One named Sculta part = one GLB node. Group hierarchy with `group("rig/lid")`, set rotation pivots with `pivot(...)` (scene topic) so hinges rotate about the right point.
2. **Scale/axes:** Sculta scripts are Z-up; GLB is Y-up in metres. A part modelled with `units("mm")` 40 mm wide arrives as 0.04 m → frame it by bounding box (`Box3().setFromObject`) rather than guessing camera distance; or model in metres at "camera scale" (1–2 m objects with 50 mm lens at 3–6 m).
3. **Load:** `const {nodes, materials, scene} = useGLTF(staticFile('hero.glb'))`; `nodes.mark`, `nodes.ring` etc. Clone (`scene.clone()` / `SkeletonUtils.clone`) if the same GLB is used twice.
4. **Normals:** Sculta is polyhedral; curved parts with low `segs` show facets. Fix at source (`segs=64–128`, `subsurf(1, crease=true)`, `smooth(angle=35)`) or in three: `toCreasedNormals(geometry, THREE.MathUtils.degToRad(30))` from `three/examples/jsm/utils/BufferGeometryUtils.js`.
5. **Materials upgrade:** GLB carries baseColor/metallic/roughness/emissive/transmission factors only. In R3F: add an `<Environment files>` (mandatory for metallic=1 parts), optionally replace with `MeshPhysicalMaterial` (clearcoat, sheen, iridescence), add roughness variation via a tiling noise texture for close-ups.
6. **Animate** nodes by name from frame (position/rotation/scale, emissive intensity for "power-on"), camera per [[r3f-deterministic-camera]], finishing per [[r3f-postprocessing-deterministic]].
7. **Morphing between Sculta shapes:** not supported by topology — use cuts/occlusion or the morph strategies in [[r3f-morph-targets]].

**Use when / Avoid when:** Any custom 3D object Hefest invents (logo marks, product stand-ins, kinetic sculptures, type). Avoid calling Sculta (CLI/WASM) during the Remotion render itself (adds non-frame work per worker); avoid re-generating per frame for "parametric animation" — instead export the extreme states as separate parts or animate with transforms/deformers in three.

**Failure → Fix:**
- Object tiny/huge or lying on its side → unit mismatch or Z-up assumption; fit by bounding box, rotate the group −90° on X only if you modelled "up" on Y in Sculta by mistake.
- Metal parts black → no environment.
- Hinge rotates around the part's centre → no pivot; wrap node in a `<group position={hinge}>` and offset the child by −hinge, or set `pivot` in Sculta.
- Same material for every copy → Sculta names materials by `mat("name")`; give distinct names per colour (`"tile_" + i`), else they merge.
- Translucent parts sorting wrong → `alpha` exports `alphaMode: BLEND`; set `depthWrite={false}` and render order, or use `transmission` instead.

**Verifiable check:** After load: assert `Object.keys(nodes)` contains every expected part name and that each is a `Mesh` (if the exporter wraps a part in a parent node — not documented either way — use its first mesh child; check once per Sculta version); `Box3` size within expected range (e.g. hero 0.5–2 m); every mesh with `metalness > 0.5` exists in a scene with `scene.environment !== null`. Render a still at the hero frame and compare against Sculta's `--render iso` preview for silhouette sanity.

**Implementation:**
```tsx
import {Environment, useGLTF} from '@react-three/drei';
import {useMemo} from 'react';
import {Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type GLTFResult = {nodes: Record<string, THREE.Mesh>; materials: Record<string, THREE.MeshStandardMaterial>};

export const ScultaHero: React.FC = () => {
  const {nodes} = useGLTF(staticFile('hero.glb')) as unknown as GLTFResult;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ringGeo = useMemo(() => toCreasedNormals(nodes.ring.geometry, THREE.MathUtils.degToRad(30)), [nodes]);

  const rise = spring({frame, fps, config: {mass: 1, stiffness: 180, damping: 21}});        // ζ≈0.78
  const glow = interpolate(frame, [18, 30], [0, 3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const ringMat = useMemo(() => (nodes.ring.material as THREE.MeshStandardMaterial).clone(), [nodes]);
  ringMat.emissiveIntensity = glow;

  return (
    <group rotation={[0, (frame / fps) * 0.3, 0]}>
      <Environment files={staticFile('studio_2k.hdr')} environmentIntensity={0.6} />
      <mesh geometry={nodes.base.geometry} material={nodes.base.material} />
      <mesh geometry={nodes.mark.geometry} material={nodes.mark.material} position={[0, (1 - rise) * -0.15, 0]} />
      <mesh geometry={ringGeo} material={ringMat} />
    </group>
  );
};
useGLTF.preload(staticFile('hero.glb'));
```

**Related:** [[sculta-modeling]] [[r3f-glb-materials-lights]] [[r3f-in-remotion-setup]] [[hyperframes-threejs]]
