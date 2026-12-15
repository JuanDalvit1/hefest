---
id: kinetic-logo-reveal
layer: 3-techniques
tags: [logo, reveal, brand, sting, end-card]
applies_to: [logo, 2d, 3d]
confidence: medium
sources: [som-logo-animation, remotion-paths, hefest-doctrine, material-motion]
---

# Kinetic logo reveal (built from the piece, not pasted on)

**Rule:** The logo is assembled from the piece's own mother-shape or its last bridge object. It is never faded in on a blank end card. Use a three-phase structure: **build** (parts arrive or draw, 15–30 f), **lock** (the parts snap to the final geometry with one weighted settle on a beat, 6–10 f), and **hold** (≥ 45 f, with micro-life only). Animate the mark's actual construction: its strokes, counters and grid.

**Why it works:** A reveal that grows out of the narrative carries the viewer's attention into the brand at the moment of peak engagement. A pasted-on card resets attention, and viewers swipe away. The lock moment is the "satisfying fit" that rewards rewatching. Brand marks must end pixel-exact, so the lock must resolve fully, with no residual wobble.

**Parameters:**
- Total sting 1.5–3 s (45–90 f): build 15–30 f, lock 6–10 f, hold ≥ 45 f (1.5 s) with the wordmark readable.
- Build options (choose by mark anatomy):
  - Linear marks: trim-path draw plus fill handoff ([[trim-path-line-draw]]).
  - Geometric marks: parts fly in along arcs from the previous shot's objects, staggered 2–3 f.
  - Blob or organic marks: goo merge ([[liquid-metaball-blobs]]).
  - Mother-shape match: the bridge object morphs into the symbol ([[shape-morphing]]).
- Lock: a spring with stiffness 200–260 and damping 20–26 (overshoot ≤ 3%) so the mark ends exact. Add a sound hit on the lock. Optionally a single light sweep (specular band) 8–14 f after the lock.
- Wordmark: enters after the symbol locks, offset +4–8 f, with a masked reveal or tracking that settles (letter-spacing +0.1 em → final over 14 f, ease-out).
- Hold life: a breathing scale of ±0.5%, or a slow light drift. No continued spinning.
- Clear space: respect the brand's clear-space rule (commonly ≥ the cap-height of the mark) and the safe areas.

**Use when / Avoid when:** Use for openings (≤ 1 s version as a hook) and end cards. Avoid using the brand's static file as an unanimated image if vector parts are available. Avoid distorting the mark (no squash, no recolor outside the brand palette) unless the brand's guidelines allow it.

**Failure → Fix:**
- The logo fades in on white after a hard cut → make the last shot's object become the logo's symbol.
- Wobbling still visible during the hold → increase damping, or set `overshootClamping` for the final 10 f.
- Wordmark and symbol arrive simultaneously → stagger them so the symbol leads.
- Logo spins continuously during the hold → stop it. The hold is for reading and recognition.

**Verifiable check:**
- Frames: the final hold frames match the reference logo raster (SSIM ≥ 0.98 against a brand SVG render at the same transform). The hold is ≥ 45 f with flow < 0.5 px/f. The lock frame lies within ±2 f of an audio onset.

**Implementation:**
```tsx
const f = useCurrentFrame(); const { fps } = useVideoConfig();
const lockAt = 24;
const lock = spring({ frame: f - lockAt, fps, config: { mass: 1, stiffness: 240, damping: 24 }, overshootClamping: false });
const parts = PARTS.map((p, i) => {
  const t = interpolate(f - i * 3, [0, lockAt - i * 3], [0, 0.92], { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const k = Math.min(1, t + 0.08 * lock);                       // last 8% resolved by the lock spring
  return { x: p.from.x + (p.to.x - p.from.x) * k, y: p.from.y + (p.to.y - p.from.y) * k, rot: (1 - k) * p.spin };
});
const wordT = interpolate(f, [lockAt + 6, lockAt + 20], [0.1, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); // letter-spacing em
```

**Related:** [[trim-path-line-draw]] [[shape-morphing]] [[extruded-3d-type]]
