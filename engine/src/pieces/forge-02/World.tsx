// The physical world of forge-02: haze, floor, the forged H (from three rects), reflection, sparks, ripples, drops.
// One component; every value is a function of the frame (C7). Rendering is pure SVG: shapes, gradients, filters.
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {W, H as CH} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {ease, logZoom, springAt, tween} from '../../hefest/motion';
import {BAR_CY, DROP, DURATION, FINAL, FLOOR_Y, H, LINE, Rect, S3_G, S3_V_EXIT, T, dropV, dropY} from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({x0: lerp(a.x0, b.x0, t), y0: lerp(a.y0, b.y0, t), x1: lerp(a.x1, b.x1, t), y1: lerp(a.y1, b.y1, t)});
const scaleX = (r: Rect, s: number, cx = H.cx): Rect => ({...r, x0: cx + (r.x0 - cx) * s, x1: cx + (r.x1 - cx) * s});
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Chamfered silhouette (45-degree cut corners), the forged look of the style frame.
const chamfer = (r: Rect, c: number) => {
  const k = Math.min(c, (r.x1 - r.x0) / 2, (r.y1 - r.y0) / 2);
  return `M${r.x0 + k},${r.y0} L${r.x1 - k},${r.y0} L${r.x1},${r.y0 + k} L${r.x1},${r.y1 - k} L${r.x1 - k},${r.y1} L${r.x0 + k},${r.y1} L${r.x0},${r.y1 - k} L${r.x0},${r.y0 + k} Z`;
};
// Molten bar with a meniscus: the ends flare where the metal wets the steel.
const meniscus = (r: Rect, m: number) => {
  const w = r.x1 - r.x0;
  return `M${r.x0},${r.y0 - m} C${r.x0 + w * 0.3},${r.y0} ${r.x1 - w * 0.3},${r.y0} ${r.x1},${r.y0 - m} L${r.x1},${r.y1 + m} C${r.x1 - w * 0.3},${r.y1} ${r.x0 + w * 0.3},${r.y1} ${r.x0},${r.y1 + m} Z`;
};

const sparkSet = (key: string, n: number, x0: number, y0: number, spread: number) =>
  Array.from({length: n}, (_, i) => {
    const ang = (-170 + random(`${key}a${i}`) * 160) * (Math.PI / 180);
    const sp = 9 + random(`${key}s${i}`) * 22;
    return {x0: x0 + (random(`${key}x${i}`) - 0.5) * spread, y0, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 12 + random(`${key}l${i}`) * 20, w: 2 + random(`${key}w${i}`) * 3};
  });
