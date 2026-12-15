---
id: ms-apple-hig-motion
layer: 5-styles
tags: [motion-system, springs, apple, bounce]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [apple-hig-motion, wwdc23-springs, swiftui-spring-presets]
---

# Apple motion: duration + bounce springs and HIG restraint

**Rule:** For "Apple-like / premium device / iOS" briefs, express every spatial move as a spring defined by **perceptual duration d** and **bounce b**. The default is b = 0 (`smooth`). Use b = 0.15 (`snappy`) for something that should feel crisp and b = 0.3 (`bouncy`) for something playful. Never use b > 0.4 on UI-like elements. Convert to Remotion as mass 1, stiffness (2π/d)², damping (1−b)·4π/d.

**Why it works:** Duration and bounce separate the two things people actually perceive, which are how long the move takes and how much it springs. With this mapping the damping ratio is simply ζ = 1 − b, so bounce is a direct and predictable dial. The HIG's restraint principles keep motion "felt, not noticed", which is what premium means in practice.

**Parameters:**

Presets (Apple docs and WWDC23 "Animate with springs"; default d = 0.5 s):

| Preset | d | b | ζ | Remotion {stiffness, damping} | Overshoot |
|---|---|---|---|---|---|
| smooth | 0.5 s (15 f @30) | 0 | 1.0 | 157.9, 25.1 | 0 % |
| snappy | 0.5 s | 0.15 | 0.85 | 157.9, 21.4 | 0.6 % |
| bouncy | 0.5 s | 0.30 | 0.70 | 157.9, 17.6 | 4.6 % |
| upper limit for UI | any | 0.40 | 0.60 | — | 9.5 % |

- A bounce of about 0.15 reads as "barely bouncy" and about 0.3 as "noticeably bouncy". Above about 0.4 looks exaggerated (WWDC23).
- Perceptual duration ≠ settling time. A spring keeps moving invisibly after d, so chain the next beat at d, not at rest.
- Negative bounce (−1…0) gives an overdamped "heavy" feel: damping = 4π / (d·(1+b)).
- Interruptions keep velocity. When retargeting mid-flight, Apple carries the current velocity into the new spring. In Remotion, emulate this by starting the second spring from the first spring's current value and not resetting to 0.

HIG motion principles turned into checks:
- Motion must serve a purpose, and one focal motion per beat. Gratuitous motion causes discomfort.
- Feedback should be brief and precise. The UI analog is under 300 ms. In video, accents are 6–12 f.
- Something that enters from the top leaves toward the top. Keep the vector of a reversed action.
- Avoid sustained oscillation, especially near 0.2 Hz (a 5 s period). People are very sensitive to it (visionOS guidance). For video, do not loop slow full-frame bobbing or swaying.
- Large full-field motion needs a stationary reference. Keep at least one element static while the camera moves.
- When moving something the viewer need not track, fade out, move, then fade in instead of a long travel.

**Use when / Avoid when:** Use for premium hardware, iOS app promos, "clean and confident", and anything described as "smooth". Avoid for maximalist, retro or brutalist styles, where springs read too polished.

**Failure → Fix:**
- Remotion default spring (k 100, c 10 → ζ 0.5, **16 % overshoot**) used for "premium" → use smooth/snappy values.
- Next element waits for the spring to fully rest, leaving a dead pause of about 6–10 f → trigger at d.
- Slow 0.2 Hz floating loop on a hero product → reduce amplitude below 1 % of frame height or make it non-periodic with noise.

**Verifiable check:** For each spring compute b = 1 − damping/(2√stiffness). With `style ∈ {premium, apple}`, b must be ≤ 0.15 for text and ≤ 0.3 for objects. Scan for periodic motion with a period of 3–8 s and an amplitude above 2 % of the frame on large layers, and flag it.

**Implementation:**
```ts
import {spring} from 'remotion';

/** Apple-style spring: perceptual duration (s) + bounce (-1..1) -> Remotion config */
export const appleSpring = (d: number, b = 0) => {
  const stiffness = (2 * Math.PI / d) ** 2;
  const damping = b >= 0 ? ((1 - b) * 4 * Math.PI) / d : (4 * Math.PI) / (d * (1 + b));
  return {mass: 1, stiffness, damping};
};

export const APPLE = {
  smooth: appleSpring(0.5, 0),
  snappy: appleSpring(0.5, 0.15),
  bouncy: appleSpring(0.5, 0.3),
  heroSmooth: appleSpring(0.8, 0), // video-scaled hero move, 24 f @30
};

export const rise = (frame: number, fps: number) =>
  spring({frame, fps, config: APPLE.snappy});
```

**Related:** [[spring-config-translation]] [[ms-material3-motion]] [[style-premium-tech-minimal]] [[style-glass-3d]]
