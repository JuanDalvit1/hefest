---
id: weight-mass-inertia
layer: 1-fundamentals
tags: [weight, mass, inertia, physics]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, timing-for-animation, michotte-launching, hefest-sim]
---

# Weight, mass and inertia perception

**Rule:** Express weight through four coupled controls — acceleration time, overshoot, settle length and the
reaction transferred to other things — and keep them consistent per object: heavy = slow ramp-up, little or no
overshoot, short firm settle, strong reaction on others; light = instant start, more overshoot/flutter, long
fluttering settle, weak reaction on others.

**Why it works:** Viewers infer mass from kinematics, not size: how hard it is to start (inertia), how hard to stop,
and what it does to other objects on contact. Classical animation texts teach weight through timing/spacing and
through the reaction of what is hit; perception research on launching shows that observers read causality and
"force" from contact timing — when the struck object moves with little or no delay after contact (strongest
impressions reported at about 0–70 ms, degrading as the gap grows toward ~150–200 ms; studies disagree on the exact
threshold), the collision feels real.

**Parameters:**

| Control | Light (paper, icon, particle) | Neutral (card, text) | Heavy (slab, product, logo block) |
|---|---|---|---|
| Duration multiplier | 0.8× | 1× | 1.3–1.6× |
| Acceleration share (ease-in part of a transfer) | 0–10% of duration | 20% | 30–40% |
| Overshoot | 8–20% (ζ 0.45–0.6) | 2–5% (ζ 0.7–0.8) | 0–1% (ζ ≥ 0.85) |
| Settle oscillations visible | 2–3 | 1 | 0–1 |
| Air drift / flutter after stop | yes, 1–3% of size | no | no |
| Impact on surroundings | none | slight (1–2 px nudge) | camera shake 0.5–1.5% of frame, 4–8 f decay; neighbours pushed; dust/particles |
| Squash at impact | 10–25% | 3–8% | 0–3% (rigid) |

- Contact timing: reaction of hit object starts 0–2 f @30 (0–67 ms) after contact. Never > 4 f (133 ms) unless the
  gap is the joke.
- Heavy drop: accelerate with ease-in (gravity), impact frame with max velocity, then 1-frame hard stop + shake.
  Use (0.55,0,1,0.45)-style ease-in or quadratic `t²` for falls; do not ease-out into the ground.
- Scale is not weight: a large object animated with light parameters reads as balloon-like.

**Use when / Avoid when:** Any object that has implied material. Avoid adding impact shake to more than one event
per 2 s shot (it loses force and hurts legibility).

**Failure → Fix:**
- Big product snaps in with a bouncy spring → `heavy` preset (m 3, k 100, c 30) or expo-out ≥ 20 f.
- Falling object slows before hitting ground (ease-out fall) → ease-in fall, stop at max velocity, squash/shake.
- Collision where the hit object starts 6+ frames late → cut the gap to 0–2 f.
- Light element settles dead with no flutter → ζ 0.5–0.6 or add 1–2% drift for 10–20 f.

**Verifiable check:** Each animated object carries `mass: light|neutral|heavy`; lint that its overshoot (spring ζ
or bezier peak) and duration multiplier fall inside the column. For contact events, measure frames between contact
(distance ≤ 0) and the struck object's first displacement: FAIL if > 4 f @30.

**Implementation:**
```ts
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
const frame = useCurrentFrame();
const {fps} = useVideoConfig();
const impact = 20; // frame the slab hits the floor
const y = interpolate(frame, [0, impact], [-900, 0], {
  easing: Easing.in(Easing.quad), extrapolateRight: 'clamp', // gravity: accelerate into impact
});
const after = Math.max(0, frame - impact);
const shakeAmp = 0.012 * 1920 * Math.exp(-after / 3) * (frame >= impact ? 1 : 0); // 1.2% of frame, ~6 f decay
const shakeY = Math.sin(after * 2.6) * shakeAmp;
const neighbourPush = spring({frame: frame - impact - 1, fps, config: {mass: 1, stiffness: 300, damping: 30}}) * 24;
```

**Related:** [[springs-character-presets]] [[principle-squash-and-stretch]] [[principle-follow-through-overlap]] [[duration-by-size-distance-importance]]
