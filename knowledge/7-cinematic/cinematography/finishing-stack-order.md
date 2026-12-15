---
id: finishing-stack-order
layer: 7-cinematic
tags: [finishing, pipeline, postprocessing, order, presets]
applies_to: [3d, 2d]
confidence: medium
sources: [react-postprocessing-docs, pmndrs-postprocessing, threejs-docs, remotion-docs, brown-cinematography]
---

# Finishing stack: order of operations and default presets

**Rule:** Apply finishing in a fixed physical order — scene-referred (HDR, linear) effects first, then tone mapping, then display-referred look effects, then grain, then text/UI — and pick one of three intensity presets for the whole piece; any effect out of order or out of preset must be justified in the shot spec.

**Why it works:** Optics happen before the sensor (blur, DoF, bloom operate on scene light); the sensor/film response is the tone curve; grading is done on the display image; grain is the medium's texture on top of everything. Wrong order produces classic artefacts: bloom after tonemapping (dull, grey glows), grain before motion blur (grain averaged away), LUT before tonemapping (clipped, wrong colours), vignette over captions (dirty text).

**Parameters:**

**Order (3D, inside `<EffectComposer>` unless noted):**
1. Scene render, linear HDR, HalfFloat (composer default) · sub-frame motion-blur / aperture accumulation if used ([[motion-blur-threejs]])
2. Ambient occlusion (N8AO/SSAO) — needs normal pass
3. Depth of field
4. Bloom (threshold ≥ 1)
5. **Tone mapping** (`<ToneMapping>`; composer disables renderer tone mapping)
6. Grade: BrightnessContrast / HueSaturation → LUT
7. Lens: chromatic aberration → vignette
8. Anti-aliasing (SMAA) if multisampling is 0
9. Grain (frame-seeded)
10. Outside the canvas (Remotion layers): HTML text, captions, UI, logos (optionally a light grain at ≤ 50%)

**2D (Remotion/HyperFrames):** content layers (with per-layer DoF blur) → motion blur wrapper → glow layers (screen) → global grade filter → vignette overlay → grain overlay → captions/CTA.

**Presets (whole piece):**

| Effect | Clean / UI-brand | Cinematic default | Moody / film |
|---|---|---|---|
| Shutter | 180° | 180° | 180–270° |
| DoF | off / very gentle | product f/2.8 feel | f/1.4–2 feel |
| Bloom | thr 1.2, int 0.2 | thr 1.0, int 0.5 | thr 1.0, int 0.8 |
| Tone map | Neutral | AgX | AgX (or ACES if non-brand) |
| Contrast | +3% | +8% | +12–15% |
| Black lift | 0 | 0.03 | 0.05 |
| Split-tone | 0 | 6% | 12% |
| CA (UV) | 0 | 0.0008 radial | 0.0012 radial |
| Vignette darkness | 0–0.15 | 0.3 | 0.5 |
| Grain | 0.8% (dither) | 2% | 3.5% |

- Render/encode: deliver H.264 at high quality (Remotion `crf` ≈ 16–18; lower = better) or ProRes/PNG intermediate, so platform re-encoding starts from a clean source.

**Use when / Avoid when:** Always — the preset is chosen at the start (style decision, layer 5). Mixing presets between shots is only allowed at an act/world change.

**Failure → Fix:** Grey glows → bloom moved after tone mapping; move before. Captions vignetted/grained heavily → render captions above finishing. Grain invisible in blurred frames → grain after accumulation. Colours wrong after LUT → LUT after tone mapping.

**Verifiable check:** Code: parse the composer children order and compare against the list; one tone-mapping stage; text components are siblings outside the `<ThreeCanvas>`. Frames: compare effect parameters to the selected preset row.

**Implementation:**
```tsx
import {EffectComposer, DepthOfField, Bloom, ToneMapping, BrightnessContrast, HueSaturation, ChromaticAberration, Vignette, SMAA} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {Vector2} from 'three';

export const CinematicFinish: React.FC<{grain: React.ReactNode}> = ({grain}) => (
  <EffectComposer multisampling={0}>
    <DepthOfField focusDistance={4} focusRange={1.5} bokehScale={2} resolutionScale={1} />
    <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.5} />
    <ToneMapping mode={ToneMappingMode.AGX} />
    <BrightnessContrast contrast={0.08} />
    <HueSaturation saturation={0.06} />
    <ChromaticAberration offset={new Vector2(0.0008, 0.0008)} radialModulation modulationOffset={0.3} />
    <Vignette offset={0.35} darkness={0.3} />
    <SMAA />
    {grain /* <primitive object={frameGrain} /> from film-grain-sharpening */}
  </EffectComposer>
);
```

**Related:** [[tonemapping-choice]] [[color-grading]] [[bloom-halation]] [[film-grain-sharpening]] [[lens-vignette-chromatic-aberration]] [[motion-blur-shutter-angle]]
