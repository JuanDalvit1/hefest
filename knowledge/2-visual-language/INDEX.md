# Layer 2 — Visual language of motion: Index

How Hefest directs the eye, orders elements, sets type in motion, locks picture to music and keeps a piece cohesive.
Sources: [`sources/2-visual-language.md`](../../sources/2-visual-language.md).

## Hierarchy and staging
| Card | Summary |
|---|---|
| [focal-point-per-beat](focal-point-per-beat.md) | Exactly one focal per beat. ≤ 1 new onset per 250 ms; the focal carries ≥ 60% of the motion energy. |
| [attention-magnets](attention-magnets.md) | Ranked eye magnets: motion onset > looming > luminance > scale > sharpness > hue. The eye arrives 200–300 ms after the trigger. |
| [secondary-suppression](secondary-suppression.md) | Dim (50–70%), blur (4–8 px), desaturate and slow the non-focal elements instead of inflating the focal. |
| [eye-trace-across-cuts](eye-trace-across-cuts.md) | The incoming focal appears within 10% of frame width of the outgoing focal (or at center); otherwise allow a 300 ms read delay. |

## Choreography
| Card | Summary |
|---|---|
| [stagger-timing](stagger-timing.md) | Interval = min(base, cap/(n−1)). UI 20–50 ms with a 500 ms cap; per-char 1–2 f, per-word 3–5 f, per-line 6–10 f; duration ≥ 3× interval. |
| [overlap-lead-follow](overlap-lead-follow.md) | Leader first, followers +2–4 f, settle lag ≤ 6 f. The next action starts at 50–70% of the previous one; ≤ 4 dead frames. |
| [entry-order-and-grouping](entry-order-and-grouping.md) | Common-fate groups, ≤ 3 groups per shot, 6–10 f apart. Hook: focal first. Build: focal last. |
| [direction-of-flow](direction-of-flow.md) | One dominant vector per piece. Exits continue it, cuts keep it within 20°, reversal means undo. |

## Kinetic typography
| Card | Summary |
|---|---|
| [reading-time-budget](reading-time-budget.md) | Hold ≥ max(0.83 s, 0.4 + 0.3 s/word) from settle. ≤ 4 words per shot (6 max). TikTok's 5–10 words/s applies only with VO. |
| [type-size-safe-zones-916](type-size-safe-zones-916.md) | At 1080×1920: body ≥ 56 px, headline 110–180, hero 200–320. Safe area x 60–930, y 220–1440. |
| [text-reveal-methods](text-reveal-methods.md) | Mask/word/char/line/tracking/weight/blur reveals with limits. Reveal ≤ 15 f for readable text. |
| [emphasis-words](emphasis-words.md) | ≤ 1 emphasized word per line, differing in ≥ 2 dimensions, settling on the accent frame. |

## Rhythm and audio sync
| Card | Summary |
|---|---|
| [bpm-frame-grid](bpm-frame-grid.md) | beatFrame = round(offset + i·fps·60/BPM), with no cumulative rounding. Mixed shot lengths; ASL 1.5–2.2 s. |
| [cut-on-beat-sync-tolerance](cut-on-beat-sync-tolerance.md) | The visual hit is 0–1 f before the transient (max 3 f early, never 2 f late @30). Cuts on structure, hits on accents. |
| [sound-accents-and-audio-bridges](sound-accents-and-audio-bridges.md) | Align SFX peaks (not heads). Whoosh = move length; riser ends at the cut; J/L offsets of 4–12 f. |

## Visual thesis and cohesion
| Card | Summary |
|---|---|
| [mother-shape](mother-shape.md) | One primitive. ≥ 70% of graphics derive from it; ≥ 50% of bridges use it; one corner-radius ratio. |
| [accent-and-palette-evolution](accent-and-palette-evolution.md) | 2–3 base colors + 1 accent. The accent covers ≤ 10% of the frame (≤ 35% on CTA); OKLCH palette keyframes per act. |
| [motion-signature](motion-signature.md) | Token set: ≤ 3 beziers, ≤ 2 springs, an S/M/L duration ladder. Carbon/Material reference curves. |

## Color in motion
| Card | Summary |
|---|---|
| [luminance-contrast-in-motion](luminance-contrast-in-motion.md) | Motion and reading ride on luminance. Text ≥ 4.5:1 (target 7:1); moving focal ΔL* ≥ 30; passes the grayscale test. |
| [color-as-transition](color-as-transition.md) | Flood (ΔE ≤ 3, 6–12 f), color-match cut (ΔE ≤ 8), flash (1–3 f, ≤ 3 flashes per second). |

## Structure
| Card | Summary |
|---|---|
| [micro-narrative-structures](micro-narrative-structures.md) | Templates for 5/10/15/30/60 s: shots, ideas (≤ 0.5/s), hook ≤ 1 s, promise ≤ 3 s, payoff at 55–85%, re-hooks every ≤ 15 s. |
