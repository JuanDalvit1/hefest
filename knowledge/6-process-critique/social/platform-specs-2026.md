---
id: platform-specs-2026
layer: 6-process-critique
tags: [delivery, specs, encoding, export, platform]
applies_to: [2d, 3d, type, ui]
confidence: medium   # official pages verified where noted (high); export bitrates for TikTok/IG are not published by the platforms (medium); limits change often
sources: [tiktok-ads-infeed-specs, tiktok-topview-specs, tiktok-upload-limits, youtube-shorts-3min, youtube-encoding, instagram-reels-length, meta-reels-ad-specs]
---

# Delivery specs for TikTok, Reels and Shorts (verified Dec 2026)

**Rule:** Render one master at 1080×1920, 9:16, constant 30 fps (60 fps for fast UI/3D motion), H.264 High, yuv420p, Rec.709 SDR, AAC 48 kHz stereo, ≤ 179 s, MP4 with faststart — and upload the same file to all three platforms.

**Why it works:** All three platforms transcode uploads; feeding a high-quality, standard, 8-bit 4:2:0 H.264 file avoids double-damage from unusual codecs/colour tags. YouTube's official table sets 8 Mbps for 1080p at 24–30 fps and 12 Mbps at 48–60 fps (SDR). TikTok and Meta publish minimums, not targets, so a 10–16 Mbps VBR master is the practical choice.

**Parameters (status as of 2026-12-13):**
| Item | TikTok | Instagram Reels | YouTube Shorts |
|---|---|---|---|
| Canvas | 1080×1920 9:16 (ads: ≥ 540×960) | 1080×1920 9:16 | 1080×1920 9:16 (square or vertical = Short) |
| Max length | Upload up to 60 min (in-app record 10 min; API 10 min); Ads In-Feed ≤ 10 min; TopView 5–60 s (9–15 s rec.) | In-app up to 20 min reported (rolling out 2026); **only ≤ 3 min eligible for non-follower recommendation** (secondary sources) | ≤ 3 min (official since 2024-10-15) |
| fps | 23–60 accepted | ≤ 30 recommended for ads in some guides; 30 safe | Upload at native fps (24–60) |
| Bitrate | Ads ≥ 516 kbps (In-Feed), ≥ 2,500 kbps (TopView); file ≤ 500 MB (ads) | No official figure; Meta ads file ≤ 4 GB | 8 Mbps @30, 12 Mbps @60 (official SDR 1080p) |
| Audio | Ads must have sound (reservation in-feed) | AAC ≥ 128 kbps | AAC, 384 kbps stereo recommended |

- **Hefest master:** 1080×1920, 30 fps CFR (60 if > 30 % of frames have motion > 5 % frame-width/frame), H.264 High@4.2, CRF 16–18 *or* VBR target 12 Mbps / max 16 Mbps (60 fps: 16/20), GOP 2 s (60/120 frames), closed GOP, B-frames 2, yuv420p, bt709 primaries/transfer/matrix tags, AAC-LC 320 kbps 48 kHz, `+faststart`. Typical file: 15–25 MB per 10 s.
- Never: 10-bit, 4:2:2/4:4:4, ProRes, HDR/PQ, VFR, 29.97 mixed with 30, odd dimensions.
- 4K vertical (2160×3840) is accepted by YouTube but gains little on phones; render it only for archive.
- Cover/thumbnail: export a 1080×1920 still (frame of the payoff or hook) + check the 1:1 center crop (Instagram grid) and 4:5 crop.

**Use when / Avoid when:** All deliveries. For paid campaigns re-check the live ad spec page of the exact placement (TikTok's spec page updated June 2026; Meta's changes frequently).

**Failure → Fix:**
- Blurry/blocky after upload → raise to 12–16 Mbps, add grain-free gradients dither (1–2 % noise) to stop banding, avoid tiny high-contrast detail < 2 px.
- Washed-out colours → tag bt709; avoid untagged or Display-P3 exports.
- Stutter → CFR; animation fps = export fps (don't render 24 and export 30).
- 3:00+ Short classified as long-form → trim to ≤ 2:59.

**Verifiable check (ffprobe):** width=1080, height=1920; `r_frame_rate` ∈ {30/1, 60/1} and equals `avg_frame_rate`; codec h264, profile High, pix_fmt yuv420p; color_primaries/transfer/space = bt709; bit_rate 8–20 Mbps; duration ≤ 179 s; audio aac, 48000 Hz, 2 ch; `moov` atom before `mdat` (faststart).

**Implementation:**
```bash
ffmpeg -i master.mov -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p \
  -r 30 -b:v 12M -maxrate 16M -bufsize 24M -g 60 -bf 2 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart out_1080x1920_30.mp4
```
```ts
// remotion.config.ts
import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('png'); Config.setCodec('h264'); Config.setPixelFormat('yuv420p');
Config.setCrf(17); Config.setAudioBitrate('320k');
```

**Related:** [[safe-zones-9x16]] [[duration-by-platform-and-goal]] [[audio-trending-vs-original]]
