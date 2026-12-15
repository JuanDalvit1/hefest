# Hefest Knowledge Base

186 cards across 7 layers. Every card has a rule, numbers, failure → fix, a verifiable check and code.
Format and quality bar: [_CONVENTIONS.md](_CONVENTIONS.md). Cross-layer rulings that override any card: **[CANON.md](CANON.md)**.

| Layer | Cards | Index | What it gives Hefest |
|---|---|---|---|
| 1 — Fundamentals | 21 | [1-fundamentals/INDEX.md](1-fundamentals/INDEX.md) | 12 principles as checks, timing, easing library, springs, weight, reading time |
| 2 — Visual language | 21 | [2-visual-language/INDEX.md](2-visual-language/INDEX.md) | Focal point per beat, choreography & stagger, kinetic type, beat grid & audio sync, visual thesis |
| 3 — Techniques | 16 | [3-techniques/INDEX.md](3-techniques/INDEX.md) | Trim paths, morphs, metaballs, particles, logo reveals, UI mockups, data viz, 3D product/type, grain, glow |
| 4 — Implementation | 23 | [4-implementation/INDEX.md](4-implementation/INDEX.md) | Remotion, HyperFrames, R3F, Sculta → GLB, deterministic render, social export, cheap-look pitfalls |
| 5 — Styles | 21 | [5-styles/INDEX.md](5-styles/INDEX.md) | Published motion systems, 12 style recipes, adjective → parameter map, `pickStyle()` |
| 6 — Process & critique | 15 + 21 | [critique](6-process-critique/critique/INDEX.md) · [social](6-process-critique/social/INDEX.md) | Stage gates, per-cut audit, rubric, failure catalog · hooks, retention, loops, CTA, platform specs, safe zones |
| 7 — Cinematic | 25 + 23 | [cinematography](7-cinematic/cinematography/INDEX.md) · [transitions](7-cinematic/transitions/INDEX.md) | Lens, camera, motion blur, light, tonemapping, grading · 16 object-reuse bridges, cut on peak velocity, transformation chain |

Sources for every card: [`../sources/`](../sources/).

## What to load for each stage of a piece

Hefest never loads the whole base. Per stage of the directing pipeline
([critique/pipeline-stage-gates](6-process-critique/critique/pipeline-stage-gates.md)):

| Stage | Load |
|---|---|
| Brief → style | `5-styles/style-selection-from-brief`, `5-styles/adjective-parameter-map`, the chosen style recipe, `5-styles/style-tokens-schema` |
| Visual thesis | `2-visual-language/mother-shape`, `accent-and-palette-evolution`, `motion-signature` |
| Shot list / transformation chain | `7-cinematic/transitions/transformation-chain`, `mother-shape-morphability`, the bridge cards chosen, `6-process-critique/social/` hook + payoff + CTA cards, `2-visual-language/bpm-frame-grid` |
| Build | `1-fundamentals/easing-curve-library`, `springs-character-presets`, relevant `3-techniques/` and `7-cinematic/cinematography/` cards, `4-implementation/` for the engine |
| Audit | `6-process-critique/critique/per-cut-audit-procedure`, rubric cards, `7-cinematic/transitions/bridge-qa-gate`, `6-process-critique/social/retention-conversion-qa-gate`, **CANON.md** |
