// S4 end card: wordmark + tagline inside the CRITICAL safe zone; holds follow Canon C1 exactly.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/InterTight';
import {W, H, readingHoldFrames} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {DUR, tween} from '../../hefest/motion';
import {COPY, T} from './timeline';

const {fontFamily} = loadFont('normal', {weights: ['500', '800'], subsets: ['latin']});

const WM_Y = 1150; // baselines; the tagline's box ends above y 1248
const TAG_Y = 1226;
const WM_FS = 92;
const TAG_FS = 46;

export const TAGLINE_SETTLE = T.tagline + DUR.enter;
export const EXIT_START = TAGLINE_SETTLE + readingHoldFrames(COPY.tagline);

const Line: React.FC<{y: number; fs: number; start: number; exit: number; children: React.ReactNode; clipId: string}> = ({y, fs, start, exit, children, clipId}) => {
  const f = useCurrentFrame();
  const enter = tween(f, start, start + DUR.enter, fs * 1.1, 0, 'enter');
  const leave = tween(f, exit, exit + DUR.exit, 0, -fs * 1.1, 'exit');
  return (
    <g clipPath={`url(#${clipId})`}>
      <g transform={`translate(0 ${enter + leave})`}>{children}</g>
    </g>
  );
};

export const EndCard: React.FC = () => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <clipPath id="wm"><rect x={0} y={WM_Y - WM_FS * 0.8} width={W} height={WM_FS * 1.0} /></clipPath>
        <clipPath id="tg"><rect x={0} y={TAG_Y - TAG_FS * 0.85} width={W} height={TAG_FS * 1.15} /></clipPath>
      </defs>
      <Line y={WM_Y} fs={WM_FS} start={T.wordmark} exit={EXIT_START - 2} clipId="wm">
        <text x={540} y={WM_Y} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={WM_FS} letterSpacing={WM_FS * 0.2} fill={C.white}>
          {COPY.wordmark}
        </text>
      </Line>
      <Line y={TAG_Y} fs={TAG_FS} start={T.tagline} exit={EXIT_START} clipId="tg">
        <text x={540} y={TAG_Y} textAnchor="middle" fontFamily={fontFamily} fontWeight={500} fontSize={TAG_FS} letterSpacing={TAG_FS * 0.02} fill={C.ash}>
          {COPY.tagline}
        </text>
      </Line>
    </svg>
  </AbsoluteFill>
);
