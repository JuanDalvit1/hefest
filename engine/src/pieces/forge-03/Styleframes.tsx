// Four style frames for approval before animating (pipeline: thesis -> styleframes -> animatic -> build).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {W, H} from '../../hefest/canon';
import {Grain, Vignette} from '../../hefest/finishing';
import {DISPLAY, MONO, P, SERIF} from './look';

const Label: React.FC<{x: number; y: number; children: React.ReactNode; color?: string; anchor?: 'start' | 'end'}> = ({x, y, children, color = P.ash, anchor = 'start'}) => (
  <text x={x} y={y} fontFamily={MONO} fontSize={24} letterSpacing={3} fill={color} textAnchor={anchor}>{children}</text>
);
const Chrome: React.FC<{n: string; tc: string; color?: string}> = ({n, tc, color}) => (
  <>
    <Label x={120} y={300} color={color}>HEFEST</Label>
    <Label x={888} y={300} color={color} anchor="end">{n}</Label>
    <Label x={120} y={1640} color={color}>{tc}</Label>
    <Label x={888} y={1640} color={color} anchor="end">EVERY CUT HAS A BRIDGE</Label>
  </>
);

// 1 — THE CUT: an ember blade slices the frame; the word it cuts is split and offset.
const SF1 = () => (
  <svg width={W} height={H}>
    <rect width={W} height={H} fill={P.black} />
    <text x={540} y={760} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing={-10} fill={P.bone}>EVERY</text>
    <defs>
      <clipPath id="top"><rect x={0} y={0} width={W} height={1000} /></clipPath>
      <clipPath id="bot"><rect x={0} y={1016} width={W} height={H} /></clipPath>
      <linearGradient id="blade" x1="0" x2="1"><stop offset="0" stopColor={P.ember} stopOpacity="0" /><stop offset="0.18" stopColor={P.ember} /><stop offset="1" stopColor={P.ember} /></linearGradient>
    </defs>
    <g clipPath="url(#top)"><text x={500} y={1110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={380} letterSpacing={-16} fill={P.bone}>CUT</text></g>
    <g clipPath="url(#bot)"><text x={580} y={1110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={380} letterSpacing={-18} fill={P.bone}>CUT</text></g>
    <rect x={-40} y={1000} width={W + 80} height={16} fill="url(#blade)" />
    <Chrome n="01 / 04" tc="00:00:00:04" />
  </svg>
);

// 2 — THE FLOOD: the blade opened into a field of ember; type in black, cropped by the frame.
const SF2 = () => (
  <svg width={W} height={H}>
    <rect width={W} height={H} fill={P.black} />
    <rect x={0} y={180} width={W} height={1560} fill={P.ember} />
    <text x={86} y={900} fontFamily={DISPLAY} fontWeight={900} fontSize={420} letterSpacing={-20} fill={P.black}>HAS</text>
    <text x={86} y={1290} fontFamily={DISPLAY} fontWeight={900} fontSize={420} letterSpacing={-20} fill={P.black}>A</text>
    <Chrome n="02 / 04" tc="00:00:02:15" color={P.black} />
  </svg>
);

// 3 — THE BRIDGE: the field splits into two slabs that slide apart; the word lives in the gap.
const SF3 = () => (
  <svg width={W} height={H}>
    <rect width={W} height={H} fill={P.black} />
    <rect x={0} y={180} width={300} height={1560} fill={P.ember} />
    <rect x={780} y={180} width={300} height={1560} fill={P.ember} />
    <rect x={300} y={958} width={480} height={10} fill={P.ember} />
    <text x={540} y={900} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={190} fill={P.bone}>bridge.</text>
    <text x={540} y={700} textAnchor="middle" fontFamily={MONO} fontSize={26} letterSpacing={4} fill={P.ash}>EVERY CUT HAS A</text>
    <Chrome n="03 / 04" tc="00:00:05:10" />
  </svg>
);

// 4 — THE MARK: the slabs close into the H; the blade is its bar.
const SF4 = () => (
  <svg width={W} height={H}>
    <rect width={W} height={H} fill={P.black} />
    <rect x={318} y={560} width={150} height={460} fill={P.bone} />
    <rect x={612} y={560} width={150} height={460} fill={P.bone} />
    <rect x={468} y={752} width={144} height={92} fill={P.ember} />
    <text x={540} y={1170} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={96} letterSpacing={24} fill={P.bone}>HEFEST</text>
    <text x={540} y={1236} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={54} fill={P.ash}>Forged in code.</text>
    <Chrome n="04 / 04" tc="00:00:09:20" />
  </svg>
);

export const Styleframes: React.FC = () => {
  const f = useCurrentFrame();
  const Frame = [SF1, SF2, SF3, SF4][f] ?? SF1;
  return (
    <AbsoluteFill>
      <Frame />
      <Vignette strength={0.3} />
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};
