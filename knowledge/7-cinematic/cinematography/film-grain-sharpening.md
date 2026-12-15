---
id: film-grain-sharpening
layer: 7-cinematic
tags: [finishing, grain, noise, dither, sharpening, banding]
applies_to: [3d, 2d]
confidence: medium
sources: [brown-cinematography, pmndrs-postprocessing, react-postprocessing-docs, mdn-feturbulence]
---

# Film grain (and dither) — and when to sharpen

**Rule:** Finish every piece with fine, frame-seeded, luminance-weighted grain as the very last pixel operation (after grade, before text/UI overlays) — dither-level (≈1%) always, filmic level (2–4%) when the style allows — and do not sharpen CG renders; sharpen only resized photo/video sources, lightly, before grain.

**Why it works:** Perfectly clean pixels and smooth gradients are a CG signature; grain adds organic micro-texture, masks banding in gradients (dithering 8-bit quantisation), and unifies assets from different sources under one "emulsion". Grain that changes every frame reads as film; static grain reads as a dirty screen. Sharpening CG adds halos (bright/dark outlines) — another digital tell — and amplifies grain/aliasing.

**Parameters:**
- **Amount** (std-dev of luminance noise, display space): dither 0.5–1% (≈ 1–3 sRGB levels) — always on gradients; subtle film 2–3%; visible film 3–5%; stylised/grungy 6–10%.
- **Social compression:** platforms re-encode; grain finer than ~1.5 px or stronger than ~4% turns into blocky shimmer and eats bitrate. For Reels/TikTok: size 1.5–2 px, amount 2–3%.
- **Size:** 1–2 px at 1080 width (feTurbulence `baseFrequency` ≈ 0.6–0.9 for 1–1.5 px grain).
- **Tonal response:** weight by `4·L·(1−L)` (peak in midtones, ~0 in pure black/white) — avoids grey veil on blacks.
- **Chroma:** mono grain, or chroma ≤ 20–25% of luma amplitude.
- **Temporal:** new pattern every frame, seeded by frame number (deterministic re-renders). Do not use time-uniform-driven noise (postprocessing's `<Noise>` advances its own time) unless you verify determinism.
- **Order:** after tone mapping, grade, LUT, vignette; after motion-blur accumulation; before HTML/text overlays (or apply to overlays at ≤ 50%).
- **Sharpening:** CG renders: none (use proper AA instead). Upscaled/downscaled footage or photos: unsharp mask radius 0.5–1 px, amount 20–40%, threshold 2–4 levels. Never > 60% (halos); never after grain.

**Use when / Avoid when:** Grain: 3D renders, photographic/editorial, warm/nostalgic looks, any large gradient (dither). Avoid filmic-level grain on flat-vector/UI-crisp brand styles (keep dither only), on tiny text, and stacked with heavy platform compression for long static shots (shimmer).

**Failure → Fix:**
- Banding in gradients → add 1% dither noise.
- Grain freezes → seed per frame.
- Grain lifts blacks / greys the image → midtone weighting, `soft-light`/overlay blend, amount ≤ 4%.
- Crunchy halos on edges → remove sharpening on CG.
- Grain disappears in 3D motion-blurred frames → grain was applied per sub-frame; apply after accumulation.

**Verifiable check:** Frames: high-pass residual std in flat midtone areas 1–4% (target band per style); consecutive frames' residuals uncorrelated (correlation < 0.2); no 8-bit banding steps (gradient histogram has no gaps > 2 levels). No edge overshoot halos > 8 levels on CG edges.

**Implementation:**
```tsx
// 2D (Remotion): frame-seeded SVG grain overlay
import {AbsoluteFill, useCurrentFrame} from 'remotion';
export const Grain: React.FC<{amount?: number; freq?: number}> = ({amount = 0.06, freq = 0.75}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: amount * 8, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g${f}`}>
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={f % 997} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f})`} />
      </svg>
    </AbsoluteFill>
  );
};
// soft-light at opacity ~0.4–0.5 ≈ 2–3% effective luminance noise; calibrate with the verifiable check.

// 3D: deterministic grain Effect (postprocessing)
import {Effect, BlendFunction} from 'postprocessing';
import {Uniform} from 'three';
const frag = /* glsl */`
uniform float uFrame; uniform float uAmount;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uFrame*0.6180339) * 43758.5453); }
void mainImage(const in vec4 c, const in vec2 uv, out vec4 o){
  float L = dot(c.rgb, vec3(0.2126,0.7152,0.0722));
  float n = (h(floor(uv*resolution/1.5)) - 0.5) * 2.0;      // ~1.5 px grain
  o = vec4(c.rgb + n * uAmount * 4.0*L*(1.0-L), c.a);
}`;
export class FrameGrain extends Effect {
  constructor(amount = 0.025) {
    super('FrameGrain', frag, {blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['uFrame', new Uniform(0)], ['uAmount', new Uniform(amount)]])});
  }
}
// in R3F: const fx = useMemo(() => new FrameGrain(), []); fx.uniforms.get('uFrame')!.value = frame; <primitive object={fx} />
```

**Related:** [[color-grading]] [[finishing-stack-order]] [[motion-blur-threejs]] [[bloom-halation]]
