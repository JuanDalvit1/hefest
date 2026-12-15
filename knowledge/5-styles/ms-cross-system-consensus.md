---
id: ms-cross-system-consensus
layer: 5-styles
tags: [motion-system, tokens, duration, easing, video-scaling]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [m3-motion-tokens-src, carbon-motion, fluentui-tokens-src, polaris-motion-tokens, atlassian-motion, apple-hig-motion, wwdc23-springs]
---

# What every published motion system agrees on, and how to scale UI tokens to video

> **Canon override:** where this card disagrees with [Canon C3 — exit duration](../CANON.md#c3--exit-duration), the canon wins.

**Rule:** Apply the six consensus laws below to every style. Published UI tokens are tuned for *interaction latency*, so convert them to video by multiplying entrance durations by **1.5× (utility) to 2× (hero)**. Exits stay at **0.5–0.7× the entrance** and micro-accents stay unscaled.

**Why it works:** Six independent systems (Material 3, Apple, Carbon, Fluent 2, Polaris, Atlassian) arrived at the same structure. That convergence is the strongest evidence available for "what reads as well crafted". UI tokens assume a user waiting for a response. A social-video viewer is not waiting but *reading*, and on a phone the element is also the subject of a 2–3 s shot. Raw UI timings (150–300 ms) therefore look like flicker, while 2× keeps the curve character and lands in the 300–800 ms range that shots can hold.

**Parameters:**

Consensus laws:
1. **Enter = decelerate, exit = accelerate, on-screen move = in-out.** All six systems agree.
2. **Exits are faster than entrances.** M3 pairs a 400 ms enter with a 200 ms exit. Atlassian states it outright. MDC fade uses 150 ms in and 75 ms out. Ratio 0.5–0.7.
3. **Duration grows with size and distance** (M3, Carbon, Fluent, MDC). Hefest formula: `d = base × (1 + 0.5·log2(travel% / 10))`, clamped to ≥ base. For example, at a 400 ms base a 40 %-of-frame travel gets 600 ms.
4. **Micro feedback is ≤ 150 ms** (Atlassian 50–150, Carbon 70–110, Fluent 50–150).
5. **Opacity and color never overshoot.** M3 effects springs have ζ = 1, and Apple's default bounce is 0.
6. **One focal motion at a time** (Atlassian, Apple HIG). Secondary motions run at ≤ 50 % of the hero's amplitude or start after it lands.

Side-by-side token landmarks (ms):

| Role | M3 | Carbon | Fluent 2 | Polaris | Atlassian | Hefest video default |
|---|---|---|---|---|---|---|
| Micro | 50–100 | 70–110 | 50–100 | 50–100 | 50–150 | 67–133 (2–4 f) |
| Small enter | 200–250 | 150–240 | 150–250 | 150–250 | 150 | 300–400 (9–12 f) |
| Hero enter | 400–500 | 400 | 300–500 | 300–500 | 250–400 | 600–800 (18–24 f) |
| Full-frame / bg | 700–1000 | 700 | — | — | — | 800–1200 (24–36 f) |
| Exit | 200 | 110–240 | 100–200 | — | < enter | 200–400 (6–12 f) |

Default ease-outs, from most to least aggressive: Fluent decelMax (0.1, 0.9, 0.2, 1) > Polaris ease-out (0.19, 0.91, 0.38, 1) > Atlassian bold (0, 0.4, 0, 1) > M3 emphasizedDecel (0.05, 0.7, 0.1, 1) > Carbon expressive entrance (0, 0, 0.3, 1) > Carbon productive entrance (0, 0, 0.38, 0.9).

Polaris also ships `ease-in-out` 0.42, 0, 0.58, 1 and a bounce keyframe (scale 1 → 0.85 → 1.05 → 1), which works as a ready "tap" accent. Atlassian publishes `ease-in practical` 0.6, 0, 0.8, 0.6 and `ease-out practical` 0.4, 1, 0.6, 1.

Shot-length cap: in a 2–3 s shot, total entrance time for all elements, stagger included, should be ≤ 40 % of the shot. That leaves ≥ 60 % for reading and holding.

**Use when / Avoid when:** Always, as the base layer under any style. Override only where a style card says so explicitly. Brutalist deliberately breaks law 1, and maximalist breaks law 5 for scale accents.

**Failure → Fix:**
- Raw UI tokens in video (a 150 ms card enter), which reads as a glitch → ×2 (300 ms, 9 f).
- Everything ×2, including exits and micro, which makes the piece feel slow → scale enters only.
- Entrances eat the shot (a 2 s shot with 1.4 s of staggered enters) → shrink the stagger first, then the durations.

**Verifiable check:** For each element, exit_frames ≤ 0.7 × enter_frames. The sum of entrance windows per shot is ≤ 0.4 × shot length. Opacity and color tracks never exceed [0, 1] or the target color. In each 6 f window, at most one element has a velocity above 50 % of the max velocity.

**Implementation:**
```ts
export const toVideoMs = (uiMs: number, role: 'micro' | 'utility' | 'hero' | 'exit') =>
  role === 'micro' ? uiMs : role === 'utility' ? uiMs * 1.5 : role === 'hero' ? uiMs * 2 : uiMs * 1.0;

export const msToFrames = (ms: number, fps: number) => Math.max(1, Math.round((ms * fps) / 1000));

export const distanceScaled = (baseMs: number, travelPctOfFrame: number) =>
  Math.max(baseMs, baseMs * (1 + 0.5 * Math.log2(Math.max(travelPctOfFrame, 10) / 10)));

export const exitFor = (enterFrames: number) => Math.round(enterFrames * 0.6);
```

**Related:** [[ms-material3-motion]] [[ms-ibm-carbon-motion]] [[ms-fluent2-motion]] [[ms-apple-hig-motion]] [[spring-config-translation]] [[style-tokens-schema]]
