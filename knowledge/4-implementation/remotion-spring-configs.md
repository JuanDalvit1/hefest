---
id: remotion-spring-configs
layer: 4-implementation
tags: [remotion, spring, physics, overshoot, settle]
applies_to: [2d, 3d, ui, type, logo]
confidence: high
sources: [remotion-spring, remotion-easing, hyperframes-skill]
---

# Remotion: spring configs mapped to damping ratio

**Rule:** Choose springs by **damping ratio ζ = damping / (2·√(stiffness·mass))**, not by copying random configs; drive position/scale/rotation with springs, never opacity or colour.

**Why it works:** ζ alone decides whether a spring bounces (ζ < 1), and stiffness/mass decide how fast. Specifying by ζ maps cleanly to the adjective→parameter map (layer 5) and to GSAP/three equivalents.

**Parameters:** (`spring({frame, fps, config:{mass, stiffness, damping}})`, defaults mass 1, stiffness 100, damping 10 → ζ ≈ 0.5, i.e. bouncy)

| Feel | ζ | Config | Settle @30 fps (estimate from ζ·ω; confirm with `measureSpring`) |
|---|---|---|---|
| Critically damped, "premium push", no bounce | ≈1.0 | `{mass: 1, stiffness: 170, damping: 26}` | ≈17–20 f |
| Remotion's documented "no bounce" idiom | ≫1 (overdamped) | `{damping: 200}` | longer tail than ζ=1 — always measure |
| Premium with a whisper of overshoot (≈1–3 %) | 0.75–0.85 | `{mass: 1, stiffness: 180, damping: 21}` (ζ≈0.78) | ≈15–22 f |
| Playful / brand pop (≈15 % overshoot) | 0.45–0.6 | `{mass: 1, stiffness: 200, damping: 14}` (ζ≈0.5) | ≈20–28 f, visible bounce |
| Cartoon / jelly | < 0.3 | `{mass: 1, stiffness: 260, damping: 8}` (ζ≈0.25) | ≈35+ f |
| Heavy object (slow, weighty) | 0.9–1 | `{mass: 3, stiffness: 60, damping: 26}` (ζ≈0.97, ω≈4.5 rad/s) | ≈30–35 f |

Overshoot of an underdamped spring ≈ exp(−πζ/√(1−ζ²)): ζ 0.8 → 1.5 %, ζ 0.5 → 16 %, ζ 0.25 → 44 %.

- Measure the real duration: `measureSpring({fps, config})` (frames until within threshold). Use it to size the `<Sequence>`.
- Force a spring to fit a slot: `durationInFrames: N` (stretches the curve). Order is stretch → `reverse` → `delay`.
- Inside `interpolate()`: `easing: Easing.spring({damping: 200})` (v4.0.476+). It is normalised to the segment (measured as if 30 frames) — use it when the spring must land exactly at a keyframe; add `allowTail: true` (v4.0.483+) to let it ring past the segment in multi-keyframe curves.
- Stagger with springs: `delay: i * Math.round(0.06 * fps)` (≈2 f @30 per word; 60–120 ms per word, 40–80 ms per list item).

**Use when / Avoid when:** Springs for arrivals, settles, follow-through, UI elements landing, logo pops. Avoid on opacity/colour (an overshooting opacity clamps and looks like a glitch), on camera moves (use in-out bezier — springs make cameras feel handheld-cheap), and on anything that must end at an exact frame without `durationInFrames`.

**Failure → Fix:**
- Default config (ζ≈0.5) everywhere → looks "template". Pick ζ from the table by tone.
- Spring output fed to opacity → use `interpolate` with bezier for opacity, spring only for transform.
- Element still wobbling when the cut happens → `measureSpring` and extend the Sequence, or raise damping.
- Overshoot on UI chrome (buttons, cards) → ζ ≥ 0.8.

**Verifiable check:** In code: every `spring(` config computes ζ; flag ζ < 0.7 unless the brief's tone is playful. In frames: sample the property per frame; overshoot % = (peak − target)/(target − start); compare to the tone's allowed range.

**Implementation:**
```tsx
import {measureSpring, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const PREMIUM = {mass: 1, stiffness: 180, damping: 21} as const;
const zeta = (c: {mass: number; stiffness: number; damping: number}) =>
  c.damping / (2 * Math.sqrt(c.stiffness * c.mass));

export const Word: React.FC<{i: number; text: string}> = ({i, text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: PREMIUM, delay: i * Math.round(0.07 * fps)});
  return (
    <span style={{display: 'inline-block', translate: `0px ${(1 - p) * 50}px`, scale: 0.9 + 0.1 * p}}>
      {text}
    </span>
  );
};
// sizing: measureSpring({fps: 30, config: PREMIUM}) -> frames to settle; zeta(PREMIUM) ≈ 0.78
```

**Related:** [[remotion-frame-driven-animation]] [[cross-tool-equivalence]] [[r3f-deterministic-camera]]
