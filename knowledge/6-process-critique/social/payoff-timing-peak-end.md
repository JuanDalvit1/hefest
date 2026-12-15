---
id: payoff-timing-peak-end
layer: 6-process-critique
tags: [retention, payoff, ending, peak-end]
applies_to: [2d, 3d, type, ui]
confidence: medium   # peak-end is robust in experience research; its application to share/rewatch is inference
sources: [kahneman-peak-end, huron-2006, kang-2009]
---

# Payoff timing and the peak-end shape

**Rule:** Put the single strongest visual moment (the payoff) at 60–85 % of runtime, build anticipation into it with a 0.3–0.8 s wind-up, hold it 0.8–1.5 s, and end within 1.5 s after it (or loop) — never trail off.

**Why it works:** Remembered evaluations of an experience are dominated by its most intense moment and its end, not its average (peak-end rule; Fredrickson & Kahneman 1993). Huron's ITPRA model of expectation: tension before an expected event and a correctly-predicted (or pleasantly surprising) resolution generate pleasure. Kang et al.: the answer to a curiosity gap is rewarding and better remembered. A short piece judged "good at the end" gets rewatched, saved and shared.

**Parameters:**
- Payoff start: 0.60–0.85 × duration. For a 9 s piece: 5.4–7.6 s (frames 162–230 @30).
- Wind-up (anticipation): 0.3–0.8 s (9–24 frames): slowdown, pull-back, audio riser or drop-out (silence 4–8 frames before the hit raises contrast).
- Impact: hit frame aligned to a beat/transient within ±1 frame.
- Hold: 0.8–1.5 s (24–45 frames) of readable, stable payoff. Secondary motion allowed (≤ 3 % frame-width drift).
- After payoff: CTA/brand ≤ 1.5 s, or the loop transition back to frame 0. Total "tail" after payoff ≤ 20 % of runtime.
- Peak intensity: payoff must be the max of the piece on ≥ 2 of: scale of motion, contrast/brightness, audio loudness (≤ +3 LU vs body), number of moving elements converging.

**Use when / Avoid when:** Every piece. In multi-payoff listicles, escalate: each payoff stronger than the last, best one last.

**Failure → Fix:**
- Best moment in the first third → reorder; front-load only its *start* as the hook.
- Ending fades out over 2–3 s → end on a hit or on the loop seam.
- Payoff hidden under CTA/end card → separate in time: payoff hold first, CTA after.
- Flat energy curve → add a wind-up dip (slow, quiet) before the peak; contrast creates the peak.

**Verifiable check:** From storyboard or analysis: `payoff.startFrame/dur ∈ [0.6, 0.85]`; audio onset within ±1 frame of `payoff.startFrame`; motion-energy curve (mean optical flow or frame diff per frame) argmax within the payoff window; tail after payoff hold ≤ 0.2 × dur; no fade-to-black longer than 6 frames at the end.

**Implementation:**
```ts
export const payoffWindow = (durFrames: number) => ({start: Math.round(0.6 * durFrames), end: Math.round(0.85 * durFrames)});
// energy[] = per-frame mean abs diff; check the peak lies in the payoff window
export const peakInWindow = (energy: number[], w: {start: number; end: number}) => {
  const i = energy.indexOf(Math.max(...energy));
  return i >= w.start && i <= w.end + 45; // allow peak during the hold
};
```

**Related:** [[open-loops-curiosity-gap]] [[seamless-loop-engineering]] [[cta-placement-timing]] [[satisfying-motion-psychology]]
