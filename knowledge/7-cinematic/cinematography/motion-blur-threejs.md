---
id: motion-blur-threejs
layer: 7-cinematic
tags: [motion-blur, threejs, r3f, accumulation, remotion-three]
applies_to: [3d]
confidence: medium
sources: [remotion-three-canvas, remotion-motion-blur-guide, threejs-docs, red-shutter-angle]
---

# Real motion blur in three.js / R3F inside Remotion (sub-frame accumulation)

**Rule:** For 3D, get motion blur by rendering the scene N times at sub-frame times spread over the shutter interval and averaging them in a linear half-float buffer *before* tone mapping, grain and UI; drive all animation from a time value (`frame/fps`), never from R3F's clock, so sub-frames are deterministic.

**Why it works:** Averaging sub-frames is what a real shutter does: it is exact for translation, rotation, deforming meshes, camera moves, lights and shadows, with no velocity-buffer edge artefacts. Averaging in linear HDR keeps bright highlights streaking correctly (a 1/60 s spinning specular leaves a bright arc). Doing it before tonemapping avoids muddy averaged-sRGB smears.

**Parameters:**
- Sub-frame times: `t_i = (frame + (i/(N−1) − 0.5) · angle/360) / fps`, i = 0..N−1 (centred, like Remotion's motion-blur components).
- N (samples): 8 default; 12–16 for fast camera whips or spinning objects; 24–32 for thin spinning parts (fan blades, text spinning). Cost = N × scene render; with a full postprocessing chain, accumulate *scene only* and run post once.
- Buffer: `HalfFloatType`, same size as the canvas; `toneMapped` applied only on the final blit.
- Grain/noise must be added **after** accumulation (averaging N grains kills grain by √N).
- Depth of field can use the same loop: jitter camera position on an aperture disc per sample (combined DoF+blur).
- Cheaper alternative (less correct): velocity-buffer motion blur effects (third-party, e.g. pmndrs-ecosystem "realism" effects) — artefacts at object silhouettes and on rotating objects; use only if N× render cost is prohibitive.
- Wrapping a `<ThreeCanvas>` in `CameraMotionBlur`/`HtmlInCanvasMotionBlur` mounts or captures multiple WebGL canvases: untested/heavy, browsers cap live WebGL contexts (~16). Prefer in-scene accumulation.
- Rendering: in Remotion 4 render with `--gl=angle` (or `chromiumOptions.gl: 'angle'`) so WebGL is available headless.

**Use when / Avoid when:** Any 3D shot with camera moves > 2% frame/frame or fast object motion. Skip (N = 1) on static or barely-moving shots to save render time.

**Failure → Fix:**
- Blur identical on every frame / missing → objects animate with `useFrame` clock; refactor to `update(t)` driven by the sampled time.
- Dark, dull smears → averaging after tonemapping/sRGB; accumulate in linear float RT.
- Banding in smears → use HalfFloat (not UnsignedByte) buffers.
- Grain vanishes → add grain after accumulation.

**Verifiable check:** Render a test frame with a fast-moving white sphere: smear length ≈ velocity × angle/360 and smooth (no visible discrete copies at N chosen). Code: no `useFrame((state, delta) => …)` that mutates animated state; sample time formula present.

**Implementation:**
```tsx
import {useFrame, useThree} from '@react-three/fiber';
import {useFBO} from '@react-three/drei';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useMemo} from 'react';
import * as THREE from 'three';

// Scene objects register an update(t: seconds) function instead of using the R3F clock.
export const animators = new Set<(t: number) => void>();

export const AccumulatedMotionBlur: React.FC<{samples?: number; shutterAngle?: number}> = ({samples = 8, shutterAngle = 180}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera, size} = useThree();
  const opts = {type: THREE.HalfFloatType, samples: 0};
  const rtSample = useFBO(size.width, size.height, opts);
  const rtAcc = useFBO(size.width, size.height, opts);
  const [quadScene, ortho, addMat, outMat] = useMemo(() => {
    const s = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const add = new THREE.MeshBasicMaterial({blending: THREE.AdditiveBlending, transparent: true, depthTest: false, toneMapped: false});
    const out = new THREE.MeshBasicMaterial({depthTest: false, toneMapped: true}); // tonemap once, here
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add));
    return [s, cam, add, out];
  }, []);

  useFrame(() => {
    const quad = quadScene.children[0] as THREE.Mesh;
    gl.setRenderTarget(rtAcc); gl.setClearColor(0x000000, 0); gl.clear();
    for (let i = 0; i < samples; i++) {
      const offset = samples === 1 ? 0 : (i / (samples - 1) - 0.5) * (shutterAngle / 360);
      const t = (frame + offset) / fps;
      animators.forEach((fn) => fn(t));                   // pose scene + camera at sub-frame time
      gl.setRenderTarget(rtSample); gl.clear(); gl.render(scene, camera);
      quad.material = addMat; addMat.map = rtSample.texture; addMat.opacity = 1 / samples;
      gl.setRenderTarget(rtAcc); gl.autoClear = false; gl.render(quadScene, ortho); gl.autoClear = true;
    }
    animators.forEach((fn) => fn(frame / fps));             // restore exact frame pose
    quad.material = outMat; outMat.map = rtAcc.texture;
    gl.setRenderTarget(null); gl.render(quadScene, ortho);  // tonemapping + sRGB on final blit
  }, 1); // priority > 0: this component takes over rendering
  return null;
};
```

**Related:** [[motion-blur-shutter-angle]] [[frame-rate-choice]] [[depth-of-field-rack-focus]] [[finishing-stack-order]]
