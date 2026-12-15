---
id: grounding-shadows
layer: 7-cinematic
tags: [lighting, shadows, contact-shadow, ambient-occlusion, r3f, drei]
applies_to: [3d, 2d]
confidence: high
sources: [drei-docs, threejs-docs, brown-cinematography]
---

# Grounding shadows: contact, accumulative, shadow maps

**Rule:** Any object resting on or near a surface gets a contact shadow that is darkest and sharpest at the contact point and fades/softens with distance; pick the technique by whether the object moves relative to the ground, and drive it deterministically for Remotion.

**Why it works:** Contact shadows are the main cue for *where* an object is in depth and that it has weight. A floating object with no shadow (or with a hard, uniform shadow-map blob) reads as a pasted sprite. Soft, distance-dependent darkening (penumbra grows with distance from the occluder) is how real area light behaves.

**Parameters:**
- **Choice:**

| Situation | Technique |
|---|---|
| Static object, static light (hero product on a floor) | `AccumulativeShadows` + `RandomizedLight`, `temporal={false}`, `frames` 40–100 (computed once) |
| Object moves / lifts off ground | `ContactShadows` with `frames={Infinity}` (re-rendered each frame) |
| Object static, cheap | `ContactShadows frames={1}` |
| Object casts on other objects (not just floor) | real shadow map (`castShadow`/`receiveShadow`, PCFSoft, mapSize 2048) |

- **ContactShadows** (defaults: opacity 1, scale 10, blur 1, far 10, resolution 512, frames Infinity, smooth true, color #000): set `opacity 0.4–0.75`, `blur 1.5–3`, `far` = 0.5–1.5 × object height (shorter = tighter grounding), `resolution 512–1024`, `color` = a dark tint of the floor colour (not pure black on coloured floors).
- **AccumulativeShadows** (code defaults: frames 40, alphaTest 0.75, colorBlend 2, opacity 1, scale 10, resolution 1024): for soft studio look `frames 60–100`, `alphaTest 0.85`, `opacity 0.6–0.9`, `scale` ≈ 2–3× object footprint. **RandomizedLight** (defaults amount 8, radius 1, ambient 0.5, intensity π, mapSize 512, bias 0.001): `amount 8`, `radius` 2–6 (bigger = softer), `ambient 0.3–0.6`, `mapSize 1024` for crisp contact, position aligned with the key light direction.
- Keep `temporal` off in Remotion: temporal accumulation depends on real time and makes frames non-deterministic; non-temporal accumulates all frames up front.
- Lift-off animation: as the object rises height h, contact shadow opacity ≈ `o0·(1 − h/far)` and blur grows; ContactShadows does this automatically via `far`.
- **2D:** ellipse under the object, width = 70–100% of object width, height 8–15% of width, radial gradient `rgba(0,0,0,0.35–0.6)` → 0, blur 4–12 px; on lift: scale ×(1 + 0.4·h_norm), opacity ×(1 − 0.6·h_norm).

**Use when / Avoid when:** Always when an object relates to a ground plane. Avoid for objects deliberately floating in abstract space (use a faint shadow at large `far` or a glow instead); avoid a shadow that contradicts the key direction.

**Failure → Fix:**
- Object "floats" while resting → add ContactShadows with small `far`.
- Shadow flickers / differs on re-render → temporal accumulation or `frames={Infinity}` with random lights; use non-temporal AccumulativeShadows or deterministic ContactShadows.
- Pure black shadow on a coloured floor → tint the shadow colour to the floor hue, opacity ≤ 0.75.
- Shadow-map acne/peter-panning → `shadow-bias` −0.0001 to −0.0005, `shadow-normalBias` 0.02–0.05.

**Verifiable check:** Frames: luminance under the contact point is the darkest within the shadow and the shadow edge gradient is softer farther from contact. Code: no `temporal` in AccumulativeShadows in Remotion compositions; a shadow solution exists whenever a ground plane is visible.

**Implementation:**
```tsx
import {AccumulativeShadows, RandomizedLight, ContactShadows} from '@react-three/drei';

export const StudioFloorShadows: React.FC<{moving?: boolean}> = ({moving = false}) =>
  moving ? (
    <ContactShadows position={[0, 0.001, 0]} opacity={0.6} scale={6} blur={2.2} far={1.2} resolution={1024} color="#1a1410" />
  ) : (
    <AccumulativeShadows temporal={false} frames={80} alphaTest={0.85} opacity={0.8} scale={6} position={[0, 0.001, 0]}>
      <RandomizedLight amount={8} radius={4} ambient={0.45} intensity={Math.PI} position={[-2.2, 4, 2.6]} bias={0.001} mapSize={1024} />
    </AccumulativeShadows>
  );
```

**Related:** [[three-point-lighting-ratios]] [[hdri-environment-lighting]] [[pbr-material-ranges]]
