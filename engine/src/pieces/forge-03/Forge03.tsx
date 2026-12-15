// forge-03 — flat 2D graphic cinema. Mother shape: the ember blade. No glow, no faux-3D.
//
// [S1] 0–60    The blade rips across the frame (moving on frame 0). EVERY rises; CUT is sliced in two on beat 2.
//     ── bridge 1 @60: the blade opens vertically into a field of ember (letterboxed)
// [S2] 60–120  HAS / A, black, huge, cropped by the frame; slow push-in.
//     ── bridge 2 @120: the field cracks open from the centre: two slabs slide apart, erasing the type
// [S3] 120–195 In the gap: the blade returns as a line; "every cut has a" types on; "bridge." rises.
//     ── bridge 3 @195: the slabs close, shrink and cool to bone — they ARE the H; the line becomes its bar
// [S4] 195–285 HEFEST / Forged in code.
//     ── bridge 4 @285: the H collapses into the blade, which whips out right and re-enters at frame 0 (loop)
//
// 120 BPM, 1 beat = 15 frames: slice (30) and all bridges (60, 120, 195, 285) on beats. 300 frames = 5 bars.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {noise2D} from '@remotion/noise';
import {W, H, SHUTTER, readingHoldFrames} from '../../hefest/canon';
import {DUR, ease, springAt, tween} from '../../hefest/motion';
import {Grain, Vignette} from '../../hefest/finishing';
import {DISPLAY, MONO, P, SERIF} from './look';

