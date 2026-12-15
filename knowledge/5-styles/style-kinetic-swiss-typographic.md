---
id: style-kinetic-swiss-typographic
layer: 5-styles
tags: [style, kinetic-type, swiss, grid, typography]
applies_to: [2d, type]
confidence: medium
sources: [trend-roundups, carbon-motion, fluentui-tokens-src]
---

# Style: kinetic Swiss / typographic

**Rule:** The type *is* the image. Use a strict grid of 6–12 columns, flat color, 2 colors + 1 signal color, and moves only along grid axes (0°/90°). Moves are fast and snap into place (6–10 f, steep in-out, 0 % overshoot) and are followed by **holds of 8–15 f** so every word is read. The cut is locked to the beat.

**Why it works:** International-style layout gets its tension from scale contrast and alignment. When motion keeps those constraints (axis-aligned, snapping to grid lines), the eye can predict where the next element lands, and reading speed goes up. The steep in-out gives energy without wobble. The holds guarantee legibility on a phone. Kinetic type is the trend most often cited in the 2026 motion roundups.

**Parameters:**

| Dimension | Value |
|---|---|
| Move | 200–330 ms → 6–10 f @30 |
| Hold after landing | 8–15 f minimum (≥ 250 ms per word of ≤ 6 letters) |
| Ease | expo in-out 0.87, 0, 0.13, 1 (moves), Fluent decelMax 0.1, 0.9, 0.2, 1 (enters) |
| Spring | none (bezier only); overshoot 0 % |
| Stagger | per letter 1 f, per word 2–3 f, per line 3–4 f; reading order only |
| Shots | 0.5–1.5 s; cut rate 1–1.6 / s; cut on every 1–2 beats at 120 BPM |
| Grid | 8-column (9:16) with 4 % frame margin; baseline grid 1/48 frame height; everything snaps |
| Scale contrast | headline : secondary ≥ 4 : 1; hero word may fill 80–95 % of frame width |
| Palette | 2 base colors (e.g., off-white L 0.96 + black L 0.12) + 1 signal (chroma ≥ 0.2, red-orange hue 25–40° in OKLCH) |
| Texture | none; flat fills; no shadows; no blur except 2–4 f directional motion blur on moves |
| Camera | energy 0–1; 2D only; occasional grid-aligned pan |
| Type | grotesk; weights 700–900 headline, 400–500 secondary; tracking −2 to −4 % headlines, 0 to +2 % small caps labels; uppercase allowed; tabular numbers |
| Masks | line-by-line reveal through rectangular masks (text slides up 100 % of line height inside its own mask) |
| Bridges (ranked) | dive into a letter counter (“o”, “a”) · line continuation (rule line becomes the next baseline) · letter as mask · color flood from the signal color |

**Use when / Avoid when:** Use for manifesto copy, announcements, quote cards, events, design, architecture, editorial, and briefs with lots of text and few assets. Avoid for product-detail hero shots, which need imagery, and for "cute" or "warm" audiences unless you switch to a rounded typeface.

**Failure → Fix:**
- Diagonal or eased-in-arc movement that breaks the grid → constrain to x or y and snap.
- No holds, so words can't be read → enforce a hold of ≥ 8 f, or split the sentence across shots.
- More than 3 typefaces → 1 family, 2 weights.
- Bouncy letters that read as a "template" → 0 % overshoot, steep in-out.

**Verifiable check:** Every text element's final x/y lies on a declared grid line within ±1 px. No rotation outside {0°, 90°}. For every word, frames at rest ≥ 8. Rendered hue count is ≤ 3.

**Implementation:**
```ts
import {Easing, interpolate} from 'remotion';
import type {StyleTokens} from './style-tokens-schema';

export const swissType: StyleTokens = {
  name: 'kinetic-swiss', fps: 30,
  frames: {micro: 2, enter: 8, exit: 6, hero: 10},
  ease: {enter: [0.1, 0.9, 0.2, 1], exit: [0.9, 0.1, 1, 0.2], move: [0.87, 0, 0.13, 1]},
  spring: {mass: 1, stiffness: 400, damping: 40, overshootClamping: true},
  overshootPct: [0, 0], staggerFrames: 2, shotSeconds: [0.5, 1.5],
  palette: {maxHues: 1, chroma: [0, 0.25], lightness: [0.12, 0.96], temperature: 'neutral', accentAreaPct: 15},
  texture: {grainPct: 0},
  camera: {energy: 0, pushPctPerSec: 0, maxRollDeg: 0},
  type: {family: 'grotesk', weights: [500, 900], trackingPct: -3, uppercase: true},
  bridges: ['dive-into-detail', 'line-continuation', 'object-mask', 'color-flood'],
};

/** Line reveal: text rises 100 % of line height inside its own overflow-hidden mask */
export const lineReveal = (frame: number, start: number) =>
  interpolate(frame, [start, start + swissType.frames.enter], [100, 0], {
    easing: Easing.bezier(...swissType.ease.enter), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }); // translateY(%)
```

**Related:** [[style-brutalist]] [[adjective-parameter-map]] [[style-tokens-schema]]
