---
id: transformation-chain
layer: 7-cinematic
tags: [transitions, planning, storyboard, shot-list, bridge, structure]
applies_to: [2d, 3d, type, ui, logo]
confidence: medium
sources: [hefest-doctrine, murch-blink, smith-henderson-2008, som-six-transitions, bordwell-graphic-match]
---

# The transformation chain (planning method)

**Rule:** Plan the video as a chain of shots, not a list of scenes. Each link names its outgoing object, incoming object, bridge technique, swap frame S, the attributes aligned at S, and the sound accent. A link with no bridge object is invalid. Fix it in the plan before anything is animated.

**Why it works:** Invisible cuts cannot be added afterward, because they constrain both shots. The last frame of shot N and the first frame of shot N+1 must be designed as one image. Planning the bridge first forces each shot's composition to be built backwards from its exit object and forwards from its entry object. That is what gives the "one continuous movement" feeling. It also enforces Murch's priority: every cut still has to serve emotion and story first, with the visual bridge as the means, not the goal.

**Parameters:**
- **Link record (mandatory fields):** `id, tStart, tEnd, beat, thesis (one idea), inObject, outObject, bridge {technique, startFrame, duration, S, aligned: [position|scale|color|vector|silhouette], accent}`.
- **Shot length:** 1.5–3 s (45–90 frames at 30 fps). Micro-shots 0.5–1 s (15–30 frames) for accents. Bridges live inside the shots: a bridge of D frames takes about D/2 from the end of shot N and D/2 from the start of N+1.
- **Bridge budget:** 8–18 frames typical. Keep total bridge time at 20–35% of runtime. More than that and the video feels like it is always transitioning and never stating anything.
- **Variety:** never use the same technique on two consecutive links. Use a technique at most 2× per 15 s, except the signature move, which may recur every 3rd–4th link as a motif. Alternate fast bridges (whip, scale-through, flood) with soft ones (morph, line, match) to create rhythm.
- **Information rule:** each shot carries one thesis. The bridge object should belong to both theses (a coin that becomes the "growth" dot) so the cut also carries meaning.
- **Section changes** (hook → problem → solution → proof → CTA) use the strongest bridges (dive, set-becomes-object, color flood). Within a section use lighter ones (match, morph).
- **Loop link:** the last shot gets a bridge into frame 0. The final outObject equals the first inObject at the same position, scale and colour, so replay reads as continuous.
- **Hook:** frame 0 is already mid-motion. The first bridge comes at ≤ 1.5 s, because an early transformation is itself the hook.

**Use when / Avoid when:** Always, as step 3 of the direction flow, before the animatic. For a single-shot piece (an under-3 s loop), the chain has one link: last → first.

**Failure → Fix:**
- "Then we cut to the product" (a link without a bridge object). Find a shared attribute: shape (silhouette), colour (flood), container (dive into screen/window/letter) or occluder (pass-through). If none exists, *add* a motivated object to shot N whose job is to become shot N+1.
- The same technique three times in a row (morph, morph, morph) becomes predictable and feels templated. Swap the middle link for a camera-based bridge (dive or oner).
- A bridge object that means nothing (a random circle swooshing). Make the bridge object carry the thesis, or use the brand mother shape.
- Bridges planned, but shot N's layout puts the outObject in a corner. Re-layout so outObject is in the landing zone (x 15–85%, y 25–70%) by S−4.
- The chain reads well on paper but breaks against music. Lock S frames to beats in the animatic before building.

**Verifiable check:** Parse the chain JSON and assert:
1. Every link except the last has a non-null `bridge.technique` and `outObject === next.inObject` or a declared transformation `outObject → next.inObject`.
2. No two consecutive links share a technique.
3. Each `S` is on a beat ±1 frame.
4. Each shot lasts ≤ 90 frames at 30 fps.
5. The sum of bridge durations is 20–35% of the total.
6. The last link has a loop bridge.

**Implementation:**
```ts
type Technique =
  | 'shape-morph' | 'scale-through' | 'dive-into-detail' | 'set-becomes-object' | 'object-as-mask'
  | 'color-flood' | 'foreground-pass' | 'rotation-reveal' | 'shatter-reassemble' | 'continuous-line'
  | 'silhouette-match' | 'virtual-oner' | 'whip-pan-object' | 'split-merge' | 'glyph-portal' | 'defocus-bokeh';

type Link = {
  id: string; from: number; to: number; thesis: string;
  inObject: string; outObject: string;
  bridge?: {technique: Technique; start: number; dur: number; S: number;
            aligned: ('position'|'scale'|'color'|'vector'|'silhouette')[]; accent: 'whoosh'|'impact'|'riser'|'beat'|'click'};
};

export function auditChain(chain: Link[], beats: number[], fps = 30) {
  const errs: string[] = [];
  chain.forEach((l, i) => {
    if (l.to - l.from > 3 * fps) errs.push(`${l.id}: shot > 3 s`);
    if (!l.bridge) { errs.push(`${l.id}: no bridge`); return; }
    if (i > 0 && chain[i - 1].bridge?.technique === l.bridge.technique) errs.push(`${l.id}: repeated technique`);
    if (!beats.some((b) => Math.abs(b - l.bridge!.S) <= 1)) errs.push(`${l.id}: S off-beat`);
  });
  return errs;
}
```

Storyboard notation (example):
```
[1] 0–75   logo circle spins in void            OUT circle   ── shape-morph S=66 (circle → lens), whoosh
[2] 60–135 camera close-up                      OUT lens     ── dive-into-detail S=128, riser→impact
[3] 120–150 white flash becomes phone screen    OUT screen   ── set-becomes-object S=146, click
...
[n] …                                            OUT circle   ── loop: shape-morph into frame 0
```

**Related:** [[mother-shape-morphability]] · [[cut-on-peak-velocity]] · [[bridge-qa-gate]] · all `bridge-*` cards
