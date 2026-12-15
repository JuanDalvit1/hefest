---
id: fail-weightless-stops
layer: 6-process-critique
tags: [failure, weight, follow-through, overshoot, spring, settle]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [illusion-of-life, williams-survival-kit, remotion-docs]
---

# Failure: weightless stops (no anticipation, overshoot, overlap or settle)

**Rule:** Large moves anticipate and settle. Mass decides the overshoot (heavier means less overshoot and a longer settle). Attached or secondary parts stop 2–6 f after the main body.

**Why it works:** Momentum carries matter past its target. Parts that hang off a body lag behind it (follow-through and overlapping action). An instant stop at full speed implies infinite deceleration, which the eye reads as weightless, digital and "cheap". Anticipation tells the viewer where motion will go, so it can be followed.

**Parameters (at 30 fps):**
- Anticipation: a counter-move of 10–20% of the amplitude over 4–8 f, only for moves over ~15% of the frame or for deliberate "pop" accents.
- Overshoot by character (Remotion `spring`, mass 1):
  - Heavy or premium: stiffness 100–140, damping 22–30. About 0–2% overshoot, settles in 20–30 f.
  - Neutral: stiffness 170, damping 18–22. About 3–6% overshoot.
  - Light or playful: stiffness 200–300, damping 10–14. About 8–15% overshoot with 1–2 visible oscillations.
  - Remotion's default `{mass:1, stiffness:100, damping:10}` is bouncy. Never accept it unreviewed.
- Overlap: children or parts start 1–3 f late and stop 2–6 f after the parent. Rotation lag on hanging parts is 3–10°.
- Squash/stretch (organic objects only): stretch along velocity up to 1.15 with an area-preserving `sy = 1/sx`, and squash at impact for 2–4 f.
- Settle time limit: oscillation must decay below 0.5 px within 30 f, or it reads as jelly.

**Use when / Avoid when:** Use for every object with implied mass: cards, logos, products, letters. Avoid overshoot on data values (a chart overshooting a value lies), on precise UI alignment for enterprise tone, and on text baselines in long reads. On those, use critically damped motion (`overshootClamping: true`).

**Failure → Fix:**
- A card slides in with ease-out and stops dead with no residual → replace it with a spring (stiffness 170, damping 20), or add a keyed 3% overshoot and settle over 8 f.
- Everything bounces the same amount → map overshoot to mass: logo 2%, icons 8%, particles 12%.
- Group moves as one rigid block → offset each child's start by 1–2 f and give its spring slightly lower stiffness (−10%).
- Infinite wobble → raise damping until the ratio `damping / (2·√(stiffness·mass)) ≥ 0.6` for non-playful tones.

**Verifiable check:**
- Frames: from the 95th-percentile speed, a drop from > 6 px/f to < 0.5 px/f in one frame = weightless stop ([[automated-metrics-toolkit]]).
- Code: a transform interpolation that ends at full speed (easing derivative at t=1 > 0.2) with no following spring or keyed settle.
- Code: spring configs not imported from the thesis `motion.ts`.

**Implementation:**
```ts
import { spring, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
const f = useCurrentFrame(); const { fps } = useVideoConfig();
const antic = interpolate(f, [0, 6], [0, -0.15], { extrapolateRight: 'clamp' }); // wind-up 15%
const main = spring({ frame: f - 6, fps, config: { mass: 1, stiffness: 170, damping: 20 } });
const childLag = spring({ frame: f - 9, fps, config: { mass: 1, stiffness: 150, damping: 18 } }); // overlap
const x = (antic + main) * 600;
const childX = (antic + childLag) * 600;
```

**Related:** [[fail-linear-easing-uniform-timing]] [[rubric-structure-criteria]]
