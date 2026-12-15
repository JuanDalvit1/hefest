---
id: bridge-sound-accent
layer: 7-cinematic
tags: [transitions, sound-design, audio-sync, whoosh, impact, swap-frame]
applies_to: [2d, 3d, type, ui, logo]
confidence: medium   # audio's role in edit blindness is empirical (high); the frame offsets are practice (medium)
sources: [smith-santacreu-2017, smith-henderson-2008, murch-blink, hefest-derived]
---

# Sound accent at the bridge (audio glues the cut)

**Rule:** Every bridge gets an audio event locked to its timing: the continuous music bed never gaps across S, and a transition sound is placed so its perceptual peak lands on S (or on the settle, for impacts) within ±1 frame. The type of sound is chosen by bridge type.

**Why it works:** In the match-action study, edit blindness *mostly disappeared when the soundtrack was removed*. With audio, intact match-action cuts were missed about 14% of the time versus 7–8% when post-cut motion was removed, and that difference vanished in silence (Smith & Martin-Portugues Santacreu 2017). Continuous sound acts as a perceptual scaffold across shots. A sound peak on S also gives the brain a *cause* for the visual change ("the whoosh did it"), so the change is attributed to the event rather than to an edit.

**Parameters:**
- **Music bed:** continuous across all bridges (no cuts in the music at S). S sits on a beat ±1 frame (at 120 BPM: every 15 frames at 30 fps; at 128 BPM: 14.06 frames, so round per beat, not cumulatively).
- **Mapping bridge → sound:**
  - Whip, pass-through, scale-through or fast dive: whoosh / swish. It starts 6–12 frames before S, its *peak* sits on S, and it decays by S+6.
  - Shape morph, split-merge or line: a soft "swell" or tonal riser of 8–20 frames ending on S, plus an optional soft click or pluck at settle (S + 6–12).
  - Colour flood or flash: a riser or reverse cymbal ending on S, then an impact or bass hit on S (or S+1).
  - Merge, reassemble or landing: an impact on the dock or settle frame, with a short sub-drop.
  - Rotation reveal: a card-flip "fwip" (short whoosh) with its peak on the 90° frame.
  - Silhouette match: no extra sound needed, provided the music is continuous. A subtle tick on S increases cohesion in match montages.
- **Peak alignment:** align the sound file's *transient or loudness peak*, not its file start. Measure the offset of the peak in the file (ms → frames) and place the file at S − offset.
- **Levels:** transition SFX −6 to −12 dB below the music's short-term loudness peak. Duck the music 2–4 dB for 4–8 frames around impacts.
- **Density:** do not stack more than one whoosh per 0.5 s. Repetitive whooshes on every bridge become noise, so alternate between whoosh, swell, tick and impact families.

**Use when / Avoid when:** Use on every bridge. For a silent-autoplay context (many feeds start muted), the visual bridge must work on its own. Sound is reinforcement, not a crutch. Run the visual QA gate with audio off.

**Failure → Fix:**
- Whoosh file placed at S (its peak lands 5–10 frames late, so the sound trails the visual). Offset by the measured peak time.
- Music cut or restarted at a shot boundary, which reveals the edit. Keep one continuous bed and edit the music only at musical phrase boundaries.
- The same whoosh on every bridge. Use at least 3 variants and pitch-shift ±2 semitones.
- SFX louder than the music and voice, which feels cheap. Use −6 to −12 dB relative.

**Verifiable check:**
- For each bridge, find the SFX peak (max of 10 ms RMS envelope). |peakFrame − S| ≤ 1 (or the settle frame for impacts).
- Music RMS over S±3 frames ≥ −30 dBFS (no gap).
- S within ±1 frame of a beat from beat detection.
- No two whoosh-family SFX within 15 frames.

**Implementation:**
```tsx
import {Audio, Sequence, staticFile} from 'remotion';

// peakOffsetFrames measured once per SFX file (e.g., via @remotion/media-utils getAudioData + envelope)
const SFX = {
  whoosh1: {src: 'sfx/whoosh1.wav', peak: 9},
  swell: {src: 'sfx/swell.wav', peak: 14},
  impact: {src: 'sfx/impact.wav', peak: 1},
} as const;

export const BridgeSfx: React.FC<{S: number; kind: keyof typeof SFX; vol?: number}> = ({S, kind, vol = 0.35}) => (
  <Sequence from={S - SFX[kind].peak}>
    <Audio src={staticFile(SFX[kind].src)} volume={vol} />
  </Sequence>
);
```

**Related:** [[cut-on-peak-velocity]] · [[transformation-chain]] · [[bridge-qa-gate]]
