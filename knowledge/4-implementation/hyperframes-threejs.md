---
id: hyperframes-threejs
layer: 4-implementation
tags: [hyperframes, threejs, 3d, seek, path-tracing, glb]
applies_to: [3d]
confidence: high
sources: [hyperframes-skill]
---

# HyperFrames: deterministic three.js scenes (raster and path-traced)

**Rule:** In HyperFrames, a three.js scene is built once inside a `window.__hf.buildReady` promise (load GLB, `await renderer.compileAsync`, draw one throwaway frame), then drawn **only** from `hf-seek` with every transform computed from `e.detail.time`; no `setAnimationLoop`, no rAF, no `THREE.Clock`.

**Why it works:** The renderer freezes the clock and only fires frames on seek; the first frame a WebGL renderer draws is slower and can differ from later ones, so warming it inside setup prevents a mismatched first frame. A pure `render(t)` lets any worker draw any frame.

**Parameters:**
- Setup contract: `window.__hf = window.__hf || {}; __hf.buildReady = __hf.buildReady || {}; __hf.buildReady.scene = (async () => { … })()`.
- Seed `Math.random` while constructing the scene for distributed renders (three's UUIDs and some libraries use it); restore after.
- Root `data-duration` must be set; for blur on WebGL motion use `data-motion-blur-events="on"`.
- Lighting defaults that read premium (HyperFrames 3D guidance): warm key, cool rim, dark environment with 2–3 soft strip lights; rotate the **environment**, not the object, so highlights sweep; contact shadow under the object.
- Metals: roughness ≥ ~0.45 and env intensity ~0.5 under low light, or highlights become white streaks; bloom only on the brightest points.
- Clamp anything that can divide by zero — one NaN pixel through bloom blacks out the frame.
- Path tracing (example `path-traced-3d`): raster for preview, `--variables '{"renderer":"path","samples":64}'` for export. Measured: 8 s 720p clip raster 10.8 s vs path 810 s (32 spp, 6 bounces) on an M4 Max. Noise ∝ 1/√samples. Tracer settings `renderDelay=0, fadeDuration=0, minSamples=1, dynamicLowRes=false, rasterizeScene=false, stableNoise=true`; accumulate exactly `samples` passes per seek.
- Software GL (no GPU): test path mode at a few hundred px wide, raise `--player-ready-timeout 180000`.

**Use when / Avoid when:** 3D in a HyperFrames project, or path-traced hero shots (soft shadows/inter-reflection as the point). Prefer Remotion + R3F when the 3D scene is React-componentised or needs `@react-three/postprocessing` ([[engine-choice]]).

**Failure → Fix:**
- First frame differs from the rest → warm-up render + 1-pixel readback in setup.
- Render hangs at setup → awaiting rAF/timers under the frozen clock; await `compileAsync` instead.
- Grain jumps between workers in path mode → seed `Math.random` during construction; `stableNoise = true`.
- Black frame with bloom → NaN; clamp normals/divisions in custom shaders.

**Verifiable check:** `npx hyperframes snapshot --at 4,0,4 --no-end` → stills at 4 s identical. No `setAnimationLoop|requestAnimationFrame|new THREE.Clock` in composition scripts.

**Implementation:**
```html
<canvas id="gl" width="1080" height="1920" style="position:absolute;inset:0"></canvas>
<script type="module">
  import * as THREE from './lib/three.module.js';
  import {GLTFLoader} from './lib/GLTFLoader.js';
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 100);
  cam.setFocalLength(50); // lens choice in mm (35 mm film gauge)
  let model;
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.scene = (async () => {
    model = (await new GLTFLoader().loadAsync('assets/part.glb')).scene; scene.add(model);
    const key = new THREE.DirectionalLight(0xffe2c4, 3); key.position.set(3, 4, 2); scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfd6ff, 2); rim.position.set(-3, 2, -4); scene.add(rim);
    await renderer.compileAsync(scene, cam);
    renderAt(0); renderer.getContext().readPixels(0, 0, 1, 1, 0x1908, 0x1401, new Uint8Array(4)); // warm-up
  })();
  const ease = (x) => 1 - Math.pow(1 - x, 4);
  function renderAt(t) {
    const p = ease(Math.min(1, t / 2.5));            // 2.5 s dolly-in
    cam.position.set(0, 0.2 + 0.1 * p, 4 - 1.6 * p); cam.lookAt(0, 0, 0);
    if (model) model.rotation.y = 0.35 * t;           // slow constant turn (linear is fine for rotation)
    renderer.render(scene, cam);
  }
  window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
</script>
```

**Related:** [[hyperframes-timeline-seek]] [[r3f-glb-materials-lights]] [[sculta-glb-to-r3f]] [[engine-choice]]
