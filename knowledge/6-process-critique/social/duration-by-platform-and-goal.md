---
id: duration-by-platform-and-goal
layer: 6-process-critique
tags: [duration, retention, platform, goal]
applies_to: [2d, 3d, type, ui]
confidence: low   # hard limits are high-confidence (see platform-specs-2026); "ideal length" data is vendor benchmarks with unclear methods and conflicting TikTok guidance
sources: [tiktok-7-top-tips, tiktok-topview-specs, tiktok-works-2023, vendor-completion-benchmarks, instagram-reels-length, youtube-shorts-3min, facebook-iq-3s]
---

# Target duration by platform and goal

**Rule:** Pick the shortest duration that delivers the promise + payoff + (CTA), using the goal table below; never pad to hit a length, and keep under 3 min on every platform so the piece stays eligible as a Short/Reel recommended to non-followers.

**Why it works:** Completion rate falls as length grows (every vendor dataset agrees on direction, not on numbers). Ranking uses watch time *and* completion/satisfaction, so a 9 s piece fully watched + replayed can beat a 30 s piece abandoned at 40 %. But very short pieces cannot carry a complex value proposition or brand. TikTok's own guidance conflicts: one TikTok deck recommends 21–34 s for In-Feed ads, a later one says "no magic number"; TopView recommends 9–15 s. Facebook (2016) found ~74 % of feed-video value in the first 10 s.

**Parameters (targets, all ≤ shot rule of 3 s):**
| Goal | Target | Shots | Notes |
|---|---|---|---|
| Loop / satisfying / brand moment | 5–9 s | 3–5 | Optimised for replay; must loop |
| Follow / awareness (organic) | 7–15 s | 4–8 | One idea, one payoff, loop or soft CTA |
| Product reveal / launch | 12–20 s | 6–10 | Hook → tease → reveal → benefit → CTA |
| Explainer / value prop / B2B | 20–35 s | 10–18 | ≥ 2 nested loops; TikTok's 21–34 s ad range |
| Paid In-Feed conversion ad | 9–15 s (test 21–34 s) | 5–15 | Brand by 5 s; CTA last 1.5–3 s |
| TikTok TopView | 9–15 s rec. (5–60 s allowed) | 5–8 | Full-screen takeover, sound on |
| Hard ceiling | 179 s | — | Shorts ≤ 3:00; Reels recommended to non-followers reportedly only ≤ 3:00 |

- Length budget: hook 0–3 s + ~2.5 s per idea + payoff hold 1 s + CTA 1.5 s. If ideas > 8, split into a series.
- Prefer odd durations that are integer bars of the track (see [[seamless-loop-engineering]]).

**Use when / Avoid when:** Use as defaults; replace with the account's own retention curves once ≥ 10 comparable posts exist (owner analytics beat any benchmark).

**Failure → Fix:**
- 30 s piece with one idea → cut to 7–12 s.
- Long piece with flat middle → add nested loop or split into 2 posts.
- Duration ≥ 3:00 → trim to ≤ 2:59 (Shorts classification and Reels non-follower reach).

**Verifiable check:** `durationSec ≤ 179`; `durationSec` within the goal row's range (warn outside ±30 %); `ideas × 2.5 + 5.5 ≥ durationSec` (no padding: compute ideas from storyboard beats of role `body`).

**Implementation:**
```ts
const TARGET: Record<string, [number, number]> = {loop: [5, 9], follow: [7, 15], reveal: [12, 20], explainer: [20, 35], ad: [9, 15]};
export const targetDuration = (goal: keyof typeof TARGET, ideas: number) => {
  const [lo, hi] = TARGET[goal];
  return Math.min(hi, Math.max(lo, 3 + ideas * 2.5 + 1 + (goal === 'ad' || goal === 'reveal' ? 1.5 : 0)));
};
```

**Related:** [[platform-specs-2026]] [[open-loops-curiosity-gap]] [[cta-placement-timing]]
