// Tiny deterministic synth for Hefest sound design (no dependencies).
// Every cue is placed in frames, so sound accents land exactly on the visual frames (±0).
import {writeFileSync} from 'node:fs';

export const SR = 48000;

export const mulberry32 = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export class Track {
  constructor(seconds, fps = 30) {
    this.fps = fps;
    this.n = Math.round(seconds * SR);
    this.L = new Float32Array(this.n);
    this.R = new Float32Array(this.n);
  }
  // Write a mono signal starting at frame `f` (wraps around, so loops are seamless). pan: -1..1
  put(f, samples, gain = 1, pan = 0) {
    const start = Math.round((f / this.fps) * SR);
    const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < samples.length; i++) {
      const j = (((start + i) % this.n) + this.n) % this.n;
      this.L[j] += samples[i] * gl;
      this.R[j] += samples[i] * gr;
    }
  }
  write(path, peakDb = -1) {
    let peak = 0;
    for (let i = 0; i < this.n; i++) peak = Math.max(peak, Math.abs(Math.tanh(this.L[i])), Math.abs(Math.tanh(this.R[i])));
    const g = Math.pow(10, peakDb / 20) / (peak || 1);
    const buf = Buffer.alloc(44 + this.n * 4);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + this.n * 4, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
    buf.write('data', 36); buf.writeUInt32LE(this.n * 4, 40);
    for (let i = 0; i < this.n; i++) {
      buf.writeInt16LE(Math.round(Math.tanh(this.L[i]) * g * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(Math.tanh(this.R[i]) * g * 32767), 46 + i * 4);
    }
    writeFileSync(path, buf);
  }
}

const len = (s) => Math.round(s * SR);

/** Sine with exponential pitch glide and exponential decay. */
export const tone = ({f0, f1 = f0, dur, decay = dur / 4, attack = 0.002, glide = dur / 3}) => {
  const out = new Float32Array(len(dur));
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const fr = f1 + (f0 - f1) * Math.exp(-t / glide);
    ph += (2 * Math.PI * fr) / SR;
    out[i] = Math.sin(ph) * Math.min(1, t / attack) * Math.exp(-t / decay);
  }
  return out;
};

/** Inharmonic metal: partials with individual decays. */
export const metal = ({partials, decays, dur}) => {
  const out = new Float32Array(len(dur));
  partials.forEach((p, k) => {
    for (let i = 0; i < out.length; i++) {
      const t = i / SR;
      out[i] += (Math.sin(2 * Math.PI * p * t) * Math.exp(-t / decays[k]) * Math.min(1, t / 0.001)) / partials.length;
    }
  });
  return out;
};

/** Band-passed noise; centre frequency and amplitude follow functions of normalised time u in [0,1]. */
export const noiseSweep = ({dur, seed = 1, freq, amp, q = 1.2}) => {
  const rnd = mulberry32(seed);
  const out = new Float32Array(len(dur));
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < out.length; i++) {
    const u = i / out.length;
    const w = (2 * Math.PI * Math.min(freq(u), SR * 0.45)) / SR;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const x = rnd() * 2 - 1;
    const y = ((alpha * x) - (alpha * x2) - (-2 * Math.cos(w)) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    out[i] = y * amp(u);
  }
  return out;
};

/** Sparse crackle: random clicks at a given rate. */
export const crackle = ({dur, rate, seed = 3}) => {
  const rnd = mulberry32(seed);
  const out = new Float32Array(len(dur));
  for (let i = 0; i < out.length; i++) {
    if (rnd() < rate / SR) {
      const a = 0.3 + rnd() * 0.7;
      for (let k = 0; k < 140 && i + k < out.length; k++) out[i + k] += (rnd() * 2 - 1) * a * Math.exp(-k / 25);
    }
  }
  return out;
};

/** Read a PCM/float WAV as mono Float32 at SR (linear resample). */
export const readWav = async (path) => {
  const {readFileSync} = await import('node:fs');
  const b = readFileSync(path);
  let p = 12, fmt = null, data = null;
  while (p < b.length - 8) {
    const id = b.toString('ascii', p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = {format: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22)};
    if (id === 'data') data = {start: p + 8, size};
    p += 8 + size + (size % 2);
  }
  const bytes = fmt.bits / 8, frames = Math.floor(data.size / (bytes * fmt.ch));
  const mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let s = 0;
    for (let c = 0; c < fmt.ch; c++) {
      const o = data.start + (i * fmt.ch + c) * bytes;
      s += fmt.format === 3 ? b.readFloatLE(o) : fmt.bits === 16 ? b.readInt16LE(o) / 32768 : fmt.bits === 24 ? b.readIntLE(o, 3) / 8388608 : b.readInt32LE(o) / 2147483648;
    }
    mono[i] = s / fmt.ch;
  }
  if (fmt.rate === SR) return mono;
  const out = new Float32Array(Math.round(frames * SR / fmt.rate));
  for (let i = 0; i < out.length; i++) {
    const x = i * fmt.rate / SR, i0 = Math.floor(x), t = x - i0;
    out[i] = (mono[i0] ?? 0) * (1 - t) + (mono[i0 + 1] ?? 0) * t;
  }
  return out;
};

/** Place a sample so its loudest point lands exactly on frame `f` (sound accent = swap frame). */
Track.prototype.putPeak = function (f, samples, gain = 1, pan = 0) {
  let pk = 0, at = 0;
  for (let i = 0; i < samples.length; i++) if (Math.abs(samples[i]) > pk) { pk = Math.abs(samples[i]); at = i; }
  this.put(f - (at / SR) * this.fps, samples, gain, pan);
};
