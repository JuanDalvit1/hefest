// forge-01: Hefest's first forged piece. Composition order = the transformation chain in timeline.ts.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {SHUTTER} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {ease, logZoom} from '../../hefest/motion';
import {Grain, Vignette} from '../../hefest/finishing';
import {DURATION, T} from './timeline';
import {MarkScene} from './MarkScene';
import {DOT, InsideMetal} from './InsideMetal';
import {Scene3D} from './Scene3D';
import {EndCard} from './EndCard';

// Motion blur only where things move fast (drop, impact, zoom bridges, loop tail).
const FAST: Array<[number, number]> = [[0, 30], [T.b1.start, T.b1.end], [T.b3.cut - 2, T.s4.land], [DURATION - 12, DURATION]];
const isFast = (f: number) => FAST.some(([a, b]) => f >= a && f < b);

const Mark: React.FC = () => {
  const f = useCurrentFrame();
  // The log-zoom bridges move fastest: more samples so the blur doesn't step into bands.
  const zooming = (f >= T.b1.start && f < T.b1.end) || (f >= T.b3.cut && f < T.s4.land);
  return isFast(f) ? (
    <CameraMotionBlur shutterAngle={SHUTTER} samples={zooming ? 18 : 8}>
      <MarkScene />
    </CameraMotionBlur>
  ) : (
    <MarkScene />
  );
};

const Flood: React.FC = () => {
  const f = useCurrentFrame();
  // Light, not paint: screen-blended so it brightens instead of greying; fully opaque across the cut.
  const o = f < T.b3.cut - 1 ? ease('accel', (f - (T.b3.cut - 12)) / 11) : f <= T.b3.cut + 1 ? 1 : 1 - ease('enter', (f - T.b3.cut - 1) / 13);
  return <AbsoluteFill style={{backgroundColor: C.white, opacity: o, mixBlendMode: 'screen'}} />;
};

// Renders children on global frames [from, to) without shifting the frame (scene code uses global time).
const Show: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

const MaskedForge: React.FC = () => {
  const f = useCurrentFrame() + T.s3.start;
  const r = logZoom(f, T.b2.start, T.b2.end, DOT.r, 2400, 'bridge');
  return (
    <AbsoluteFill style={{clipPath: `circle(${r.toFixed(2)}px at ${DOT.x}px ${DOT.y}px)`}}>
      <Scene3D from={T.s3.start} />
    </AbsoluteFill>
  );
};

export const Forge01: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.obsidian}}>
    <Show from={0} to={T.b1.end}>
      <Mark />
    </Show>
    <Show from={T.b1.cut + 13} to={T.b2.end}>
      <InsideMetal />
    </Show>
    <Sequence from={T.s3.start} durationInFrames={T.s3.end - T.s3.start} premountFor={30} name="S3 3D forge">
      <MaskedForge />
    </Sequence>
    <Show from={T.b3.cut} to={DURATION}>
      <Mark />
    </Show>
    <Show from={T.wordmark} to={DURATION}>
      <EndCard />
    </Show>
    <Show from={T.b3.cut - 12} to={T.b3.cut + 14}>
      <Flood />
    </Show>
    <Vignette strength={0.38} />
    <Grain opacity={0.07} />
    <Audio src={staticFile('audio/forge-01.wav')} />
  </AbsoluteFill>
);
