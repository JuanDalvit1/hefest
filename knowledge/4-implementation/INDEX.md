# Layer 4 — Implementation: index

How to execute Hefest's direction in code with deterministic, premium output. Sources: `sources/4-implementation.md`.
Versions at research time: Remotion 4.0.5xx, sculta-3d 0.4.6, HyperFrames skills as installed (Dec 2026).

## Decide
| Card | Summary |
|---|---|
| [engine-choice](engine-choice.md) | Remotion vs HyperFrames decision table (authoring, 3D, blur, QA, licence); Sculta is geometry only |
| [cross-tool-equivalence](cross-tool-equivalence.md) | One spec → Remotion / HyperFrames-GSAP / GSAP / three.js: easing, spring ζ, stagger, mask, morph, blur, noise; closed-form spring |
| [cheap-look-pitfalls](cheap-look-pitfalls.md) | Gate checklist: non-determinism, aliasing, banding/dithering, bitrate, colour space, temporal finish, pop-in — causes, numbers, automated checks |

## Remotion
| Card | Summary |
|---|---|
| [remotion-frame-driven-animation](remotion-frame-driven-animation.md) | `interpolate` + clamp + role beziers, per-segment easing arrays, `perceptual-scale`, `posterize` |
| [remotion-spring-configs](remotion-spring-configs.md) | Springs chosen by damping ratio ζ; config table, overshoot formula, `measureSpring`, `Easing.spring` |
| [remotion-sequencing](remotion-sequencing.md) | Shots ≤ 3 s as `Series`, premounting, negative offsets, beat grid, persistent heroes outside the Series |
| [remotion-object-reuse-transitions](remotion-object-reuse-transitions.md) | Why built-in presentations are banned; custom `TransitionPresentation` (iris from object) and persistent-hero cuts |
| [remotion-motion-blur](remotion-motion-blur.md) | `CameraMotionBlur` (180°, 5–10 samples) vs `Trail`; 3D cost caveat; smear-length check |
| [remotion-svg-paths-morph](remotion-svg-paths-morph.md) | `evolvePath` line-draw, motion along path, `interpolatePath` vs flubber morphs and their limits |
| [remotion-noise-seeded-randomness](remotion-noise-seeded-randomness.md) | `noise2D/3D` + `random(seed)` for drift, shake, particles; frequencies and amplitudes |
| [remotion-fonts-text](remotion-fonts-text.md) | Blocking font loaders, `fitText`, sizes for 9:16, avoiding fallback-font pop |
| [remotion-render-social](remotion-render-social.md) | 1080×1920 H.264 CRF 12–16, slow preset, yuv420p, bt709, PNG frames, ANGLE for WebGL; ffprobe gate |
| [remotion-performance](remotion-performance.md) | Render-cost multipliers, concurrency, draft settings, QA stills, timeouts |

## HyperFrames
| Card | Summary |
|---|---|
| [hyperframes-timeline-seek](hyperframes-timeline-seek.md) | Paused GSAP timelines seeked per frame, clip attributes, `fromTo`, `hf-seek`, `buildReady`, `check`/`snapshot` |
| [hyperframes-premium-output](hyperframes-premium-output.md) | `--quality delivery`, render-time motion blur attributes/tiers (default 240°), supersampling, Docker reproducibility |
| [hyperframes-threejs](hyperframes-threejs.md) | Deterministic three.js in HyperFrames: setup promise, warm-up frame, seek-only drawing, path-traced export costs |

## three.js / React Three Fiber
| Card | Summary |
|---|---|
| [r3f-in-remotion-setup](r3f-in-remotion-setup.md) | `<ThreeCanvas>` contract verified in source: `advance(performance.now())` per frame → never use `delta`/clock; Suspense, ANGLE, `dpr={1}` |
| [r3f-deterministic-camera](r3f-deterministic-camera.md) | Lens in mm (`setFocalLength`), eased spline dolly, `lookAt` in layout effect, `mixer.setTime` for GLB clips |
| [r3f-glb-materials-lights](r3f-glb-materials-lights.md) | `useGLTF(staticFile)`, local HDRI env (no CDN presets), key/rim, PBR ranges, AgX/Neutral tone mapping |
| [r3f-postprocessing-deterministic](r3f-postprocessing-deterministic.md) | DoF (world-unit API) → Bloom → ToneMapping → frame-seeded Grain → Vignette; why `<Noise>` is non-deterministic |
| [r3f-morph-targets](r3f-morph-targets.md) | Frame-driven `morphTargetInfluences`, volume-preserving squash target generated in code, topology constraints |
| [pathtracing-in-remotion](pathtracing-in-remotion.md) | Brand/hero 3D is path traced per frame (three-gpu-pathtracer 0.0.28 WebGL); pmndrs composer gives black frames in capture |

## Audio
| Card | Summary |
|---|---|
| [audio-sources-and-licensing](audio-sources-and-licensing.md) | Synth vs earshot (local) vs Openverse vs ElevenLabs; licence matrix for commercial social (cc0/pdm/by/by-sa only), TASL credit, CREDITS.md + sidecar gate |
| [audio-sfx-generation](audio-sfx-generation.md) | Prompting whoosh/impact/riser/ting, verified earshot picks with `peak_s`, peak on swap frame ±1 f, −14 LUFS / −1 dBTP mix gate with ffmpeg `ebur128`/`loudnorm` |

## Sculta (3D geometry)
| Card | Summary |
|---|---|
| [sculta-modeling](sculta-modeling.md) | Sculta-Pipe language, primitives/ops, CLI/npm/MCP usage, `--scene` export, Z-up/metres, honest limits (no animation/render/textures) |
| [sculta-glb-to-r3f](sculta-glb-to-r3f.md) | Build-time GLB → `useGLTF` → named nodes animated from frame; normals, pivots, material upgrade, scale pitfalls |
