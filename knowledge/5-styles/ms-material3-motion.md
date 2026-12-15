---
id: ms-material3-motion
layer: 5-styles
tags: [motion-system, tokens, easing, springs, duration]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [m3-motion-tokens-src, m3-expressive-tokens-src, m3-standard-spring-tokens-src, mdc-android-motion-doc, m3-transition-pairing-secondary]
---

# Material Design 3 motion: tokens Hefest can reuse

**Rule:** When a piece needs "clean, modern, product-grade" motion, use M3's easing tokens unchanged and its spring tokens (converted with [[spring-config-translation]]). Pick *spatial* springs for position, scale and size, and *effects* springs (no bounce) for opacity and color. Then scale the durations for video with [[ms-cross-system-consensus]].

**Why it works:** M3 is the most widely shipped token set. Hundreds of millions of people see these exact curves every day, so they read as "competent product" without drawing attention. The spatial/effects split stops color and opacity from wobbling, which looks cheap.

**Parameters:**

Easing (cubic-bezier, as shipped in the Jetpack Compose token source):

| Token | Bezier | Role |
|---|---|---|
| emphasized (cubic approximation) | 0.2, 0, 0, 1 | Hero moves that start and end on screen |
| emphasizedDecelerate | 0.05, 0.7, 0.1, 1 | Hero element **entering** |
| emphasizedAccelerate | 0.3, 0, 0.8, 0.15 | Hero element **leaving** |
| standard | 0.2, 0, 0, 1 | Utility move, start and end on screen |
| standardDecelerate | 0, 0, 0, 1 | Utility enter |
| standardAccelerate | 0.3, 0, 1, 1 | Utility exit |
| legacy (M2 "fast-out-slow-in") | 0.4, 0, 0.2, 1 | Neutral ease-in-out |
| legacyDecelerate / legacyAccelerate | 0, 0, 0.2, 1 / 0.4, 0, 1, 1 | |
| linear | 0, 0, 1, 1 | Opacity cross-dissolves, rotations |

On the web, "emphasized" is really a two-segment path. The single bezier above is the Compose approximation, and it is the one to use in Remotion.

Durations (ms → frames @30 / @60):

| short1–4 | 50, 100, 150, 200 → 1.5, 3, 4.5, 6 f / 3, 6, 9, 12 f |
|---|---|
| medium1–4 | 250, 300, 350, 400 → 7.5, 9, 10.5, 12 f |
| long1–4 | 450, 500, 550, 600 → 13.5, 15, 16.5, 18 f |
| extraLong1–4 | 700, 800, 900, 1000 → 21, 24, 27, 30 f |

Pairing for transitions (one secondary source, so medium confidence): an element that begins and ends on screen gets emphasized at 500 ms (15 f). Entering gets emphasizedDecelerate at 400 ms (12 f). Leaving for good gets emphasizedAccelerate at 200 ms (6 f). Exit takes about 0.5× the entrance.

Springs (damping ratio ζ / stiffness k, mass 1). Remotion `damping` = 2·ζ·√k:

| Scheme / token | ζ | k | Remotion {stiffness, damping} | Overshoot |
|---|---|---|---|---|
| Standard FastSpatial | 0.9 | 1400 | 1400, 67.3 | 0.15 % |
| Standard DefaultSpatial | 0.9 | 700 | 700, 47.6 | 0.15 % |
| Standard SlowSpatial | 0.9 | 300 | 300, 31.2 | 0.15 % |
| **Expressive** FastSpatial | 0.6 | 800 | 800, 33.9 | 9.5 % |
| **Expressive** DefaultSpatial | 0.8 | 380 | 380, 31.2 | 1.5 % |
| **Expressive** SlowSpatial | 0.8 | 200 | 200, 22.6 | 1.5 % |
| Effects Fast / Default / Slow (both schemes) | 1.0 | 3800 / 1600 / 800 | 3800, 123.3 / 1600, 80 / 800, 56.6 | 0 % |

Choose spring speed by footprint. Fast is for small elements (chip, icon, toggle). Default is for elements covering part of the frame (card, sheet). Slow is for full-frame moves. The rule "duration grows with area and travel distance" is explicit in the Material docs.

**Use when / Avoid when:** Use for UI demos, app promos, "clean/modern/Google-like" briefs, and data cards. Avoid for luxury, which needs slower curves with no Expressive bounce, and for maximalist work, which needs far more overshoot. Never use the Expressive FastSpatial 9.5 % bounce on text blocks larger than 1 line.

**Failure → Fix:**
- Opacity animated with a spatial spring wobbles past 1 → use an effects spring (ζ = 1) or `overshootClamping: true`.
- UI-speed springs in video look like a flicker: DefaultSpatial settles in about 5 f → stretch it with `durationInFrames` (12–24 f) so the curve shape stays and the time grows.
- Exit as slow as the enter makes the shot feel sluggish → exit = 0.5× the enter, with an accelerate curve.

**Verifiable check:** Grep the composition for bezier tuples, which must match a token in the table. For each spring, compute ζ = damping / (2√(stiffness·mass)). Opacity and color must have ζ ≥ 1. Spatial springs must have ζ ≥ 0.6 when the style is declared `material`. Exit duration must be ≤ 0.6× enter duration.

**Implementation:**
```ts
import {Easing, interpolate, spring} from 'remotion';

export const M3 = {
  ease: {
    emphasized: Easing.bezier(0.2, 0, 0, 1),
    emphasizedDecel: Easing.bezier(0.05, 0.7, 0.1, 1),
    emphasizedAccel: Easing.bezier(0.3, 0, 0.8, 0.15),
    standardDecel: Easing.bezier(0, 0, 0, 1),
    standardAccel: Easing.bezier(0.3, 0, 1, 1),
  },
  ms: {short4: 200, medium2: 300, medium4: 400, long2: 500, extraLong1: 700},
  spring: {
    expressiveDefaultSpatial: {mass: 1, stiffness: 380, damping: 31.2},
    expressiveFastSpatial: {mass: 1, stiffness: 800, damping: 33.9},
    standardDefaultSpatial: {mass: 1, stiffness: 700, damping: 47.6},
    defaultEffects: {mass: 1, stiffness: 1600, damping: 80, overshootClamping: true},
  },
} as const;

// Entering hero: 400 ms emphasized-decelerate, scaled x1.5 for video => 18 f @30
export const enter = (frame: number, fps: number) =>
  interpolate(frame, [0, Math.round(0.6 * fps)], [0, 1], {
    easing: M3.ease.emphasizedDecel, extrapolateRight: 'clamp',
  });

// Spatial spring stretched to video length while keeping its shape
export const pop = (frame: number, fps: number) =>
  spring({frame, fps, config: M3.spring.expressiveDefaultSpatial, durationInFrames: 18});
```

**Related:** [[spring-config-translation]] [[ms-cross-system-consensus]] [[style-premium-tech-minimal]] [[adjective-parameter-map]]
