---
id: motion-vector-continuity
layer: 7-cinematic
tags: [transitions, invisible-cut, direction, velocity, screen-position, eye-trace]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [smith-santacreu-2017, murch-blink, tatler-center-bias, carmi-itti-2005, som-match-cuts, whip-pan-guides]
---

# Motion-vector continuity across the swap

> **Canon override:** where this card disagrees with [Canon C2 — bridge alignment tolerances](../../CANON.md#c2--bridge-alignment-tolerances-across-a-cut), the canon wins.

**Rule:** At the swap frame S, the incoming element continues the outgoing element's screen-space position, velocity vector (direction and magnitude), scale and rotation rate within fixed tolerances. If any one of these must break, break only one, and break it smoothly over at least 4 frames after S.

**Why it works:** The visual system extrapolates motion. When the post-S stream continues the pre-S trajectory, the new image is filed as "the same thing, still moving", and attention does not reorient. Smith & Martin-Portugues Santacreu (2017) found fewer reorienting saccades after intact match-action cuts. Murch ranks *eye-trace* (where the viewer's focus is and where it is going) as an editing criterion in its own right. Commentators argue it weighs more in fast, short-form edits than Murch's ~7% weighting suggests. Gaze already sits near frame center, slightly above (Tatler center bias). A bridge that lands there costs the viewer nothing.

**Parameters** (tolerances measured between frames S−1 and S+1; 1080×1920):
- **Position:** centroid delta ≤ 2% of frame diagonal (≤ 44 px). At 3–5% it reads as a jump. Above 5% you get a visible pop or apparent-motion jump.
- **Direction:** angle between velocity vectors ≤ 15°. Up to 30° is acceptable only if speed at S is ≥ 9% width/frame. Opposite directions (≥ 150°) are forbidden unless the bridge is a deliberate bounce with an impact accent.
- **Speed magnitude:** ratio v(S+1)/v(S−1) ∈ [0.8, 1.25].
- **Scale:** ratio ∈ [0.9, 1.1]. A scale-through is the exception: there, log-scale speed must be continuous instead, |Δln s| ratio ∈ [0.8, 1.25].
- **Rotation rate:** same sign, magnitude ratio ∈ [0.75, 1.33].
- **Colour of the tracked element:** ΔE2000 ≤ 5 at S. Shift colour over the following ≥ 6 frames if B's colour differs.
- **Landing zone:** in 9:16, put S inside the central safe area: x 15–85%, y 25–70% (keeps it out of platform UI overlays). Default target is (50%, 42%).
- **Cross-shot direction grammar:** keep one dominant travel direction for a run of 2–4 bridges (for example, everything flows up and right). Reverse direction only at a section change (hook → problem → solution → CTA). Reversals become punctuation, not noise.

**Use when / Avoid when:** Use on every bridge where an element exists on both sides of S. In pure color-flood or full-occluder bridges, the "element" is the flood edge or the occluder. Its vector is what must continue into the next shot's first motion. Avoid enforcing exact vector match on deliberate impact moments (a hit, a slam). There, a hard stop plus a sound accent is the intended punctuation, and the cut still needs a shared object.

**Failure → Fix:**
- A exits right, B enters from the left. The eye snaps across the frame and the cut is obvious. Make B enter from where A was heading (from the left edge only if A exits right *and* the camera is panning with it).
- A falls down, B rises up (vector reversal). Either add a bounce motivated by an impact sound, or flip B's entrance so it also travels down.
- B lands 10% off A's centroid (layout of the next shot not designed around the bridge). Lay out shot B starting from the landing position. The first frame of B is designed backwards from the last frame of A.
- Speeds match but scale jumps 1.4×. Interpolate scale across S, or swap at a scale where A's silhouette and B's silhouette are the same size.

**Verifiable check:** For each bridge, export the tracked element's transform per frame (x, y, scale, rotation) from both shot specs. Compute:
- `dPos = |c(S+1) − c(S−1) − 2·v̄|` against the diagonal
- `angle(v(S−1), v(S+1))`
- speed ratio, scale ratio, rotation ratio.

Fail if any value is outside tolerance. On rendered frames, segment the tracked element (alpha matte or color key), compute the centroid track, and run the same test.

**Implementation:**
```ts
type Xf = {x: number; y: number; s: number; r: number};
const v = (a: Xf, b: Xf) => ({dx: b.x - a.x, dy: b.y - a.y});
const ang = (p: {dx: number; dy: number}, q: {dx: number; dy: number}) =>
  (Math.acos((p.dx * q.dx + p.dy * q.dy) / (Math.hypot(p.dx, p.dy) * Math.hypot(q.dx, q.dy) + 1e-9)) * 180) / Math.PI;

export function vectorContinuity(a: Xf[], b: Xf[], diag: number) {
  // a: last 3 frames of outgoing (S-2,S-1,S) ; b: first 3 of incoming (S,S+1,S+2)
  const vin = v(a[1], a[2]), vout = v(b[0], b[1]);
  return {
    posOk: Math.hypot(b[0].x - a[2].x, b[0].y - a[2].y) <= 0.02 * diag,
    dirOk: ang(vin, vout) <= 15,
    speedOk: (() => { const r = Math.hypot(vout.dx, vout.dy) / (Math.hypot(vin.dx, vin.dy) + 1e-9); return r >= 0.8 && r <= 1.25; })(),
    scaleOk: b[0].s / a[2].s >= 0.9 && b[0].s / a[2].s <= 1.1,
  };
}
```
To guarantee continuity by construction, compute B's start transform *from* A's end transform: `B.start = A.at(S)`, `B.initialVelocity = A.velocityAt(S)`. Choose B's ease so that its starting slope × distance equals that velocity. Remotion's `spring()` has no initial-velocity input, so for B prefer an ease-out bezier, or drive both sides from one global progress value (see [[cut-on-peak-velocity]]). In R3F/three you can write your own damped spring that integrates from v0.

**Related:** [[cut-on-peak-velocity]] · [[bridge-silhouette-match]] · [[bridge-whip-pan-object]] · [[transformation-chain]]
