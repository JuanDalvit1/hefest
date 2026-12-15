---
id: bridge-qa-gate
layer: 7-cinematic
tags: [transitions, qa, critique, verification, hard-cut-detection, render-audit]
applies_to: [2d, 3d, type, ui, logo]
confidence: medium
sources: [smith-henderson-2008, smith-santacreu-2017, hefest-derived]
---

# Bridge QA gate (detecting hard cuts and template transitions)

**Rule:** After render, audit every frame boundary. Any boundary with a large global image change that is not inside a declared bridge window is a hard cut and fails. Every declared bridge must pass its technique's checks plus the universal ones: shared object, speed at S, vector continuity, no crossfade signature, and audio.

**Why it works:** Invisible-cut quality can be measured. A hard cut shows up as a one-frame spike in global frame difference, and a crossfade shows up as a linear ramp of a two-image blend. Reuse bridges have a different signature: a tracked element persists while the rest changes. Automating this lets Hefest critique its own output instead of trusting the plan.

**Parameters** (8-bit luminance at 270×480 proxy resolution):
- **Hard-cut detector:** d(f) = mean |Y(f) − Y(f−1)|. Flag when d(f) > 4× the median of d over f−6…f+6 *and* d(f) > 18. Also compute colour-histogram (HSV, 32 bins) chi-square distance ≥ 0.5. Either flag outside a bridge window fails.
- **Crossfade detector:** inside a window of 4–20 frames, test whether frame f ≈ α·A_end + (1−α)·B_start with α monotonic (least-squares fit residual < 3% of the pixel range on ≥ 4 consecutive frames). Detection = a template dissolve, which fails.
- **Slide/wipe detector:** a straight boundary line (Hough line through the change mask covering > 60% of the frame dimension) translating at constant speed with the image on both sides undistorted. That is a template wipe and fails, unless the boundary is a declared occluder or flood edge.
- **Shared-object test:** the bridge record names the object. Its mask (from the alpha of its layer, exported as a matte pass) must be non-empty on every frame of the bridge window, except for occluder/flood bridges where the occluder or flood mask covers 100% on the gap frames.
- **Universal thresholds:** speed at S per bridge type ([[cut-on-peak-velocity]]); vector continuity ([[motion-vector-continuity]]); blur when required ([[motion-blur-at-swap]]); audio peak ±1 frame ([[bridge-sound-accent]]).
- **Frames to review visually** (contact sheet for the critic): S−6, S−3, S−1, S, S+1, S+3, S+6, S+10 for every bridge.
- **Silent-mode pass:** run the visual checks with audio muted and judge the contact sheet; bridges must read without sound.

**Use when / Avoid when:** Run on every render before delivery, and also on the animatic (with transform tracks instead of pixels). There are no exceptions. An intentional hard cut (a rare punctuation, such as a smash to black before a CTA) must be declared in the chain as `technique: 'declared-cut'` with a reason, and is limited to one per video.

**Failure → Fix:**
- Undeclared spike found → a missing bridge or a layer popping (an element appearing without animation). Add a bridge or an entrance.
- Crossfade signature inside a bridge → opacity used as the transition. Replace it with a geometric or occlusion mechanism.
- Shared-object mask empty on some frames → the object disappears mid-bridge. Keep it alive or declare an occluder.
- Passes the metrics but looks wrong on the contact sheet → trust the critic. Rework the composition at S (often a landing-zone mismatch).

**Verifiable check:** This card *is* the check. The gate output is a JSON report per bridge: `{id, S, speedOk, vectorOk, blurOk, sharedObjectOk, crossfade:false, audioOk, verdict}`, plus a list of undeclared spikes. Delivery requires all verdicts to pass and zero undeclared spikes.

**Implementation:**
```ts
// Node, after `npx remotion render` with --image-format=png --sequence (or frames via ffmpeg at 270x480 gray)
import sharp from 'sharp';

async function luma(path: string) {
  const {data} = await sharp(path).resize(270, 480).greyscale().raw().toBuffer({resolveWithObject: true});
  return data; // Uint8 buffer
}
export async function cutSpikes(frames: string[], bridges: {start: number; end: number}[]) {
  const d: number[] = [0];
  let prev = await luma(frames[0]);
  for (let i = 1; i < frames.length; i++) {
    const cur = await luma(frames[i]);
    let s = 0; for (let k = 0; k < cur.length; k++) s += Math.abs(cur[k] - prev[k]);
    d.push(s / cur.length); prev = cur;
  }
  const inBridge = (f: number) => bridges.some((b) => f >= b.start && f <= b.end);
  return d.flatMap((v, f) => {
    const win = d.slice(Math.max(0, f - 6), f + 7).sort((a, b) => a - b);
    const med = win[Math.floor(win.length / 2)];
    return v > 18 && v > 4 * med && !inBridge(f) ? [{frame: f, d: v}] : [];
  });
}
```

**Related:** [[transformation-chain]] · [[cut-on-peak-velocity]] · [[motion-vector-continuity]] · [[bridge-sound-accent]]
