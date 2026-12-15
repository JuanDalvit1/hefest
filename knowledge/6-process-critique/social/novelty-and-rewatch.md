---
id: novelty-and-rewatch
layer: 6-process-critique
tags: [rewatch, novelty, transformation, density, share]
applies_to: [2d, 3d, type, ui]
confidence: low   # mechanisms from aesthetics/curiosity research; no platform data isolates "rewatchability" drivers
sources: [berlyne-1971, kang-2009, loewenstein-1994, reber-2004, tiktok-video-play-metrics]
---

# Engineering rewatch: impossible transformations + hidden density

**Rule:** Make each piece readable in one pass but not *fully* absorbable in one pass: one clear main transformation the viewer understands at first watch, plus 2–4 secondary details (micro-transformations, Easter eggs, hidden continuity) that reward a second viewing; and make the main transformation physically "impossible yet coherent".

**Why it works:** Berlyne's arousal-potential model: liking peaks at moderate novelty/complexity — enough to be interesting, not so much it's confusing. An impossible but continuous transformation (object becomes another object with no cut) creates a "how did that happen?" gap (Loewenstein) whose answer is in the footage, so the cheapest way to close the gap is to replay. Fluency keeps the first pass pleasant; density supplies the reason to return. TikTok's average-watch-time metric includes replays, so rewatches show up as watch time > duration.

**Parameters:**
- Main transformation: continuous (no hard cut), completes in 0.8–2.5 s, preserves ≥ 1 invariant (color, silhouette, motion vector or position) between start and end object so it reads as "the same thing became something else".
- Impossibility: ≥ 1 physical rule broken (scale, material, gravity, topology) while motion stays physically plausible (easing, inertia, contact).
- Secondary details: 2–4 per 10 s, each ≤ 8 % of frame area, placed away from the focal point by 20–40 % of frame width, appearing ≤ 1 s.
- Speed: main transformations at 30 fps need ≥ 24 frames to be legible; < 12 frames reads as a cut.
- Information density cap: ≤ 1 primary focal change at a time (gaze can't split), secondary details only during holds.
- Ending: last frame invites replay — loop seam ([[seamless-loop-engineering]]) or a final detail that recontextualises the opening.

**Use when / Avoid when:** Loops, brand films, product pieces. Avoid secondary detail in the hook second and during CTA (competes with the action).

**Failure → Fix:**
- Transformation done with a cross-dissolve → replace with a geometric morph/reuse that keeps an invariant.
- Everything legible once, nothing to find → add 2–3 secondary details.
- Detail overload (> 5 changes simultaneously) → stagger; one primary at a time.
- Transformation too fast to parse (< 12 frames) → ≥ 24 frames or slow the middle 40 % (ease-in-out).

**Verifiable check:** Storyboard: main `transform` beat duration ≥ 24 frames, `cut: false`, `invariant` field non-empty; `secondaryDetails.length` 2–4 per 10 s, none in frames 0–30 or within the CTA beat; per frame, count of elements flagged `focal` ≤ 1.

**Implementation:**
```ts
type Transform = {from: string; to: string; startFrame: number; durFrames: number; invariant: ('color'|'silhouette'|'vector'|'position')[]; cut: boolean};
export const transformOk = (t: Transform) => !t.cut && t.durFrames >= 24 && t.durFrames <= 75 && t.invariant.length >= 1;
```

**Related:** [[satisfying-motion-psychology]] [[seamless-loop-engineering]] [[open-loops-curiosity-gap]] [[hook-patterns-motion-graphics]]
