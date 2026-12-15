---
id: glow-bloom-done-right
layer: 3-techniques
tags: [compositing, glow, bloom, hdr, emissive, tonemapping]
applies_to: [2d, 3d, logo, type]
confidence: high
sources: [react-postprocessing, pmndrs-postprocessing, threejs-docs, mdn-svg-filters]
---

# Glow done right (selective, HDR-driven bloom)

**Rule:** Glow comes only from things that are *meant* to be light sources (emissive accents, screens, sparks, the brand accent at its climax), via a high threshold on HDR values. Glow is never a blanket filter over the frame or over text. Build it with layered falloff: a tight core plus a wide, faint halo.

**Why it works:** Real glare comes from very bright sources scattering in the lens and the eye. Its falloff is roughly exponential, with a bright core and a wide, faint tail. A single Gaussian at one radius looks like a cheap outer-glow effect. Thresholded HDR bloom only affects values above display white, so mid-tones stay crisp and hierarchy is preserved: the glowing element becomes the brightest, and therefore the focal, point.

**Parameters:**
- **R3F postprocessing:** `<Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.02–0.1} intensity={0.6–1.5} radius={0.6–0.85}>`. The docs' default threshold is 0.9. Set it to ~1 so only HDR (> 1) values bloom.
- Glow sources: `emissive` color × `emissiveIntensity` 2–6, with `toneMapped={false}` on that material so its values exceed 1. Non-glowing materials stay below 1 and never bloom. For explicit control, use selective bloom (`<Selection>/<Select enabled>`).
- **2D (SVG/CSS) layered glow:** stack 3 blurs of the source: core 2–4 px at 90%, mid 10–16 px at 50%, halo 30–60 px at 20–30%. Blend with screen/add, and use a slightly more saturated hue for the halo.
- Coverage: bloomed area ≤ 10% of the frame (≤ 20% at a climax beat).
- Animate glow with a reason: a power-on ramp of intensity 0 → target over 8–14 f with ease-out, plus a 1–2 f overshoot flash (×1.3) on a beat. No constant pulsing faster than 1 Hz.
- Keep the core from clipping into a flat white blob: hue at 85–95% luminance, not 100%.
- Order: bloom before grain, and after tone mapping per the postprocessing pipeline (the EffectComposer handles this).

**Use when / Avoid when:** Use for neon or tech accents, sparks and particles, screens in dark scenes, the CTA button at its moment, and light sweeps. Avoid it on body text and on bright, light-background pieces (bloom washes out on white). Avoid it on more than one focal glow per beat.

**Failure → Fix:**
- Whole scene glowing (threshold 0 or 0.5) → threshold ~1 plus emissive `toneMapped={false}` on intended sources only.
- A plain red material doesn't glow at threshold 1 → it is not HDR. Use emissive intensity above 1.
- Fuzzy halo on all text → remove it. Gain contrast through the background.
- Glow edges band in dark scenes → add grain or dither after bloom, and use mipmapBlur (smoother, wider kernel).

**Verifiable check:**
- Code: Bloom `luminanceThreshold` ≥ 0.9. Glow sources are explicit (emissive with toneMapped false, or a Selection).
- Frames: bloomed pixels (luma lifted > 8% relative to a no-bloom render, or a halo around a max-luma core) are ≤ 10% of the frame. Halo radial falloff is monotonic with no ring banding.

**Implementation:**
```tsx
import { EffectComposer, Bloom, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
<mesh><torusGeometry args={[1, 0.04, 16, 128]} />
  <meshStandardMaterial color="#111" emissive="#FF6A3D" emissiveIntensity={4 * powerOn} toneMapped={false} /></mesh>
<EffectComposer>
  <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.05} intensity={1.1} radius={0.75} />
  <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.25} />
</EffectComposer>
```
```tsx
// 2D layered glow (attenuate halo/mid with feComponentTransfer funcA slope 0.25 / 0.5 before merging)
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="c" />
  <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="m" />
  <feGaussianBlur in="SourceGraphic" stdDeviation="45" result="h" />
  <feMerge><feMergeNode in="h" /><feMergeNode in="m" /><feMergeNode in="c" /><feMergeNode in="SourceGraphic" /></feMerge>
</filter>
```

**Related:** [[fail-effect-overuse]] [[grain-texture-overlay]] [[fail-flat-lighting-demo-3d]]
