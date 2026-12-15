---
id: cut-on-peak-velocity
layer: 7-cinematic
tags: [transitions, invisible-cut, timing, perception, swap-frame]
applies_to: [2d, 3d, type, ui]
confidence: medium   # perception data is high-confidence; the px/frame thresholds are derived heuristics
sources: [smith-henderson-2008, smith-santacreu-2017, shimamura-2014, smooth-pursuit, saccadic-suppression, som-match-cuts, som-six-transitions]
---

# Cut on peak velocity (the swap frame)

**Rule:** Every bridge has exactly one *swap frame* S, the frame where identity changes (A becomes B, old set replaced by new set). Put S on the fastest frame of the bridge motion, keep visible motion running for at least 8 frames after S, and never let the bridge motion stop within 2 frames on either side of S.

**Why it works:**
- *Edit blindness is real and measurable.* In feature films, viewers asked to spot cuts missed about 32% of match-action cuts (cut lands on the onset of an action). They missed about 9% of cuts between unrelated scenes (Smith & Henderson 2008). Matching motion across the cut roughly triples the miss rate.
- *Motion after the cut matters more than motion before it.* Removing post-cut motion made cuts easier to detect. Removing pre-cut motion had no significant effect (Smith & Martin-Portugues Santacreu 2017). Rule of thumb: the incoming object must already be moving on frame S+1.
- *Fast targets break pursuit.* Smooth pursuit holds up to roughly 30°/s. Faster targets force catch-up saccades, and vision is suppressed around a saccade: strong suppression about 40 ms after saccade onset, mostly recovered by about 65 ms. During a fast move the eye samples position, not detail, so a detail swap goes unseen.
- *Reorientation happens late.* After a cut, saccade frequency peaks 250–350 ms later (8–10 frames at 30 fps). Intact match-action cuts produced fewer of these reorienting saccades. The viewer's first "where am I?" look comes about 9 frames after S. By then the incoming object must sit where the gaze already is.
- *A short overlap reads as continuous.* An overlap of about 3 frames at 24 fps (about 125 ms) of repeated action across a match-action cut was judged continuous (Shimamura et al. 2014).

**Parameters** (1080×1920 frame; a phone at ~35 cm makes the frame width ≈ 11° of visual angle):
- **Untrackable speed at S** (derived from the 30°/s pursuit limit): ≥ 9% of frame width per frame at 30 fps (≈ 100 px/frame), or ≥ 4.5%/frame at 60 fps. For scale moves use log-speed: |Δln(scale)| ≥ 0.15 per frame at 30 fps (≈ 16% growth/frame). For rotation: ≥ 25°/frame at 30 fps on an object at least 30% of frame width.
- **Soft bridges** (morphs that should read as a transformation, not a disappearance) can run slower: 3–6% of width per frame. They hide the swap through shape continuity instead of speed.
- **Bridge length:** 8–18 frames at 30 fps (16–36 at 60). S sits at 45–55% of the bridge for symmetric eases. Use 35–45% when the outgoing half should feel like a wind-up and the incoming half like a long settle.
- **Ease:** one in-out curve spans the whole bridge, with peak velocity at S. Good shapes: `cubic-bezier(0.7, 0, 0.3, 1)` (peak at t≈0.5, roughly 2.5–3× the average speed) or an expo in-out. Do not ease each shot separately, because two eases meeting at S create a velocity dip exactly at the swap.
- **Post-S motion:** ≥ 8 frames of continued motion of the incoming object (cover the 8–10 frame reorientation window). Settle by S+10…S+16.
- **Overlap (match cut between two separately animated motions):** the outgoing motion stops at progress p and the incoming one starts at p + 1–3 frames of progress, never earlier than p. Example: a 12-frame action is cut at frame 6 of A and resumes at frame 7 of B.
- **Beat:** S lands on a music beat ±1 frame (at 120 BPM a beat is every 15 frames at 30 fps).

**Use when / Avoid when:** Use for every bridge. Fast swaps (whip, scale-through, color flood, pass-through) rely on speed. Shape morphs and silhouette matches rely on continuity, so lower the speed but still keep S at the velocity peak. Avoid putting S on a hold or at the start or end of an ease. That is exactly where the eye catches up.

**Failure → Fix:**
- Swap at a standstill (A settles, then B appears) reads as a hard cut. Move S into the middle of the motion and carry B's motion out of S.
- Both shots eased independently (A eases out to zero, B eases in from zero) creates a velocity notch at S. Drive both with one global progress value.
- Incoming object static after S, so the cut becomes visible. Add ≥ 8 frames of continued drift, scale or rotation (6–15% of the bridge speed is enough).
- S off the beat makes the swap feel late or early. Shift the whole bridge, not just S.
- Peak speed too low on a "hide" bridge (A visibly blinks into B). Increase peak speed to ≥ 9% width/frame or add a motion-blur smear ([[motion-blur-at-swap]]).

**Verifiable check:**
- From the bridge spec, compute the tracked object's screen-space speed v(f) (centroid px/frame, or |Δln scale|). Assert argmax over the bridge of v(f) ∈ {S−1, S, S+1}.
- Assert v(S) ≥ threshold for the bridge type (hide: 9% width/frame; soft: 3%).
- Assert v(f) > 0.15·v(S) for f ∈ [S−2, S+8].
- Assert |S − nearestBeatFrame| ≤ 1.
- In rendered frames, compute the mean absolute luminance difference between consecutive frames. The spike at S should be no more than 1.5× the median of S−3…S+3. A larger spike means the swap is a visible discontinuity.

**Implementation:**
```ts
import {interpolate, Easing} from 'remotion';

// One global progress drives both sides of the bridge.
export const bridge = (frame: number, start: number, dur: number, swapAt = 0.5) => {
  const t = interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.7, 0, 0.3, 1), // peak velocity at t≈0.5
  });
  const swapped = t >= swapAt;           // identity flips at the velocity peak
  return {t, swapped};
};

// Speed audit used by the QA gate (positions sampled from your own animation functions).
export const peakFrame = (xs: number[]) =>
  xs.slice(1).map((x, i) => Math.abs(x - xs[i])).reduce((m, v, i, a) => (v > a[m] ? i : m), 0) + 1;
```

**Related:** [[motion-vector-continuity]] · [[motion-blur-at-swap]] · [[bridge-sound-accent]] · [[bridge-qa-gate]] · [[transformation-chain]]
