---
id: style-brutalist
layer: 5-styles
tags: [style, brutalist, edgy, raw, typography]
applies_to: [2d, type, ui]
confidence: low
sources: [trend-roundups, fluentui-tokens-src, wcag-flash]
---

# Style: brutalist

**Rule:** Brutalism removes *easing* rather than adding it. Moves are **instant (0 f), linear, or stepped** (2–4 discrete positions). Use raw system or mono type at extreme sizes, pure black/white plus one alarm color, visible grid lines and borders, and no shadows, blur, gradients or rounded corners. To stay inside the invisible-cut doctrine, shots are bridged by **hard graphic continuity**: same rule lines, same block positions and color floods.

**Why it works:** Every published motion system eases motion to feel natural. Deliberately refusing that signals "unpolished on purpose", which reads as edgy, honest and anti-corporate. Because the eye cannot track a 0 f move, attention shifts to layout and content. The confidence is low because this is stylistic convention, not research.

**Parameters:**

| Dimension | Value |
|---|---|
| Moves | 0 f (cut-in place) · linear 2–6 f · stepped: 3–4 positions held 2–3 f each |
| Ease | linear 0, 0, 1, 1 or `steps(n)`; NO decelerate curves |
| Overshoot | 0 %; no springs |
| Exits | 0–2 f; exit duration may equal enter (doctrine law “exit faster” is moot at 0 f) |
| Stagger | 1 f or 0 (all at once); or row-by-row typewriter at 1 char/f |
| Shots | 0.4–1.5 s; cut rate 1–2 / s, strictly on beats |
| Layout | visible 1–4 px rules, grid exposed; blocks may overlap; deliberate off-grid offsets of exactly 1 module |
| Palette | #000 / #FFF + 1 alarm color (chroma ≥ 0.25: acid green, safety orange, pure red, ultramarine); inverted shots (black↔white swap) as pattern breaks |
| Texture | none, or 1-bit dithering on images (ordered Bayer 4×4/8×8) |
| Camera | energy 0; framing changes by cut-in-place crops (×1.5–3 scale jumps) |
| Type | mono or default grotesk; 400 and 900 only; sizes jump in ×2 steps; uppercase; tracking 0; underlines and boxes as emphasis |
| Bridges (ranked) | silhouette/position match (block stays, content swaps) · color flood (alarm color block grows by steps) · line continuation (rule line extends into next layout) · inversion flash 1–2 f |

**Use when / Avoid when:** Use for streetwear, indie music, dev tools aimed at developers, art and design schools, provocative campaigns and "edgy, raw, anti-establishment". Avoid for trust-critical (health, finance) or broad mass-market audiences, and for anything that needs warmth.

**Failure → Fix:**
- Brutalist layout with smooth eased motion, which mixes languages → linear or stepped only.
- Random hard cuts with no continuity, which violates doctrine §4 → keep one block or rule line persistent across each cut.
- Inversion flashes too frequent, which is a photosensitivity risk → at most 3 full-frame luminance flips per second (WCAG 2.3.1 general flash threshold). Keep flashes ≥ 10 f apart.

**Verifiable check:** No bezier other than linear and no spring in the composition. Rendered frames contain only the black, white and alarm hue clusters (±ΔE 5). Each cut has at least one element whose bounding box is identical (±2 px) on both sides. The full-frame flash count is ≤ 3 per second.

**Implementation:**
```ts
import {interpolate} from 'remotion';

/** Stepped move: n discrete positions, each held `hold` frames */
export const stepped = (frame: number, start: number, from: number, to: number, n = 3, hold = 2) => {
  const i = Math.min(n, Math.max(0, Math.floor((frame - start) / hold)));
  return from + ((to - from) * i) / n;
};

export const linearMove = (frame: number, start: number, dur: number, from: number, to: number) =>
  interpolate(frame, [start, start + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const BRUTAL = {black: '#000000', white: '#FFFFFF', alarm: '#2BFF00', rulePx: 2, maxFlashPerSec: 3};
```

**Related:** [[style-kinetic-swiss-typographic]] [[adjective-parameter-map]]
