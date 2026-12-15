---
id: mother-shape
layer: 2-visual-language
tags: [visual-thesis, shape-language, cohesion, mother-shape]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [bar-neta-curvature, aryani-bouba-kiki, carbon-choreography]
---

# Mother-shape: one primitive that every element derives from

**Rule:** Before animating, pick one primitive as the mother-shape (circle, rounded rectangle, triangle/chevron, line/stroke, or square). Derive ≥ 70% of graphic elements from it, and make it the bridge object in ≥ 50% of the transitions in the transformation chain.

**Why it works:** A repeated primitive is the cheapest form of cohesion. The eye recognizes it across shots, so a cut whose two sides share the shape reads as a transformation, not a jump (see [[eye-trace-across-cuts]]). Shape also sets emotional tone before any copy is read. People prefer curved contours over sharp-angled ones (Bar & Neta 2006), and sharp everyday objects activate the amygdala more than curved versions (2007). Spiky shapes are rated arousing and rounded ones calming (bouba/kiki work, Aryani et al. 2020).

**Parameters:**
| Mother-shape | Tone | Corner/vertex rule | Natural bridges |
|---|---|---|---|
| Circle | friendly, whole, tech/lens | radius = 50% | lens, planet, dot, button, pupil, "o" of a word |
| Rounded rect | product/UI, approachable | radius 16–32% of short side, one value per piece | phone screen, card, window, app icon |
| Triangle / chevron | direction, energy, urgency | angles 45°/60° only | arrow, play button, mountain, cursor |
| Line / stroke | precision, editorial, data | stroke width 1 ladder: e.g. 4 / 8 / 16 px | path → chart → underline → outline |
| Square / pixel | systematic, playful-digital | radius 0 | grid, tile, pixel, QR, block letter |
- **Derivation share:** ≥ 70% of non-text, non-photo elements are the mother-shape, a scale/crop of it, or a boolean of it.
- **Bridge share:** ≥ 50% of the chain's bridges morph, scale-through or mask using the mother-shape.
- **Secondary shape:** ≤ 1, used ≤ 20% of the time, ideally as a contrast moment (e.g. a sharp triangle in a round piece marks the problem beat).
- **Radius consistency:** a single corner-radius ratio across all rounded elements, tolerance ±10%.
- **Type pairing:** a round mother-shape pairs with geometric/rounded sans; angular with condensed/grotesk with sharp terminals; stroke with mono or thin grotesk.

**Use when / Avoid when:** Every piece, decided in the visual thesis. Avoid choosing a shape that conflicts with the brand's own logo geometry. If the logo is the circle, the circle is the mother-shape.

**Failure → Fix:**
- Each shot introduces its own decorative shapes (stars, blobs, arrows) → strip them, and redraw supporting graphics as the mother-shape.
- Rounded cards with 3 different radii → normalize to one ratio.
- Shape language contradicts the tone (spiky bursts in a "calm wellness" piece) → swap to curved derivatives. Keep one sharp element only on the problem beat.

**Verifiable check:** Scene graph: tag every graphic node with `shape`. Pass if count(shape = mother ∨ derived)/count(graphic) ≥ 0.7, and if ≥ 50% of bridge entries in the shot list reference the mother-shape. Radii: max/min of radius/shortSide among rounded nodes ≤ 1.1.

**Implementation:**
```ts
// Visual thesis object, consumed by every shot component
export const THESIS = {
  motherShape: 'circle' as 'circle' | 'roundedRect' | 'triangle' | 'line' | 'square',
  radiusRatio: 0.24,      // for roundedRect: radius = 0.24 * shortSide
  strokeLadder: [4, 8, 16],
};

export const radiusFor = (w: number, h: number) =>
  THESIS.motherShape === 'circle' ? Math.min(w, h) / 2 :
  THESIS.motherShape === 'roundedRect' ? THESIS.radiusRatio * Math.min(w, h) : 0;
```

**Related:** [[accent-and-palette-evolution]] · [[motion-signature]] · [[color-as-transition]] · [[micro-narrative-structures]]
