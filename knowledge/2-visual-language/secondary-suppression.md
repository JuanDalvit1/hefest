---
id: secondary-suppression
layer: 2-visual-language
tags: [hierarchy, depth-of-field, blur, dimming, staging]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [equiluminant-popout, feature-integration-popout, material-m1-choreography, illusion-of-life]
---

# Secondary suppression: dim, blur, shrink, still

**Rule:** Make the focal win by pushing everything else down, not by inflating the focal. On every beat, apply at least two of the four suppressors (dim, blur, desaturate, freeze) to non-focal elements.

**Why it works:** Salience is relative: the visual system reacts to local feature contrast. Inflating the focal (bigger, brighter, more motion) escalates beat after beat until everything shouts. Suppressing the rest keeps one consistent hierarchy at a sustainable intensity. Material's guidance says the same: elements that would distract mid-transition can be hidden and brought back after.

**Parameters:**
| Suppressor | Secondary value | Ambient/background value | Transition time |
|---|---|---|---|
| Dim (opacity or luminance) | 50–70% | 20–40% | 6–10 frames @30 (200–330 ms) |
| Blur (Gaussian, px at 1080 wide) | 4–8 px | 10–24 px | 6–12 frames |
| Desaturate | −40 to −60% chroma | −70 to −100% | 6–10 frames |
| Scale vs focal | ≤ 0.6× | ≤ 0.4× | — |
| Velocity vs focal | ≤ 0.3× | ≤ 0.15× | — |
- In 3D, use real depth of field: focal plane on the focal, aperture tuned so that elements ≥ 1 focal-depth away get a circle of confusion of ≥ 6 px at 1080 wide.
- Refocus pulls (rack focus) take 8–15 frames, ease-in-out, and are themselves a beat event. Count them as the focal motion of that beat.
- Restore suppressed elements only when they become focal, never "all at once at the end".

**Use when / Avoid when:** Use it on any beat with ≥ 2 visible elements. Avoid blurring text the viewer must still read (dim it ≥ 60% instead). Avoid blur > 24 px on 9:16 mobile: after platform compression it turns into banding mush.

**Failure → Fix:**
- Everything is at 100% and the focal is "made bigger" each beat → scale stops being meaningful. Lock focal scale steps to 3 sizes and suppress the others instead.
- Dimming only by opacity over a busy background lets background detail show through → dim with a dark/light scrim at 30–50% over the secondary, or blur as well.
- Blur animates on the same frame the focal appears → start suppression 2–4 frames before the focal onset, so the onset lands on a calm field.

**Verifiable check:** Compute RMS local contrast (luminance standard deviation in a 32 px window) for the focal box vs each secondary box. Pass if focal/secondary ≥ 1.8 on frames where the focal is active. Static check: every non-focal layer in an active beat has an opacity ≤ 0.7, a blur ≥ 4, or a saturation ≤ 0.6.

**Implementation:**
```ts
import {useCurrentFrame, interpolate} from 'remotion';

export const useSuppress = (active: boolean, switchAt: number) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [switchAt - 3, switchAt + 6], active ? [1, 0] : [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }); // k = 1 → fully suppressed (starts 3 frames before the focal onset)
  return {
    opacity: 1 - 0.4 * k,
    filter: `blur(${6 * k}px) saturate(${1 - 0.5 * k})`,
  };
};
```

**Related:** [[focal-point-per-beat]] · [[attention-magnets]] · [[luminance-contrast-in-motion]]
