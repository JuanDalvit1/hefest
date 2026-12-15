---
id: bpm-frame-grid
layer: 2-visual-language
tags: [rhythm, bpm, audio-sync, timing, shot-length]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [cutting-shot-length, tseng-itti-2009, murch-blink, remotion-docs]
---

# BPM → frame grid, and shot lengths on it

**Rule:** Compute every beat frame as `round(offset + i × fps × 60 / BPM)`, never by adding a rounded per-beat step. Cut only on grid frames, and vary shot lengths in beats so no more than 2 consecutive shots share the same length.

**Why it works:** Frames-per-beat is usually fractional (128 BPM @30 = 14.0625 f). Adding a rounded step accumulates error: after 32 beats at 128 BPM, a per-beat rounding of 14 f drifts by 2 frames (67 ms), which is visibly off-beat (see [[cut-on-beat-sync-tolerance]]). Rounding each absolute beat time keeps the error ≤ 0.5 frame forever. Varied lengths matter too. Fast-cut material averages short shots: MTV-style clips cut every 2–4 s, and Cutting's measurements show feature-film averages falling to a few seconds. Equal lengths become a metronome the viewer predicts and tunes out.

**Parameters:**
- **Frames per beat** = fps·60/BPM. Integer-friendly BPMs:
  - @30 fps: 60, 72, 75, 90, 100, 120, 150, 180 (30, 25, 24, 20, 18, 15, 12, 10 f).
  - @24: 60, 72, 80, 90, 96, 120, 144, 160 (24, 20, 18, 16, 15, 12, 10, 9 f).
  - @60: 75, 80, 90, 100, 120, 144, 150 (48, 45, 40, 36, 30, 25, 24 f).
  When Hefest picks or generates the music, prefer these.
- **Reference values @30:** 100 BPM = 18 f (0.6 s), 120 = 15 f (0.5 s), 128 = 14.06 f, 140 = 12.86 f, 90 = 20 f.
- **Shot lengths in beats** (≤ 3 s cap from the doctrine):
  - 120 BPM: 1, 2, 3, 4, 5, 6 beats → 0.5–3.0 s.
  - 90 BPM: 1–4 beats → 0.67–2.67 s.
  - 140 BPM: 1–6 beats → 0.43–2.57 s.
- **Length mix per 15 s piece:** ~60% standard shots (1.5–3 s), ~25% micro shots (0.5–1 s) in bursts of 2–4, and ≥ 1 longer payoff shot (2.5–3 s). Target an average shot length of 1.5–2.2 s.
- **Structural cuts** (new idea, new act) land on bar downbeats (beat 1 of 4). Micro bursts may cut on every beat or 1/2 beat, for ≤ 4 cuts in a row.
- **Phrase awareness:** music changes every 4/8/16 bars (drops, choruses). Major thesis moments (reveal, payoff, CTA) land on a phrase boundary.

**Use when / Avoid when:** Use whenever there is music, and for sound-free pieces too: pick a virtual BPM (default 120) so the rhythm stays consistent. Avoid detecting tempo per shot. Use one tempo map per track, and handle tempo changes as separate segments.

**Failure → Fix:**
- Drift: cuts are on-beat at first and 2 frames late by the end → switch from cumulative to absolute rounding.
- All shots are 4 beats long → metronomic. Re-plan with the 60/25/15 mix, and never 3 equal lengths in a row.
- A cut falls on beat 3 when a drop lands on the next bar's beat 1 → move the structural cut to the drop. Use the in-between beats for in-shot motion accents.

**Verifiable check:** Given `bpm, offsetFrame, fps`, every cut frame c must satisfy `|c − nearestBeatFrame(c)| ≤ 1` (or exactly 0 or −1 if the rule in [[cut-on-beat-sync-tolerance]] applies). Sequence check: no 3 consecutive shots with identical beat counts; ASL between 1.5 and 2.2 s for 9:16 social; no shot > 3.0 s.

**Implementation:**
```ts
export type Grid = {bpm: number; fps: number; offset: number}; // offset = frame of the first downbeat
export const framesPerBeat = ({bpm, fps}: Grid) => (fps * 60) / bpm;
export const beatFrame = (g: Grid, i: number) => Math.round(g.offset + i * framesPerBeat(g));
export const barFrame = (g: Grid, bar: number, beatsPerBar = 4) => beatFrame(g, bar * beatsPerBar);
export const nearestBeat = (g: Grid, frame: number) => beatFrame(g, Math.round((frame - g.offset) / framesPerBeat(g)));

// Build shots from beat counts: e.g. [4,2,1,1,5,3,6]
export const shotsFromBeats = (g: Grid, beats: number[], startBeat = 0) => {
  let b = startBeat;
  return beats.map((n) => {
    const from = beatFrame(g, b); b += n;
    return {from, durationInFrames: beatFrame(g, b) - from};
  }); // feed into <Sequence from={from} durationInFrames={...}>
};
```

**Related:** [[cut-on-beat-sync-tolerance]] · [[sound-accents-and-audio-bridges]] · [[micro-narrative-structures]] · [[stagger-timing]]
