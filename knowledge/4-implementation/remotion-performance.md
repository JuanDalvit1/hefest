---
id: remotion-performance
layer: 4-implementation
tags: [remotion, performance, render-time, concurrency, premount, delayrender]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [remotion-config, remotion-cli-render, remotion-camera-motion-blur, remotion-sequencing, remotion-threecanvas-src]
---

# Remotion: render-time budget and the expensive things

**Rule:** Budget render cost per shot before adding finishing: cost ≈ (DOM/CSS paint) × (motion-blur samples) × (WebGL draws) × scale²; spend it on the 1–2 shots that carry the piece, not uniformly.

**Why it works:** Each frame is a full browser screenshot. Multipliers compound: an 8-sample `CameraMotionBlur` around a `ThreeCanvas` with postprocessing at `--scale=2` is ~32× a plain frame. Iteration speed is what lets Hefest run the quality-gate loop several times.

**Parameters:**
- `--concurrency`: start at 50 % of CPU threads for WebGL scenes (GPU is shared), up to 100 % for pure DOM. Percent syntax allowed (`--concurrency=50%`).
- Draft loop: `--scale=0.5 --image-format=jpeg --jpeg-quality=80 --crf=28`, or `--frames=0-89` for one shot; final pass with delivery settings ([[remotion-render-social]]).
- Stills for QA: `npx remotion render <id> out/frames --frames=0,30,90 --image-format=png` or `npx remotion still`.
- `premountFor` 1–2 s on every Sequence so asset loads overlap previous shots.
- Motion-blur samples 5–10 (6 default for Hefest); never wrap static layers.
- CSS: `filter: blur()` > ~20 px, `backdrop-filter`, big `box-shadow` blur and many stacked `mix-blend-mode` layers are slow in Chrome capture; precompute large blurs into images or use `@remotion/effects` (WebGL) where available.
- delayRender timeout default 30 000 ms per frame; heavy GLB/HDR first loads may need `--timeout=60000`.
- Precompute: simulations, path lengths, flubber interpolators, sorted particle arrays in `useMemo`/module scope keyed on props, never per frame.

**Use when / Avoid when:** Always when a piece takes > ~1 min per second of video. Avoid "optimising" by dropping determinism (e.g. caching values across frames in refs) — correctness first.

**Failure → Fix:**
- Render killed by timeout on frame 0 → asset loading not premounted or HDR too large; preload, raise `--timeout`, shrink HDR to 1k–2k.
- Render CPU-bound with idle GPU on 3D → ensure `--gl=angle`; check headless isn't using SwiftShader.
- Long renders from global motion blur → scope `CameraMotionBlur` to the moving subtree, lower samples.
- Memory blow-up with many `<Video>` → trim with `trimBefore/trimAfter`, premount only near use.

**Verifiable check:** Log `render time / video seconds` per run; flag > 60 s per video second on a workstation. In code: no `CameraMotionBlur` wrapping a subtree with zero animated props; every Sequence has `premountFor`.

**Implementation:**
```bash
# fast iteration on one shot
npx remotion render Reel out/draft.mp4 --frames=90-179 --scale=0.5 --image-format=jpeg --jpeg-quality=80 --crf=28 --concurrency=50%
# QA stills at cut points
npx remotion render Reel out/qa --frames=89,90,179,180 --image-format=png
```

**Related:** [[remotion-render-social]] [[remotion-motion-blur]] [[r3f-in-remotion-setup]]
