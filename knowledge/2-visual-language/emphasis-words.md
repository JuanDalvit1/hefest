---
id: emphasis-words
layer: 2-visual-language
tags: [kinetic-type, emphasis, hierarchy, accent, audio-sync]
applies_to: [type]
confidence: medium
sources: [von-restorff, feature-integration-popout, equiluminant-popout, tiktok-creative-best-practices]
---

# Emphasis words: one per line, landed on the accent

**Rule:** At most one emphasized word per shot (or one per line in a 2-line shot). The emphasized word is the one that carries the message (the number, the verb, the benefit). It differs from its neighbours by ≥ 2 visual dimensions and lands on a musical accent.

**Why it works:** Isolation makes an item more noticeable and more memorable (von Restorff), but only while it is rare: two emphasized words in a 4-word line split the eye (see [[focal-point-per-beat]]). Pop-out from one feature is pre-attentive, but a pure hue change without luminance difference does not pop out reliably. So emphasis needs color *plus* weight, scale or motion.

**Parameters:**
- **Ratio:** 1 emphasized word per 3–7 words, never > 1 per line.
- **Dimensions (pick ≥ 2):**
  - Scale: 1.25–1.6× neighbours (hero: 2–3× on its own line).
  - Weight: +200 to +400 `wght` (e.g. 500 → 800).
  - Accent color: the piece's single accent, with luminance ΔL* ≥ 20 vs the neighbour text color.
  - Timing: arrives 2–4 frames after its line, or exactly on the next beat/accent.
  - Decoration: an underline/marker drawn under it in 8–12 f, or a box fill wiping in 6–10 f.
- **Audio sync:** the word's settle frame = the accent's transient frame (or 1 frame before; see [[cut-on-beat-sync-tolerance]]).
- **Emphasis motion:** a single scale punch of 1.0 → 1.08–1.15 → 1.0 over 6–9 frames. Never a loop or a wiggle during the reading hold.
- **Which word:** priority goes to numbers/claims ("3×", "free", "48 h") > verbs of benefit > the product name. Never articles or connectives.

**Use when / Avoid when:** Use on every line that carries a claim. Avoid emphasis on CTA lines whose whole shape is already the focal (the CTA button is the emphasis), and avoid underlines + color + scale + punch all on the same word (pick 2–3).

**Failure → Fix:**
- Three words in accent color across one line → keep the accent on the key word only, and set the others back to base color.
- Emphasis by hue only (orange on red-brown) → add +300 weight, or move the word onto its own line at 1.5×.
- The emphasis punch lands between beats → retime it to the accent frame. If no accent exists in that window, use the next downbeat.

**Verifiable check:** Parse text spans: count spans with `emphasis: true` per shot ≤ 1 (≤ 1 per line). For each emphasized span, compute differences vs base text: scale ratio, weight delta, ΔL*. Fail if fewer than 2 exceed thresholds (1.25×, +200, 20). Audio: |settleFrame − nearestAccentFrame| ≤ 1 frame.

**Implementation:**
```ts
import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';

export const Emph: React.FC<{word: string; accentFrame: number; color: string}> = ({word, accentFrame, color}) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [accentFrame - 1, accentFrame + 3, accentFrame + 8], [1, 1.12, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <span style={{display: 'inline-block', color, fontVariationSettings: `'wght' 820`,
      fontSize: '1.35em', transform: `scale(${punch})`}}>{word}</span>
  );
};
```

**Related:** [[text-reveal-methods]] · [[accent-and-palette-evolution]] · [[cut-on-beat-sync-tolerance]]
