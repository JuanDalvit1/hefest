# Sources — Layer 2: Visual language of motion

Each key is referenced in the `sources:` field of the cards in `knowledge/2-visual-language/`.
"What was taken" is distilled; no passages were copied. Status: **[read]** = the page or abstract was consulted in this session; **[secondary]** = the figures come via secondary summaries or citations and need a primary check; **[known]** = a canonical reference used from established knowledge, not re-fetched this session.

## Published motion systems

| Key | Source | URL | What was taken |
|---|---|---|---|
| material-m1-choreography | Google, Material Design 1 — Motion: Choreography | https://m1.material.io/motion/choreography.html | Single focal point in transitions; shared-element limits; grid order LTR then top→bottom; one-direction stagger; list stagger ≤ 20 ms between item starts, without waiting for completion. [read] |
| material-m3-tokens | Material 3 easing & duration tokens (via Flutter/Compose implementations and token mirrors) | https://m3.material.io/styles/motion/easing-and-duration/tokens-specs ; https://api.flutter.dev/flutter/material/Easing-class.html | Emphasized decelerate (0.05, 0.7, 0.1, 1), accelerate (0.3, 0, 0.8, 0.15), emphasized (0.2, 0, 0, 1); duration scale 50–1000 ms. [secondary] |
| carbon-motion | IBM Carbon Design System — Motion overview | https://carbondesignsystem.com/elements/motion/overview/ | Duration tokens 70/110/150/240/400/700 ms; productive vs expressive bezier sets (standard/entrance/exit); duration scales with distance; expressive reserved for important moments. [read] |
| carbon-choreography | IBM Carbon — Motion choreography/composition | https://carbondesignsystem.com/elements/motion/choreography/ | Stagger 20 ms, total ≤ 500 ms; entry order stable → dynamic → primary action → visualizations; same meaning = same motion; forward = affirm, reverse = cancel; shared elements for continuity. [read] |
| apple-hig-motion | Apple Human Interface Guidelines — Motion | https://developer.apple.com/design/human-interface-guidelines/motion | Purposeful motion that doesn't overshadow content; realistic physics; avoid excessive and peripheral motion. [read via search summary] |
| flutter-stagger-cookbook | Flutter docs — Create a staggered menu animation | https://docs.flutter.dev/cookbook/effects/staggered-menu-animation | Practical stagger: 50 ms between items, 250 ms per item. [secondary] |
| motion-dev-stagger | Motion (motion.dev) — stagger() | https://motion.dev/docs/stagger | Typical stagger 0.05–0.1 s in examples. [secondary] |
| remotion-docs | Remotion documentation (interpolate, spring, Easing, Sequence, interpolateColors, Audio) | https://www.remotion.dev/docs | API used in snippets. `trimBefore` replaces `startFrom` in recent versions. [known] |

## Attention, perception, eye-tracking

