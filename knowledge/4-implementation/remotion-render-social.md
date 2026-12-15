---
id: remotion-render-social
layer: 4-implementation
tags: [remotion, render, codec, crf, pixel-format, color-space, social, delivery]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-cli-render, remotion-config, remotion-encoding, remotion-three, social-specs]
---

# Remotion: render settings for 9:16 social delivery

**Rule:** Master at 1080×1920, 30 fps (or 24 for a filmic piece), H.264, `yuv420p`, `bt709`, CRF 12–16 with `--x264-preset slow`, PNG frames when gradients/3D are present, and `--gl=angle` whenever WebGL is used.

**Why it works:** Every platform re-encodes the upload. A high-quality, correctly tagged 8-bit 4:2:0 H.264 master survives that second encode best; a low-bitrate or untagged master stacks compression artefacts and shifts colours (the "washed-out / blocky gradient" look). 4:2:0 is what platforms deliver anyway, so 4:4:4 or 10-bit masters gain nothing after upload and risk rejection.

**Parameters:**
- Size/fps: `width 1080, height 1920`, `fps 30` (24 only if the whole piece is designed for it; 60 for UI/scroll-heavy demos — doubles render time).
- Codec: `--codec=h264` (H.265 has very poor browser support; some guides report upload problems with HEVC on Instagram — keep H.264 for social). ProRes 4444 (`--codec=prores --prores-profile=4444`) only for an intermediate/alpha master.
- CRF (H.264 range 1–51, default 18; −6 ≈ 2× bitrate): 12–16 for masters with gradients, grain or 3D; 18 is acceptable for flat UI. Never `--video-bitrate` and `--crf` together; CRF disables hardware encoding.
- `--x264-preset=slow` (default `medium`): better quality per bit for the same CRF; `veryslow` gives diminishing returns.
- `--pixel-format=yuv420p` (explicit). `--color-space=bt709` (current default is `"default"`; becomes `bt709` in Remotion 5.0; real conversion since v4.0.83).
- `--image-format=png` for gradients, 3D, grain, thin coloured text (JPEG frames add a first generation of blocking before the encoder). Keep `jpeg` + `--jpeg-quality=95` only for speed-critical flat graphics.
- Audio: AAC (default in MP4), `--audio-bitrate=320k` (server default).
- Supersampling: `--scale=2` renders at 2× (output becomes 2160×3840) — use only when you then downscale with a high-quality filter for crisper edges/text; otherwise render 1× with proper antialiasing.
- WebGL (three.js, `@remotion/effects`): `Config.setChromiumOpenGlRenderer('angle')` in `remotion.config.ts` **and** `chromiumOptions: {gl: 'angle'}` in `renderMedia()` (config file does not apply to SSR). Lambda/Cloud Run default `swangle` (software).
- Safe zone for social UI overlays (1080×1920): keep words/product within y 288–1248 px, x 120–888 px (narrowing below y 840 for the right action rail). See layer 6.

**Use when / Avoid when:** Default for every Hefest social deliverable. Avoid H.265/AV1/VP9 for direct uploads; avoid 4:4:4 (`yuv444p`) except for screen-recording-like UI masters viewed on desktop.

**Failure → Fix:**
- Blocky gradients/grain after upload → CRF ≤ 14, PNG frames, add fine grain + dithering before encode ([[cheap-look-pitfalls]]).
- Colours shifted vs Studio → `--color-space=bt709` + PNG frames.
- 3D renders black/blank or very slow on server → `gl: 'angle'` (local GPU) or accept `swangle` and budget time.
- Upload rejected/re-encoded heavily → H.264 + AAC MP4, yuv420p, ≤ 60 fps.

**Verifiable check:** `ffprobe -v error -show_entries stream=codec_name,pix_fmt,color_space,color_primaries,color_transfer,width,height,r_frame_rate out.mp4` → `h264, yuv420p, bt709, 1080x1920, 30/1`. Average bitrate for a 1080×1920 master with motion: typically ≥ 8–15 Mb/s at CRF 14 (if far lower with grain present, CRF is too high).

**Implementation:**
```ts
// remotion.config.ts
import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(14);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setX264Preset('slow');
Config.setChromiumOpenGlRenderer('angle');
```
```bash
npx remotion render Reel out/reel.mp4 --codec=h264 --crf=14 --x264-preset=slow \
  --pixel-format=yuv420p --color-space=bt709 --image-format=png --gl=angle
# SSR: renderMedia({..., codec: 'h264', crf: 14, pixelFormat: 'yuv420p', colorSpace: 'bt709',
#   imageFormat: 'png', x264Preset: 'slow', chromiumOptions: {gl: 'angle'}})
```

**Related:** [[remotion-performance]] [[hyperframes-premium-output]] [[cheap-look-pitfalls]] [[r3f-in-remotion-setup]]
