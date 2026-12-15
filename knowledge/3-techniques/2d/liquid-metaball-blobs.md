---
id: liquid-metaball-blobs
layer: 3-techniques
tags: [metaball, gooey, liquid, svg-filter, shader, sdf, smooth-min]
applies_to: [2d, logo, ui]
confidence: high
sources: [css-tricks-gooey, iq-smooth-min, mdn-svg-filters]
---

# Liquid / metaball blobs (SVG goo filter or SDF shader)

**Rule:** Make liquid merges with a threshold over blurred alpha (SVG goo) for quick 2D work. When you need crisp edges, gradients, lighting or more than about 30 blobs, use an SDF shader with polynomial smooth-min. Drive the blob centers with springs or noise, never with linear paths.

**Why it works:** Blurring overlapping shapes sums their alpha. Thresholding that sum with a steep alpha curve produces a single outline that necks and pinches like surface tension. Smooth-min of signed distance fields does the same thing analytically, with exact edges and a tunable blend radius.

**Parameters:**
- **SVG goo:** `feGaussianBlur stdDeviation` = 8–14 px (at 1080 w). Then `feColorMatrix` on alpha: `0 0 0 A B` with A = 18–25 and B = −7 to −10. A higher A gives a sharper edge. B shifts the threshold, and more negative B makes blobs thinner and separate sooner. Optionally `feComposite operator="atop"` to restore the source color inside.
- Blob sizes: radius 40–160 px. Merging happens when the gap is < ~2× stdDeviation.
- **Shader:** `smin(a,b,k)` with k = 0.05–0.25 of scene units (blend radius). Antialias the edge with `smoothstep(-px, px, d)`, where px = 1–1.5 pixel units. Optional fake lighting from the SDF gradient (normal = normalize(∇d)) for a 3D-ish gloss.
- Motion: each center on a spring toward a target, plus noise drift of 5–20 px at a frequency of 0.01–0.03 per frame. Split and merge events should land on beats.
- Performance: the SVG filter cost grows with the filtered area. Constrain the filter region (`x y width height`) to the blob bounds.

**Use when / Avoid when:** Use for organic brand worlds, loaders, droplet transitions (a blob swallows the frame as a color flood), and "liquid" logo assembly. Avoid on text: the threshold eats counters and thin strokes. Avoid it in strict corporate theses.

**Failure → Fix:**
- Edges look aliased or wobbly → the goo threshold is too steep at a small blur. Raise stdDeviation, or move to the SDF with smoothstep AA.
- Colors turn grey or transparent at edges → add the `feComposite atop` step, or render the color in a shader.
- Blobs merge everywhere into one mass → raise the B offset (toward −10), or reduce the blur.
- Static blobs → add noise drift and breathing scale (±3% at 0.5 Hz).

**Verifiable check:**
- Frames: the edge transition width (10%→90% alpha) is 1–3 px. Wider means blurry, narrower means aliased.
- Merges are visible as continuous necks (silhouette connected-component count changes only at planned frames).

**Implementation:**
```tsx
// SVG goo
<svg viewBox="0 0 1080 1920">
  <defs><filter id="goo" x="0" y="0" width="100%" height="100%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b" />
    <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
    <feComposite in="SourceGraphic" in2="g" operator="atop" />
  </filter></defs>
  <g filter="url(#goo)" fill="#4D7CFE">{blobs.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} />)}</g>
</svg>
```
```glsl
// SDF smooth-min (polynomial)
float smin(float a, float b, float k){ float h = clamp(0.5+0.5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float d = length(p - c0) - r0; d = smin(d, length(p - c1) - r1, 0.15);
float alpha = 1.0 - smoothstep(-fwidth(d), fwidth(d), d);
```

**Related:** [[procedural-noise-motion]] [[shape-morphing]] [[fail-generic-transitions]]
