---
id: bridge-color-flood
layer: 7-cinematic
tags: [transitions, color, flood, background, object-reuse, flash]
applies_to: [2d, 3d, type, ui, logo]
confidence: medium
sources: [hefest-doctrine, backward-masking, wcag-flash, hefest-derived]
---

# Bridge: colour flood (the object's colour becomes the next background)

**Rule:** A coloured element of shot A (a dot, a drop, a button, a light, a splash) expands, bursts or pours until its colour fills the frame. That flat colour is the *exact* background of shot B, whose elements then emerge from it, ideally from the same point where the flood started.

**Why it works:** For 1–3 frames the frame contains no structure, only a field the viewer already associates with A's object. Because the next shot begins on that same field, the brain sees one continuous colour event instead of two shots. A uniform field followed by new content also acts like a mask: the previous image is gone before the new one appears, so no A/B comparison can be made.

**Parameters:**
- **Flood shape:** circle (radial burst), organic blob (liquid; noise-displaced circle with an amplitude of 4–10% of the radius), or directional sheet (a pour or swipe following the dominant vector).
- **Origin:** the coloured element's centre. If it is off-centre, cover radius = hypot of the farthest corner. In 1080×1920 that is 1101 px from centre and up to 2203 px from a corner.
- **Duration:** 8–14 frames to full cover at 30 fps. Ease `cubic-bezier(0.7, 0, 0.84, 0)` (accelerating) so the edge is fastest at the frame edges, then cut directly into B's build.
- **Hold:** full-field colour for 1–3 frames (S…S+2). Zero hold makes the flood read as a wipe; more than 4 frames feels like a blank screen and loses retention.
- **Colour:** identical hex in both shots. If B's background is a gradient, the flood is the gradient's dominant stop and the gradient grows in from S+3 over ≥ 8 frames.
- **B's emergence:** B's elements appear from the flood origin, or rise out of the colour with scale 0.85 → 1, between S+2 and S+10. They keep the flood's outward vector.
- **Layered flood (richer):** 2–3 concentric rings in related tones (lighter, mid, final), offset by 2–3 frames each, with the final colour last. It reads as depth and hides edge aliasing.
- **Flash variant:** white (or near-white) flood over 3–5 frames, used as camera flash, light burst or impact. Cap peak brightness at ~95% luminance and keep it ≤ 4 frames. Never flash at ≥ 3 Hz (photosensitive-seizure guidance).

**Use when / Avoid when:** Use for paint drop → background, notification dot → app scene, logo colour → brand chapter, red alert → "problem" section, flash → phone screen. It is the best section-change bridge, because colour can also signal the mood shift. Avoid it twice in a row, and with a colour change of low contrast (a flood from navy into near-navy reads as nothing happening; use ΔE ≥ 25 between A's background and the flood colour).

**Failure → Fix:**
- Flood colour ≠ B background by a few points, causing a visible shade jump at S. Use a single shared token for both.
- Linear radius growth, where the edge slows at the corners. Ease in so the edge accelerates outward.
- B fades in over the colour (a crossfade). B's elements must enter with motion from the origin, opaque.
- Aliased edge on a huge circle. Use SVG with `shape-rendering="geometricPrecision"` or a 1–2 px feather via radial-gradient mask.
- Flood starts from a point not anchored to any object. Start from a real coloured object (that is the reuse).

**Verifiable check:**
- Frames S…S+1: the standard deviation of pixel colour across the frame ≤ 1.5 (8-bit), i.e. a flat field.
- Mean colour ΔE ≤ 1.5 against B's background token.
- Flood origin within 2% of the diagonal of the source object's centroid at the flood start.
- Hold length 1–3 frames.
- For white flashes: count luminance spikes > 80% per second, which must be < 3.

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';

export const Flood: React.FC<{start: number; dur: number; ox: number; oy: number; color: string; rings?: string[]}> =
({start, dur, ox, oy, color, rings = []}) => {
  const f = useCurrentFrame();
  const R = Math.hypot(Math.max(ox, 1080 - ox), Math.max(oy, 1920 - oy)) + 4;
  const layers = [...rings, color];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{width: '100%', height: '100%'}}>
        {layers.map((c, i) => {
          const r = interpolate(f, [start + i * 2, start + i * 2 + dur], [0, R], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.84, 0),
          });
          return <circle key={i} cx={ox} cy={oy} r={r} fill={c} shapeRendering="geometricPrecision" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
// Shot B's <AbsoluteFill style={{background: color}}> starts at S = start + 2*(rings.length) + dur.
```
3D: scale an emissive sphere (unlit `MeshBasicMaterial`, `toneMapped={false}`) around the camera until the camera is inside it, so the frame is a flat colour. Then set `scene.background` to the same colour and spawn B's objects. Disable fog and bloom over S…S+2 so the field stays flat.

**Related:** [[bridge-scale-through]] · [[bridge-object-as-mask]] · [[bridge-sound-accent]] · [[transformation-chain]]
