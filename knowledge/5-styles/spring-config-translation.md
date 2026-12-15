---
id: spring-config-translation
layer: 5-styles
tags: [springs, overshoot, conversion, remotion, r3f]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-spring-docs, m3-expressive-tokens-src, wwdc23-springs, damped-oscillator-physics]
---

# Spring translation: damping ratio, bounce, overshoot % → Remotion / R3F config

**Rule:** Hefest specifies springs by **target overshoot %** and **perceived duration**, never by raw numbers copied from a library. It converts with ζ = −ln(OS) / √(π² + ln²(OS)), stiffness k = (2π/d)², damping c = 2ζ√k, mass = 1. **Never ship Remotion's default spring** (k 100, c 10 → ζ 0.5 → 16.3 % overshoot) unless the style card asks for about 16 %.

**Why it works:** Overshoot % is what the eye measures, as in "it popped 10 % past and came back". It depends only on the damping ratio ζ. Speed depends only on stiffness. Separating them makes every adjective → parameter mapping exact and portable across Remotion, react-spring/R3F, SwiftUI and Android.

**Parameters:**

Damping ratio ↔ overshoot (underdamped second-order system, OS = exp(−ζπ/√(1−ζ²))):

| ζ | 1.0 | 0.9 | 0.85 | 0.8 | 0.7 | 0.6 | 0.5 | 0.4 | 0.3 | 0.2 |
|---|---|---|---|---|---|---|---|---|---|---|
| Overshoot | 0 % | 0.15 % | 0.6 % | 1.5 % | 4.6 % | 9.5 % | 16.3 % | 25.4 % | 37.2 % | 52.7 % |
| Visible bounces (>1 % amplitude) | 0 | 0 | 0 | 1 | 1 | 1–2 | 2 | 3 | 4 | 6+ |
| Reads as | inert / luxury | precise | crisp | confident | lively | playful | bouncy | cartoon | jelly | rubber |

Equivalent vocabularies:
- **Apple bounce** b = 1 − ζ (b ≥ 0). snappy 0.15 = ζ 0.85, bouncy 0.3 = ζ 0.7.
- **Android/M3 dampingRatio** = ζ directly.
- **Remotion / react-spring / R3F** `{mass, stiffness, damping}`: ζ = damping / (2√(stiffness·mass)).
- **Remotion `durationInFrames`** stretches the curve to an exact length while keeping its shape. Use it to fit springs to the beat grid. `durationRestThreshold` (e.g. 0.001) sets what counts as "done".

Speed (mass 1): perceived duration d ≈ 2π/√k. k = 40 → 1.0 s. k = 100 → 0.63 s. k = 158 → 0.5 s. k = 400 → 0.31 s. k = 1000 → 0.2 s.

Hefest spring presets (frames @30):

| Name | Overshoot | ζ | k | c | ≈ d |
|---|---|---|---|---|---|
| inert | 0 % | 1.0 | 60 | 15.5 | 0.81 s / 24 f |
| silk | 0.6 % | 0.85 | 100 | 17 | 0.63 s / 19 f |
| confident | 1.5 % | 0.8 | 160 | 20.2 | 0.5 s / 15 f |
| lively | 5 % | 0.69 | 220 | 20.5 | 0.42 s / 13 f |
| playful | 10 % | 0.59 | 260 | 19 | 0.39 s / 12 f |
| punchy | 16 % | 0.5 | 400 | 20 | 0.31 s / 9 f |
| cartoon | 25 % | 0.4 | 300 | 13.9 | 0.36 s / 11 f |

**Use when / Avoid when:** Use springs for spatial properties (position, scale, rotation) when the style wants physicality. Use bezier easing when exact frame landing matters, such as a cut on a beat or a data value. Never put underdamped springs on opacity, color or numeric data.

**Failure → Fix:**
- `spring({frame, fps})` with no config → choose a preset by overshoot.
- Increasing `damping` to make a spring "faster" only kills the bounce → raise `stiffness` for speed and use `damping` for bounce.
- A spring overshooting into the frame edge or safe area → `overshootClamping: true`, or reserve OS% × travel of margin.
- A changed mass breaks the presets → keep mass = 1 and express heaviness as lower k.

**Verifiable check:** Parse every spring config, compute ζ and OS%, and compare them to the style's `overshootPct` range ([[style-tokens-schema]]). Fail if outside the range or if any opacity/color spring has ζ < 1. In rendered frames, track the element's bounding box and measure the peak against the final value. It must be within ±2 pp of the target overshoot.

**Implementation:**
```ts
import {spring, SpringConfig} from 'remotion';

export const zetaFromOvershoot = (os: number) => {
  if (os <= 0) return 1;
  const l = Math.log(os);
  return -l / Math.sqrt(Math.PI ** 2 + l ** 2);
};

/** overshoot as fraction (0.1 = 10 %), d = perceived duration in seconds */
export const springFor = (overshoot: number, d: number): Partial<SpringConfig> => {
  const stiffness = (2 * Math.PI / d) ** 2;
  const zeta = zetaFromOvershoot(overshoot);
  return {mass: 1, stiffness, damping: 2 * zeta * Math.sqrt(stiffness)};
};

export const overshootOf = ({stiffness = 100, damping = 10, mass = 1}: Partial<SpringConfig>) => {
  const z = damping / (2 * Math.sqrt(stiffness * mass));
  return z >= 1 ? 0 : Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z));
};

// usage: playful pop, beat-locked to 12 frames
// spring({frame, fps, config: springFor(0.10, 0.4), durationInFrames: 12})
```

**Related:** [[ms-apple-hig-motion]] [[ms-material3-motion]] [[adjective-parameter-map]] [[style-tokens-schema]]
