# Sources — 7-cinematic / transitions

Keys are referenced in the `sources:` field of each card in `knowledge/7-cinematic/transitions/`.
Everything was distilled in our own words. Numbers marked "derived" are Hefest heuristics computed from the cited perception data, not values measured in a study.

## Film editing theory and perception research

| Key | Source | URL | What was taken |
|---|---|---|---|
| `murch-blink` | Walter Murch, *In the Blink of an Eye* (2nd ed., 2001); secondary summaries (NoFilmSchool, StudioBinder, PremiumBeat, UT Austin RTF wiki) | https://nofilmschool.com/2016/11/6-rules-good-cutting-according-oscar-winning-editor-walter-murch · https://www.premiumbeat.com/blog/cutting-on-the-blink-editing-tips-from-walter-murch · https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect | Rule of Six weighting (emotion 51, story 23, rhythm 10, eye-trace 7, 2D plane 5, 3D space 4). Sacrifice lower criteria first. Cut as blink/punctuation. Critique that eye-trace matters more in fast edits. The percentages are illustrative, not measured. |
| `smith-henderson-2008` | T. J. Smith & J. M. Henderson (2008), "Edit Blindness: The relationship between attention and global change blindness in dynamic scenes", *Journal of Eye Movement Research* 2(2) | https://doi.org/10.16910/jemr.2.2.6 | About 32% of match-action cuts missed vs about 9% of cuts between scenes; shot/reverse-shot about 25% missed; most misses attributed to inattention rather than blinks or saccades. Figures as restated in Smith & Martin-Portugues Santacreu 2017. |
| `smith-santacreu-2017` | T. J. Smith & J. Y. Martin-Portugues Santacreu (2017), "Match-Action: The role of motion and audio in creating global change blindness in film", *Media Psychology* 20(2), 317–348 (accepted manuscript, UAL repository) | https://ualresearchonline.arts.ac.uk/id/eprint/21152/ | Removing post-cut motion increases cut detection; removing pre-cut motion has no significant effect. With audio, intact cuts missed 14.1% vs 7.8% (−post) and 6.7% (−both); the effect disappears without audio. Saccade-frequency peak 250–350 ms after a cut (about 8% rising to about 16%), lower for intact match-action cuts. Saccade threshold used: > 30°/s. |
| `shimamura-2014` | Shimamura, Cohn-Sheehy & Shimamura (2014), cited in smith-santacreu-2017 (secondary; not read directly) | — | An overlap of about 3 frames (about 125 ms at 24 fps) across a match-action cut was judged continuous. |
| `bordwell-graphic-match` | David Bordwell, "Graphic content ahead" (blog, 2011) and *Film Art* (Bordwell & Thompson) | https://www.davidbordwell.net/blog/2011/05/25/graphic-content-ahead/ | Definition of graphic match (lining up compositional features: shape, colour patches, line and movement from shot A to B). Distinct from continuity match-on-action. |
| `carmi-itti-2005` | R. Carmi & L. Itti, VSS 2005 abstract on attention across jump cuts / MTV-style clips | https://ilab.usc.edu/publications/Carmi_Itti05vss.html | Perceptual continuity often survives jump cuts because mental representations are brief and sparse. |
| `tatler-center-bias` | Tatler (2007) central fixation bias, as summarized in "Where to look at the movies" (arXiv 2102.13378) | https://arxiv.org/pdf/2102.13378 | Gaze concentrates near frame centre, with the saliency peak slightly above centre; the bias is more diffuse in wide shots. Used for the landing zone (50%, 42%). |
| `smooth-pursuit` | Smooth pursuit (Wikipedia overview) and pursuit-modelling literature | https://en.wikipedia.org/wiki/Smooth_pursuit | Targets faster than about 30°/s require catch-up saccades. Rule of thumb, not a hard limit. Basis of the derived ≥ 9% frame width/frame threshold (phone at ~35 cm, frame ≈ 11° wide). |
| `saccadic-suppression` | Studies on perceptual saccadic suppression (PMC articles found via search, e.g. PMC4628122, PMC8449317; Nature Communications s41467-020-15890-w) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4628122 · https://link.springer.com/10.1038/s41467-020-15890-w | Strong suppression about 40 ms after saccade onset, substantial recovery by about 65 ms; suppression begins before the eye moves. Order-of-magnitude values; exact numbers vary by stimulus. |
| `backward-masking` | Breitmeyer & Ogmen and related reviews of backward/metacontrast masking (PMC) | https://pmc.ncbi.nlm.nih.gov/articles/PMC1945166 | A following stimulus reduces visibility of a brief preceding one; effective onset asynchronies are about 40–150 ms depending on conditions. Used qualitatively for flash, flood and blur at the swap. |
| `wcag-flash` | W3C WCAG 2.x, Success Criterion 2.3.1 "Three Flashes or Below Threshold" | https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html | No more than 3 general flashes per second (flash and flood variants). |

