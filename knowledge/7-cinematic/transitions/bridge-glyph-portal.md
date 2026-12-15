---
id: bridge-glyph-portal
layer: 7-cinematic
tags: [transitions, typography, kinetic-type, letter, counter, portal, object-reuse]
applies_to: [type, 2d, 3d]
confidence: medium
sources: [som-six-transitions, som-match-cuts, hefest-derived]
---

# Bridge: glyph as bridge (letters become objects, counters become windows)

**Rule:** In type-driven pieces, a glyph of the on-screen word becomes the bridge. The bridge takes one of three forms:
- **Portal:** dive through a letter's counter (O, D, P, a, e, 0) or a punctuation dot.
- **Object:** a letter morphs into the next object (an I becomes a pillar or bar, an O becomes a coin, a period becomes a ball).
- **Mask:** a heavy letter's fill reveals the next scene.

The other letters exit in a way that hands the focus to the bridge glyph.

**Why it works:** In short-form video the word on screen is where the gaze already sits, so reusing a glyph carries attention with no search. Letters are high-contrast, simple silhouettes that sit naturally in a mother-shape system (circle, bar, arc), which makes them ideal morph sources. The viewer reads the word, then watches part of it *become* the next idea, binding the copy and the image.

**Parameters:**
- **Choose the bridge glyph:** a letter with a closed counter for portals; a letter whose silhouette has IoU ≥ 0.55 with the target object for morphs (O ↔ circle/coin/lens, I/l ↔ bar/pillar/phone edge, A ↔ mountain/triangle, S ↔ path/road, period ↔ dot/ball/pin, comma/apostrophe ↔ drop/leaf).
- **Font weight:** Bold to Black (700–900) for masks and portals. A counter must be ≥ 6% of frame width before the dive starts. Thin weights do not carry B's content.
- **Focus handoff (4–8 frames before the bridge starts):** the other glyphs exit (slide out along the dominant vector with a 1–2 frame stagger, or scale to 0 toward the bridge glyph). Meanwhile the bridge glyph scales 1 → 1.3–2 and moves to the landing zone.
- **Portal dive:** same as [[bridge-dive-into-detail]], with the counter as the aperture. Pre-render B inside the counter ≥ 10 frames before S. The counter is a hole in the glyph: get it from the glyph outline's inner contour (opentype.js `getPath` → split subpaths → the contour with the opposite winding).
- **Morph:** use only the glyph's *outer* contour (counters animated separately as shrinking holes, see [[mother-shape-morphability]]). Duration 10–16 frames.
- **Readability:** the full word must be on screen, static or nearly static, for ≥ 0.6–1.0 s (18–30 frames) at a readable size before the bridge starts. Never begin the bridge before the word has been read.

**Use when / Avoid when:** Use in kinetic-type ads, hooks with a single word ("ZOOM" → dive through the O), product names containing a natural shape, and CTAs (the period becomes the button). Avoid it on scripts or fonts whose glyphs have no clean counters or silhouettes (heavily decorative or connected scripts), and on words that must stay on screen as a caption.

**Failure → Fix:**
- Bridge starts before the word is readable, so the message is lost. Hold the word for ≥ 18 frames.
- Thin font: the portal is too small to show B. Switch to 800–900 weight for the bridge word, or scale the glyph up during the handoff.
- Using text rendering (an HTML span) for a morph, which cannot be morphed. Convert to an outline path first (opentype.js or pre-exported SVG).
- Other letters linger and compete. Clear them by the bridge start.

**Verifiable check:**
- The word is visible (opacity 1, scale change < 5%) for ≥ 18 frames before the bridge.
- Bridge glyph counter width ≥ 6% of frame width at dive start.
- Non-bridge glyphs have opacity 0 or are outside the frame by the bridge start.
- For morphs, the glyph outline IoU with the target is ≥ 0.55 (or routed via the mother shape).

**Implementation:**
```ts
import opentype from 'opentype.js';
import {getBoundingBox} from '@remotion/paths';

// Extract outer contour and counters of a glyph as separate path strings (do once, at build time)
export async function glyphContours(fontUrl: string, ch: string, size: number, x: number, y: number) {
  const font = await opentype.load(fontUrl);
  const d = font.getPath(ch, x, y, size).toPathData(2);
  const subs = d.split(/(?=M)/).filter(Boolean);              // one subpath per contour
  const area = (s: string) => { const b = getBoundingBox(s); return (b.x2 - b.x1) * (b.y2 - b.y1); };
  // largest bbox = outer contour (valid for single-glyph letters like O, D, P, a, e; check glyphs like "i" with two outers)
  const sorted = subs.map((s) => ({s, a: area(s)})).sort((u, v) => v.a - u.a);
  return {outer: sorted[0].s, counters: sorted.slice(1).map((o) => o.s)};
}
// outer -> flubber morph to target object; counters -> clipPath apertures for the portal dive
```
In Remotion, load the font with `staticFile` plus `delayRender`/`continueRender` around `opentype.load` so the render waits for the outlines.

**Related:** [[bridge-dive-into-detail]] · [[bridge-object-as-mask]] · [[bridge-shape-morph]] · [[mother-shape-morphability]]
