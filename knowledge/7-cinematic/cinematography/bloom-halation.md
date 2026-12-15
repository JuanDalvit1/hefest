---
id: bloom-halation
layer: 7-cinematic
tags: [finishing, bloom, glow, halation, hdr, postprocessing]
applies_to: [3d, 2d]
confidence: medium
sources: [react-postprocessing-docs, pmndrs-postprocessing, brown-cinematography]
---

# Bloom and halation with thresholds

**Rule:** Bloom only what is genuinely brighter than white (emissives, speculars, light sources) by thresholding in HDR before tone mapping at ≥ 1.0, keep the glowing area under ~5% of the frame, and use halation (a tight warm-red fringe around bright edges) as the "film" variant — never a global glow.

**Why it works:** Real lenses and eyes scatter very bright light into its surroundings, so a glow tells the brain "this is intensely bright" — which lets a display (max 100% white) suggest luminance beyond white. Halation comes from light bouncing back through film emulsion, red layer first, giving warm fringes. A low threshold makes everything glow: contrast collapses and the image looks hazy and cheap (the classic "2010 bloom" look).

**Parameters:**
- **3D bloom** (`<Bloom>` defaults: intensity 1, luminanceThreshold 0.9, luminanceSmoothing 0.025, mipmapBlur true, radius 0.85, levels 8):
  - subtle cinematic: `luminanceThreshold 1.0`, `luminanceSmoothing 0.1–0.3`, `intensity 0.3–0.8`, `mipmapBlur`, `radius 0.6–0.8`.
  - neon/glow style: threshold 1.0, intensity 1–2.5, radius 0.8–0.9; still only emissive objects glow.
  - Selective glow: give glowing materials HDR colours (`emissive` + `emissiveIntensity` 2–10) and `toneMapped={false}`; a threshold of 1 means nothing else glows.
  - Order: bloom before `<ToneMapping>` (HDR input), framebuffer `HalfFloatType` (composer default).
- **Coverage limit:** pixels above threshold ≤ 5% of frame (≤ 10% for neon styles).
- **Halation:** threshold highlights at ~0.85–0.95 (display) or ≥ 1.0 (HDR), blur radius 4–16 px at 1080 w (tighter than bloom), tint ≈ (1.0, 0.35, 0.15), add at 0.1–0.3 strength. Visible mainly on high-contrast edges (bright windows, rim lights, white type on black).
- **2D bloom:** duplicate only the bright layer (light shapes, neon type), `filter: blur(8–24px) brightness(1.2)`, `mix-blend-mode: screen`, opacity 0.3–0.6. Layered glow: two copies (blur 6 px @ 0.6, blur 30 px @ 0.25) reads more optical than one.
- Animate bloom intensity with light events (flash 2–4 frames on impacts, +50–100%), not continuously pulsing.

**Use when / Avoid when:** Emissive UI/screens in 3D, neon, light sources, sparkles, speculars on metal, night scenes. Avoid on white/light backgrounds (bloom over white = milky haze), on body text and small UI (soft illegible edges), on product shots where crisp silhouettes matter (threshold ≥ 1.2 or off).

**Failure → Fix:**
- Whole frame glows / hazy → threshold to 1.0 in HDR, check coverage ≤ 5%.
- Emissive object doesn't glow → `toneMapped={false}` and emissiveIntensity > 1.
- Blocky/blotchy glow → use `mipmapBlur`.
- Glow edges flicker on thin geometry → raise threshold, enable multisampling on composer, or add slight geometry thickness.

**Verifiable check:** Frames: fraction of pixels whose luminance is raised > 10% by bloom (bloom-on minus bloom-off diff) ≤ 5% of frame; text regions show 0 bloom contribution. Code: Bloom precedes ToneMapping in the composer; `luminanceThreshold ≥ 0.9` (HDR pipelines ≥ 1).

**Implementation:**
```tsx
import {EffectComposer, Bloom, ToneMapping} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';

export const Neon = () => (
  <mesh>
    <torusGeometry args={[1, 0.04, 16, 128]} />
    <meshStandardMaterial color="#000" emissive="#ff3d7f" emissiveIntensity={4} toneMapped={false} />
  </mesh>
);

export const BloomFinish = ({flash = 0}: {flash?: number}) => (
  <EffectComposer multisampling={4}>
    <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.6 * (1 + flash)} radius={0.75} />
    <ToneMapping mode={ToneMappingMode.AGX} />
  </EffectComposer>
);
```

**Related:** [[tonemapping-choice]] [[film-grain-sharpening]] [[volumetric-atmosphere]] [[finishing-stack-order]]
