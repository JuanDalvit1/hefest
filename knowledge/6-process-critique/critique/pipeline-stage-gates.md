---
id: pipeline-stage-gates
layer: 6-process-critique
tags: [pipeline, process, quality-gate, planning]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [hefest-doctrine, williams-survival-kit, pixar-production-pipeline, remotion-docs]
---

# Pipeline: brief → thesis → chain → animatic → build → render → per-cut audit → iterate

**Rule:** Every piece moves through 8 stages. Each stage outputs one named artifact and passes one gate before the next stage starts. A failure goes back to the earliest stage that caused it, not just to the last one.

**Why it works:** Animation errors get more expensive the later they are found. A rhythm problem fixed in the animatic costs one number. Fixed after the build, it costs re-animating every shot downstream. Feature-animation pipelines (story reel → layout → animation → lighting → comp) lock timing before polish for this reason. Pose-to-pose animators block key poses before splining for the same reason.

**Parameters (artifact + gate per stage):**

| # | Stage | Artifact (written to disk) | Gate: must be true to continue | Back to |
|---|---|---|---|---|
| 1 | Brief | `brief.json`: goal, audience, platform, aspect (default 9:16), duration (default 15 s), mandatory content (copy, product, logo), track/BPM | Every mandatory fact is present. Missing creative facts get doctrine defaults and are never asked. Missing factual content is the only reason to stop and ask | — |
| 2 | Visual thesis | `thesis.md`: mother-shape, palette (2–3 + 1 accent, with hex values and evolution), motion language (one easing family, overshoot %, spring config), camera behavior, BPM + cut grid | Each of the 5 fields holds a value, not an adjective. The motion language fits in ≤3 curves/springs | 1 |
| 3 | Transformation chain | `shotlist.json`: per shot `{id, in_f, out_f, beat, message, entry_object, exit_object, bridge_technique, text, text_hold_f}` | No shot > 90 f @30 fps (3 s). Every cut names a bridge from the object-reuse catalog. Text hold ≥ reading time (see [[fail-text-exits-before-read]]). Hook motion starts at frame 0. Shot lengths vary (stdev / mean ≥ 0.25) | 2 |
| 4 | Animatic | Low-fi render (grey boxes, final timing, final audio), 0.5× resolution, 1–2 min of render | Cuts land on beats ±2 f. Bridge positions and scales are aligned across each cut (overlap IoU ≥ 0.6). Pass the rhythm criteria of the rubric | 3 |
| 5 | Build | Code per shot, using the thesis's shared constants module (`motion.ts`, `palette.ts`) | Lint-level checks: no raw `linear` on physical moves, no magic easings outside `motion.ts`, seeded randomness only | 4 / 3 |
| 6 | Render | Final mp4 plus a PNG frame dump: 1 fps strip, all frames in ±6 f around every cut, and the first 30 f | Render is deterministic (rendering twice gives identical frames). No dropped or duplicated frames | 5 |
| 7 | Per-cut audit | `audit.json`: 11 rubric scores with frame-referenced evidence plus automated metrics | Every criterion ≥ 2. Invisible cut, rhythm and cohesion = 3 | 5 (craft) or 3 (structure) |
| 8 | Deliver | Video plus a short direction note (thesis plus chain), given as an explanation, never as a choice | — | — |

- Iteration budget: up to 3 forge loops per failing criterion. If a criterion still fails after 3 loops, the cause is structural, so re-enter at stage 3.
- Routing rule: rhythm, continuity, invisible-cut and cohesion failures go back to stage 3 or 2. Timing, weight, finishing and legibility failures go back to stage 5.

**Use when / Avoid when:** Use on every request. For a micro request (a single 3 s logo sting), stages 3–4 shrink to one line each but are still written down.

**Failure → Fix:**
- Jumping from brief to code ("just animate it") → the shots come out with no bridges and uniform length. Fix: no code is written until `shotlist.json` passes its gate.
- Polishing a shot before the animatic is locked → re-timing later destroys the polish. Fix: lock the animatic first. The build may not change `in_f` or `out_f` by more than ±3 f without re-running gate 4.
- Auditing only the final frame of each shot → bad cuts slip through. Fix: always dump ±6 f around every cut (see [[per-cut-audit-procedure]]).
- Fixing the symptom at the wrong stage (adding a flash over a bad cut) → fails [[fail-generic-transitions]]. Fix: follow the routing table.

**Verifiable check:** Every artifact file exists and validates against its schema. `audit.json` references a frame number for each score below 3. The pipeline refuses to deliver while any gate is false.

**Implementation:**
```ts
// shotlist gate — runs before any build code
type Shot = { id: string; in_f: number; out_f: number; bridge?: string; text?: string; text_hold_f?: number };
export function gateShotlist(shots: Shot[], fps = 30) {
  const errs: string[] = [];
  const lens = shots.map(s => s.out_f - s.in_f);
  shots.forEach((s, i) => {
    if (lens[i] > 3 * fps) errs.push(`${s.id}: ${lens[i]}f > ${3 * fps}f`);
    if (i < shots.length - 1 && !s.bridge) errs.push(`${s.id}: cut has no bridge`);
    if (s.text) {
      const need = Math.round((0.4 + s.text.length / 15) * fps);
      if ((s.text_hold_f ?? 0) < need) errs.push(`${s.id}: text hold ${s.text_hold_f}f < ${need}f`);
    }
  });
  const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
  const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length);
  if (sd / mean < 0.25) errs.push(`shot lengths too uniform (cv=${(sd / mean).toFixed(2)})`);
  return errs;
}
```

**Related:** [[per-cut-audit-procedure]] [[rubric-structure-criteria]] [[rubric-surface-criteria]] [[automated-metrics-toolkit]]
