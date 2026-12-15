---
id: principle-follow-through-overlap
layer: 1-fundamentals
tags: [12-principles, follow-through, overlap, stagger, offset]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, michotte-launching, hefest-sim]
---

# Principle 5 — Follow-through and overlapping action (offsets and drag)

**Rule:** Parts attached to or grouped with a leader start 2–6 frames later (@30) and stop 2–6 frames later than the
leader, and the next action starts before the previous one fully settles (overlap 30–60% of the previous move).

**Why it works:** Thomas & Johnston describe how loose parts keep moving after the main body stops and how different
parts move at different rates; nothing comes to a stop all at once. Offsets reveal hierarchy (leader first) and
mass (drag), and overlapping beats remove the dead frames that make motion graphics feel like a slideshow. Keep
causal offsets small: launching studies find that cause→effect feels immediate only for short delays (strongest
around 0–70 ms; reports of the breakdown point range from ~60 ms to ~200 ms).

**Parameters:**
- Drag offset (attached parts: shadow, label under icon, second line of a title, accessory): 2–6 f @30
  (67–200 ms); @24: 2–5 f; @60: 4–12 f. Heavier/looser part → larger offset.
- Stagger between siblings (list items, letters, tiles): letters 1–2 f; words 2–4 f; lines/cards 3–6 f.
  Total stagger span ≤ 50% of the beat; for > 8 items, compress (span fixed, per-item offset = span / n, min 1 f).
- Stagger order: reading order or along the motion direction; from the focus outward for reveals.
- Follow-through overshoot on attached parts: 1.5–2× the leader's overshoot (they are looser), ζ 0.1–0.2 lower.
- Beat overlap: next beat starts when the current hero reaches 85–95% (≈ t90 of its curve), i.e. 30–60% into the
  move for expo/quint-out curves.
- Causal reactions (A hits B): B reacts 0–2 f after contact (see [[weight-mass-inertia]]).
- Settle tails: secondary parts finish settling ≤ 8 f after the leader; longer reads as wobbly jelly.

**Use when / Avoid when:** All multi-part elements and every sequence of beats. Avoid large offsets on text that
must be read as one unit (a two-word headline split by 6 f reads as two messages); max 3 f there.

**Failure → Fix:**
- Everything starts and ends on the same frame → add 2–4 f offsets by hierarchy.
- Stagger of 6 f across 20 items = 4 s → compress span to ≤ 50% of beat.
- Next element waits until the previous fully settles (dead frames) → start at t90.
- Attached part lags 10+ f → disconnected; cap at 6 f.

**Verifiable check:** For each group: onset offsets between leader and followers in [1, 6] f @30 (scaled by fps);
stop offsets ≥ 1 f; total stagger span ≤ 0.5 × beat length. Across beats: count frames where no element has
|velocity| > 0.5 px/f and no hold is declared; FAIL if > 6 consecutive dead frames inside a shot.

**Implementation:**
```ts
import {spring} from 'remotion';
export const staggerDelay = (i: number, n: number, beatFrames: number, perItem = 3) => {
  const span = Math.min(perItem * (n - 1), Math.floor(beatFrames * 0.5));
  return n > 1 ? Math.round((span / (n - 1)) * i) : 0;
};
// leader + follower with drag and looser spring
const leader = (frame: number, fps: number) => spring({frame, fps, config: {stiffness: 200, damping: 20}});
const follower = (frame: number, fps: number) =>
  spring({frame, fps, delay: 3, config: {stiffness: 200, damping: 16}}); // ζ≈0.57: looser, 3 f drag
```

**Related:** [[principle-anticipation]] [[weight-mass-inertia]] [[easing-expo-out-premium]] [[principle-secondary-action]]
