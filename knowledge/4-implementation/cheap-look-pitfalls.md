---
id: cheap-look-pitfalls
layer: 4-implementation
tags: [quality, determinism, aliasing, banding, dithering, grain, bitrate, color-space, finishing, qa]
applies_to: [2d, 3d, ui, type, logo]
confidence: medium
sources: [remotion-config, remotion-encoding, remotion-camera-motion-blur, remotion-skill, remotion-threecanvas-src, hyperframes-skill, hyperframes-cli-skill, react-postprocessing, r3f-canvas]
---

# Implementation pitfalls that make code-rendered motion look cheap — and the exact fixes

**Rule:** Before delivery, run this checklist; any hit is a gate failure routed to the listed fix: (1) non-determinism, (2) aliasing, (3) gradient banding, (4) low bitrate / wrong encode, (5) colour-space errors, (6) no temporal finish (blur/grain), (7) font/asset pop-in.

**Why it works:** "Cheap" is mostly a stack of small technical artefacts the eye reads as "digital/template" even when the direction is good: shimmering edges, stepped gradients, colour shifts, strobing motion, jittery re-renders. Each has a mechanical cause and fix.

**Parameters / catalogue:**

| # | Symptom | Cause | Fix (numbers) |
|---|---|---|---|
| 1 | Flicker, particles teleport, different output per render | `Math.random`, `Date.now`, CSS animations/transitions, `useFrame` delta, postprocessing `time`, `repeat:-1`, unseeded libs | `random(seed)`/`noise*D(seed)`; everything f(frame or t); frame-seeded grain; finite repeats ([[remotion-noise-seeded-randomness]], [[r3f-postprocessing-deterministic]]) |
| 2 | Crawling/shimmering edges, jaggy thin lines, sparkling specular | no MSAA in composer, thin geometry < 1 px, high-frequency textures, `dpr` mismatch | `EffectComposer multisampling={8}` or `SMAA`; lines ≥ 2 px at 1080 wide; mipmaps/anisotropy 8 on textures; render `--scale=2` (Remotion) / `--resolution portrait-4k` (HyperFrames) then downscale for razor type |
| 3 | Contour bands in dark gradients, vignettes, glows, fog | 8-bit quantisation + encoder; 8-bit render targets | Grain/dither 2–4 /255 minimum (0.02–0.05 amplitude in post) applied **after** tone mapping, before encode; `frameBufferType={HalfFloatType}`; `dithering` on large materials; avoid huge low-contrast gradients over ≥ 40 % of frame (add texture) |
| 4 | Blocky motion, smeared grain, mushy type after upload | CRF too high, JPEG frames, fast preset | H.264 CRF 12–16, `--x264-preset slow`, PNG frames; HyperFrames `--quality delivery`; avoid full-frame high-frequency noise > 5 % amplitude (eats bitrate after platform re-encode) |
| 5 | Washed out / oversaturated / hue shift vs preview | untagged or wrong matrix (bt601 vs bt709), double tone mapping, sRGB conversion twice, hex colours on `linear` canvas | `--color-space=bt709` + PNG; one tone-mapping stage; R3F defaults (sRGB out, ColorManagement on); AgX/Neutral for brand colours |
| 6 | "Video game capture" motion | no shutter, perfect edges, flat colour | motion blur 180° on movers ([[remotion-motion-blur]], [[hyperframes-premium-output]]); grain; subtle vignette (darkness 0.4–0.7); DoF on 3D hero |
| 7 | First frames of a shot in wrong font / missing model / white flash | assets not loaded before capture; inner `<Suspense>` fallback; CSS `@import` fonts | font loaders, `premountFor`, no inner Suspense fallbacks in ThreeCanvas, HyperFrames `buildReady` promises |
| 8 | Black frames in 3D with bloom | NaN pixel propagated through bloom mips | clamp divisions/normalisations in shaders |
| 9 | Seam pops between render chunks/workers | state carried across frames; noise seeded from page load | pure functions of time; seed `Math.random` during scene build (HyperFrames distributed) |

- Grain recipe (2D, Remotion): full-frame overlay of a pre-rendered grain tile (e.g. 256×256 PNG noise) offset per frame by `random(\`g${frame}\`)·256` px, `mix-blend-mode: overlay`, opacity 0.06–0.12; or `@remotion/effects` `noise()`/`vignette()`/`chromaticAberration()` on canvas-based layers (`<Solid>`, `<Video>`, `<HtmlInCanvas>`), WebGL2 → needs `--gl=angle`.
- Grain amount must be checked **after** a CRF-14 encode and again after a simulated platform re-encode (`ffmpeg -c:v libx264 -crf 23`): visible but not smeared.

**Use when / Avoid when:** Final QA of every render; also as a code review checklist before the first render. Avoid "fixing" cheapness with heavier effects (more bloom, more CA, more glitch) — those amplify it.

**Failure → Fix:** see table; additionally: chromatic aberration > ~0.0015 offset or glitch effects used as transitions → remove (reads as template filter).

**Verifiable check (automatable):**
- Code grep → zero: `Math.random(`, `Date.now(`, `transition:`, `animation:` (in Remotion), `repeat: -1`, `<Noise`, `useFrame(` with `delta`/`clock`, `preset=` on `<Environment`, `@remotion/transitions/(fade|slide|wipe|flip|clock-wipe)`.
- Determinism: render 3 sample frames twice with different concurrency/workers → identical hashes.
- Banding: on frames with gradients, count distinct luma values along a 300 px gradient line; adjacent steps of ≥ 3 code values across ≥ 20 px plateaus = banding.
- Aliasing: edge-detection energy difference between frame N and N+1 on a static shot > threshold = shimmer.
- Encode: `ffprobe` → h264, yuv420p, bt709, intended fps/size; bitrate sanity for CRF.

**Implementation:**
```tsx
// Frame-seeded film grain overlay for 2D Remotion pieces (dithers gradients, deterministic)
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.08}) => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`gx-${frame}`) * 256);
  const oy = Math.floor(random(`gy-${frame}`) * 256);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity, overflow: 'hidden'}}>
      <AbsoluteFill style={{
        top: -256, left: -256, right: -256, bottom: -256, backgroundImage: `url(${staticFile('grain-256.png')})`, backgroundRepeat: 'repeat',
        translate: `${-ox}px ${-oy}px`,
      }} />
      <Img src={staticFile('grain-256.png')} style={{display: 'none'}} />{/* ensures the tile is loaded before capture */}
    </AbsoluteFill>
  );
};
```
```bash
# simulate platform re-encode to check grain/banding survival
ffmpeg -i out/reel.mp4 -c:v libx264 -crf 23 -preset veryfast -pix_fmt yuv420p out/reel_platformsim.mp4
ffprobe -v error -show_entries stream=codec_name,pix_fmt,color_space,width,height,r_frame_rate,bit_rate out/reel.mp4
```

**Related:** [[remotion-render-social]] [[hyperframes-premium-output]] [[r3f-postprocessing-deterministic]] [[remotion-motion-blur]] [[remotion-noise-seeded-randomness]]
