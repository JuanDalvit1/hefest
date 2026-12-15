---
id: fail-aliasing-jitter-banding
layer: 6-process-critique
tags: [failure, aliasing, jitter, banding, encoding, render-artifacts]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-docs, threejs-docs, ffmpeg-docs, x264-tuning, pmndrs-postprocessing]
---

# Failure: jittery/aliased edges, subpixel stepping, moiré and color banding

**Rule:** The final frames must show no stair-stepped edges, no shimmer on thin lines, no 1-px position stepping on slow moves, and no visible gradient bands. These are render and encode defects, and they fail the finishing criterion on their own.

**Why it works:** The eye is very sensitive to temporal artifacts. A static aliased edge is tolerable, but crawling on a moving edge is not. Banding appears because 8-bit output has 256 levels per channel, so a dark or wide gradient spans fewer levels than pixels. Platform re-encodes amplify both problems.

**Parameters:**
- **Subpixel jitter:** animate with `transform: translate3d()` and `scale`, never with `left`/`top` or integer-rounded values. In 3D, never round positions. Slow moves (< 1 px/f) are the most vulnerable.
- **Thin lines:** stroke width ≥ 1.5 px at the output resolution. Fine patterns (grids, stripes) need a spatial frequency below ~1/4 of the pixel frequency (a period ≥ 4 px), or they shimmer (moiré).
- **3D anti-aliasing:** `gl={{ antialias: true }}` plus a device pixel ratio of 2 (supersample), or SMAA/FXAA in post. Supersampling (render at 2×, downscale) is the most robust option for thin geometry.
- **Text:** avoid animating `font-size` (it causes per-frame hinting changes and jitter). Animate `scale` on a container. Avoid `will-change` rasterization blur on large scale-ups. Render text at its final size and scale down from > 1 if needed.
- **Banding:** add dither or grain of ±1–2 code values (0.4–0.8% amplitude) over gradients. Prefer 3-stop gradients over 2-stop gradients across large dark areas. In three.js use `dithering: true` on materials, or a HalfFloat render target with grain in post. Avoid gradients spanning < 20 code levels over > 600 px.
- **Encode:** H.264 at CRF 16–18 (Remotion's default CRF for H.264 is 18), `yuv420p`, BT.709 tagged. For grainy or gradient-heavy content, x264 `-tune grain` or a higher bitrate. Export at the platform's native resolution (1080×1920) so the platform does not rescale it.
- **Intermediate frames:** when Remotion renders JPEG intermediates, set `jpegQuality` to 90–100, or use PNG for gradient-critical pieces.

**Use when / Avoid when:** Use on every final render. It is especially critical for dark gradients, glows, thin line art, UI mockups with 1 px borders, and slow camera drifts.

**Failure → Fix:**
- Banded dark background → add a 0.5% noise dither plus grain, and re-encode with `-tune grain`.
- Crawling edges on a rotating 3D logo → DPR 2 or SMAA, plus a slightly rough bevel (a 0 bevel produces razor edges).
- Wobbling text on slow zoom → animate the container scale. Do not use font-size or letter-spacing as a zoom proxy.
- 1 px border flickering on a phone mockup → widen it to 2 px, or render the UI at 2× and downscale.

**Verifiable check:**
- Banding: in smooth regions (local variance low), compute the luma gradient histogram. Runs of identical values > 24 px wide, bounded by 1-level steps, mean bands. Flag any region with ≥ 3 such steps.
- Jitter: track a slow element's centroid. If the trajectory's second difference shows a sawtooth with ±1 px at integer steps → fail.
- Aliasing: on edges of fast-rotating objects, temporal high-frequency energy (frame diff in an edge mask) is more than 2× that of the AA reference render.
- Encode: `ffprobe` shows `pix_fmt=yuv420p`, `color_primaries=bt709`, and the correct size and fps.

**Implementation:**
```tsx
// gradient + dither (SVG) — breaks 8-bit bands
<svg width="1080" height="1920">
  <filter id="dither"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={frame} />
    <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.012 0" /></filter>
  <rect width="100%" height="100%" fill="url(#bg)" />
  <rect width="100%" height="100%" filter="url(#dither)" style={{ mixBlendMode: 'overlay' }} />
</svg>
```
```bash
npx remotion render Main out.mp4 --crf=17 --jpeg-quality=95 --color-space=bt709
```

**Related:** [[grain-texture-overlay]] [[fail-no-motion-blur]] [[rubric-surface-criteria]]
