---
id: style-glass-3d
layer: 5-styles
tags: [style, glassmorphism, 3d, refraction, premium]
applies_to: [2d, 3d, ui]
confidence: medium
sources: [drei-transmission, three-physical-material, apple-hig-motion, trend-roundups]
---

# Style: glassmorphism / 3D glass

**Rule:** Glass only reads when there is **something colorful and moving behind it**. Place glass objects or panels over a saturated, slowly drifting gradient or shape field. Use slow, damped motion (ζ 0.8–0.9, 18–30 f) and a slow camera orbit, so refraction and highlights keep shifting.

**Why it works:** Transparency is perceived through distortion of what lies behind it (refraction, blur, chromatic fringes) and through specular edges. With a flat background the glass disappears. Slow movement keeps the refraction changing, which is the whole appeal, and fast moves smear it into noise. The 2025–26 "liquid glass" UI trend made this look familiar to audiences.

**Parameters:**

2D (CSS / Remotion):

| Property | Value |
|---|---|
| Backdrop blur | 16–40 px @1080 (24 px default) |
| Fill | white 8–20 % alpha (light) or black 20–35 % (dark) |
| Border | 1–1.5 px, white 25–45 % alpha; top-left brighter (gradient stroke 45 % → 10 %) |
| Inner highlight | 1 px inset top, white 30–50 %; plus a moving specular sweep, 15–25° angle, 18–24 f |
| Corner radius | 4–8 % of panel short side |
| Shadow | soft, 30–60 px blur, 10–20 % alpha, offset y 2–4 % of panel height |

3D (R3F, drei `MeshTransmissionMaterial`; defaults: transmission 1, thickness 0, roughness 0, chromaticAberration 0.03, anisotropicBlur 0.1, samples 6):

| Property | Value |
|---|---|
| thickness | 0.5–2.0 (scene units ≈ object radius 1) |
| roughness | 0.05–0.25 (frosted 0.3–0.5) |
| ior | 1.4–1.6 (glass 1.5) |
| chromaticAberration | 0.02–0.08 (above 0.1 = gimmicky) |
| distortion / temporalDistortion | 0.1–0.4 / 0.05–0.15 for “liquid” |
| samples / resolution | 6–10 / 512–1024 for final render |
| Environment | studio HDRI + 1–2 strip lights; rim highlight mandatory |

Motion:

| Dimension | Value |
|---|---|
| Enter | 600–1000 ms → 18–30 f; ease 0.16, 1, 0.3, 1 or spring ζ 0.85 k 80–120 |
| Overshoot | 0–3 % |
| Stagger | 4–6 f |
| Shots | 2–3 s; cut rate 0.35–0.5 / s |
| Background field | gradient blobs drift 1–3 % of frame per second, hue rotation ≤ 20° per shot |
| Camera | energy 1–2; orbit 3–8°/s around hero; FOV 30–40° |
| Palette | bg: 2–3 analogous saturated hues (chroma 0.15–0.25) on dark (L 0.12–0.2); glass itself is colorless |
| Type | geometric/grotesk 500–600; on glass panels white at 90–100 % with 0 tracking |
| Bridges (ranked) | scale-through (camera passes through the glass; its refraction becomes the next scene) · object as mask · rotate reveal (glass card flips) · morph |

**Use when / Avoid when:** Use for fintech cards, AI products, OS or app launches, crypto-adjacent visuals and "futuristic but soft". Avoid on flat white backgrounds, where the glass is invisible, on text-heavy shots (the blur behind lowers contrast), and in render-budget-limited 3D (transmission is expensive).

**Failure → Fix:**
- Glass over a flat background, so it is invisible → add a moving saturated field behind it.
- Text on glass failing contrast → raise the fill alpha to 25–35 % or add a 0.3 scrim. Contrast must be ≥ 4.5 : 1.
- Chromatic aberration > 0.1 giving a rainbow mess → 0.03–0.06.
- Fast whips on glass making refraction noise → stay at ≤ energy 2.

**Verifiable check:** Pixels behind the glass region have a luminance standard deviation > 0.08, so there is something to refract. Text contrast on glass is ≥ 4.5 : 1 in every frame. Glass movement speed is ≤ 4 % of frame width per frame.

**Implementation:**
```tsx
import {MeshTransmissionMaterial} from '@react-three/drei';

export const GLASS = {
  thickness: 1.2, roughness: 0.12, ior: 1.5, chromaticAberration: 0.05,
  anisotropicBlur: 0.2, distortion: 0.2, temporalDistortion: 0.08, samples: 8, resolution: 1024,
} as const;

export const GlassShape = () => (
  <mesh>
    <torusKnotGeometry args={[1, 0.35, 256, 48]} />
    <MeshTransmissionMaterial {...GLASS} />
  </mesh>
);

export const glassPanelCss: React.CSSProperties = {
  backdropFilter: 'blur(24px) saturate(140%)',
  background: 'rgba(255,255,255,0.12)',
  border: '1.5px solid rgba(255,255,255,0.35)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 24px 48px rgba(0,0,0,0.18)',
  borderRadius: 32,
};
```

**Related:** [[style-premium-tech-minimal]] [[style-liquid-blob]] [[style-clay-soft-3d]]
