---
id: hook-first-3s-promise
layer: 6-process-critique
tags: [hook, retention, value-proposition, branding]
applies_to: [2d, 3d, type, ui]
confidence: medium   # consistent direction across Facebook, TikTok, Meta/Toluna, Google/Kantar; all platform-funded and mostly correlational
sources: [facebook-iq-3s, tiktok-creative-codes, tiktok-7-top-tips, meta-toluna-2025, google-abcd]
---

# The promise lands in the first 3 seconds

**Rule:** By 3.0 s (frame 90 @30 fps) the viewer must know *what this is about and why to keep watching*: the topic/product and the promised payoff (a question, a transformation in progress, or a claim) are on screen; for ads, the brand or product is visible by 5 s.

**Why it works:** Every platform's own research points the same way. Facebook (2016) reported ~47 % of a mobile feed video's campaign value delivered in the first 3 s and ~74 % in the first 10 s. TikTok's creative guidance treats the first 6 s as decisive (value proposition early; "90 % of ad recall impact within 6 s" is TikTok's own claim). Meta/Toluna (c. 2025, 100 ads, 65 variables, DE/UK/IT/TR) found that showing brand and main message in the first 5 s made an ad ~1.7× more likely to be in the top 20 % for purchase intent. Google/Kantar's ABCD validation (2021, ~11 k ads, modelled not measured) rewards "brand early". Caveat: all are platform-funded and correlational.

**Parameters:**
- 0–1 s: visual hook (see [[hook-first-frame-motion]]).
- 1–3 s: the promise. Max one sentence of on-screen text, ≤ 7 words, held ≥ 1.2 s (see [[sound-off-text-strategy]]).
- Product/subject identifiable by 3 s; brand mark (or branded product) visible by 5 s in ads, by end in organic.
- The promise must be *specific*: a number, a before/after, a named outcome ("3 steps", "from 0 to 1M", "watch this cube become a city").
- Do not deliver the full payoff in 0–3 s; show the *start* of it (transformation 10–30 % done, or the question) — see [[open-loops-curiosity-gap]].

**Use when / Avoid when:** Always. For pure art/loop pieces with no message, the "promise" is the visible start of an impossible transformation.

**Failure → Fix:**
- Context-setting shots before the point ("In today's world…") → cut them; start at the most interesting state.
- Promise arrives at 5–8 s → move it to ≤ 3 s; push setup later or delete it.
- Vague promise ("Check this out") → replace with concrete outcome or number.
- Payoff fully shown at 2 s → keep the result partially hidden (crop, blur, mask, scale) until 60–85 % of runtime.

**Verifiable check:**
- Storyboard JSON: an element with role `promise` (text or transformation start) has `startFrame ≤ 60` and `endFrame ≥ startFrame + 36` (1.2 s @30).
- Ads: element with role `brand|product` has `startFrame ≤ 150`.
- Element with role `payoff` has `startFrame ≥ 0.6 × durationFrames`.
- Word count of text visible during frames 30–90 ≤ 7.

**Implementation:**
```ts
// Storyboard contract validated by the quality gate
type Beat = {role: 'hook'|'promise'|'body'|'payoff'|'cta'|'brand'; startFrame: number; endFrame: number; words?: number};
export const checkPromise = (beats: Beat[], fps = 30, dur: number, isAd: boolean) => {
  const p = beats.find(b => b.role === 'promise');
  const pay = beats.find(b => b.role === 'payoff');
  const brand = beats.find(b => b.role === 'brand');
  return [
    !!p && p.startFrame <= 2 * fps && p.endFrame - p.startFrame >= 1.2 * fps,
    !!pay && pay.startFrame >= 0.6 * dur,
    !isAd || (!!brand && brand.startFrame <= 5 * fps),
  ];
};
```

**Related:** [[hook-first-frame-motion]] [[open-loops-curiosity-gap]] [[brand-presence-without-retention-loss]] [[value-prop-in-motion]]
