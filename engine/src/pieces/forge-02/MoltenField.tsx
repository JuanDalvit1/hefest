// S3: inside the molten bar. "No hard cuts." — "cuts" melts, the period falls as a drop and the field drains with it.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useDelayRender} from 'remotion';
import {loadFont} from '@remotion/google-fonts/InterTight';
import {measureText} from '@remotion/layout-utils';
import {W, H as CH} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {DUR, springAt, tween} from '../../hefest/motion';
import {DOT_R, DOT_Y, FS, LINE1_Y, LINE2_Y, S3_G, T} from './timeline';

const {fontFamily, waitUntilDone} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const LS = -0.035 * FS;
const PIECES = ['No', 'hard', 'c', 'cu', 'cut', 'cuts'] as const;
const GAP = FS * 0.26;

const useWidths = () => {
  const {delayRender, continueRender} = useDelayRender();
  const [handle] = useState(() => delayRender('Measuring S3 copy'));
  const [w, setW] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    waitUntilDone().then(() => {
      setW(Object.fromEntries(PIECES.map((t) => [t, measureText({text: t, fontFamily, fontSize: FS, fontWeight: '800', letterSpacing: `${LS}px`, validateFontIsLoaded: true}).width])));
      continueRender(handle);
    });
  }, [handle, continueRender]);
  return w;
};

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, Math.max(0, t)))).join(',')})`;

export const MoltenField: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWidths();
  const s = T.text;

  // the field drains downward like poured metal, following the falling period
  const td = Math.max(0, f - T.drain);
  const drainY = 0.5 * 13.8 * td * td;
  const wave = (x: number) => 26 * Math.sin(x / 140 + f * 0.35) + 14 * Math.sin(x / 61 - f * 0.5);
  const top = drainY;
  const edge = Array.from({length: 28}, (_, i) => {
    const x = (i / 27) * W;
    return `L${x.toFixed(1)},${(top + (td > 0 ? wave(x) : -200)).toFixed(1)}`;
  }).join(' ');
  const fieldPath = `M0,${CH + 400} ${edge.replace(/^L/, 'L')} L${W},${CH + 400} Z`;
  const texture = tween(f, 116, 136, 0, 1, 'transfer');
  const grow = tween(f, 116, 140, 0.88, 1, 'enter'); // the field keeps expanding: the dive continues forward

  if (!w) return null;
  const line1W = w.No + GAP + w.hard;
  const l1x = W / 2 - line1W / 2;
  const l2x = W / 2 - (w.cuts + FS * 0.26) / 2;
  const rise = (start: number) => tween(f, start, start + DUR.enter, FS * 1.05, 0, 'enter');
  const exitUp = tween(f, T.melt, T.melt + DUR.exit, 0, -FS * 1.15, 'exit');

  // "cuts" letters melt: each drips with gravity, stretching from its top (staggered left to right)
  const letters = ['c', 'u', 't', 's'].map((ch, i) => {
    const x = l2x + (i === 0 ? 0 : w[PIECES[1 + i] as 'c' | 'cu' | 'cut']);
    // viscous: the glyph stretches down from its top first (a drip), then lets go and falls
    const t = Math.max(0, f - T.melt - 3 * i);
    const sy = 1 + 2.6 * (1 - Math.exp(-t / 7));
    const dy = t > 9 ? 0.5 * 2.2 * (t - 9) ** 2 : 0;
    return {ch, x, dy, sy};
  });
  const melting = f >= T.melt;

  // the period: pops in, then falls and heats up as it leaves the field
  const dotIn = springAt(f, 30, s + 3 * DUR.stagger + 3, 'pop');
  const tf = Math.max(0, f - T.dotFall);
  // drifts to the centre while falling, so S4's drop re-enters on the same x (vector continuity across the cut)
  const dotX = tween(f, T.dotFall, T.c, l2x + w.cuts + FS * 0.16, W / 2, 'transfer');
  const dotY = DOT_Y + 0.5 * S3_G * tf * tf;
  const v = S3_G * tf;
  const k = 1 + Math.min(v / 120, 0.6);
  const heat = tween(f, T.dotFall + 4, T.dotFall + 16, 0, 1, 'transfer');

  return (
    <AbsoluteFill>
      <svg width={W} height={CH} viewBox={`0 0 ${W} ${CH}`}>
        <defs>
          <radialGradient id="field" cx="50%" cy="45%" r="75%">
            <stop offset="0" stopColor="#FFF4D6" />
            <stop offset="0.55" stopColor="#FFE7B0" />
            <stop offset="0.85" stopColor={C.gold} />
            <stop offset="1" stopColor={C.ember} />
          </radialGradient>
          <filter id="fieldFlow" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.012" numOctaves={3} seed={9} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.55  0 0 0 0 0.12  1.6 0 0 0 -0.72" />
          </filter>
          <filter id="goo" x="-20%" y="-20%" width="140%" height="400%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
            <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
          <clipPath id="l1"><rect x={0} y={LINE1_Y - FS * 0.82} width={W} height={FS * 1.02} /></clipPath>
          <clipPath id="l2"><rect x={0} y={LINE2_Y - FS * 0.82} width={W} height={FS * 1.02} /></clipPath>
          <clipPath id="fieldClip"><path d={fieldPath} /></clipPath>
        </defs>

        <g clipPath="url(#fieldClip)">
          <g transform={`translate(${W / 2} ${CH * 0.45}) scale(${grow}) translate(${-W / 2} ${-CH * 0.45})`}>
            <rect x={-200} y={-200} width={W + 400} height={CH + 400} fill="url(#field)" />
            <g opacity={0.55 * texture} transform={`translate(${-f * 1.2} 0)`}>
              <rect x={-200} y={-200} width={W + 800} height={CH + 400} filter="url(#fieldFlow)" />
            </g>
          </g>

          <g clipPath="url(#l1)">
            <g transform={`translate(0 ${exitUp})`}>
              <text x={l1x} y={LINE1_Y + rise(s)} fontFamily={fontFamily} fontWeight={800} fontSize={FS} letterSpacing={LS} fill={C.obsidian}>No</text>
              <text x={l1x + w.No + GAP} y={LINE1_Y + rise(s + DUR.stagger)} fontFamily={fontFamily} fontWeight={800} fontSize={FS} letterSpacing={LS} fill={C.obsidian}>hard</text>
            </g>
          </g>

          {!melting ? (
            <g clipPath="url(#l2)">
              <text x={l2x} y={LINE2_Y + rise(s + 2 * DUR.stagger)} fontFamily={fontFamily} fontWeight={800} fontSize={FS} letterSpacing={LS} fill={C.obsidian}>cuts</text>
            </g>
          ) : (
            <g filter="url(#goo)">
              {letters.map((l) => {
                const top = LINE2_Y - FS * 0.72;
                return (
                  <g key={l.ch} transform={`translate(0 ${l.dy}) translate(0 ${top}) scale(1 ${l.sy}) translate(0 ${-top})`}>
                    <text x={l.x} y={LINE2_Y} fontFamily={fontFamily} fontWeight={800} fontSize={FS} letterSpacing={LS} fill={C.obsidian}>{l.ch}</text>
                  </g>
                );
              })}
            </g>
          )}
        </g>

        {/* the period: dark slag that heats into a molten drop as it falls out of the field */}
        <g transform={`translate(${dotX} ${dotY}) scale(${1 / Math.sqrt(k)} ${k})`}>
          {heat > 0 && <circle r={DOT_R * 2.6} fill={C.ember} opacity={0.35 * heat} />}
          <circle r={DOT_R * dotIn} fill={mix([10, 10, 12], [255, 214, 140], heat)} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
