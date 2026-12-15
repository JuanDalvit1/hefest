---
id: focal-point-per-beat
layer: 2-visual-language
tags: [hierarchy, staging, attention, focal-point]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [material-m1-choreography, smith-mital-attentional-synchrony, tseng-itti-2009, abrams-christ-2003, illusion-of-life]
---

# One focal point per beat

**Rule:** In every musical beat (and therefore every shot), exactly one element is the focal point: it is the only element that starts a new motion, the most salient element in the frame, and the one the next cut is built from.

**Why it works:** Viewers of edited video show strong *attentional synchrony*: most eyes land on the same spot at the same time, driven mainly by motion and framing. Material's choreography guidance says the same for interfaces: a transition with many shared or path-crossing elements loses its focus. The eye makes about one saccade every 250–350 ms, and saccade latency is about 150–250 ms. Two competing onsets inside one beat (500 ms at 120 BPM) make the eye choose, and half the audience picks the wrong one.

**Parameters:**
- **New onsets:** at most 1 per 250 ms (8 frames @30, 6 @24, 15 @60). A staggered group counts as one onset when it reads as one gestalt (same direction, same easing; see [[entry-order-and-grouping]]).
- **Motion energy share:** the focal element carries ≥ 60% of the frame's total pixel motion while it acts. Secondary elements move at ≤ 30% of its velocity, or not at all.
- **Salience margin:** the focal element wins on at least 2 of these 4: luminance contrast, scale, motion, sharpness. See [[attention-magnets]].
- **Screen occupancy (9:16):** focal ≥ 15% of frame area on a hero beat, and ≥ 5% even on a detail beat. A 9:16 phone frame is small, and anything under about 3% reads as texture.
- **Hand-off:** a new focal starts its motion only once the previous one is ≥ 70% settled, or exactly at the cut.

**Use when / Avoid when:** Always. The one exception is a deliberate "chaos" beat (≤ 0.5 s, e.g. a particle burst), which is legal only when it resolves into one focal within 0.5 s.

**Failure → Fix:**
- Headline, logo and background shape all animate in on the same frame → pick the focal. Delay the others by ≥ 8 frames or make them static, already present when the shot starts.
- Background loops (particles, gradient drift) pull the eye → cap background velocity at ≤ 20% of focal velocity and its luminance contrast at ≤ 1/3 of the focal's.
- Two "hero" objects in one shot → split them into two shots of 0.75–1.5 s each (see [[micro-narrative-structures]]).

**Verifiable check:** Render the shot and compute frame-difference (motion energy) per element mask, or per bounding box from the scene graph. Fail if (a) more than one element starts moving inside any 8-frame window (excluding declared groups), or (b) the declared focal holds < 60% of the summed |Δposition|·area while it is active. In code: every `<Sequence>` should declare `focal: true` on exactly one child, and the linter counts motion onsets per beat.

**Implementation:**
```ts
import {useCurrentFrame, interpolate, Easing} from 'remotion';

// Declare roles explicitly. Only the focal gets a "big" motion.
type Role = 'focal' | 'support' | 'ambient';
const VELOCITY_SCALE: Record<Role, number> = {focal: 1, support: 0.3, ambient: 0.15};

export const useRoleMotion = (role: Role, start: number, dur = 15) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return {t, travel: 200 * VELOCITY_SCALE[role]}; // px of travel scale with role
};
```

**Related:** [[attention-magnets]] · [[secondary-suppression]] · [[eye-trace-across-cuts]] · [[stagger-timing]]
