// Procedural, seeded surface textures: Sculta exports factors only, so surface detail is made here.
import * as THREE from 'three';
import {noise2D} from '@remotion/noise';
import {random} from 'remotion';

const fbm = (seed: string, x: number, y: number, oct = 4) => {
  let a = 0.5, f = 1, s = 0;
  for (let o = 0; o < oct; o++) {
    s += a * noise2D(`${seed}${o}`, x * f, y * f);
    a *= 0.5;
    f *= 2.03;
  }
  return s;
};

/** Forged steel: hammer dents (normal), brushed + patchy roughness. */
export const forgedSteelMaps = (size = 512) => {
  const h = new Float32Array(size * size);
  const dents = Array.from({length: 220}, (_, i) => ({
    x: random(`dx${i}`) * size, y: random(`dy${i}`) * size, r: 6 + random(`dr${i}`) * 16, d: 0.12 + random(`dd${i}`) * 0.22,
  }));
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0.15 * fbm('ht', x / 90, y / 90);
      for (const dn of dents) {
        const dx = Math.min(Math.abs(x - dn.x), size - Math.abs(x - dn.x));
        const dy = Math.min(Math.abs(y - dn.y), size - Math.abs(y - dn.y));
        const q = (dx * dx + dy * dy) / (dn.r * dn.r);
        if (q < 1) v -= dn.d * (1 - q) * (1 - q);
      }
      h[y * size + x] = v;
    }
  const nrm = new Uint8Array(size * size * 4);
  const rough = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4;
      const nx = (at(x - 1, y) - at(x + 1, y)) * 2.2;
      const ny = (at(x, y - 1) - at(x, y + 1)) * 2.2;
      const l = Math.hypot(nx, ny, 1);
      nrm[k] = ((nx / l) * 0.5 + 0.5) * 255;
      nrm[k + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      nrm[k + 2] = (1 / l) * 255;
      nrm[k + 3] = 255;
      const brushed = 0.06 * noise2D('br', x / 2.5, y / 60);
      const patch = 0.14 * fbm('rp', x / 70, y / 70);
      const r = THREE.MathUtils.clamp(0.34 + patch + brushed, 0.12, 0.7);
      rough[k] = rough[k + 1] = rough[k + 2] = r * 255;
      rough[k + 3] = 255;
    }
  const mk = (d: Uint8Array) => {
    const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };
  return {normalMap: mk(nrm), roughnessMap: mk(rough)};
};

/** Molten metal emission: blackbody ramp across the bar (white core -> orange -> deep red), flowing veins, cooler crust. */
export const moltenMap = (w = 1024, hgt = 256) => {
  const ramp = (t: number) => {
    // t: 0 = edge (cooler) .. 1 = core (hottest)
    const stops: Array<[number, [number, number, number]]> = [
      [0, [0.30, 0.02, 0.0]], [0.3, [0.95, 0.18, 0.01]], [0.65, [1.0, 0.42, 0.04]], [0.9, [1.0, 0.68, 0.16]], [1, [1.0, 0.86, 0.45]],
    ];
    for (let i = 1; i < stops.length; i++)
      if (t <= stops[i][0]) {
        const [t0, a] = stops[i - 1], [t1, b] = stops[i];
        const u = (t - t0) / (t1 - t0);
        return a.map((v, j) => v + (b[j] - v) * u);
      }
    return stops[stops.length - 1][1];
  };
  const d = new Uint8Array(w * hgt * 4);
  for (let y = 0; y < hgt; y++)
    for (let x = 0; x < w; x++) {
      const across = 1 - Math.abs((y / (hgt - 1)) * 2 - 1); // 0 at edges, 1 at centre line
      const flow = fbm('mv', x / 260, y / 22, 5);
      const crust = Math.max(0, fbm('cr', x / 60, y / 60, 3) - 0.18) * 2.2 * (1 - across);
      const t = THREE.MathUtils.clamp(Math.pow(across, 0.7) * 0.85 + flow * 0.35 - crust, 0, 1);
      const [r, g, b] = ramp(t);
      const k = (y * w + x) * 4;
      d[k] = r * 255; d[k + 1] = g * 255; d[k + 2] = b * 255; d[k + 3] = 255;
    }
  const tex = new THREE.DataTexture(d, w, hgt, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
};

/** Box-projected UVs (scale in texture repeats per metre) for meshes exported without UVs. */
export const boxProjectUV = (geo: THREE.BufferGeometry, scale: number, axisForFront: 'xy' | 'xz' = 'xy') => {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u: number, v: number;
    if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i); }
    else if (ay >= az) { u = p.getX(i); v = p.getZ(i); }
    else if (axisForFront === 'xy') { u = p.getX(i); v = p.getY(i); }
    else { u = p.getX(i); v = p.getZ(i); }
    uv[i * 2] = u * scale; uv[i * 2 + 1] = v * scale;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
};
