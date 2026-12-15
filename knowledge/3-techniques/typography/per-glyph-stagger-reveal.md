---
id: per-glyph-stagger-reveal
layer: 3-techniques
tags: [kinetic-type, stagger, mask-reveal, split-text, typography]
applies_to: [type]
confidence: high
sources: [remotion-layout-utils, material-motion, som-kinetic-type, hefest-doctrine]
---

# Per-glyph / per-word masked stagger reveal

**Rule:** Reveal display copy by word (default) or by glyph (≤ 12 characters), rising from behind a line mask with ease-out and a 1–3 f stagger. The full reveal finishes within 12–18 f so the reading hold can start. Keyword emphasis comes from one contrasting treatment (weight, color, or scale), not from extra motion on every word.

**Why it works:** Masked rise keeps the baseline stable: letters emerge from an invisible floor, which reads as crafted. Unmasked fades read as a dissolve. Word-level staggering follows reading order, so the animation leads the eye at roughly reading pace.

**Parameters:**
- Unit: words for phrases; glyphs for 1–2 words of hero text; lines for > 8 words.
- Stagger: glyphs 1–2 f, words 2–4 f, lines 4–6 f. Total stagger ≤ 12 f.
- Per-unit move: translateY from 100–110% of the line height to 0 (masked by `overflow:hidden` on the line). 10–14 f with `(0.16,1,0.3,1)`. Optional rotate 4–8° settling to 0 for energy.
- Mask line-box padding: 0.1–0.2 em, so descenders and accents aren't clipped.
- Emphasis: the key word arrives last or with a 1.05→1 scale settle, in the accent color. Only 1 emphasized word per line.
- Exit: reverse direction (up and out) with ease-in over 6–8 f, a stagger of 1 f, and all units gone within 10 f.
- Fit: measure with `@remotion/layout-utils` (`measureText`, `fitText`) so the line fills the safe width (80–88% of the frame width on 9:16) at the chosen font.

**Use when / Avoid when:** Use for hooks, titles, claims and CTAs. Avoid glyph-level stagger on long sentences (it is slow and illegible during the reveal). Avoid it for numbers that must be read precisely ([[animated-counters]]).

**Failure → Fix:**
- Letters fade in one by one at 3 f each over 40 chars (120 f) → switch to word units at 2 f.
- Descenders clipped by the mask → add mask padding of 0.15 em.
- Text wobbles because font-size is animated → animate transforms only.
- Font not loaded at the first frame (FOUT on render) → load it with `@remotion/google-fonts` or `loadFont` and `delayRender` until it is ready.

**Verifiable check:**
- Code: `revealEnd − firstStart ≤ 18 f`. The hold after `revealEnd` satisfies [[fail-text-exits-before-read]].
- Frames: no glyph is clipped in the resolved frame (OCR string equals the source string).

**Implementation:**
```tsx
import { interpolate, Easing, useCurrentFrame } from 'remotion';
export const RevealWords: React.FC<{ text: string; start?: number }> = ({ text, start = 0 }) => {
  const f = useCurrentFrame() - start;
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em', fontSize: 110, fontWeight: 800, lineHeight: 1.05 }}>
    {text.split(' ').map((w, i) => {
      const t = interpolate(f - i * 3, [0, 12], [0, 1], { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return <span key={i} style={{ overflow: 'hidden', display: 'inline-block', padding: '0.15em 0', margin: '-0.15em 0' }}>
        <span style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 110}%) rotate(${(1 - t) * 6}deg)` }}>{w}</span>
      </span>;
    })}
  </div>;
};
```

**Related:** [[fail-text-exits-before-read]] [[extruded-3d-type]] [[kinetic-logo-reveal]]
