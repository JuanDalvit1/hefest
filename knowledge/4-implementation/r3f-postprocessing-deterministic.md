---
id: r3f-postprocessing-deterministic
layer: 4-implementation
tags: [r3f, postprocessing, dof, bloom, grain, vignette, tonemapping, determinism, finishing]
applies_to: [3d]
confidence: medium
sources: [react-postprocessing, postprocessing-lib, remotion-threecanvas-src, hyperframes-skill]
---

# R3F: deterministic postprocessing (DoF, bloom, grain, vignette, tone mapping)

**Rule:** Finish 3D with `@react-three/postprocessing` in this order — `DepthOfField → Bloom → ToneMapping → custom frame-seeded Grain → Vignette` (+ `SMAA` if MSAA is off) — with every animated parameter driven by the frame, and **never** use the built-in `<Noise>` (or any effect that reads the composer's time) for frame-by-frame renders.

**Why it works:** Remotion draws each frame with `advance(performance.now())`, so the composer's `deltaTime` — which feeds postprocessing's accumulated `time` uniform — is wall-clock time between captures: different per frame, per worker, per re-render. Effects that use it (noise/grain, glitch, some animated effects) become non-reproducible. Static effects (DoF, bloom, vignette, tone mapping) are pure functions of the input image and are safe. A grain effect whose seed uniform is set from the frame number is both random-looking and reproducible.

**Parameters:**
- `EffectComposer`: `multisampling` default 4 (MSAA on the scene render; set 8 for thin geometry, 0 if using SMAA), `frameBufferType={THREE.HalfFloatType}` to reduce banding in bloom/dark gradients, `enableNormalPass` only if an effect needs normals (SSAO/N8AO).
- `DepthOfField` (current API, world units): `focusDistance` (default 3), `focusRange` (default 2), `bokehScale` (default 1), or `target={[x,y,z]}` to focus on a point. Old `focalLength`/`worldFocusDistance`/`worldFocusRange` are deprecated. Hero product: focusRange ≈ 0.5–1× object depth, bokehScale 2–4. Rack focus: interpolate `target` from object A to B over 12–20 f @30 with in-out ease.
- `Bloom`: `mipmapBlur`, `luminanceThreshold` 0.8–1.0 (only true highlights / emissive > 1), `intensity` 0.3–1.0, `luminanceSmoothing` 0.1–0.3. Bloom eats detail — keep it on the brightest points.
- `ToneMapping`: default mode AGX; `ToneMappingMode.ACES_FILMIC` alternative. When the composer tone-maps, the scene renders into a float target where renderer tone mapping isn't applied — so put tone mapping **in the effect chain**, once (inference from three's render-target behaviour; verify by A/B frame).
- Grain: amplitude 0.02–0.05 (≈ 5–13/255) in display space, re-seeded every frame (`uFrame = frame`); luminance-weighted (stronger in mids) reads filmic. This also dithers gradients.
- `Vignette`: `offset 0.3–0.5`, `darkness 0.4–0.7`; subtle (layer 7: "minimal dose").
- `ChromaticAberration` offset ≤ 0.0008–0.0015 at edges only; above that it reads as a filter.
- Clamp shader math that can divide by zero — one NaN pixel spreads to black through bloom's mip chain.

**Use when / Avoid when:** Every hero 3D shot. Avoid DoF on text-bearing UI planes (unreadable), avoid bloom threshold < 0.7 (milky image), avoid `<Noise>`, `<Glitch>` (random by time), `<SSAO>` with temporal settings, and `AccumulativeShadows` temporal mode in render.

**Failure → Fix:**
- Grain differs on re-render / frames shimmer at chunk boundaries → remove `<Noise>`, use the frame-seeded `Grain` below.
- Milky, low-contrast image → double tone mapping (renderer + effect) or bloom threshold too low.
- Bloom bands / blocky halos → `frameBufferType={HalfFloatType}`, `mipmapBlur`.
- Jaggies on edges after adding composer → composer bypasses canvas antialias; set `multisampling={8}` or add `<SMAA />`.
- Black frame mid-render → NaN in a shader; clamp.

**Verifiable check:** grep for `<Noise|<Glitch|clock|delta` inside effect code → zero. Render frame N twice (different concurrency) → identical hash. Frames: no pixel with value 0,0,0 across a whole region that should be lit (NaN check); highlight clipping (pixels at 255 in all channels) < 1 % of frame outside intentional bloom.

**Implementation:**
```tsx
import {Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {Effect, ToneMappingMode} from 'postprocessing';
import {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const grainFrag = /* glsl */ `
uniform float uFrame; uniform float uAmount;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  float n = hash(uv * 1024.0 + vec2(mod(uFrame, 97.0) * 13.1, mod(uFrame, 89.0) * 7.7)) - 0.5;
  float l = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  float w = 1.0 - abs(l - 0.5) * 1.2;            // stronger in mid-tones
  outputColor = vec4(inputColor.rgb + n * uAmount * w, inputColor.a);
}`;
class GrainEffect extends Effect {
  constructor() {
    super('GrainEffect', grainFrag, {
      uniforms: new Map<string, THREE.Uniform>([['uFrame', new THREE.Uniform(0)], ['uAmount', new THREE.Uniform(0.035)]]),
    });
  }
}
const Grain: React.FC<{frame: number; amount?: number}> = ({frame, amount = 0.035}) => {
  const effect = useMemo(() => new GrainEffect(), []);
  effect.uniforms.get('uFrame')!.value = frame;
  effect.uniforms.get('uAmount')!.value = amount;
  return <primitive object={effect} dispose={null} />;
};

export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const focusZ = interpolate(frame, [30, 48], [0, -1.2], {           // rack focus A -> B
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  return (
    <EffectComposer multisampling={8} frameBufferType={THREE.HalfFloatType}>
      <DepthOfField target={[0, 0, focusZ]} focusRange={0.8} bokehScale={3} />
      <Bloom mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.2} intensity={0.6} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Grain frame={frame} />
      <Vignette offset={0.35} darkness={0.55} />
    </EffectComposer>
  );
};
```

**Related:** [[r3f-in-remotion-setup]] [[r3f-glb-materials-lights]] [[cheap-look-pitfalls]] [[remotion-motion-blur]]
