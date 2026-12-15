---
id: audio-sfx-generation
layer: 4-implementation
tags: [audio, sfx, whoosh, impact, riser, ting, loudness, lufs, true-peak, ffmpeg, earshot, elevenlabs]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [earshot-repo, earshot-motion-study, elevenlabs-sfx-api, ffmpeg-ebur128-loudnorm, itu-bs1770, platform-loudness-practice]
---

# Generating motion-bridge SFX: prompts, peak alignment, loudness

**Rule:** Prompt each bridge SFX as *thing + gesture + length + character*, measure its internal peak (`peak_s`) once,
place it so the peak lands on the swap frame ±1 frame, and deliver the final mix at −14 LUFS integrated
(accept −15…−13) with true peak ≤ −1 dBTP, measured with ffmpeg `ebur128` on the rendered file.

**Why it works:** The ear locks a cut to the transient, not to the file start; a whoosh's peak sits 60–90 % into the
file, so start-aligned files land 8–15 frames late. Platforms normalise loudness, so a louder master gains nothing and
clips after their transcode; a −1 dBTP ceiling leaves room for AAC overshoot.

**Parameters:**

Prompt patterns (earshot `npm run sfx`, ElevenLabs `npm run sfx:eleven`):

| Bridge | earshot words (verified picks, Dec 2026) | ElevenLabs prompt shape | Length @30 fps |
|---|---|---|---|
| Whoosh (move-through) | `"a fast whoosh for a transition" --dur 0.5` → `whoosh/fast` 0.48 s, peak 0.06 s; `"a soft whoosh"` → `whoosh/soft` 0.39 s, peak 0.24 s | `"fast close air whoosh, dry, no reverb, single pass"` `--dur 0.5 --influence 0.6` | = move length, 8–20 f (0.27–0.67 s) |
| Impact / hit | `"a heavy impact"` → `impact/car`, onset 0.058 s, peak 0.29 s; `"a short low thump when the card settles"` → `thump/door` 0.20 s, peak 0.03 s | `"tight punchy impact, low thump with short tail, dry"` `--dur 0.6` | body 6–30 f + tail |
| Riser | `"a soft riser" --dur 1.5` → `rise/air`, peak at 1.45 s (= end) | `"rising airy swell ending abruptly"` `--dur 1.5` | 1–2.5 s, ends on the reveal frame |
| Ting / shine | `"a shine"` → `shine/blade` 0.36 s, peak 0.19 s. Caution: `"a bright short ting"` → `bell/bike` 1.36 s (a real bell); if a bell is wrong, use ElevenLabs/Openverse | `"bright metallic ting, single hit, short decay"` `--dur 0.5` | 0.2–0.5 s |

- Word order matters for earshot: sound first, moment after "when/as" ("a soft low thump when the card settles").
  Read the first output line: anything other than `clean`, or a line `earshot makes no X`, means re-ask or switch source.
- Variants: earshot `--seed 0..2` gives different recordings of a learned design; ElevenLabs re-generates freely.
- Avoid in motion bridges unless the picture shows it: bells, marimba, synth notes, braams, explosions (earshot's
  39-video study found none in music-led motion pieces; 1–4 prominent SFX per video).

Placement (frames at 30 fps; `peak_s` from `npm run sfx -- … --json` or the ebur128/RMS scan below):
- `startFrame = swapFrame − round(peak_s × fps)`; tolerance: peak within **±1 frame** of the swap frame.
- Two positions on the exact offset: Hefest's audio-bridge card puts the transient 0–1 frame **before** the visual
  event (−2 ≤ peak − event ≤ 0); earshot's measurements of reference films found hits starting ~80 ms (2–3 f) before
  the change and peaking ~60 ms (≈2 f) after. Default to the ±1 f gate; nudge +1 f for heavy, long-attack hits.
- Riser: `startFrame = revealFrame − round(dur × fps)`; it must end on, or 1 frame before, the reveal.

Loudness targets (final mix, not individual SFX):

| Measure | Target | Gate |
|---|---|---|
| Integrated loudness (ITU-R BS.1770 / EBU R128 gating) | −14 LUFS | −15…−13 LUFS (WARN outside) |
| True peak | ≤ −1.0 dBTP | BLOCK above −1.0 |
| SFX over music bed at the cue | hits ~+8…+18 dB over the bed's median short-term level at that moment | WARN if a hit is < +6 dB (masked) |

Measured facts to remember:
- earshot's per-file `-15 LUFS` is **momentary-max**, not integrated: its 1.47 s riser read −14 LUFS in earshot and
  **−20.9 LUFS integrated / −2.9 dBTP** in ffmpeg. Never use per-file numbers as the delivery gate.
- Integrated loudness needs ≥ 400 ms of gated blocks; on clips < ~1 s it is meaningless — measure the full mix.
- `loudnorm` on a short or very dynamic clip falls back to `normalization_type: linear` and stops at the true-peak
  ceiling (the riser reached only −19 LUFS at TP −1): reach −14 LUFS in the mix with gain/limiting, not per clip.

**Use when / Avoid when:** Every audio bridge at a transition and every render's final QA. Avoid loudness-normalising
each SFX to −14 (they will all compete); level SFX relative to the bed, then normalise the mix.

**Failure → Fix:**
- Peak lands 8–15 f late → aligned by file start; recompute with `peak_s` and trim the head.
- Mix at −9 LUFS / TP +0.3 → platform turns it down and AAC clips: apply `loudnorm=I=-14:TP=-1:LRA=11` two-pass or a −1 dBTP limiter.
- Mix at −20 LUFS → quiet next to other posts after normalisation (some platforms do not turn up): raise to −14.
- Whoosh 1.2 s under a 10-frame move → regenerate with `--dur` = move length (earshot follows `--dur` for whooshes/risers).
- earshot answer says `not followed` / `makes no X` → the file is a stand-in; use Openverse or ElevenLabs.

**Verifiable check:**
```bash
# integrated loudness + true peak of the delivered render (pass: I in [-15,-13], Peak <= -1.0)
ffmpeg -hide_banner -nostats -i out/<piece>.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
# measured values for a two-pass loudnorm (read input_i / input_tp / input_lra / input_thresh / target_offset)
ffmpeg -hide_banner -nostats -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -
# second pass with those numbers
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=<i>:measured_TP=<tp>:measured_LRA=<lra>:measured_thresh=<th>:offset=<off>:linear=true -ar 48000 mix-14.wav
```
Peak alignment: for each SFX placement, `|startFrame + round(peak_s × fps) − swapFrame| ≤ 1`.

**Implementation:**
```ts
// peakSec comes from `npm run sfx -- "<words>" --out public/audio/sfx/x.wav --json` (takes[0].peak_s)
import {Audio, Sequence, staticFile} from 'remotion';
export const BridgeSfx: React.FC<{src: string; peakSec: number; swapFrame: number; fps: number; volume?: number}> =
  ({src, peakSec, swapFrame, fps, volume = 0.8}) => {
    const from = swapFrame - Math.round(peakSec * fps);
    const trim = from < 0 ? -from : 0;
    return (
      <Sequence from={Math.max(0, from)} layout="none">
        <Audio src={staticFile(src)} trimBefore={trim} volume={volume} />
      </Sequence>
    );
  };
```

**Related:** [[sound-accents-and-audio-bridges]] · [[audio-sources-and-licensing]] · [[cut-on-beat-sync-tolerance]] · [[remotion-render-social]]
