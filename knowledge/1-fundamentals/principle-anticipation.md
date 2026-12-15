---
id: principle-anticipation
layer: 1-fundamentals
tags: [12-principles, anticipation]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, timing-for-animation, abrams-christ-2003]
---

# Principle 2 — Anticipation

**Rule:** Before any large or important move, insert a counter-move opposite to the main direction of 5–20% of the
main amplitude, lasting 20–40% of the main move's duration, ending in a brief compression hold of 0–2 frames.

**Why it works:** The audience can only follow an action they were prepared for: anticipation directs the eye to
where something is about to happen and tells the viewer that energy is being stored. Motion onset captures
attention, so a small counter-move "calls" the eye a few frames before the real action, letting a fast main move
still be read. In short-form video, anticipation is also the cheapest way to make a 10-frame move legible.

**Parameters:**
- Amplitude (opposite direction): subtle/premium 3–6%; standard 8–12%; energetic/cartoon 15–25% of main travel
  (or of main rotation/scale delta). Scale anticipation: dip to 0.94–0.97 before scaling up.
- Duration: 20–40% of main move duration; absolute 3–8 f @30 (100–267 ms) — at 24 fps 3–6 f; at 60 fps 6–16 f.
- Anticipation curve: ease-in-out (it starts from rest and ends at the compressed pose at rest);
  main action then starts from rest with a sharp ease-out or launch.
- Compression hold: 0 f (snappy), 1–2 f (cartoon). Longer than 3 f reads as hesitation.
- Required when: main move duration ≤ 12 f AND travel ≥ 25% of frame, or the move is a hero/climax beat.
- Not used when: object is already moving (no anticipation mid-flight), exits that should feel like "cut away",
  or when 3+ elements move simultaneously (anticipate only the leader).

**Use when / Avoid when:** Hero launches, camera whips, logo reveals (dip then burst), CTA button pop (scale 0.95 →
1.08 → 1). Avoid on supporting elements in a stagger (it multiplies noise) and on reading text.

**Failure → Fix:**
- Anticipation as long as the action (e.g. 15 f dip, 15 f move) → shorten to 20–40%.
- Anticipation in the same direction (a small "pre-move" forward) → must oppose the main direction.
- Every element anticipates → only the beat leader does.
- Amplitude 30%+ in corporate tone → cap at 6%.

**Verifiable check:** For moves tagged `hero` or matching the "required when" condition: detect a displacement
opposite to the main direction within the 8 f before main onset; amplitude ratio in the tone range; anticipation
frames / main frames in [0.2, 0.4]. FAIL if missing or out of range; WARN if more than one element per beat has
anticipation.

**Implementation:**
```ts
import {interpolate, Easing} from 'remotion';
// x: anticipate 10% back over 5 f, then launch over 12 f
export const anticipatedMove = (frame: number, start: number, from: number, to: number, mainDur = 12, ratio = 0.1) => {
  const antDur = Math.max(3, Math.round(mainDur * 0.35));
  const back = from - (to - from) * ratio;
  if (frame < start + antDur)
    return interpolate(frame, [start, start + antDur], [from, back], {
      easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return interpolate(frame, [start + antDur, start + antDur + mainDur], [back, to], {
    easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateRight: 'clamp'});
};
```

**Related:** [[principle-follow-through-overlap]] [[principle-squash-and-stretch]] [[principle-staging]] [[principle-exaggeration]]
