---
id: satisfying-motion-psychology
layer: 6-process-critique
tags: [satisfying, psychology, rewatch, fluency, closure]
applies_to: [2d, 3d, ui, logo]
confidence: low   # no peer-reviewed study tests "oddly satisfying" videos directly; mechanisms are borrowed from fluency, expectation and gestalt research (each medium-high on its own)
sources: [livescience-oddly-satisfying, reber-2004, huron-2006, berlyne-1971, gestalt-closure]
---

# Why "satisfying" motion works, and how to build it

**Rule:** Build satisfying moments as *predictable process → exact completion*: a clearly visible goal state, steady progress toward it, and a perfect fit at the end (zero gap, zero overshoot error, aligned edges, synced sound), preceded by a brief tension beat.

**Why it works (evidence status):** Journalistic reviews note there are no direct studies of "oddly satisfying" videos. The best-supported mechanisms come from adjacent research: (1) **processing fluency** — symmetric, high-contrast, easily processed stimuli are experienced as pleasant (Reber, Schwarz & Winkielman 2004); (2) **expectation** — anticipating an outcome and having it confirmed (or exceeded) produces reward (Huron's ITPRA, 2006); (3) **closure** — perception completes incomplete shapes and favors "good form" (Gestalt); (4) **optimal arousal** — moderate novelty/complexity is most liked (Berlyne). Satisfying motion stacks all four: the viewer predicts the fit, watches it approach, and it lands exactly.

**Parameters:**
- Goal visibility: the target slot/shape/outline is visible ≥ 0.5 s before completion (lets the viewer predict).
- Progress: monotonic, ease-in-out; total approach 0.6–1.5 s (18–45 frames @30).
- Tension: 2–6 frame micro-slowdown or hover just before contact (anticipation).
- Fit precision: final alignment error 0 px (snap to exact integer positions); edges coincide; no visible seam/gap; no post-fit jitter.
- Settle: either dead stop (precision feel) or one damped overshoot ≤ 3 % with spring damping ratio ζ ≈ 0.6–0.8 (tactile feel). Choose one per piece.
- Sync: the contact frame carries a short, crisp transient (click, thock, snap) within ±1 frame.
- Repetition: 3–5 similar satisfying events with increasing scale/complexity (predictability + escalation), not 10 identical.
- Materials: smooth gradients, clean surfaces, uniform repetition (cutting, stacking, filling, sorting, pressing, tessellating).
- Novelty dose: ≥ 1 "impossible" property per piece (liquid that stacks, cube that unfolds into a city) to avoid boredom.

**Use when / Avoid when:** Loops, brand moments, product assembly, data "falling into place", UI layouts snapping to grid. Avoid near-misses (2–5 px gaps, misalignment) unless deliberately used as a tension hook later resolved — unresolved near-misses read as errors and annoy.

**Failure → Fix:**
- Final position off by subpixel → visible shimmer; round to integer px in the last frame, disable subpixel AA drift.
- Fit happens without the goal shown → reveal the slot first.
- Overshoot wobble lasting > 12 frames → raise damping.
- Silent contact → add transient.
- Same event repeated identically → escalate scale or count.

**Verifiable check:** For each `fit` event: target visible ≥ 15 frames before contact; |finalPos − targetPos| < 0.5 px at contact and all later frames; post-contact motion energy decays to < 0.2 px/frame within 12 frames; audio onset within ±1 frame of contact; count of fit events 3–5 per 10 s with non-decreasing magnitude.

**Implementation:**
```ts
import {spring} from 'remotion';
// approach + snap: spring with limited overshoot, then hard snap to exact target
export const fitPos = (frame: number, fps: number, from: number, to: number, start: number) => {
  const s = spring({frame: frame - start, fps, config: {mass: 1, stiffness: 180, damping: 22}}); // ζ≈0.82
  const v = from + (to - from) * s;
  return Math.abs(v - to) < 0.5 ? to : v; // exact fit, no sub-pixel shimmer
};
```

**Related:** [[novelty-and-rewatch]] [[seamless-loop-engineering]] [[payoff-timing-peak-end]]
