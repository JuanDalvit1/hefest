---
id: frame-rate-choice
layer: 7-cinematic
tags: [fps, frame-rate, delivery, social]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [meta-reels-specs, remotion-motion-blur-guide, red-shutter-angle, brown-cinematography]
---

# Choosing 24 vs 30 vs 60 fps for social

**Rule:** Render social 9:16 at **30 fps** by default (with 180° blur), **60 fps** only for UI/screen-recording/gameplay-like content or very fast continuous motion, and **24 fps** only for landscape/web/YouTube pieces whose whole language is filmic — always render at the delivery rate, never convert afterwards.

**Why it works:** 24 fps + 180° blur is the cadence audiences associate with cinema, but Instagram's own guidance asks Reels to have a minimum of 30 fps and phones display at 60/120 Hz, where 24 fps cadence judders on pans. 30 fps keeps a film-like blur character (1/60 s exposure) while matching platform expectations. 60 fps looks hyper-real ("video/game") — great for UI clarity, poor for a filmic feel. Converting 24→30 duplicates every 4th frame (uneven cadence); 30→24 drops frames — both produce judder.

**Parameters:**

| fps | Frame = ms | 180° exposure | Use for | Avoid for |
|---|---|---|---|---|
| 24 | 41.7 | 1/48 s | YouTube/web landscape, brand films, trailers | Reels/TikTok (platform minimum 30 on Reels), fast pans |
| 30 | 33.3 | 1/60 s | **Default social 9:16**, kinetic type, 3D product | — |
| 60 | 16.7 | 1/120 s | UI demos, screen captures, scroll/swipe simulations, sports-like speed | "cinematic" mood pieces (soap-opera look) |

- Timing tables in the KB are given at 30 fps; convert: frames@24 = frames@30 × 0.8; frames@60 = ×2. Keep durations in ms as the source of truth.
- At 60 fps, keep shutter 180° but expect half the smear per frame; at 24 fps, halve pan speeds vs 30 (strobing threshold is lower).
- Source footage/video inside the comp: match its native rate; a 24 fps clip in a 30 fps comp gets 3:2-style repeats — conform the comp to 24 or accept and blur.
- Mixed delivery (same piece to YouTube landscape + Reels): render each at its own rate from the same frame-time-based animation (drive animation by `frame / fps` seconds, not raw frames).

**Use when / Avoid when:** see table. Never mix frame rates across scenes of one composition.

**Failure → Fix:**
- Animations written in raw frames break when changing fps → express timings in seconds × fps.
- 24 fps on Reels looks choppy on swipe → re-render at 30.
- 60 fps "too smooth / video game" for a mood piece → 30 fps + 180°, or 24 for landscape.

**Verifiable check:** `ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate` equals the composition fps; frame timestamps are uniform (no duplicated consecutive frames: frame-difference metric > 0 for moving shots).

**Implementation:**
```tsx
// Root.tsx — timings authored in seconds, fps chosen per delivery
import {Composition} from 'remotion';
import {Main} from './Main';
const sec = (s: number, fps: number) => Math.round(s * fps);
export const Root = () => (
  <>
    <Composition id="reel" component={Main} width={1080} height={1920} fps={30} durationInFrames={sec(15, 30)} />
    <Composition id="yt-film" component={Main} width={1920} height={1080} fps={24} durationInFrames={sec(15, 24)} />
  </>
);
// inside Main: const {fps} = useVideoConfig(); const t = frame / fps; drive interpolate() with t
```

**Related:** [[motion-blur-shutter-angle]] [[motion-blur-threejs]] [[safe-areas-9x16]]
