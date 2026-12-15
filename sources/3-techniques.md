# Sources — 3-techniques

"Checked" means the page was fetched or searched in this session (2026-12-13). "Ref" means the entry comes from established knowledge of the source and was not re-fetched.

| Key | Title / author | URL | What was taken | Status |
|---|---|---|---|---|
| remotion-paths | Remotion `@remotion/paths`: evolvePath, getLength, interpolatePath | https://www.remotion.dev/docs/paths/evolve-path | evolvePath(progress, path) → {strokeDasharray, strokeDashoffset}; values > 1 devolve the start; interpolatePath(value, a, b) (point-count handling undocumented, so resample) | Checked |
| remotion-noise | Remotion `@remotion/noise` | https://www.remotion.dev/docs/noise/noise-3d | noise3D(seed, x, y, z) → −1…1, deterministic per seed | Checked |
| remotion-three | Remotion `@remotion/three` (ThreeCanvas; drive from useCurrentFrame, not useFrame) | https://www.remotion.dev/docs/three | Frame-driven R3F in Remotion | Ref |
| remotion-layout-utils | Remotion `@remotion/layout-utils` (measureText, fitText) | https://www.remotion.dev/docs/layout-utils/ | Fitting text width | Ref |
| remotion-docs | Remotion docs (random(seed), spring, Easing, fonts, delayRender, staticFile) | https://www.remotion.dev/docs | Determinism and asset loading | Ref |
| flubber | flubber, Noah Veltman | https://github.com/veltman/flubber | Robust shape interpolation with resampling (maxSegmentLength), separate/combine | Ref |
| css-tricks-gooey | "The Gooey Effect", Lucas Bebber (CSS-Tricks) | https://css-tricks.com/gooey-effect/ | Blur + alpha color-matrix threshold technique | Ref |
| iq-smooth-min | Inigo Quilez, "smooth minimum" | https://iquilezles.org/articles/smin/ | Polynomial smin for SDF blending | Ref |
| mdn-svg-filters | MDN — feGaussianBlur, feColorMatrix, feTurbulence, feMerge | https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feTurbulence | Filter primitives and parameters | Ref |
| mdn-svg-stroke-dasharray | MDN — stroke-dasharray / stroke-dashoffset | https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray | Line-draw mechanism | Ref |
| som-trim-paths / som-kinetic-type / som-logo-animation | School of Motion tutorials and articles on trim paths, kinetic type, logo animation | https://www.schoolofmotion.com/blog | Stroke-to-fill handoff and staggered-reveal conventions (general practice, distilled) | Ref |
| perlin-2002 | Ken Perlin, "Improving Noise", SIGGRAPH 2002 | https://doi.org/10.1145/566654.566636 | Gradient noise properties (smooth, band-limited) | Ref |
| reeves-1983-particles | W. T. Reeves, "Particle Systems — A Technique for Modeling a Class of Fuzzy Objects", SIGGRAPH 1983 | https://doi.org/10.1145/357318.357320 | Stochastic per-particle attributes, birth and lifetime | Ref |
| heer-robertson-2007 | J. Heer & G. Robertson, "Animated Transitions in Statistical Data Graphics", IEEE InfoVis 2007 | https://doi.org/10.1109/TVCG.2007.70539 | Staged transitions, keep transitions simple and meaning-preserving | Ref |
| tversky-2002-animation | B. Tversky, J. B. Morrison, M. Bétrancourt, "Animation: can it facilitate?", *IJHCS* 2002 | https://doi.org/10.1006/ijhc.2002.1017 | Complex simultaneous animation hampers comprehension | Ref |
| d3-docs | D3 (d3-ease, d3-interpolate, transitions) | https://d3js.org/ | Chart transition conventions | Ref |
| opentype-tnum | OpenType feature `tnum` / CSS `font-variant-numeric` | https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric | Tabular figures for counters | Ref |
| fitts-1954 | P. M. Fitts, "The information capacity of the human motor system…", *J. Exp. Psychology* 1954 | https://doi.org/10.1037/h0055392 | Log relation between movement time, distance and target width | Ref |
| material-motion | Material Design motion (container transform, easing tokens) | https://m3.material.io/styles/motion/overview | UI transition patterns and curves | Ref |
| apple-hig-motion | Apple HIG — Motion | https://developer.apple.com/design/human-interface-guidelines/motion | Purposeful UI motion | Ref |
| threejs-docs | three.js docs: InstancedMesh, TextGeometry (`height` → `depth` rename, r163), tone mapping | https://threejs.org/docs/ | Instancing API; text extrusion params | Ref |
| drei-docs | drei: Text3D, Center, Environment, Lightformer, ContactShadows, PerspectiveCamera | https://drei.docs.pmnd.rs/ | 3D helpers | Ref |
| react-postprocessing | react-postprocessing — Bloom | https://react-postprocessing.docs.pmnd.rs/effects/bloom | luminanceThreshold default 0.9; toneMapped=false on materials so values exceed 1; mipmapBlur; Selection/Select | Checked (search) |
| pmndrs-postprocessing | pmndrs postprocessing (EffectComposer, Noise, BlendFunction) | https://github.com/pmndrs/postprocessing | Effect ordering, blend modes | Ref |
| x264-tuning | FFmpeg H.264 guide (`-tune grain`, CRF) | https://trac.ffmpeg.org/wiki/Encode/H.264 | Grain survival through encoding | Ref |
| sculta-notes | Hefest notes on Sculta (internal) | docs/01-camada-cinematografica.md §6 | Sculta = scripted geometry → GLB, no animation | Checked |
| cinematography-lighting | Standard three-point lighting practice | — | Key/rim placement for 3D type and product | Ref |
| hefest-doctrine / hefest-cinematic-layer | Internal docs 01 and 02 | docs/ | Bridge catalog, thesis, mother-shape | Checked |
| illusion-of-life | Thomas & Johnston, *The Illusion of Life* (1981) | — | Anticipation, staging (cursor, logo lock) | Ref |
