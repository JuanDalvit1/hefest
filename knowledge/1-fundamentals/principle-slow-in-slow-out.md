---
id: principle-slow-in-slow-out
layer: 1-fundamentals
tags: [12-principles, easing, spacing]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [illusion-of-life, survival-kit, m3-motion-android, hefest-sim]
---

# Principle 6 — Slow in and slow out

**Rule:** Every move that begins or ends at rest has non-uniform spacing that clusters frames near the rest pose(s):
for a one-sided ease at least 55% of the frames sit in the last (or first) 40% of the distance; for a two-sided ease at least 43% at each end.

**Why it works:** Thomas & Johnston's slow in/slow out comes from key poses: more drawings near the extremes,
fewer in the middle, so poses register and the action between them is quick. Physically, acceleration is finite.
Perceptually, the frames clustered near a pose are when the eye can actually read the object — the fast middle is
"transport". In code, slow in/out is exactly the easing curve.

**Parameters:**
- Clustering test (computed): fraction of frames in the final 40% of distance — linear 40%; Material 2 standard 61%;
  Carbon expressive entrance 69%; M3 standard 75%; cubic-out 74%; quint-out 83%; expo-out 87%.
  Ease-in-out cubic: 46% at each end (linear would be 40%/40%).
- Which end(s) to ease: start at rest + end at rest → in-out (transfer); arriving from off-screen → ease-out only;
  leaving to off-screen → ease-in only; already moving and continuing (pass-through, match-cut) → no ease at that
  end (velocity must be continuous).
- Ease amount by tone: crisp/premium = strong ease-out (expo/quint); calm = moderate (cubic, Carbon expressive);
  mechanical/brutal = weak ease (M2 sharp 0.4,0,0.6,1) but never linear.
- Holds: a "moving hold" (1–3% residual drift) beats a dead hold in shots ≤ 3 s ([[principle-secondary-action]]).

**Use when / Avoid when:** Every physical move. Not applicable to the whitelist in [[linear-ban-and-exceptions]].
Do not ease the end that crosses a cut in an object-reuse transition — ease would create a velocity drop at the cut.

**Failure → Fix:**
- Linear spacing → assign role curve.
- Ease-in-out on an entrance from off-screen (object slows down *off-screen* at the start, wasting frames) → ease-out.
- Both ends eased on a match-cut transfer → the velocity dips to 0 at the cut; remove the ease on the cut side.

**Verifiable check:** For each move with declared rest ends, compute the fraction of frames whose progress lies in
the last 40% of distance (or first 40% for ease-in): FAIL if < 0.55 for a one-sided ease, or < 0.43 at either end
of a two-sided ease. For moves tagged
`crosses-cut`, the velocity at the cut frame must be ≥ 70% of the peak velocity.

**Implementation:**
```ts
// quality-gate helper: frame clustering at the end of an eased move
export const endClustering = (ease: (t: number) => number, frames: number) => {
  let n = 0;
  for (let i = 0; i <= frames; i++) if (ease(i / frames) >= 0.6) n++;
  return n / (frames + 1); // expect >= 0.55 one-sided, >= 0.43 per end two-sided
};
```

**Related:** [[easing-curve-library]] [[linear-ban-and-exceptions]] [[timing-vs-spacing]] [[graph-editor-curves]]
