---
id: per-cut-audit-procedure
layer: 6-process-critique
tags: [audit, cuts, frames, quality-gate]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [hefest-doctrine, murch-blink, smith-atocc, ffmpeg-docs, remotion-docs]
---

# Per-cut audit procedure

> **Canon override:** where this card disagrees with [Canon C2 — bridge alignment tolerances](../../CANON.md#c2--bridge-alignment-tolerances-across-a-cut), the canon wins.

**Rule:** After rendering, audit three frame sets: the hook (frames 0–30), a 1 fps strip, and a ±6-frame window around every cut. Each finding is logged as `{criterion, frame, observed, card-to-apply}`. Delivery is blocked until no finding is left below the bar.

**Why it works:** Most amateur failures live in a 4–8 frame window: the cut, the first frames of an entrance, the last frames of a stop. A 1 fps strip misses all of them. The ±6 f window (±200 ms @30 fps) covers the saccade/blink window in which editors hide cuts. It also covers the span where velocity mismatches across a cut become visible. Edit-blindness research describes continuity edits going unnoticed when motion and attention carry the eye across the cut.

**Parameters:**
- Hook set: frames 0–30 at full rate. Signal: mean optical-flow magnitude in frames 0–6 > 0.5 px/frame (at 1080 w). Something is already moving at frame 0.
- Strip: 1 fps contact sheet, used for cohesion, palette drift and hierarchy (one focal element per frame).
- Cut windows: frames `c-6 … c+6` for every cut `c` taken from `shotlist.json`, cross-checked with shot detection (see [[automated-metrics-toolkit]]). Cuts that are detected but not planned are bugs.
- Per-cut checks (each must pass):
  1. **Position match:** the bridge object's bounding-box centroid moves ≤ 2% of the frame diagonal (2–3% = WARN, Canon C2) between `c-1` and `c`.
  2. **Scale match:** bounding-box area ratio is between 0.90 and 1.10 (0.85–1.18 = WARN, Canon C2).
  3. **Color match:** ΔE2000 of the bridge's mean color is ≤ 8. ΔE of the full-frame mean is ≤ 15, unless the transition is a deliberate color flood.
  4. **Vector match:** mean flow direction differs by ≤ 20°, and speed ratio across the cut is 0.7–1.4.
  5. **Speed at cut:** the cut falls within ±2 f of the local peak of the bridge object's speed. A cut at near-zero speed is exposed.
  6. **Audio:** a transient (onset) lies within ±2 f of the cut, or the audio crosses the cut (J/L-cut).
- Full-frame mean abs diff between `c-1` and `c`: below 12/255 on the luma channel means the cut is visually continuous. Above 40/255 with no flood or whip means it is a hard cut and is flagged.

**Use when / Avoid when:** Use on every render, at the final resolution, with no exceptions. Shot detection can be skipped only for single-shot pieces, but the hook check still runs.

**Failure → Fix:**
- Position jump at the cut → retarget the outgoing shot's final transform to the incoming shot's first transform (share one constant).
- Speed dip at the cut (both sides ease to zero) → re-time so the outgoing ease is ease-in only and the incoming ease is ease-out only. Peak velocity then sits at the cut.
- Vector reversal → mirror the incoming move, or add a whip that carries the direction.
- Unplanned detected cut (a flash or pop) → usually an element mounting late. Check the `<Sequence from>` offsets and that assets are preloaded.

**Verifiable check:** `audit.json` contains one entry per planned cut with the 6 metrics. A cut passes when all 6 pass, or when a documented exception applies (e.g. color flood: check 3 is waived and replaced by "flood color = next background ±ΔE 5").

**Implementation:**
```bash
# dump cut windows from the rendered file (cut frames from shotlist.json)
for c in 75 135 158; do
  ffmpeg -v error -i out.mp4 -vf "select='between(n\,$((c-6))\,$((c+6)))'" -vsync 0 audit/cut_${c}_%03d.png
done
ffmpeg -v error -i out.mp4 -vf "fps=1,scale=360:-1,tile=8x2" audit/strip.png
```

**Related:** [[pipeline-stage-gates]] [[automated-metrics-toolkit]] [[fail-generic-transitions]]