export const DURATION = 300;
export const CUTS = [60, 120, 195, 285];
const BLADE = {y: 1000, h: 16};
const BOX = {y0: 180, y1: 1740}; // letterbox of the field
type R = {x0: number; y0: number; x1: number; y1: number};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lr = (a: R, b: R, t: number): R => ({x0: lerp(a.x0, b.x0, t), y0: lerp(a.y0, b.y0, t), x1: lerp(a.x1, b.x1, t), y1: lerp(a.y1, b.y1, t)});
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * Math.min(1, Math.max(0, t)))).join(',')})`;
const Rect: React.FC<{r: R; fill: string}> = ({r, fill}) => <rect x={r.x0} y={r.y0} width={Math.max(0, r.x1 - r.x0)} height={Math.max(0, r.y1 - r.y0)} fill={fill} />;

const T = {
  slice: 30,
  b1: [48, 72] as const,
  has: 62,
  b2: [108, 132] as const,
  line: 126,
  mono: 128,
  bridgeWord: 136,
  b3: [180, 210] as const,
  wordmark: 212,
  tagline: 220,
  collapse: [272, 288] as const,
  whip: [288, 300] as const,
};
const TAG = 'Forged in code.';
const TAG_EXIT = T.tagline + DUR.enter + readingHoldFrames(TAG);
const UP_L: R = {x0: 318, y0: 560, x1: 468, y1: 1020};
const UP_R: R = {x0: 612, y0: 560, x1: 762, y1: 1020};
const BAR: R = {x0: 468, y0: 752, x1: 612, y1: 844};

const tc = (f: number) => `00:00:${String(Math.floor(f / 30)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`;

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const shakeA = f >= T.slice && f < T.slice + 12 ? 8 * Math.exp(-(f - T.slice) / 3.5) : 0;
  const shakeB = f >= T.b3[1] && f < T.b3[1] + 10 ? 5 * Math.exp(-(f - T.b3[1]) / 3) : 0;
  const sx = (shakeA + shakeB) * noise2D('x', f * 0.9, 0);
  const sy = (shakeA + shakeB) * noise2D('y', f * 0.9, 0);

  // ---------- S1: the blade and the sliced word ----------
  const head = 1120 - 920 * Math.exp(-f / 4); // already moving on frame 0, decelerating hard
  const sliceOff = tween(f, T.slice, T.slice + 8, 0, 44, 'enter');
  const every = tween(f, 4, 4 + DUR.enter + 4, 300, 0, 'enter');
  const cutTop = tween(f, 8, 8 + DUR.enter + 4, 330, 0, 'enter');
  const cutBot = tween(f, 10, 10 + DUR.enter + 4, -330, 0, 'enter');
  const p1 = ease('bridge', (f - T.b1[0]) / (T.b1[1] - T.b1[0]));
  const field: R = {x0: -60, x1: W + 60, y0: lerp(BLADE.y, BOX.y0, p1), y1: lerp(BLADE.y + BLADE.h, BOX.y1, p1)};

  // ---------- S2: HAS A on ember; bridge 2 cracks the field open ----------
  const hasX = tween(f, T.has, T.has + DUR.enter + 2, -980, 86, 'enter');
  const aX = tween(f, T.has + 4, T.has + 4 + DUR.enter + 2, -980, 86, 'enter');
  const push = tween(f, 76, T.b2[1], 1, 1.045, 'transfer');
  const gapOpen = ease('bridge', (f - T.b2[0]) / (T.b2[1] - T.b2[0])) * 240 + tween(f, T.b2[1], T.b3[0], 0, 12, 'transfer');

  // ---------- S3 -> S4: slabs become the H ----------
  const p3 = ease('bridge', (f - T.b3[0]) / (T.b3[1] - T.b3[0]));
  const slabL0: R = {x0: -60, y0: BOX.y0, x1: 540 - gapOpen, y1: BOX.y1};
  const slabR0: R = {x0: 540 + gapOpen, y0: BOX.y0, x1: W + 60, y1: BOX.y1};
  const land = f >= T.b3[1] - 2 ? (1 - springAt(f, 30, T.b3[1] - 2, 'pop')) * 46 : 0;
  let upL = lr(slabL0, UP_L, p3);
  let upR = lr(slabR0, UP_R, p3);
  upL = {...upL, y0: upL.y0 + land};
  upR = {...upR, y0: upR.y0 + land};
  const lineHalf = tween(f, T.line, T.line + DUR.enter, 0, 240, 'enter') + tween(f, T.b2[1], T.b3[0], 0, 12, 'transfer');
  const line0: R = {x0: 540 - lineHalf, y0: 958, x1: 540 + lineHalf, y1: 968};
  let bar = lr(line0, BAR, p3);

  // ---------- loop: the H collapses into the blade and whips out right ----------
  const pc = ease('accel', (f - T.collapse[0]) / (T.collapse[1] - T.collapse[0]));
  if (f >= T.collapse[0]) {
    const flat = (r: R): R => ({...r, y0: lerp(r.y0, BLADE.y, pc), y1: lerp(r.y1, BLADE.y + BLADE.h, pc)});
    upL = flat(UP_L);
    upR = flat(UP_R);
    bar = flat(BAR);
  }
  const whipT = Math.max(0, (f - T.whip[0]) / (T.whip[1] - T.whip[0]));
  const whip = 1150 * whipT * whipT;
  const coolTo = f >= T.collapse[0] ? 1 - pc : p3; // ember -> bone (the H), back to ember (the blade)
  const slabColor = mix(P.ember, P.bone, coolTo);

  const s1 = f < T.b1[1];
  const s2 = f >= T.b1[0] && f < T.b2[1] + 2;
  const s3plus = f >= T.b2[0];

  // texts in S3
  const monoText = 'EVERY CUT HAS A';
  const monoN = Math.floor(tween(f, T.mono, T.mono + 18, 0, monoText.length, 'transfer'));
  const s3Exit = tween(f, T.b3[0] - 2, T.b3[0] + 8, 0, -320, 'exit'); // fully out of its clip before the slabs close
  const bridgeLetters = 'bridge.'.split('');

  // S4 texts
  const wmLetters = 'HEFEST'.split('');
  const tagDy = tween(f, T.tagline, T.tagline + DUR.enter, 70, 0, 'enter') + tween(f, TAG_EXIT, TAG_EXIT + DUR.exit, 0, 70, 'exit');
  const wmExit = tween(f, TAG_EXIT - 2, TAG_EXIT + DUR.exit - 2, 0, 130, 'exit');

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <clipPath id="aboveBlade"><rect x={0} y={0} width={W} height={BLADE.y} /></clipPath>
        <clipPath id="belowBlade"><rect x={0} y={BLADE.y + BLADE.h} width={W} height={H} /></clipPath>
        <clipPath id="fieldClip"><rect x={-60} y={field.y0} width={W + 120} height={field.y1 - field.y0} /></clipPath>
        <clipPath id="slabs">
          <rect x={-60} y={BOX.y0} width={Math.max(0, 600 - gapOpen)} height={BOX.y1 - BOX.y0} />
          <rect x={540 + gapOpen} y={BOX.y0} width={W} height={BOX.y1 - BOX.y0} />
        </clipPath>
        <clipPath id="bridgeClip"><rect x={0} y={700} width={W} height={252} /></clipPath>
        <clipPath id="wmClip"><rect x={0} y={1080} width={W} height={100} /></clipPath>
        <clipPath id="tagClip"><rect x={0} y={1186} width={W} height={66} /></clipPath>
        <linearGradient id="bladeGrad" x1="0" x2="1">
          <stop offset="0" stopColor={P.ember} stopOpacity="0" />
          <stop offset="0.22" stopColor={P.ember} />
          <stop offset="1" stopColor={P.ember} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={P.black} />
      <g transform={`translate(${sx} ${sy})`}>
        {s1 && (
          <>
            <g clipPath="url(#aboveBlade)">
              <g transform={`translate(0 ${every})`}>
                <text x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing={-10} fill={P.bone}>EVERY</text>
              </g>
              <g transform={`translate(${-sliceOff} ${cutTop})`}>
                <text x={540} y={1110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={380} letterSpacing={-16} fill={P.bone}>CUT</text>
              </g>
            </g>
            <g clipPath="url(#belowBlade)">
              <g transform={`translate(${sliceOff} ${cutBot})`}>
                <text x={540} y={1110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={380} letterSpacing={-16} fill={P.bone}>CUT</text>
              </g>
            </g>
            {/* the blade: a gradient tail behind a hard head; it is the field's first state */}
            {f < T.b1[0] ? (
              <rect x={head - 1400} y={BLADE.y} width={1400} height={BLADE.h} fill="url(#bladeGrad)" />
            ) : (
              <Rect r={field} fill={P.ember} />
            )}
          </>
        )}

        {s2 && (
          <g clipPath={f >= T.b2[0] ? 'url(#slabs)' : 'url(#fieldClip)'}>
            <Rect r={{x0: -60, y0: field.y0, x1: W + 60, y1: field.y1}} fill={P.ember} />
            <g transform={`translate(540 960) scale(${push}) translate(-540 -960)`}>
              <text x={hasX} y={900} fontFamily={DISPLAY} fontWeight={900} fontSize={420} letterSpacing={-20} fill={P.black}>HAS</text>
              <text x={aX} y={1290} fontFamily={DISPLAY} fontWeight={900} fontSize={420} letterSpacing={-20} fill={P.black}>A</text>
            </g>
          </g>
        )}

        {s3plus && f < T.whip[1] && (
          <g transform={`translate(${whip} 0)`}>
            {f < T.b3[0] + 10 && (
              <g transform={`translate(0 ${s3Exit})`}>
                <text x={540} y={700} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={4} fill={P.ash}>{monoText.slice(0, monoN)}</text>
                <g clipPath="url(#bridgeClip)">
                  {(() => {
                    const widths = [64, 52, 36, 72, 72, 66, 36]; // Instrument Serif italic @170px
                    let x = 540 - widths.reduce((a, b) => a + b, 0) / 2;
                    return bridgeLetters.map((ch, i) => {
                      const dy = tween(f, T.bridgeWord + i * 2, T.bridgeWord + i * 2 + DUR.enter, 230, 0, 'enter');
                      const el = <text key={i} x={x} y={900 + dy} fontFamily={SERIF} fontStyle="italic" fontSize={170} fill={P.bone}>{ch}</text>;
                      x += widths[i];
                      return el;
                    });
                  })()}
                </g>
              </g>
            )}
            {f >= T.b2[1] - 2 && <Rect r={bar} fill={P.ember} />}
            {f >= T.b2[1] && (
              <>
                <Rect r={upL} fill={slabColor} />
                <Rect r={upR} fill={slabColor} />
              </>
            )}
          </g>
        )}

        {f >= T.wordmark && f < T.collapse[1] && (
          <>
            <g clipPath="url(#wmClip)">
              <g transform={`translate(0 ${wmExit})`}>
                {wmLetters.map((ch, i) => {
                  const dy = tween(f, T.wordmark + i * 2, T.wordmark + i * 2 + DUR.enter, 110, 0, 'enter');
                  return <text key={i} x={540 + (i - 2.5) * 96} y={1170 + dy} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={96} fill={P.bone}>{ch}</text>;
                })}
              </g>
            </g>
            <g clipPath="url(#tagClip)">
              <text x={540} y={1236 + tagDy} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={54} fill={P.ash}>{TAG}</text>
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

// Cinema chrome: frame counter, section and live timecode in mono. Black on ember, ash on black.
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const onEmber = f >= 66 && f < 186;
  const c = onEmber ? P.black : P.ash;
  const n = f < 60 ? '01' : f < 120 ? '02' : f < 195 ? '03' : '04';
  const label = (x: number, y: number, t: string, anchor: 'start' | 'end' = 'start') => (
    <text x={x} y={y} fontFamily={MONO} fontSize={24} letterSpacing={3} fill={c} textAnchor={anchor}>{t}</text>
  );
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        {label(120, 300, 'HEFEST')}
        {label(888, 300, `${n} / 04`, 'end')}
        {label(120, 1640, tc(f))}
        {label(888, 1640, 'EVERY CUT HAS A BRIDGE', 'end')}
      </svg>
    </AbsoluteFill>
  );
};

const FAST: Array<[number, number]> = [[0, 14], [T.slice, T.slice + 8], [T.b1[0], T.b1[1]], [T.has, T.has + 14], [T.b2[0], T.b2[1]], [T.b3[0], T.b3[1] + 4], [T.collapse[0], DURATION]];
const Blur: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return FAST.some(([a, b]) => f >= a && f < b) ? <CameraMotionBlur shutterAngle={SHUTTER} samples={10}>{children}</CameraMotionBlur> : <>{children}</>;
};

export const Forge03: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: P.black}}>
    <Blur><AbsoluteFill><Scene /></AbsoluteFill></Blur>
    <Chrome />
    <Vignette strength={0.3} />
    <Grain opacity={0.09} />
    <Audio src={staticFile('audio/forge-03.wav')} />
  </AbsoluteFill>
);
