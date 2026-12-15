---
id: three-point-lighting-ratios
layer: 7-cinematic
tags: [lighting, key, fill, rim, ratio, silhouette, r3f]
applies_to: [3d]
confidence: high
sources: [brown-cinematography, asc-manual, threejs-docs, drei-docs]
---

# Three-point lighting: key, fill, rim — with ratios

**Rule:** Light every 3D hero with a defined key (direction + softness), a fill set by an explicit key:fill ratio chosen for the mood, and a rim/back light that separates the silhouette from the background; never rely on a lone ambient + directional light.

**Why it works:** Shape is perceived through the gradient from light to shadow (modelling). The key creates form, the fill controls how dark shadows are (= mood), and the rim draws a bright contour where the subject meets the background — the strongest figure/ground separator, especially on dark backgrounds. Flat ambient light removes all three cues: the "demo render" look.

**Parameters:**
- **Key:fill ratio** (illuminance on lit side vs shadow side):

| Ratio | Stops | Mood | Use |
|---|---|---|---|
| 1.5–2:1 | 0.5–1 | bright, friendly, commercial (high-key) | SaaS, consumer, kids, "clean" |
| 3–4:1 | 1.5–2 | standard dramatic, premium | product hero, tech |
| 8:1+ | 3+ | low-key, mysterious, luxury/noir | perfume, cars, launch teasers |

- **Key placement:** 30–45° off the camera axis horizontally, 25–45° above the subject. Softness: area light size ≥ subject size for soft (product), ≤ 0.2× for hard/graphic shadows.
- **Fill:** opposite side of key, close to camera axis, large and soft; or the environment map at low intensity (`environmentIntensity` 0.2–0.6) acting as fill.
- **Rim / back:** 120–160° from camera axis (behind subject), 30–60° elevated, intensity **1–3× key** (it grazes, so needs more), narrow. On dark backgrounds the rim is mandatory; on light backgrounds use a darker edge (negative fill) instead.
- **Background separation:** background ≥ 1–2 stops darker than subject's lit side (or brighter for silhouettes). Silhouette shot: subject unlit, background ≥ 3 stops brighter, rim 0.
- **three.js units** (r155+ physically based): `RectAreaLight` intensity in nits; `SpotLight`/`PointLight` in candela; `DirectionalLight` in lux-like units. Treat ratios as intensity × (area or 1/r²) on the subject; measure in render.
- `RectAreaLight` only affects `MeshStandardMaterial`/`MeshPhysicalMaterial`, casts no shadows; call `RectAreaLightUniformsLib.init()` once (WebGL).
- Light count budget: 3–4 analytic lights + 1 environment. More looks "lit by committee".

**Use when / Avoid when:** All 3D hero/product/character shots. Avoid strict three-point for "flat/clay/toon" art direction (use 1 key + ambient/hemisphere) and for UI-in-3D where even exposure aids legibility (ratio ≤ 2:1).

**Failure → Fix:**
- Object blends into dark background → add rim at 2× key behind and above.
- Looks flat → ratio too low (or ambientLight > 0.3); remove ambient, use key + env fill at 3:1.
- Crushed, unreadable shadows → fill too weak for the tone; raise env intensity or add bounce card (white plane / Lightformer) on shadow side.
- Multiple competing shadows → only key casts shadows.

**Verifiable check:** Frames: on the hero mask, measure mean luminance of lit side vs shadow side → ratio within the chosen band (±30%). Edge band (3–6 px) along the silhouette top/side is ≥ 1.3× the adjacent background luminance on dark-bg shots. Code: no `ambientLight intensity > 0.3` on hero shots; exactly one shadow-casting key.

**Implementation:**
```tsx
import {Environment} from '@react-three/drei';
import {useLayoutEffect} from 'react';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

export const ThreePoint: React.FC<{ratio?: number}> = ({ratio = 4}) => {
  useLayoutEffect(() => { RectAreaLightUniformsLib.init(); }, []);
  const key = 6;
  return (
    <>
      {/* key: soft box 40° camera-left, 35° up */}
      <rectAreaLight position={[-2.2, 2.0, 2.6]} width={1.6} height={1.6} intensity={key} onUpdate={(l) => l.lookAt(0, 0, 0)} />
      {/* shadow-casting partner aligned with the key */}
      <directionalLight position={[-2.2, 2.0, 2.6]} intensity={key * 0.25} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0002} />
      {/* fill from environment, scaled by ratio */}
      <Environment files="/hdri/studio_soft.hdr" environmentIntensity={1.2 / ratio} />
      {/* rim: behind-right, high, ~2x key */}
      <spotLight position={[2.5, 3, -3]} angle={0.35} penumbra={0.6} intensity={key * 2 * 10} />
    </>
  );
};
```

**Related:** [[hdri-environment-lighting]] [[color-temperature-motivated-light]] [[grounding-shadows]] [[volumetric-atmosphere]]
