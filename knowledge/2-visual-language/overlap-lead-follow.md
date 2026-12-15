---
id: overlap-lead-follow
layer: 2-visual-language
tags: [choreography, overlap, offset, follow-through, leader]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [illusion-of-life, material-m1-choreography, carbon-choreography]
---

# Overlap and lead/follow offsets

**Rule:** Every multi-part move has one leader and its followers. The leader starts first and defines the vector. Followers start 2–4 frames later and settle 2–6 frames later. The next action begins before the previous one ends: start it when the previous is 50–70% done.

**Why it works:** Overlapping action and follow-through, two of the classic animation principles, make sequential actions read as one continuous intention rather than a list of steps. Material anchors non-shared content to the movement of the single shared element, which is a leader/follower relation. Carbon asks related movements to have a unified relationship. Zero overlap creates dead frames between actions, and dead frames are where short-form viewers swipe.

**Parameters:**
- **Leader → follower start offset:** 2–4 frames @30 (67–133 ms); 2–3 @24; 4–8 @60.
- **Follower settle lag (follow-through):** 2–6 frames after the leader settles. Followers may overshoot 3–8% where the leader doesn't.
- **Action-to-action overlap:** the next action starts when the previous one reaches 50–70% of its progress, i.e. an overlap of 30–50% of the previous action's duration.
- **Max dead time between actions inside a shot:** 4 frames @30 (≈ 130 ms), except for a deliberate hold on a payoff, which is 8–20 frames.
- **Hierarchy of lag:** container → content → decoration. Each layer lags the previous by 2–3 frames, with a maximum of 3 layers (≤ 9 frames total), or the group falls apart.

**Use when / Avoid when:** Use on any compound object (card + its text, logo mark + wordmark, character + accessories) and any chain of actions in a shot. Avoid follower lag on elements that must stay locked for a match cut at the cut frame: lags must resolve ≥ 2 frames before the cut.

**Failure → Fix:**
- Container and content move as one rigid block → looks like a pasted bitmap. Delay the content by 2 frames and let it settle 3 frames late.
- Follower lags 10+ frames → reads as a separate event and steals focus (see [[focal-point-per-beat]]). Cap lag at 6.
- Action B waits for A to settle completely → dead frames. Start B at A's 60% progress.

**Verifiable check:** Timeline: for each `leader/follower` pair, assert 2 ≤ followerStart − leaderStart ≤ 4 (@30, scale by fps/30), and followerEnd − leaderEnd ≤ 6. For sequential actions in a shot, assert nextStart ≤ prevStart + 0.7·prevDur and that no gap > 4 frames has zero motion (sum of element velocities = 0) unless it is flagged `hold`.

**Implementation:**
```ts
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const useLeadFollow = (start: number, layers = 3, lag = 2) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return Array.from({length: layers}, (_, i) =>
    spring({
      frame: frame - start - i * lag,
      fps,
      // followers get slightly lower damping → small follow-through overshoot
      config: {stiffness: 170, damping: i === 0 ? 26 : 18, mass: 1},
    })
  ); // [leader, follower1, follower2]
};

// Chain: next action at 60% of previous
export const chainStart = (prevStart: number, prevDur: number) => Math.round(prevStart + 0.6 * prevDur);
```

**Related:** [[stagger-timing]] · [[direction-of-flow]] · [[motion-signature]]
