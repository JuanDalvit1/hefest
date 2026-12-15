# 7-cinematic / transitions — Index

Object-reuse ("invisible") transitions. Hefest's law: no hard cuts and no template transitions (crossfade, slide, generic wipe). Every shot change reuses an object or the set.

Shared vocabulary:
- **Bridge:** the motion that carries shot N into shot N+1.
- **Swap frame S:** the frame where identity changes.
- **Landing zone:** x 15–85%, y 25–70% of a 9:16 frame; default target (50%, 42%).

Frame counts assume 30 fps unless stated.

## Start here (cross-cutting)

| Card | One line |
|---|---|
| [transformation-chain](transformation-chain.md) | Plan the video as a chain. Every link names out-object, in-object, technique, S, aligned attributes and sound; no bridge means an invalid plan. |
| [mother-shape-morphability](mother-shape-morphability.md) | Design all bridge objects from one mother shape; check contours, holes, winding and IoU ≥ 0.55 before morphing. |
| [cut-on-peak-velocity](cut-on-peak-velocity.md) | Swap at the fastest frame (≥ 9% frame width/frame for hide-bridges), with ≥ 8 frames of motion after S. One global ease drives both sides. |
| [motion-vector-continuity](motion-vector-continuity.md) | Position Δ ≤ 2% of diagonal, direction ≤ 15°, speed ratio 0.8–1.25, scale 0.9–1.1 across S. |
| [motion-blur-at-swap](motion-blur-at-swap.md) | Shutter 180° default, 270–360° on S±1; blur both sides; wrap only the bridge in CameraMotionBlur. |
| [bridge-sound-accent](bridge-sound-accent.md) | Continuous music bed; SFX *peak* on S ±1 frame; sound family chosen by bridge type. |
| [bridge-qa-gate](bridge-qa-gate.md) | Render audit: undeclared frame-difference spikes = hard cut; detects crossfade and wipe signatures; shared-object mask check. |

## Techniques

| Card | Mechanism | Typical length | Best for |
|---|---|---|---|
| [bridge-shape-morph](bridge-shape-morph.md) | A's outline interpolates into B's, with a carrier motion peaking at S | 10–18 f | logo → product, icon → icon |
| [bridge-scale-through](bridge-scale-through.md) | A's flat region scales (log space) until it is B's background | 12–20 f | card → page, dot → world |
| [bridge-dive-into-detail](bridge-dive-into-detail.md) | Camera pushes through an aperture already showing B | 14–24 f | lens, window, screen, pupil |
| [bridge-set-becomes-object](bridge-set-becomes-object.md) | Whole shot shrinks into a container object inside B | 14–22 f | scene → phone or card, proof, CTA |
| [bridge-object-as-mask](bridge-object-as-mask.md) | A's silhouette becomes a window onto B, then expands | 10–18 f | logo or word → world |
| [bridge-color-flood](bridge-color-flood.md) | Object colour fills the frame (1–3 f hold) = B's background | 8–14 f | section changes, flash |
| [bridge-foreground-pass](bridge-foreground-pass.md) | Motivated occluder covers 100% of the frame for 1–3 f; swap under it | 6–12 f | unrelated A/B, product crossing lens |
| [bridge-rotation-reveal](bridge-rotation-reveal.md) | Object flips; swap at 90° edge-on | 10–16 f | cards, before/after, coin |
| [bridge-shatter-reassemble](bridge-shatter-reassemble.md) | A's fragments fly and dock into B (mass conserved) | 24–40 f | chaos → order, assembly |
| [bridge-split-merge](bridge-split-merge.md) | One shape divides into n (or n fuse into one) | 16–26 f | product ↔ features |
| [bridge-continuous-line](bridge-continuous-line.md) | One trim-path head travels from A's drawing into B's | variable | line-art, journeys, charts |
| [bridge-silhouette-match](bridge-silhouette-match.md) | True cut between different objects with IoU ≥ 0.75, same motion | 1 f (+3–5 f micro-morph) | metaphors, match montages |
| [bridge-virtual-oner](bridge-virtual-oner.md) | One continuous C1 camera path through connected stations | whole sequence | 3D tours, journeys |
| [bridge-whip-pan-object](bridge-whip-pan-object.md) | Whip ≥ 50% width/frame at peak; a shared or tracked object is mandatory | 8–12 f | high-energy montage |
| [bridge-glyph-portal](bridge-glyph-portal.md) | A letter's counter is a portal, or the glyph morphs into an object | 10–24 f | kinetic type, hooks, CTA |
| [bridge-defocus-bokeh](bridge-defocus-bokeh.md) | Rack out to bokeh; matched light positions; rack into B | 18–26 f | night or tech moods, quiet beats |

## Quick chooser

- A and B share a silhouette → silhouette-match (IoU ≥ 0.75) or shape-morph (IoU 0.35–0.75 via mother shape).
- A contains a hole, window, screen or letter counter → dive-into-detail or glyph-portal.
- B is a *space* and A has a flat face → scale-through. The inverse (A becomes a thing inside B) → set-becomes-object.
- Nothing in common → foreground-pass, color-flood, or whip with a tracked object.
- One ↔ many → split-merge (n ≤ 6) or shatter (n > 6).
- Section change → dive, set-becomes-object or color-flood. Within a section → match, morph or line.
- Never the same technique on two consecutive links.
