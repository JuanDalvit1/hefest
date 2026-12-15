// forge-01 — the transformation chain. Every cut names its bridge (doctrine §5).
//
// [S1] 0–75    Cold steel H. A molten drop falls (moving on frame 0), hits the crossbar on beat 1,
//              spreads into it (circle -> capsule morph) and welds the mark alight.
//     ── bridge 1 @75: dive into the crossbar (scale-through, log zoom, peak speed on the cut)
// [S2] 75–150  Inside the white-hot metal: "No hard cuts." The period is the next bridge.
//     ── bridge 2 @150: the period becomes a mask that opens onto the 3D forge (object-as-mask)
// [S3] 150–240 3D: the Sculta-modelled H, orbit + push-in, sparks rising off the crossbar.
//     ── bridge 3 @240: camera pushes into the glowing crossbar; light washes the frame (motivated flood)
// [S4] 240–330 The mark lands, HEFEST / "Forged in code.", the crossbar cools, a new drop falls: seamless loop.
//
// Music grid: 120 BPM -> 1 beat = 15 frames. Impact (15) and all three bridges (75, 150, 240) sit on beats.
import {FPS, beatFrame} from '../../hefest/canon';

export const BPM = 120;
export const beat = (i: number) => beatFrame(i, BPM, FPS);

export const DURATION = 330; // 22 beats, loops on a beat

export const T = {
  impact: beat(1), // 15
  morphEnd: beat(1) + 10,
  driftStart: 20,
  b1: {start: 60, cut: beat(5), end: 90}, // peak at 75
  text: {start: 78},
  b2: {start: 136, cut: beat(10), end: 164}, // peak at 150
  s3: {start: 136, end: 254},
  b3: {start: 226, cut: beat(16), end: 254}, // peak at 240
  s4: {land: 262},
  wordmark: 252,
  tagline: 260,
  coolStart: 306,
  coolEnd: 328,
} as const;

// The 2D mark (px on 1080x1920), scaled so the whole logo sits inside the CRITICAL safe zone.
export const MARK = {
  cx: 540,
  cy: 820,
  scale: 0.8,
  // Same proportions as models/h-ingot.sculta (1 px = 1 mm): thick uprights, short fused bar.
  upright: {w: 175, h: 520, offset: 157.5}, // centre offset from cx
  bar: {w: 168, h: 120, r: 12, dy: -18, visibleW: 140}, // dy: bar sits slightly above the centre
} as const;

// Drop: y(f) = y0 + v0 f + g f^2 / 2, hits the crossbar centre exactly on the impact beat.
export const DROP = {
  r: 40,
  y0: 180,
  v0: 30,
  g: (2 * (MARK.cy + MARK.bar.dy * MARK.scale - 180 - 30 * 15)) / (15 * 15),
} as const;
export const dropY = (f: number) => DROP.y0 + DROP.v0 * f + 0.5 * DROP.g * f * f;
export const dropV = (f: number) => DROP.v0 + DROP.g * f;

export const COPY = {
  s2: ['No', 'hard', 'cuts'],
  s2Full: 'No hard cuts.',
  wordmark: 'HEFEST',
  tagline: 'Forged in code.',
} as const;
