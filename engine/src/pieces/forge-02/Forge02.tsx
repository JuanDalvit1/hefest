// forge-02: Hefest's pilot. Pure motion graphics; the order of layers follows timeline.ts.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {SHUTTER} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {Grain, Vignette} from '../../hefest/finishing';
import {T} from './timeline';
import {World} from './World';
import {MoltenField} from './MoltenField';
import {EndCard} from './EndCard';

const Show: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

// Motion blur where things move fast; more samples on the log-zoom dive.
const blurSamples = (f: number) => {
  if (f >= T.b.start && f < T.b.end) return 18;
  const fast: Array<[number, number]> = [[0, 24], [T.a.start, T.a.end + 6], [T.c, T.impact2 + 14], [T.d.start, 300]];
  return fast.some(([a, b]) => f >= a && f < b) ? 8 : 0;
};

const Blurred: React.FC<{children: React.ReactNode; extra?: [number, number]}> = ({children, extra}) => {
  const f = useCurrentFrame();
  let n = blurSamples(f);
  if (extra && f >= extra[0] && f < extra[1]) n = Math.max(n, 10);
  return n > 0 ? <CameraMotionBlur shutterAngle={SHUTTER} samples={n}>{children}</CameraMotionBlur> : <>{children}</>;
};

export const Forge02: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.obsidian}}>
    <Show from={0} to={T.b.end}>
      <Blurred><World /></Blurred>
    </Show>
    <Show from={T.c} to={300}>
      <Blurred><World /></Blurred>
    </Show>
    <Show from={T.b.end - 4} to={T.c + 2}>
      <Blurred extra={[T.drain, T.c + 2]}><MoltenField /></Blurred>
    </Show>
    <Show from={T.wordmark} to={300}>
      <EndCard />
    </Show>
    <Vignette strength={0.42} />
    <Grain opacity={0.1} />
    <Audio src={staticFile('audio/forge-02.wav')} />
  </AbsoluteFill>
);
