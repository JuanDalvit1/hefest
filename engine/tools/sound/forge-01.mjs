// Sound design for forge-01. Cue frames mirror src/pieces/forge-01/timeline.ts.
import {Track, tone, metal, noiseSweep, crackle} from './synth.mjs';

const FPS = 30, DURATION = 330, BEAT = 15;
const T = {impact: 15, b1: 75, words: [78, 81, 84], dot: 91, b2: 150, b3: 240, ting: 262, coolStart: 306, coolEnd: 328};

export default function build(out) {
  const tr = new Track(DURATION / FPS, FPS);

  // Pulse: 120 BPM sub kick on every beat, accented on the impact and the three bridges.
  for (let b = 0; b < DURATION / BEAT; b++) {
    const f = b * BEAT;
    const accent = [T.impact, T.b1, T.b2, T.b3].includes(f);
    tr.put(f, tone({f0: 140, f1: 44, dur: 0.45, decay: accent ? 0.22 : 0.12, glide: 0.03}), accent ? 0.75 : 0.32);
    tr.put(f + BEAT / 2, noiseSweep({dur: 0.05, seed: 100 + b, freq: () => 9000, amp: (u) => 1 - u, q: 0.7}), 0.05, b % 2 ? 0.3 : -0.3);
  }
  // Bed: low drone, LFO period = loop length, so it loops seamlessly.
  const bed = new Float32Array(Math.round((DURATION / FPS) * 48000));
  for (let i = 0; i < bed.length; i++) {
    const t = i / 48000, u = i / bed.length;
    bed[i] = (Math.sin(2 * Math.PI * 55 * t) + 0.4 * Math.sin(2 * Math.PI * 110.3 * t)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * u));
  }
  tr.put(0, bed, 0.05);

  // Drop falling (starts in the loop tail, wraps into frame 0): rising whistle.
  tr.put(-8, tone({f0: 650, f1: 1500, dur: 23 / FPS, decay: 99, glide: 0.4, attack: 0.25}), 0.05);
  // Impact: thump + inharmonic clang + sizzle.
  tr.put(T.impact, tone({f0: 95, f1: 38, dur: 0.6, decay: 0.28, glide: 0.06}), 1.0);
  tr.put(T.impact, metal({partials: [523, 1307, 2211, 3417, 4983], decays: [1.3, 0.9, 0.6, 0.45, 0.3], dur: 2.2}), 0.5);
  tr.put(T.impact, noiseSweep({dur: 1.6, seed: 7, freq: (u) => 6000 - 3000 * u, amp: (u) => Math.exp(-u * 4), q: 0.6}), 0.16);

  // Bridge 1 whoosh: peak exactly on the cut frame.
  const w1 = 30 / FPS;
  tr.put(T.b1 - 15, noiseSweep({dur: w1, seed: 11, freq: (u) => 250 * Math.pow(12, Math.min(u, 0.5) * 2) * (u > 0.5 ? 1 - 0.5 * (u - 0.5) : 1), amp: (u) => (u < 0.5 ? Math.pow(u / 0.5, 2.2) : Math.exp(-(u - 0.5) * 9)), q: 1.4}), 0.8, -0.2);

  // Word ticks and the period pop.
  T.words.forEach((f, i) => tr.put(f, noiseSweep({dur: 0.04, seed: 20 + i, freq: () => 3500, amp: (u) => 1 - u, q: 3}), 0.12, -0.25 + 0.25 * i));
  tr.put(T.dot, tone({f0: 520, f1: 980, dur: 0.12, decay: 0.05, glide: 0.02}), 0.16, 0.2);

  // Bridge 2: low whoomp through the dot + sub drop on the cut.
  tr.put(T.b2 - 14, noiseSweep({dur: 28 / FPS, seed: 31, freq: (u) => 120 + 900 * Math.sin(Math.PI * u), amp: (u) => Math.sin(Math.PI * u) ** 2, q: 1}), 0.9);
  tr.put(T.b2, tone({f0: 90, f1: 32, dur: 1.0, decay: 0.45, glide: 0.25}), 0.8);

  // S3: sparks crackle, panned wide.
  tr.put(T.b2, crackle({dur: 3.0, rate: 22, seed: 41}), 0.09, -0.5);
  tr.put(T.b2 + 3, crackle({dur: 2.9, rate: 18, seed: 42}), 0.08, 0.5);

  // Bridge 3: riser into the light wash, boom + shimmer on the cut.
  tr.put(T.b3 - 14, noiseSweep({dur: 14 / FPS, seed: 51, freq: (u) => 400 * Math.pow(15, u), amp: (u) => Math.pow(u, 2.5), q: 2}), 0.6);
  tr.put(T.b3 - 14, tone({f0: 180, f1: 900, dur: 14 / FPS, decay: 99, glide: 0.25, attack: 0.4}), 0.06);
  tr.put(T.b3, tone({f0: 110, f1: 36, dur: 1.2, decay: 0.5, glide: 0.08}), 0.9);
  tr.put(T.b3, metal({partials: [1568, 2349, 3520, 5274], decays: [1.4, 1.0, 0.7, 0.5], dur: 2.0}), 0.25);

  // Wordmark lands: light metallic ting.
  tr.put(T.ting, metal({partials: [1046, 2637, 4186], decays: [0.7, 0.4, 0.25], dur: 1.0}), 0.2, 0.15);

  // Quench: the crossbar cools with a falling hiss.
  const q = (T.coolEnd - T.coolStart + 8) / FPS;
  tr.put(T.coolStart, noiseSweep({dur: q, seed: 61, freq: (u) => 9000 * Math.pow(0.06, u), amp: (u) => Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - u * 0.5), q: 0.5}), 0.3);

  tr.write(out);
}
