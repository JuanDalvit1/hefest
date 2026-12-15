// Frame-by-frame path tracing inside Remotion (three-gpu-pathtracer, WebGL engine).
// Each frame: sync camera/materials, reset, accumulate N samples, then release the frame for capture.
// Physically based light transport: emissive surfaces light the scene, glossy reflections are real.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {useDelayRender} from 'remotion';
import {WebGLPathTracer} from 'three-gpu-pathtracer';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {TexturePass} from 'three/examples/jsm/postprocessing/TexturePass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

type Bloom = {strength: number; radius: number; threshold: number};

export const PathTrace: React.FC<{frame: number; samples: number; bounces?: number; exposure?: number; bloom?: Bloom}> = ({frame, samples, bounces = 6, exposure = 1, bloom = {strength: 0.55, radius: 0.6, threshold: 0.9}}) => {
  const {gl, scene, camera} = useThree();
  const {delayRender, continueRender} = useDelayRender();
  const sceneReady = useRef(false);
  const pt = useMemo(() => {
    const p = new WebGLPathTracer(gl);
    p.renderDelay = 0;
    p.fadeDuration = 0;
    p.minSamples = 1;
    p.rasterizeScene = false;
    p.dynamicLowRes = false;
    p.tiles.set(1, 1);
    p.bounces = bounces;
    p.transmissiveBounces = 4;
    p.filterGlossyFactor = 0.35; // trims fireflies from the molten bar on rough steel
    p.multipleImportanceSampling = true;
    p.renderToCanvas = false; // the HDR result goes through bloom + tone mapping below
    return p;
  }, [gl, bounces]);
  const {width, height} = useThree((s) => s.size);
  // Linear HDR path-traced image -> physically motivated glow -> ACES + sRGB.
  const post = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(width, height, {type: THREE.HalfFloatType});
    const c = new EffectComposer(gl, rt);
    c.setPixelRatio(1);
    c.setSize(width, height);
    const tex = new TexturePass(pt.target.texture);
    c.addPass(tex);
    c.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom.strength, bloom.radius, bloom.threshold));
    c.addPass(new OutputPass());
    return {c, tex};
  }, [gl, pt, width, height, bloom.strength, bloom.radius, bloom.threshold]);

  // Take over R3F's own render: the canvas only ever shows the path-traced image.
  useFrame(() => undefined, 1);

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; // keeps fire saturated; AgX bleaches it to pink-white
    gl.toneMappingExposure = exposure;
    const handle = delayRender(`Path tracing frame ${frame}`, {timeoutInMilliseconds: 180000});
    let cancelled = false;
    (async () => {
      camera.updateMatrixWorld();
      if (!sceneReady.current) {
        pt.setScene(scene, camera);
        sceneReady.current = true;
      } else {
        pt.updateCamera();
        pt.updateMaterials();
      }
      pt.reset();
      while ((pt as unknown as {isCompiling: boolean}).isCompiling && !cancelled) await new Promise((r) => setTimeout(r, 25));
      let n = 0;
      while (pt.samples < samples && !cancelled) {
        pt.renderSample();
        if (++n % 4 === 0) await tick(); // keep the GPU watchdog and the page responsive
      }
      post.tex.map = pt.target.texture;
      post.c.render();
      continueRender(handle);
    })();
    return () => {
      cancelled = true;
      continueRender(handle);
    };
  }, [frame, samples, pt, post, scene, camera, gl, exposure, delayRender, continueRender]);

  return null;
};
