---
id: retention-conversion-qa-gate
layer: 6-process-critique
tags: [qa, quality-gate, checklist, retention, conversion, delivery]
applies_to: [2d, 3d, type, ui, logo, dataviz]
confidence: medium   # aggregates the checks of the cards below; thresholds inherit their confidence
sources: [youtube-encoding, tiktok-ads-infeed-specs, meta-reels-safe-zone, meta-toluna-2025, loewenstein-1994, kahneman-peak-end]
---

# Social retention & conversion quality gate

**Rule:** Before delivery, run these checks in order; any BLOCK fails the render, WARN items must be justified in the director's notes.

**Why it works:** Retention and conversion failures are mostly structural (late hook, text under UI, CTA before payoff, seam pop) and are detectable from the storyboard JSON plus rendered frames, so they can be gated automatically instead of judged by taste.

**Parameters (check → threshold → severity):**
| # | Check | Threshold | Sev. |
|---|---|---|---|
| 1 | First motion | meanAbsDiff(f0,f3) and (f3,f6) > 1.5 % | BLOCK |
| 2 | No blank opening | frame-0 mean luma 8–92 %; no logo-only frames 0–30 | BLOCK |
| 3 | Promise | `promise.start ≤ 2 s`, held ≥ 1.2 s, ≤ 7 words | BLOCK |
| 4 | Brand (ads) | first brand/product touch ≤ 5 s; logo-focal ≤ 25 % dur | BLOCK (ads) |
| 5 | Shot length | max ≤ 3.0 s; CV 0.25–0.6 | BLOCK / WARN |
| 6 | Open loops | open ≤ 2 s; close at 0.6–0.9 dur; no stall > 4 s | WARN |
| 7 | Payoff | start at 0.6–0.85 dur; audio hit ±1 frame; hold 0.8–1.5 s | WARN |
| 8 | Text legibility | font ≥ 60 px body; hold ≥ 0.3 + words/3 s; contrast ≥ 4.5:1 | BLOCK |
| 9 | Safe zones | critical-zone containment (ads/cross-post) or organic | BLOCK |
| 10 | CTA | one CTA; start ≥ 0.85 dur & ≥ payoff + 0.5 s; 1.5–3 s; ≤ 5 words, verb-first | BLOCK (conversion) |
| 11 | Loop seam | seamDelta ≤ 1.5× median; no duplicate frame; audio bar-aligned | BLOCK if `loop:true` |
| 12 | Mute test | promise/payoff/CTA each have a visual carrier | BLOCK |
| 13 | Audio | onset ≤ 5 frames; −15…−13 LUFS; TP ≤ −1 dBTP; licensed source | BLOCK (license) / WARN |
| 14 | Encode | 1080×1920, CFR 30/60, H.264 High yuv420p bt709, 8–20 Mbps, AAC 48 kHz, faststart, ≤ 179 s | BLOCK |
| 15 | Originality | no third-party watermark | BLOCK |

**Use when / Avoid when:** Every social deliverable. For non-social formats (16:9 web hero), skip 9, 10 placement, 14 dimensions.

**Failure → Fix:** Each row's fix lives in its source card: 1–2 [[hook-first-frame-motion]], 3 [[hook-first-3s-promise]], 4 [[brand-presence-without-retention-loss]], 5 [[pattern-interrupt-cadence]], 6 [[open-loops-curiosity-gap]], 7 [[payoff-timing-peak-end]], 8 & 12 [[sound-off-text-strategy]], 9 [[safe-zones-9x16]], 10 [[cta-placement-timing]], 11 [[seamless-loop-engineering]], 13 [[audio-trending-vs-original]], 14 [[platform-specs-2026]], 15 [[ranking-signals-design-implications]].

**Verifiable check:** The gate itself outputs a JSON report `{check, value, threshold, severity, pass}` per row; delivery allowed only if all BLOCK rows pass.

**Implementation:**
```ts
type Result = {id: number; pass: boolean; severity: 'BLOCK'|'WARN'; value: unknown};
export const gate = (results: Result[]) => ({
  deliver: results.filter(r => r.severity === 'BLOCK').every(r => r.pass),
  warnings: results.filter(r => r.severity === 'WARN' && !r.pass).map(r => r.id),
});
// frame-diff helper (frames as Uint8ClampedArray RGBA)
export const meanAbsDiff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
  let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]);
  return s / ((a.length / 4) * 3 * 255); // 0..1
};
```

**Related:** all cards in this folder