| Key | Source | URL | What was taken |
|---|---|---|---|
| abrams-christ-2003 | Abrams & Christ (2003), "Motion onset captures attention", Psychological Science; 2018 replication in Attention, Perception & Psychophysics | https://pubmed.ncbi.nlm.nih.gov/12930472/ ; https://link.springer.com/article/10.3758/s13414-018-1548-1 | Motion *onset* (not ongoing motion) captures attention automatically. [read abstract] |
| lin-franconeri-enns-looming | Lin, Franconeri & Enns (2008); von Mühlenen & Lleras (2007); Lin, Murray & Boynton (2009) on looming | https://faculty.washington.edu/gboynton/publications/lin-currentbiology09.pdf | Looming gets priority over receding motion and onsets; strongest from the periphery on a collision path. [secondary] |
| feature-integration-popout | Treisman's Feature Integration Theory; pop-out literature | https://pmc.ncbi.nlm.nih.gov/articles/PMC3538745 | Color, size, orientation and motion are pre-attentive features; pop-out is not perfectly parallel. [secondary] |
| equiluminant-popout | Study of color-change pop-out on equiluminant background (Attention, Perception & Psychophysics, Springer) | https://link.springer.com/content/pdf/10.3758/BF03208805.pdf | A hue change on an equiluminant background did not pop out; a small luminance change was required. [secondary] |
| von-restorff | Von Restorff isolation effect (1933); Laws of UX summary | https://lawsofux.com/von-restorff-effect | Distinct items among uniform ones are noticed and remembered; needs rarity. [read summary] |
| tseng-itti-2009 | Tseng, Carmi, Cameron, Munoz & Itti (2009), "Quantifying center bias of observers in free viewing of dynamic natural scenes", Journal of Vision 9(7):4 | https://ilab.usc.edu/publications/Tseng_etal09jov.html | 40 MTV-style clips cut every 2–4 s; strong center bias, driven by photographer bias and the strategy at scene onset. [read abstract] |
| smith-mital-attentional-synchrony | Smith & Mital (2013) and Mital et al. (2011/2012), attentional synchrony in film viewing | https://pmc.ncbi.nlm.nih.gov/articles/PMC5698392 | Viewers look at the same place at the same time, driven by motion, editing and framing. [secondary] |
| smith-henderson-2008 | Smith & Henderson (2008), "Edit Blindness", Journal of Eye Movement Research 2(2) | https://doi.org/10.16910/jemr.2.2.6 | Continuity cuts missed ~25% of the time, ~33% with a motion onset at the cut; match-action cuts in films missed ~32% vs ~9% for unrelated-scene cuts (via citing paper). [read abstract + secondary] |
| smith-martin-audio-edit-blindness | Smith & Martin-Portugues Santacreu (2017), "Match-action: the role of motion and audio in creating global change blindness in film", Media Psychology | https://core.ac.uk/display/42135575 | Removing post-cut motion makes cuts easier to detect; audio contributes strongly to edit blindness. [read abstract] |
| cavanagh-isoluminance | Cavanagh & Anstis (1991); Hawken, Gegenfurtner & Tang (1994, Nature); related isoluminance motion work | https://www.nature.com/articles/367268a0.pdf | Isoluminant motion looks slower and irregular, and can stand still; pursuit starts ~50 ms later; color adds little to motion once luminance contrast is high. [secondary] |
| bar-neta-curvature | Bar & Neta (2006), "Humans prefer curved visual objects", Psychological Science; Bar & Neta (2007), Neuropsychologia | https://pubmed.ncbi.nlm.nih.gov/16913943/ | Curved contours preferred over sharp angles; sharp objects activate the amygdala more. [read abstract] |
| aryani-bouba-kiki | Aryani et al. (2020), Psychological Science — bouba/kiki and emotion | https://csl-lab.psych.cornell.edu/files/2021/02/2020-aic-PsychSci.pdf | Spiky shapes are arousing, rounded shapes calming. [secondary] |

## Reading, typography, legibility

| Key | Source | URL | What was taken |
|---|---|---|---|
| brysbaert-2019 | Brysbaert (2019), "How many words do we read per minute?", Journal of Memory and Language | https://www.Gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf | Silent reading 238 wpm non-fiction, 260 fiction, 183 aloud; 190 studies. [read abstract] |
| netflix-ttsg | Netflix Timed Text Style Guide (Supplementals & general requirements) | https://backlothelp.netflix.com/hc/en-us/articles/115000239632 | Minimum 5/6 s (20 f @24) per subtitle event, maximum 7 s; per-language CPS limits (e.g. 17 CPS adults in several languages). [secondary] |
| bbc-subtitles | BBC Subtitle Guidelines (via secondary summaries); Ofcom guidance | https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/ | 160–180 wpm target (≈ 0.33 s/word); > 200 wpm hard for many viewers. [secondary — check primary] |
| rsvp-comprehension | Di Nocera & Ricciardi (2018); Primativo et al. (2016, PLOS ONE); Potter on RSVP | https://pmc.ncbi.nlm.nih.gov/articles/PMC4835101 | RSVP reading is possible at high rates, but literal/inferential comprehension falls with speed, and there is no regression. [secondary] |
| legge-critical-print-size | Legge & Bigelow (2011), "Does print size matter for reading?", Journal of Vision; Legge & Cheung (2004) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264 | Critical print size ≈ 0.2° x-height (0.25° in another estimate); maximum reading speed across 0.2–2°. [read summary] |
| bababekova-viewing-distance | Bababekova et al. (2011), "Font size and viewing distance of handheld smart phones", Optometry & Vision Science | https://pubmed.ncbi.nlm.nih.gov/21499163/ | Mean viewing distance 36.2 cm (texts) and 32.2 cm (web). Used for the px-per-degree derivation. [read abstract] |
| caption-size-guides | Caption-size practice guides (Rev, Blitzcut, OpusClip) | https://www.rev.com/blog/best-open-caption-font-sizes-for-videos-on-social-media | 48 px floor, 60–75 px comfortable at 1080×1920; some cite 7–8% of frame height. Low-confidence practice data, cross-checked against the Legge geometry. [secondary] |
| safe-zones-third-party | TikTok/Reels safe-zone templates: Revid, Ignite Social Media, Adaptly, Remotion social-safe-zones element | https://www.revid.ai/tiktok-safe-zone ; https://www.ignitesocialmedia.com/?p=57511 ; https://www.remotion.dev/elements/overlays/social-safe-zones/ | No official TikTok pixel spec. Ranges: top 108–220, bottom 320–480, right 120–150, left 40–60 px; the card uses the union of the worst cases. [read summaries] |
| wcag-contrast | W3C WCAG 2.x SC 1.4.3 / 1.4.6 Contrast | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum | 4.5:1 normal text, 3:1 large text, 7:1 enhanced; relative luminance formula. [known] |
| apca | APCA (Accessible Perceptual Contrast Algorithm), WCAG 3 draft | https://github.com/Myndex/apca-w3 | Lc 75 body / Lc 60 large-text guidance. [known] |
| wcag-flash | W3C WCAG 2.x SC 2.3.1 Three Flashes or Below Threshold | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold | No more than 3 general/red flashes in any 1-s period; area criteria. [known] |

