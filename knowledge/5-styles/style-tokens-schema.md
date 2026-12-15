---
id: style-tokens-schema
layer: 5-styles
tags: [style, tokens, schema, quality-gate]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [m3-motion-tokens-src, carbon-motion, remotion-spring-docs]
---

# Style tokens: the one object every style recipe fills in

**Rule:** A "style" in Hefest is not a mood board. It is a filled `StyleTokens` object. The visual thesis (doctrine §2) picks exactly **one primary style**, plus optionally **one texture overlay** from another style (grain, halftone, glass). Every animation in the piece reads its numbers from that object, and nothing is hard-coded inside shots.

**Why it works:** Cohesion ("one piece, one thread") is guaranteed when every duration, curve, color and camera move comes from a single source. The quality gate can then check the render against declared numbers rather than taste.

**Parameters:** the fields and their legal ranges (frames @30 fps; multiply by 2 at 60 fps, by 0.8 at 24 fps):

| Field | Meaning | Global legal range |
|---|---|---|
| `enter` / `exit` / `micro` / `hero` | durations in frames | micro 1–5, enter 4–30, hero 12–45, exit ≤ 0.7× enter (brutalist excepted) |
| `ease.enter/exit/move` | bezier tuples | from [[ms-cross-system-consensus]] or the style card |
| `spring` + `overshootPct` | `{stiffness, damping}` + [min, max] | overshoot 0–35 % |
| `staggerFrames` | delay between siblings | 0–6 f; total stagger ≤ 40 % of the shot |
| `shotSeconds` | [min, max] shot length | 0.4–3.0 s (doctrine cap 3 s) |
| `palette` | hue count, saturation and lightness bands, temperature | hues 1–5; saturation as OKLCH chroma |
| `texture` | grain amplitude, halftone, blur, noise | grain 0–12 % luminance RMS |
| `camera` | mode, energy 0–4, push %/s, max roll ° | see [[adjective-parameter-map]] for the energy scale |
| `type` | family class, weights, tracking, case | — |
| `bridges` | preferred invisible-cut techniques (doctrine §4.1), ranked | ≥ 3 |

Camera energy scale (shared by all cards):
- **0** locked.
- **1** drift: ≤ 2 % scale/s, ≤ 1°/s.
- **2** push or orbit: 2–5 %/s, ≤ 5°/s.
- **3** dynamic: 5–12 %/s, whip pans of 6–10 f, roll ≤ 8°.
- **4** aggressive: punch zooms 10–20 % in 2–4 f, shake 1–3 % of frame, roll ≤ 15°.

**Use when / Avoid when:** Always. A piece with no filled StyleTokens object cannot pass the gate.

**Failure → Fix:**
- Durations typed inline in shot components, causing drift between shots → import them from `tokens`.
- Two primary styles mixed (glass + brutalist), which gives an incoherent motion language → keep one primary and borrow only texture from the second.
- Palette with more than 3 hues + 1 accent (doctrine §2) → collapse to analogous hues.

**Verifiable check:** Static analysis finds no numeric literal used as a duration or bezier argument outside `tokens.ts`. Every `spring()` config is a reference to `tokens.spring`. Rendered frames are checked for hue count (k-means, k = 6, clusters > 3 % of area) ≤ `palette.maxHues + 1`.

**Implementation:**
```ts
export type Bezier = readonly [number, number, number, number];
export type CameraEnergy = 0 | 1 | 2 | 3 | 4;

export interface StyleTokens {
  name: string;
  fps: 30 | 24 | 60;
  frames: {micro: number; enter: number; exit: number; hero: number};
  ease: {enter: Bezier; exit: Bezier; move: Bezier};
  spring: {mass: 1; stiffness: number; damping: number; overshootClamping?: boolean};
  overshootPct: readonly [number, number];
  staggerFrames: number;
  shotSeconds: readonly [number, number];
  palette: {maxHues: number; chroma: readonly [number, number]; lightness: readonly [number, number];
    temperature: 'cool' | 'neutral' | 'warm'; accentAreaPct: number};
  texture: {grainPct: number; halftone?: boolean; blurPx?: number; stepFps?: number};
  camera: {energy: CameraEnergy; pushPctPerSec: number; maxRollDeg: number; ortho?: boolean};
  type: {family: 'grotesk' | 'geometric' | 'serif' | 'mono' | 'condensed' | 'rounded' | 'mixed';
    weights: readonly [number, number]; trackingPct: number; uppercase: boolean};
  bridges: readonly string[];
}

/** Rescale a 30-fps token set to another fps */
export const atFps = (t: StyleTokens, fps: 24 | 60): StyleTokens => {
  const k = fps / t.fps;
  const r = (n: number) => Math.max(1, Math.round(n * k));
  return {...t, fps, staggerFrames: r(t.staggerFrames),
    frames: {micro: r(t.frames.micro), enter: r(t.frames.enter), exit: r(t.frames.exit), hero: r(t.frames.hero)}};
};
```

**Related:** [[style-selection-from-brief]] [[adjective-parameter-map]] [[spring-config-translation]]
