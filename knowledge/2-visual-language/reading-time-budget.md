---
id: reading-time-budget
layer: 2-visual-language
tags: [kinetic-type, reading-speed, legibility, words-per-shot]
applies_to: [type]
confidence: high
sources: [brysbaert-2019, netflix-ttsg, bbc-subtitles, tiktok-creative-best-practices, rsvp-comprehension]
---

# Reading-time budget: hold time and max words per shot

> **Canon override:** where this card disagrees with [Canon C1 — text reading hold](../CANON.md#c1--text-reading-hold), the canon wins.

**Rule:** Text must sit fully legible and still for `hold ≥ max(0.83 s, 0.4 s + 0.3 s × words, chars / 15)` (no VO), counted from the moment it is settled, not from when it starts to reveal. If the shot can't give that hold, split the sentence across shots. Never stretch the shot past 3 s.

**Why it works:**
- **Silent reading:** adults average about 238 wpm for non-fiction (≈ 4 words/s, 250 ms/word), across 190 studies (Brysbaert 2019). That rate is for static pages with no competing motion.
- **Broadcast subtitles:** these target 160–180 wpm (≈ 0.33–0.375 s/word) because the viewer also watches the picture.
- **Minimum display:** Netflix sets a floor of 5/6 s (20 frames @24, 25 @29.97) per subtitle event, with a 7 s maximum.
- **Overhead:** add ~0.3–0.4 s on top of the per-word rate for the saccade to the text (~200 ms) and for re-orienting after a reveal.
- **Faster formats:** RSVP (one word at a time) can be read faster, but literal and inferential comprehension drop at high rates, and readers cannot look back.

**Conflict to note:** TikTok's ad guidance recommends "5–10 words per second" of on-screen text. That exceeds reading research by 1.5–2.5×, and only works when the text duplicates the voice-over (the ear carries the meaning, the text confirms it). Hefest uses TikTok's rate only for VO-synced captions, never for text that must be read on its own.

**Parameters:**
| Words | Min hold (no VO) | @30 fps | Fits in a 3 s shot with a 0.4 s reveal + 0.2 s exit? |
|---|---|---|---|
| 1 | 0.83 s | 25 f | yes |
| 2 | 1.0 s | 30 f | yes |
| 3 | 1.3 s | 39 f | yes |
| 4 | 1.6 s | 48 f | yes |
| 5 | 1.9 s | 57 f | yes (tight) |
| 6 | 2.2 s | 66 f | only with a 3 s shot and a ≤ 0.3 s reveal |
| 7+ | ≥ 2.5 s | ≥ 75 f | no → split |
- **Default max words per shot:** 4 (hero beats 1–3; a 0.5–1 s micro-shot holds 1 word).
- **With VO, text = transcript:** words appear synced to speech. The line holds until the last word is spoken + 0.3 s. The rate may reach the VO rate (2.5–3.5 words/s).
- **Numbers/long words:** count a number with > 3 digits or a word > 10 chars as 2 words.
- **Lines per shot:** ≤ 2. Characters per line: ≤ 16 at headline sizes (see [[type-size-safe-zones-916]]).

**Use when / Avoid when:** Apply to every text layer. Decorative text that need not be read (textures, background type) is exempt, but must be suppressed (see [[secondary-suppression]]) so the viewer doesn't try to read it.

**Failure → Fix:**
- 9-word sentence in a 2.5 s shot → split it into "hook phrase (3)" + "payoff phrase (4–6)" across two shots, with a bridge (see [[micro-narrative-structures]]).
- Hold measured from reveal start → a per-char reveal eats 0.6 s of the budget. Measure from the settle frame, or switch to a mask reveal (≤ 0.3 s).
- Text exits on the beat right after settling → move the exit to the next beat, or cut words.

**Verifiable check:** For each text layer, compute `settleFrame` (last frame with any transform/opacity change before the hold) and `exitStart`. Fail if (exitStart − settleFrame)/fps < max(0.83, 0.4 + 0.3·wordCount), unless `vo: true` and the line ends ≥ 0.3 s after the VO word timestamps. Also fail if wordCount > 6 in any shot.

**Implementation:**
```ts
export const wordCost = (w: string) => (/\d{4,}/.test(w) || w.length > 10 ? 2 : 1);
export const minHoldSec = (text: string) => {
  const words = text.trim().split(/\s+/).reduce((s, w) => s + wordCost(w), 0);
  return Math.max(5 / 6, 0.4 + 0.3 * words);
};
export const minHoldFrames = (text: string, fps: number) => Math.ceil(minHoldSec(text) * fps);

// Split a sentence into shot-sized chunks of <= maxWords
export const chunk = (text: string, maxWords = 4) => {
  const w = text.trim().split(/\s+/);
  const out: string[] = [];
  for (let i = 0; i < w.length; i += maxWords) out.push(w.slice(i, i + maxWords).join(' '));
  return out; // then rebalance so no chunk is a lone article/preposition
};
```

**Related:** [[text-reveal-methods]] · [[type-size-safe-zones-916]] · [[emphasis-words]] · [[micro-narrative-structures]]
