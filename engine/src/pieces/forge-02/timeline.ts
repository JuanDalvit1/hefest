// forge-02 — 100% motion graphics. Mother shape: the white-hot bar. Everything is born from it.
//
// [S1] 0–60     A molten drop falls (moving on frame 0), hits the floor on beat 1 and splashes into a horizon line.
//     ── bridge A @60: the horizon RISES INTO THE H — outer segments climb and cool into steel uprights,
//                      the middle lifts and thickens into the molten bar (one continuous transformation)
// [S2] 60–105   The forged H settles, sparks off the weld, light breathes.
//     ── bridge B @105: dive into the bar (log zoom; peak speed on the cut)
// [S3] 105–195  Inside the metal: "No hard cuts." — then "cuts" melts, the period becomes a drop and the
//               molten field drains downward with it.
//     ── bridge C @195: fall-through — the drop leaves the bottom and re-enters the top at the same velocity
// [S4] 195–270  The drop hits the floor, ripples spread, the H rises out of the liquid floor, HEFEST.
//     ── bridge D @270: the H cools and sinks back into the floor
// [S5] 270–300  Darkness, a new drop falls: frame 299 hands over to frame 0 (seamless loop).
//
// 120 BPM -> 1 beat = 15 frames. Impact, bridges A, B, C, D sit on beats (15, 60, 105, 195, 270). Loop = 5 bars.
import {FPS, beatFrame} from '../../hefest/canon';

export const BPM = 120;
export const beat = (i: number) => beatFrame(i, BPM, FPS);
export const DURATION = 300;
export const CUTS = [60, 105, 195, 270];

export const FLOOR_Y = 1028;

// H geometry on screen (1080x1920). Proportions = models/h-ingot.sculta x 0.8 (thick uprights, short fused bar).
export const H = {
  cx: 540,
  upW: 171, // x1.22 of the first cut: the hero fills ~45% of the width and still ends at x 780 (CRITICAL zone)
  upH: 508,
  gap: 136,
  barH: 117,
  barDy: -17, // bar centre above the H centre
};
export const H_TOP = FLOOR_Y - H.upH;
export const H_CY = FLOOR_Y - H.upH / 2;
export const BAR_CY = H_CY + H.barDy;
export type Rect = {x0: number; y0: number; x1: number; y1: number};
export const FINAL = {
  left: {x0: H.cx - H.gap / 2 - H.upW, y0: H_TOP, x1: H.cx - H.gap / 2, y1: FLOOR_Y},
  right: {x0: H.cx + H.gap / 2, y0: H_TOP, x1: H.cx + H.gap / 2 + H.upW, y1: FLOOR_Y},
  bar: {x0: H.cx - H.gap / 2, y0: BAR_CY - H.barH / 2, x1: H.cx + H.gap / 2, y1: BAR_CY + H.barH / 2},
} satisfies Record<string, Rect>;
// The horizon line the splash becomes: three segments that will become left upright, bar, right upright.
const LT = 5; // half thickness
export const LINE = {
  left: {x0: H.cx - 366, y0: FLOOR_Y - LT, x1: H.cx - 85, y1: FLOOR_Y + LT},
  bar: {x0: H.cx - 85, y0: FLOOR_Y - LT, x1: H.cx + 85, y1: FLOOR_Y + LT},
  right: {x0: H.cx + 85, y0: FLOOR_Y - LT, x1: H.cx + 366, y1: FLOOR_Y + LT},
} satisfies Record<string, Rect>;

export const T = {
  impact: beat(1), // 15
  lineOpen: [15, 33],
  a: {start: 45, cut: beat(4), end: 75},
  settle: 75,
  b: {start: 90, cut: beat(7), end: 120},
  text: 108,
  melt: 167,
  dotFall: 176,
  drain: 178,
  c: beat(13), // 195 fall-through
  impact2: 203,
  rise: [206, 232],
  ignite: 228,
  wordmark: 220,
  tagline: 224,
  coolStart: 258,
  d: {start: 262, cut: beat(18), end: 290}, // sink
  loopDrop: 292,
} as const;

// Loop drop (S5 -> S1): y(f) = y0 + v0 f + g f^2 / 2, hits the floor on the impact beat.
export const DROP = {r: 40, y0: 180, v0: 30, g: (2 * (FLOOR_Y - 180 - 30 * 15)) / (15 * 15)};
export const dropY = (f: number) => DROP.y0 + DROP.v0 * f + 0.5 * DROP.g * f * f;
export const dropV = (f: number) => DROP.v0 + DROP.g * f;

export const COPY = {s3: 'No hard cuts.', wordmark: 'HEFEST', tagline: 'Forged in code.'} as const;

// S3 text layout (baselines) and the period's fall: S4's drop continues with the same gravity and exit speed.
export const FS = 205;
export const LINE1_Y = 830;
export const LINE2_Y = LINE1_Y + FS * 0.98;
export const DOT_R = FS * 0.1;
export const DOT_Y = LINE2_Y - FS * 0.1;
const FALL_T = T.c - T.dotFall; // frames from release to leaving the bottom edge
export const S3_G = (2 * (1920 + 60 - DOT_Y)) / (FALL_T * FALL_T);
export const S3_V_EXIT = S3_G * FALL_T;
