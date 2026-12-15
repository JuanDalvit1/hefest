---
id: principle-solid-drawing
layer: 1-fundamentals
tags: [12-principles, solid-drawing, perspective, 3d, parallax, lighting]
applies_to: [2d, 3d]
confidence: medium
sources: [illusion-of-life, survival-kit]
---

# Principle 11 — Solid drawing (coherent volume, perspective and light)

**Rule:** Every element must obey one coherent space per shot: a single camera (focal length / vanishing point), a
single dominant light direction, and depth cues (parallax, scale, occlusion, blur, atmospheric fade) that all agree
about each layer's distance.

**Why it works:** For Thomas & Johnston, solid drawing is drawing forms with weight, depth and balance in 3D space.
In motion graphics the failure is not bad drawing but *contradictory space*: a flat layer with a drop shadow from the
left next to a 3D object lit from the right, or a background that moves faster than the foreground. Each
contradiction flattens the piece back to "templates pasted together".

**Parameters:**
- Parallax (2.5D): screen speed ∝ 1/depth. With layers at relative depths 1 (foreground), 2, 4: speeds 100%, 50%,
  25% of foreground speed. Background never faster than midground.
- Scale with depth: apparent size ∝ 1/depth; a layer pushed "back" 2× is drawn at 0.5× scale.
- Depth blur (if DoF used): blur grows with distance from the focal plane; layers at equal depth share equal blur
  (±1 px at 1080).
- Light: dominant key direction consistent across all elements within ±15°; shadows/gradients/highlights on 2D
  layers point the same way as the 3D key. Across shots, light direction changes only with a motivated event.
- Shadows: contact shadows for anything resting on a surface (opacity 0.3–0.6, offset consistent with key).
- 3D camera: pick one focal length per shot (e.g. 35 mm neutral-wide, 50 mm neutral, 85 mm compressed); do not
  scale 3D objects to fake zoom while also dollying.
- Twinning: avoid perfectly symmetric poses/arrangements of 3D objects facing camera dead-on (reads as flat); rotate
  hero 3D objects 10–35° off-axis.

**Use when / Avoid when:** All 2.5D and 3D shots, and 2D shots with shadows/gradients. Pure flat-design pieces may
drop depth cues entirely — but then *all* layers must be flat (no stray drop shadows).

**Failure → Fix:**
- Background parallax faster than foreground → recompute speeds from depth.
- Drop shadows in mixed directions → derive all from one `keyLightAngle` token.
- Hero 3D object perfectly frontal → rotate 15–25° yaw, 5–10° pitch.
- Flat icon floating above 3D scene with no shadow or light response → add contact shadow / rim consistent with key.

**Verifiable check:** From the scene spec: all layers have a `depth`; check speed ratios match 1/depth within ±15%;
all shadow/gradient angles within ±15° of `keyLightAngle`; one focal length per shot. FAIL on any violation.

**Implementation:**
```ts
// single source of truth for space
export const SPACE = {keyLightAngleDeg: 135, focalMm: 50};
export const parallaxOffset = (cameraX: number, depth: number) => cameraX / depth; // depth 1 = foreground
export const shadowFromKey = (elevationPx: number) => {
  const a = ((SPACE.keyLightAngleDeg + 180) * Math.PI) / 180; // shadow falls opposite the light
  return `drop-shadow(${Math.cos(a) * elevationPx}px ${Math.sin(a) * elevationPx}px ${elevationPx * 1.5}px rgba(0,0,0,0.35))`;
};
```

**Related:** [[principle-staging]] [[principle-appeal]] [[principle-arcs]]
