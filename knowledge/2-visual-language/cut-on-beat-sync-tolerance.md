---
id: cut-on-beat-sync-tolerance
layer: 2-visual-language
tags: [audio-sync, beat, accent, cutting, tolerance]
applies_to: [2d, 3d, type, ui]
confidence: high
sources: [itu-bt1359, av-binding-window, murch-blink, smith-martin-audio-edit-blindness]
---

# Cut on beat vs accent, and the sync tolerance

**Rule:** Place the visual hit (cut, impact frame, emphasis settle) on the audio transient's frame or 1 frame before it. Never more than 3 frames early @30, and never even 2 frames late. Cuts go on structural beats; accents (snares, hits, vocal stresses) drive in-shot motion hits, not cuts.

**Why it works:**
- **ITU-R BT.1359 detectability:** viewers notice audio arriving more than ≈ 45 ms *before* the picture, but tolerate audio up to ≈ 125 ms *after* it. Acceptability limits are about +90 / −185 ms. (Sign conventions differ between documents; the physical meaning is the same.)
- **Binding window:** multisensory research finds the window is narrow and rigid when audio leads, wide when vision leads. Light arrives before sound in nature, so a visual slightly ahead of its sound feels natural.
- **Practice:** editors trim 1–2 frames before the beat for the same reason. The cut reads as *caused by* the beat rather than reacting to it.

**Parameters (@30 fps; 1 f = 33.3 ms):**
| Visual relative to audio transient | ms | Verdict |
|---|---|---|
| 2+ frames late | ≥ 67 | fail: audio leads beyond 45 ms, reads as lag |
| 1 frame late | 33 | allowed only for cuts on soft onsets (pads, swells) |
| 0 | 0 | ok |
| 1 frame early | −33 | **default target** for hits and cuts |
| 2 frames early | −67 | ok for heavy impacts and drops |
| 3 frames early | −100 | max; within 125 ms detectability |
| 4+ frames early | ≤ −133 | fail: visibly anticipates |
- @24 fps (41.7 ms/f): target 0–1 f early, max 2 f early, 0 late. @60 fps: target 2 f early, max 6 early, 2 late.
- **What gets a cut:** bar downbeats, phrase starts, drops, and the first beat after a riser. For micro bursts, every beat or 1/2 beat, ≤ 4 in a row.
- **What gets an in-shot hit** (scale punch, color flip, emphasis word, object landing): snares, claps, vocal stresses, risers' peaks. ≥ 1 hit per 2 beats keeps a shot alive without cutting.
- **Hit-frame motion:** the visual "impact" is the frame where velocity changes most (landing, stop, flash), not the start of the motion. Begin the motion 4–10 frames earlier so that frame lands on the transient.

**Use when / Avoid when:** Use for every music-driven piece. For VO-only pieces, sync hits to stressed syllables with the same tolerance. Avoid cutting on every beat for > 4 cuts: it becomes a strobe and kills "one idea per shot".

**Failure → Fix:**
- Motion *starts* on the beat, so the impact lands 6 frames late → shift the animation so its peak-deceleration frame = beat − 1.
- Audio waveform is aligned by file start, not transient → detect transient frames (onset detection) and snap to those.
- Cuts drift off-beat during render because the audio offset was ignored → include the audio start offset (pre-roll silence) in the grid's `offset`.

**Verifiable check:** Extract audio onsets (e.g. spectral-flux peaks) and list cut frames plus declared hit frames. For each, d = visualFrame − onsetFrame (negative = early). Pass if −3 ≤ d ≤ 0 @30 (scale by fps/30). Allow d = +1 only on events tagged `softOnset`. Report the histogram: ≥ 80% of events should be at d ∈ {−1, 0}.

**Implementation:**
```ts
// Given onset times (s) from analysis, snap a planned hit frame to the onset, 1 frame early.
export const hitFrame = (onsetSec: number, fps: number, lead = 1) => Math.round(onsetSec * fps) - lead;

// Start an animation so its impact frame lands on the hit
export const startForImpact = (impactFrame: number, impactAtProgress: number, dur: number) =>
  Math.round(impactFrame - impactAtProgress * dur); // e.g. landing at 70% of a 12f move → start = hit − 8

export const syncOk = (visual: number, onset: number, fps: number) => {
  const d = (visual - onset) * (30 / fps); // normalize to 30fps frames
  return d >= -3 && d <= 0;
};
```

**Related:** [[bpm-frame-grid]] · [[sound-accents-and-audio-bridges]] · [[emphasis-words]] · [[eye-trace-across-cuts]]
