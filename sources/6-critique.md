# Sources — 6-process-critique / critique

"Checked" means the page was fetched or searched in this session (2026-12-13). "Ref" means the entry comes from established knowledge of the source and was not re-fetched; confirm it before raising a card's confidence.

| Key | Title / author | URL | What was taken | Status |
|---|---|---|---|---|
| hefest-doctrine | Hefest — Doutrina de Direção (internal) | docs/02-doutrina-hefest.md | Pipeline steps, 3 s shot cap, hook ≤ 1 s, invisible-cut law and bridge catalog | Checked |
| hefest-cinematic-layer | Hefest — Camada 7 (internal) | docs/01-camada-cinematografica.md | The 11 rubric criteria, the eliminatory trio, the symptom table | Checked |
| illusion-of-life | *The Illusion of Life*, Thomas & Johnston (1981) | — | The 12 principles: staging, slow in/out, follow-through, anticipation | Ref |
| williams-survival-kit | *The Animator's Survival Kit*, Richard Williams (2001) | — | Spacing vs timing, blocking before polish, overlap | Ref |
| som-common-mistakes | School of Motion, "New to 2D Character Animation? Here Are the Most Common Mistakes" | https://www.schoolofmotion.com/blog/new-to-2d-character-animation-here-are-the-most-common-mistakes-and-how-to-avoid-them | Linear/auto-keyframe defaults as a beginner trap; animate primary motion first | Checked (search excerpt) |
| material-motion | Material Design motion (easing and duration tokens, container transform) | https://m3.material.io/styles/motion/easing-and-duration | Role-based easing and duration tokens; staggered sequencing | Ref |
| ibm-carbon-motion | IBM Carbon Design System — Motion | https://carbondesignsystem.com/elements/motion/overview/ | Productive vs expressive curve families as a token set | Ref |
| apple-hig-motion | Apple Human Interface Guidelines — Motion | https://developer.apple.com/design/human-interface-guidelines/motion | Purposeful and consistent motion | Ref |
| pixar-production-pipeline | Pixar in a Box / general feature pipeline (story reel → layout → animation → lighting) | https://www.khanacademy.org/computing/pixar | Lock timing before polish | Ref |
| murch-blink | *In the Blink of an Eye*, Walter Murch (2001) | — | Cut placement driven by the viewer's attention and eye movement | Ref |
| smith-atocc | Tim J. Smith, "The Attentional Theory of Cinematic Continuity", *Projections* 6(1), 2012 | https://doi.org/10.3167/proj.2012.060102 | Continuity cuts are missed when attention and motion carry across the cut | Ref |
| cutting-shot-length | Cutting, Brunick, DeLong, Iricinschi, Candan, "Quicker, faster, darker: Changes in Hollywood film over 75 years", *i-Perception* 2011 | https://doi.org/10.1068/i0441aap | Shot-length measurement as a rhythm metric | Ref |
| opencv-optical-flow | OpenCV docs — Optical Flow (`calcOpticalFlowFarneback`) | https://docs.opencv.org/4.x/d4/dee/tutorial_optical_flow.html | Dense-flow API and typical parameters | Ref |
| farneback-2003 | G. Farnebäck, "Two-Frame Motion Estimation Based on Polynomial Expansion", SCIA 2003 | https://doi.org/10.1007/3-540-45103-X_50 | Method behind the dense flow | Ref |
| pyscenedetect-docs | PySceneDetect — Detection Algorithms | https://www.scenedetect.com/docs/head/api/detectors.html | ContentDetector/AdaptiveDetector; AdaptiveDetector(adaptive_threshold=3.0, min_scene_len=15); ContentDetector threshold ~27 (version-dependent; sources disagree 27 vs 30) | Checked |
| ffmpeg-docs | FFmpeg filters documentation (`select`, `scene`, `tile`) | https://ffmpeg.org/ffmpeg-filters.html | Scene-score select, frame-window extraction, contact sheets | Ref |
| librosa-docs | librosa — onset_detect, beat_track | https://librosa.org/doc/latest/ | Onset and beat extraction for sync scoring | Ref |
| wcag-21 | W3C WCAG 2.1 — contrast (minimum), relative luminance | https://www.w3.org/TR/WCAG21/#contrast-minimum | 4.5:1 / 3:1 thresholds; luminance formula | Ref |
| netflix-timed-text | Netflix Timed Text Style Guides (English and per-language) | https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977 | Reading-speed caps: about 20 cps adult English, 17 children; varies by language (e.g. PT about 17) | Checked (search; secondary sources disagree slightly) |
| brysbaert-reading-rate | M. Brysbaert, "How many words do we read per minute? A review and meta-analysis of reading rate", *J. Memory and Language* 2019 | https://doi.org/10.1016/j.jml.2019.104047 | Silent reading about 238 wpm for English non-fiction (upper bound) | Ref |
| itu-bt1359 | ITU-R BT.1359-1, Relative timing of sound and vision for broadcasting (1998) | https://www.itu.int/rec/R-REC-BT.1359 | AV-sync detectability about +45 ms (audio early) / −125 ms (audio late) | Ref |
| remotion-docs | Remotion documentation (interpolate, spring, Easing, render flags) | https://www.remotion.dev/docs | API details; default spring config; H.264 CRF default 18; jpeg-quality and color-space flags | Ref |
| remotion-motion-blur | Remotion — `<CameraMotionBlur>` | https://www.remotion.dev/docs/motion-blur/camera-motion-blur | shutterAngle default 180, samples default 10 (5–10 recommended), absolute-positioned children, color-destructive caveat; Trail + CameraMotionBlur mistake | Checked |
| cinematography-shutter-180 | 180° shutter rule (standard cinematography practice; e.g. ASC Manual) | — | Exposure = half the frame interval | Ref |
| cinematography-lighting | Three-point lighting and key:fill ratios (standard practice; e.g. Blain Brown, *Motion Picture and Video Lighting*) | — | Key/fill/rim placement, ratio ranges | Ref |
| threejs-docs | three.js documentation (tone mapping, materials dithering, InstancedMesh) | https://threejs.org/docs/ | ACES/AgX tone mapping, `dithering`, default camera conventions | Ref |
| drei-docs | pmndrs drei docs (Environment, Lightformer, ContactShadows) | https://drei.docs.pmnd.rs/ | Lighting helpers used in fixes | Ref |
| pmndrs-postprocessing | pmndrs postprocessing / react-postprocessing | https://react-postprocessing.docs.pmnd.rs/ | Bloom threshold default 0.9; toneMapped=false for HDR glow; Noise effect | Checked (search) |
| x264-tuning | x264/FFmpeg H.264 encoding guide (`-tune grain`, CRF) | https://trac.ffmpeg.org/wiki/Encode/H.264 | CRF ranges, grain tune for banding and grain survival | Ref |
