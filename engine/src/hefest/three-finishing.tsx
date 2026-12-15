// Deterministic 3D finishing chain: scene -> bloom (HDR) -> AgX tone mapping + sRGB output.
// Built on three's own EffectComposer and rendered synchronously inside R3F's frame, because the
// pmndrs <EffectComposer> came out black in Remotion frame capture (see knowledge/4-implementation).
import {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

export const Finishing3D: React.FC<{width: number; height: number; bloom?: {strength: number; radius: number; threshold: number}; exposure?: number}> = ({
  width,
  height,
  bloom = {strength: 0.7, radius: 0.55, threshold: 1.0},
  exposure = 1,
}) => {
  const {gl, scene, camera} = useThree();
  const composer = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(width, height, {type: THREE.HalfFloatType, samples: 4});
    const c = new EffectComposer(gl, rt);
    c.setPixelRatio(1);
    c.setSize(width, height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom.strength, bloom.radius, bloom.threshold));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, width, height, bloom.strength, bloom.radius, bloom.threshold]);
  useEffect(() => {
    gl.toneMapping = THREE.AgXToneMapping;
    gl.toneMappingExposure = exposure;
    return () => composer.dispose();
  }, [gl, composer, exposure]);
  useFrame(() => composer.render(), 1);
  return null;
};
