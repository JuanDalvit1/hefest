---
id: rubric-structure-criteria
layer: 6-process-critique
tags: [rubric, scoring, hierarchy, timing, weight, continuity, rhythm]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [hefest-cinematic-layer, illusion-of-life, williams-survival-kit, material-motion, cutting-shot-length, smith-atocc, opencv-optical-flow]
---

# Rubric operationalized (1/2): hierarchy, timing & easing, weight, continuity, invisible cut, rhythm

**Rule:** Each criterion is scored 0–3 from concrete signals in the code and the rendered frames, never by overall impression. Delivery requires ≥ 2 on every criterion. Invisible cut and rhythm (and cohesion, in [[rubric-surface-criteria]]) require exactly 3.

**Why it works:** Gut-feel scoring drifts and flatters the work. Tying each score to observable signals makes the critic reproducible and tells the forge exactly what to fix. The thresholds come from animation practice (eases, settle, overlap) and from film-editing measurement (shot length, cut continuity). They were tuned to the doctrine's social format and are heuristics, so confidence is medium.

**Parameters (score signals; A = can be automated, M = model judgement on frames):**

**Hierarchy / staging**
- 0: ≥ 3 elements move at the same moment with similar amplitude. The saliency map has no dominant region.
- 1: there is a lead element, but secondary elements match its contrast or motion.
- 2: one lead per beat. Secondaries have < 50% of the lead's speed or contrast but are still competing in ≥ 1 beat.
- 3: every beat has one lead. Its flow magnitude is ≥ 2× any other region (A). It owns the highest luma contrast or saturation (A). Everything else is dimmed, blurred, smaller or still (M).

**Timing & easing**
- 0: linear interpolation on physical moves. All durations are identical.
- 1: one ease applied to everything (e.g. ease-in-out on entrances and exits alike).
- 2: entrances decelerate and exits accelerate, but durations are uniform (stdev < 15% of the mean).
- 3: each role has its own curve (enter = ease-out, exit = ease-in, transfer = in-out, settle = spring). Durations scale with distance and mass. The velocity profile from flow (A) shows a single smooth peak per move with no constant-speed plateau over 4 f.

**Weight & physics**
- 0: objects start or stop at full speed. Velocity drops ≥ 80% within one frame (A).
- 1: easing is present but there is no overshoot or settle on large moves.
- 2: settle or overshoot is present but uniform for all objects regardless of size.
- 3: anticipation of 10–20% amplitude on large moves. Secondary parts lag the primary by 2–6 f. Overshoot scales inversely with mass (heavy 0–3%, light 5–12%). Scale-based squash preserves area (|sx·sy − 1| < 0.05).

**Continuity**
- 0: hard cuts between unrelated scenes.
- 1: transitions exist but are template-style (crossfade, slide).
- 2: transitions are motivated by an object, but light, color or vector jumps at ≥ 1 cut.
- 3: every cut passes the 6 checks in [[per-cut-audit-procedure]] (A). Palette and light direction evolve gradually (strip ΔE between adjacent seconds ≤ 20, except planned floods).

**Invisible cut (must be 3)**
- 0: a dry cut or a generic transition.
- 1: an object bridge exists, but position or scale is misaligned (> 5% of the diagonal).
- 2: aligned, but the cut falls at low speed, so the swap is perceptible.
- 3: every bridge reuses an object or set, is aligned (≤ 3% diag, scale 0.85–1.18), and cuts at peak speed ±2 f with motion blur at the swap. A blind viewer of the ±6 f window cannot point to the cut frame (M).

**Rhythm (must be 3)**
- 0: shots longer than 3 s, uniform lengths, a static opening.
- 1: all shots ≤ 3 s but uniform (coefficient of variation < 0.15).
- 2: varied lengths, but cuts are off-beat by > 2 f or the hook starts after 1 s.
- 3: max shot ≤ 90 f @30 fps (A). Shot-length CV ≥ 0.25 (A). ≥ 80% of cuts within ±2 f of a beat (A). Motion at frame 0 (A). A pattern break (scale, color, direction or tempo) every 2–3 s (M).

**Use when / Avoid when:** Use on every audit. For a single-shot piece, rhythm is scored on internal beat accents instead of cuts.

**Failure → Fix:** Hierarchy → [[fail-everything-at-once]]. Timing → [[fail-linear-easing-uniform-timing]]. Weight → [[fail-weightless-stops]]. Continuity or invisible cut → [[fail-generic-transitions]]. Rhythm → re-enter stage 3 of [[pipeline-stage-gates]].

**Verifiable check:** `audit.json` stores `{criterion, score, evidence:[{frame, metric, value}]}`. A score of 3 with no evidence entries is invalid.

**Implementation:**
```ts
type Score = 0 | 1 | 2 | 3;
const MUST_BE_3 = new Set(['invisibleCut', 'rhythm', 'cohesion']);
export const passes = (s: Record<string, Score>) =>
  Object.entries(s).every(([k, v]) => (MUST_BE_3.has(k) ? v === 3 : v >= 2));
```

**Related:** [[rubric-surface-criteria]] [[automated-metrics-toolkit]] [[per-cut-audit-procedure]]
