---
id: accent-and-palette-evolution
layer: 2-visual-language
tags: [color, palette, accent, visual-thesis, cohesion]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [von-restorff, feature-integration-popout, equiluminant-popout, wcag-contrast]
---

# Palette with planned evolution, and the single accent

**Rule:** A piece has 2–3 base colors plus exactly 1 accent. The accent is reserved for the focal/emphasis/CTA and covers ≤ 10% of any frame. The palette evolves along a planned path (start key → end key), not shot by shot. The CTA shot is where the accent finally owns the frame or the focal.

**Why it works:** The accent works by isolation (von Restorff) and single-feature pop-out. Every non-focal use of it weakens the cue. Pop-out from hue alone is unreliable without a luminance difference, so the accent must also differ in lightness. A planned evolution (e.g. night-blue → CTA orange) gives the piece a color arc that mirrors the narrative arc and makes the final frame feel earned. Random per-shot palettes break the visual thesis.

**Parameters:**
- **Palette size:** base 2–3 (one dark, one light, optionally one mid), plus 1 accent. Neutrals (pure black/white/grays) don't count.
- **Accent area:** ≤ 10% of frame pixels on normal beats, ≤ 35% on the CTA/payoff beat. A full-frame accent appears only as a deliberate color-flood transition (see [[color-as-transition]]).
- **Accent luminance:** accent vs dominant background ΔL* ≥ 30 (OKLab ΔL ≥ 0.3). Accent vs base text ΔL* ≥ 20.
- **Accent uses per shot:** ≤ 1 element (or 1 element + its emphasis word if they are the same idea).
- **Evolution path:** define 2–4 palette keyframes on the timeline, mapped to narrative acts (hook / build / payoff / CTA). Interpolate in OKLCH. Per cut, the hue shift is ≤ 30°, except at one deliberate act break.
- **Saturation budget:** at most one high-chroma color in a frame at a time (normally the accent). Base colors chroma ≤ 0.12 in OKLCH.
- **Loop:** if the piece loops, the last frame's dominant color should equal the first frame's (ΔE2000 ≤ 5).

**Use when / Avoid when:** Every piece. Brand palettes with 4+ colors: choose the 2–3 that fit the thesis, and promote one brand color to accent. Avoid using the accent for decoration, backgrounds or secondary text.

**Failure → Fix:**
- Accent color on the logo, headline, icon and button in the same shot → keep it only on the focal element. Move the others to a base color.
- Shot palettes jump around (purple, then teal, then orange) with no plan → set palette keyframes per act and re-grade shots to the nearest interpolated palette.
- The accent is the same lightness as the background (e.g. saturated red on mid-gray) → push it lighter or darker by ≥ 30 L*.

**Verifiable check:** Per sampled frame, classify pixels by nearest palette color (ΔE2000 < 10). Accent share ≤ 0.10 (≤ 0.35 on frames tagged CTA/payoff). Count distinct high-chroma clusters (C > 0.15) ≤ 1. Per cut, compare dominant hue across cut−1/cut+1: Δhue ≤ 30° unless the cut is flagged `actBreak`.

**Implementation:**
```ts
import {interpolateColors, useCurrentFrame} from 'remotion';

// Palette keyframes per act; Remotion interpolates colors over frames.
const ACT_FRAMES = [0, 90, 300, 420];               // hook, build, payoff, CTA (15 s @30 = 450 f)
const BG = ['#0B1026', '#14213D', '#1F2A44', '#2B1A12'];  // night-blue drifting warm
export const ACCENT = '#FF7A1A';                    // single accent, reserved

export const useBackground = () => interpolateColors(useCurrentFrame(), ACT_FRAMES, BG);
```

**Related:** [[mother-shape]] · [[emphasis-words]] · [[luminance-contrast-in-motion]] · [[color-as-transition]]
