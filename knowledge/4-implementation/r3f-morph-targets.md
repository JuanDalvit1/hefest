---
id: r3f-morph-targets
layer: 4-implementation
tags: [r3f, threejs, morph-targets, blend-shapes, shape-keys, deformation]
applies_to: [3d, logo]
confidence: medium
sources: [three-docs, sculta-roadmap, codrops-sculta]
---

# R3F: morph targets (blend shapes) driven by frame

**Rule:** Animate shape change in 3D by writing `mesh.morphTargetInfluences[i]` from an eased frame interpolation (looked up by name through `morphTargetDictionary`); if the source tool cannot author morph targets (Sculta cannot), generate them in three.js from geometry with **identical vertex count and order**, or use a vertex-shader deformation instead.

**Why it works:** Morph targets blend per-vertex offsets on the GPU, so a squash, a logo "breath" or an A→B transformation stays one object with continuous shading — a 3D shape match cut. Influences are plain numbers, so they can be pure functions of the frame.

**Parameters:**
- Influence range 0–1 (values > 1 exaggerate; useful for 5–10 % overshoot on a spring).
- Squash & stretch preserve volume: if a "squash" target scales Y by s, it should scale X/Z by 1/√s; influence timing: anticipation 3–5 f, impact squash 2–3 f, recover with spring ζ 0.4–0.6 (playful) or 0.8 (premium).
- A→B morph: 10–20 f @30 with in-out ease; add slight rotation (5–15°) during the morph so the silhouette change reads as motion, not a dissolve.
- Normals: provide morph normals (`morphAttributes.normal`) or the shading will be wrong mid-morph; `morphTargetsRelative = true` when storing deltas.
- Sources of morph targets: GLB from a DCC with shape keys (Blender), or generated in code. Sculta: GLB **export** carries no morph targets/animation; its roadmap lists shape keys and rigging as out-of-core companion apps; GLB **import** into Sculta drops morph targets, skins and animations.
- Code-generated targets: base and target must have the same vertex count/topology — same Sculta script with different parameters does NOT guarantee that (booleans re-triangulate). Safe cases: `deform("bend"|"twist"|"taper", …)`-style variations computed in three.js on one base geometry, or procedural displacement.

**Use when / Avoid when:** Organic squash/stretch on a logo mark, product "breathing", shape transformations where both shapes share topology. Avoid for shapes with different topology (use cross-scale/occlusion cuts, or SDF/raymarched morph, or 2D flubber on a projected silhouette).

**Failure → Fix:**
- Morph produces spikes/explosions → vertex order mismatch; regenerate target from the same base geometry.
- Faceted lighting during morph → add morph normals or recompute normals per target.
- Influence animated in `useFrame` → move to render body from frame.
- Morph ignored on a material → three ≥ r133 handles morphs automatically; ensure the mesh is a `Mesh`/`SkinnedMesh` with `morphAttributes` on its geometry.

**Verifiable check:** `geometry.attributes.position.count === targetPositions.count / 3` asserted at build time. Frames: sample mid-morph (50 %) — no triangle whose screen-space area exceeds 5× its area at 0 % and 100 % (spike detector), silhouette continuous.

**Implementation:**
```tsx
import {useMemo} from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

// Build a volume-preserving "squash" target in code on a shared base geometry
const useSquashGeometry = (base: THREE.BufferGeometry, s = 0.7) =>
  useMemo(() => {
    const g = base.clone();
    const p = g.attributes.position as THREE.BufferAttribute;
    const out = new Float32Array(p.count * 3);
    const k = 1 / Math.sqrt(s);
    for (let i = 0; i < p.count; i++) {
      out[i * 3] = p.getX(i) * k - p.getX(i);         // relative deltas
      out[i * 3 + 1] = p.getY(i) * s - p.getY(i);
      out[i * 3 + 2] = p.getZ(i) * k - p.getZ(i);
    }
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(out, 3)];
    g.morphTargetsRelative = true;
    return g;
  }, [base, s]);

export const BouncyMark: React.FC<{base: THREE.BufferGeometry; hit: number}> = ({base, hit}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const geom = useSquashGeometry(base);
  const impact = interpolate(frame, [hit - 3, hit], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.84, 0)});
  const recover = spring({frame: frame - hit, fps, config: {mass: 1, stiffness: 200, damping: 14}});
  const influence = frame < hit ? impact : 1 - recover;   // squash in, spring back (ζ≈0.5 overshoot = stretch)
  return (
    <mesh geometry={geom} morphTargetInfluences={[influence]}>
      <meshStandardMaterial color="#ff5a1f" roughness={0.4} />
    </mesh>
  );
};
```

**Related:** [[sculta-glb-to-r3f]] [[remotion-spring-configs]] [[remotion-svg-paths-morph]]
