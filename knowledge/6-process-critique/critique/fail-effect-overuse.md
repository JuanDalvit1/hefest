---
id: fail-effect-overuse
layer: 6-process-critique
tags: [failure, effects, glow, shake, chromatic-aberration, restraint]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [som-common-mistakes, pmndrs-postprocessing, cinematography-lighting, hefest-cinematic-layer]
---

# Failure: effect overuse (glow, shake, chromatic aberration, lens flares, glitch everywhere)

**Rule:** Each effect needs a motivation and a dose budget. At most two "loud" effects per piece (e.g. glow plus shake), each active at most 25% of the runtime. Finishing effects (grain, vignette, subtle aberration) stay below their perception thresholds.

**Why it works:** Effects add contrast and novelty. Applied constantly, they become the baseline: the viewer adapts, hierarchy flattens, and the piece reads as template-pack output. Effects also cost encoder bitrate. Social re-encodes crush heavy grain, glitch and shake into blocks.

**Parameters (dose ceilings):**
- Chromatic aberration: ≤ 2 px channel offset at 1080 w at the frame edges, 0 at the center. Allowed only as an impact accent for ≤ 6 f, or as a constant ≤ 0.6 px.
- Camera shake: only on impacts or bass hits. Amplitude 0.5–1.5% of the frame width, 6–12 f decay, noise-based rather than random-per-frame. No constant shake.
- Glow/bloom: only on emissive or hot elements ([[glow-bloom-done-right]]). Bloomed area ≤ 10% of the frame.
- Vignette: darkening ≤ 25% at the corners.
- Grain: 2–6% amplitude ([[grain-texture-overlay]]).
- Glitch/RGB split: ≤ 4 f per instance, ≤ 3 instances per 15 s, and only if the thesis is "digital/tech".
- Lens flares: only from a visible light source, aligned to the line through the frame center.
- Total budget check: if more than 3 post effects are active at the same frame (excluding grain, vignette and tone mapping), fail.

**Use when / Avoid when:** Use as an audit after the build. Exception: a thesis that explicitly declares a maximalist style (glitch-core) may raise the ceilings, but the raised ceilings are then written into `thesis.md` and applied consistently.

**Failure → Fix:**
- Glow on all text → glow only the one emissive accent. Text gets contrast from its background, not from a halo.
- Constant handheld shake "for energy" → remove it. Put energy into cuts on beats and into velocity peaks instead.
- RGB split on every transition → keep it on the single biggest hit.
- Lens flare in a scene with no light source → delete it.

**Verifiable check:**
- Code: a per-frame count of active effect layers. Shake amplitude over time is non-zero for no more than 25% of frames.
- Frames: R/B channel misalignment (cross-correlation offset) at the center is > 0.6 px when no impact is planned → fail. Bloom area = pixels above the bloom threshold that are not part of the emissive mask, as a fraction of the frame.

**Implementation:**
```ts
// impact shake driven by noise, decaying, gated by a hit list
import { noise2D } from '@remotion/noise';
export const shake = (f: number, hits: number[], w: number) => {
  const h = hits.filter(x => f >= x && f < x + 12).pop();
  if (h === undefined) return { x: 0, y: 0 };
  const a = 0.01 * w * Math.exp(-(f - h) / 4);
  return { x: a * noise2D('sx', f * 0.35, 0), y: a * noise2D('sy', 0, f * 0.35) };
};
```

**Related:** [[fail-inconsistent-motion-language]] [[glow-bloom-done-right]] [[grain-texture-overlay]]
