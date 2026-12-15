---
id: cta-placement-timing
layer: 6-process-critique
tags: [conversion, cta, timing]
applies_to: [2d, 3d, type, ui]
confidence: medium   # "CTA at the close" and "brand early" are official guidance; exact durations are practice
sources: [tiktok-creative-codes, google-abcd, meta-toluna-2025, tiktok-ads-infeed-specs, meta-reels-safe-zone]
---

# CTA placement, timing and duration

**Rule:** Give one CTA, phrased as a verb + concrete benefit, shown after the payoff (≥ 85 % of runtime) for 1.5–3 s inside the critical safe zone; for pieces > 15 s add one soft mid-roll CTA cue (≤ 1 s, no blocking) right after the first payoff.

**Why it works:** TikTok's Creative Codes structure is hook → body → close with a strong CTA; Google ABCD's "D" (Direct) says ask explicitly. A CTA before the payoff asks for action before value is delivered and triggers swipes; after the payoff it rides the peak (see [[payoff-timing-peak-end]]). Paid placements already overlay a platform CTA button in the bottom UI band, so the in-video CTA must not sit there or duplicate it awkwardly.

**Parameters:**
- One action per piece: follow | save | comment-keyword | link/shop | buy. Two CTAs halve clarity.
- Copy: ≤ 5 words, verb first, benefit second ("Save this for your next pitch", "Get the template — link in bio"). Avoid "Learn more" alone.
- Timing: start at ≥ 0.85 × duration *and* ≥ 0.5 s after payoff impact. Duration on screen 1.5–3 s (45–90 frames @30). Reading time rule: ≥ 0.3 s + 0.33 s/word.
- Mid-roll soft cue (pieces > 15 s): icon/word ≤ 1 s, ≤ 8 % of frame area, non-occluding.
- Position: inside critical safe zone, ideally the upper-middle band y = 700–1100 px on 1080×1920 (above TikTok/Reels/Shorts bottom UI, away from right icon rail).
- Motion: CTA enters with the hero object (object-reuse: the product becomes the button/arrow), not as a new slab. One attention pulse (scale 1.0→1.06→1.0 over 12 frames) max twice.
- Organic "save/share" CTAs: tie to utility ("Save for later", "Send to someone who…") — sends and saves are among signals Instagram says it weights (Mosseri, Jan 2025, secondary).
- Platform-native CTAs (paid): leave the bottom 35 % clean; the platform button appears there.

**Use when / Avoid when:** Every conversion piece. Pure loop/awareness pieces: replace with an in-loop brand moment + caption CTA (text in post caption, not on video).

**Failure → Fix:**
- CTA in the first 3 s ("Follow for more!") → move after payoff.
- CTA inside the bottom 480–672 px → raise to y ≤ 1248 (critical zone).
- CTA on screen 0.5 s → extend to ≥ 1.5 s or shorten copy.
- Generic CTA → name the benefit.
- Stacked CTAs (follow + like + link) → keep one.

**Verifiable check:** Exactly one beat with role `cta` (plus ≤ 1 `cta-soft`); `cta.startFrame ≥ 0.85·dur` and `≥ payoff.startFrame + 15`; `cta.endFrame − cta.startFrame ∈ [45, 90]` @30; word count ≤ 5 and first token in a verb list; bbox inside critical safe zone ([[safe-zones-9x16]]).

**Implementation:**
```ts
const VERBS = ['get','save','follow','send','shop','try','start','download','join','comment','grab','see'];
export const checkCTA = (cta: {startFrame: number; endFrame: number; text: string}, payoffStart: number, dur: number, fps = 30) => {
  const words = cta.text.trim().split(/\s+/);
  const hold = (cta.endFrame - cta.startFrame) / fps;
  return cta.startFrame >= 0.85 * dur && cta.startFrame >= payoffStart + 0.5 * fps &&
    hold >= Math.max(1.5, 0.3 + 0.33 * words.length) && hold <= 3 &&
    words.length <= 5 && VERBS.includes(words[0].toLowerCase());
};
```

**Related:** [[end-card-conversion]] [[value-prop-in-motion]] [[safe-zones-9x16]] [[payoff-timing-peak-end]]
