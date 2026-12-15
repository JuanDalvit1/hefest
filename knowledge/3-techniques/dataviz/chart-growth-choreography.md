---
id: chart-growth-choreography
layer: 3-techniques
tags: [dataviz, bar-chart, line-chart, choreography, staging]
applies_to: [dataviz, 2d]
confidence: high
sources: [heer-robertson-2007, d3-docs, remotion-paths, tversky-2002-animation]
---

# Bar / line chart growth with choreography

**Rule:** Build charts in a staged order: frame (axis or baseline) → data marks → labels/values → highlight. Each stage is a separate beat. Marks grow from their true baseline, staggered in data order. The insight, meaning the one bar or the segment of line that matters, gets the final, largest move and the accent color.

**Why it works:** Staged transitions (separating the axis change from the data change) help viewers track what changed, and are more effective than everything morphing at once. Animation research also suggests that complex simultaneous motion hurts comprehension, so one change at a time is preferred. Growing from a non-zero or moving baseline misrepresents values.

**Parameters:**
- Stage timing @30 fps:
  - Baseline/axis draw 8–12 f.
  - Bars 12–18 f each with a stagger of 2–3 f (cap the total stagger at 15 f).
  - Values/labels enter 4–6 f after each bar lands.
  - Highlight beat: the hero bar extends or recolors, others dim to 35–50% opacity, 10–14 f.
- Bar growth: `scaleY` from 0 with origin at the baseline. Easing `(0.16,1,0.3,1)`, or a critically damped spring (no overshoot: a bar must never show a higher value than its data).
- Line growth: trim-path ([[trim-path-line-draw]]) with an easing close to linear (`(0.33,0,0.67,1)`) so the x-progress matches time. A leading dot rides the tip. Its value label updates via [[animated-counters]].
- Area: draw the line first, then fill the area below it with a 6–10 f opacity or mask fade.
- Simplify for 9:16: ≤ 6 bars, ≤ 2 lines, labels ≥ 3.5% of frame height, gridlines at most 3 and ≤ 20% opacity, and the axis label inline rather than on a legend.
- Value changes (re-sort or update): first move existing marks to the new values (12–16 f), then re-order (12–16 f) as a separate beat.

**Use when / Avoid when:** Use for growth claims, comparisons and trends in explainers. Avoid 3D bars, pie-to-bar morphs and truncated axes unless the thesis requires the axis and it is labeled. Never animate in a way that suggests a value the data doesn't have.

**Failure → Fix:**
- All bars grow together over 30 f → stagger them, and finish with a highlight beat.
- Bars bounce above their values → use critically damped motion.
- The line draws with ease-in-out, so the x position doesn't track time → near-linear easing, or a tip dot with its own ease and a speed constraint.
- Too many marks and tiny labels on mobile → reduce to the insight. Group the rest as "others".

**Verifiable check:**
- Frames: every bar's height is ≤ its final height at all frames (monotonic, no overshoot). Bar start times differ by ≥ 2 f. The highlight beat exists (the hero bar's contrast is ≥ 2× that of the others in the final hold).
- Code: data values are bound from a data array, never hand-typed pixel heights.

**Implementation:**
```tsx
const f = useCurrentFrame(); const { fps } = useVideoConfig();
const DATA = [12, 18, 25, 41]; const MAX = Math.max(...DATA); const H = 900; const hero = 3;
{DATA.map((v, i) => {
  const g = spring({ frame: f - 10 - i * 3, fps, config: { mass: 1, stiffness: 140, damping: 26 }, overshootClamping: true });
  const dim = interpolate(f, [48, 60], [1, i === hero ? 1 : 0.4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <rect key={i} x={140 + i * 210} width={150} y={1500 - (v / MAX) * H * g} height={(v / MAX) * H * g}
    fill={i === hero ? ACCENT : BASE} opacity={dim} />;
})}
```

**Related:** [[animated-counters]] [[trim-path-line-draw]] [[fail-everything-at-once]]
