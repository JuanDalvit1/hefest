---
id: lens-vignette-chromatic-aberration
layer: 7-cinematic
tags: [lens, vignette, chromatic-aberration, finishing, imperfection]
applies_to: [3d, 2d]
confidence: medium
sources: [react-postprocessing-docs, pmndrs-postprocessing, brown-cinematography]
---

# Vignette and chromatic aberration in minimal doses

**Rule:** Add lens imperfections only at sub-noticeable strength — a vignette that darkens corners 10–25% and radial chromatic aberration of ≤ 1–2 px at the corners and 0 px at the centre; if a viewer can name the effect, it is too strong.

**Why it works:** Real lenses fall off in brightness toward the edges and split colours slightly at the periphery. Perfectly uniform, perfectly registered images are a signature of CG. A mild vignette also pulls the eye toward the centre (staging). Heavy CA/vignette is a recognisable "filter" and reads as cheap.

**Parameters:**
- **Vignette** (`@react-three/postprocessing` `<Vignette offset darkness eskil />`, defaults offset 0.5, darkness 0.5):
  - subtle default: `offset 0.3–0.45`, `darkness 0.25–0.45` → corners −10 to −25% luminance.
  - moody/noir: `darkness 0.5–0.7`. Never > 0.8 (tunnel look).
  - 9:16: corners are far from the centre on the long axis; check the top/bottom bands don't darken captions/CTA (vignette applied before UI text, or keep darkness ≤ 0.35).
  - 2D: radial-gradient overlay, `transparent 55–65%` → `rgba(0,0,0,0.25–0.4)` at 100%, `mix-blend-mode: multiply`.
- **Chromatic aberration** (`<ChromaticAberration offset radialModulation modulationOffset />`, defaults offset [0.001, 0.0005], radialModulation false, modulationOffset 0.15):
  - set `radialModulation` **true**, `modulationOffset 0.2–0.4` (clean centre).
  - offset `[0.0006–0.0015, 0.0006–0.0015]` in UV. At 1080 px wide, 0.001 ≈ 1 px. Max for "clean premium": 0.0015 (~1.6 px). Glitch/impact accent only: 0.004–0.01 for 2–4 frames.
  - Animate CA up briefly (2–6 frames) on impacts/whips, then back to baseline.
- Order: CA and vignette after tonemapping/grade, before grain (see [[finishing-stack-order]]).

**Use when / Avoid when:** Vignette: almost always at subtle level for 3D and photographic 2D. CA: 3D/photographic looks, impacts. Avoid CA on small text, thin UI lines and flat-vector brand styles (fringes look like a compression bug); avoid vignette on pure-white "Apple-clean" product backgrounds (grey corners look dirty — use ≤ 0.15 or none).

**Failure → Fix:**
- Coloured fringes on centred text → radialModulation true, raise modulationOffset, or render text in an overlay layer after the effect.
- Visible dark ring → raise offset (softer falloff) and lower darkness.
- Vignette "pumping" between shots → keep the same values for the whole piece unless motivated.

**Verifiable check:** Frames: corner/centre luminance ratio between 0.75 and 0.92 (subtle) — flag < 0.6. CA: measure R/B channel edge offset at centre (must be ≤ 0.5 px) and at corners (≤ 2 px outside impact frames).

**Implementation:**
```tsx
import {EffectComposer, Vignette, ChromaticAberration} from '@react-three/postprocessing';
import {BlendFunction} from 'postprocessing';
import {Vector2} from 'three';
import {useCurrentFrame, interpolate} from 'remotion';

export const LensFX: React.FC<{hitFrame?: number}> = ({hitFrame = -100}) => {
  const f = useCurrentFrame();
  const kick = interpolate(f - hitFrame, [0, 1, 6], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ca = 0.0009 + kick * 0.004;
  return (
    <EffectComposer multisampling={0}>
      <ChromaticAberration offset={new Vector2(ca, ca)} radialModulation modulationOffset={0.3} blendFunction={BlendFunction.NORMAL} />
      <Vignette offset={0.35} darkness={0.35} eskil={false} />
    </EffectComposer>
  );
};
```

**Related:** [[depth-of-field-rack-focus]] [[film-grain-sharpening]] [[finishing-stack-order]]
