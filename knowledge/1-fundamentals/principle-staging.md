---
id: principle-staging
layer: 1-fundamentals
tags: [12-principles, staging, hierarchy, attention]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, abrams-christ-2003, wcag-contrast]
---

# Principle 3 — Staging (one focus per beat)

**Rule:** In every beat exactly one element is the focus, and it must win on at least three of five channels —
motion, contrast, size, sharpness, position — while everything else is suppressed by measurable amounts.

**Why it works:** Staging in the Disney sense is presenting an idea so it is unmistakably clear. Motion is the
strongest attention cue: the onset of motion captures attention even when it is irrelevant to the task (Abrams &
Christ 2003), so a second moving element steals the eye regardless of its importance. In a 2–3 s vertical shot
viewed on a phone, there is time for one idea per beat.

**Parameters:** (beat = a time window of ≥ 10 f where one idea is presented)
- Motion: only the focus moves above 30% of its own peak speed during its action; secondary elements ≤ 30% of the
  focus speed (drift/breathing only). No new motion onsets elsewhere within ±4 f of the focus onset.
- Contrast: focus luminance contrast against its local background ≥ 4.5:1 for text (WCAG AA) and ≥ 1.5× the
  contrast of any secondary element.
- Size: focus ≥ 1.5× the area of the next largest element, or isolated by negative space ≥ 10% of frame width.
- Sharpness/depth: secondary layers blurred 4–16 px at 1080 width or dimmed to 40–70% opacity/brightness.
- Position: focus inside the 9:16 safe area (avoid top ~14% and bottom ~20% where platform UI sits; see layer 6);
  default zone = vertical center ±15%.
- Silhouette readability: the focus is identifiable as a solid black shape at 10% thumbnail size.

**Use when / Avoid when:** Always. "Busy" maximalist styles still need a focus per beat — they increase the number of
beats, not the number of simultaneous foci.

**Failure → Fix:**
- Three elements enter simultaneously with equal emphasis → stagger them into a leader + followers or split beats.
- Background particles moving faster than the hero → cap at 30% of hero speed or blur them.
- Hero text over a busy image at 2:1 contrast → add scrim/dim of 40–60% behind, or blur background.
- Focus placed where captions/UI overlay → move into safe zone.

**Verifiable check:** Per beat, from computed transforms or optical flow: rank elements by mean speed — top-1 must be
the declared focus and ≥ 3.3× the second (equivalently secondary ≤ 30%). Compute contrast and area ratios. FAIL if
the focus wins fewer than 3 of 5 channels or if a non-focus motion onset occurs within ±4 f of the focus onset.

**Implementation:**
```ts
// Declare focus per beat and derive suppression for everything else
type Beat = {from: number; to: number; focusId: string};
export const suppression = (id: string, frame: number, beats: Beat[]) => {
  const beat = beats.find((b) => frame >= b.from && frame < b.to);
  const isFocus = !beat || beat.focusId === id;
  return isFocus
    ? {opacity: 1, blurPx: 0, speedScale: 1}
    : {opacity: 0.55, blurPx: 8, speedScale: 0.3};
};
```

**Related:** [[principle-anticipation]] [[principle-secondary-action]] [[principle-appeal]] [[text-hold-reading-time]]
