---
id: animated-counters
layer: 3-techniques
tags: [dataviz, counter, number, tabular-figures, odometer]
applies_to: [dataviz, type]
confidence: high
sources: [heer-robertson-2007, d3-docs, remotion-docs, opentype-tnum]
---

# Animated counters (count-up and odometer)

**Rule:** Numbers count with tabular (monospaced) figures, an ease-out that spends most of the time near the final value, and fixed-width layout. The final value lands on a beat and holds. Counting never overshoots the true value.

**Why it works:** Proportional digits change width on every frame, so the number shakes and its centering drifts. An ease-out count makes the value legible for longer as it approaches the final number, which is the number that matters. Animated transitions in statistical graphics are most effective when they stay simple and keep the data's meaning intact. An overshoot briefly displays a false value.

**Parameters:**
- Duration 20–45 f (0.7–1.5 s), scaled to magnitude change: `dur ≈ 20 + 8·log10(max(1, |Δ|))`, capped at 45 f.
- Easing: `(0.16, 1, 0.3, 1)` or exponential out. Linear is allowed only for clock or timer displays.
- Rounding: `Math.round` per frame on integers. For decimals, keep a fixed number of decimals for the whole count (e.g. `toFixed(1)`) so the width doesn't jump.
- Font: `font-variant-numeric: tabular-nums`. Align right or center on a fixed-width box. Separators (thousands) are pre-formatted with `Intl.NumberFormat`.
- Odometer variant (per-digit rolling): each digit column translates Y through 0–9. Lower columns spin faster. Stagger columns 1–2 f from the most significant digit. A motion blur along Y on fast columns.
- Emphasis on landing: scale 1.06 → 1 (critically damped) plus a color shift to the accent over 6 f, synced to the beat. Units and suffixes (%, k, $) are static and never animate with the digits.
- Hold after landing ≥ `0.4 + chars/15` s.

**Use when / Avoid when:** Use for KPI reveals, stats in explainers and social proof ("10,000+ users"). Avoid counting from 0 to small numbers (< 10). Reveal those with a scale or mask instead. Avoid counting when the change itself (Δ) is the message: show the delta.

**Failure → Fix:**
- Number jitters horizontally → tabular-nums plus a fixed-width container.
- Count at linear speed with the final value only on screen for 3 f → ease-out plus a hold.
- Spring overshoot shows 10,240 before settling on 10,000 → clamp it. Values never exceed the target.
- Decimal count flickers between 1 and 2 decimals → fixed decimals.

**Verifiable check:**
- Frames: the bounding box of the number varies < 2 px in width during the count (with fixed digit count). The OCR values sequence is monotonic and never exceeds the final value. The final value is held ≥ the required frames.

**Implementation:**
```tsx
import { interpolate, Easing, useCurrentFrame } from 'remotion';
const fmt = new Intl.NumberFormat('en-US');
export const Counter: React.FC<{ to: number; from?: number; start?: number }> = ({ to, from = 0, start = 0 }) => {
  const f = useCurrentFrame() - start;
  const dur = Math.min(45, Math.round(20 + 8 * Math.log10(Math.max(1, Math.abs(to - from)))));
  const v = interpolate(f, [0, dur], [from, to], { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <span style={{ fontVariantNumeric: 'tabular-nums', display: 'inline-block', minWidth: `${fmt.format(to).length}ch`, textAlign: 'right' }}>
    {fmt.format(Math.round(v))}</span>;
};
```

**Related:** [[chart-growth-choreography]] [[fail-text-exits-before-read]]
