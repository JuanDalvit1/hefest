---
id: hook-first-frame-motion
layer: 6-process-critique
tags: [hook, retention, attention, first-frame]
applies_to: [2d, 3d, type, ui]
confidence: medium   # perception findings are high; their transfer to feed-scroll decisions is inference
sources: [abrams-christ-2003, franconeri-simons-2003, thorpe-1996, facebook-nielsen-brief-views, youtube-engaged-views, tiktok-video-play-metrics]
---

# Hook in the first second: frame 0 is already moving

**Rule:** Frame 0 must contain visible motion, a readable subject and high figure/ground contrast; a new motion event (onset, looming, or sudden change) must start by frame 6 (0.2 s @30 fps) and the subject must be identifiable by frame 15 (0.5 s).

**Why it works:** The visual system extracts scene gist in roughly 100–150 ms (Thorpe 1996) and the onset of motion and looming (an object expanding toward the viewer) capture attention automatically, while ordinary translation of an already-moving object does not (Abrams & Christ 2003; Franconeri & Simons 2003). On autoplay feeds the swipe decision is made in this window: YouTube now counts a view from the first frame and reports "viewed vs swiped away"; Facebook/Nielsen measured ad recall lift from exposures under 1–3 s. A static or black first frame wastes the only free attention the piece gets.

**Parameters:**
- Frame 0: subject occupies ≥ 25 % of frame area OR one bold shape/word ≥ 15 % of frame width; luminance contrast subject vs background ≥ 4.5:1 (WCAG ratio as a proxy).
- First *motion onset* (something starts moving or appears) at frame 0–6 @30 fps (0–200 ms; 0–5 @24, 0–12 @60).
- Prefer looming (scale 0.6→1.0 toward camera, or dolly-in) or abrupt onset over slow drift. Drift speed alone ≥ 3 % of frame width per second if used as the only motion.
- No fade from black, no logo sting, no title card at 0–1 s. If brand must appear, it rides on the moving subject (see [[brand-presence-without-retention-loss]]).
- Audio: a transient (hit, whoosh, first beat) within 0–150 ms of frame 0 (combined visual+audio hooks scored higher in Meta/Toluna coding; see [[hook-first-3s-promise]]).
- Gist test: the first 0.5 s must be understandable as a still image (one subject, one idea).

**Use when / Avoid when:** Always for feed placements. The only exception is a deliberate "cold black → hit" opening ≤ 4 frames used as a sync flash, never longer.

**Failure → Fix:**
- Fade-in from black over 10–20 frames → start on a mid-action frame (in medias res); fade-ins at most 2 frames.
- Logo-first intro → move logo to the end card or embed it in the hero object.
- First frame is a near-empty background while elements "build in" → pre-roll the animation: render starting at the build's 40–60 % point.
- Busy frame 0 with 4+ elements competing → one focal subject; everything else ≤ 40 % opacity or out of focus.
- Thumbnail differs from frame 0 (Reels/Shorts cover) → still choose a cover, but design frame 0 as if it were the cover.

**Verifiable check:**
- `meanAbsDiff(frame0, frame3)` and `meanAbsDiff(frame3, frame6)` > 1.5 % of max pixel value (motion exists in the first 200 ms).
- Mean luminance of frame 0 between 8 % and 92 % (not black/white blank).
- Saliency/edge density of frame 0 above the piece's median frame (it is not the emptiest frame).
- No element tagged `logo` with opacity > 0 before frame 30 unless it is attached to the hero object.
- Audio: RMS in the first 150 ms ≥ −30 dBFS, or an onset detected ≤ 5 frames.

**Implementation:**
```ts
// Remotion: start in medias res — offset the hero timeline so frame 0 is mid-motion
import {useCurrentFrame, interpolate, Easing} from 'remotion';
const PREROLL = 8; // frames of the build that happen "before" frame 0
export const Hero: React.FC = () => {
  const f = useCurrentFrame() + PREROLL;
  const scale = interpolate(f, [0, 18], [0.6, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}); // looming
  return <div style={{transform: `scale(${scale})`}}>{/* subject */}</div>;
};
```

**Related:** [[hook-first-3s-promise]] [[hook-patterns-motion-graphics]] [[safe-zones-9x16]]
