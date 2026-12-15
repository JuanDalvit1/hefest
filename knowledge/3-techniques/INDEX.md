# 3-techniques — INDEX

High-end techniques with parameters and Remotion/R3F code. Everything is frame-driven and deterministic, with no `Math.random`, no `useFrame` clock and no network assets at render time.

| Folder | Card | Summary |
|---|---|---|
| 2d | [trim-path-line-draw](2d/trim-path-line-draw.md) | `evolvePath` draws at 25–60 px/f, snake trim, stroke-to-fill handoff, continuous-line bridge |
| 2d | [shape-morphing](2d/shape-morphing.md) | flubber-resampled morph carried by a transform, OKLCH color, 10–18 f bridges |
| 2d | [liquid-metaball-blobs](2d/liquid-metaball-blobs.md) | SVG goo (blur 8–14, alpha matrix 22/−9) or SDF smooth-min shader with AA |
| 2d | [particle-systems](2d/particle-systems.md) | Closed-form seeded particles (drag + gravity), lifetimes, variation ranges, count budgets |
| 2d | [procedural-noise-motion](2d/procedural-noise-motion.md) | `@remotion/noise` drift: frequencies and amplitudes by intent, fBm, seamless loops |
| typography | [per-glyph-stagger-reveal](typography/per-glyph-stagger-reveal.md) | Masked word/glyph rise, 1–4 f stagger, reveal ≤ 18 f, single emphasis |
| logo-brand | [kinetic-logo-reveal](logo-brand/kinetic-logo-reveal.md) | Build → lock (on beat) → hold ≥ 45 f; logo assembled from the piece's own objects |
| ui | [phone-mockup-screen-motion](ui/phone-mockup-screen-motion.md) | Rebuilt UI, device and UI moves on alternate beats, momentum scroll, breakout bridge |
| ui | [cursor-choreography](ui/cursor-choreography.md) | Fitts-style travel time, arced path, decelerating profile, pre-click pause and feedback |
| dataviz | [animated-counters](dataviz/animated-counters.md) | Tabular figures, log-scaled duration, ease-out, no overshoot, odometer variant |
| dataviz | [chart-growth-choreography](dataviz/chart-growth-choreography.md) | Staged axis → marks → labels → highlight; baseline growth; no-overshoot springs |
| 3d | [product-hero-turntable-macro](3d/product-hero-turntable-macro.md) | Eased partial turns to a 3/4 hero view, push-in, light sweep, macro DoF |
| 3d | [extruded-3d-type](3d/extruded-3d-type.md) | Depth 0.1–0.3, bevel ranges, curveSegments, per-letter spring, front-facing hold |
| 3d | [instancing-cloners](3d/instancing-cloners.md) | InstancedMesh with layout + falloff effector + distance delay (mograph-style) |
| compositing | [grain-texture-overlay](compositing/grain-texture-overlay.md) | 2–6% per-frame-seeded grain, luma-weighted, re-encode survival test |
| compositing | [glow-bloom-done-right](compositing/glow-bloom-done-right.md) | HDR-thresholded selective bloom (threshold ~1, emissive toneMapped=false), layered 2D glow |
