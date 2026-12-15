---
id: style-isometric
layer: 5-styles
tags: [style, isometric, 3d, orthographic, explainer]
applies_to: [3d, 2d]
confidence: high
sources: [isometric-projection, three-orthographic-camera, illusion-of-life]
---

# Style: isometric

**Rule:** Isometric means an **orthographic camera rotated 45° in yaw and 35.264° in pitch** (true isometric; 2:1 "pixel iso" uses 30° screen angles, equivalent to 26.565° rises). Nothing scales with distance. Every move runs along one of the three iso axes, objects are shaded with three fixed face tones, and scenes build up through staggered drop-ins.

**Why it works:** With orthographic projection, size never changes with depth, so the viewer reads systems, flows and relationships the way they read a diagram or a map. Axis-locked motion keeps the projection illusion intact. Any free diagonal or perspective scaling breaks it immediately. Three-tone shading carries form without lighting computation, which makes it cheap and consistent.

**Parameters:**

| Dimension | Value |
|---|---|
| Camera | `OrthographicCamera`; position on vector (1, 1, 1) normalized × distance; rotation: yaw 45°, pitch −35.264° (atan(1/√2)); never perspective |
| 2D equivalent | screen axes at 30° and 150°; vertical stays vertical; 2:1 pixel ratio = 26.565° |
| Face shading | top = base L + 0.12, left = base, right = base L − 0.12 (or top / left / right = 100 % / 80 % / 60 % luminance) |
| Moves | along x, y or z iso axes only; turn corners with 2–3 f holds |
| Drop-in build | from +3–5 units above, spring ζ 0.6–0.7 (5–10 % overshoot), k 200–300; contact shadow fades in with landing |
| Enter | 400–700 ms → 12–21 f |
| Move ease | 0.65, 0, 0.35, 1 (in-out) for travel; linear for conveyors/flows |
| Stagger | 2–4 f in build order (back-to-front: larger x+z first) |
| Shots | 1.5–3 s; cut rate 0.4–0.6 / s |
| Camera motion | ortho zoom (scale) 2–5 %/s, pan along iso axes; NO orbit (an orbit breaks iso) — exception: 90° turntable snap in 12–18 f as a pattern break |
| Palette | 3–5 hues, chroma 0.08–0.16, each with its 3 face tones; bg flat or 1-step gradient; 1 accent for the active path |
| Texture | none or subtle 1–2 % grain; outlines optional 1–2 px same-hue darker |
| Type | geometric sans 600–700, either flat (screen-aligned) or projected onto an iso plane (skew 30°) — not both in one shot |
| Bridges (ranked) | scene becomes object (ortho zoom-out until the diorama is one tile in a larger map) · continuous camera (pan along an axis to the next room) · dive into detail (zoom into a window) |

**Use when / Avoid when:** Use for system explainers, logistics, SaaS architecture, smart city, processes, game-like product tours and "smart, organized, clear". Avoid for emotional storytelling (no perspective intimacy, no faces) and for luxury product shots.

**Failure → Fix:**
- A perspective camera with a small FOV passed off as "iso", so things still shrink → use a true `OrthographicCamera`.
- Objects moving diagonally off-axis, which breaks the illusion → decompose the move into axis segments.
- Inconsistent face tones between objects → derive all three from one base color by formula.
- A camera orbit → replace it with a pan or ortho zoom.

**Verifiable check:** The camera type is orthographic and its rotation is within ±0.5° of (−35.264°, 45°, 0). All object velocity vectors are parallel to an iso axis (angular error < 2°). The top/left/right tones of each object follow the ±0.12 L rule (±0.03).

**Implementation:**
```tsx
import {OrthographicCamera} from '@react-three/drei';

export const ISO_PITCH = -Math.atan(1 / Math.SQRT2); // -35.264°
export const ISO_YAW = Math.PI / 4;

export const IsoCamera: React.FC<{zoom: number}> = ({zoom}) => (
  <OrthographicCamera makeDefault zoom={zoom} position={[10, 10, 10]}
    onUpdate={(c) => c.lookAt(0, 0, 0)} near={-100} far={100} />
);

/** Three face tones from one OKLCH base */
export const isoFaces = (l: number, c: number, h: number) => ({
  top: `oklch(${Math.min(1, l + 0.12)} ${c} ${h})`,
  left: `oklch(${l} ${c} ${h})`,
  right: `oklch(${Math.max(0, l - 0.12)} ${c} ${h})`,
});

export const ISO_DROP = {mass: 1, stiffness: 250, damping: 21}; // zeta ~0.66, ~6 %
```

**Related:** [[style-clay-soft-3d]] [[style-data-infographic]] [[style-tokens-schema]]
