---
id: color-as-transition
layer: 2-visual-language
tags: [color, transition, flood, flash, continuity, photosensitivity]
applies_to: [2d, 3d, type]
confidence: medium
sources: [wcag-flash, smith-henderson-2008, equiluminant-popout, sfx-editing-practice]
---

# Color as a transition device: flood, match, flash

**Rule:** Use color to bridge cuts in three ways. (1) **Flood:** an object of the outgoing shot expands until its color is the incoming background. (2) **Match:** the dominant color at the bridge position is the same on both sides of the cut. (3) **Flash:** a 1–3 frame luminance spike hides the swap. Floods and matches must be exact (ΔE ≤ 3). Flashes obey the photosensitivity limit of ≤ 3 per second.

**Why it works:** A cut is noticed when something changes that the eye was looking at. If the region under the gaze keeps its color, and ideally its shape and motion, the change goes unnoticed, the same mechanism as edit blindness for continuity cuts. A flood turns the cut into a state change of one object, which is the doctrine's "inundação de cor" (color flood) bridge. A short flash masks the frame swap the way a blink does (Murch), but bright flashes carry a photosensitive-seizure risk: WCAG 2.3.1 forbids more than 3 general or red flashes in any 1-second period.

**Parameters (@30 fps):**
- **Flood:**
  - The expanding shape (ideally the mother-shape, see [[mother-shape]]) goes from its size to full coverage in 6–12 f, ease-in (accelerating). The cut happens on the first fully covered frame.
  - Flood color = incoming background color, ΔE2000 ≤ 3.
  - Incoming content starts animating ≤ 2 f after the cut, so the color "becomes" a scene.
- **Color match cut:** the mean color of the bridge region (the focal box) at cut−1 vs cut+1 must have ΔE2000 ≤ 8, and the lightness difference ΔL* ≤ 10.
- **Flash:**
  - White or accent flash peaking for 1–2 f with a 3–6 f decay. The swap happens on the peak frame.
  - ≤ 3 flashes in any 30-frame window, and never a saturated-red full-frame flash.
  - Flashes covering > 25% of the frame count toward the limit.
- **Hue continuity through an act:** consecutive shots keep dominant hue within 30° (see [[accent-and-palette-evolution]]).
- **Sound:** a flood pairs with a swell or whoosh (peak at full coverage), a flash with an impact transient at the peak frame (see [[sound-accents-and-audio-bridges]]).

**Use when / Avoid when:** Use a flood for act changes and scale-throughs. Use a match on every cut where shape matching isn't possible. Use a flash sparingly, for impacts on drops. Avoid strobing on every beat of a fast track (every-beat flashes exceed 3/s above 180 BPM, and every-1/2-beat flashes exceed it above 90 BPM; even 2/s is aggressive), and avoid generic crossfades, which the doctrine forbids.

**Failure → Fix:**
- The flood color is close to, but not equal to, the next background → the cut is visible as a color pop. Sample the next background and use it exactly.
- The flood expands linearly and the cut lands mid-expansion → ease in, and cut on the first frame of 100% coverage.
- Beat-synced white flashes at 4/s → reduce to ≤ 3 in any 1-s window, or replace alternate flashes with scale punches.

**Verifiable check:** At each cut tagged `flood`, compute ΔE2000 between frame cut−1 (fully covered) and the background of cut+1: ≤ 3. For `match` cuts, the focal-box mean ΔE ≤ 8. Flash detector: frame-to-frame relative luminance change ≥ 10% over > 25% of the frame area counts as a transition. A flash is a pair of opposing transitions, and there must be ≤ 3 flashes per 1-s sliding window. Also run a Harding-style check before delivery.

**Implementation:**
```ts
import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';

// Circle flood from an anchor point; covers the frame at `start + dur`.
export const Flood: React.FC<{start: number; dur?: number; color: string; cx: number; cy: number}> =
  ({start, dur = 9, color, cx, cy}) => {
    const f = useCurrentFrame();
    const maxR = Math.hypot(Math.max(cx, 1080 - cx), Math.max(cy, 1920 - cy));
    const r = interpolate(f, [start, start + dur], [0, maxR], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic),
    });
    return <AbsoluteFill style={{background: color, clipPath: `circle(${r}px at ${cx}px ${cy}px)`}} />;
  };
// Cut to the next <Sequence> at frame start + dur; its background must be exactly `color`.
```

**Related:** [[eye-trace-across-cuts]] · [[mother-shape]] · [[accent-and-palette-evolution]] · [[sound-accents-and-audio-bridges]] · [[luminance-contrast-in-motion]]
