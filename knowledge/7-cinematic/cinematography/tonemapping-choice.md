---
id: tonemapping-choice
layer: 7-cinematic
tags: [finishing, tonemapping, aces, agx, neutral, color-science, threejs]
applies_to: [3d]
confidence: high
sources: [threejs-docs, khronos-pbr-neutral, blender-agx, aces-central, pmndrs-postprocessing, react-postprocessing-docs]
---

# Tone mapping: ACES vs AgX vs Neutral in three.js

**Rule:** Always tone-map HDR 3D renders and choose the operator by intent: **AgX** for cinematic scenes with bright lights and saturated highlights, **Neutral (Khronos PBR Neutral)** when brand/product colours must stay accurate, **ACES Filmic** only for deliberately punchy, contrasty looks where hue drift is acceptable; then do look/contrast in the grade, not by switching operators per shot.

**Why it works:** Lit scenes produce values far above 1.0; a tone mapper compresses them into display range. Clipping (no/linear tone mapping) produces flat, posterised highlights — a top "cheap CG" tell. Operators differ in how they handle saturated highlights: per-channel curves (ACES fit) push bright saturated colours toward other hues (blues drift purple, oranges to yellow) and clip to flat colour; AgX desaturates toward white smoothly (like film) with little hue skew; PBR Neutral leaves most base colours untouched and only compresses the top end.

**Parameters:**

| Operator | three.js constant / postprocessing mode | Look | Hue fidelity | Use for |
|---|---|---|---|---|
| AgX | `AgXToneMapping` / `ToneMappingMode.AGX` (pp default) | wide range, soft roll-off to white, low contrast/saturation out of the box | high | cinematic, emissive/neon, fire, glows, dark moody scenes |
| PBR Neutral | `NeutralToneMapping` / `ToneMappingMode.NEUTRAL` | colours ≈ as authored up to ~0.76, gentle highlight compression | highest (hue preserved by design) | product, e-commerce, brand colours, UI screens in 3D |
| ACES Filmic (fit) | `ACESFilmicToneMapping` / `ToneMappingMode.ACES_FILMIC` | punchy contrast, darker mids, crunchy saturated highlights | low on saturated brights | stylised high-contrast, sci-fi, when the palette is not brand-critical |
| Linear / none | `NoToneMapping` | clips | — | only for 2D-like unlit flat scenes, or when grading happens elsewhere |

- `toneMappingExposure`: 0.8–1.3; with AgX often 1.1–1.4 (it reads darker/flatter). Fix exposure before grading. Inside an EffectComposer, verify that `toneMappingExposure` still has an effect in your installed versions; if not, scale exposure via light/env intensity.
- After AgX, add contrast +5–15% and saturation +5–20% in the grade (similar intent to Blender's AgX "Punchy" look).
- **With `<EffectComposer>`** (react-postprocessing): the composer sets the renderer's tone mapping to `NoToneMapping` while mounted. You must add `<ToneMapping mode={…} />` yourself — place it after HDR effects (bloom, DoF) and before display-space effects (LUT, vignette, grain).
- Emissive screens/logos that must match an exact hex: material `toneMapped={false}`, emissive at 1.0, or choose Neutral.
- One operator per piece. Changing per shot breaks colour continuity.

**Use when / Avoid when:** Every PBR scene. Avoid ACES on brand-colour-critical work (saturated brand blue/red visibly shifts in highlights). Avoid tone mapping UI overlays and 2D text (render them outside the 3D composer).

**Failure → Fix:**
- Blown flat highlights, posterised edges → tone mapping missing (often because EffectComposer disabled it) → add `<ToneMapping>`.
- Brand red turns orange/yellow in lit areas → switch ACES → Neutral (or AgX), or reduce light intensity.
- AgX looks grey/washed → raise exposure 0.2–0.4 and add grade contrast/saturation, don't switch to ACES.
- Neon/emissive skews purple → AgX.

**Verifiable check:** Code: exactly one tone mapping stage active (renderer `toneMapping` ≠ None without composer, or `<ToneMapping>` inside composer). Frames: render a calibration plane with brand colours under the key light; ΔE2000 between authored and rendered colour (mid-exposure patch) ≤ 5 with Neutral, ≤ 10 otherwise; no region > 1% of frame with all channels at 255 except deliberate light sources.

**Implementation:**
```tsx
import {EffectComposer, Bloom, ToneMapping} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';

// Without postprocessing: <ThreeCanvas gl={{toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.2}} ...>
export const HDRFinish: React.FC<{brandCritical?: boolean}> = ({brandCritical}) => (
  <EffectComposer multisampling={4}>
    <Bloom mipmapBlur luminanceThreshold={1} intensity={0.6} />
    <ToneMapping mode={brandCritical ? ToneMappingMode.NEUTRAL : ToneMappingMode.AGX} />
    {/* display-space effects after this: LUT, vignette, grain */}
  </EffectComposer>
);
```

**Related:** [[bloom-halation]] [[color-grading]] [[finishing-stack-order]] [[pbr-material-ranges]]
