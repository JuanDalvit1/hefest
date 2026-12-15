---
id: seamless-loop-engineering
layer: 6-process-critique
tags: [loop, rewatch, retention, seam]
applies_to: [2d, 3d, type, ui]
confidence: medium   # engineering procedure is exact (high); the claim that loops boost distribution is unverified (low)
sources: [tiktok-video-play-metrics, sprout-tiktok-views, vendor-completion-benchmarks]
---

# Engineering a perfect loop

**Rule:** Build the piece so that the state at frame N (one frame past the last rendered frame) equals the state at frame 0 — position, scale, rotation, color, velocity and audio phase — and render frames 0…N−1 only, so the platform's auto-replay is indistinguishable from continued playback.

**Why it works:** Feeds auto-replay. If the seam is invisible, part of the audience keeps watching past 100 % without deciding to, which raises average watch time per view (TikTok's "average watch time" includes replays; headline view and 100 %-completion counts exclude them). Whether loops are favored by ranking is not documented by any platform — treat "loops hack the algorithm" as low confidence; the defensible benefit is more watch time and the "wait, where did it restart?" rewatch.

**Parameters:**
- Periodicity: every animated property p satisfies p(N) = p(0) and p′(N) ≈ p′(0) (velocity match; velocity mismatch reads as a hitch even if positions match).
- Do NOT render the duplicate frame: if frame N−1 already equals frame 0, the replay shows a 1-frame freeze (33 ms @30 — visible).
- Seam pixel delta: meanAbsDiff(frame N−1, frame 0) ≤ 1.5 × median meanAbsDiff of consecutive frames in the piece.
- Easing at the seam: avoid ease-in/ease-out to zero velocity exactly at the seam unless *every* element rests there (a "breath" loop). Otherwise use linear/periodic motion through the seam.
- Duration: choose N as a whole number of musical bars: N = bars × 4 × (60/BPM) × fps. At 120 BPM, 30 fps: 1 bar = 60 frames; a 4-bar loop = 240 frames = 8 s.
- Audio: loop must be cut at a bar boundary with zero-crossings; the last 20–50 ms crossfaded into the first; no reverb tail cut off (render the tail and mix it into the head). No silence at the end.
- Narrative loop (structural): the final shot transforms into the first shot's object (object-reuse), and the final text line completes into the first ("…and that's why" → "Most people never…").
- Loop vs. end card: a static end card breaks the loop. Choose per goal: awareness/follow → loop; click/buy → CTA card ≤ 1.5 s that itself transforms back into frame 0 ([[end-card-conversion]]).

**Use when / Avoid when:** Default for pieces ≤ 15 s and for "satisfying" pieces. Avoid forcing a loop on a story whose ending is a big reveal that would be spoiled by frame 0 reappearing — then loop the *background/system*, not the story.

**Failure → Fix:**
- Visible jump at restart → compute all motion from `t = frame / N` with periodic functions; or render a 2N timeline and crossfade/morph the last k frames into the first.
- 1-frame stutter → drop the duplicated last frame.
- Particle systems pop on restart → pre-warm: simulate one full period before frame 0 and use a seeded RNG over period N.
- Camera drift accumulates → camera path must be closed (end pose = start pose, same tangent).
- Audio click/gap at restart → bar-aligned length + crossfaded tail.

**Verifiable check:**
- `seamDelta = meanAbsDiff(frame[N-1], frame[0]) / median(meanAbsDiff(frame[i], frame[i+1]))` ≤ 1.5.
- `dupCheck = meanAbsDiff(frame[N-1], frame[0])` > 0.1 % (no duplicated frame).
- Property audit: for each animated value, |p(N) − p(0)| < 0.5 px (or 0.1°, 0.005 opacity).
- Audio: |sample[last] − sample[0]| small and RMS of first/last 50 ms within 3 dB; duration in frames = integer bars.

**Implementation:**
```ts
// Periodic motion: everything is a function of phase φ ∈ [0,1), so frame N ≡ frame 0
import {useCurrentFrame, useVideoConfig} from 'remotion';
export const useLoopPhase = () => {
  const f = useCurrentFrame();
  const {durationInFrames: N} = useVideoConfig();
  return (f % N) / N; // never reaches 1 → no duplicate frame
};
// orbit with matched position AND velocity at the seam
const x = (φ: number) => Math.cos(2 * Math.PI * φ) * 300;
// seeded particles: rng(seed + Math.floor((frame + PREWARM) / N)) is constant across the period
```

**Related:** [[payoff-timing-peak-end]] [[end-card-conversion]] [[satisfying-motion-psychology]] [[duration-by-platform-and-goal]]
