---
id: direction-of-flow
layer: 2-visual-language
tags: [choreography, direction, vector, continuity, flow]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [carbon-choreography, material-m1-choreography, smith-henderson-2008, murch-blink]
---

# Direction of flow: one dominant vector

**Rule:** Each piece has one dominant travel vector (the "forward" direction). Entrances arrive along it, exits leave along it, cuts preserve it, and reversing it always means something: going back, undo, contrast.

**Why it works:** Carbon notes that forward motion in the entrance direction signals affirmation, while reversing the entrance motion signals cancellation. Material populates grids left→right then top→bottom, and staggers multiple surfaces in one direction to form a clear focal path. Continuity editing (matching action and direction across the cut) raises the chance a cut goes unnoticed. A constant vector makes a sequence of shots read as one journey, which the Hefest doctrine needs for invisible cuts.

**Parameters:**
- **Choose the vector in the visual thesis.** Defaults for 9:16:
  - *Upward* (bottom→top): continuity with the swipe gesture, "next", growth.
  - *Push-in* (toward the lens, z−): "going deeper". This is the default for a continuous camera.
  - *LTR* (left→right): progress/timeline, in left-to-right reading cultures.
- **Cut continuity:** angle difference across a cut ≤ 20°; speed (px/frame, normalized to frame height) within ±25%.
- **Exits:** continue along the vector (exit = keep going). Reverse exits only for "cancel/back" semantics, and then at ≤ 0.7× entrance duration.
- **Counter-movement:** allowed only for a secondary element at ≤ 0.3× focal speed (parallax, contrast) or for a single, flagged pattern-interrupt beat.
- **Vector changes per piece:** ≤ 1 deliberate turn per 15 s (e.g. at the payoff), and it lands on a downbeat.

**Use when / Avoid when:** Always define the vector. Avoid ping-pong (left-in, right-out, left-in): it reads as indecision and makes cuts visible.

**Failure → Fix:**
- Shot A exits upward, shot B enters from the left → rotate shot B's entrance to bottom→top, or add a 90° camera turn as the bridge.
- Text slides in from the right while the camera pushes in → two competing vectors. Make the text arrive by scale/mask (z-aligned) instead of an x-slide.
- An exit reverses the entrance by default (template habit) → change the exit to continue the vector, unless it means "undo".

**Verifiable check:** For each shot, compute the mean motion vector of the focal over its active frames (from the scene graph, or optical flow). Fail if the angle to the declared piece vector is > 30° without a `turn` flag, or if a consecutive pair of shots differs by > 20° at the cut (use frames cut−2..cut+2). Count flagged turns: ≤ 1 per 15 s.

**Implementation:**
```ts
// Piece-level vector from the visual thesis; every entrance/exit derives from it.
export const FLOW = {x: 0, y: -1}; // upward

export const enterFrom = (dist: number) => ({x: -FLOW.x * dist, y: -FLOW.y * dist}); // starts behind the flow
export const exitTo = (dist: number) => ({x: FLOW.x * dist, y: FLOW.y * dist});      // continues the flow

// usage: translate(${enterFrom(240).x * (1 - p)}px, ${enterFrom(240).y * (1 - p)}px)
```

**Related:** [[eye-trace-across-cuts]] · [[overlap-lead-follow]] · [[motion-signature]]
