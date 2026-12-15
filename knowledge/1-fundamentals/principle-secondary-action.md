---
id: principle-secondary-action
layer: 1-fundamentals
tags: [12-principles, secondary-action, ambient, life]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [illusion-of-life, survival-kit, abrams-christ-2003]
---

# Principle 8 — Secondary action (life inside holds)

**Rule:** Any hold longer than 12 frames (0.4 s @30) contains at least one low-amplitude secondary motion
(drift, breathing scale, light sweep, particles, parallax), whose speed stays ≤ 30% of the primary action's peak and
whose onset never coincides (±4 f) with a primary onset.

**Why it works:** Thomas & Johnston define secondary action as a supporting action that enriches the main one without
competing with it. In code-rendered video, a fully static frame reads as "frozen/broken" within a fraction of a second,
especially in feeds where viewers decide to scroll quickly. But because motion onset captures attention, secondary
motion must be continuous and slow, never sudden, or it becomes a competing focus ([[principle-staging]]).

**Parameters:**
- Camera/frame drift: 0.5–2% of frame dimension per second (scale push 1.00 → 1.02–1.04 over a 2–3 s shot).
- Breathing scale on hero: ±0.5–1.5%, period 1.5–3 s.
- Rotational drift (3D object idle): 3–10°/s.
- Light sweep / sheen across hero: once per shot, 15–30 f, intensity ≤ 20% luminance boost.
- Particles/dust: 10–40 particles, speed ≤ 1% of frame per frame, opacity 0.2–0.6.
- Parallax: background moves 20–50% of the foreground speed (see layer 7 for depth layering).
- Start secondary motion from frame 0 of the shot (continuous), or ease it in over ≥ 15 f; never pop.
- Count: 1–2 secondary actions per shot; more becomes noise.

**Use when / Avoid when:** Holds, reading windows (amplitudes at the low end), end cards. Avoid during the primary
action's peak if it adds clutter; avoid on text being read beyond 1% drift.

**Failure → Fix:**
- Dead hold (0 px change for 20+ frames) → add camera push 1.00→1.03 linear-whitelisted drift.
- Secondary action stealing focus (fast particles, sudden sparkle) → reduce speed to ≤ 30% of primary, ease in.
- Five ambient effects at once → keep the 1–2 that support the visual thesis.

**Verifiable check:** In rendered frames, find runs where the frame-to-frame pixel difference (mean absolute,
0–255) < 0.3 for > 12 f @30 and no `freeze` intent is declared → FAIL (dead hold). For each secondary layer, max speed
≤ 0.3 × primary peak speed, and onset not within ±4 f of a primary onset.

**Implementation:**
```ts
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
const frame = useCurrentFrame();
const {fps, durationInFrames} = useVideoConfig();
// continuous camera push for the whole shot (linear allowed: whitelist #6)
const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
// breathing on hero: ±1% with 2.4 s period
const breathe = 1 + 0.01 * Math.sin((2 * Math.PI * frame) / (2.4 * fps));
const style = {transform: `scale(${push * breathe})`};
```

**Related:** [[principle-staging]] [[principle-follow-through-overlap]] [[linear-ban-and-exceptions]] [[text-hold-reading-time]]
