---
id: motion-signature
layer: 2-visual-language
tags: [visual-thesis, motion-language, easing, consistency, tokens]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [carbon-motion, carbon-choreography, material-m3-tokens, apple-hig-motion]
---

# Motion signature: a small token set the whole piece obeys

**Rule:** Define the piece's motion language as tokens before animating: ≤ 3 easing curves, ≤ 2 spring configs, a 3-step duration ladder, 1 overshoot level, 1 stagger interval and 1 flow vector. Every animation references a token. Same meaning gets the same motion; a different meaning gets a visibly different motion.

**Why it works:** Published motion systems are built this way:
- **IBM Carbon** ships 6 duration tokens (70/110/150/240/400/700 ms) and two easing families. *Productive* is for efficiency and *expressive* for important moments, each with standard/entrance/exit curves. Carbon says elements with the same meaning should move the same way, and duration should scale with distance or size.
- **Material 3** pairs an emphasized-decelerate curve for entering and an emphasized-accelerate curve for exiting, on a duration scale from 50 to 1000 ms.
- **Apple's HIG** asks for purposeful, realistic motion that doesn't overshadow content.

A token set turns "consistent motion" into something a linter can check.

**Parameters (reference curves):**
- **Carbon productive:**
  - standard `cubic-bezier(0.2, 0, 0.38, 0.9)`
  - entrance `(0, 0, 0.38, 0.9)`
  - exit `(0.2, 0, 1, 0.9)`
- **Carbon expressive:**
  - standard `(0.4, 0.14, 0.3, 1)`
  - entrance `(0, 0, 0.3, 1)`
  - exit `(0.4, 0.14, 1, 1)`
- **Material 3 emphasized:**
  - decelerate (enter) `(0.05, 0.7, 0.1, 1)`
  - accelerate (exit) `(0.3, 0, 0.8, 0.15)`
  - emphasized `(0.2, 0, 0, 1)`

**Duration ladder for video:** UI tokens are too short for cinematic social video, so scale them up (heuristic):

| Ladder step | ms | Frames @30 | Frames @24 | Frames @60 | Use |
|---|---|---|---|---|---|
| S | 200–270 | 6–8 | 5–6 | 12–16 | small elements, exits, ticks |
| M | 400–500 | 12–15 | 10–12 | 24–30 | standard entrances, type |
| L | 700–1000 | 21–30 | 17–24 | 42–60 | hero moves, camera, transitions |

**Signature presets:**
| Adjective | Curves | Spring | Overshoot | Stagger |
|---|---|---|---|---|
| Premium/calm | expressive entrance/exit | stiffness 100, damping 20, mass 1 | 0–2% | 3–4 f |
| Energetic/pop | Material emphasized | stiffness 300, damping 15 | 8–15% | 1–2 f |
| Technical/precise | productive | none (bezier only) | 0% | 1 f |

- Distance scaling: duration grows ~ √distance. Doubling the travel adds ≈ 40% duration, never 100%.

**Use when / Avoid when:** Every piece; the signature is part of the visual thesis. Break the signature only for one deliberate "rupture" beat (≤ 1 per piece). Avoid mixing linear motion with eased motion except for continuous ambient drift and camera dollies.

**Failure → Fix:**
- 9 different easings found in a 15 s piece → map each to the nearest of the 3 tokens.
- A bouncy overshoot on the logo, but stiff productive curves elsewhere → set the logo to the piece's overshoot level, or reserve the bounce as the single rupture beat, on purpose.
- The same element type (cards) enters with 3 different durations → set the duration from the ladder by size class.

**Verifiable check:** Static analysis: collect every `Easing.bezier(...)`, `spring({config})` and duration literal. Fail if there are > 3 distinct beziers, > 2 distinct spring configs, or any duration not on the ladder (±1 frame). Elements sharing a `semantic` tag must share easing and duration class.

**Implementation:**
```ts
import {Easing} from 'remotion';

export const MOTION = {
  ease: {
    enter: Easing.bezier(0, 0, 0.3, 1),        // Carbon expressive entrance
    exit: Easing.bezier(0.4, 0.14, 1, 1),      // Carbon expressive exit
    move: Easing.bezier(0.4, 0.14, 0.3, 1),    // Carbon expressive standard
  },
  spring: {
    soft: {stiffness: 100, damping: 20, mass: 1},
    snap: {stiffness: 300, damping: 22, mass: 0.8},
  },
  dur: {S: 7, M: 14, L: 26},                   // frames @30
  stagger: 3,
  overshoot: 0.02,
} as const;

export const durFor = (base: number, distancePx: number, refPx = 400) =>
  Math.round(base * Math.sqrt(Math.max(distancePx, 1) / refPx));
```

**Related:** [[mother-shape]] · [[direction-of-flow]] · [[stagger-timing]] · [[overlap-lead-follow]]
