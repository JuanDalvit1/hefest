---
id: safe-areas-9x16
layer: 7-cinematic
tags: [composition, safe-area, 9x16, tiktok, reels, shorts, captions, cta]
applies_to: [2d, 3d, type, ui]
confidence: medium
sources: [safe-zone-guides, meta-reels-specs]
---

# Platform safe areas for 9:16

> **Canon override:** where this card disagrees with [Canon C4 — 9:16 safe zones](../../CANON.md#c4--916-safe-zones-1080×1920), the canon wins.

**Rule:** Keep all critical content (text, faces' eyes, logo, CTA, product key detail) inside the Hefest **TEXT zone** — x 60–930, y 220–1440 on 1080×1920 — and CTA, price, logo, claims and anything cross-posted or paid inside the **CRITICAL zone** x 120–888, y 288–1248 (x ≤ 780 where y ≥ 840); backgrounds and motion still fill the whole frame.

**Why it works:** TikTok, Reels and Shorts overlay UI that varies by platform, app version and ad vs organic: top bar (account/following/search), right rail (like/comment/share/avatar, ~120–190 px wide), and a tall bottom block (caption, username, music, CTA button, progress bar). Platforms change this UI several times a year and publish fixed margins mainly for ads, so a conservative union is the only stable rule. Feed and profile-grid previews also crop the 9:16 frame to roughly 4:5 or 3:4 around the centre.

**Parameters (1080×1920):**

| Zone | Universal (organic) | Ad box (strict, union of published ad specs) |
|---|---|---|
| Top margin | 220 px (11.5%) | 288 px (15%) |
| Bottom margin | 420 px (22%) | 672 px (35%) |
| Left margin | 60 px (5.5%) | 65 px (6%) |
| Right margin | 140 px (13%) | 192 px (18%) |
| Safe box | 880 × 1280 | 823 × 960 |

- Reported per-platform figures (third-party guides; ad specs): Shorts ads top 288 / right 192 / bottom 672 / left 48; Reels/Stories ads top ≈ 269, sides ≈ 65, bottom ≈ 672; TikTok organic guides cite top ~108–150, right ~120, bottom ~320–480. Sources disagree — trust the union, re-verify per campaign.
- **Grid/feed crops:** keep the hook frame's title and subject inside the centre 1080×1350 (4:5, y 285–1635) and ideally the centre 1080×1440 (3:4, y 240–1680) for profile-grid thumbnails.
- **Captions** (burned-in subtitles): baseline zone y 1180–1450 (above bottom UI), never below 1500; max width 880 px; 2 lines max.
- **CTA / end card:** centre at y ≈ 1000–1200, inside the ad box when paid.
- **First frame** (thumbnail/hook): headline in y 300–900 band.
- Motion paths may pass through unsafe zones; resting positions (holds ≥ 0.3 s) of critical content may not.

**Use when / Avoid when:** All 9:16 deliveries. For 16:9 YouTube use the classic 90% action / 80% title safe instead. Avoid shrinking the whole composition to fit the safe box (empty borders look amateur) — only critical elements obey it.

**Failure → Fix:**
- Caption collides with platform caption/username → move up to y ≤ 1450 or shorten to 1 line.
- Logo top-left hidden by "Following/For You" bar → move below y 220 or to centre-top region.
- Right-aligned price/CTA under the like/share rail → align left or centre.
- Hook text cropped in grid preview → keep inside centre 3:4.

**Verifiable check:** Code: every element tagged `critical` has its resting bbox inside the chosen box (organic or ad). Frames: render the overlay guide on key frames and assert no text/face-landmark pixels outside the box during holds ≥ 9 frames (0.3 s @30).

**Implementation:**
```tsx
import {AbsoluteFill, getRemotionEnvironment} from 'remotion';

export const SAFE = {
  organic: {left: 60, right: 140, top: 220, bottom: 420},
  ad: {left: 65, right: 192, top: 288, bottom: 672},
} as const;

export const insideSafe = (b: {x: number; y: number; w: number; h: number}, z = SAFE.organic, W = 1080, H = 1920) =>
  b.x >= z.left && b.y >= z.top && b.x + b.w <= W - z.right && b.y + b.h <= H - z.bottom;

export const SafeGuide: React.FC<{zone?: keyof typeof SAFE}> = ({zone = 'organic'}) => {
  if (!getRemotionEnvironment().isStudio) return null;   // never rendered into the video
  const z = SAFE[zone];
  return <AbsoluteFill style={{left: z.left, right: z.right, top: z.top, bottom: z.bottom, outline: '2px dashed rgba(255,0,80,.7)', pointerEvents: 'none'}} />;
};
```

**Related:** [[composition-9x16]] [[frame-rate-choice]]
