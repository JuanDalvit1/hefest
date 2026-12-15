---
id: ranking-signals-design-implications
layer: 6-process-critique
tags: [algorithm, ranking, shares, saves, originality, metrics]
applies_to: [2d, 3d, type, ui]
confidence: medium   # signal names come from platform statements (Mosseri 2025, YouTube, TikTok help); weights are undisclosed — weight claims in blogs are low
sources: [mosseri-ranking-signals, instagram-originality, youtube-engaged-views, tiktok-video-play-metrics, tiktok-foryou-2020]
---

# What the feeds measure, and the design decision each implies

**Rule:** Design every piece to move four measurable behaviours — stay past the first second, watch to the end, rewatch, and send/save — and avoid the known demotion triggers (reposted/aggregated content, other apps' watermarks).

**Why it works:** Platforms have publicly named, but not weighted, their signals. Instagram (Mosseri, Jan 2025, via secondary reports): watch time, likes per reach and sends per reach matter most, and original creators get more distribution than reposters. YouTube Shorts analytics expose "viewed vs swiped away" and count views from the first frame; earnings use "engaged views". TikTok's 2020 For You explainer names likes, shares, comments and follows as interaction signals and calls finishing a longer video a strong interest indicator. Claims like "sends weigh 3–5× likes" have no primary source.

**Parameters (signal → design lever → check):**
| Signal | Lever | Target / check |
|---|---|---|
| Swipe-away rate (0–1 s) | [[hook-first-frame-motion]] | motion by frame 6; subject by frame 15 |
| Retention / completion | [[open-loops-curiosity-gap]], [[pattern-interrupt-cadence]] | loop close at 0.6–0.9; max shot 3 s |
| Rewatch / avg watch time > 100 % | [[seamless-loop-engineering]], [[novelty-and-rewatch]] | seamDelta ≤ 1.5; 2–4 secondary details |
| Sends (DM shares) | Relatable/useful/surprising payoff; "send to someone who…" CTA | one shareable payoff frame readable as a still |
| Saves | Utility density (steps, numbers, templates) | ≥ 3 concrete takeaways for explainers |
| Follows | Series promise ("part 2"), consistent visual identity | end card names the series |
| Originality | Native render, no third-party watermark, no re-uploaded clips | no foreign logos/watermarks detected |

- Shareable still: the payoff frame alone (screenshot) must communicate the idea — test by viewing the frame at 360 px wide.
- Series identity: same color system, type, and opening pattern family across a series improves recognition.
- Post per platform natively (no TikTok watermark on Reels/Shorts).

**Use when / Avoid when:** Always as the final strategic pass. Don't chase undocumented "hacks" (posting time myths, hashtag counts) — not in Hefest's control at render time.

**Failure → Fix:**
- Exporting from TikTok with watermark for Reels → export Hefest master directly.
- Beautiful but nothing to send/save → add a utility or surprise payoff.
- Strong hook, flat middle → swipe after hook; apply cadence + nested loop.

**Verifiable check:** Frame scan for third-party watermark logos (template match) = none; payoff frame passes "still test" (contains subject + ≤ 7-word label); storyboard links each signal row to at least one beat (hook, loop, payoff, cta).

**Implementation:**
```ts
export const signalCoverage = (beats: {role: string}[]) => {
  const has = (r: string) => beats.some(b => b.role === r);
  return {swipe: has('hook'), completion: has('loopOpen') && has('loopClose'), rewatch: has('loopSeam') || has('secondaryDetail'), share: has('payoff'), convert: has('cta') || has('loopSeam')};
};
```

**Related:** [[retention-conversion-qa-gate]] [[hook-first-frame-motion]] [[seamless-loop-engineering]] [[cta-placement-timing]]
