# Hefest Canon — rulings that override individual cards

The knowledge base was researched in parallel by eight independent researchers. Where their cards disagreed,
the ruling below is binding. Cards that touched these topics were updated to match; if any card still
contradicts this file, **this file wins**.

All values assume a 1080×1920 canvas at 30 fps unless stated.

---

## C1 — Text reading hold

Counted from the frame the text is **fully settled** (no transform/opacity change), until its exit begins:

```ts
// canonical — knowledge/CANON.md#c1
export const readingHoldSeconds = (text: string): number => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.replace(/\s+/g, '').length;
  return Math.max(0.83, 0.4 + 0.3 * words, chars / 15);
};
```

- Design rate ≈ 3.3 words/s and 15 characters/s, the strictest of the three researched formulas, because kinetic
  type competes with motion and with re-orientation after every cut.
- With 3 s shots this means **max 6 words per shot** (4 is the comfortable default). If the copy doesn't fit,
  split it across shots; never stretch a shot past 3 s.
- Exception: text that duplicates a voice-over may follow the VO rate; hold until the last spoken word + 0.3 s.

Supersedes the variants in `1-fundamentals/text-hold-reading-time`, `2-visual-language/reading-time-budget`
and `6-process-critique/critique/fail-text-exits-before-read`.

## C2 — Bridge alignment tolerances across a cut

Measured between the frame before and the frame of the swap (S−1 → S):

| Metric | PASS (target) | WARN (score 2, allowed) | FAIL |
|---|---|---|---|
| Centroid shift (after removing expected motion) | ≤ 2% of frame diagonal | 2–3% | > 3% |
| Scale ratio | 0.90–1.10 | 0.85–0.90 or 1.10–1.18 | outside 0.85–1.18 |
| Direction change | ≤ 15° | 15–25° | > 25° |
| Speed ratio | 0.80–1.25 | 0.70–0.80 or 1.25–1.40 | outside |
| Bridge colour ΔE2000 | ≤ 5 | 5–8 | > 8 |

Because "invisible cut" is an eliminatory criterion that needs score 3, **a cut must PASS every row**; WARN values
are only allowed on bridges that are hidden by a foreground pass or a full-frame flood.

Unifies `7-cinematic/transitions/motion-vector-continuity` (target) with
`6-process-critique/critique/per-cut-audit-procedure` (tolerance).

## C3 — Exit duration

- **An exit into a cut is not an exit:** it is the first half of a bridge and uses the bridge's single easing
  curve (see `7-cinematic/transitions/cut-on-peak-velocity`).
- **A standalone exit** (element leaves while the shot continues): **0.75 × its entrance** (range 0.6–0.85),
  with an accelerate curve.
- UI motion tokens converted to video: entrances ×1.5–2 of the UI value; exits follow the rule above.

Replaces 0.8–0.87× (`1-fundamentals`) and 0.5–0.7× (`5-styles`).

## C4 — 9:16 safe zones (1080×1920)

Two tiers. Backgrounds and motion always fill the full frame.

| Zone | Box | Use for |
|---|---|---|
| **CRITICAL** | x 120–888, y 288–1248, and x ≤ 780 where y ≥ 840 | CTA, price, logo, claims, legal, captions in ads, anything cross-posted |
| **TEXT** | x 60–930, y 220–1440 | All other readable text and focal faces/eyes |

```ts
export const SAFE = {
  critical: { x0: 120, x1: 888, y0: 288, y1: 1248, railY: 840, railX1: 780 },
  text:     { x0: 60,  x1: 930, y0: 220, y1: 1440 },
};
```

Burned-in captions sit with their baseline in y 1180–1440. Replaces the boxes in
`7-cinematic/cinematography/safe-areas-9x16` and `2-visual-language/type-size-safe-zones-916`; the social card
`6-process-critique/social/safe-zones-9x16` already matches CRITICAL.

## C5 — Motion blur shutter

Hefest's default is a **180° shutter in every engine**. HyperFrames defaults to 240°, so always set
`data-motion-blur-shutter="180"` explicitly. Use 270–360° only on bridge frames (see
`7-cinematic/transitions/motion-blur-at-swap`).

## C6 — Single source of motion tokens

Every easing curve, spring config, duration and stagger used in a piece comes from one `motion.ts` tokens object
built from the chosen style (`5-styles/style-tokens-schema`). No literal motion numbers in scene code.

## C7 — Determinism

Every value is a function of the frame number. No `Math.random()`, no `useFrame` delta or clock, no unseeded noise;
two renders of the same piece must be byte-identical frames (`4-implementation/remotion-noise-seeded-randomness`,
`4-implementation/r3f-postprocessing-deterministic`).

---

## Confidence note

About a third of the numbers in the base are Hefest's own calibrated conventions (marked `medium`/`low`),
not values from a source. They are the starting point; the first render tests must calibrate them, especially:
optical-flow and banding thresholds, style recipes and the adjective map, safe-zone pixels, and the
"too fast to track" px/frame threshold.

## C8 — Exposure: never blown out

No frame may have more than **8% of its pixels near white** (luma > 235/255), checked by `npm run audit`.
The brightest value of a palette is an off-white (e.g. bone `#E9E2D4`), never `#FFFFFF`; glow and bloom are
not defaults. Added after forge-02 (13/12/2026): a cream "inside the metal" field plus stacked glows put half the
piece near white and the user rejected it as "extremamente estourado".
