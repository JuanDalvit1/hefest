---
id: cross-tool-equivalence
layer: 4-implementation
tags: [remotion, hyperframes, gsap, threejs, easing, spring, stagger, mask, motion-blur, equivalence]
applies_to: [2d, 3d, ui, type, logo]
confidence: medium
sources: [remotion-interpolate, remotion-easing, remotion-spring, remotion-camera-motion-blur, hyperframes-skill, hyperframes-motion-blur, remotion-noise]
---

# Cross-tool equivalence: one motion spec, four implementations

**Rule:** Specs (layers 1–3, 5, 7) are written tool-neutrally — duration in ms/frames, cubic-bezier, spring ζ + ω, stagger in ms, shutter angle — and translated with this table; never author a spec in one tool's preset names.

**Why it works:** The same perceptual motion must look identical whether Hefest renders it in Remotion, HyperFrames/GSAP or three.js. Presets with the same name differ across tools (GSAP `power2.out` ≠ CSS `ease-out` exactly), so the bezier/ζ numbers are the source of truth.

**Parameters:**

| Concept | Remotion | HyperFrames (GSAP) | Plain GSAP (web) | three.js / R3F (in Remotion) |
|---|---|---|---|---|
| Time base | `frame` (int), `fps` | seconds on paused timeline, seeked | seconds, real-time | `frame / fps` (Remotion) or `e.detail.time` (HyperFrames) |
| Keyframe tween | `interpolate(frame,[a,b],[v0,v1],{clamp})` | `tl.fromTo(el,{…},{…,duration},at)` | `gsap.fromTo(...)` | `THREE.MathUtils.lerp(v0,v1,ease(p))` with p from frame |
| Bezier ease | `Easing.bezier(x1,y1,x2,y2)` | `CustomEase.create('id','x1,y1,x2,y2')` | same | port the bezier (e.g. `bezier-easing` npm) or reuse Remotion `Easing.bezier` |
| Expo-out arrival | `Easing.bezier(0.16,1,0.3,1)` | `'expo.out'` (close; not identical) | `'expo.out'` | same bezier fn |
| Power curves | `Easing.out(Easing.poly(4))` | `'power3.out'` (= quart; GSAP powerN = poly N+1) | same | `1 - (1-p)**4` |
| Spring | `spring({frame,fps,config:{mass,stiffness,damping}})`; `Easing.spring()` inside interpolate | no physical spring: closed-form spring of t in `onUpdate`, or `elastic.out(1,0.5)` / `back.out(1.4)` approximations | same | closed-form damped oscillator of t, or Remotion `spring()` |
| Overshoot without physics | `Easing.back(1.4)` | `'back.out(1.4)'` | same | `easeOutBack` fn |
| Stagger | `delay: i * k` / `frame - i*k` | `stagger: 0.067` (or `{each, from:'center'}`) | same | per-instance offset `t - i*k` |
| Sequence / overlap | `<Series.Sequence offset={-k}>` | position param `'<0.2'`, absolute seconds | same | piecewise on frame |
| Mask / reveal | CSS `clipPath` interpolated; `<svg><mask>`; custom TransitionPresentation | tween `clip-path` / mask on inner wrapper | same | stencil/`alphaMap`, or render-target + shader mask |
| Line draw | `evolvePath(p, d)` | `strokeDashoffset` tween / DrawSVG plugin | DrawSVG | `Line2` with `dashOffset`, or `drawRange` on geometry |
| Shape morph | `interpolatePath` / flubber | MorphSVG plugin / flubber in `onUpdate` | MorphSVG | morph targets ([[r3f-morph-targets]]) |
| Motion blur | `<CameraMotionBlur shutterAngle={180} samples={6–10}>` | `data-motion-blur="on" data-motion-blur-shutter="180"` (default 240) | n/a (real-time) | sub-frame accumulation (CameraMotionBlur around canvas, ≤6 samples) or velocity-buffer blur shader |
| Noise / organic | `noise2D/3D(seed,…)` | seeded PRNG + simplex lib in `onUpdate` | `gsap.utils.random` (unseeded — avoid in render) | simplex in shader with frame uniform |
| Random | `random(seed)` | mulberry32(seed) | — | seeded hash |
| Loop | `extrapolateRight:'wrap'` / modulo frame | finite `repeat: floor(d/cycle)-1` | `repeat:-1` (not in render!) | modulo `t` |
| Stepped / on-twos | `posterize: 2` | `ease: 'steps(n)'` | same | floor(frame/2)*2 |

- ζ ↔ GSAP: `elastic.out(amplitude, period)` has no ζ; approximate ζ 0.3–0.4 ≈ `elastic.out(1, 0.4)`, ζ 0.5–0.6 ≈ `back.out(1.7)`/`elastic.out(1,0.6)`, ζ ≥ 0.8 ≈ `back.out(1.2)` or `expo.out`. Verify by plotting.
- Frame ↔ seconds: frames = round(seconds × fps); never accumulate rounded values.

**Use when / Avoid when:** Translating any spec into code, or porting between engines (e.g. Remotion → HyperFrames via its migration skill). Avoid "eyeballing" equivalents without plotting the two curves.

**Failure → Fix:**
- Ported piece "feels different" → preset names mapped instead of curves; use the bezier/ζ numbers.
- GSAP `repeat: -1` or `gsap.utils.random` carried into HyperFrames → finite repeats, seeded PRNG.
- Spring approximated with `elastic` that rings too long → closed-form spring function of t in GSAP `onUpdate`.

**Verifiable check:** For each eased property, sample the implemented curve at 11 points (p = 0…1) and compare with the spec curve: max |Δ| ≤ 0.03 (normalised). For springs, compare overshoot % and settle frame (±2 f).

**Implementation:**
```ts
// Closed-form damped spring of time t (s) — identical in Remotion, GSAP onUpdate, three.js
export const springAt = (t: number, zeta = 0.78, omega = 13.4 /* rad/s = sqrt(k/m) */) => {
  if (t <= 0) return 0;
  if (zeta >= 1) return 1 - (1 + omega * t) * Math.exp(-omega * t);          // critical (approx. for ζ>1)
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
};
// GSAP/HyperFrames usage: tl.to(proxy, {p: 1, duration: 0.8, ease: 'none',
//   onUpdate: () => el.style.translate = `0px ${(1 - springAt(proxy.p * 0.8)) * 60}px`}, 0.4);
```

**Related:** [[remotion-spring-configs]] [[remotion-frame-driven-animation]] [[hyperframes-timeline-seek]] [[engine-choice]]
