---
id: fail-generic-transitions
layer: 6-process-critique
tags: [failure, transitions, cuts, continuity, object-reuse]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [hefest-doctrine, murch-blink, smith-atocc, remotion-docs]
---

# Failure: generic transitions (crossfade, slide, template wipe, stock zoom)

> **Canon override:** where this card disagrees with [Canon C2 — bridge alignment tolerances](../../CANON.md#c2--bridge-alignment-tolerances-across-a-cut), the canon wins.

**Rule:** No transition may be content-agnostic. Every cut is carried by an object or set from the outgoing shot (morph, scale-through, mask, color flood, foreground wipe, silhouette match, continuous camera), aligned and cut at peak speed. Library presentations such as `fade()`, `slide()` and `wipe()` from `@remotion/transitions` are banned as the main bridge. They may appear only as a sub-3-frame helper underneath an object-driven bridge.

**Why it works:** A crossfade shows two unrelated images at once, so the viewer sees the seam. Slides and wipes advertise "next slide". When something already being watched carries the change (attention is locked on a moving object and the eye follows its vector), the change goes unnoticed. This is the basis of continuity editing and of match cuts.

**Parameters:**
- Bridge alignment: centroid drift ≤ 2% of the diagonal, scale ratio 0.90–1.10, bridge color ΔE ≤ 5 (WARN band in Canon C2) (see [[per-cut-audit-procedure]]).
- Cut timing: at the bridge's peak speed ±2 f, with motion blur at 180°.
- Bridge duration: the morph, flood or scale-through spans 6–15 f (200–500 ms). Under 6 f it pops. Over 15 f it reads as a separate shot.
- Color flood: the expanding shape covers the frame within 8–12 f with an ease-in (accelerating). The fill color equals the next shot's background exactly.
- Foreground wipe: the occluder covers ≥ 100% of the frame for 1–3 f. Its speed is ≥ 60 px/f, and it is blurred.
- Sound: a whoosh or impact whose transient sits within ±2 f of the cut frame.

**Use when / Avoid when:** Use this on every cut. A crossfade is acceptable only between two frames that are already near-identical (diff < 12/255), for example a texture swap on the same object.

**Failure → Fix (by symptom):**
- Crossfade between scenes → find the shape shared by both scenes, or create one (a circle in A becomes the lens in B). Morph or scale-through it.
- Slide-left to the next card → the card itself flies forward and its color floods into the next background.
- Flash-to-white to hide a cut → a flash is allowed only if it is motivated (a light source in frame, or a lens flare from the object) and its color matches the next shot.
- Zoom-in transition into nothing → zoom *into a detail* (the "o" of a word, a screen, a pupil) that becomes the next world.
- Hard cut with mismatched vectors → re-block the incoming motion to continue the outgoing direction and speed.

**Verifiable check:**
- Code: grep for `@remotion/transitions` presentations (`fade`, `slide`, `wipe`, `flip`, `clockWipe`) used without an accompanying bridge object. Each `shotlist` cut must name a bridge technique from the catalog.
- Frames: for frames c−3…c+3, full-frame diff stays < 12/255 per frame except the planned flood or whip frames. A frame in which two unrelated scenes blend (a double image) means a crossfade → fail.

**Implementation:**
```tsx
// color-flood bridge: outgoing button grows until its fill becomes next background
const f = useCurrentFrame();
const r = interpolate(f, [cut - 10, cut], [60, 1300], { easing: Easing.in(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
<svg viewBox="0 0 1080 1920"><circle cx={btn.x} cy={btn.y} r={r} fill={NEXT_BG} /></svg>
// next <Sequence from={cut}> starts with background === NEXT_BG and its first element emerging from (btn.x, btn.y)
```

**Related:** [[per-cut-audit-procedure]] [[shape-morphing]] [[rubric-structure-criteria]]
