---
id: product-reveal-choreography
layer: 6-process-critique
tags: [conversion, product, reveal, choreography]
applies_to: [2d, 3d, ui, logo]
confidence: medium   # sequence combines curiosity research and official "product early" guidance; numbers are practice
sources: [meta-toluna-2025, google-abcd, loewenstein-1994, huron-2006]
---

# Product reveal choreography: tease early, reveal late, hold clean

**Rule:** Show a recognisable *part* of the product within 3 s (silhouette, material macro, partial crop), withhold the full hero view until 55–80 % of runtime, then hold the full product 1–1.5 s on a clean background, rotating ≤ 15°, before the CTA.

**Why it works:** Platform guidance demands product/brand early (Meta/Toluna 5 s; ABCD "brand early"), while curiosity research says a specific, partial view creates a closable gap that pulls viewers to the reveal. The tease satisfies "product early" for ad-effectiveness; the delayed full view supplies the payoff. Anticipation before an expected event increases the pleasure of its resolution (Huron).

**Parameters:**
- Tease (0–3 s): 20–50 % of the product visible — macro on material/texture, silhouette with rim light, or a moving part. Must be recognisable as "a product" and ideally as the category.
- Build (3 s → reveal): 2–4 shots each revealing one more facet (detail → function → context); each shot ≤ 3 s, linked by object-reuse.
- Wind-up: 0.3–0.6 s pull-back, light sweep, or brief darkness (4–8 frames) before reveal.
- Reveal: full product occupies 45–65 % of frame height, centered in critical safe zone, 3/4 view (yaw 25–40°), key light 45° + rim; background simplified to ≤ 2 tones.
- Hold: 1.0–1.5 s (30–45 frames @30) with slow turntable ≤ 15° total or 0.5–1 %/s push-in. No text over the product for the first 15 frames of the hold.
- Then: name/price/benefit tag (≤ 5 words) → CTA.
- Camera on reveal: ease-out cubic-bezier(0.16, 1, 0.3, 1) over 18–24 frames; no overshoot on luxury/premium, ≤ 4 % overshoot on playful brands.

**Use when / Avoid when:** Launches, e-commerce, app UI reveals (device = product). Avoid long teases (> 60 % runtime hidden) in paid ads where the product must be clear by 5 s — then tease ≥ 50 % visible.

**Failure → Fix:**
- Product fully shown at 0.5 s with nothing left → crop to a detail, reveal later.
- Product unrecognisable until reveal (abstract tease) → include silhouette or category cue in the tease.
- Reveal under heavy text/CTA → 15-frame clean hold first.
- Spinning product 360° fast → ≤ 15° slow turn; fast spins blur at 30 fps and read cheap.

**Verifiable check:** Product mask area ratio: frames 0–90 have mask coverage 20–50 % of the product's full-reveal mask *or* a `tease` beat ≤ 90; first frame with ≥ 90 % product visibility ∈ [0.55, 0.8]·dur; reveal hold ≥ 30 frames with no text bbox overlapping product bbox for the first 15; product bbox height 45–65 % of frame.

**Implementation:**
```ts
// R3F: reveal camera move with ease-out and limited turntable
import {useFrame} from '@react-three/fiber';
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
// t = (frame - revealStart) / 21  (≈0.7 s @30fps)
// camera.position.lerpVectors(teasePos, heroPos, easeOutExpo(clamp(t)))
// product.rotation.y = heroYaw + THREE.MathUtils.degToRad(15) * clamp((frame - revealStart) / 45)
```

**Related:** [[value-prop-in-motion]] [[brand-presence-without-retention-loss]] [[payoff-timing-peak-end]] [[cta-placement-timing]]
