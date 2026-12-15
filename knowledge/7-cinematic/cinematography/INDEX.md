# 7-cinematic / cinematography — Index

Virtual cinematography and finishing: lens, camera, light, materials, finishing and 9:16 composition.
Sources: `sources/7-cinematography.md`.

## Camera
| Card | Summary |
|---|---|
| [focal-length-narrative](focal-length-narrative.md) | Pick mm for meaning, convert to three.js vFOV with `filmGauge=36` (9:16 table); never the default 75°. |
| [camera-push-in-pull-out](camera-push-in-pull-out.md) | Dolly (never fov/scale) with size-change bands per intent, heavier camera easing, velocity continuity on cuts. |
| [camera-truck-crane-orbit](camera-truck-crane-orbit.md) | Lateral/vertical/orbit moves, strobing speed limits, orbit arc 10–25° per shot, ≤ 2 axes at once. |
| [dolly-zoom](dolly-zoom.md) | Contra-zoom from the invariant d·tan(fov/2); 1–2.5 s, once per piece. |
| [camera-shake-intentional](camera-shake-intentional.md) | Seeded noise shake: handheld drift vs trauma² impact, amplitudes/frequencies, overscan. |
| [parallax-depth-layering](parallax-depth-layering.md) | 2.5D multiplane: offsets/scales/blur derived from one virtual camera, displacement ∝ 1/z. |

## Lens & time
| Card | Summary |
|---|---|
| [depth-of-field-rack-focus](depth-of-field-rack-focus.md) | f-stop look → `focusRange`/`bokehScale` (world units), rack focus 12–24 f landing before the beat. |
| [lens-vignette-chromatic-aberration](lens-vignette-chromatic-aberration.md) | Vignette −10–25% corners, radial CA ≤ 1–2 px; impact kicks only. |
| [motion-blur-shutter-angle](motion-blur-shutter-angle.md) | 180° default; HtmlInCanvasMotionBlur / CameraMotionBlur / Trail in Remotion; sample-count formula. |
| [motion-blur-threejs](motion-blur-threejs.md) | Sub-frame accumulation in linear HalfFloat before tone mapping; deterministic time-driven animation. |
| [frame-rate-choice](frame-rate-choice.md) | 30 fps default for social, 60 for UI, 24 only for landscape filmic; author timings in seconds. |

## Light
| Card | Summary |
|---|---|
| [three-point-lighting-ratios](three-point-lighting-ratios.md) | Key/fill ratios 2:1 / 4:1 / 8:1, rim at 1–3× key for silhouettes, R3F setup. |
| [hdri-environment-lighting](hdri-environment-lighting.md) | Local HDRI or Lightformer studio, intensity bands, rotation for highlights, no CDN presets. |
| [color-temperature-motivated-light](color-temperature-motivated-light.md) | Kelvin per light, 1500–3000 K warm/cool split, continuity across cuts, Kelvin→RGB code. |
| [volumetric-atmosphere](volumetric-atmosphere.md) | FogExp2 density formula, volumetric spot cones, god rays, dust; haze as contrast gradient. |
| [grounding-shadows](grounding-shadows.md) | Contact vs accumulative vs shadow maps; deterministic settings for Remotion; 2D ellipse shadow. |

## Materials & render look
| Card | Summary |
|---|---|
| [pbr-material-ranges](pbr-material-ranges.md) | Metalness 0/1, base-colour bands, roughness per finish, bevels, clay and toon recipes. |
| [glass-transmission](glass-transmission.md) | IOR table, MeshPhysical/MeshTransmissionMaterial params, background needed, no temporal distortion. |
| [tonemapping-choice](tonemapping-choice.md) | AgX (cinematic) vs Neutral (brand colour) vs ACES (punchy); composer disables renderer tone mapping. |

## Finishing
| Card | Summary |
|---|---|
| [color-grading](color-grading.md) | Global S-curve with black lift, split-tone 5–15%, LUT after tone mapping, 2D SVG curve. |
| [film-grain-sharpening](film-grain-sharpening.md) | Frame-seeded midtone-weighted grain 1–4%, social-safe size; don't sharpen CG. |
| [bloom-halation](bloom-halation.md) | HDR threshold ≥ 1, coverage ≤ 5%, selective emissive glow, warm halation fringe. |
| [finishing-stack-order](finishing-stack-order.md) | Fixed effect order (HDR → tone map → look → lens → grain → text) and 3 whole-piece presets. |

## Composition (9:16)
| Card | Summary |
|---|---|
| [composition-9x16](composition-9x16.md) | Vertical thirds, eye line 30–38% H, looking room, 30–60% negative space, leading lines, text sizes. |
| [safe-areas-9x16](safe-areas-9x16.md) | Universal safe box x 60–940 / y 220–1500; ad box x 65–888 / y 288–1248; grid crops. |
