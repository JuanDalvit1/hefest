---
id: open-loops-curiosity-gap
layer: 6-process-critique
tags: [retention, curiosity, narrative, open-loop]
applies_to: [2d, 3d, type, ui, dataviz]
confidence: medium   # curiosity theory and reward findings are peer-reviewed; mapping to swipe-rate is inference
sources: [loewenstein-1994, kang-2009, zeigarnik-meta]
---

# Open loops and curiosity gaps

**Rule:** Open a specific, answerable question by 2 s, keep it visibly unresolved (but progressing) through the middle, and close it between 60 % and 90 % of runtime; for pieces > 15 s, open a second, smaller loop before closing the first.

**Why it works:** Loewenstein's information-gap theory: curiosity arises when attention is drawn to a gap between what one knows and wants to know; it is strongest when the gap is specific and feels closable. Kang et al. (2009) found curiosity peaks at moderate confidence (inverted U), recruits reward circuitry, makes people willing to wait/pay for the answer, and improves memory for the answer. A visible, unresolved state is the motion-graphics form of the question. (Zeigarnik's "unfinished tasks are remembered better" did not hold up as a general memory advantage in a recent meta-analysis (Ghibellini & Meier) — only a tendency to resume unfinished tasks; rely on curiosity/reward, not Zeigarnik.)

**Parameters:**
- Loop opening: ≤ 60 frames (2 s @30). The question must be *specific* — one object, one outcome ("where does this line end?", "what does the cube become?").
- Progress cues: every 1.5–3 s show the gap narrowing (transformation 30 % → 55 % → 80 %) without revealing the end state. Total stall > 4 s = curiosity decays.
- Closing window: 0.6–0.9 × duration. Close too early (< 0.5) → swipe after payoff; too late (at the very last frame) → no time for satisfaction or CTA.
- Nested loops: open loop B at ≥ 0.4 × duration, before closing A; close B at the end or let it seed the loop/replay.
- Gap size: moderate. Viewer should be able to guess 2–4 plausible answers. Zero clues = confusion; one obvious answer = no curiosity.
- Never open a loop you don't close (broken promises lower trust and comments complain).

**Use when / Avoid when:** All pieces > 6 s. For ≤ 6 s loops, the whole piece is one gap + snap.

**Failure → Fix:**
- Abstract mystery with no anchor → add a recognisable object or one-word label.
- Answer given in the hook text ("This app saves 3 h a day") → reframe as a gap ("3 hours. Here's where they went").
- Middle section repeats without progress → add visible progress (percentage, assembly stage, counter).
- Payoff on final frame with hard cut to black → close at ≤ 0.9, hold the payoff 0.8–1.5 s.

**Verifiable check:** Storyboard beats: `loopOpen.startFrame ≤ 2·fps`; `loopClose.startFrame / durationFrames ∈ [0.6, 0.9]`; for duration > 15 s, ≥ 2 loops with overlapping intervals; every `loopOpen` has a matching `loopClose`; no window > 4 s between `progress` events of an open loop.

**Implementation:**
```ts
type Loop = {id: string; open: number; close: number; progress: number[]};
export const checkLoops = (loops: Loop[], dur: number, fps = 30) => loops.every(l =>
  l.close / dur >= 0.6 && l.close / dur <= 0.9 &&
  [l.open, ...l.progress, l.close].every((f, i, a) => i === 0 || f - a[i - 1] <= 4 * fps)
) && loops.some(l => l.open <= 2 * fps) && (dur <= 15 * fps || loops.length >= 2);
```

**Related:** [[hook-first-3s-promise]] [[payoff-timing-peak-end]] [[pattern-interrupt-cadence]]
