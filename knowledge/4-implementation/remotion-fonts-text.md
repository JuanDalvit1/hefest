---
id: remotion-fonts-text
layer: 4-implementation
tags: [remotion, fonts, typography, kinetic-type, measuring]
applies_to: [type, ui, logo]
confidence: high
sources: [remotion-skill, hyperframes-skill]
---

# Remotion: fonts that are loaded before frame 0 and text that fits

**Rule:** Load every font through `@remotion/google-fonts/<Family>` or `@remotion/fonts` `loadFont()` (both block rendering until ready), load only the weights/subsets used, and size kinetic text by measurement — never by trial.

**Why it works:** A frame captured before the webfont resolves renders in the fallback font, so the first frames of a shot "jump" when the real font arrives — one of the most common "cheap" tells. Remotion's loaders hold a `delayRender` until the font is available.

**Parameters:**
- Google: `loadFont('normal', {weights: ['400','700'], subsets: ['latin']})` — each extra weight is a network fetch per render worker.
- Local: put `.woff2` in `public/`, `loadFont({family, url: staticFile('X.woff2'), weight: '700'})`, one call per weight, same family name.
- Variable fonts: animate `fontVariationSettings` / `fontWeight` with `interpolate(..., {outputType: 'font-weight'})` (v4.0.526) for weight-morph kinetic type.
- Fit: `fitText({text, withinWidth, fontFamily, fontWeight})` / `measureText()` from `@remotion/layout-utils` to compute font size; call after the font is loaded.
- Social 9:16 sizes (from layer 6 delivery specs): headline 4–9 % of frame height (77–173 px at 1920), never below ~28 px for anything meant to be read; ≤ ~5 English words per line for claims.
- Text transforms on spans need `display: inline-block`.
- Per-word reveals: stagger 2 f @30 (≈67 ms); per-letter 1 f (33 ms) for names.

**Use when / Avoid when:** Always. Avoid relying on system fonts (render machines differ — Lambda/Docker have almost none) and avoid `@import` from CSS (not awaited by the renderer).

**Failure → Fix:**
- First frames in Times/Arial → use the loaders (they block); remove CSS `@import url(fonts.googleapis…)`.
- Text overflows on long variants → `fitText` with `withinWidth` = safe-area width (e.g. 1080 − 2·120 px).
- Kerning jitter during scale animation → animate `scale` on a wrapper (GPU-composited) instead of `fontSize`; keep `fontSize` constant.
- Blurry text after `scale` > 1 → set the base size at the largest scale used and animate *down* (scale ≤ 1).

**Verifiable check:** Render frame 0 and frame 1 of every text shot: identical glyph shapes (fallback-font swap = fail). Grep for `fonts.googleapis.com` in CSS → zero. Every text node's measured width ≤ safe-area width.

**Implementation:**
```tsx
import {loadFont} from '@remotion/google-fonts/Inter';
import {fitText} from '@remotion/layout-utils';
import {AbsoluteFill} from 'remotion';

const {fontFamily} = loadFont('normal', {weights: ['400', '800'], subsets: ['latin']});

export const Headline: React.FC<{text: string}> = ({text}) => {
  const {fontSize} = fitText({text, withinWidth: 1080 - 240, fontFamily, fontWeight: '800'});
  const size = Math.min(fontSize, 160); // cap at ~8% of 1920
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily, fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', lineHeight: 1}}>{text}</div>
    </AbsoluteFill>
  );
};
```

**Related:** [[remotion-render-social]] [[remotion-frame-driven-animation]] [[hyperframes-timeline-seek]]
