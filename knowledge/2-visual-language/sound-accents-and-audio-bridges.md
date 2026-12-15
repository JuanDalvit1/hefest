---
id: sound-accents-and-audio-bridges
layer: 2-visual-language
tags: [sound-design, whoosh, impact, riser, j-cut, l-cut, audio-sync]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [sfx-editing-practice, smith-martin-audio-edit-blindness, itu-bt1359, murch-blink]
---

# Sound accents (whoosh, impact, riser) and J/L audio bridges

**Rule:** Every transition and every hit gets a sound whose *peak*, not its file start, sits on the visual event. Whooshes last exactly as long as the movement they cover. Risers end on the cut, with the cut landing in the silence or the drop right after the peak. Cross-cut continuity comes from audio overlapping the picture edit (J/L).

**Why it works:** In film experiments, audio played a surprisingly large part in making cuts go unnoticed (Smith & Martin-Portugues Santacreu 2017). A sound that spans the cut binds the two shots into one event, which is what the doctrine's "sound accent at the swap" asks for. Editing guides agree on aligning peaks, not heads, and on keeping a whoosh no longer than its motion. Timing tolerance follows the A/V sync limits (see [[cut-on-beat-sync-tolerance]]).

**Parameters (@30 fps):**
| Element | Peak/transient placement | Duration | Notes |
|---|---|---|---|
| Whoosh (pass-by) | peak at the motion's velocity peak = the cut frame of a move-through | = move duration, typ. 8–20 f (0.27–0.67 s) | pre-roll (head before peak) 60–70% of length |
| Impact / hit | transient at the landing frame (visual 0–1 f early) | 6–30 f body + tail | layer sub (≤ 80 Hz) + mid punch + high transient |
| Riser | ends 0–1 f before the cut/drop | 1–4 bars (2–8 s @120); short risers 2–4 beats | cut into the drop or 1 beat of silence |
| Reverse swell / suck-back | peak at cut − 0 to −2 f | 10–30 f | for scale-through / dive transitions |
| Sub drop / boom | transient on the reveal/payoff frame | 0.5–2 s tail | max 1 per 10–15 s, or it numbs |
| UI ticks / pops | on each staggered item's landing | 1–3 f transients | ≤ 6 per second; thin them on fast staggers |
- **Levels:** SFX peaks −6 to −3 dB below the music's peak on accents, and up to equal on the main payoff. Duck the music 2–4 dB under a big impact for 100–200 ms.
- **J-cut:** the next shot's sound starts 4–12 f (0.13–0.4 s) before its picture. Use it to pull into a new scene or voice.
- **L-cut:** the outgoing sound (tail, reverb, VO end) continues 4–12 f into the next shot. Use it to glue an object-reuse transition.
- **Density:** ≤ 1 prominent SFX accent per beat. Silence of 2–6 frames before a big hit increases its punch.

**Use when / Avoid when:** Use on every bridge in the transformation chain and on every hero hit. Avoid stock whooshes on non-moving cuts (sound promising motion that isn't there), and SFX on every stagger item of a 10+ cascade (one sweep instead).

**Failure → Fix:**
- Whoosh file placed with its start on the cut → peak arrives 8–15 frames late. Align by the peak, then trim the head.
- A 1.2 s whoosh under a 10-frame move → reads as "sound effect library". Time-stretch or trim it to 10–12 frames.
- Riser that keeps sounding after the cut → end it at the cut, or 1 frame before, and let the drop or the silence take over.

**Verifiable check:** For each SFX clip, compute its peak frame (max RMS in 10 ms windows) and compare it with the linked visual event: −2 ≤ peak − event ≤ 0 frames @30. For whooshes, |clipLength − moveDuration| ≤ 25%. Count prominent accents per beat ≤ 1. J/L offsets between 4 and 12 frames.

**Implementation:**
```ts
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion'; // or <Audio> from '@remotion/media' in newer versions

// Place an SFX so that its internal peak (peakSec, measured once offline) lands on eventFrame - lead.
export const SfxAt: React.FC<{src: string; peakSec: number; eventFrame: number; fps: number; lead?: number; volume?: number}> =
  ({src, peakSec, eventFrame, fps, lead = 1, volume = 0.7}) => {
    const from = eventFrame - lead - Math.round(peakSec * fps);
    const trimBefore = from < 0 ? -from : 0; // if the head would start before frame 0, trim it
    return (
      <Sequence from={Math.max(0, from)}>
        <Audio src={staticFile(src)} trimBefore={trimBefore} volume={volume} />
      </Sequence>
    );
  };
// Note: older Remotion versions use `startFrom` instead of `trimBefore`.
```

**Related:** [[cut-on-beat-sync-tolerance]] · [[bpm-frame-grid]] · [[color-as-transition]] · [[eye-trace-across-cuts]]
