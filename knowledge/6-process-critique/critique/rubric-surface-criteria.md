---
id: rubric-surface-criteria
layer: 6-process-critique
tags: [rubric, scoring, cohesion, cinematography, finishing, legibility, audio-sync]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [hefest-cinematic-layer, wcag-21, netflix-timed-text, brysbaert-reading-rate, itu-bt1359, librosa-docs, remotion-docs]
---

# Rubric operationalized (2/2): cohesion, cinematography, finishing, legibility, audio sync

**Rule:** Score these five from measurable signals plus a short, frame-referenced model judgement. Cohesion must be 3. The others must be ≥ 2.

**Why it works:** These criteria separate "correct" motion from motion that feels authored. Most of them can be reduced to numbers: palette distance, contrast ratio, on-screen duration, onset offset, grain and blur presence.

**Parameters:**

**Cohesion (must be 3)**
- 0: each shot has its own palette, easing and shape vocabulary.
- 1: shared palette only.
- 2: shared palette and easing, but ≥ 1 shot introduces a foreign shape or camera behavior.
- 3: every frame's dominant 5 colors (k-means) lie within ΔE2000 ≤ 10 of the thesis palette (A). Every easing or spring call in code imports from `motion.ts` (A, by grep). Each shot's hero shape derives from the mother-shape (M). Camera behavior matches the thesis (A for 3D: camera keys follow one rule, such as always pushing in).

**Cinematography**
- 0: static, orthographic-looking camera. Uniform flat light (luma histogram of the hero object spans < 30% of the range).
- 1: camera moves, but on linear paths with no lens choice.
- 2: a lens is chosen (FOV logged), and the light has key/fill but no rim, so the silhouette merges with the background.
- 3: focal length matches intent (24–35 mm drama, 50 mm neutral, 85 mm+ intimate). Key:fill ratio is 2:1 to 8:1. A rim or edge light separates the silhouette (edge luma contrast ≥ 1.5:1 against the background) (A on frames). Camera paths are eased and arced. DoF or parallax creates ≥ 2 depth planes (M).

**Finishing**
- 0: raw digital look: perfect edges, flat fills, no blur on fast moves.
- 1: one finishing layer only.
- 2: motion blur and grain present, but grade or banding issues remain.
- 3: motion blur on any element moving > 8 px/f (A: edge-smear width > 0 on those frames). Grain at 2–6% amplitude with temporal variation (A: frame-to-frame high-pass residual of a static region is non-zero). No banding (A: see [[fail-aliasing-jitter-banding]]). A coherent grade with no clipped highlights > 0.5% of pixels outside intentional glows (A).

**Legibility**
- 0: text leaves before it can be read, or contrast is < 3:1.
- 1: readable hold but low contrast over busy backgrounds.
- 2: hold and contrast pass, but text sits outside the 9:16 safe zone or below the minimum size.
- 3: every text block holds ≥ `0.4 s + chars/15 s` (on-screen, fully resolved) (A from code). Contrast ≥ 4.5:1 against the local background (≥ 7:1 over moving imagery) (A). Cap height ≥ 3.5% of frame height on 9:16 (A). Text sits inside the safe area: top 14% and bottom 20% are kept clear of key copy on 9:16 social (A).

**Audio sync**
- 0: visual accents ignore the track.
- 1: cuts are on-beat but motion accents are not.
- 2: ≥ 60% of accents within ±2 f of onsets.
- 3: ≥ 80% of cuts and impacts within ±2 f (±67 ms @30 fps) of a beat or onset (A). Audio is never later than video by > 2 f on hits. The broadcast detectability window is about 45 ms audio-early to 125 ms audio-late, and a hit that sounds early reads as wrong fastest. There is a sound accent on every bridge.

**Use when / Avoid when:** Use on every audit. Silent pieces score audio sync as N/A only if the brief says the piece will play muted. Otherwise a track is mandatory.

**Failure → Fix:** Cohesion → [[fail-inconsistent-motion-language]]. Cinematography → [[fail-flat-lighting-demo-3d]]. Finishing → [[fail-no-motion-blur]] and [[fail-aliasing-jitter-banding]]. Legibility → [[fail-text-exits-before-read]]. Over-finished → [[fail-effect-overuse]].

**Verifiable check:** See [[automated-metrics-toolkit]] for the scripts. Every automated signal is stored with its frame range.

**Implementation:**
```ts
// WCAG relative-luminance contrast, applied to text color vs sampled local background
const lin = (c: number) => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const L = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const contrast = (a: number[], b: number[]) => {
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
```

**Related:** [[rubric-structure-criteria]] [[automated-metrics-toolkit]]
