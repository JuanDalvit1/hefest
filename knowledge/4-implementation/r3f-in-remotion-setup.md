---
id: r3f-in-remotion-setup
layer: 4-implementation
tags: [remotion, r3f, threejs, threecanvas, determinism, suspense, webgl]
applies_to: [3d]
confidence: high
sources: [remotion-three, remotion-threecanvas-src, remotion-skill, r3f-canvas]
---

# R3F inside Remotion: `<ThreeCanvas>` setup and the determinism contract

**Rule:** Put all 3D in `<ThreeCanvas width height>` from `@remotion/three`, compute every animated value from `useCurrentFrame()` during React render, never read `delta`/`clock` in `useFrame`, let assets suspend (no inner `<Suspense>` with a fallback), and render with ANGLE.

**Why it works (verified in source):** During render, ThreeCanvas forces `frameloop="never"`, holds a `delayRender` per frame, and after React commits the frame it calls R3F's `advance(performance.now())` once, then releases the handle. So `useFrame` callbacks *do* run (that is how postprocessing renders), but their `delta`/`state.clock` come from wall-clock time between captures — arbitrary across frames and workers. Values derived from the frame number are exact. The canvas is wrapped in a Suspense whose fallback holds a `delayRender`, so a suspending `useGLTF` correctly blocks capture.

**Parameters:**
- Install: `npx remotion add @remotion/three` (+ `three`, `@react-three/fiber`, `@types/three`); `@react-three/drei` for loaders/helpers; `@react-three/postprocessing` + `postprocessing` for finishing.
- `width`/`height` props mandatory (from `useVideoConfig()`).
- `<Sequence layout="none">` inside the canvas (a div is illegal there).
- GL: `Config.setChromiumOpenGlRenderer('angle')` + `chromiumOptions: {gl: 'angle'}` for SSR; Lambda/Cloud Run default to `swangle` (software — slow but deterministic).
- R3F defaults to know: renderer `antialias: true`, `alpha: true`, `outputColorSpace = SRGBColorSpace`, `toneMapping = ACESFilmicToneMapping`, ColorManagement on; `dpr` default `[1, 2]` → set `dpr={1}` explicitly for predictable output size and cost (use `--scale` for supersampling instead). `flat` → no tone mapping; `linear` → no sRGB output.
- If code mutates three objects asynchronously (texture decoded, etc.), call `invalidate()` from `useThree()` before releasing your own delayRender (v4.0.550 behaviour).
- `ThreeWebGPUCanvas` exists for WebGPU/TSL node materials; same frame rules.

**Use when / Avoid when:** All Remotion 3D. Avoid `<OrbitControls>`, `<Float>`, `<Sparkles>`, `useAnimations` auto-play, drei components with internal clocks unless their time is driven manually (most accept no time prop → reimplement with frame-driven math).

**Failure → Fix:**
- Flicker / different motion per render → logic in `useFrame((s, delta) => …)` or `state.clock` → move to render body using `frame / fps`.
- Model missing in first frames → an inner `<Suspense fallback={…}>` swallowed the suspension (fallback renders, capture proceeds); remove it or hold `useDelayRender` until loaded; also `premountFor` the Sequence.
- `Error: Div is not part of the THREE namespace` → `layout="none"`.
- Blank/black canvas on server → `gl: 'angle'` missing / no GPU → use `swangle` knowingly.
- Output size differs per machine → `dpr={1}`.

**Verifiable check:** grep 3D files for `useFrame(` → each callback must not reference `delta`, `clock`, `elapsedTime`; grep for `OrbitControls|<Float|useAnimations|Math.random` → zero. Render frame 45 alone and as part of a full render → identical.

**Implementation:**
```tsx
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';

const Spin: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lift = interpolate(frame, [0, 0.8 * fps], [-0.6, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <mesh position={[0, lift, 0]} rotation={[0, t * 0.6, 0]}>
      <torusKnotGeometry args={[0.6, 0.2, 256, 32]} />
      <meshStandardMaterial color="#c9a46a" metalness={0.9} roughness={0.35} />
    </mesh>
  );
};

export const Scene3D: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b0f'}}>
      <ThreeCanvas width={width} height={height} dpr={1} camera={{fov: 30, position: [0, 0, 5]}}>
        <ambientLight intensity={0.15} />
        <directionalLight position={[3, 4, 2]} intensity={3} color="#ffe2c4" />
        <directionalLight position={[-3, 2, -4]} intensity={2} color="#bfd6ff" />
        <Spin />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
```

**Related:** [[r3f-deterministic-camera]] [[r3f-glb-materials-lights]] [[r3f-postprocessing-deterministic]] [[remotion-render-social]]
