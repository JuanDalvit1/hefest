---
id: pbr-material-ranges
layer: 7-cinematic
tags: [materials, pbr, roughness, metalness, clearcoat, clay, toon, bevel]
applies_to: [3d]
confidence: high
sources: [filament-pbr, threejs-docs, drei-docs, physicallybased-info]
---

# PBR material ranges for premium motion (plus clay and toon looks)

**Rule:** Build materials from measured ranges — metalness exactly 0 or 1, roughness chosen per real-world finish, base colours inside physically plausible sRGB bands — and bevel every hard edge so it catches a highlight; for stylised looks, commit fully to clay or toon instead of half-way PBR.

**Why it works:** Physically based shading only looks "real" when inputs stay in physically possible ranges; out-of-range values (pure black/white albedo, metalness 0.5) produce materials that never existed and look plastic or dead. Perfectly sharp 90° edges never occur in manufactured objects; a 0.5–2% bevel creates the thin specular line that sells scale and quality.

**Parameters:**
- **Metalness:** 0 (dielectric) or 1 (metal). Intermediate only in masks/transitions (rust, dirt).
- **Base colour (sRGB 0–255):** dielectrics 50–240 (tolerant 30–240) — no pure black/white; metals 170–255 luminance. Reference metal colours in **linear** RGB (set via `color={[r,g,b]}`, which three.js treats as linear working space): gold (1.0, 0.766, 0.336), silver (0.972, 0.960, 0.915), aluminium (0.913, 0.922, 0.924), copper (0.955, 0.637, 0.538), iron (0.562, 0.565, 0.578).
- **Roughness by finish** (three.js perceptual roughness):

| Finish | Roughness | Extras |
|---|---|---|
| Chrome, polished metal | 0.05–0.15 | needs env map |
| Brushed metal | 0.3–0.5 | `anisotropy` 0.5–1 (MeshPhysicalMaterial) |
| Glossy plastic / lacquer | 0.15–0.3 | `clearcoat` 0.5–1 |
| Satin / soft-touch plastic | 0.4–0.6 | — |
| Matte plastic, rubber | 0.7–0.9 | — |
| Glazed ceramic | 0.1–0.2 | `clearcoat` 1, `clearcoatRoughness` 0.05 |
| Car paint | base 0.35–0.5, metal flakes | `clearcoat` 1, `clearcoatRoughness` 0.03–0.1 |
| Fabric / velvet | 0.8–1 | `sheen` 0.5–1, `sheenRoughness` 0.3–0.8, `sheenColor` lighter tint |
| Paper / clay | 0.85–1 | — |

- Avoid roughness < 0.05 (specular aliasing/fireflies; Filament clamps at ≈ 0.089).
- Specular reflectance for dielectrics ≈ 4% (IOR 1.5, three.js default); `specularIntensity` 0.3–1 for less shiny plastics.
- **Bevel:** edge radius 0.5–2% of object size (`RoundedBox radius`, or bevel in Sculta/GLB). Text extrusions: `bevelSize` 2–4% of font size, `bevelThickness` 2–5%, `bevelSegments` 3–5.
- Micro-surface variation: roughness map / noise ±0.05–0.1 breaks the "perfect CG" sheen (subtle, scale 5–20 cycles across object).
- **Clay look:** `MeshStandardMaterial` roughness 0.85–1, metalness 0, one pastel/neutral colour per object (sRGB 170–230), soft key + env, strong ambient occlusion (N8AO/SSAO, radius ≈ 5–10% object size), no textures.
- **Toon look:** `MeshToonMaterial` with a 3–5-step `gradientMap` (`NearestFilter`, no mipmaps), drei `<Outlines thickness={0.01–0.03} color>` (dark tint of fill colour, not pure black), no env reflections, flat background, no DoF/grain heavier than 2%.

**Use when / Avoid when:** PBR ranges for any realistic/premium 3D. Clay for friendly explainers and abstract tech. Toon for playful brands. Avoid mixing PBR glass/metal with toon objects in one frame (style break).

**Failure → Fix:**
- Plastic-looking metal → metalness 1, base colour ≥ 170, add environment.
- Dull "dead" render → roughness all at 0.5; differentiate finishes (glossy vs matte contrast ≥ 0.4 between materials).
- CG-sharp edges → bevel 1%.
- Toon with banding gradients → gradientMap with NearestFilter.

**Verifiable check:** Code lint: `metalness` ∈ {0,1} (± 0.05) unless masked; base colours within bands; roughness ≥ 0.05; meshes tagged hero have bevel/rounded geometry. Frames: hero shows highlight lines along edges (thin bright contour ≥ 1 px).

**Implementation:**
```tsx
import {RoundedBox} from '@react-three/drei';

export const Materials = {
  brushedAlu: <meshPhysicalMaterial color={[0.91, 0.92, 0.925]} metalness={1} roughness={0.38} anisotropy={0.8} />,
  glossyPlastic: <meshPhysicalMaterial color="#e8483c" metalness={0} roughness={0.22} clearcoat={0.8} clearcoatRoughness={0.06} />,
  softTouch: <meshStandardMaterial color="#2b2d31" metalness={0} roughness={0.55} />,
  clay: <meshStandardMaterial color="#d9cfc4" metalness={0} roughness={0.95} />,
};

export const HeroBox = () => (
  <RoundedBox args={[1, 1.6, 0.25]} radius={0.02} smoothness={5} castShadow>
    {Materials.brushedAlu}
  </RoundedBox>
);
```

**Related:** [[hdri-environment-lighting]] [[glass-transmission]] [[tonemapping-choice]] [[grounding-shadows]]
