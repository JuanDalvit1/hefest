---
id: style-clay-soft-3d
layer: 5-styles
tags: [style, clay, soft-3d, playful, friendly]
applies_to: [3d, 2d]
confidence: medium
sources: [three-physical-material, illusion-of-life, trend-roundups, valdez-mehrabian-1994]
---

# Style: clay / soft 3D

**Rule:** Soft 3D is **rounded geometry + matte materials + big soft light + springy squash and stretch**. Bevel radius is 10–25 % of the object size, roughness 0.6–0.9, metalness 0 and pastels at lightness 0.78–0.92. Motion uses ζ 0.45–0.6 springs (10–20 % overshoot) with volume-preserving squash and 3–5 f of anticipation.

**Why it works:** Rounded, matte, high-key forms read as safe and touchable, like toys and food, while sharp and glossy forms read as technical. Squash and stretch with volume conservation, one of the 12 principles, makes things feel soft and alive. The roundups describe stylised 3D replacing photorealism, in part because it hides render imperfections.

**Parameters:**

| Dimension | Value |
|---|---|
| Geometry | all edges bevelled/rounded: radius 10–25 % of the smallest dimension; capsules, rounded boxes, blobs; no edges < 2 % radius |
| Material | `MeshPhysicalMaterial` roughness 0.6–0.9, metalness 0, clearcoat 0–0.2, sheen 0.2–0.5 (soft felt-like falloff); optional subtle noise bump 0.02 |
| Lighting | 1 large soft key (area light ≥ 2× object size) + hemisphere fill (sky pastel / ground warm); AO strong (intensity 1–1.5); shadows soft, contact shadow under every object |
| Palette | 3–4 pastel hues, OKLCH L 0.78–0.92, chroma 0.06–0.12; 1 deeper accent L 0.6–0.7, chroma 0.15; bg one of the pastels, slightly darker (ΔL 0.05) |
| Enter | 300–600 ms → 9–18 f; spring ζ 0.5 k 200–300 |
| Anticipation | 3–5 f counter-move of 5–10 % before the main move |
| Squash & stretch | 8–15 % on landings / launches, sx·sy·sz ≈ 1 |
| Overshoot | 10–20 % on scale/position; rotations 5–10 % |
| Secondary motion | follow-through on appendages delayed 2–3 f |
| Stagger | 2–4 f |
| Shots | 1.2–2.5 s; cut rate 0.5–0.8 / s |
| Camera | energy 1–2; long lens FOV 20–35° (flattens, toy-like); slow orbit ≤ 6°/s; or isometric-like high angle 30–40° |
| Type | rounded sans 700–800, or 3D extruded letters with the same bevel and material |
| Bridges (ranked) | morph (blob → next object) · fragment & reassemble (pieces pop apart and rebuild) · rotate reveal · scene becomes object (whole diorama shrinks into a toy) |

**Use when / Avoid when:** Use for kids, consumer apps, fintech for beginners, food, onboarding, explainers, and "friendly, approachable, fun". Avoid for luxury, security and enterprise seriousness, where it reads as a toy, and for photographic product truth.

**Failure → Fix:**
- Glossy plastic look (roughness < 0.4) → roughness 0.7 and add sheen.
- Hard, dark shadows → bigger key light and a hemisphere fill. Shadow opacity ≤ 0.35.
- Squash without volume conservation, which feels like scaling, not squishing → sy = 1/sx² (3D) or 1/sx (2D).
- Saturated primaries → pastels at L ≥ 0.78, plus 1 deeper accent only.

**Verifiable check:** In the rendered frame, mean OKLCH L of objects is ≥ 0.75. No pixel with chroma > 0.18 outside the accent. On landings the squash product sx·sy is within 1 ± 0.05. All materials in the scene have roughness ≥ 0.5.

**Implementation:**
```tsx
import {RoundedBox} from '@react-three/drei';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const CLAY = {roughness: 0.75, metalness: 0, sheen: 0.35, sheenRoughness: 0.8, clearcoat: 0.05};
export const CLAY_SPRING = {mass: 1, stiffness: 240, damping: 16}; // zeta ~0.52, ~15 %

export const ClayBlock: React.FC<{color: string; at: number}> = ({color, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: CLAY_SPRING});
  const sy = 0.85 + 0.15 * s;            // squash recovers to 1
  const sxz = 1 / Math.sqrt(sy);         // volume preserved
  return (
    <RoundedBox args={[1, 1, 1]} radius={0.2} smoothness={6} scale={[sxz * s, sy * s, sxz * s]}>
      <meshPhysicalMaterial color={color} {...CLAY} />
    </RoundedBox>
  );
};
```

**Related:** [[style-isometric]] [[style-glass-3d]] [[spring-config-translation]]
