---
id: audio-trending-vs-original
layer: 6-process-critique
tags: [audio, music, trending-sound, licensing, sync]
applies_to: [2d, 3d, type]
confidence: medium   # sound-matters data is TikTok/Kantar (platform-funded); trend-audio reach boosts are anecdotal (low); licensing constraints are high
sources: [tiktok-kantar-sound-2021, warc-tiktok-music, tiktok-creative-codes, meta-toluna-2025, instagram-originality]
---

# Trending audio vs original sound

**Rule:** Commercial/brand accounts and all paid pieces use licensed or original audio (platform commercial libraries or owned tracks) with a bespoke sound-design layer synced to every cut; personal/creator organic pieces may ride a trending sound only if the edit is built to its beat and the motion still works muted.

**Why it works:** TikTok/Kantar (2021) report sound-on ads lift purchase intent and favorability on TikTok specifically; a Kantar/hotspex study (via WARC) found recognisable music was better liked and raised purchase intent vs instrumentals/bespoke, while instrumentals supported brand recall. Trending sounds give discoverability through sound pages, but business accounts generally only have rights to commercial-library audio — using popular music in brand content risks muting/takedown. Original audio can itself become a reusable sound (others remix it), and Instagram states it favors original content.

**Parameters:**
- Decision: `account=business || paid` → commercial library / licensed / original. `creator organic` → trending allowed (check it's in the region's library); keep trend clip ≤ its popular segment.
- Sync: cuts on beats (shot = 3–6 beats at 120 BPM); impacts within ±1 frame of transients; at 30 fps a beat at 120 BPM = 15 frames.
- Sound-design layer (always): whoosh on transitions (onset 2–4 frames *before* the visual move), hit on impacts, riser 0.5–1 s before payoff, 4–8 frame drop-out before the biggest hit.
- Hook audio: an onset in the first 150 ms; avoid fade-ins.
- Loudness: master to ≈ −14 LUFS integrated, true peak ≤ −1 dBTP (platforms normalise; louder masters are turned down and lose punch). Confidence medium — platforms don't all publish targets.
- Voice-over (if any): −16 to −14 LUFS speech, music ducked 8–12 dB under voice.
- Audio branding: sonic logo ≤ 1.5 s at end card.
- Music track length = loop length in whole bars ([[seamless-loop-engineering]]).

**Use when / Avoid when:** Trending audio: avoid for brands, ads, client work, and anything that must live > 3 months (trends decay in weeks; rights may change). Original/bespoke: default for Hefest.

**Failure → Fix:**
- Popular commercial song on a brand account → swap to commercial-library track with similar BPM/energy.
- Music-only, no SFX → add sound-design layer; transitions without sound feel weightless.
- Cuts off-beat by 2–4 frames → snap cuts to beat grid.
- Master at −8 LUFS → −14 LUFS, −1 dBTP.

**Verifiable check:** Track metadata has `license ∈ {owned, commercial-library, licensed}` for business/paid; beat grid from BPM; ≥ 80 % of cut frames within ±1 frame of a beat; ≥ 1 SFX event per transition; integrated loudness −15 to −13 LUFS, true peak ≤ −1 dBTP (ffmpeg `ebur128`); audio onset ≤ 5 frames.

**Implementation:**
```ts
export const beatFrames = (bpm: number, fps: number, durFrames: number, offset = 0) => {
  const step = (60 / bpm) * fps; const out: number[] = [];
  for (let f = offset; f < durFrames; f += step) out.push(Math.round(f));
  return out;
};
export const cutsOnBeat = (cuts: number[], beats: number[]) =>
  cuts.filter(c => beats.some(b => Math.abs(b - c) <= 1)).length / cuts.length; // ≥ 0.8
// loudness check: ffmpeg -i out.mp4 -af ebur128=peak=true -f null -
```

**Related:** [[sound-off-text-strategy]] [[seamless-loop-engineering]] [[pattern-interrupt-cadence]]
