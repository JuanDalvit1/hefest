---
id: style-bold-maximalist-social
layer: 5-styles
tags: [style, maximalist, social, energetic, pop]
applies_to: [2d, 3d, type]
confidence: medium
sources: [trend-roundups, valdez-mehrabian-1994, kinematics-emotion, illusion-of-life]
---

# Style: bold maximalist social

**Rule:** Maximalism is built from **high arousal on every channel at once**, tightly timed. Saturated clashing color (3–4 hues, chroma ≥ 0.18), punchy springs with 10–25 % overshoot, 2–3 f squash-and-stretch on impact, punch-zooms of 8–15 % in 3 f, and shots of 0.5–1.5 s locked to the beat. Chaos lives in the *content*. The *timing* stays strict.

**Why it works:** Speed is the most consistent kinematic cue for perceived arousal (animated-shape studies), and saturation is the strongest color driver of arousal (Valdez & Mehrabian 1994: arousal ≈ 0.60·S − 0.31·B). Pattern breaks every 0.5–1.5 s re-trigger the orienting response, which keeps a scrolling viewer watching (doctrine §7). Strict beat-locking stops the piece from feeling random.

**Parameters:**

| Dimension | Value |
|---|---|
| Enter | 150–300 ms → 4–9 f @30 |
| Exit | 100–170 ms → 3–5 f, accelerate 0.9, 0.1, 1, 0.2 into the cut |
| Spring | `playful` → `cartoon`: ζ 0.4–0.6, k 260–400 (10–25 % overshoot) |
| Squash & stretch | on landing: scaleY 0.8 / scaleX 1.2 for 2 f, then spring back; volume conserved (sx·sy ≈ 1) |
| Punch zoom | +8–15 % scale in 2–3 f on the beat, settle over 6–8 f |
| Camera shake | on impacts only: 1–3 % of frame, decays to 0 in 4–6 f, noise not sine |
| Stagger | 1–2 f; burst groups of 3–7 items |
| Shots | 0.5–1.5 s; cut rate 1–2 / s; micro shots 8–15 f every 3–4 shots |
| Palette | 3–4 hues, chroma 0.18–0.3, at least one complementary pair; L contrast ≥ 0.45 between text and bg; bg changes every 2–4 shots |
| Texture | halftone dots, sticker outlines 4–8 px (@1080 w), hard drop shadow offset 8–16 px no blur |
| Type | ultra-bold/condensed 800–900; outlines + fill; 3D extrude 4–10 layers; words scale 1.0 → 1.15 → 1.0 on beat |
| Bridges (ranked) | color flood · scale-through · foreground pass (sticker slaps over lens) · fragment & reassemble |

**Use when / Avoid when:** Use for Gen-Z, sales and drops, food, gaming, music, events and creator content. Avoid for finance and health trust messages, luxury, and B2B decision-makers. Even then, reuse its *pace* only, at 70 %.

**Failure → Fix:**
- Visual noise with no focal point → one hero element per beat at ≥ 2× the scale of others. Everything else ≤ 50 % opacity or chroma.
- Overshoot on everything, which reads as wobbly jelly → overshoot on landings only. Background layers get ζ ≥ 0.8.
- Shake on every cut, which tires the viewer → shake only on ≤ 1 in 3 beats.
- Colors vibrating against each other at equal lightness → keep ΔL ≥ 0.2 between adjacent saturated fills.

**Verifiable check:** Median shot ≤ 1.5 s. ≥ 60 % of cuts fall within ±1 f of a beat. Hero overshoot is measured at 10–25 %. Text/bg luminance contrast is ≥ 4.5 : 1 on every text frame. At most 1 element has scale velocity > 30 %/f per frame.

**Implementation:**
```ts
import {interpolate, spring} from 'remotion';
import type {StyleTokens} from './style-tokens-schema';

export const maximalist: StyleTokens = {
  name: 'bold-maximalist-social', fps: 30,
  frames: {micro: 2, enter: 7, exit: 4, hero: 9},
  ease: {enter: [0.1, 0.9, 0.2, 1], exit: [0.9, 0.1, 1, 0.2], move: [0.8, 0, 0.2, 1]},
  spring: {mass: 1, stiffness: 300, damping: 16},   // zeta 0.46 -> ~20 %
  overshootPct: [10, 25], staggerFrames: 2, shotSeconds: [0.5, 1.5],
  palette: {maxHues: 4, chroma: [0.18, 0.3], lightness: [0.45, 0.9], temperature: 'warm', accentAreaPct: 35},
  texture: {grainPct: 3, halftone: true},
  camera: {energy: 4, pushPctPerSec: 8, maxRollDeg: 12},
  type: {family: 'condensed', weights: [800, 900], trackingPct: -1, uppercase: true},
  bridges: ['color-flood', 'scale-through', 'foreground-pass', 'fragment-reassemble'],
};

/** Landing squash: 2 f squash then spring back, volume-preserving */
export const squash = (frame: number, fps: number, landAt: number) => {
  const s = spring({frame: frame - landAt, fps, config: maximalist.spring});
  const sy = interpolate(s, [0, 1], [0.8, 1]);
  return {scaleX: 1 / sy, scaleY: sy};
};

/** Punch zoom on beat: +12 % in 3 f, settle in 7 f */
export const punch = (frame: number, beat: number) =>
  1 + interpolate(frame - beat, [0, 3, 10], [0, 0.12, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
```

**Related:** [[spring-config-translation]] [[adjective-parameter-map]] [[style-collage-mixed-media]]
