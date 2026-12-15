---
id: ms-ibm-carbon-motion
layer: 5-styles
tags: [motion-system, tokens, easing, productive, expressive]
applies_to: [2d, ui, type, dataviz]
confidence: high
sources: [carbon-motion]
---

# IBM Carbon: productive vs expressive curves

**Rule:** Every motion in a piece is either **productive**, meaning it explains, updates or reveals and should go unnoticed, or **expressive**, meaning a rare moment that should be felt. Use Carbon's productive curves for 70–90 % of moves and the expressive set for the 1–3 hero beats per piece.

**Why it works:** Productive curves end on a shallow approach (control point y = 0.9), so elements settle quickly without a long tail. They feel efficient. Expressive curves start with a small anticipation (y1 = 0.14) and run a longer, fuller deceleration (x2 = 0.3, y2 = 1), so the move registers as an event. If everything were expressive, nothing would stand out.

**Parameters:**

| Curve | Productive | Expressive |
|---|---|---|
| Standard (on screen → on screen) | 0.2, 0, 0.38, 0.9 | 0.4, 0.14, 0.3, 1 |
| Entrance (decelerate) | 0, 0, 0.38, 0.9 | 0, 0, 0.3, 1 |
| Exit (accelerate) | 0.2, 0, 1, 0.9 | 0.4, 0.14, 1, 1 |

| Token | ms | f @30 | f @60 | Carbon usage → video analog |
|---|---|---|---|---|
| fast-01 | 70 | 2 | 4 | button press → micro flash, cursor click |
| fast-02 | 110 | 3 | 7 | fades → opacity snap |
| moderate-01 | 150 | 4.5 | 9 | short travel, small expand → icon/chip move |
| moderate-02 | 240 | 7 | 14 | expansion, toast → card enter |
| slow-01 | 400 | 12 | 24 | large expansion, important notice → hero enter |
| slow-02 | 700 | 21 | 42 | background dimming → scene-wide color/light change |

Rules Carbon states that Hefest adopts:
- An element visible from start to end uses *standard*. An element being removed uses *exit*. Something parked nearby to be recalled, like a side panel, keeps *standard* and not exit.
- Productive cases are data tables, dropdowns and progressive disclosure. Expressive cases are page-level changes, primary-action feedback and alerts.
- Duration scales with travel distance and element size.

Hefest ratio: in a 15 s piece with about 40 animated events, about 34 are productive and about 6 are expressive. Expressive beats line up with the hook (0–1 s), the key reveal and the CTA.

**Use when / Avoid when:** Use for B2B, SaaS, enterprise, fintech, data explainers and anything "serious / trustworthy / intelligent". Avoid for playful or maximalist work, where the expressive set is still too restrained and springs with overshoot are needed instead.

**Failure → Fix:**
- All moves expressive, so the piece feels "salesy" and tiring → downgrade every non-hero move to productive.
- Productive curve on a hero reveal, which feels like a UI update and not a moment → expressive entrance at ≥ slow-01 × 1.5 (18 f).
- Exit curve on an element that comes back later → standard curve.

**Verifiable check:** Count the beziers. Expressive tuples must make up ≤ 25 % of animation events and must coincide with markers tagged `hero|hook|cta`. No productive curve may be longer than 500 ms (15 f) in video, since a long productive move reads as lag.

**Implementation:**
```ts
import {Easing} from 'remotion';

export const CARBON = {
  productive: {
    standard: Easing.bezier(0.2, 0, 0.38, 0.9),
    entrance: Easing.bezier(0, 0, 0.38, 0.9),
    exit: Easing.bezier(0.2, 0, 1, 0.9),
  },
  expressive: {
    standard: Easing.bezier(0.4, 0.14, 0.3, 1),
    entrance: Easing.bezier(0, 0, 0.3, 1),
    exit: Easing.bezier(0.4, 0.14, 1, 1),
  },
  ms: {fast01: 70, fast02: 110, moderate01: 150, moderate02: 240, slow01: 400, slow02: 700},
} as const;

export const curveFor = (kind: 'productive' | 'expressive', role: 'standard' | 'entrance' | 'exit') =>
  CARBON[kind][role];
```

**Related:** [[ms-cross-system-consensus]] [[style-data-infographic]] [[adjective-parameter-map]]
