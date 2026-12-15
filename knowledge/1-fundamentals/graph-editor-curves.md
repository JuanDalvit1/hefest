---
id: graph-editor-curves
layer: 1-fundamentals
tags: [graph-editor, velocity, curves, qa]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [survival-kit, m3-motion-android, easings-net, hefest-sim]
---

# Graph editor: value graph vs speed graph, and what a good curve looks like numerically

**Rule:** Audit every hero move on its speed (velocity) graph, not only its value graph: a good move has one clear
velocity peak, zero velocity at every rest, no discontinuities in velocity at keyframes, and a peak speed between
1.5× and 6× the average speed.

**Why it works:** The value graph (position vs time) hides problems — a tiny kink in it is a jump in speed, which the
eye sees as a hitch. The speed graph (derivative) makes acceleration explicit: rises are ease-in, falls are ease-out,
flat = constant velocity, spikes = pops. Animation software (After Effects, Blender, Maya) exposes both views; Hefest
must reason the same way in code by differentiating sampled values.

**Parameters:**
- Peak-to-average speed ratio (computed for library curves): linear 1.0; Material 2 standard 2.7; ease-in-out cubic
  2.9; M3 standard 4.0; quint-out 4.5; in-out quint 5.9; expo-out 6.2; M3 emphasized decelerate ~14 (at t=0).
  Target 1.5–6 for visible moves; > 6 only if the peak frame is blurred or hidden (cut, occlusion, opacity < 0.5).
- Peak location: entrance → peak in first 0–15% of duration; exit → last 85–100%; transfer → 15–50%
  (asymmetric, brake longer than launch) — symmetric 50% only for camera moves.
- Velocity continuity at multi-key moves: |v_out − v_in| at an intermediate key ≤ 10% of peak (otherwise a hitch).
  Exception: impacts (velocity reverses or zeroes in 1 frame by design).
- Rest: |v| < 0.5 px/frame for ≥ 2 frames at each declared hold start.
- Max on-screen speed without motion blur ≈ 4–5% of frame width per frame @30 (Hefest heuristic, low confidence;
  depends on object size and contrast); above this objects strobe (doubling). Add blur or hide that moment (layer 7).
- Overshoot visible in the value graph: express as % of travel and check against [[springs-character-presets]].
- Multiple properties of one object (x, y, scale, rotation) should peak within ±2 f of each other unless an
  intentional overlap is specified ([[principle-follow-through-overlap]]).

**Use when / Avoid when:** QA of hero moves, camera moves, and object-reuse transitions (where velocity must be
continuous across the cut). Skip for micro moves < 6 f.

**Failure → Fix:**
- Two-segment move with a velocity dip at the middle key → replace with one curve or match tangents (Catmull-Rom /
  single bezier through the key).
- Speed spike on frame 1 of an entrance with no blur → soften (quint-out) or add opacity/blur ramp.
- x and y animated with different curves → diagonal path bends unintentionally; share one progress `p` and map it.
- Peak speed ratio ~1 (flat) on a hero move → robotic; choose a library curve.

**Verifiable check:** Sample the centroid per frame from the render (or the computed transform). Compute v[i] =
|pos[i+1] − pos[i]|. Assert: one local maximum per move segment; v at declared rests < 0.5 px/f; peak/mean in
[1.5, 6] or peak frame flagged as blurred/hidden; no adjacent-frame velocity change > 40% of peak except at
declared impacts.

**Implementation:**
```ts
// Velocity audit over a computed track (works for Remotion values or R3F positions sampled per frame)
export const auditVelocity = (pos: number[], rests: number[] = []) => {
  const v = pos.slice(1).map((p, i) => Math.abs(p - pos[i]));
  const peak = Math.max(...v);
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const jumps = v.slice(1).map((x, i) => Math.abs(x - v[i]) / (peak || 1)).filter((r) => r > 0.4).length;
  return {
    peakToMean: peak / (mean || 1),
    peakFrame: v.indexOf(peak),
    restsOk: rests.every((f) => (v[f] ?? 0) < 0.5),
    hitches: jumps,
  };
};
```

**Related:** [[timing-vs-spacing]] [[easing-curve-library]] [[linear-ban-and-exceptions]] [[principle-arcs]]
