---
id: instancing-cloners
layer: 3-techniques
tags: [3d, instancing, cloner, effector, field, performance]
applies_to: [3d]
confidence: high
sources: [threejs-docs, drei-docs, remotion-three, remotion-noise]
---

# Cloners and instancing (grids, rings, fields with effectors)

**Rule:** Repeat geometry with `InstancedMesh` (one draw call). Animate it like a mograph cloner: a layout (grid, radial, linear, along a curve) and an **effector** (a falloff field moving through the layout) that drives each instance's transform and color from its distance to the field, with a time offset per index. Never animate N separate meshes with N independent timelines.

**Why it works:** Cloner systems get their richness from one simple field rippling through many copies. That gives coherent, readable waves (a single idea) instead of noise. Instancing keeps thousands of copies cheap: one draw call, with matrices updated per frame.

**Parameters:**
- Counts: 100–20,000 instances at 1080×1920 in Remotion with no trouble for simple geometry. Beyond ~50k, move the logic into a vertex shader.
- Layouts: grid spacing 1.1–1.4 × the element size (gaps read as pattern). Radial: N = 12–48 per ring.
- Effector falloff: a smoothstep over a radius R of 15–35% of the layout extent. The field center moves on an eased path over 30–60 f. Per-instance response: `w = smoothstep(R, 0, dist)`. Apply as scale `1 + 0.6w`, y offset `0.5w`, rotation `w·90°`, color mixed to the accent by w.
- Time offset (step effector): `delay = index × 0.5–1.5 f`, or distance-based `delay = dist × k`, so a wave ripples outward from an origin. The ripple speed should look like 0.3–0.8 of the layout width per second.
- Noise effector: `noise3D(seed, x·0.3, z·0.3, f·0.02)` for an organic shimmer of amplitude 0.05–0.2 × size.
- Update: `setMatrixAt(i, m)` then `instanceMatrix.needsUpdate = true` every frame. Use `setColorAt` and `instanceColor.needsUpdate`. Compute everything from `frame` (deterministic).

**Use when / Avoid when:** Use for tech or data backgrounds, brand pattern worlds, assembling a shape from many pieces (fragment and reassemble), and audio-reactive grids on beats. Avoid fields where every instance moves at full amplitude all the time (wallpaper noise that steals hierarchy). Keep the lead element separate and brighter.

**Failure → Fix:**
- All clones animate identically and in sync → add a distance-based delay and an effector falloff.
- Random per-instance jitter → replace it with a noise effector at a low frequency.
- FPS or render time explodes with separate meshes → switch to InstancedMesh.
- Shading pops because instance normals were not updated after scaling → use uniform scale, or a material that handles instance matrices (built-in materials do).

**Verifiable check:**
- Code: repeated geometry > 20 copies uses `InstancedMesh`/`<Instances>`. No `useFrame`.
- Frames: the flow field across the clone area shows a spatially coherent wavefront (a flow-magnitude peak that moves across the frame) rather than uniform noise. The autocorrelation of flow magnitude between neighboring cells is ≥ 0.5.

**Implementation:**
```tsx
import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
const N = 24, S = 0.32, COUNT = N * N; const tmp = new THREE.Object3D(); const c = new THREE.Color();
export const ClonerGrid: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null!); const f = useCurrentFrame();
  const fx = interpolate(f, [0, 60], [-5, 5], { easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  useLayoutEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      const x = (i % N - N / 2) * S * 1.25, z = (Math.floor(i / N) - N / 2) * S * 1.25;
      const d = Math.hypot(x - fx, z); const w = THREE.MathUtils.smoothstep(2.2 - d, 0, 2.2);
      tmp.position.set(x, 0.5 * w, z); tmp.rotation.set(0, w * Math.PI / 2, 0); tmp.scale.setScalar(1 + 0.6 * w);
      tmp.updateMatrix(); ref.current.setMatrixAt(i, tmp.matrix);
      ref.current.setColorAt(i, c.set('#2B2F3A').lerp(new THREE.Color('#FF6A3D'), w));
    }
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [fx]);
  return <instancedMesh ref={ref} args={[undefined, undefined, COUNT]}><boxGeometry args={[S, S, S]} /><meshStandardMaterial /></instancedMesh>;
};
```

**Related:** [[particle-systems]] [[procedural-noise-motion]] [[product-hero-turntable-macro]]
