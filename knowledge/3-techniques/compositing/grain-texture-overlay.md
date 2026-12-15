---
id: grain-texture-overlay
layer: 3-techniques
tags: [compositing, grain, noise, texture, finishing, dither]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [mdn-svg-filters, pmndrs-postprocessing, x264-tuning, hefest-cinematic-layer]
---

# Grain and texture overlays

**Rule:** Apply a fine, temporally varying grain over the final composite at low amplitude. It is luminance-weighted (strongest in midtones) and re-seeded every frame. Grain is finishing, not decoration. It should be felt rather than seen at phone viewing distance, and it must survive platform re-encoding.

**Why it works:** Grain breaks perfect digital flats and gradients. It reads as a captured image, it masks 8-bit banding through dithering, and it unifies elements rendered by different methods (vector, 3D, footage) into one surface. Static grain reads as dirt on the lens, so the per-frame seed matters. Too much grain is destroyed by the platform's encoder, which turns it into blocky mush and steals bitrate from the subject.

**Parameters:**
- Amplitude: 2–6% (luma ±5–15 code values on 8-bit). Clean, premium: 2–3%. Filmic, editorial: 4–6%. Above 8% it reads as a stylistic choice that must be declared in the thesis.
- Grain size: 1–1.6 px at 1080 w. SVG `feTurbulence type="fractalNoise" baseFrequency` 0.65–0.95, `numOctaves` 2–3.
- Temporal: new seed every frame (`seed={frame}`). At 24-fps-style "on twos" pieces, every 2 frames.
- Blend: overlay or soft-light at the amplitude above, grey-centered (0.5). Or postprocessing `<Noise premultiply opacity={0.15–0.35}>` with `BlendFunction.OVERLAY` or `SOFT_LIGHT`.
- Luma weighting: reduce grain in deep blacks and pure whites by 50%, so blacks stay clean.
- Paper/texture (static) overlays for print or collage looks: 3–8% opacity, multiply. Offset slowly (≤ 0.2 px/f) or hold them locked to the frame, and never re-randomize them per frame.
- Encode: x264 `-tune grain` and CRF 16–18. Preview a re-encode at ~6 Mbps H.264 to simulate the platform. If the grain turns into blocks, halve the amplitude.

**Use when / Avoid when:** Use on almost every piece as the last layer before the vignette and grade, and always over large gradients. Avoid it on the hold of tiny UI text (reduce to ≤ 2% there), and in theses declaring "clean digital / flat UI", where you use dither only (≤ 1%).

**Failure → Fix:**
- Static grain (same seed) → it looks like a dirty screen. Seed per frame.
- Heavy grain that becomes compression mush after upload → reduce amplitude, enlarge the grain slightly (1.4 px), use `-tune grain`.
- Grain applied per layer at different sizes → it reads as separate textures. Apply once, globally, at the top.
- Grain under motion blur → apply it after the blur, or blurred grain looks like smudge.

**Verifiable check:**
- Frames: in a static flat region, the high-pass residual standard deviation is 1.5–6% of the range. The temporal correlation of the residual between consecutive frames is < 0.3 (re-seeded).
- Re-encode test: SSIM of the grain region between the master and the 6 Mbps re-encode is ≥ 0.85.

**Implementation:**
```tsx
import { AbsoluteFill, useCurrentFrame } from 'remotion';
export const Grain: React.FC<{ amount?: number }> = ({ amount = 0.035 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <svg width="100%" height="100%">
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={f} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#g)" opacity={amount * 4} />
    </svg>
  </AbsoluteFill>;
};
// R3F: <EffectComposer><Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.25} /></EffectComposer>
```

**Related:** [[fail-aliasing-jitter-banding]] [[glow-bloom-done-right]] [[fail-effect-overuse]]
