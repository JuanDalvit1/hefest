# 6-process-critique / critique — INDEX

How Hefest plans, audits and forges a piece. Pipeline and rubric first, then the failure catalog. Every failure card has a detection method (code and/or rendered frames) and an exact fix.

## Pipeline and gate
| Card | Summary |
|---|---|
| [pipeline-stage-gates](pipeline-stage-gates.md) | 8 stages (brief → deliver), the artifact each one produces, its pass gate, and which stage a failure routes back to |
| [per-cut-audit-procedure](per-cut-audit-procedure.md) | Hook, 1 fps strip and ±6 f cut windows. Six per-cut checks: position, scale, color, vector, speed-at-cut, audio |
| [rubric-structure-criteria](rubric-structure-criteria.md) | 0–3 signals for hierarchy, timing/easing, weight, continuity, invisible cut, rhythm |
| [rubric-surface-criteria](rubric-surface-criteria.md) | 0–3 signals for cohesion, cinematography, finishing, legibility, audio sync, plus a WCAG contrast function |
| [automated-metrics-toolkit](automated-metrics-toolkit.md) | Shot detection, Farnebäck optical flow (linear / weightless / dead-frame detectors), frame diffs, contrast, text duration, onset alignment |

## Failure catalog
| Card | Summary |
|---|---|
| [fail-linear-easing-uniform-timing](fail-linear-easing-uniform-timing.md) | Role-based bezier curves, duration from distance and mass, allowed linear exceptions |
| [fail-everything-at-once](fail-everything-at-once.md) | One lead per beat, 2–5 f follower offsets, stagger caps, off-focus treatment |
| [fail-text-exits-before-read](fail-text-exits-before-read.md) | Hold ≥ 0.4 s + chars/15 s from full resolution; split copy rather than stretch shots; safe area and size |
| [fail-weightless-stops](fail-weightless-stops.md) | Anticipation 10–20%, overshoot mapped to mass, 2–6 f overlap, spring configs |
| [fail-no-motion-blur](fail-no-motion-blur.md) | 180° shutter on anything > 8 px/f, mandatory at bridge cuts; CameraMotionBlur settings |
| [fail-flat-lighting-demo-3d](fail-flat-lighting-demo-3d.md) | IBL + key 2:1–8:1 + rim + contact shadow + tone mapping + chosen FOV |
| [fail-generic-transitions](fail-generic-transitions.md) | Ban content-agnostic transitions; bridge alignment and timing; fix by symptom |
| [fail-effect-overuse](fail-effect-overuse.md) | Dose ceilings for chromatic aberration, shake, bloom, glitch, flares; per-frame effect budget |
| [fail-inconsistent-motion-language](fail-inconsistent-motion-language.md) | One `motion.ts` token set (3 eases, 2 springs, 4 durations); grep check |
| [fail-aliasing-jitter-banding](fail-aliasing-jitter-banding.md) | Subpixel stepping, thin-line shimmer, 3D AA, 8-bit banding dither, encode settings |
