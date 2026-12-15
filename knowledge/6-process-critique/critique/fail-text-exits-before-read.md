---
id: fail-text-exits-before-read
layer: 6-process-critique
tags: [failure, legibility, holds, typography, reading-time]
applies_to: [type, ui, 2d]
confidence: medium
sources: [netflix-timed-text, brysbaert-reading-rate, wcag-21, hefest-doctrine]
---

# Failure: no holds, so text leaves before it is read

> **Canon override:** where this card disagrees with [Canon C1 — text reading hold](../../CANON.md#c1--text-reading-hold), the canon wins.

**Rule:** Text is held fully resolved (static, full opacity, final scale) for at least `max(0.83 s, 0.4 s + 0.3 s × words, characters / 15)` before its exit starts. If the shot cannot hold the text that long, split the copy across shots. Never stretch the shot past 3 s.

**Why it works:** Subtitle standards cap reading speed at roughly 17–20 characters per second for adults (English about 20, some languages about 17), and children's content lower. That is for static subtitles the viewer is expecting. Motion text competes with animation and with the viewer re-orienting after a cut, so Hefest uses a stricter 15 cps plus 0.4 s of orientation time. Silent reading of plain prose averages about 240 words per minute (around 4 words/s). That is an upper bound for ideal conditions, not for kinetic type. Confidence is medium: the 15 cps value is a derived heuristic.

**Parameters:**
- Hold frames = `ceil((0.4 + chars/15) × fps)`. Examples at 30 fps: "Ship faster" (11 chars) → 34 f (1.13 s). "Your data, finally organized" (28 chars) → 68 f (2.27 s).
- Hold counts only from full resolution: the per-letter stagger has finished and opacity is ≥ 0.95. Entrance time does not count.
- Max per shot on 9:16: one line of ≤ 32 characters, or 2 lines of ≤ 20 each. More than that means splitting.
- Exit: ≤ 8 f, and the exit begins only after the hold.
- Size and safe area on 1080×1920: cap height ≥ 3.5% of frame height (~68 px, roughly 90–100 px font size). Keep key copy out of the top 14%, the bottom 20% and the right 12% (platform UI overlays). These are medium-confidence values; check the platform specs layer.
- Contrast ≥ 4.5:1 to the local background. Over moving footage or particles aim for ≥ 7:1, or add a scrim (a 20–40% dark gradient behind the text).
- Kinetic text that keeps moving during the hold (drift, scale creep) must move ≤ 2% of the frame width per second.

**Use when / Avoid when:** Use for all copy meant to be read. Decorative texture text (repeated words as pattern) is exempt but must not contain the message.

**Failure → Fix:**
- Words typed on letter by letter, then cut immediately → the hold is 0. Add the hold, shorten the typing to ≤ 12 f, or switch to a word-by-word reveal.
- Long sentence crammed into a 2 s shot → split it at a natural phrase boundary across two shots, with the bridge on a shared word or shape.
- Text over a busy, moving background → add a scrim, or move it to a hold area of negative space.
- A text exit starting on the same frame the entrance ends → insert a hold, or the text never resolves.

**Verifiable check:**
- Code: for every text layer, `holdFrames = exitStart − fullyResolvedFrame`. Must be ≥ need.
- Frames: OCR every 2nd frame. The stable-string run length must be ≥ need. The contrast ring check is in [[automated-metrics-toolkit]].

**Implementation:**
```ts
export const holdFrames = (text: string, fps: number) => Math.ceil((0.4 + text.replace(/\s+/g, ' ').trim().length / 15) * fps);
// layout: entrance (12f) + hold + exit (8f) must fit the shot, else split copy
export const fits = (text: string, shotF: number, fps = 30) => 12 + holdFrames(text, fps) + 8 <= shotF;
```

**Related:** [[rubric-surface-criteria]] [[per-glyph-stagger-reveal]]