const SPARKS_IMPACT = sparkSet('i', 30, H.cx, FLOOR_Y - 6, 60);
const SPARKS_IGNITE = sparkSet('g', 34, H.cx, BAR_CY - 40, 110);
const sparkPos = (s: (typeof SPARKS_IMPACT)[number], t: number) => {
  const k = (1 - Math.pow(0.93, t)) / 0.07;
  return [s.x0 + s.vx * k, Math.min(FLOOR_Y, s.y0 + s.vy * k + 0.65 * t * t)] as const;
};
const hex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp01(t))).join(',')})`;
};

// S4 drop: continues the S3 fall (enters the top at the S3 exit velocity).
const S4_G = S3_G;
const S4_V0 = S3_V_EXIT;
const dropS4Y = (f: number) => -40 + S4_V0 * (f - T.c) + 0.5 * S4_G * (f - T.c) ** 2;
const dropS4V = (f: number) => S4_V0 + S4_G * (f - T.c);

export const World: React.FC = () => {
  const f = useCurrentFrame();

  // ---- geometry: line -> H -------------------------------------------------------------------
  const open = tween(f, T.lineOpen[0], T.lineOpen[1], 0.04, 1, 'enter');
  const pOut = ease('bridge', (f - T.a.start) / (T.a.end - T.a.start));
  const pBar = ease('bridge', (f - T.a.start - 4) / (T.a.end - T.a.start - 4));
  let left = lerpRect(scaleX(LINE.left, open), FINAL.left, pOut);
  let right = lerpRect(scaleX(LINE.right, open), FINAL.right, pOut);
  let bar = lerpRect(scaleX(LINE.bar, open), FINAL.bar, pBar);
  // landing: the uprights overshoot a few px and settle (weight)
  const land = springAt(f, 30, T.a.end - 3, 'pop');
  if (f >= T.a.end - 3 && f < T.c) {
    const lift = (1 - land) * 34;
    left = {...left, y0: left.y0 + lift};
    right = {...right, y0: right.y0 + lift};
  }
  const forge = clamp01((pOut - 0.35) / 0.55); // molten line -> forged steel

  // S4/S5: rise out of the liquid floor, ignite, cool, sink.
  const inS4 = f >= T.c;
  let sink = 0;
  let barScale = 1;
  if (inS4) {
    left = FINAL.left;
    right = FINAL.right;
    bar = FINAL.bar;
    const rise = springAt(f, 30, T.rise[0], 'premium');
    const down = ease('accel', (f - T.d.start) / (T.d.end - T.d.start));
    sink = f < T.d.start ? (1 - rise) * (H.upH + 30) : down * (H.upH + 30);
    barScale = springAt(f, 30, T.ignite, 'pop');
  }
  const show = f >= T.impact && !(f >= T.d.end && f < DURATION) && !(inS4 && f < T.rise[0]);

  // ---- heat & light ---------------------------------------------------------------------------
  const heated = f >= T.impact ? 1 : 0;
  const cool = tween(f, T.coolStart, T.coolStart + 22, 0, 1, 'transfer');
  const heat = inS4 ? (f >= T.ignite ? 1 - cool : 0) : heated;
  const flash = (t0: number) => (f >= t0 ? 0.9 * Math.exp(-(f - t0) / 6) : 0);
  const breathe = 1 + 0.07 * Math.sin((f / 45) * Math.PI * 2);
  const glow = heat * breathe * (1 + (inS4 ? flash(T.ignite) : flash(T.impact)));
  const uprightsMolten = inS4 ? 0 : 1 - forge;
  const floorGlow = inS4 ? Math.max(heat, tween(f, T.impact2, T.impact2 + 20, 1, 0, 'transfer') * (f >= T.impact2 ? 1 : 0)) : heated;

  // ---- camera ---------------------------------------------------------------------------------
  const shakeAmp = (t0: number, a: number) => (f >= t0 && f < t0 + 14 ? a * Math.exp(-(f - t0) / 4) : 0);
  const amp = shakeAmp(T.impact, 9) + shakeAmp(T.settle - 2, 6) + shakeAmp(T.impact2, 7);
  const sx = amp * noise2D('sx', f * 0.9, 0);
  const sy = amp * noise2D('sy', f * 0.9, 0);
  const drift = inS4 ? 1 : tween(f, 75, T.b.start, 1, 1.025, 'transfer');
  const zoom = !inS4 && f >= T.b.start ? 1.025 * logZoom(f, T.b.start, T.b.end, 1, 500, 'bridge') : drift;
  const big = zoom > 4;

  // ---- drops ----------------------------------------------------------------------------------
  const drops: Array<{y: number; v: number}> = [];
  if (f < T.impact) drops.push({y: dropY(f), v: dropV(f)});
  if (f >= T.loopDrop) drops.push({y: dropY(f - DURATION), v: dropV(f - DURATION)});
  if (inS4 && dropS4Y(f) < FLOOR_Y && f < T.impact2 + 2) drops.push({y: dropS4Y(f), v: dropS4V(f)});

  const flowDx = f * 1.6;
  const ch = 20 * (inS4 ? 1 : forge);
  const men = 11 * (inS4 ? 1 : clamp01((pBar - 0.8) / 0.2));
  const barR: Rect = {...bar, y0: lerp(BAR_CY, bar.y0, barScale), y1: lerp(BAR_CY, bar.y1, barScale)};

  const hShape = (reflection: boolean) => (
    <g transform={`translate(0 ${sink})`}>
      {/* uprights: forged steel (hammered relief) + molten layer while they are still the line */}
      {[left, right].map((r, i) => (
        <g key={i}>
          <path d={chamfer(r, ch)} fill="url(#steelGrad)" />
          <path d={chamfer(r, ch)} fill="url(#steelGrad)" filter="url(#hammer)" opacity={0.95} />
          <path d={chamfer(r, ch)} fill={`url(#innerHeat${i})`} opacity={Math.min(1, glow * 0.9)} style={{mixBlendMode: 'screen'}} />
          {uprightsMolten > 0 && <path d={chamfer(r, ch)} fill="url(#moltenV)" opacity={uprightsMolten} />}
          {/* top chamfer catches the top light; inner edge catches the bar */}
          {!reflection && (
            <>
              <path d={`M${r.x0},${r.y0 + ch} L${r.x0 + ch},${r.y0} L${r.x1 - ch},${r.y0} L${r.x1},${r.y0 + ch}`} fill="none" stroke="#FFC48A" strokeWidth={2.2} opacity={0.55 * forge + (inS4 ? 0.5 : 0)} />
              <path d={i === 0 ? `M${r.x1},${r.y0 + ch} L${r.x1},${r.y1 - ch}` : `M${r.x0},${r.y0 + ch} L${r.x0},${r.y1 - ch}`} stroke={C.gold} strokeWidth={3} opacity={Math.min(1, glow)} />
              <path d={i === 0 ? `M${r.x1},${r.y0 + ch} L${r.x1},${r.y1 - ch}` : `M${r.x0},${r.y0 + ch} L${r.x0},${r.y1 - ch}`} stroke={C.ember} strokeWidth={14} opacity={0.55 * Math.min(1, glow)} filter="url(#soft)" />
              <path d={chamfer(r, ch)} fill="none" stroke={C.ember} strokeWidth={1.5} opacity={0.35 * glow} />
            </>
          )}
        </g>
      ))}
      {/* the molten bar */}
      <g>
        <path d={meniscus(barR, men)} fill="url(#steelGrad)" />
        <path d={meniscus(barR, men)} fill="#B8300A" opacity={inS4 ? 1 - tween(f, T.coolStart + 8, T.coolStart + 26, 0, 1, 'transfer') : heated} />
        <path d={meniscus(barR, men)} fill="url(#moltenV)" opacity={heat} />
        <g clipPath="url(#barClip)" opacity={0.6 * heat} style={{mixBlendMode: 'screen'}}>
          <g transform={`translate(${flowDx} 0)`}>
            <rect x={barR.x0 - 1600} y={barR.y0 - 30} width={2200} height={barR.y1 - barR.y0 + 60} filter="url(#flow)" />
          </g>
        </g>
        {!reflection && !big && (
          <>
            <path d={meniscus(barR, men)} fill={C.gold} opacity={0.5 * Math.min(glow, 1.6)} filter="url(#blurS)" />
            <path d={meniscus(barR, men)} fill={C.ember} opacity={0.55 * Math.min(glow, 1.6)} filter="url(#blurL)" />
          </>
        )}
      </g>
    </g>
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.obsidian}}>
      <svg width={W} height={CH} viewBox={`0 0 ${W} ${CH}`}>
        <defs>
          <linearGradient id="steelGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3B3A3A" />
            <stop offset="0.35" stopColor="#262628" />
            <stop offset="1" stopColor="#141416" />
          </linearGradient>
          <linearGradient id="moltenV" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={C.ember} />
            <stop offset="0.28" stopColor={C.gold} />
            <stop offset="0.5" stopColor="#FFF0C8" />
            <stop offset="0.72" stopColor={C.gold} />
            <stop offset="1" stopColor={C.ember} />
          </linearGradient>
          <radialGradient id="innerHeat0" cx="100%" cy={`${((BAR_CY - FINAL.left.y0) / H.upH) * 100}%`} r="85%">
            <stop offset="0" stopColor={C.ember} stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#8A2406" stopOpacity="0.35" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="innerHeat1" cx="0%" cy={`${((BAR_CY - FINAL.left.y0) / H.upH) * 100}%`} r="85%">
            <stop offset="0" stopColor={C.ember} stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#8A2406" stopOpacity="0.35" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="haze" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#E9763A" stopOpacity="0.13" />
            <stop offset="0.3" stopColor="#C9561C" stopOpacity="0.11" />
            <stop offset="0.6" stopColor="#7A2A08" stopOpacity="0.05" />
            <stop offset="0.8" stopColor="#3A1404" stopOpacity="0.02" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pool" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={C.gold} stopOpacity="0.85" />
            <stop offset="0.35" stopColor={C.ember} stopOpacity="0.4" />
            <stop offset="1" stopColor={C.ember} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="dropGrad" cx="45%" cy="40%" r="60%">
            <stop offset="0" stopColor="#FFF6E0" />
            <stop offset="0.55" stopColor={C.gold} />
            <stop offset="1" stopColor={C.ember} />
          </radialGradient>
          <linearGradient id="reflFade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="reflMask" maskUnits="userSpaceOnUse" x="0" y={FLOOR_Y} width={W} height={420}>
            <rect x="0" y={FLOOR_Y} width={W} height={420} fill="url(#reflFade)" />
          </mask>
          <clipPath id="aboveFloor"><rect x="0" y="0" width={W} height={FLOOR_Y} /></clipPath>
          <clipPath id="barClip"><path d={meniscus(barR, men)} /></clipPath>
          <filter id="hammer" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={3} seed={4} result="n" />
            <feDiffuseLighting in="n" surfaceScale={2.4} lightingColor="#D8D0C6" result="lit">
              <feDistantLight azimuth={235} elevation={40} />
            </feDiffuseLighting>
            <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1={1.25} k2={0} k3={0} k4={0} result="shade" />
            <feComposite in="shade" in2="SourceAlpha" operator="in" />
          </filter>
          <filter id="flow" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves={3} seed={9} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.93  0 0 0 0 0.7  2.2 0 0 0 -0.95" />
          </filter>
          <filter id="soft" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="8" /></filter>
          <filter id="blurS" x="-100%" y="-200%" width="300%" height="500%"><feGaussianBlur stdDeviation="14" /></filter>
          <filter id="blurL" x="-200%" y="-400%" width="500%" height="900%"><feGaussianBlur stdDeviation="48" /></filter>
          <filter id="reflBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3 7" /></filter>
        </defs>

        <g transform={`translate(${sx} ${sy}) translate(${H.cx} ${BAR_CY}) scale(${zoom}) translate(${-H.cx} ${-BAR_CY})`}>
          {/* top haze: the warm shaft of light above the mark */}
          {!big && <ellipse cx={H.cx} cy={420} rx={430} ry={760} fill="url(#haze)" opacity={0.25 + 0.45 * Math.min(1, glow)} />}
          {/* floor: a line of light + a pool under the bar */}
          {!big && (
            <>
              <rect x={0} y={FLOOR_Y} width={W} height={1} fill={C.ember} opacity={0.25 * floorGlow} />
              <ellipse cx={H.cx} cy={FLOOR_Y + 4} rx={420} ry={34} fill="url(#pool)" opacity={0.75 * Math.min(1, floorGlow * glow + (inS4 ? 0 : 0.2 * heated))} />
            </>
          )}

          {show && (
            <>
              {/* reflection on the wet floor */}
              {!big && (
                <g mask="url(#reflMask)">
                  <g transform={`translate(0 ${2 * FLOOR_Y}) scale(1 -1)`} filter="url(#reflBlur)" opacity={0.55}>
                    <g clipPath={inS4 ? 'url(#aboveFloor)' : undefined}>{hShape(true)}</g>
                  </g>
                </g>
              )}
              <g clipPath={inS4 ? 'url(#aboveFloor)' : undefined}>{hShape(false)}</g>
            </>
          )}

          {/* ripples on the floor where the S4 drop lands */}
          {inS4 && [0, 6, 12].map((d, i) => {
            const t0 = T.impact2 + d;
            if (f < t0) return null;
            const rx = tween(f, t0, t0 + 34, 10, 560 - i * 60, 'enter');
            const o = tween(f, t0, t0 + 34, 0.9, 0, 'transfer');
            return <ellipse key={i} cx={H.cx} cy={FLOOR_Y} rx={rx} ry={rx * 0.13} fill="none" stroke={C.gold} strokeWidth={3 - i * 0.7} opacity={o} />;
          })}

          {/* sparks */}
          {[{set: SPARKS_IMPACT, t0: T.impact, on: !inS4}, {set: SPARKS_IGNITE, t0: T.ignite, on: inS4}].map(({set, t0, on}, k) =>
            on && f >= t0 ? set.map((sp, i) => {
              const t = f - t0;
              if (t > sp.life) return null;
              const [x, y] = sparkPos(sp, t);
              const [px, py] = sparkPos(sp, Math.max(0, t - 0.9));
              const age = t / sp.life;
              return <line key={`${k}-${i}`} x1={px} y1={py} x2={x} y2={y} stroke={age < 0.3 ? '#FFF1D0' : hex(C.gold, C.ember, (age - 0.3) / 0.7)} strokeWidth={sp.w * (1 - 0.5 * age)} strokeLinecap="round" opacity={age > 0.7 ? (1 - age) / 0.3 : 1} />;
            }) : null,
          )}

          {/* drops: stretched along their velocity (volume preserved) */}
          {drops.map((d, i) => {
            const k = 1 + Math.min(d.v / 120, 0.6);
            return (
              <g key={i} transform={`translate(${H.cx} ${d.y}) scale(${1 / Math.sqrt(k)} ${k})`}>
                <circle r={DROP.r * 2.4} fill="url(#pool)" opacity={0.45} />
                <circle r={DROP.r} fill="url(#dropGrad)" />
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
