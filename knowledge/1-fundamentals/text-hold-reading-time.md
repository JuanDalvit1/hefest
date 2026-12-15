---
id: text-hold-reading-time
layer: 1-fundamentals
tags: [timing, typography, legibility, holds]
applies_to: [type, 2d, ui]
confidence: high
sources: [brysbaert-2019, netflix-ttsg-english, netflix-ttsg-general, bbc-subtitles, smooth-pursuit]
---

# Holds and reading time for on-screen text

> **Canon override:** where this card disagrees with [Canon C1 — text reading hold](../CANON.md#c1--text-reading-hold), the canon wins.

**Rule:** Every text block must be fully legible (entrance finished, static or slow) for at least
`max(0.83 s, 0.4 s + 0.3 s × words, chars / 15)` and never at a rate above 17 characters per second; text that must be read while
moving travels less than one frame-height per second.

**Why it works:** Adult silent reading of non-fiction averages ~238 words/min (≈ 4 words/s; Brysbaert 2019 meta-
analysis of 190 studies). On-screen text competes with motion and image, so subtitle standards are slower: Netflix
caps adult English subtitles at 20 chars/s (17 for children) with a 5/6 s minimum and 7 s maximum per event; BBC
guidance is around 160–180 words/min. The ~0.4 s offset covers the saccade to the text plus first fixation
(~200–250 ms each). Smooth pursuit eye tracking is reliable up to roughly 30°/s; a phone at ~30 cm spans ~25° of
visual angle vertically, so ~1 screen-height/s is the limit for reading moving text.

**Parameters:**
- Speed: design at 3 words/s (180 wpm) for social, 2.5 words/s for dense/technical text or non-native audiences;
  never faster than 4 words/s (raw silent reading). Character cap: 17 cps (social, competing visuals), 20 cps absolute.
- Hold formula (seconds of *legible* time, after entrance completes): `0.4 + words / 3`, min 0.83 s.
  - 1 word: 0.83 s = 25 f @30 / 20 f @24. 3 words: 1.4 s = 42 f. 6 words: 2.4 s = 72 f.
- Implication for ≤ 3 s shots: max ~7 words per shot; > 7 words → split across shots or use kinetic word-by-word.
- Word-by-word kinetic type: each word visible ≥ 8 f @30 (≈ 270 ms) before the next word replaces it; if words
  accumulate (stay on screen), stagger 5–8 f per word.
- Brand/logo lockups and CTAs: ≥ 1.5 s legible (45 f @30); CTA in final shot ≥ 2 s.
- Moving text: velocity ≤ 3.3% of frame height per frame @30 while it must be read; scale change ≤ 10% during
  the read window.
- Entrance does not count toward the hold. Exit starts only after the hold.

**Use when / Avoid when:** Any text meant to be read. Exempt: texture/background type, glitch flashes explicitly
tagged `decorative` (still keep ≥ 2 f so they register).

**Failure → Fix:**
- Text animates in for 15 f, sits 10 f, leaves → legible time 0.33 s; extend hold to formula or cut words.
- Words-per-shot exceeds the shot length → rewrite copy shorter (Hefest owns copy length) before slowing the edit.
- Text drifting fast during its hold (camera push) → reduce drift to ≤ 1% of frame height per 10 f.

**Verifiable check:** For each text layer, find frames where opacity ≥ 0.95, scale within ±3% of final, and velocity
below threshold; count consecutive frames = legibleFrames. FAIL if `legibleFrames < fps × max(0.83, 0.4 + words/3)`
or if `chars / (legibleFrames/fps) > 17`.

**Implementation:**
```ts
export const readingHoldFrames = (text: string, fps = 30, wps = 3) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.replace(/\s+/g, ' ').trim().length;
  const byWords = 0.4 + words / wps;
  const byChars = chars / 17;
  return Math.ceil(Math.max(0.83, byWords, byChars) * fps);
};
// usage: const holdEnd = entranceEnd + readingHoldFrames('Build it in minutes', fps);
```

**Related:** [[duration-by-size-distance-importance]] [[principle-staging]] [[timing-vs-spacing]]
