---
id: micro-narrative-structures
layer: 2-visual-language
tags: [narrative, structure, hook, cta, shot-budget, retention]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [tiktok-creative-best-practices, tiktok-creative-codes, tseng-itti-2009, cutting-shot-length, brysbaert-2019]
---

# Micro narrative structures for 5 / 10 / 15 / 30 / 60 s

**Rule:** Budget the piece in *ideas*, not seconds. One idea per shot, roughly one new idea every 2 s. Use the template for the duration: hook ≤ 1 s, proposition by 3 s, payoff before the last 20%, and a final beat that resolves into a CTA or a loop.

**Why it works:**
- **TikTok's ad guidance** puts the hook in the first 6 s and the content proposition in the first 3 s. Its Creative Codes deck reports that most ad-recall impact (≈ 90%) is captured within 6 s.
- **Doctrine:** shots ≤ 3 s, a hook within 1 s, one piece of information per shot.
- **Gaze research:** fast-cut video resets gaze to the frame center every 2–4 s (Tseng et al.), so each shot gets roughly one fixation cluster, which supports one idea per shot.
- **Reading budget:** ≤ 4 words per shot (see [[reading-time-budget]]), so text-led pieces carry ≈ 1 claim per 2–3 s.

**Parameters (default 120 BPM, 1 beat = 0.5 s):**
| Length | Shots | Ideas (claims) | Structure (seconds) | Notes |
|---|---|---|---|---|
| 5 s (10 beats) | 2–4 | 1 | Hook+claim 0–2 · Proof/visual payoff 2–4 · Brand/CTA 4–5 | bumper; the brand is visible by 4 s |
| 10 s (20 beats) | 4–6 | 2 | Hook 0–1 · Promise 1–3 · Payoff 3–8 · CTA 8–10 | the payoff is the longest shot |
| 15 s (30 beats) — **default** | 6–9 | 3 | Hook 0–1 · Promise 1–3 · Build 3–9 (2–3 shots + a micro burst) · Payoff 9–12.5 · CTA/loop 12.5–15 | 1 pattern break at ~6–8 s |
| 30 s (60 beats) | 12–17 | 5–6 | Hook 0–1 · Promise 1–3 · Act A 3–13 · Re-hook 13–15 · Act B 15–25 · Payoff 25–28 · CTA 28–30 | re-hook = a new question/visual reset at the midpoint |
| 60 s (120 beats) | 24–35 | 8–10 | Hook 0–1 · Promise 1–3 · 3–4 chapters of 12–15 s, each opening with a re-hook · Payoff ~50–56 · CTA 56–60 | a palette/scale shift at each chapter (see [[accent-and-palette-evolution]]) |
- **Beat roles:**
  - *Hook* = motion at frame 0 plus the strongest visual of the piece, or a question.
  - *Promise* = what the viewer gets.
  - *Build* = proof, steps, contrast.
  - *Payoff* = the transformation or result, the most satisfying visual.
  - *CTA* = one action, accent color, ≥ 1.5 s legible hold.
- **Pattern breaks:** a change of scale, color, direction or rhythm every 2–3 s at shot level, plus one bigger break (vector turn, palette jump, micro burst) every 6–10 s.
- **Loop ending:** the final frame's composition, color and mother-shape position match frame 0 (ΔE ≤ 5, position within 5% of frame width). The CTA then sits in the second-to-last shot or is overlaid during the loop-return motion.
- **Ideas per second ceiling:** ≤ 0.5 ideas/s overall. Micro bursts (0.5–1 s shots) illustrate one idea in several images; they do not add ideas.

**Use when / Avoid when:** Use to set the shot list skeleton before the transformation chain (doctrine §5). Default to 15 s when no duration is given. Avoid front-loading brand logos as the hook (a static logo is not a hook), and avoid a CTA shorter than 1.5 s.

**Failure → Fix:**
- 15 s piece with 6 claims → cut to 3. Turn the rest into visuals inside the build, or drop them.
- First motion at 0.8 s after a fade-in → start mid-motion at frame 0 (no fade-in from black).
- Payoff at the very end with no room for the CTA → move the payoff to 60–80% of the duration.
- 60 s piece with a flat middle → add re-hooks every 12–15 s (a new question + a visual reset on a phrase boundary).

**Verifiable check:** From the shot list:
- shots within the table range for the duration
- ideas (shots tagged `newIdea`) ≤ 0.5/s
- first focal motion onset ≤ frame 3
- a `promise` beat ends ≤ 3 s
- the `payoff` beat starts in the [55%, 85%] window of the duration
- CTA hold ≥ 1.5 s
- for 30/60 s, a `rehook` every ≤ 15 s
- if `loop: true`, the ΔE and position match between the last and first frames passes

**Implementation:**
```ts
type Beat = 'hook' | 'promise' | 'build' | 'rehook' | 'payoff' | 'cta';
export const TEMPLATE: Record<5 | 10 | 15 | 30 | 60, Array<[Beat, number, number]>> = {
  5: [['hook', 0, 2], ['payoff', 2, 4], ['cta', 4, 5]],
  10: [['hook', 0, 1], ['promise', 1, 3], ['payoff', 3, 8], ['cta', 8, 10]],
  15: [['hook', 0, 1], ['promise', 1, 3], ['build', 3, 9], ['payoff', 9, 12.5], ['cta', 12.5, 15]],
  30: [['hook', 0, 1], ['promise', 1, 3], ['build', 3, 13], ['rehook', 13, 15], ['build', 15, 25], ['payoff', 25, 28], ['cta', 28, 30]],
  60: [['hook', 0, 1], ['promise', 1, 3], ['build', 3, 15], ['rehook', 15, 16], ['build', 16, 30], ['rehook', 30, 31], ['build', 31, 44], ['rehook', 44, 45], ['build', 45, 50], ['payoff', 50, 56], ['cta', 56, 60]],
};
// Snap each boundary to the nearest bar downbeat with beatFrame() from bpm-frame-grid.
```

**Related:** [[bpm-frame-grid]] · [[reading-time-budget]] · [[entry-order-and-grouping]] · [[focal-point-per-beat]] · [[mother-shape]]
