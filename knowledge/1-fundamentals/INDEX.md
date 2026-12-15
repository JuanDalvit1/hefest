# Layer 1 — Fundamentals: index

Timing, spacing, easing, springs, weight, and the 12 principles of animation (Thomas & Johnston) turned into
verifiable rules for code-rendered motion graphics. Sources: `sources/1-fundamentals.md`.

## Timing and spacing
| Card | Summary |
|---|---|
| [timing-vs-spacing](timing-vs-spacing.md) | Specify start frame, duration and curve separately; frame math at 24/30/60; spacing profile audit (25/50/75%). |
| [duration-by-size-distance-importance](duration-by-size-distance-importance.md) | Principle 9 (Timing): `frames@30 = 6 + 2·√D` scaled by mass/importance; exits 0.8–0.87× entrances; UI scales from Material/Carbon. |
| [text-hold-reading-time](text-hold-reading-time.md) | Legible hold ≥ max(0.83 s, 0.4 s + words/3), ≤ 17 chars/s; ≤ ~7 words per 3 s shot; moving text ≤ 1 frame-height/s. |

## Easing
| Card | Summary |
|---|---|
| [easing-curve-library](easing-curve-library.md) | Curve by role (enter/exit/transfer/settle/emphasis) with M3, Carbon and expo/quint bezier values and computed t50/t90. |
| [easing-expo-out-premium](easing-expo-out-premium.md) | Expo-out (0.16,1,0.3,1): 90% of travel in the first 33% of time; hero entrances; chain next beat at ~t90; guard the frame-1 pop. |
| [linear-ban-and-exceptions](linear-ban-and-exceptions.md) | Linear forbidden for physical start/stop; 7-item whitelist (loops, time, noise, drift, matched cruise segments). |
| [graph-editor-curves](graph-editor-curves.md) | Audit the speed graph: one peak, peak/mean 1.5–6, zero velocity at rests, no velocity jumps at keys. |

## Springs and weight
| Card | Summary |
|---|---|
| [springs-physics-parameters](springs-physics-parameters.md) | Think in ζ and ω₀; overshoot table; Apple duration/bounce → Remotion conversion; M3 spring tokens; Remotion treats all ζ ≥ 1 as critical. |
| [springs-character-presets](springs-character-presets.md) | Measured presets (snap, smooth, lively, playful, bouncy, heavy, gentle, micro) with overshoot and settle frames @30. |
| [weight-mass-inertia](weight-mass-inertia.md) | Light/neutral/heavy table: duration, overshoot, settle, impact reaction; contact reaction within 0–2 f. |

## The 12 principles
| Card | Summary |
|---|---|
| [principle-squash-and-stretch](principle-squash-and-stretch.md) | 1 — Volume-preserving deformation along velocity (sx·sy = 1), tone-capped (UI ≤ 1.08, cartoon ≤ 1.5), impact 1–3 f. |
| [principle-anticipation](principle-anticipation.md) | 2 — Counter-move 5–20% of travel, 20–40% of main duration (3–8 f @30); leader only. |
| [principle-staging](principle-staging.md) | 3 — One focus per beat winning ≥ 3 of 5 channels; others ≤ 30% of its speed; no rival onsets within ±4 f. |
| [principle-straight-ahead-pose-to-pose](principle-straight-ahead-pose-to-pose.md) | 4 — Keyframed poses for intent, seeded deterministic simulation for chaos, layered ≤ 10–20%. |
| [principle-follow-through-overlap](principle-follow-through-overlap.md) | 5 — Drag 2–6 f, stagger rules by unit, span ≤ 50% of beat, next beat at t90, ≤ 6 dead frames. |
| [principle-slow-in-slow-out](principle-slow-in-slow-out.md) | 6 — Frame clustering near rests (≥ 55% one-sided); which ends to ease; never ease the cut side of a match cut. |
| [principle-arcs](principle-arcs.md) | 7 — Organic paths bulge 5–20% of chord; UI straight; tangent continuity ≤ 20° at keys. |
| [principle-secondary-action](principle-secondary-action.md) | 8 — Holds > 12 f need slow life (drift 0.5–2%/s, breathing ±1%); ≤ 30% of primary speed. |
| (principle 9 — Timing) | See [duration-by-size-distance-importance](duration-by-size-distance-importance.md) and [timing-vs-spacing](timing-vs-spacing.md). |
| [principle-exaggeration](principle-exaggeration.md) | 10 — One exaggeration level (0–3) per piece drives overshoot, anticipation, squash; climax +1 level max. |
| [principle-solid-drawing](principle-solid-drawing.md) | 11 — One coherent space: parallax ∝ 1/depth, key light ±15°, one focal length per shot. |
| [principle-appeal](principle-appeal.md) | 12 — Silhouette readable at 10% size; size/timing contrasts ≥ 1.5× / ≥ 20%; no twins. |
