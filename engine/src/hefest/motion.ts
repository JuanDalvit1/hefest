// C6 — the single source of motion tokens. Scene code never writes literal curves or springs.
import {Easing, interpolate, spring} from 'remotion';

export const CURVES = {
  enter: [0.16, 1, 0.3, 1], // expo-out: 90% of the travel in the first third
  exit: [0.3, 0, 0.8, 0.15], // M3 emphasized accelerate
  transfer: [0.2, 0, 0, 1], // M3 standard
  bridge: [0.65, 0, 0.35, 1], // one curve across both sides of a cut; peak speed at the middle
  accel: [0.7, 0, 0.84, 0], // expo-in, for pushes that end in a cut
} as const;

export type CurveName = keyof typeof CURVES;

const EASE = Object.fromEntries(
  Object.entries(CURVES).map(([k, [a, b, c, d]]) => [k, Easing.bezier(a, b, c, d)]),
) as Record<CurveName, (t: number) => number>;

export const ease = (name: CurveName, t: number) => EASE[name](Math.min(1, Math.max(0, t)));

/** Tween between two values over [f0, f1] with a named curve (clamped). */
export const tween = (frame: number, f0: number, f1: number, from: number, to: number, curve: CurveName) =>
  interpolate(frame, [f0, f1], [from, to], {
    easing: EASE[curve],
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Logarithmic zoom: perceived speed is uniform in log-scale, so the peak lands where the curve peaks. */
export const logZoom = (frame: number, f0: number, f1: number, z0: number, z1: number, curve: CurveName) => {
  const p = ease(curve, (frame - f0) / (f1 - f0));
  return Math.exp(Math.log(z0) + p * (Math.log(z1) - Math.log(z0)));
};

/** Springs chosen by damping ratio (overshoot depends only on zeta). */
export const SPRINGS = {
  premium: {mass: 1, stiffness: 180, damping: 21}, // zeta ~0.78, ~2% overshoot
  pop: {mass: 1, stiffness: 260, damping: 17}, // zeta ~0.53, ~14% overshoot — accents only
  settle: {mass: 1, stiffness: 120, damping: 22}, // zeta 1.0, no overshoot
} as const;

export const springAt = (frame: number, fps: number, start: number, name: keyof typeof SPRINGS) =>
  spring({frame: frame - start, fps, config: SPRINGS[name]});

/** Durations in frames @30fps. Exit = 0.75 x entrance (Canon C3). */
export const DUR = {enter: 14, exit: 11, stagger: 3, morph: 10} as const;
