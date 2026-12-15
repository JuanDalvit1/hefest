// Executable form of knowledge/CANON.md. Scene code imports rules from here, never re-types them.

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** C1 — seconds a text block must stay fully settled before its exit starts. */
export const readingHoldSeconds = (text: string): number => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.replace(/\s+/g, '').length;
  return Math.max(0.83, 0.4 + 0.3 * words, chars / 15);
};
export const readingHoldFrames = (text: string, fps = FPS) =>
  Math.ceil(readingHoldSeconds(text) * fps);

/** C2 — bridge alignment tolerances (PASS band; WARN band only for hidden bridges). */
export const BRIDGE_TOL = {
  centroidPctDiag: {pass: 2, warn: 3},
  scaleRatio: {pass: [0.9, 1.1], warn: [0.85, 1.18]},
  directionDeg: {pass: 15, warn: 25},
  speedRatio: {pass: [0.8, 1.25], warn: [0.7, 1.4]},
  deltaE: {pass: 5, warn: 8},
} as const;

/** C4 — 9:16 safe zones on 1080x1920. */
export const SAFE = {
  critical: {x0: 120, x1: 888, y0: 288, y1: 1248, railY: 840, railX1: 780},
  text: {x0: 60, x1: 930, y0: 220, y1: 1440},
} as const;

export const inCritical = (x0: number, y0: number, x1: number, y1: number) => {
  const c = SAFE.critical;
  const rightLimit = y1 >= c.railY ? c.railX1 : c.x1;
  return x0 >= c.x0 && x1 <= rightLimit && y0 >= c.y0 && y1 <= c.y1;
};

/** C5 — shutter angle used by every engine. */
export const SHUTTER = 180;

/** Max shot length (doctrine §3). */
export const MAX_SHOT_FRAMES = 3 * FPS;

/** Beat grid: computed from the song start, never by accumulating a rounded step. */
export const beatFrame = (i: number, bpm: number, fps = FPS, offsetFrames = 0) =>
  Math.round(offsetFrames + (i * fps * 60) / bpm);
