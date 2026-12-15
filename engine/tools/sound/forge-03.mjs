// Sound design for forge-03 (cues mirror src/pieces/forge-03/Forge03.tsx). Every accent peaks on its frame.
import {join} from 'node:path';
import {Track, tone, noiseSweep, readWav} from './synth.mjs';

const FPS = 30, DURATION = 300, BEAT = 15;
const T = {blade: 2, slice: 30, b1: 60, has: 64, b2: 120, line: 128, mono: 130, bridgeWord: 140, b3: 195, wordmark: 214, collapse: 285, whip: 296};

export default async function build(out) {
  const load = (dir, n) => readWav(join(import.meta.dirname, '..', '..', 'public', 'audio', 'sfx', dir, `${n}.wav`));
  const [slice, hit, swell, type, lock] = await Promise.all(['slice', 'hit', 'swell', 'type', 'lock'].map((n) => load('forge-03', n)));
  const [whoosh, ting] = await Promise.all(['whoosh', 'ting'].map((n) => load('forge-02', n)));
  const tr = new Track(DURATION / FPS, FPS);

  // Pulse: tight kick on every beat, accents on the slice and the bridges; closed hat on the off-beats.
  const accents = [T.slice, T.b1, T.b2, T.b3, T.collapse];
  for (let b = 0; b < DURATION / BEAT; b++) {
    const f = b * BEAT, acc = accents.includes(f);
    tr.put(f, tone({f0: 150, f1: 45, dur: 0.4, decay: acc ? 0.18 : 0.09, glide: 0.025}), acc ? 0.5 : 0.24);
    tr.put(f + BEAT / 2, noiseSweep({dur: 0.04, seed: 300 + b, freq: () => 10000, amp: (u) => 1 - u, q: 0.8}), 0.04, b % 2 ? 0.3 : -0.3);
  }
  tr.putPeak(T.blade, slice, 0.7, -0.3);
  tr.putPeak(T.slice, slice, 0.85, 0.2);
  tr.putPeak(T.slice, hit, 0.8);
  tr.putPeak(T.b1, swell, 0.6);
  tr.putPeak(T.b1, hit, 0.55);
  tr.putPeak(T.has, whoosh, 0.35, -0.4);
  tr.putPeak(T.b2, lock, 0.6);
  tr.putPeak(T.b2, whoosh, 0.45);
  tr.putPeak(T.mono + 6, type, 0.35, 0.15);
  tr.putPeak(T.bridgeWord + 4, ting, 0.22);
  tr.putPeak(T.b3, lock, 0.75);
  tr.putPeak(T.b3, hit, 0.6);
  tr.putPeak(T.wordmark + 6, ting, 0.28, 0.1);
  tr.putPeak(T.collapse, swell, 0.45);
  tr.putPeak(T.whip, slice, 0.75, 0.4);
  tr.write(out);
}
