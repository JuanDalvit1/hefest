---
id: style-premium-tech-minimal
layer: 5-styles
tags: [style, premium, minimal, tech, luxury]
applies_to: [2d, 3d, type, logo]
confidence: medium
sources: [apple-hig-motion, wwdc23-springs, m3-motion-tokens-src, valdez-mehrabian-1994, ms-consensus-derived]
---

# Style: premium-tech / minimal

**Rule:** Premium means **slow arrival, zero bounce, one accent, lots of dark or neutral space and a camera that never stops gliding**. Entrances run 18–24 f with a hard decelerate. Overshoot stays at 0–1.5 %. There is one saturated accent on a near-neutral field and a continuous push-in of 2–4 % per second.

**Why it works:** Low speed and zero bounce signal mass and control. Expensive objects are heavy and do not wobble. Low chroma with high value contrast reads as restraint (Valdez & Mehrabian: saturation drives arousal, so less saturation means calmer and more "expensive"). A single accent focuses attention and doubles as the CTA color.

**Parameters:**

| Dimension | Value |
|---|---|
| Enter | 500–800 ms → 15–24 f @30 (30–48 f @60) |
| Exit | 250–400 ms → 8–12 f |
| Micro accent | 3–4 f |
| Ease enter | expo-out 0.16, 1, 0.3, 1 or M3 emphasizedDecel 0.05, 0.7, 0.1, 1 |
| Ease exit / move | 0.7, 0, 0.84, 0 (exit), 0.65, 0, 0.35, 1 (move) |
| Spring | `silk` ζ 0.85–1.0, k 60–100 (overshoot 0–0.6 %) |
| Overshoot | 0–1.5 % (spatial), 0 % (type, opacity) |
| Stagger | 3–5 f between lines, 1–2 f between letters (if per-letter at all) |
| Shots | 2.0–3.0 s; cut rate 0.35–0.5 / s; micro shots rare (≤ 1 per 10 s) |
| Palette | bg L 0.08–0.16 (dark) or 0.95–0.98 (light); neutrals chroma ≤ 0.02; 1 accent chroma 0.15–0.25, ≤ 8 % of frame area |
| Lighting (3D) | 1 key + 1 rim, rim 1.5–2× key intensity, specular highlights travel slowly over edges |
| Texture | grain 0–2 %; soft radial gradient on bg (±4 % L); bloom only on accent |
| Camera | energy 1–2: push 2–4 % scale/s, orbit ≤ 4°/s, never stops (always moving); 3D FOV 25–35° |
| Motion blur | 180° shutter equivalent; for hero moves only |
| Type | neo-grotesk/geometric sans; headline 600–700, body 400; tracking −1 to −3 % at display size; sentence case; ≤ 6 words per shot |
| Bridges (ranked) | continuous camera · object as mask · scale-through · silhouette match · light sweep across a surface that becomes the next scene |

Signature move: the **light sweep**. A specular band crosses the product or type in 12–18 f with ease 0.65, 0, 0.35, 1. It reveals form instead of moving the object.

**Use when / Avoid when:** Use for hardware, fintech, luxury, AI or software launches and B2B "premium". Avoid for kids, sales events and Gen-Z humor, where it reads cold, and for very low-budget asset lists, where empty space exposes thin content.

**Failure → Fix:**
- A bouncy logo reveal (Remotion default spring, 16 %) → `silk` or bezier expo-out.
- Rainbow gradients that kill "premium" → neutrals + 1 accent at ≤ 8 % area.
- Static camera on hero shots, which feels like a slideshow → add a 2–3 %/s push even on holds.
- Too much text per shot → split across shots (doctrine §3).

**Verifiable check:** Bounding-box peak overshoot ≤ 1.5 %. Mean frame chroma of non-accent pixels ≤ 0.03. Accent area ≤ 8 %. The camera transform changes on 100 % of frames inside shots (no frozen camera). Enter durations are in [15, 24] f.

**Implementation:**
```ts
import type {StyleTokens} from './style-tokens-schema';

export const premiumTech: StyleTokens = {
  name: 'premium-tech-minimal', fps: 30,
  frames: {micro: 4, enter: 20, exit: 10, hero: 24},
  ease: {enter: [0.16, 1, 0.3, 1], exit: [0.7, 0, 0.84, 0], move: [0.65, 0, 0.35, 1]},
  spring: {mass: 1, stiffness: 100, damping: 17},          // zeta 0.85, ~0.6 %
  overshootPct: [0, 1.5], staggerFrames: 4, shotSeconds: [2, 3],
  palette: {maxHues: 1, chroma: [0, 0.02], lightness: [0.08, 0.16], temperature: 'cool', accentAreaPct: 8},
  texture: {grainPct: 1.5},
  camera: {energy: 2, pushPctPerSec: 3, maxRollDeg: 2},
  type: {family: 'grotesk', weights: [400, 700], trackingPct: -2, uppercase: false},
  bridges: ['continuous-camera', 'object-mask', 'scale-through', 'silhouette-match'],
};
```

**Related:** [[ms-apple-hig-motion]] [[style-glass-3d]] [[adjective-parameter-map]] [[style-selection-from-brief]]
