# Layer 5: Styles (INDEX)

Styles are filled `StyleTokens` objects, not mood boards. The flow is: brief → [[style-selection-from-brief]] → [[adjective-parameter-map]] → a style recipe → tokens consumed by every shot. Sources: `sources/5-styles.md`.

## Published motion systems (exact tokens)
| Card | Summary |
|---|---|
| [ms-material3-motion](ms-material3-motion.md) | M3 easing beziers, the 16 duration tokens, Standard vs Expressive spring tokens (ζ/k) converted to Remotion, spatial vs effects split |
| [ms-apple-hig-motion](ms-apple-hig-motion.md) | Duration + bounce springs (smooth / snappy 0.15 / bouncy 0.3, max 0.4), the conversion formula, HIG restraint rules as checks |
| [ms-ibm-carbon-motion](ms-ibm-carbon-motion.md) | Productive vs expressive curves (6 beziers), 6 duration tokens, the 70–90 % productive ratio |
| [ms-fluent2-motion](ms-fluent2-motion.md) | Fluent's decelerate and accelerate Min/Mid/Max ladder (9 curves) and 8 durations used as an intensity dial |
| [ms-cross-system-consensus](ms-cross-system-consensus.md) | Six laws shared by M3, Apple, Carbon, Fluent, Polaris and Atlassian, plus UI-token → video scaling (×1.5–2 enters, exits 0.5–0.7×) |

## Shared machinery
| Card | Summary |
|---|---|
| [spring-config-translation](spring-config-translation.md) | Overshoot % ↔ ζ table, duration ↔ stiffness, Hefest spring presets. Remotion's default spring is 16 % overshoot |
| [style-tokens-schema](style-tokens-schema.md) | The `StyleTokens` TS interface, legal ranges, camera energy scale 0–4, one primary style + ≤ 1 texture overlay |

## Style recipes (technique-defined)
| Card | Signature numbers |
|---|---|
| [style-premium-tech-minimal](style-premium-tech-minimal.md) | Enter 15–24 f, OS 0–1.5 %, 1 accent ≤ 8 % area, camera always pushing 2–4 %/s |
| [style-kinetic-swiss-typographic](style-kinetic-swiss-typographic.md) | 6–10 f snaps on grid axes, 0 % OS, holds of ≥ 8 f, 2 colors + 1 signal |
| [style-bold-maximalist-social](style-bold-maximalist-social.md) | 4–9 f enters, 10–25 % OS, squash 0.8/1.2, punch zoom 8–15 %, 1–2 cuts/s |
| [style-parallax-2-5d](style-parallax-2-5d.md) | 3–6 planes, speed ∝ 1/z, blur and atmosphere per depth, oversize planes |
| [style-collage-mixed-media](style-collage-mixed-media.md) | Animate on twos, 2–3 f slap-ins, seeded jitter, a single shadow direction |
| [style-glass-3d](style-glass-3d.md) | Blur 16–40 px / fill 8–20 %, transmission material values, a moving colored field behind the glass |
| [style-clay-soft-3d](style-clay-soft-3d.md) | Bevel 10–25 %, roughness 0.6–0.9, pastels L 0.78–0.92, ζ 0.45–0.6 springs, volume-preserving squash |
| [style-retro-grain-print](style-retro-grain-print.md) | Grain 4–10 % animated, halftone, misregistration 1–3 px, 12 fps steps, muted inks |
| [style-brutalist](style-brutalist.md) | 0 f / linear / stepped moves, B/W + 1 acid hue, continuity through blocks and rules, ≤ 3 flashes/s |
| [style-isometric](style-isometric.md) | Ortho camera (45°, −35.264°), axis-locked motion, 3-tone faces at ±0.12 L, drop-in builds |
| [style-data-infographic](style-data-infographic.md) | 0 % value overshoot, exact landing, ≥ 30 f hold, gray + 1 highlight |
| [style-liquid-blob](style-liquid-blob.md) | Noise deformation 3–8 % at 0.1–0.3 Hz, gooey filter values, equal-point morphs |

## Translation and decision
| Card | Summary |
|---|---|
| [adjective-parameter-map](adjective-parameter-map.md) | 30 mood words → enter, ease, OS, stagger, cut rate, palette, camera, default style, plus "more/less" notches and combination rules |
| [style-selection-from-brief](style-selection-from-brief.md) | Decision tree: constraints → content → audience/category → goal/platform → mood → asset veto. Fallback premium-tech-minimal at +1 |
