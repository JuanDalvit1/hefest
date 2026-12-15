---
id: text-reveal-methods
layer: 2-visual-language
tags: [kinetic-type, reveal, mask, stagger, variable-fonts, tracking]
applies_to: [type]
confidence: medium
sources: [material-m1-choreography, carbon-motion, rsvp-comprehension, remotion-docs]
---

# Text reveal methods and when each one fits

**Rule:** Pick the reveal by word count and beat role, keep the reveal ≤ 0.5 s (≤ 15 frames @30) for anything that must be read, and give every reveal in a piece the same family (see [[motion-signature]]).

**Why it works:** The reveal is overhead charged against the reading budget (see [[reading-time-budget]]). Revealing by meaningful unit (word, line) supports reading, while per-character reveals turn the text into an image before it becomes language. A clipped mask reveal keeps the glyph shape intact from its first frame, so recognition starts before the motion ends.

**Parameters (durations @30 fps):**
| Method | What moves | Unit stagger | Per-unit duration | Best for | Limit |
|---|---|---|---|---|---|
| Mask slide (clip from baseline) | glyphs translate 100%→0 of line height inside an overflow-hidden line | lines 4–6 f | 8–14 f, strong ease-out | headlines, default | — |
| Per-word pop | opacity 0→1 + y 20–40 px or scale 0.8→1 | 3–5 f, or snapped to 1/8 beat | 8–12 f | VO-synced captions, punchy lines | ≤ 8 words |
| Per-character | opacity/y/rotation per glyph | 1–2 f | 8–10 f | 1–2 word hero, logo names | ≤ 20 chars total |
| Line by line | whole line, mask or fade+y | 6–10 f | 12–18 f | 2-line statements | ≤ 2 lines |
| Tracking collapse | letter-spacing +0.3–0.6 em → target, plus fade | — | 15–24 f, ease-out | premium/calm theses | short words only |
| Weight morph (variable font) | `wght` 100–300 → 700–900 | — | 10–20 f | emphasis, "gaining strength" | fixed-width container or monospace-advance font |
| Blur-in | blur 12–20 px → 0 + opacity | per word 3 f | 8–12 f | soft/dreamy theses | blur ≤ 20 px |
| Typewriter | chars appear, no easing | 1 char / 1–2 f | — | code/terminal looks | ≤ 30 chars |
- **Total reveal cap:** ≤ 15 frames for text that must be read in a ≤ 3 s shot, and ≤ 24 frames for a hero word on a payoff beat.
- **Overshoot:** ≤ 5% for readable text. Larger overshoot (10–20%) only on 1-word hero hits.
- **Weight morph reflow:** changing `wght` changes advance widths, so neighbouring glyphs jitter. Either animate only isolated words, use a font with uniform advance widths across weights, or set each glyph in an absolutely positioned box.
- **Exit:** 50–70% of entrance duration. Reverse mask or fade 4–6 frames, or continue along the flow vector (see [[direction-of-flow]]).

**Use when / Avoid when:** Mask slide is the safe default. Avoid per-char reveals on sentences, random-order letter reveals on anything readable, and stacking two reveal methods on one line (e.g. blur + per-char + tracking).

**Failure → Fix:**
- A per-char reveal on a 7-word sentence takes 1.4 s → switch to per-word (3 f) or mask by line.
- Mask reveal shows clipped descenders (g, p, y) → set the clip box to line-height ≥ 1.15 em, with 0.1 em padding below the baseline.
- Weight morph makes the line wobble horizontally → wrap glyphs in fixed-width spans measured at the final weight.

**Verifiable check:** Per text layer, assert revealDuration = settleFrame − firstVisibleFrame ≤ 15 frames (≤ 24 if role = hero). Assert the method is compatible with the unit counts in the table (chars/words/lines). In frames: OCR at settleFrame must return the full string; OCR at firstVisible + 0.5·revealDuration should already return ≥ 50% of the words for word/line/mask methods.

**Implementation:**
```ts
import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';

const OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const MaskLine: React.FC<{text: string; start: number; dur?: number}> = ({text, start, dur = 12}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: OUT});
  return (
    <div style={{overflow: 'hidden', lineHeight: 1.15, paddingBottom: '0.1em'}}>
      <div style={{transform: `translateY(${p * 110}%)`}}>{text}</div>
    </div>
  );
};

export const WeightMorph: React.FC<{word: string; start: number}> = ({word, start}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [start, start + 14], [200, 800], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: OUT});
  return <span style={{fontVariationSettings: `'wght' ${w}`, display: 'inline-block'}}>{word}</span>; // needs a variable font
};
```

**Related:** [[reading-time-budget]] · [[stagger-timing]] · [[emphasis-words]] · [[type-size-safe-zones-916]]
