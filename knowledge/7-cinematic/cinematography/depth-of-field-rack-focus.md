---
id: depth-of-field-rack-focus
layer: 7-cinematic
tags: [lens, dof, depth-of-field, rack-focus, bokeh, postprocessing]
applies_to: [3d, 2.5d, 2d]
confidence: high
sources: [brown-cinematography, react-postprocessing-docs, pmndrs-postprocessing, asc-manual]
---

# Depth of field, bokeh and rack focus

**Rule:** Use shallow depth of field to enforce one focus per beat (staging): the subject is 100% sharp, everything at a different depth blurs in proportion to its distance from the focal plane; move attention between subjects with a rack focus that lands 2–4 frames *before* the beat it serves.

**Why it works:** The visual system goes to the sharpest, highest-contrast region first, so blur is a hierarchy tool. Graded blur by depth (not uniform blur) is also a depth cue that makes CG feel photographed. A rack focus is a cut without cutting: it moves the viewer's eye while keeping continuity.

**Parameters:**
- Physical reference (full-frame, circle of confusion c = 0.03 mm): total DoF ≈ `2·N·c·s² / f²` (s = focus distance ≫ f). 50 mm f/2 at 1 m ≈ 4.8 cm; 85 mm f/2 at 1 m ≈ 1.7 cm. Near the hyperfocal distance `H = f²/(N·c)` the approximation breaks; use near = `s·H/(H+s)`, far = `s·H/(H−s)` (35 mm f/8: H ≈ 5.1 m, focus 3 m → sharp from 1.9 m to 7.3 m). Real values are often too thin for motion design: subjects get partially soft.
- Director's mapping (what Hefest actually sets):

| Look | "f-stop feel" | `focusRange` (world units) | `bokehScale` |
|---|---|---|---|
| Deep / informational | f/8–f/16 | no DoF pass | — |
| Gentle separation (default 3D) | f/4–f/5.6 | 1.5–2.0 × subject depth | 1–2 |
| Product hero | f/2–f/2.8 | 0.8–1.2 × subject depth | 2–4 |
| Macro / dreamy | f/1.2–f/1.4 | 0.3–0.6 × subject depth (part of subject soft, intended) | 4–8 |

- R3F `@react-three/postprocessing` (current API): `focusDistance` and `focusRange` are **world units**; `target` (Vector3) overrides `focusDistance`; `bokehScale` default 1; `resolutionScale` default 0.5 (use 0.75–1 for final render). `focalLength`, `worldFocusDistance`, `worldFocusRange` are deprecated — in older versions `focusDistance` was a normalized 0–1 depth value, so check the installed version.
- Bokeh: only bright sources produce visible discs; give practicals/sparkles HDR emissive (`emissiveIntensity` 2–10, `toneMapped={false}`) and keep them out of focus.
- **Rack focus:** 12–24 frames (0.4–0.8 s) @30, `bezier(0.65, 0, 0.35, 1)`; interpolate focus *distance* (or `target` position), not blur amount. Optional 1–3% "focus breathing" scale change for realism. Finish the rack 2–4 frames before the beat/text it reveals.
- 2D equivalent: per-layer CSS `blur()` from [[parallax-depth-layering]]; rack = cross-interpolate blur of two layers (subject A 0 → 8–14 px, subject B 8–14 → 0 px) over the same 12–24 frames.
- Highest-quality option (static or slow scenes): accumulate 16–32 renders with the camera jittered on an aperture disc while looking at the focus point — physically correct bokeh and combines with motion-blur accumulation ([[motion-blur-threejs]]).

**Use when / Avoid when:** Use on 3D hero shots, product, any shot with ≥ 2 depth planes. Avoid on text/UI that must be read in full, on data viz, and on flat graphic styles. Do not blur the subject's important edges (logo, face) — if any part of the hero is soft, increase `focusRange`.

**Failure → Fix:**
- Everything uniformly blurry except a band → you used a constant blur, not depth-based; use the DoF pass.
- Halos around the in-focus subject against a blurred background → raise `resolutionScale` to 1, avoid extreme `bokehScale` (> 8), or render subject and BG separately and composite.
- Rack focus feels mechanical → use in-out ease and add 1–2 frames of overshoot past the target then settle (optional, "human puller").
- DoF pass on a 2D overlay text → place text in a separate un-postprocessed layer.

**Verifiable check:** Frames: Laplacian variance (sharpness) inside the hero mask ≥ 3× that of background regions on DoF shots; during racks, sharpness maxima migrate from A to B and settle ≥ 2 frames before the cue. Code: `focusDistance`/`target` is animated, not `bokehScale`.

**Implementation:**
```tsx
import {EffectComposer, DepthOfField} from '@react-three/postprocessing';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import * as THREE from 'three';

export const RackFocusFX: React.FC<{a: THREE.Vector3; b: THREE.Vector3; startFrame: number}> = ({a, b, startFrame}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [startFrame, startFrame + 18], [0, 1], {
    easing: Easing.bezier(0.65, 0, 0.35, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const target = new THREE.Vector3().lerpVectors(a, b, t);
  return (
    <EffectComposer multisampling={0}>
      <DepthOfField target={target} focusRange={0.6} bokehScale={3} resolutionScale={1} />
    </EffectComposer>
  );
};
```

**Related:** [[parallax-depth-layering]] [[focal-length-narrative]] [[lens-vignette-chromatic-aberration]] [[finishing-stack-order]]
