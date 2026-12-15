---
id: parallax-depth-layering
layer: 7-cinematic
tags: [parallax, 2.5d, depth, layers, multiplane, atmospheric-perspective]
applies_to: [2d, 2.5d]
confidence: high
sources: [brown-cinematography, illusion-of-life-multiplane]
---

# Parallax depth layering in 2D / 2.5D (virtual multiplane)

**Rule:** In 2D, never move or scale the whole frame as one plate: split it into 3–5 depth planes, give each a virtual depth `z`, and derive every layer's offset, scale, blur and contrast from one virtual camera so motion obeys `displacement ∝ 1/z`.

**Why it works:** Motion parallax is one of the strongest monocular depth cues: near things sweep past faster than far things. A shared camera makes all layers agree on a single space (the multiplane camera principle); hand-tuned independent speeds drift into inconsistency and read as "sliding stickers".

**Parameters:**
- Virtual depths (subject at z = 1): **foreground 0.4–0.7**, subject **1**, midground **1.5–3**, background **4–10**, sky/gradient **∞** (static or ≤ 5% of subject motion).
- Lateral truck of the camera by `cx` (px at subject depth): layer offset `x_i = −cx / z_i`. FG:subject:BG speed ≈ **2 : 1 : 0.2** is a good default.
- Push-in where the camera moves `dz` toward the subject (dz < 1): layer scale `s_i = z_i / (z_i − dz)`. With dz = 0.15 → FG(0.5) ×1.43, subject ×1.18, BG(5) ×1.03. Clamp FG scale ≤ 1.6 or the FG will reveal pixel softness.
- Depth-of-field coupling: blur radius (px) `b_i = k · |1/z_i − 1/z_focus|`, k ≈ 12–20 px at 1080 wide. FG typically 8–20 px, BG 4–12 px, subject 0.
- Atmospheric perspective for BG layers: contrast −15 to −35%, blacks lifted 5–15% toward the haze/sky colour, saturation −10 to −30%.
- Overscan every layer that moves: width ≥ frame + 2·max|x_i|.
- Count: 3 planes minimum for depth to read; > 6 adds cost with no perceived gain.

**Use when / Avoid when:** Use for any 2D shot with camera intent (illustration, photo cut-outs, UI floating in space). Avoid strong parallax on flat UI screens or charts that must be read (≤ 1% offset) and on intentionally flat graphic styles (Swiss/flat poster looks) — there, use pure 2D transforms.

**Failure → Fix:**
- All layers move at the same speed → assign z and compute from the camera.
- FG layer stretches / becomes soft → reduce dz, source FG at 1.5–2× resolution.
- Background edge reveals → increase overscan or reduce cx.
- Layers cut with hard alpha edges look pasted → add DoF blur and atmospheric grade per depth; add a 1–2 px feather.

**Verifiable check:** Code: layer transforms are all derived from a single `{cx, cy, dz}` camera object. Frames: track 3 features at different depths across the shot; their displacement ratio matches 1/z within ±15%; no frame shows the canvas background colour at edges.

**Implementation:**
```tsx
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';

type Layer = {z: number; node: React.ReactNode};
export const Multiplane: React.FC<{layers: Layer[]; zFocus?: number}> = ({layers, zFocus = 1}) => {
  const f = useCurrentFrame();
  const ease = Easing.bezier(0.45, 0, 0.55, 1);
  const cx = interpolate(f, [0, 75], [-40, 40], {easing: ease});   // truck, px at subject depth
  const dz = interpolate(f, [0, 75], [0, 0.12], {easing: ease});   // push-in
  return (
    <AbsoluteFill>
      {[...layers].sort((a, b) => b.z - a.z).map(({z, node}, i) => {
        const x = Number.isFinite(z) ? -cx / z : 0;
        const s = Number.isFinite(z) ? z / (z - dz) : 1;
        const blur = Number.isFinite(z) ? 16 * Math.abs(1 / z - 1 / zFocus) : 0;
        return (
          <AbsoluteFill key={i} style={{transform: `translateX(${x}px) scale(${s})`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined}}>
            {node}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
```

**Related:** [[camera-push-in-pull-out]] [[camera-truck-crane-orbit]] [[depth-of-field-rack-focus]] [[volumetric-atmosphere]]
