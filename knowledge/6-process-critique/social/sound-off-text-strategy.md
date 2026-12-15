---
id: sound-off-text-strategy
layer: 6-process-critique
tags: [sound-off, captions, text, legibility, accessibility]
applies_to: [type, 2d, 3d, ui]
confidence: medium   # sound-off share figures are survey-based and conflict (Meta 2010s vs TikTok sound-on culture); reading-speed norms are high
sources: [verizon-publicis-2019, tiktok-kantar-sound-2021, meta-toluna-2025, netflix-timed-text, bbc-subtitles]
---

# Design for sound-off *and* sound-on: the dual-channel rule

**Rule:** Every piece must be fully understandable muted (story carried by motion + on-screen text) and better with sound (audio adds rhythm, impact and emotion), with text sized, timed and placed for phone reading.

**Why it works:** Behaviour differs by platform and context. Verizon Media/Publicis (2019, n≈5,600 US adults): 69 % watch with sound off in public, 25 % in private; 80 % said they're more likely to finish a video if captions are available. TikTok/Kantar (2021): 88 % of TikTok users call sound essential and sound-on ads lift purchase intent there. Meta/Toluna: combining audio and visual delivery of the message (e.g., text + voice) ≈ 1.8× brand-interest odds. Instagram and Facebook skew more sound-off than TikTok; design for both.

**Parameters:**
- Reading speed: ≤ 3 words/s (≈ 160–180 wpm, broadcast subtitle norm) or ≤ 17–20 characters/s (streaming norm). Hold time ≥ 0.3 s + words / 3. Six words → ≥ 2.3 s; therefore ≤ 7 words per ≤ 3 s shot.
- Size on 1080×1920: headline cap height ≥ 80 px (font ≈ 110–140 px); body/caption cap height ≥ 44 px (font ≈ 60–64 px); never below 48 px font. Max line length 20–24 characters; ≤ 2 lines per block (3 for captions).
- Weight: medium–black; avoid thin/light under 90 px font.
- Contrast: ≥ 4.5:1 against the local background; if background moves, add a 30–60 % scrim, 4–8 px outline, or 8–16 px soft shadow.
- Placement: inside safe zones ([[safe-zones-9x16]]); captions/dialogue track in y 1000–1240 band (below center, above UI); headlines upper-middle (y 300–700).
- Kinetic captions: highlight the current word (color or scale 1.0→1.08), 1–3 words per chunk for punchy pieces; avoid > 12 words on screen at once.
- Native platform captions/auto-captions sit in the bottom UI area and can collide with burned-in text — if burning in, keep them in the band above.
- Sound-on enhancement: every cut/impact has a sound event; a muted viewer loses rhythm, not meaning.

**Use when / Avoid when:** Always. For pure-music loops with no message, text can be zero — the motion is the content.

**Failure → Fix:**
- Key info only in voice-over → add text or visual depiction.
- Text flashes for 0.5 s → split sentence across shots; obey hold formula.
- 36 px body text → ≥ 60 px font.
- White text on a bright moving background → scrim/outline.
- Paragraph on screen → chunk to ≤ 7 words per shot.

**Verifiable check:** For each text element: `hold ≥ 0.3 + words/3` s; `fontPx ≥ 60` (body) / cap height ≥ 44 px; `words ≤ 7` per shot; contrast ≥ 4.5:1 sampled over its lifetime; bbox inside organic safe zone (critical zone for ads). Mute test: storyboard beats with role `promise|payoff|cta` each have a visual or text carrier (`carrier != 'audio-only'`).

**Implementation:**
```ts
export const minHoldSec = (text: string) => 0.3 + text.trim().split(/\s+/).length / 3;
export const textOk = (t: {text: string; holdSec: number; fontPx: number}) =>
  t.holdSec >= minHoldSec(t.text) && t.fontPx >= 60 && t.text.trim().split(/\s+/).length <= 7;
```

**Related:** [[audio-trending-vs-original]] [[safe-zones-9x16]] [[value-prop-in-motion]]
