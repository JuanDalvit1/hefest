---
id: principle-squash-and-stretch
layer: 1-fundamentals
tags: [12-principles, squash, stretch, deformation]
applies_to: [2d, 3d, type]
confidence: medium
sources: [illusion-of-life, survival-kit, hefest-sim]
---

# Principle 1 — Squash and stretch (volume-preserving deformation)

**Rule:** Deform only "soft" objects, always along the velocity vector (stretch) or the impact normal (squash), with
volume preserved (2D: sx·sy = 1; 3D: sx·sy·sz = 1), and with magnitude proportional to speed or impact force.

**Why it works:** Thomas & Johnston present squash and stretch as the most important single device for showing that
a form is flexible yet solid: changing shape while keeping volume tells the eye the object has mass and material.
Deformation that adds or loses volume reads as inflation/deflation, not elasticity.

**Parameters:**
- Volume: 2D stretch factor s → scaleAlong = s, scaleAcross = 1/s. 3D: along = s, across = 1/√s each.
- Stretch magnitude from speed: s = 1 + k·(v / vRef), clamp to tone limit. vRef = 5% of frame width per frame.
- Tone limits (max s): brand/UI/premium 1.04–1.08; social energetic 1.10–1.20; cartoon 1.3–1.5.
  Squash at impact: 1/s with the same limits.
- Timing: impact squash lasts 1–3 f @30, recovery to rest via spring ζ 0.4–0.6 over 6–12 f (small rebound
  stretch 30–50% of the squash amount).
- Anticipation squash before a jump: 3–6 f, amount 50–70% of the impact squash.
- Text: per-letter stretch ≤ 1.15 even in energetic tone, and never during the reading hold.
- Rigid objects (glass, metal, logos with strict brand rules, UI cards): 0% deformation; show weight through timing
  and shake instead ([[weight-mass-inertia]]).

**Use when / Avoid when:** Use on balls, blobs, icons, stickers, liquid, character-like shapes, kinetic letters in
playful tone. Avoid on brand marks (unless guidelines allow), photos, product renders, UI chrome, and any text being
read.

**Failure → Fix:**
- Uniform scale up/down called "squash" → that is a size change; apply non-uniform scale with product 1.
- Stretch axis aligned to screen x/y while moving diagonally → rotate the deformation frame to the velocity angle.
- Squash lasting 6+ frames at impact → reads as mushy; cut to 1–3 f.
- Deforming around the center so the object sinks into the floor → set transform-origin at the contact point.

**Verifiable check:** For each deformed layer, every frame |sx·sy − 1| ≤ 0.02 (3D: |sx·sy·sz − 1| ≤ 0.02). Stretch
axis angle within ±10° of the velocity direction when speed > vRef/2. Max s within the tone limit. FAIL any
deformation on layers tagged `rigid` or `text-reading`.

**Implementation:**
```ts
// 2D squash/stretch aligned to velocity, volume preserved
export const squashStretch = (vx: number, vy: number, frameW: number, maxS = 1.12) => {
  const speed = Math.hypot(vx, vy);
  const vRef = 0.05 * frameW;
  const s = Math.min(maxS, 1 + 0.15 * (speed / vRef));
  const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
  // rotate into velocity frame, scale, rotate back
  return `rotate(${angle}deg) scale(${s}, ${1 / s}) rotate(${-angle}deg)`;
};
// impact squash (transform-origin at the floor contact): sy = 1/s, sx = s for 2 frames
```

**Related:** [[weight-mass-inertia]] [[principle-anticipation]] [[principle-exaggeration]] [[springs-character-presets]]