## Motion design practice

| Key | Source | URL | What was taken |
|---|---|---|---|
| `som-match-cuts` | School of Motion, "Seamless Storytelling: The Power of Match Cuts in Animation" | https://www.schoolofmotion.com/blog/match-cuts | Match types (movement, framing/composition, shape, colour). Keep the subject in the same screen position. Preserve momentum (cut at frame 6 of a 12-frame move, resume at 7). One constant element anchors the eye. |
| `som-six-transitions` | School of Motion, "Six Essential Motion Design Transitions" | https://www.schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial | Match cut at the fastest movement. Dynamic/infinite zoom through "sub-frames" (windows, screens) inside the design. Morph as the most complex, highest-impact transition. |
| `whip-pan-guides` | PremiumBeat, NoFilmSchool, ProVideo Coalition, Boris FX Sapphire SwishPan docs (whip/swish pan tutorials) | https://www.premiumbeat.com/blog/create-seamless-transitons-whip-pan/ · https://nofilmschool.com/how-to-do-a-whip-pan · https://borisfx.com/documentation/sapphire/ofx/swishpan/ | About 10-frame whip (about 5 frames each side of the swap). Blur along the pan axis. Match speeds of both halves. More blur hides the edit better. |
| `hefest-doctrine` | Hefest — Doutrina de Direção, sections 4–5 (internal) | docs/02-doutrina-hefest.md | Initial catalogue of 12 transitions, hiding rules, chain storyboard format. |
| `hefest-derived` | Hefest internal heuristics | — | Frame counts, tolerances (IoU, ΔE, centroid %), and detector thresholds derived from the sources above plus standard motion-design practice. Confidence medium or low. Validate with the QA gate and adjust. |

## Technical documentation

| Key | Source | URL | What was taken |
|---|---|---|---|
| `flubber` | Noah Veltman, flubber README | https://github.com/veltman/flubber | API (`interpolate`, `toCircle`, `fromCircle`, `separate`, `combine`, `interpolateAll`, `splitPathString`). `maxSegmentLength` default 10 (lower = smoother, slower). Holes unsupported. Only the first outer shape is used. Curves are polygonized. Multi-shape matching is heuristic. |
| `gsap-morphsvg` | GreenSock MorphSVGPlugin docs (concepts only) | https://gsap.com/docs/v3/Plugins/MorphSVGPlugin | `shapeIndex` as a start-point offset (auto/numeric/negative = reverse; closed paths only). `type: "rotational"` interpolates handle angle and length, reducing mid-tween kinks. `map` size/position/complexity for sub-path matching. Adds anchors so counts match. Precompile. |
| `remotion-paths` | Remotion `@remotion/paths` docs | https://www.remotion.dev/docs/paths/interpolate-path · https://www.remotion.dev/docs/paths/evolve-path | `interpolatePath(value, a, b)`, `evolvePath(progress, d)` → `{strokeDasharray, strokeDashoffset}`. Also `getLength`, `getPointAtLength` and `getBoundingBox` from the same package. |
| `remotion-motion-blur` | Remotion `<CameraMotionBlur>` docs | https://www.remotion.dev/docs/motion-blur/camera-motion-blur | `shutterAngle` default 180, `samples` default 10 (5–10 recommended). Children must be absolutely positioned. Destructive to colour. Cost scales with samples. |
| `drei-portal` | pmndrs drei `MeshPortalMaterial` docs | https://drei.docs.pmnd.rs/portals/mesh-portal-material | `blend` 0 → 1 renders the portal scene only; built on RenderTexture; perspective-correct; `blur` edge fade. |
| `threejs-morph-targets` | three.js forum and GitHub discussions on morph attributes | https://discourse.threejs.org/t/how-can-i-morph-objects-with-different-number-of-vertices/61371 | Morph attributes must match the base vertex count and order (i-th to i-th). Points need `updateMorphTargets()` if morphAttributes are set late. |
| `threejs-surface-sampler` | three.js `MeshSurfaceSampler` community examples (forum threads, Mamboleoo SurfaceSampling) | https://discourse.threejs.org/t/instanced-particle-morph-animation/56777 · https://github.com/Mamboleoo/SurfaceSampling | Sample the same N points from each mesh; pair by index and `mix()` in the shader; use per-point delays for flow. |

## Gaps / not verified directly
- Murch's book was not read first-hand; the weights and blink ideas come from consistent secondary summaries.
- Shimamura et al. (2014) is cited only via Smith & Martin-Portugues Santacreu.
- No peer-reviewed study gives a px/frame threshold for "untrackable" motion on phones. The 9% width/frame value is derived from the ~30°/s pursuit rule of thumb and an assumed viewing geometry.
- No primary study was found on object-position displacement tolerance across cuts. The 2% diagonal tolerance is practice-derived.
