---
id: eye-trace-across-cuts
layer: 2-visual-language
tags: [eye-trace, cuts, continuity, attention, editing]
applies_to: [2d, 3d, type]
confidence: medium
sources: [murch-blink, smith-henderson-2008, smith-mital-attentional-synchrony, tseng-itti-2009]
---

# Eye trace across cuts

**Rule:** The incoming shot's focal point must appear where the viewer's eye already is at the cut: at the outgoing focal's screen position, or at the frame center. If it is anywhere else, give the viewer ≥ 300 ms before anything must be read.

**Why it works:** Murch ranks eye-trace as one of his six cutting criteria: the editor manages where the eye sits across the cut. Eye-tracking work shows:
- **Edit blindness:** cuts that keep continuity of position and action go unnoticed about 25% of the time in the lab, rising to about 33% when the cut coincides with a motion onset. Match-action cuts from feature films are missed far more often than cuts between unrelated scenes, ~32% vs ~9% (via secondary citation).
- **Re-orientation after a cut:** viewers re-orient faster when a lot of visual content is repeated across it.
- **Center bias:** in fast-cut clips, gaze drifts to the center at every new scene.

An unpredicted focal position costs a saccade (≈ 200 ms latency plus ≈ 30–50 ms flight) and makes the cut visible.

**Parameters:**
- **Positional match:** the incoming focal centroid lies within 10% of frame width (108 px at 1080) of the outgoing focal centroid. A match within 5% (54 px) supports an invisible cut (see layer 7 object-reuse transitions).
- **Fallback:** if a positional match is impossible, place the incoming focal within the central 30% × 30% of the frame.
- **Scale match:** focal size within ±20% across the cut for a match cut. For a deliberate "jump" accent, the ratio is ≥ 2×.
- **Vector match:** the motion direction across the cut stays within ±20° and the speed within ±25% (see [[direction-of-flow]]).
- **Read delay:** when the focal relocates by more than 25% of frame width, the first legible text appears ≥ 9 frames @30 (300 ms) after the cut.

**Use when / Avoid when:** Use on every cut in a Hefest chain. Break it on purpose only for a "pattern interrupt" beat (one per 6–10 s at most). Mark it explicitly in the shot list.

**Failure → Fix:**
- Outgoing focal exits top-right, incoming text appears bottom-left → move the incoming element to the exit point and let it travel to its rest position after the cut (the eye rides along).
- The cut lands on a static frame (no motion at the transition) → the cut becomes visible. Put the cut at the motion's velocity peak, and keep motion running for ≥ 4 frames after the cut.
- A headline and its body appear together after a relocation → stagger them: the headline lands at the trace point first.

**Verifiable check:** For every cut, read the focal bounding box at frame cut−1 and cut+1 (from the scene graph, or from the saliency maximum). Compute the centroid distance as a fraction of frame width. Fail if > 0.10 with no `relocate: true` flag. With the flag, fail if any text layer reaches opacity > 0.5 before cut + 9 frames.

**Implementation:**
```ts
// Shot list carries focal anchors so the linter can check the trace.
type Anchor = {x: number; y: number}; // 0..1 normalized
type Shot = {id: string; from: number; dur: number; focalIn: Anchor; focalOut: Anchor; relocate?: boolean};

export const traceViolations = (shots: Shot[]) =>
  shots.slice(1).flatMap((s, i) => {
    const prev = shots[i].focalOut;
    const d = Math.hypot(s.focalIn.x - prev.x, (s.focalIn.y - prev.y) * (16 / 9)); // y scaled to width units
    return d > 0.10 && !s.relocate ? [`${shots[i].id}->${s.id}: trace jump ${d.toFixed(2)}`] : [];
  });
```

**Related:** [[focal-point-per-beat]] · [[direction-of-flow]] · [[cut-on-beat-sync-tolerance]] · [[color-as-transition]]
