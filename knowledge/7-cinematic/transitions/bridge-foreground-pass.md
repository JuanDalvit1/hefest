---
id: bridge-foreground-pass
layer: 7-cinematic
tags: [transitions, occlusion, wipe, foreground, object-reuse, hidden-cut]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [smith-henderson-2008, whip-pan-guides, hefest-derived]
---

# Bridge: foreground pass-through (the occluder hides the swap)

**Rule:** A motivated object (one that belongs to the world or the mother-shape family) crosses close to the camera and fully covers the frame for 1–3 frames. The swap to shot B happens under full cover, and the occluder exits continuing the same vector, revealing B.

**Why it works:** For the covered frames there is nothing to compare: the occluder is the only image. Its continuous motion across the swap carries the eye from one shot to the next. This is the oldest hidden-cut trick in live action (a body, a pillar or a car crossing the lens). In motion graphics it becomes a reuse transition when the occluder is a recurring brand object (a giant letter, the product, a mother-shape slab).

**Parameters:**
- **Occluder:** an object from the piece (product, card, brand shape, giant glyph) at 1.2–3× frame width when crossing. For 3D, place it 0.2–0.8 units in front of the camera, between the camera and both worlds.
- **Cover:** 100% for 1–3 frames (S is the first full-cover frame). Partial cover (< 100%) means a visible split; that is a wipe, which is forbidden.
- **Speed:** crossing (first entry → last exit) in 6–12 frames at 30 fps. Peak speed ≥ 15% of frame width per frame (it is close to the lens, so it is fast).
- **Vector:** same direction before and after the swap. Prefer diagonal or horizontal passes for 9:16, since vertical passes need 1.78× more travel.
- **Blur:** directional motion blur on the occluder at shutter 180–270° ([[motion-blur-at-swap]]). Its leading and trailing edges are the only edges visible.
- **Parallax:** backgrounds of A and B shift *opposite* to the occluder by 2–5% of frame width during the pass. That sells depth and lets B arrive already in motion.
- **Darkness variant:** the occluder can be a dark mass (shadow, black slab). Luminance of the covered frames is ≤ 10%, which doubles as a mini blink (Murch's blink-as-punctuation idea).

**Use when / Avoid when:** Use when A and B have nothing in common geometrically. The occluder *is* the shared object. Good for product-crossing-the-lens, giant-word wipes in kinetic type, and a card sliding past in UI showcases. Avoid it when the occluder is unmotivated (a random black bar is a template wipe), and more than once per 10 s.

**Failure → Fix:**
- Occluder doesn't fully cover (a sliver of A remains at a corner). Enlarge it or route it closer to the camera. Verify coverage per frame.
- Occluder is a generic shape with no presence in A or B. Pick an object visible earlier in A, or B's hero object passing first.
- B static when revealed. B's elements must already move, and parallax must be running.
- Too slow (> 14 frames), so the occluder becomes the subject. Speed it up or make it the next shot's hero deliberately.

**Verifiable check:**
- Occluder alpha coverage = 100% of frame pixels for 1–3 consecutive frames, and the swap frame S is inside that run.
- The occluder's velocity direction stays constant within 10° across the run.
- No frame shows both A and B pixels unless they are separated by the occluder (i.e., a straight split line is forbidden).

**Implementation:**
```tsx
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';

export const PassThrough: React.FC<{start: number; dur: number; A: React.ReactNode; B: React.ReactNode; Occ: React.ReactNode}> =
({start, dur, A, B, Occ}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.4, 1)});
  // diagonal travel; occluder 2.4x frame width, rotated -18deg
  const x = interpolate(t, [0, 1], [1.7 * 1080, -1.7 * 1080]);
  const y = interpolate(t, [0, 1], [0.35 * 1920, -0.35 * 1920]);
  const S = start + Math.round(dur / 2);                    // full cover at the midpoint of the pass
  const par = interpolate(t, [0, 1], [-0.04 * 1080, 0.04 * 1080]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${par}px)`}}>{f < S ? A : B}</AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(-18deg) scale(2.4)`}}>{Occ}</AbsoluteFill>
    </AbsoluteFill>
  );
};
// Tune travel so that frames S-1..S+1 are fully covered; enforce it with the coverage check.
```
3D: animate a mesh along a path through the camera's near region (keep it outside the `near` plane). At S, swap scene groups (`A.visible=false; B.visible=true`) with the camera pose continuous.

**Related:** [[bridge-whip-pan-object]] · [[motion-blur-at-swap]] · [[motion-vector-continuity]]
