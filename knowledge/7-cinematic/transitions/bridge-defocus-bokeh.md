---
id: bridge-defocus-bokeh
layer: 7-cinematic
tags: [transitions, focus, depth-of-field, bokeh, blur, object-reuse]
applies_to: [3d, 2d]
confidence: medium
sources: [backward-masking, hefest-derived]
---

# Bridge: defocus to bokeh (lights become the next scene's elements)

**Rule:** Rack focus out of shot A until its bright points (lights, highlights, dots, particles) become soft bokeh discs. Swap the scene under maximum defocus, choosing B's bright elements at the same screen positions, sizes and colours. Then rack into focus on B. The bokeh discs are the shared objects. It is *not* a plain blur dissolve: the light positions must match.

**Why it works:** At maximum defocus all fine structure is gone. Only blobs of light remain (position, size, colour), and those are exactly what the bridge preserves. The eye sees the same field of lights before and after S, so the rack in feels like discovering what the lights "really are" (city lights → app notifications → stars).

**Parameters:**
- **Defocus ramp:** 6–10 frames out, 1–3 frame hold at max, 8–14 frames in. Ease-in going out, ease-out coming in. S is the middle of the hold.
- **Max blur:** circle of confusion 4–8% of frame width for highlights. 2D Gaussian σ ≈ 2–4% of width (60 px at 1080 is typical) for the whole layer.
- **Light matching:** ≥ 60% of the brightest ~8–20 points of A have a counterpart in B within 3% of frame width and ±30% size, with colour ΔE ≤ 15. Position B's lights from A's (design B's layout backwards from the bokeh map).
- **Luminance:** frame mean luminance change across S ≤ 10%.
- **Bokeh shape:** a disc (or the mother shape, e.g. a hexagonal or rounded-square aperture) consistent across A and B, which keeps brand shape language visible even in blur.
- **Zoom drift:** add a 2–4% scale push through the whole ramp to keep motion alive; with zero motion the defocus reads as a fade.

**Use when / Avoid when:** Use for night or tech moods, city → UI, sparkle → product, data points → star field, emotional or quiet beats where a hard energetic bridge would be wrong. Avoid it in fast, high-energy edits (too soft), with A or B lacking distinct bright points (it degenerates into a blur crossfade), and more than once per video.

**Failure → Fix:**
- Lights don't match positions, so the blobs jump at S. Derive B's light layout from A's bokeh positions.
- Just blurring the whole frame with no highlights is a template blur transition. Ensure bright points dominate (threshold + bloom), or pick another bridge.
- Blur too weak, so structure is still recognizable at S. Increase σ until no edges remain (edge energy < 10% of its in-focus value).

**Verifiable check:**
- At S, Laplacian-variance sharpness is ≤ 10% of the in-focus value at S−10.
- Detect blobs (local maxima above the 90th luminance percentile) in S−1 and S+1. At least 60% are matched within 3% width.
- Mean luminance difference ≤ 10%.
- Scale drift is present (≥ 2% over the bridge).

**Implementation:**
```tsx
// 2D: Gaussian blur + highlight boost; swap at max blur
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const Defocus: React.FC<{start: number; A: React.ReactNode; B: React.ReactNode}> = ({start, A, B}) => {
  const f = useCurrentFrame();
  const out = 8, hold = 2, inn = 12, S = start + out + 1;
  const sigma = interpolate(f, [start, start + out, start + out + hold, start + out + hold + inn], [0, 60, 60, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = interpolate(f, [start, start + out + hold + inn], [1, 1.04]);
  return (
    <AbsoluteFill style={{filter: `blur(${sigma}px) brightness(${1 + sigma / 300})`, transform: `scale(${scale})`}}>
      {f < S ? A : B}
    </AbsoluteFill>
  );
};
```
3D (R3F): `@react-three/postprocessing` `<DepthOfField focusDistance bokehScale>`. Animate focus away and bokehScale up (≈ 6–10), swap scene groups at max, then pull focus back. Bloom on emissive points ensures they read as bokeh.

**Related:** [[bridge-silhouette-match]] · [[motion-blur-at-swap]] · [[bridge-color-flood]]
