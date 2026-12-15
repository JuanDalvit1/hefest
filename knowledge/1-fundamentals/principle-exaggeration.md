---
id: principle-exaggeration
layer: 1-fundamentals
tags: [12-principles, exaggeration, tone, overshoot]
applies_to: [2d, 3d, ui, type]
confidence: low
sources: [illusion-of-life, apple-wwdc23-springs, hefest-sim]
---

# Principle 10 — Exaggeration (scaled to tone)

**Rule:** Set one exaggeration level per piece from its tone and derive every "intensity" parameter from it —
overshoot, anticipation, squash, scale contrast, rotation — so the whole piece pushes reality by the same factor;
apply peak exaggeration only on the 1–2 climax beats.

**Why it works:** Thomas & Johnston's exaggeration means pushing the essence of an action to make it read, not
distorting it arbitrarily. On a phone screen at feed speed, realistic amplitudes often read as "nothing happened";
but inconsistent amplitudes (one element bouncing 30%, another 2%) read as a mistake. Apple's spring guidance follows
the same logic: bounce level should match the product's personality and stay consistent.

**Parameters:** (level → derived values; the adjective → level map lives in layer 5)

| Level | Tone | Overshoot (ζ) | Anticipation | Squash/stretch max | Hero scale contrast | Climax extras |
|---|---|---|---|---|---|---|
| 0 Restrained | luxury, finance, health | 0–1% (ζ ≥ 0.9) | 0–4% | 0 | 1.5× | none |
| 1 Clean | corporate, SaaS, premium tech | 1–5% (ζ 0.7–0.9) | 4–8% | 1.04 | 2× | 1 light sweep |
| 2 Energetic | social default, DTC, sports | 5–15% (ζ 0.5–0.7) | 8–15% | 1.12 | 3× | shake ≤ 1% frame |
| 3 Cartoon | kids, memes, games | 15–35% (ζ 0.3–0.5) | 15–25% | 1.3–1.5 | 4×+ | shake, smear frames |

- Climax beat may go one level above the piece level for ≤ 15 f; never two levels.
- Exaggerate timing contrast as well: level 2–3 → fast/slow ratio between the quickest and slowest move in a shot
  ≥ 3:1; level 0 → ≤ 2:1.
- Brand constraint wins: if brand guidelines forbid deformation, level caps squash at 0 regardless of tone.

**Use when / Avoid when:** Every piece declares `exaggerationLevel`. Avoid using exaggeration to rescue unclear
staging — fix the staging first.

**Failure → Fix:**
- Mixed levels (bouncy icons + rigid luxury text) → recompute all from one level.
- Climax not distinguishable from regular beats → bump climax one level for ≤ 15 f.
- Level 3 extras on a level-0 brand → downgrade.

**Verifiable check:** Measure overshoot (peak beyond target / travel) and squash per animated element; all must fall
in the declared level's range except elements on beats tagged `climax` (one level up max). FAIL otherwise.

**Implementation:**
```ts
export const LEVEL = [
  {overshoot: 0.01, zeta: 0.95, antic: 0.03, maxStretch: 1.0},
  {overshoot: 0.04, zeta: 0.8, antic: 0.06, maxStretch: 1.04},
  {overshoot: 0.1, zeta: 0.6, antic: 0.12, maxStretch: 1.12},
  {overshoot: 0.25, zeta: 0.4, antic: 0.2, maxStretch: 1.4},
] as const;
// spring config from level (omega0 = 14 rad/s ~ lively speed)
export const springFor = (lvl: 0 | 1 | 2 | 3, omega0 = 14) => ({
  mass: 1, stiffness: omega0 ** 2, damping: 2 * LEVEL[lvl].zeta * omega0,
});
```

**Related:** [[springs-character-presets]] [[principle-anticipation]] [[principle-squash-and-stretch]] [[principle-appeal]]
