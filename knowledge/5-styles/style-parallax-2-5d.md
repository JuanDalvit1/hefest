---
id: style-parallax-2-5d
layer: 5-styles
tags: [style, parallax, 2.5d, depth, camera]
applies_to: [2d, 3d]
confidence: medium
sources: [parallax-geometry, apple-hig-motion, trend-roundups]
---

# Style: 2.5D parallax

**Rule:** Build every shot from **3–6 flat depth planes** and move a virtual camera through them. Each plane's screen speed is inversely proportional to its distance (v ∝ 1/z), so with a foreground at z = 0.5, subject at z = 1 and background at z = 4, the speed ratios are 2 : 1 : 0.25. Add depth cues for every plane: blur, contrast loss and scale.

**Why it works:** Motion parallax is one of the strongest monocular depth cues. Relative speed alone makes flat cutouts read as a 3D space. Atmospheric perspective (lower contrast and saturation with distance) and focus blur reinforce it at no render cost.

**Parameters:**

| Dimension | Value |
|---|---|
| Planes | 3–6: FG (z 0.4–0.7), subject (z 1), mid (z 1.5–2.5), BG (z 3–8), optional sky (z ∞ = static) |
| Screen speed | v_plane = v_subject × (1 / z) for truck/pan; for push-in scale_plane = 1 + push × (1/z) |
| Camera move per shot | truck 5–15 % of frame width, or push 4–10 % scale; continuous through the whole shot |
| Ease (camera) | sine in-out 0.37, 0, 0.63, 1 across the shot; never stop dead before a cut (cut at ≥ 60 % of peak speed) |
| Element enters | 400–700 ms → 12–21 f, ease 0.16, 1, 0.3, 1; overshoot 0–3 % |
| Stagger | by depth: BG first, FG last, 2–4 f apart |
| Shots | 1.5–3.0 s; cut rate 0.4–0.6 / s |
| Depth of field | subject sharp; BG blur 4–12 px @1080; FG blur 8–24 px (FG passes are the most legible depth cue) |
| Atmosphere | per unit of z beyond 1: contrast −10 %, chroma −10 %, lightness shifted 5 % toward the haze color |
| Palette | 2–3 hues; warm FG / cool BG (temperature separation reinforces depth) |
| Texture | light grain 1–3 % applied *after* compositing (one grain layer for all planes) |
| Camera | energy 2; roll ≤ 2°; never rotate in yaw > 10° (flat planes reveal their edges) |
| Type | lives on its own plane (z 0.8–1); same parallax rules apply |
| Bridges (ranked) | foreground pass (FG object wipes the frame) · continuous camera · dive into detail (push through a BG window) |

**Use when / Avoid when:** Use for storytelling with illustrations or photos, travel, real estate, documentary-style explainers, and "cinematic on a budget". Avoid when the brief needs true object rotation (use 3D) or flat graphic honesty (Swiss, brutalist).

**Failure → Fix:**
- All planes moving at the same speed, which looks like one flat card sliding → apply v ∝ 1/z.
- Plane edges revealed at the frame boundary → oversize each plane by (1 + max camera travel × 1/z) + 5 %.
- Too much yaw, so planes look like cardboard → keep yaw ≤ 10°. Use truck and push, not orbit.
- Grain applied per plane, which moves with the planes → one global grain layer.

**Verifiable check:** Optical-flow magnitude per labelled plane must be ordered FG > subject > BG with ratios within ±20 % of 1/z. No transparent pixels at frame edges. BG blur radius is > 0 and the subject is sharp (Laplacian variance of subject > BG).

**Implementation:**
```ts
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

type Plane = {z: number; blurPx: number; src: React.ReactNode};

export const Parallax: React.FC<{planes: Plane[]; truckPct: number}> = ({planes, truckPct}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: Easing.bezier(0.37, 0, 0.63, 1)});
  return (
    <AbsoluteFill>
      {[...planes].sort((a, b) => b.z - a.z).map((p, i) => {
        const x = -t * truckPct * width * (1 / p.z);
        const oversize = 1 + (truckPct / p.z) + 0.05;
        const fade = Math.max(0, p.z - 1);
        return (
          <AbsoluteFill key={i} style={{
            transform: `translateX(${x}px) scale(${oversize})`,
            filter: `blur(${p.blurPx}px) contrast(${1 - 0.1 * fade}) saturate(${1 - 0.1 * fade})`,
          }}>{p.src}</AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
```

**Related:** [[style-collage-mixed-media]] [[style-premium-tech-minimal]] [[style-tokens-schema]]
