---
id: attention-magnets
layer: 2-visual-language
tags: [attention, salience, eye-tracking, hierarchy]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [abrams-christ-2003, lin-franconeri-enns-looming, feature-integration-popout, equiluminant-popout, von-restorff, tseng-itti-2009, smith-mital-attentional-synchrony]
---

# Attention magnets: what pulls the eye, ranked

**Rule:** To make something the focal point, use the strongest magnet that fits the beat: motion onset or looming first, then a luminance onset or contrast, then scale, then sharpness and isolation. Hue alone is the weakest and is never the only cue.

**Why it works:** Perception research gives a usable order.
- **Motion onset** captures attention automatically. It is the moment something starts to move, not ongoing motion (Abrams & Christ 2003, replicated 2018).
- **Looming** gets priority over receding motion and plain onsets, and is strongest when it comes from the periphery on a collision course (Lin, Franconeri & Enns 2008; von Mühlenen & Lleras 2007).
- **Single-feature pop-out** (color, size, orientation, motion) works pre-attentively. A pure hue change on an equiluminant background does not pop out, though; a small luminance change was needed.
- **Center bias:** in fast-cut video (MTV-style, a cut every 2–4 s), gaze goes to the frame center at every scene onset.
- **Isolation (von Restorff):** the one item that differs from a uniform set is noticed and remembered.

**Parameters (strongest → weakest, with working values):**
1. **Motion onset:** the focal goes from 0 to ≥ 2% of frame height per frame within 3 frames. Everything else is static or already in steady motion.
2. **Looming:** scale 0.6 → 1.0 (or 1.0 → 1.15 push) over 6–12 frames, toward the lens or frame center. In 3D, a dolly toward the object.
3. **Luminance onset/contrast:** the focal differs from its local background by ΔL* ≥ 40 (OKLab L ≥ 0.4). Support elements stay ≤ 20.
4. **Scale:** focal ≥ 2× the area of the next-largest element. For type, ≥ 1.6× the font size of the support text.
5. **Sharpness/isolation:** focal sharp, everything else blurred 4–12 px or dimmed (see [[secondary-suppression]]). Keep ≥ 8% of frame width of empty space around the focal.
6. **Hue:** an accent hue only on top of a luminance difference ≥ 20 L*. See [[accent-and-palette-evolution]].
- **Position:** place the focal within the central 50% of the frame at shot onset. Center bias is strongest right after a cut.
- **Timing:** assume the eye arrives 200–300 ms (6–9 frames @30) after the magnet fires. Text the viewer must read has to be legible from that moment.

**Use when / Avoid when:** Use magnets to direct attention. Avoid stacking magnets 1+2+3 on a secondary element. Avoid looming on small UI details: it signals "important/urgent" and spends the viewer's alarm.

**Failure → Fix:**
- Focal "pops" only through hue (e.g. red word on a mid-gray of the same lightness) → add ≥ 20 L* of luminance difference, or a weight/scale change.
- A secondary element starts moving after the focal and steals the eye (a late motion onset is a magnet too) → start secondary motion before the focal, or not at all.
- Focal enters from an edge on a hook frame → put it near center at frame 0, or loom it in from the periphery (looming from the periphery works).

**Verifiable check:** Run a saliency proxy on the frames at onset + 6 and onset + 12: a weighted sum of a per-pixel luminance-contrast map and a frame-difference map. Fail if the global maximum does not fall inside the focal's bounding box on ≥ 80% of sampled frames. Grayscale test: convert to grayscale, and the focal must still be the most contrasted element.

**Implementation:**
```ts
import {useCurrentFrame, interpolate, Easing} from 'remotion';

// Looming entrance: strongest non-cut magnet
export const useLoom = (start: number, frames = 9) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + frames], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 0.9, 0.3, 1),
  });
  return {transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 3)};
};
```

**Related:** [[focal-point-per-beat]] · [[secondary-suppression]] · [[luminance-contrast-in-motion]] · [[eye-trace-across-cuts]]
