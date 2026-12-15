// S1 + S4: the 2D mark. One component, driven only by the frame number (C7).
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {W, H} from '../../hefest/canon';
import {C} from '../../hefest/brand';
import {ease, logZoom, springAt, tween} from '../../hefest/motion';
import {DROP, DURATION, MARK, T, dropV, dropY} from './timeline';

const {cx, cy} = MARK;
const barCy = cy + MARK.bar.dy * MARK.scale; // the crossbar's screen centre: impact point and zoom pivot
const S = MARK.scale;
const BAR_W = MARK.bar.visibleW * S;
const BAR_H = MARK.bar.h * S;

// Superellipse with matched angles: circle -> capsule morph without point-correspondence artefacts.
const shapePoints = (rx: number, ry: number, n: number, steps = 96) =>
  Array.from({length: steps}, (_, k) => {
    const a = (k / steps) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const r = Math.pow(Math.pow(Math.abs(c / rx), n) + Math.pow(Math.abs(s / ry), n), -1 / n);
    return [c * r, s * r] as const;
  });
const CIRCLE = shapePoints(DROP.r, DROP.r, 2);
const CAPSULE = shapePoints(BAR_W / 2, BAR_H / 2, 9);
const morphPath = (p: number, sx: number, sy: number) =>
  CIRCLE.map(([x0, y0], k) => {
    const [x1, y1] = CAPSULE[k];
    const x = (x0 + (x1 - x0) * p) * sx + cx;
    const y = (y0 + (y1 - y0) * p) * sy + barCy;
    return `${k === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ') + ' Z';

// Sparks: closed-form ballistic paths with drag, seeded per spark (never per frame).
const SPARKS = Array.from({length: 26}, (_, i) => {
  const ang = (-165 + random(`a${i}`) * 150) * (Math.PI / 180);
  const speed = 10 + random(`s${i}`) * 20;
  return {
    x0: cx + (random(`x${i}`) - 0.5) * 140,
    y0: barCy - 40,
    vx: Math.cos(ang) * speed,
    vy: Math.sin(ang) * speed,
    life: 14 + random(`l${i}`) * 18,
    w: 2.5 + random(`w${i}`) * 3,
  };
});
const DRAG = 0.93;
const GRAV = 1.3;
const sparkPos = (sp: (typeof SPARKS)[number], t: number) => {
  const k = (1 - Math.pow(DRAG, t)) / (1 - DRAG);
  return [sp.x0 + sp.vx * k, sp.y0 + sp.vy * k + 0.5 * GRAV * t * t] as const;
};

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

export const MarkScene: React.FC = () => {
  const f = useCurrentFrame();
  const inS4 = f >= T.b3.cut;

  // --- heat, rim light and glow states -------------------------------------------------------
  const cooled = tween(f, T.coolStart, T.coolEnd, 0, 1, 'transfer');
  const heated = f >= T.impact ? 1 : 0;
  const hot = inS4 ? 1 - tween(f, T.coolStart, T.coolStart + 12, 0, 1, 'transfer') : heated;
  const ember = inS4 ? 1 - cooled : heated;
  const rim = inS4
    ? 0.1 + 0.9 * (1 - cooled)
    : 0.1 + 0.9 * tween(f, T.impact, T.impact + 12, 0, 1, 'enter');
  const flash = f >= T.impact && !inS4 ? 0.8 * Math.exp(-(f - T.impact) / 6) : 0;
  const breathe = 1 + 0.06 * Math.sin(((f - 25) / 60) * Math.PI * 2);
  const glow = (inS4 ? 1 - cooled : heated) * (1 + flash) * breathe;

  // --- camera: impact shake, slow drift, bridge zooms ----------------------------------------
  const amp = f >= T.impact && f < T.impact + 14 ? 10 * Math.exp(-(f - T.impact) / 4) : 0;
  const shakeX = amp * noise2D('shake-x', f * 0.9, 0);
  const shakeY = amp * noise2D('shake-y', f * 0.9, 0);
  let zoom = 1;
  if (!inS4) {
    const drift = tween(f, T.driftStart, T.b1.start, 1, 1.03, 'transfer');
    zoom = f < T.b1.start ? drift : 1.03 * logZoom(f, T.b1.start, T.b1.end, 1, 900, 'bridge');
  } else {
    zoom = tween(f, T.b3.cut, T.s4.land, 0.72, 1, 'enter'); // continues the push-in forward
  }
  const showGlow = zoom < 5;

  // --- the drop (S1 fall, and the loop tail that is the same parabola) ------------------------
  const fd = f < T.impact ? f : f >= DURATION - 12 ? f - DURATION : null;
  let dropEl: React.ReactNode = null;
  if (fd !== null) {
    const k = 1 + Math.min(dropV(fd) / 140, 0.45); // stretch along motion, volume preserved
    dropEl = (
      <g transform={`translate(${cx} ${dropY(fd)}) scale(${1 / k} ${k})`}>
        <circle r={DROP.r * 2.2} fill="url(#glowRad)" opacity={0.55} />
        <circle r={DROP.r} fill="url(#hotGrad)" />
      </g>
    );
  }

  // --- impact morph: circle spreads into the crossbar -----------------------------------------
  let morphEl: React.ReactNode = null;
  if (!inS4 && f >= T.impact && f < T.morphEnd) {
    const p = ease('enter', (f - T.impact) / (T.morphEnd - T.impact));
    const spr = springAt(f, 30, T.impact, 'pop');
    const sx = 0.78 + 0.22 * spr;
    morphEl = <path d={morphPath(p, sx, 1 / Math.sqrt(sx))} fill="url(#hotGrad)" />;
  }
  const barHotVisible = inS4 || f >= T.morphEnd;

  const lx = cx - MARK.upright.offset - MARK.upright.w / 2;
  const rx = cx + MARK.upright.offset - MARK.upright.w / 2;
  const uy = cy - MARK.upright.h / 2;
  const bx = cx - MARK.bar.w / 2;
  const by = cy + MARK.bar.dy - MARK.bar.h / 2;
  const barRect = (fill: string, opacity = 1, extra: object = {}) => (
    <rect x={bx} y={by} width={MARK.bar.w} height={MARK.bar.h} rx={MARK.bar.r} fill={fill} opacity={opacity} {...extra} />
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.obsidian}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="hotGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={C.white} />
            <stop offset="0.5" stopColor="#FFE2A6" />
            <stop offset="0.8" stopColor={C.gold} />
            <stop offset="1" stopColor={C.ember} />
          </radialGradient>
          <radialGradient id="glowRad" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={C.gold} stopOpacity="0.9" />
            <stop offset="0.4" stopColor={C.ember} stopOpacity="0.35" />
            <stop offset="1" stopColor={C.ember} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pool" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={C.ember} stopOpacity="0.5" />
            <stop offset="0.5" stopColor="#7A1E06" stopOpacity="0.18" />
            <stop offset="1" stopColor={C.obsidian} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="steel" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={C.steelDark} />
            <stop offset="0.45" stopColor={C.steel} />
            <stop offset="1" stopColor={C.steelDark} />
          </linearGradient>
          <linearGradient id="rimL" x1="0" x2="1">
            <stop offset="0.55" stopColor={C.ember} stopOpacity="0" />
            <stop offset="1" stopColor={C.gold} stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="rimR" x1="1" x2="0">
            <stop offset="0.55" stopColor={C.ember} stopOpacity="0" />
            <stop offset="1" stopColor={C.gold} stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="topSheen" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.10" />
            <stop offset="0.25" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id="blurS" x="-100%" y="-300%" width="300%" height="700%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="blurL" x="-150%" y="-500%" width="400%" height="1100%">
            <feGaussianBlur stdDeviation="55" />
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY}) translate(${cx} ${barCy}) scale(${zoom}) translate(${-cx} ${-barCy})`}>
          {showGlow && <ellipse cx={cx} cy={barCy} rx={620} ry={520} fill="url(#pool)" opacity={Math.min(1, 0.85 * glow)} />}

          <g transform={`translate(${cx} ${cy}) scale(${S}) translate(${-cx} ${-cy})`}>
            {barRect('url(#steel)')}
            {barHotVisible && barRect('#B8300A', ember)}
            {barHotVisible && barRect('url(#hotGrad)', hot)}
            {barHotVisible && showGlow && (
              <>
                {barRect(C.gold, 0.55 * Math.min(glow, 1.6), {filter: 'url(#blurS)'})}
                {barRect(C.ember, 0.6 * Math.min(glow, 1.6), {filter: 'url(#blurL)'})}
              </>
            )}

            {[lx, rx].map((x, i) => (
              <g key={x}>
                <rect x={x} y={uy} width={MARK.upright.w} height={MARK.upright.h} rx={6} fill="url(#steel)" />
                <rect x={x} y={uy} width={MARK.upright.w} height={MARK.upright.h} rx={6} fill="url(#topSheen)" />
                <rect x={x} y={uy} width={MARK.upright.w} height={MARK.upright.h} rx={6} fill={`url(#rim${i === 0 ? 'L' : 'R'})`} opacity={rim} />
              </g>
            ))}
          </g>

          {morphEl && (
            <>
              <g filter="url(#blurL)" opacity={0.9}>{morphEl}</g>
              {morphEl}
            </>
          )}

          {!inS4 &&
            f >= T.impact &&
            SPARKS.map((sp, i) => {
              const t = f - T.impact;
              if (t > sp.life) return null;
              const [x, y] = sparkPos(sp, t);
              const [px, py] = sparkPos(sp, Math.max(0, t - 0.8));
              const age = t / sp.life;
              const col = age < 0.35 ? mix(C.white, C.gold, age / 0.35) : mix(C.gold, C.ember, (age - 0.35) / 0.65);
              return (
                <line key={i} x1={px} y1={py} x2={x} y2={y} stroke={col} strokeWidth={sp.w * (1 - 0.5 * age)}
                  strokeLinecap="round" opacity={age > 0.7 ? (1 - age) / 0.3 : 1} />
              );
            })}

          {dropEl}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
