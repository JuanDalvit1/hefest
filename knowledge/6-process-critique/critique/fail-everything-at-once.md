---
id: fail-everything-at-once
layer: 6-process-critique
tags: [failure, hierarchy, choreography, staging, stagger]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [illusion-of-life, material-motion, ibm-carbon-motion, som-common-mistakes]
---

# Failure: everything enters at once / no hierarchy

**Rule:** Each beat has exactly one lead element. It moves first, travels furthest and resolves last or largest. All other elements follow with offsets of 2–5 f, and with smaller amplitude and lower contrast.

**Why it works:** Attention goes to the strongest motion and contrast signal. When everything moves together, nothing wins and the frame reads as noise, or as a slide appearing all at once. Staging (one clear idea per moment) is a core classical principle. Published motion systems prescribe sequenced, staggered entrances to communicate order.

**Parameters:**
- Lead: full amplitude, its own duration (e.g. 14–18 f). Starts at t0.
- Followers: start at t0 + 3–6 f (100–200 ms) after the lead begins. Inter-item stagger is 2–4 f for lists of ≤ 6 items. For > 6 items, cap the total stagger at 12–15 f and compress per-item gaps (e.g. `stagger = min(3, 15/n)`).
- Follower amplitude: 30–60% of the lead's travel. Opacity or contrast of followers is 60–80% while the lead resolves.
- Order: by reading order or by causal direction (things emanate from the lead). Never random, unless it is a seeded scatter for particles.
- Max simultaneous *starts* per frame: 1 major plus a group of followers. Never ≥ 3 independent elements starting on the same frame.
- Off-focus treatment: blur 4–12 px, scale 0.9–0.95, or desaturate 30–50% for elements not in focus.

**Use when / Avoid when:** Use on every multi-element beat. Avoid stagger on a deliberate "slam" (all elements hit at once on a downbeat). That only works when the elements form one unit (one word, one logo) and it is used ≤ 1 time per piece.

**Failure → Fix:**
- Title, subtitle, CTA and image all fade in over frames 0–15 → lead = image (scale 1.08→1, frames 0–16). Title at +4 f (y 40→0). Subtitle at +8 f. CTA at +14 f, as a separate beat if the shot is long enough.
- A list of 10 cards staggered 5 f each (50 f total) → too slow. Use 1.5 f each.
- Background animating with the same energy as the hero → slow the background to < 30% of the hero's speed, or hold it.

**Verifiable check:**
- Code: count elements whose animation start frame is equal within ±1 f. Flag ≥ 3.
- Frames: 4×4 grid flow magnitudes. The top cell must be ≥ 2× the second cell during each beat's main move ([[automated-metrics-toolkit]]).
- Strip: in each 1 fps frame, the model names one focal element. If it cannot, the frame fails.

**Implementation:**
```ts
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
export function useStagger(index: number, count: number, leadDelay = 4) {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const gap = Math.min(3, 15 / Math.max(1, count));
  const start = index === 0 ? 0 : leadDelay + (index - 1) * gap;
  return spring({ frame: f - start, fps, config: { mass: 1, stiffness: 170, damping: 22 } });
}
// lead uses index 0 with full travel; followers multiply travel by 0.4
```

**Related:** [[fail-linear-easing-uniform-timing]] [[rubric-structure-criteria]]
