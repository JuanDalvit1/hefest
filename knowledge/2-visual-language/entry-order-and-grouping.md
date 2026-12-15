---
id: entry-order-and-grouping
layer: 2-visual-language
tags: [choreography, sequencing, grouping, gestalt, one-thing-at-a-time]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [carbon-choreography, material-m1-choreography, tiktok-creative-best-practices]
---

# Entry order, grouping, and one-thing-at-a-time vs simultaneous

**Rule:** Elements that move together (same start ±2 frames, same direction, same easing) are read as one object. So group by meaning, animate each group as one gesture, and present groups one at a time. Order depends on the beat's job: on a hook or payoff beat the focal comes first; on a build or explain beat context comes first and the focal last.

**Why it works:** Common fate is the Gestalt cue that motion relies on most. Carbon prescribes going from the most stable content to the most important, and ending on the primary action or the result, so the last arrival holds the eye. In social video the opposite pressure applies on the hook: TikTok advises introducing the content proposition in the first 3 s and the hook within the first 6 s. The focal therefore cannot wait at the end of a cascade on frame 0. Both rules are correct in their context.

**Parameters:**
- **Group definition:** start times within ±2 frames, direction within ±15°, identical easing and duration. Anything outside that is a different group.
- **Between groups:** ≥ 6–10 frames @30 (200–330 ms), or one beat subdivision.
- **Within a group:** a stagger interval of 1–3 frames (see [[stagger-timing]]).
- **Groups per shot:** ≤ 3 (focal group + ≤ 2 support groups). A 4th group needs a new shot.
- **Order presets:**
  - *Hook / payoff:* focal (f0–f10) → context (f8–f20) → decoration (optional).
  - *Build / explain:* stage/context → content → focal last (focal lands on the strongest beat of the shot).
  - *CTA:* background holds → CTA lands on the downbeat → secondary info (handle, URL) 6–10 f later, at ≤ 60% of CTA size.
- **Simultaneous is allowed only** when the items are one gestalt (a grid assembling, a word made of letters, a burst) or a mirror-symmetric pair.

**Use when / Avoid when:** Use when planning every shot with ≥ 2 elements. Avoid "everything moves at once" with different directions or easings: it reads as chaos, not energy.

**Failure → Fix:**
- Title, subtitle, icon and button enter simultaneously from four directions → create 2 groups (title+icon from one direction; subtitle+button 8 frames later, from the same direction).
- Hook shot builds context for 1 s before the focal appears → invert to the hook order. The focal must be moving at frame 0–3.
- Grouped items have slightly different durations (12 vs 15 frames) → the group splits visually at the end. Equalize durations.

**Verifiable check:** Cluster element onsets in the timeline with a 2-frame tolerance plus a direction/easing match. Fail if a shot has > 3 clusters, if clusters are < 6 frames apart, or if the hook shot's focal onset is > frame 3. In a CTA shot, fail if the CTA is not the last cluster to settle before the hold.

**Implementation:**
```ts
type El = {id: string; start: number; dur: number; dirDeg: number; ease: string};

export const groupsOf = (els: El[]) => {
  const groups: El[][] = [];
  [...els].sort((a, b) => a.start - b.start).forEach((e) => {
    const g = groups.find((g) => {
      const h = g[0];
      const dDir = Math.abs(((e.dirDeg - h.dirDeg + 540) % 360) - 180);
      return Math.abs(e.start - h.start) <= 2 && dDir <= 15 && e.ease === h.ease && e.dur === h.dur;
    });
    g ? g.push(e) : groups.push([e]);
  });
  return groups; // lint: groups.length <= 3
};
```

**Related:** [[stagger-timing]] · [[focal-point-per-beat]] · [[micro-narrative-structures]]
