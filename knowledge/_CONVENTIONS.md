# Hefest Knowledge Base — Conventions

Hefest is a motion graphics director skill. It turns requests into cinematic, cohesive, code-rendered motion
(Remotion / HyperFrames for 2D, three.js / React Three Fiber for 3D, Sculta for 3D geometry) — primarily
short-form social video (9:16, shots of 2–3 s max, invisible object-reuse transitions, built to retain and convert).

Hefest decides everything itself. The knowledge base exists so it can **decide, specify, execute and critique**.
Anything that does not turn into a decision, a number, code or a diagnosis does not belong here.

## Folder layout

```
knowledge/
  1-fundamentals/        timing, spacing, easing, springs, the 12 principles
  2-visual-language/     hierarchy, choreography, kinetic type, audio sync
  3-techniques/          2d, typography, logo-brand, ui, dataviz, 3d, compositing
  4-implementation/      remotion, hyperframes, r3f-three, sculta, cross-tool equivalences
  5-styles/              style recipes, adjective -> parameter map, published motion systems
  6-process-critique/    pipeline, delivery specs, failure catalog, social retention & conversion
  7-cinematic/           virtual cinematography, invisible cuts, object-reuse transitions, finishing
sources/                 one file per layer listing every source used (title, author, URL, what was taken)
```

Each layer folder has an `INDEX.md` listing its cards with a one-line summary.

## The card ("ficha")

One concept per file. File name = `id`, kebab-case, e.g. `easing-entrance-exit.md`.
Language: **English**. Code: **TypeScript** (Remotion / R3F) unless the card is about another tool.

```markdown
---
id: easing-entrance-exit
layer: 1-fundamentals
tags: [easing, timing]
applies_to: [2d, 3d, ui, type]
confidence: high          # high = canonical source / strong consensus; medium = established practice; low = opinion/heuristic
sources: [illusion-of-life, material-motion]   # keys from sources/<layer>.md
---

# Title

**Rule:** one sentence Hefest can act on.

**Why it works:** perception, physics or attention — short.

**Parameters:** concrete numbers and ranges. ms AND frames at 30 fps (and 24/60 when relevant),
bezier values, spring mass/stiffness/damping, percentages, distances in % of frame.

**Use when / Avoid when:**

**Failure → Fix:** the common mistakes and the exact correction.

**Verifiable check:** how the quality gate detects violation (in code or in rendered frames).

**Implementation:** minimal working snippet.

**Related:** [[other-card-id]]
```

Mandatory fields: **Rule**, **Parameters**, **Failure → Fix**, **Verifiable check**.

## Quality bar

- No generic advice ("make it smooth", "keep it consistent"). Every card has numbers or an exact procedure.
- Distill, never copy. No passages longer than a short phrase from any source; rewrite in our own words.
- Where sources disagree, record both positions and the context each applies to.
- Mark confidence honestly. Social-media "growth" claims without data are `low` or `medium`.
- Prefer primary sources: canonical books, published motion systems (Material, Apple HIG, IBM Carbon, Fluent),
  official docs, talks/breakdowns by recognized studios and animators, peer-reviewed perception research,
  platform documentation.
- Describe techniques by what they do, never as "make it look like <studio/film>".
