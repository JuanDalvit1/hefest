---
id: fail-inconsistent-motion-language
layer: 6-process-critique
tags: [failure, cohesion, motion-language, design-tokens, thesis]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [material-motion, ibm-carbon-motion, apple-hig-motion, hefest-doctrine]
---

# Failure: inconsistent motion language

**Rule:** All timing, easing, spring and overshoot values come from one tokens module derived from the visual thesis. No easing, spring config or duration literal may appear outside it. The same kind of action (enter, exit, transfer, emphasis) always uses the same token.

**Why it works:** Viewers learn the physics of a piece within seconds. If a card springs bouncily in shot 1 and glides critically damped in shot 3, the world feels authored by different hands. Published motion systems (Material's easing and duration tokens, Carbon's "productive vs expressive" curves) solve this with small token sets mapped to roles. Hefest applies the same idea to the whole piece.

**Parameters:**
- Token set size: 3 easing curves (enter, exit, move) + 2 springs (settle, playful accent) + 4 durations (short 6–8 f, medium 12–16 f, long 20–28 f, bridge 8–15 f). More tokens than that means the language is not defined.
- Tone mapping examples:
  - Premium or calm: `move (0.65,0,0.35,1)`, settle spring stiffness 120 / damping 26, overshoot 0–2%.
  - Energetic: enter `(0.16,1,0.3,1)`, spring 220/14, overshoot 8–12%.
  - Productive UI: Carbon-like "productive" curves, short durations.
- Camera language: one rule per piece (always pushing in, always truck-left, locked off with object motion only). At most 1 deliberate break, placed on the climax.
- Mother-shape vocabulary: corner radius, stroke weight and shape family are shared. Stroke width varies ≤ ±25% across shots.

**Use when / Avoid when:** Use for all pieces. Deliberate contrast, such as a calm build followed by an energetic payoff, is allowed when both modes are declared tokens and the switch happens once, on a beat.

**Failure → Fix:**
- Each shot written separately with ad-hoc values → extract them into `motion.ts` and replace the literals.
- Bouncy icons next to stiff text → decide on one language. Use the same spring at a smaller amplitude.
- Shot 4 suddenly orbits while every other shot pushes in → re-block shot 4 as a push-in, or make it the single declared climax break.

**Verifiable check:**
- Code: `grep -nE "Easing\.(bezier|in|out|inOut)|stiffness|damping" src/ | grep -v motion.ts` must return nothing.
- Frames: per element type, the measured overshoot (peak/final − 1) has stdev ≤ 3 percentage points across shots. Settle duration varies ≤ 30%.

**Implementation:**
```ts
// motion.ts — the only place motion numbers live
import { Easing } from 'remotion';
export const MOTION = {
  ease: { enter: Easing.bezier(0.16, 1, 0.3, 1), exit: Easing.bezier(0.7, 0, 0.84, 0), move: Easing.bezier(0.65, 0, 0.35, 1) },
  spring: { settle: { mass: 1, stiffness: 150, damping: 22 }, accent: { mass: 1, stiffness: 240, damping: 14 } },
  dur: { short: 7, medium: 14, long: 24, bridge: 10 },
  camera: 'push-in' as const,
} as const;
```

**Related:** [[fail-effect-overuse]] [[rubric-surface-criteria]] [[pipeline-stage-gates]]
