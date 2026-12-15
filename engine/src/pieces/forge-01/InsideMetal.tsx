// S2: inside the white-hot crossbar. Copy enters per word; the period is bridge 2.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useDelayRender} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {loadFont} from '@remotion/google-fonts/InterTight';
import {W, H} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {DUR, springAt, tween} from '../../hefest/motion';
import {COPY, T} from './timeline';

export const FS = 210; // px; 3 words per shot, inside the TEXT zone
const {fontFamily, waitUntilDone} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const LS = -0.035;

/** Real glyph widths, measured once the font is loaded (render is held until then). */
const useWidths = (words: readonly string[]) => {
  const {delayRender, continueRender} = useDelayRender();
  const [handle] = useState(() => delayRender('Measuring S2 copy'));
  const [widths, setWidths] = useState<number[] | null>(null);
  useEffect(() => {
    waitUntilDone().then(() => {
      setWidths(words.map((text) => measureText({text, fontFamily, fontSize: FS, fontWeight: '800', letterSpacing: `${LS * FS}px`, validateFontIsLoaded: true}).width));
      continueRender(handle);
    });
  }, [words, handle, continueRender]);
  return widths;
};
const LINE1 = ['No', 'hard'] as const;
const GAP = FS * 0.26;

const LINE1_Y = 790; // baselines
const LINE2_Y = LINE1_Y + FS * 0.98;
// "cuts" is end-anchored so the period's centre is known without measuring glyphs.
const CUTS_END_X = 540 + 175;
export const DOT = {x: CUTS_END_X + FS * 0.16, y: LINE2_Y - FS * 0.1, r: FS * 0.1};

const Word: React.FC<{text: string; x: number; y: number; start: number; anchor: 'start' | 'middle' | 'end'}> = ({text, x, y, start, anchor}) => {
  const f = useCurrentFrame();
  const rise = tween(f, start, start + DUR.enter, FS * 1.05, 0, 'enter');
  return (
    <text x={x} y={y + rise} textAnchor={anchor} fontFamily={fontFamily} fontWeight={800} fontSize={FS}
      letterSpacing={LS * FS} fill={C.obsidian}>
      {text}
    </text>
  );
};

export const InsideMetal: React.FC = () => {
  const f = useCurrentFrame();
  const s = T.text.start;
  const shimmer = tween(f, T.b1.cut + 10, T.b1.cut + 28, 0, 1, 'transfer');
  const dot = springAt(f, 30, s + 3 * DUR.stagger + 4, 'pop');
  const w = useWidths(LINE1);
  const x0 = w ? 540 - (w[0] + GAP + w[1]) / 2 : 0;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="heat" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.009" numOctaves={3} seed={7} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.42  0 0 0 0 0.12  1.4 0 0 0 -0.62" />
          </filter>
          <clipPath id="l1"><rect x={0} y={LINE1_Y - FS * 0.82} width={W} height={FS * 1.02} /></clipPath>
          <clipPath id="l2"><rect x={0} y={LINE2_Y - FS * 0.82} width={W} height={FS * 1.02} /></clipPath>
        </defs>
        <rect width={W} height={H} fill={C.white} />
        <g opacity={0.5 * shimmer} transform={`translate(0 ${-((f * 2.2) % 400)})`}>
          <rect width={W} height={H + 400} filter="url(#heat)" />
        </g>
        <g clipPath="url(#l1)">
          {w && <Word text="No" x={x0} y={LINE1_Y} start={s} anchor="start" />}
          {w && <Word text="hard" x={x0 + w[0] + GAP} y={LINE1_Y} start={s + DUR.stagger} anchor="start" />}
        </g>
        <g clipPath="url(#l2)">
          <Word text="cuts" x={CUTS_END_X} y={LINE2_Y} start={s + 2 * DUR.stagger} anchor="end" />
        </g>
        <circle cx={DOT.x} cy={DOT.y} r={DOT.r * dot} fill={C.obsidian} />
      </svg>
    </AbsoluteFill>
  );
};

export const S2_TEXT = COPY.s2Full;
