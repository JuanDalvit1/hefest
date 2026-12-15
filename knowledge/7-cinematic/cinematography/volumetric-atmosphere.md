---
id: volumetric-atmosphere
layer: 7-cinematic
tags: [lighting, volumetric, god-rays, fog, haze, atmosphere]
applies_to: [3d, 2d]
confidence: medium
sources: [brown-cinematography, drei-docs, react-postprocessing-docs, threejs-docs]
---

# Volumetrics, haze and atmosphere

**Rule:** Add atmosphere (haze/fog) to give light a visible body and depth, but keep it as a *gradient of contrast*, not a white wash: beams visible only where a strong light crosses a dark area, haze reducing far-plane contrast 15–40%, and the hero always in clearer air than the background.

**Why it works:** Particles in air scatter light, revealing beams (the light becomes a graphic shape) and lowering contrast with distance (aerial perspective, one of the strongest depth cues). Cinematographers use haze to make light "readable"; without it, 3D space is a vacuum where depth is ambiguous.

**Parameters:**
- **Fog (depth haze):** `scene.fog = new FogExp2(color, density)`; density so the background object sits at 30–60% fog: `density ≈ sqrt(−ln(1−p)) / distance` (p = fog fraction). E.g. BG at 20 units, 40% fog → ≈ 0.036. Fog colour = the background/sky colour (never pure grey on a coloured BG).
- **Volumetric cone (fake, cheap):** drei `<SpotLight>` cone mesh — `distance` 4–8, `angle` 0.15–0.4, `attenuation` 3–6, `anglePower` 4–6 (default 5), `opacity` 0.15–0.5; pass `depthBuffer` (from `useDepthBuffer`) for soft intersections with geometry. Pair with a real `spotLight` for actual illumination.
- **God rays (screen-space):** `<GodRays sun={ref}>` defaults samples 60, density 0.96, decay 0.9, weight 0.4, exposure 0.6, clampMax 1, blur true. For subtle: weight 0.2–0.35, exposure 0.3–0.5. The sun mesh must be transparent and not write depth. Only works when the source is in or near frame.
- **Beam visibility rule:** beams need contrast — background behind the beam ≤ 25% luminance; beam peak 1.5–3× background luminance; beam edge softness 10–30% of beam width.
- **Floating particles/dust:** 30–150 motes, size 1–3 px at 1080 w, opacity 0.2–0.6, velocity 0.2–1% of frame/sec with noise drift; brighter when inside the beam. Use as secondary action on holds.
- **2D:** beam = linear-gradient polygon, `mix-blend-mode: screen`, opacity 0.08–0.25, blurred 20–60 px; plus noise texture at 3–6% opacity animated slowly.

**Use when / Avoid when:** Dark/moody scenes, reveals ("light from above"), environments, product on dark stage. Avoid on bright high-key scenes (just lowers contrast and looks foggy/washed), on UI/text-heavy frames, and when haze covers the hero's edges (it kills the rim light).

**Failure → Fix:**
- Whole frame milky → lower fog density; hero must sit at < 10% fog.
- Beams invisible → background too bright; darken behind beam or raise opacity within the beam only.
- Cone looks like a solid plastic cone → lower opacity, increase attenuation, add depthBuffer.
- Static dust looks like dirt on the lens → animate with slow noise drift.

**Verifiable check:** Frames: contrast (p95−p5 luminance) of the far region is 15–40% lower than the hero region; mean luminance of the whole frame doesn't rise > 15% vs the no-haze render. Beam region luminance 1.5–3× its surroundings.

**Implementation:**
```tsx
import {SpotLight, useDepthBuffer} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import * as THREE from 'three';

export const HazeAndBeam: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const depthBuffer = useDepthBuffer({frames: 1});
  useLayoutEffect(() => { scene.fog = new THREE.FogExp2('#0b0f17', 0.036); return () => { scene.fog = null; }; }, [scene]);
  return (
    <SpotLight depthBuffer={depthBuffer} position={[0, 5, 0]} angle={0.3} distance={7}
      attenuation={5} anglePower={5} opacity={0.3} intensity={40} color="#ffe2c0" castShadow />
  );
};
```

**Related:** [[three-point-lighting-ratios]] [[color-temperature-motivated-light]] [[parallax-depth-layering]] [[bloom-halation]]
