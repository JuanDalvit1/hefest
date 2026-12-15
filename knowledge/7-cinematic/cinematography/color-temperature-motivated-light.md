---
id: color-temperature-motivated-light
layer: 7-cinematic
tags: [lighting, color-temperature, kelvin, motivated-light, continuity]
applies_to: [3d, 2d]
confidence: high
sources: [brown-cinematography, asc-manual, helland-kelvin-rgb]
---

# Colour temperature and motivated light

**Rule:** Assign every light a Kelvin value and an in-world motive (sun, window, screen, practical, sky), keep a deliberate warm/cool contrast of 1500–3000 K between key and fill/rim, and keep light direction and temperature continuous across cuts unless the story changes.

**Why it works:** The eye reads warm/cool contrast as depth and dimensionality (warm advances, cool recedes) and reads colour temperature as time and mood (tungsten night, noon daylight, blue hour). Unmotivated light (glows with no source, shadows pointing different ways in consecutive shots) is subconsciously perceived as fake and breaks continuity.

**Parameters:**

| Source | Kelvin | Feel |
|---|---|---|
| Candle / match | 1800–1900 | intimate, nostalgic |
| Tungsten practical | 2700–3200 | warm interior, cosy, night |
| Golden hour sun | 3200–4000 | premium, aspirational |
| Noon daylight | 5200–5600 | neutral, honest |
| Overcast | 6000–6500 | soft, clinical |
| Shade / blue sky | 7000–10000 | cold, tech, night exterior |
| Screen/LED UI glow | 6500–9000 (often tinted cyan/magenta) | digital, tech |

- **Default premium split:** key 3800–4500 K (warm), rim/fill 6500–8000 K (cool). For "tech/clinical": key 6000 K, rim 9000 K, low saturation. For "warm lifestyle": key 3200 K, fill 4500 K.
- Keep the white balance anchor: neutral white (≈ 5600–6500 K) somewhere in the frame or in the grade, otherwise everything just looks tinted.
- Tint saturation limit: lights shouldn't exceed ~30–40% saturation in HSL unless the style is neon/stylised.
- Continuity: across cuts within a scene, key direction changes ≤ 15° and temperature ≤ 300 K. Transitions between "worlds" interpolate light colour over ≥ 15 frames (0.5 s) or happen on a motivated event (door opens, screen turns on).
- 2D: the same logic drives gradient overlays: warm light gradient (multiply/screen, 10–25% opacity) from the motivated side, cool in shadows.

**Use when / Avoid when:** All lit scenes. Avoid strong warm/cool splits on brand-colour-critical products (logo colours shift) — keep the key near 5600 K and put the contrast only in the rim/background.

**Failure → Fix:**
- All lights pure white `#ffffff` → assign Kelvin values.
- Teal-orange everything → reduce contrast to ≤ 2000 K and desaturate the cool side.
- Light flips side between shots → lock key direction per scene in the shot plan.
- Brand colour looks wrong → neutral key, contrast only in rim/environment.

**Verifiable check:** Code: every light has a colour derived from a Kelvin value and a `motive` label in the shot spec. Frames: mean chroma (a*, b* in Lab) of highlights vs shadows on the hero differs in the intended direction (warm highlights b* > shadows b*); across consecutive shots the highlight hue shifts < 10° unless a transition is flagged.

**Implementation:**
```ts
// Kelvin → sRGB-encoded triplet 0–1 (Helland approximation, valid 1000–40000 K)
export const kelvinToRGB = (k: number): [number, number, number] => {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const c = (v: number) => Math.min(255, Math.max(0, v)) / 255;
  return [c(r), c(g), c(b)];
};

// R3F: <spotLight color={new THREE.Color().setRGB(...kelvinToRGB(4200), THREE.SRGBColorSpace)} />
// rim: kelvinToRGB(7500)
```

**Related:** [[three-point-lighting-ratios]] [[color-grading]] [[volumetric-atmosphere]]
