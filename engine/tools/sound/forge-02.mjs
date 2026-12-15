// Sound design for forge-02. Earshot SFX (public/audio/sfx/forge-02) placed by their peak on the visual frames,
// over a synthesized 120 BPM pulse that loops on the bar. Cues mirror src/pieces/forge-02/timeline.ts.
import {join} from 'node:path';
import {Track, tone, noiseSweep, readWav} from './synth.mjs';

const FPS = 30, DURATION = 300, BEAT = 15;
const T = {impact: 15, a: 60, settle: 75, b: 105, text: 108, melt: 167, dotFall: 176, c: 195, impact2: 203, ignite: 228, wordmark: 220, coolStart: 258, d: 270, loopDrop: 292};

export default async function build(out) {
  const sfx = async (name) => readWav(join(import.meta.dirname, '..', '..', 'public', 'audio', 'sfx', 'forge-02', `${name}.wav`));
  const tr = new Track(DURATION / FPS, FPS);

  // Pulse: soft sub kick every beat, accents on the bridges; off-beat air.
  const accents = [T.impact, T.a, T.b, T.c, T.d];
  for (let b = 0; b < DURATION / BEAT; b++) {
    const f = b * BEAT, acc = accents.includes(f);
    tr.put(f, tone({f0: 130, f1: 42, dur: 0.5, decay: acc ? 0.22 : 0.11, glide: 0.03}), acc ? 0.55 : 0.22);
    tr.put(f + BEAT / 2, noiseSweep({dur: 0.045, seed: 200 + b, freq: () => 9500, amp: (u) => 1 - u, q: 0.7}), 0.035, b % 2 ? 0.35 : -0.35);
  }
  // Low drone, LFO period = loop length.
  const n = Math.round((DURATION / FPS) * 48000), bed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / 48000, u = i / n; bed[i] = (Math.sin(2 * Math.PI * 49 * t) + 0.35 * Math.sin(2 * Math.PI * 98.2 * t)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * u)); }
  tr.put(0, bed, 0.045);

  const [impact, whoosh, dive, rise, melt, plop, ting, quench] = await Promise.all(['impact', 'whoosh', 'dive', 'rise', 'melt', 'plop', 'ting', 'quench'].map(sfx));
  tr.put(T.loopDrop - 2, tone({f0: 700, f1: 1500, dur: 25 / FPS, decay: 99, glide: 0.4, attack: 0.25}), 0.035); // falling whistle (wraps into frame 0)
  tr.putPeak(T.impact, impact, 0.9);
  tr.putPeak(T.a, whoosh, 0.55, -0.15);
  tr.putPeak(T.settle, rise, 0.7);
  tr.putPeak(T.b, dive, 0.75);
  tr.putPeak(T.melt + 6, melt, 0.45, 0.2);
  tr.putPeak(T.c, whoosh, 0.4, 0.1);
  tr.putPeak(T.impact2, plop, 0.9);
  tr.putPeak(T.ignite, impact, 0.45, -0.1);
  tr.putPeak(T.wordmark + 10, ting, 0.3, 0.15);
  tr.putPeak(T.coolStart + 4, quench, 0.5);
  tr.putPeak(T.d, rise, 0.4, -0.1);
  tr.write(out);
}
