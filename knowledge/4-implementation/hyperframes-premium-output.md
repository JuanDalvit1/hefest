---
id: hyperframes-premium-output
layer: 4-implementation
tags: [hyperframes, render, motion-blur, quality, supersampling, delivery]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [hyperframes-cli-skill, hyperframes-motion-blur, hyperframes-skill]
---

# HyperFrames: getting premium (non-"cheap") output

> **Canon override:** where this card disagrees with [Canon C5 — motion blur shutter](../CANON.md#c5--motion-blur-shutter), the canon wins.

**Rule:** Final HyperFrames renders use `--quality delivery`, root `data-fps` explicit, render-time motion blur on fast pieces (`data-motion-blur="on"`), supersampling (`--resolution`) only when text/edges must be razor-sharp, and `--docker` when byte-reproducibility across machines matters.

**Why it works:** The defaults (`looks` = CRF 16, no blur, 1× capture) are good drafts but leave three cheap tells: stepped fast motion (no shutter), soft-but-aliased edges on diagonals/thin type, and colour/edge drift between machines (Chrome version differences, which the pinned/Docker browser removes).

**Parameters:**
- Quality: `draft` (iterate) → `looks` (CRF 16, default) → `delivery` (= `high`, final). Override with `--crf 0–51` or `--video-bitrate` (mutually exclusive), `--max-bitrate` + `--buffer-size` to cap peaks for platforms.
- `--fps`: from root `data-fps`, else 30; 60 doubles render time. Cloud/Lambda accept 24/25/30/60 only.
- Motion blur (composition root attributes):
  - `data-motion-blur="on"`; `data-motion-blur-shutter` 0–720, **default 240** (Remotion's default is 180 — set 180 explicitly for parity or a filmic look; 360 strong; 720 "Strong" preset).
  - `data-motion-blur-samples` 2–64 (default ≥ 32 per mover, more for long smears).
  - `data-motion-blur-events="on"` when motion is set from a callback/`render(t)` (e.g. three.js) — otherwise blur can't see it.
  - Tier: `filter` (default; works over WebGL; spins/zooms only soften) vs `capture` (true streaks on rotation/zoom; loses content in front of movers, ignores blend modes, falls back to filter if a WebGL canvas is present).
  - Opt-out a subtree with `data-motion-blur="off"`. Off automatically for HDR renders.
  - Cost measured by HyperFrames: filter tier ≈ capture time on simple films, up to ~2.9× no-blur CPU on real 1080p films.
- Supersampling: `--resolution portrait-4k` (integer scale of the composition, not with `--hdr`) → crisp type and thin lines; downscale for delivery if the platform target is 1080×1920.
- `--chroma-subsampling 444` only for thin coloured text/UI masters viewed on desktop (many players can't decode it; social re-encodes to 4:2:0 anyway).
- `--format mov|webm` for alpha; `png-sequence` for compositing in another tool.
- Footage grades/grain/blur/vignette go through `npx hyperframes media-treatment`, not CSS filters.
- Vertical safe zone (checked by `check`: `outside_safe_zone`): y 288–1248 px, x 120–888 px on 1080×1920.

**Use when / Avoid when:** Every HyperFrames delivery. Avoid capture-tier blur with WebGL canvases, blend-mode-heavy looks, or content layered in front of movers.

**Failure → Fix:**
- Whips look stepped → `data-motion-blur="on"`, shutter 180–240.
- Spins/zooms only "soften" → `data-motion-blur-tier="capture"` if no WebGL in that composition; else add a directional blur keyed to velocity.
- three.js scene not blurred → `data-motion-blur-events="on"`.
- Output differs between machines → `--docker` (pinned Chrome).
- Banding in gradients → lower CRF (≤ 14), add grain, consider `--resolution` supersample then downscale.

**Verifiable check:** `npx hyperframes check --json` reports the blur tier actually used and flags "no movers"/capture fallback. Render summary line shows capture path and GPU mode (`software gpu` on a 3D piece = expect slowness/aliasing). `ffprobe` → h264, yuv420p, 1080×1920, intended fps.

**Implementation:**
```html
<div id="root" data-composition-id="main" data-start="0" data-duration="12"
     data-width="1080" data-height="1920" data-fps="30"
     data-motion-blur="on" data-motion-blur-shutter="180">
  <!-- scenes… ; a static logo plate can opt out: -->
  <div id="plate" data-motion-blur="off"></div>
</div>
```
```bash
npx hyperframes check --json
npx hyperframes render --quality draft                       # iterate
npx hyperframes render --fps 30 --quality delivery -o out/reel.mp4
npx hyperframes render --quality delivery --resolution portrait-4k -o out/reel_4k.mp4   # razor-sharp type master
npx hyperframes render --quality delivery --docker -o out/reel.mp4                       # reproducible
```

**Related:** [[hyperframes-timeline-seek]] [[remotion-render-social]] [[remotion-motion-blur]] [[cheap-look-pitfalls]]
