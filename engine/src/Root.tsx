import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './hefest/canon';
import {Forge01} from './pieces/forge-01/Forge01';
import {DURATION} from './pieces/forge-01/timeline';
import {Forge02} from './pieces/forge-02/Forge02';
import {Styleframes} from './pieces/forge-03/Styleframes';
import {Forge03, DURATION as D3} from './pieces/forge-03/Forge03';
import {DURATION as D2} from './pieces/forge-02/timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="forge-03" component={Forge03} durationInFrames={D3} fps={FPS} width={W} height={H} />
    <Composition id="forge-03-styleframes" component={Styleframes} durationInFrames={4} fps={FPS} width={W} height={H} />
    <Composition id="forge-02" component={Forge02} durationInFrames={D2} fps={FPS} width={W} height={H} />
    <Composition id="forge-01" component={Forge01} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  </>
);
