---
id: bridge-rotation-reveal
layer: 7-cinematic
tags: [transitions, rotation, flip, 3d, card, object-reuse]
applies_to: [2d, 3d, ui, logo, type]
confidence: medium
sources: [som-match-cuts, hefest-derived]
---

# Bridge: rotation reveal (the back of the object is the next scene)

**Rule:** Object A (or the whole frame, treated as a card or slab) rotates about a screen-plane axis. At the edge-on moment (90°), its visible area is ~0. That is S, where the front face's content is swapped for the back face (shot B). The rotation continues and settles, revealing B. Alternatively the object turns to show a new side that carries B (a cube or prism rotation).

**Why it works:** At 90° there is no face to compare: the swap happens on an image with no content and peak angular speed. The motion is continuous, and the object stays the same physical thing, so the viewer reads it as "turning it over", not as a cut.

**Parameters:**
- **Flip (2 faces):** 180° in 10–16 frames at 30 fps, ease `cubic-bezier(0.65, 0, 0.35, 1)`. Peak angular speed at 90° = S. That is ≥ 20°/frame for a full-frame card.
- **Prism or cube (n faces):** 360/n° per step (cube: 90°). The step is 10–14 frames. Swap content on the face that is hidden, before it turns into view (≥ 2 frames before its edge appears).
- **Axis:** Y-axis (horizontal turn) reads as "next", X-axis (vertical tumble) reads as "deeper or flip over". Match the axis to the dominant direction grammar ([[motion-vector-continuity]]).
- **Perspective:** CSS `perspective` = 1.2–2× the card's width (for full frame, 1300–2200 px). Lower values look distorted; higher values look flat. In 3D use a camera FOV of 25–40° for product turns.
- **Overshoot:** settle with 3–8° overshoot (spring damping 14–18, stiffness 160–240).
- **Lighting cue:** darken the face by 20–40% as it approaches edge-on (a fake Lambert term, `brightness(0.6 + 0.4·|cos θ|)`). It sells three-dimensionality and further hides S.
- **Z-pop:** translate the card toward the camera by 5–10% of width at mid-turn (scale 1 → 1.06 → 1) so its edges never shrink inside the frame for a full-frame card.

**Use when / Avoid when:** Use for card/UI carousels, before → after, front → back of a product, coin flip into the next fact, logo turn into a tagline. Avoid it as the generic "3D cube transition" between unrelated full-frame shots. That is a template. The rotating object must be an object in the story (a card, a product, a phone), or the frame must already have been established as a physical slab.

**Failure → Fix:**
- Swap at 0° or 180° (visible pop). The content swap is gated on |θ mod 180 − 90| ≤ the per-frame step / 2.
- Back face mirrored (text reversed). Rotate the back content by 180° on the same axis (`rotateY(180deg)`), with `backface-visibility: hidden` on both faces.
- Card corners shrink inside the frame during the turn, exposing a background. Add the z-pop, or ensure a background from B already exists behind.
- Linear rotation (constant speed) feels mechanical and lacks the peak. Use the in-out ease with the peak at 90°.

**Verifiable check:**
- The content-switch frame satisfies |θ(S) − 90°| ≤ ½ · Δθ per frame.
- Angular speed at S is the maximum of the bridge (±1 frame).
- Back-face text renders unmirrored (OCR or glyph-orientation test on the settle frame).
- `backface-visibility: hidden` is present on both faces in 2D CSS.

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';

export const Flip: React.FC<{start: number; dur: number; front: React.ReactNode; back: React.ReactNode}> =
({start, dur, front, back}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const deg = 180 * t;
  const shade = 0.6 + 0.4 * Math.abs(Math.cos((deg * Math.PI) / 180));
  const pop = 1 + 0.06 * Math.sin(Math.PI * t);
  const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', filter: `brightness(${shade})`};
  return (
    <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `scale(${pop}) rotateY(${deg}deg)`}}>
        <div style={face}>{front}</div>
        <div style={{...face, transform: 'rotateY(180deg)'}}>{back}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
```
3D (R3F): a thin `RoundedBox` with two materials (or two planes back-to-back). Each face uses a drei `RenderTexture` holding its scene. Rotate the group by `θ(frame)`. B's texture scene keeps rendering its own timeline.

**Related:** [[cut-on-peak-velocity]] · [[bridge-set-becomes-object]] · [[motion-vector-continuity]]
