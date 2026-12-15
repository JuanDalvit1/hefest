// S4 end card: HEFEST / "Forged in code." inside the CRITICAL zone; hold per Canon C1.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/InterTight';
import {W, H as CH, readingHoldFrames} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {DUR, tween} from '../../hefest/motion';
import {COPY, T} from './timeline';

const {fontFamily} = loadFont('normal', {weights: ['500', '800'], subsets: ['latin']});
const WM_Y = 1158;
const TAG_Y = 1228;
const WM_FS = 88;
const TAG_FS = 44;
export const EXIT = T.tagline + DUR.enter + readingHoldFrames(COPY.tagline);

const Line: React.FC<{y: number; fs: number; start: number; exit: number; children: React.ReactNode; id: string}> = ({y, fs, start, exit, children, id}) => {
  const f = useCurrentFrame();
  const dy = tween(f, start, start + DUR.enter, fs * 1.1, 0, 'enter') + tween(f, exit, exit + DUR.exit, 0, fs * 1.1, 'exit');
  return (
    <>
      <defs><clipPath id={id}><rect x={0} y={y - fs * 0.85} width={W} height={fs * 1.1} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><g transform={`translate(0 ${dy})`}>{children}</g></g>
    </>
  );
};

export const EndCard: React.FC = () => (
  <AbsoluteFill>
    <svg width={W} height={CH} viewBox={`0 0 ${W} ${CH}`}>
      <Line y={WM_Y} fs={WM_FS} start={T.wordmark} exit={EXIT - 2} id="wm">
        <text x={W / 2} y={WM_Y} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={WM_FS} letterSpacing={WM_FS * 0.22} fill={C.white}>{COPY.wordmark}</text>
      </Line>
      <Line y={TAG_Y} fs={TAG_FS} start={T.tagline} exit={EXIT} id="tg">
        <text x={W / 2} y={TAG_Y} textAnchor="middle" fontFamily={fontFamily} fontWeight={500} fontSize={TAG_FS} letterSpacing={TAG_FS * 0.03} fill={C.ash}>{COPY.tagline}</text>
      </Line>
    </svg>
  </AbsoluteFill>
);
