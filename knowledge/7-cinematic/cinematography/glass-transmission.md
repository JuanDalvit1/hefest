---
id: glass-transmission
layer: 7-cinematic
tags: [materials, glass, transmission, refraction, ior, drei]
applies_to: [3d]
confidence: high
sources: [threejs-docs, drei-docs, physicallybased-info]
---

# Glass and transmissive materials

**Rule:** Glass only reads as glass when it has something to refract and reflect: give it a detailed/gradient background or objects behind it, an environment with strong rectangular highlights, a real IOR and thickness — and keep every time-based distortion at 0 (or frame-driven) for deterministic renders.

**Why it works:** Transparency alone looks like a ghosted plastic. The eye identifies glass by refraction (background bending at edges), Fresnel (edges reflect more, centre transmits), crisp highlight shapes, and tinted absorption in thick areas. Against a flat colour background, refraction is invisible and glass disappears.

**Parameters:**
- **IOR:** water 1.33, acrylic/PMMA 1.49, glass 1.5–1.52, crystal 1.6, sapphire 1.77, diamond 2.42.
- **three.js `MeshPhysicalMaterial`:** `transmission 1`, `thickness` ≈ actual object thickness in world units (0.1–2), `roughness` 0–0.08 clear / 0.2–0.5 frosted, `metalness 0`, `attenuationColor` (tint) + `attenuationDistance` 0.5–2× thickness (lower = deeper tint), `dispersion` 0.1–0.5 for subtle rainbow edges (three r163+), `specularIntensity 1`, `envMapIntensity` 1–2.
- **drei `MeshTransmissionMaterial`** (often better-looking and faster than MPM; defaults: transmission 1, thickness 0, roughness 0, samples 6, chromaticAberration 0.03, anisotropicBlur 0.1, distortion 0, distortionScale 0.5, temporalDistortion 0, backside false): premium clear glass → `thickness 0.3–1`, `ior 1.5`, `chromaticAberration 0.02–0.06`, `anisotropicBlur 0.05–0.2`, `samples 8–10` for final render, `resolution 1024+` (or full) when sharp, `resolution 32–256` when `roughness` > 0.2 (frosted looks fine at low res and is much cheaper), `backside` true + `backsideThickness` for thick solid shapes.
- `temporalDistortion` animates with the R3F clock → set 0 in Remotion; animate `distortion` from `useCurrentFrame()` if needed.
- Background must contain detail: gradients, bokeh lights, text or shapes behind the glass with ≥ 30% luminance contrast.
- Edge treatment: bevel 1–3%; Fresnel rim should be the brightest/darkest feature (dark backgrounds: bright rim; bright backgrounds: dark rim via dark lightformers/negative fill).

**Use when / Avoid when:** Premium tech, beauty, beverage, abstract "crystal" logos, glassmorphism in 3D. Avoid on flat solid backgrounds, for text that must be read through the glass (distortion kills legibility), and stacking > 3 transmissive layers (cost and confusion).

**Failure → Fix:**
- Glass invisible / grey blob → add background detail and env highlights; increase thickness.
- Looks like plastic → roughness too high or IOR 1.0; set 1.5, roughness ≤ 0.05.
- Rainbow everywhere → chromaticAberration ≤ 0.06, dispersion ≤ 0.5.
- Flickering refraction between frames → temporalDistortion > 0; set to 0.
- Slow renders → share `transmissionSampler` / lower resolution for frosted pieces.

**Verifiable check:** Code: transmissive materials have `ior` ∈ [1.3, 2.5], `thickness` > 0, `temporalDistortion` = 0. Frames: inside the glass mask, background features appear displaced relative to outside (edge offset > 2 px), and the outer 5% rim band has ≥ 1.2× contrast versus the centre.

**Implementation:**
```tsx
import {MeshTransmissionMaterial, RoundedBox} from '@react-three/drei';

export const GlassSlab: React.FC = () => (
  <RoundedBox args={[1.2, 1.8, 0.25]} radius={0.04} smoothness={6}>
    <MeshTransmissionMaterial
      transmission={1} thickness={0.5} ior={1.5} roughness={0.02}
      chromaticAberration={0.04} anisotropicBlur={0.1} distortion={0} temporalDistortion={0}
      samples={10} resolution={1024} backside backsideThickness={0.3}
      attenuationColor="#dff3ff" attenuationDistance={1.2}
    />
  </RoundedBox>
);
```

**Related:** [[pbr-material-ranges]] [[hdri-environment-lighting]] [[depth-of-field-rack-focus]]
