---
id: engine-choice
layer: 4-implementation
tags: [remotion, hyperframes, decision, stack, licensing]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [hyperframes-vs-remotion, hyperframes-skill, remotion-skill, remotion-three]
---

# Choosing the engine: Remotion vs HyperFrames (and where three.js / Sculta sit)

**Rule:** Default to **Remotion** when the piece is component-driven, 3D-heavy (R3F + postprocessing) or needs typed props/data; choose **HyperFrames** when the material is HTML/GSAP/Lottie, when a human will edit in a visual DOM editor, or when Apache-2.0 licensing is required. Sculta is never the engine — it only produces GLB geometry for either.

**Why it works:** Both render by driving headless Chrome frame-by-frame and are deterministic when used correctly; quality is a direction problem, not an engine problem. The deciding factors are authoring model, ecosystem fit and licence.

**Parameters (decision table):**

| Criterion | Remotion | HyperFrames |
|---|---|---|
| Authoring | React/TSX, value = f(frame) | HTML/CSS/JS, paused GSAP timeline seeked by time (s) |
| Animation runtimes | `interpolate`, `spring`, anything you compute | GSAP, CSS keyframes, WAAPI, Lottie, anime.js, canvas/WebGL via `hf-seek` |
| 3D | `@remotion/three` `<ThreeCanvas>` (R3F) + `@react-three/postprocessing`; `ThreeWebGPUCanvas` | Vanilla three.js via `hf-seek`; path-traced example project |
| Motion blur | `<CameraMotionBlur>` sub-frame averaging (default 180°, 10 samples) | Render-time per-element blur (`data-motion-blur`, default 240°), filter/capture tiers |
| Transitions | `TransitionSeries` + custom presentations | GSAP-built transitions; ~450 registry blocks (`hyperframes catalog --tag transition`) |
| QA tooling | Studio, `--frames` stills | `check` (lint, layout, safe-zone, motion assertions), `snapshot`, `keyframes` |
| Scale-out | Lambda / Cloud Run (mature) | Local, Docker, Lambda, Cloud Run, HeyGen cloud |
| Licence | Source-available; free for individuals / ≤3-person teams, company licence above (check current terms) | Apache 2.0 |

- Pick Remotion if ≥ 1 of: R3F scene with postprocessing; data-driven variants with typed props; existing React design system.
- Pick HyperFrames if ≥ 1 of: existing GSAP/Lottie/HTML source; editor hand-off to a non-coder; licence constraints; you want `check`'s built-in safe-zone and motion assertions.
- Mixed: render 3D hero shots in Remotion as ProRes 4444/PNG sequence with alpha and composite in HyperFrames (or vice versa) — only when needed; one engine per piece is simpler.

**Use when / Avoid when:** Decide once at spec time; avoid switching engines mid-piece.

**Failure → Fix:**
- Choosing an engine to "fix cheap look" → it won't; apply [[cheap-look-pitfalls]] and layer-7 direction.
- Porting GSAP code to Remotion by wrapping `gsap` in `useEffect` → non-deterministic; either translate tweens to `interpolate` or stay in HyperFrames.
- Using R3F `useFrame` clocks in Remotion → see [[r3f-in-remotion-setup]].

**Verifiable check:** The spec (SPEC.md / brief) names the engine and the triggering criterion from the table.

**Implementation:**
```ts
type Brief = {has3DPost: boolean; typedVariants: boolean; sourceIsHtmlOrGsap: boolean; editorHandoff: boolean; needsApache: boolean};
export const chooseEngine = (b: Brief): 'remotion' | 'hyperframes' =>
  b.needsApache || b.sourceIsHtmlOrGsap || b.editorHandoff ? 'hyperframes'
  : 'remotion'; // has3DPost / typedVariants / default
```

**Related:** [[hyperframes-timeline-seek]] [[r3f-in-remotion-setup]] [[cross-tool-equivalence]] [[sculta-modeling]]
