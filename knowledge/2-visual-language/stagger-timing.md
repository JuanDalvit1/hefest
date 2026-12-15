---
id: stagger-timing
layer: 2-visual-language
tags: [choreography, stagger, timing, sequencing]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [material-m1-choreography, carbon-choreography, flutter-stagger-cookbook, motion-dev-stagger]
---

# Stagger timing: interval per item and total cap

**Rule:** Stagger groups so the whole cascade finishes inside a fixed cap. Set the interval to `min(baseInterval, cap / (n − 1))`, and never wait for one item to finish before starting the next.

**Why it works:** A cascade gives the eye an order to follow and makes a group read as one gesture. Material says list items should not all appear at once, and the next item should begin no more than 20 ms after the previous one, without waiting for it to finish. Carbon staggers table content by 20 ms and keeps the total within 500 ms. Common implementations use 50 ms (Flutter cookbook, 250 ms per item) and 50–100 ms (motion.dev). UI numbers are tuned for tasks, though. In video, the stagger is itself a visible rhythm, so intervals are larger but the cap still applies.

**Parameters:**
| Context | Interval | Per-item duration | Total cascade cap |
|---|---|---|---|
| UI-in-video (lists, table rows, cards) | 20–50 ms = 1–2 frames @30 | 150–250 ms (5–8 f) | ≤ 500 ms (15 f) |
| Per character (kinetic type) | 1–2 frames @30 (33–67 ms); 1 f @24; 2–3 f @60 | 8–12 f | ≤ 20 f; > 20 chars → switch to per-word |
| Per word | 3–5 f @30 (100–167 ms), or a 1/8 or 1/16 beat subdivision | 10–15 f | ≤ 1 beat |
| Per line | 6–10 f @30 (200–330 ms) | 12–18 f | ≤ 2 beats |
| Icons / objects / tiles | 2–4 f @30 | 10–18 f | ≤ 18 f and ≤ 30% of shot length |
- **Overlap invariant:** per-item duration ≥ 3× interval, so at least 3 items are in motion at once and the cascade reads as a wave.
- **Order:** follow the reading/flow direction (LTR, then top→bottom); radial from a trigger point for bursts; from the focal outward for reveals.
- **Easing:** all items share the same curve. Stagger the start, never the duration.
- **Exit stagger:** half the entrance interval, or a simultaneous exit with a 4–6 f fade. Exits are not where attention should go.

**Use when / Avoid when:** Use for ≥ 3 sibling items. Avoid on 2 items (offset them deliberately instead, see [[overlap-lead-follow]]). Avoid per-char stagger on body text > 6 words, and random-order stagger on readable text.

**Failure → Fix:**
- 12 items × 100 ms = 1.1 s of cascade in a 2 s shot → apply the cap formula: interval = 500/11 ≈ 45 ms → 1 frame @30.
- Sequential "one finishes, next starts" → reads as a slideshow. Set interval ≤ duration/3.
- A stagger interval that doesn't relate to the BPM fights the music → snap the interval to a beat subdivision when it is ≥ 3 frames (see [[bpm-frame-grid]]).

**Verifiable check:** From the timeline: for each declared group, fail if (last start + duration − first start) > cap, or if interval > duration/3. In frames: count simultaneously moving items in the group's mid-point frame; it should be ≥ 3 when n ≥ 4.

**Implementation:**
```ts
import {useCurrentFrame, spring, useVideoConfig} from 'remotion';

export const staggerInterval = (n: number, base: number, capFrames: number) =>
  n <= 1 ? 0 : Math.min(base, capFrames / (n - 1)); // may be fractional; spring handles it

export const useStaggerItem = (i: number, n: number, start = 0, base = 3, cap = 15) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const delay = start + i * staggerInterval(n, base, cap);
  return spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 12});
};
```

**Related:** [[overlap-lead-follow]] · [[entry-order-and-grouping]] · [[text-reveal-methods]] · [[bpm-frame-grid]]