## Rhythm, editing, audio

| Key | Source | URL | What was taken |
|---|---|---|---|
| itu-bt1359 | ITU-R BT.1359-1 (1998), Relative timing of sound and vision for broadcasting | https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf | Detectability ≈ 45 ms audio lead / 125 ms audio lag; acceptability ≈ 90 / 185 ms. Sign conventions vary between documents. [read via summaries] |
| av-binding-window | Cecere et al. (2016); Powers et al. (2009, J Neurosci); related simultaneity-window studies | https://pmc.ncbi.nlm.nih.gov/articles/PMC4915493 | The binding window is narrow for audio-leading pairs and wide for visual-leading pairs; content-dependent widths (e.g. ~75 ms lead / ~188 ms lag for an action video). [read abstract] |
| murch-blink | Walter Murch, *In the Blink of an Eye* (2001) — Rule of Six, the blink and the cut | https://sciencepolicy.colorado.edu/students/fysm1000-01/murch_2001_pp5-26.pdf | Rule of Six weighting (emotion > story > rhythm > eye-trace …); the cut as a blink; eye-trace management across cuts. [read summaries] |
| cutting-shot-length | Cutting et al., shot-length studies of 150–160 films, 1935–2010 (Psychological Science; i-Perception) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803 | Shot lengths decline over decades to a few seconds on average; shot-duration patterns become 1/f-like after ~1960. [secondary] |
| sfx-editing-practice | Editing/sound-design practice guides (Sound On Sound; Ableton blog on trailer impacts; Krotos; Motion Array) | https://www.soundonsound.com/techniques/sound-design-visual-media-radio ; https://www.ableton.com/en/blog/learn-how-to-make-high-impact-sounds-for-movies-and-trailers/ | Align SFX peaks (not file heads) to the visual event; a whoosh as long as its move; risers end at the cut; layering sub/mid/high. [read summaries] |
| illusion-of-life | Thomas & Johnston, *The Illusion of Life: Disney Animation* (1981) | — | Staging; overlapping action and follow-through. [known] |

## Platform guidance (social)

| Key | Source | URL | What was taken |
|---|---|---|---|
| tiktok-creative-best-practices | TikTok Ads Help Center — Creative best practices for performance ads | https://ads.tiktok.com/help/article/creative-best-practices | Hook within the first 6 s; content proposition in the first 3 s; 9:16, ≥ 720p; "5–10 words per second" of on-screen text (treated as VO-synced only; conflicts with reading research). [read] |
| tiktok-creative-codes | TikTok, *Creative Codes* deck | https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf | ~90% of ad-recall impact captured within 6 s. [secondary] |

## Open conflicts recorded in cards
- **Text rate:** TikTok's 5–10 words/s vs reading research (≈ 4 words/s silent; 2.7–3 words/s for subtitles). Resolved by context in `reading-time-budget`.
- **Entry order:** Carbon puts the most important element last vs the social-video hook putting the focal first. Resolved by beat role in `entry-order-and-grouping`.
- **Caption size:** 48–75 px (creator guides) vs 7–8% of frame height (broadcast-derived). The card uses the geometry-derived roles (56–80 body, 110–180 headline).
- **Safe zones:** third-party values disagree by up to 2×. The card uses the union of the worst cases.
