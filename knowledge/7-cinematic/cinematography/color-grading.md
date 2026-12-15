---
id: color-grading
layer: 7-cinematic
tags: [finishing, color-grading, curves, split-toning, lut, contrast]
applies_to: [3d, 2d]
confidence: medium
sources: [brown-cinematography, pmndrs-postprocessing, react-postprocessing-docs, threejs-docs, van-hurkman-color-correction]
---

# Colour grading: contrast curve, split-toning, LUTs

**Rule:** Give every piece one global grade applied identically to all shots: a gentle S-curve with lifted (not crushed) blacks and rolled-off whites, a split-tone that pushes shadows and highlights toward the palette's two poles, and saturation controlled per range — authored once as a LUT or a small set of numeric parameters, never tweaked shot by shot without reason.

**Why it works:** Raw renders and flat vector colours have linear, "clinical" tonality. A grade imposes a consistent tonal and colour signature (the "look"), which the audience perceives as intention and cohesion. Split-toning separates planes by temperature (depth) and harmonises disparate assets into one palette.

**Parameters:**
- **Contrast S-curve (display space, 0–1):** points (0, 0.02–0.05) black lift · (0.25, 0.21–0.23) · (0.5, 0.5) · (0.75, 0.78–0.80) · (1, 0.96–0.98) white roll-off. Max slope at midtones 1.1–1.25. Never map 0→0 *and* steepen (crushed blacks = cheap).
- **Black point:** darkest pixels sRGB 8–20 (not 0) for a filmic look; true 0 only for graphic/flat styles.
- **Split-toning:** shadows hue 190–220° (teal/blue) or 260–280° (violet), highlights 30–45° (amber) — or palette-derived; strength 5–15% each; balance so midtones stay neutral (grey patch at 0.5 deviates ΔE < 3).
- **Saturation:** global −5 to +15%; reduce saturation in highlights (> 0.85) by 10–30% (film-like); protect skin hue (~20–40°) from shifts > 5°.
- **Palette discipline:** after grading, the 3–5 dominant hues in the frame cluster within ±15° of the palette's hues.
- **LUTs:** 33³ `.cube` is the standard size; apply in display space after tone mapping. three.js `LUTCubeLoader` (`three/examples/jsm/loaders/LUTCubeLoader.js`) → postprocessing `<LUT lut={texture3D} />`. Use creative LUTs at 40–80% mix (blend opacity), never 100% of an unknown LUT.
- **2D (Remotion/HTML):** CSS `filter: contrast(1.05–1.15) saturate(0.95–1.15)` for the curve, plus split-tone via full-frame colour layers in `mix-blend-mode: soft-light` at 4–10% opacity, or (preferred, exact) an SVG `feComponentTransfer` table per channel applied to the whole comp.
- Shot matching: mean luminance of consecutive shots in one scene within ±8%, white balance within ±200 K equivalent.

**Use when / Avoid when:** Every piece gets a grade (even "neutral" has curve + black lift). Avoid heavy grades on brand-colour-critical assets (UI screenshots, logos — exclude them or keep grade ≤ 5%), on data viz colour encodings, and avoid trendy teal/orange by default.

**Failure → Fix:**
- Crushed blacks / clipped whites → lift blacks to 0.03, roll whites to 0.97.
- Muddy midtones after LUT → reduce LUT mix to 50% and re-check exposure before LUT.
- Logo colour off → render logo/UI overlay after the grade.
- Shots don't match → grade is shot-specific; move to one global LUT + per-shot exposure only.

**Verifiable check:** Frames: histogram p1 ≥ sRGB 6 and p99 ≤ 250 (filmic looks); neutral grey reference patch ΔE < 3; dominant hues within ±15° of palette; consecutive shots mean luminance delta ≤ 8%. Code: grade parameters defined once at composition level.

**Implementation:**
```tsx
// 3D: LUT after tone mapping
import {EffectComposer, ToneMapping, LUT, BrightnessContrast, HueSaturation} from '@react-three/postprocessing';
import {LUTCubeLoader} from 'three/examples/jsm/loaders/LUTCubeLoader.js';
import {useLoader} from '@react-three/fiber';
import {ToneMappingMode} from 'postprocessing';

export const Grade3D = () => {
  const {texture3D} = useLoader(LUTCubeLoader, '/luts/hefest_warm_33.cube');
  return (
    <EffectComposer>
      <ToneMapping mode={ToneMappingMode.AGX} />
      <BrightnessContrast brightness={0} contrast={0.08} />
      <HueSaturation saturation={0.08} />
      <LUT lut={texture3D} />
    </EffectComposer>
  );
};

// 2D: exact S-curve + split-tone with SVG filter, applied to the whole composition
export const GradeFilter2D = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id="hefest-grade" colorInterpolationFilters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.035 0.22 0.5 0.79 0.975" />
        <feFuncG type="table" tableValues="0.03 0.215 0.5 0.785 0.97" />
        <feFuncB type="table" tableValues="0.05 0.235 0.5 0.775 0.955" />
      </feComponentTransfer>
    </filter>
  </svg>
);
// <AbsoluteFill style={{filter: 'url(#hefest-grade)'}}>…</AbsoluteFill>
// (B lifted in shadows, R/G slightly higher in highlights = cool shadows / warm highlights)
```

**Related:** [[tonemapping-choice]] [[film-grain-sharpening]] [[finishing-stack-order]] [[color-temperature-motivated-light]]
