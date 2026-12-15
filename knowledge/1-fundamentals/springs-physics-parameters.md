---
id: springs-physics-parameters
layer: 1-fundamentals
tags: [springs, physics, damping]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-spring, remotion-spring-source, apple-wwdc23-springs, m3-motion-android, hefest-sim]
---

# Springs: mass, stiffness, damping and the damping ratio

**Rule:** Specify every spring by its damping ratio ζ = c / (2·√(k·m)) and natural frequency ω₀ = √(k/m) first, then
derive Remotion's `{mass, stiffness, damping}`; ζ sets the character (overshoot), ω₀ sets the speed.

**Why it works:** A damped harmonic oscillator is the simplest model of a mass arriving at rest, so it produces
physically plausible deceleration and overshoot for free and keeps velocity continuous when retargeted. Overshoot
depends *only* on ζ; settle time scales with 1/(ζ·ω₀). Thinking in (ζ, ω₀) avoids the classic mistake of tweaking
stiffness and accidentally changing the bounce.

**Parameters:**
- Overshoot (from rest, peak above target) = exp(−π·ζ / √(1−ζ²)) for ζ < 1. Verified by simulation of Remotion's
  integrator:

| ζ | Overshoot | Read as |
|---|---|---|
| 1.0 | 0% | smooth, no bounce |
| 0.85–0.9 | 0.1–0.6% | crisp, "UI premium" (M3 spatial springs use 0.9) |
| 0.7 | 4.5% | lively, subtle bounce |
| 0.5 | 16.3% | bouncy (Remotion default) |
| 0.35 | 30% | cartoony |

- Remotion defaults: mass 1, stiffness 100, damping 10 → ζ = 0.5, ω₀ = 10 rad/s; reaches 90% at frame 7 and settles
  within 0.5% at ~frame 27 @30 fps (simulated).
- **Remotion quirk (from source):** any ζ ≥ 1 is computed with the critically-damped formula using only ω₀, so
  `damping: 200` behaves exactly like `damping: 20` when k = 100, m = 1 (both settle in ~22 f @30). Overdamped
  "extra slow tails" are not available — to slow a no-bounce spring, lower stiffness or raise mass.
- Apple (WWDC23) parameterization: mass 1, stiffness = (2π / duration)², damping = 4π·(1 − bounce) / duration, which
  gives ζ = 1 − bounce. Bounce 0 = smooth default; ~0.15 small; ~0.3 noticeably bouncy; caution above 0.4 for UI.
- Conversion to Remotion: `stiffness = (2π/T)²`, `damping = 4π(1−b)/T`, mass 1, where T = perceptual duration in s.
  T = 0.5 s, b = 0 → k ≈ 158, c ≈ 25.1 (90% at f10, settled f17 @30).
- Material 3 (Android) spring tokens are given as (damping ratio, stiffness) with mass 1: fast spatial (0.9, 1400),
  default spatial (0.9, 700), slow spatial (0.9, 300); effects (opacity/color) use ζ = 1 with stiffness 3800/1600/800.
  Note M3 effects never bounce — opacity/color must not overshoot.
- Remotion spring timing is in seconds (frame/fps), so the same config gives the same *time* at any fps.

**Use when / Avoid when:** Use springs for settles, arrivals of physical objects, scale pops, and anything that may be
retargeted. Avoid for opacity/color (use ζ = 1 or `overshootClamping: true`), for exact-sync-to-beat cuts unless you
use `durationInFrames`, and for exits (springs decelerate; an exit needs acceleration).

**Failure → Fix:**
- "Too bouncy" fixed by raising stiffness → bounce unchanged, just faster. Raise damping toward ζ 0.8–0.9.
- `damping: 200` expected to be "slower/smoother" than `damping: 20` → identical in Remotion; lower stiffness.
- Opacity driven by an underdamped spring goes > 1 / < 0 → clamp or use ζ = 1.
- Spring tail runs past the shot cut → measure with `measureSpring` and fit inside the shot or set `durationInFrames`.

**Verifiable check:** For each spring config, compute ζ and overshoot; compare with the declared character
([[springs-character-presets]]). FAIL if an opacity/color spring has overshootClamping false and ζ < 1. FAIL if
`measureSpring()` end frame > shot end frame − 2 for the hero element's settle.

**Implementation:**
```ts
import {spring, measureSpring, SpringConfig} from 'remotion';
export const fromZetaOmega = (zeta: number, omega0: number, mass = 1): Partial<SpringConfig> => ({
  mass, stiffness: omega0 * omega0 * mass, damping: 2 * zeta * omega0 * mass,
});
export const fromApple = (durationS: number, bounce = 0): Partial<SpringConfig> => ({
  mass: 1, stiffness: (2 * Math.PI / durationS) ** 2, damping: (4 * Math.PI * (1 - bounce)) / durationS,
});
const cfg = fromApple(0.5, 0.15);
const settleFrames = measureSpring({fps: 30, config: cfg}); // assert < shot length
const v = (frame: number) => spring({frame, fps: 30, config: cfg});
```

**Related:** [[springs-character-presets]] [[weight-mass-inertia]] [[principle-follow-through-overlap]] [[principle-exaggeration]]
