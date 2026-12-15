---
id: easing-expo-out-premium
layer: 1-fundamentals
tags: [easing, premium, expo]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [easings-net, m3-motion-android, remotion-easing, hefest-sim]
---

# Exponential ease-out: the "premium" arrival

**Rule:** For hero entrances and object-reuse transfers in premium/tech tone, use an exponential-style ease-out
(cubic-bezier 0.16,1,0.3,1 or `Easing.out(Easing.exp)`) so ~90% of the distance is covered in the first third of the
duration and the remaining two-thirds are a long, quiet settle.

**Why it works:** The eye registers the arrival almost instantly (motion onset captures attention) and then gets a
long stable tail in which the object is nearly still and therefore readable. It reads as confident and expensive
because there is no visible "brake effort" near the end — the opposite of linear or ease-in-out arrivals that keep
moving until the last frame. M3's emphasized decelerate (0.05,0.7,0.1,1) is the system-design version of the same
idea.

**Parameters:**
- Curve profile (computed): reaches 50% at 10% of time, 90% at 33%, 98% at 54%. Peak speed ≈ 6× linear at t=0.
- Because the start is so fast, pair with motion blur (layer 7) or start from partially-visible state (opacity
  0→1 over the first 30% of the duration, scale 0.92→1, or a 6–12 px blur clearing).
- Durations: 14–24 f @30 (467–800 ms). Shorter than 10 f wastes the tail; longer than 30 f makes the tail feel
  stuck (> 1 s of sub-pixel creep).
- Sub-pixel creep guard: the last ~35% of frames move < 2% of distance; if distance is < 40 px, those frames are
  visually static — that is fine (it is the read window), but do not chain the next action after the full duration;
  chain at t90 (33% of duration) for overlap.
- Exit counterpart: expo-in (0.7,0,0.84,0) or M3 emphasized accelerate (0.3,0,0.8,0.15).

**Use when / Avoid when:** Use for logo/product/hero text arrivals, UI cards landing, camera push-ins ending on a
subject. Avoid for heavy objects that should show inertia in the start (use in-out or a heavier spring), for
playful tone (prefer spring with overshoot), and for anything that must look mechanical.

**Failure → Fix:**
- Hard pop on frame 1 (object jumps ~30% of distance in 2 frames with no blur) → add motion blur or begin with opacity
  0 + 8 px blur, or soften to quint-out (0.22,1,0.36,1).
- Next beat waits for the 100% end → schedule next beat at 35–50% of this move's duration.
- Expo-out on every element → reserve for the hero; supporting elements use quint-out or M3 standard.

**Verifiable check:** For the hero entrance, sample progress at 33% of duration: expect ≥ 0.85. Sample frame 1→2
displacement: if > 15% of frame width and no blur/opacity ramp → FAIL (pop). If more than 2 elements in a beat use
expo-out → WARN (hero dilution).

**Implementation:**
```ts
import {interpolate, Easing, useCurrentFrame} from 'remotion';
const frame = useCurrentFrame();
const s = 0, d = 18;
const p = interpolate(frame, [s, s + d], [0, 1], {
  easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
});
const opacity = interpolate(frame, [s, s + d * 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const style = {
  transform: `translateY(${(1 - p) * 120}px) scale(${0.92 + 0.08 * p})`,
  opacity, filter: `blur(${(1 - Math.min(1, p / 0.6)) * 8}px)`,
};
const nextBeatStart = s + Math.round(d * 0.4); // overlap: start next at ~t90
```

**Related:** [[easing-curve-library]] [[principle-follow-through-overlap]] [[graph-editor-curves]]
