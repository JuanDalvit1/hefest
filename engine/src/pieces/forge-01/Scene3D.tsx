// S3: the Sculta-modelled H, path traced. Style frame: the brand's hero render (assets/brand).
// Light design: the molten bar is the key light (emissive, physically lighting the steel), a soft
// top-back source makes the haze glow and rims the chamfers, cool rim strips carve the silhouette.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import {FogVolumeMaterial, GradientEquirectTexture} from 'three-gpu-pathtracer';
import {logZoom, tween} from '../../hefest/motion';
import {PathTrace} from '../../hefest/pathtrace';
import {boxProjectUV, forgedSteelMaps, moltenMap} from '../../hefest/textures';
import {MARK, T} from './timeline';

const FOV = 46; // vertical; ~42 mm on a 36 mm gate — wide enough for the low, monumental angle
const MODEL = staticFile('models/h-ingot.glb');
const FLOOR_Y = -0.26;
const SAMPLES = Number(process.env.REMOTION_PT_SAMPLES ?? 160);

const CameraRig: React.FC<{g: number}> = ({g}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const yaw = THREE.MathUtils.degToRad(tween(g, T.s3.start, T.b3.cut, -24, 8, 'transfer'));
  const dist = g < T.b3.start
    ? tween(g, T.s3.start, T.b3.start, 1.75, 1.32, 'transfer')
    : logZoom(g, T.b3.start, T.b3.cut, 1.32, 0.07, 'accel');
  // Camera low (just above the floor) looking up at the mark: monumental, like the style frame.
  const camY = THREE.MathUtils.lerp(FLOOR_Y + 0.07, 0.0, tween(g, T.b3.start, T.b3.cut, 0, 1, 'accel'));
  const ndc = (960 - MARK.cy) / 960;
  const lift = ndc * dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const target = new THREE.Vector3(0, 0.018 - lift * 0.5, 0);
  camera.fov = FOV;
  camera.near = 0.01;
  camera.far = 40;
  camera.position.set(dist * Math.sin(yaw), camY, dist * Math.cos(yaw));
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  return null;
};

const Ingot: React.FC<{g: number}> = ({g}) => {
  const {scene} = useGLTF(MODEL);
  const steelMaps = useMemo(() => forgedSteelMaps(1024), []);
  const molten = useMemo(() => moltenMap(1024, 256), []);
  const model = useMemo(() => {
    const root = scene.clone(true);
    const steel = new THREE.MeshPhysicalMaterial({
      color: '#2b2c2f', metalness: 0.85, roughness: 1, roughnessMap: steelMaps.roughnessMap,
      normalMap: steelMaps.normalMap, normalScale: new THREE.Vector2(0.9, 0.9),
    });
    const bar = new THREE.MeshStandardMaterial({
      color: '#1a0500', roughness: 0.6, metalness: 0, emissive: new THREE.Color('#ffffff'),
      emissiveMap: molten, emissiveIntensity: 4.2,
    });
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry = m.geometry.clone();
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      if (/crossbar/i.test(m.name + (m.parent?.name ?? ''))) {
        const p = m.geometry.attributes.position;
        m.geometry.computeBoundingBox();
        const bb = m.geometry.boundingBox!;
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          uv[i * 2] = (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x) * 0.6 + p.getZ(i) * 0.6;
          uv[i * 2 + 1] = (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y);
        }
        m.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        m.material = bar;
      } else {
        boxProjectUV(m.geometry, 3.2);
        m.material = steel;
      }
    });
    return root;
  }, [scene, steelMaps, molten]);
  molten.offset.x = g * 0.004;
  return <primitive object={model} />;
};

const Stage: React.FC = () => {
  const env = useMemo(() => {
    const e = new GradientEquirectTexture(256);
    e.topColor.set('#120c08');
    e.bottomColor.set('#000000');
    e.exponent = 2.2;
    e.update();
    return e;
  }, []);
  const fog = useMemo(() => new FogVolumeMaterial({color: new THREE.Color('#ffffff'), density: 0.018}), []);
  const floor = useMemo(() => {
    const maps = forgedSteelMaps(512);
    return new THREE.MeshPhysicalMaterial({color: '#030303', roughness: 1, roughnessMap: maps.roughnessMap, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.16, specularIntensity: 1});
  }, []);
  const scene = useThree((s) => s.scene);
  scene.environment = env;
  scene.background = new THREE.Color('#000000');
  scene.environmentIntensity = 1;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]} material={floor}>
        <planeGeometry args={[14, 14]} />
      </mesh>
      {/* Haze volume: makes the top light and the molten glow visible in the air. */}
      <mesh position={[0, 0.9, -0.2]} material={fog}>
        <boxGeometry args={[6, 2.4, 5]} />
      </mesh>
      {/* Soft top-back source (warm): god-ray through the haze + rim on the chamfered caps. */}
      <rectAreaLight position={[0, 1.6, -0.45]} rotation={[-Math.PI / 2 - 0.35, 0, 0]} width={0.6} height={0.35} intensity={22} color="#FFB37A" />
      {/* Warm back light low behind the mark: ember rims along every chamfer edge (the style frame's outline glow). */}
      <rectAreaLight position={[0, 0.25, -0.9]} rotation={[0, Math.PI, 0]} width={1.0} height={0.9} intensity={3} color="#FF7A2A" />
      {/* Narrow top spot through the haze: the visible shaft of light above the mark. */}
      <spotLight position={[0, 2.4, -0.35]} angle={0.16} penumbra={0.7} intensity={6} distance={0} decay={2} color="#FFB070" target-position={[0, 0, 0]} />
      {/* Cool rim strips behind-left / behind-right carve the silhouettes. */}
      <rectAreaLight position={[1.1, 0.25, -1.1]} rotation={[0, Math.PI * 0.78, 0]} width={0.12} height={1.4} intensity={16} color="#9DBEEA" />
      <rectAreaLight position={[-1.1, 0.25, -1.1]} rotation={[0, -Math.PI * 0.78, 0]} width={0.12} height={1.4} intensity={11} color="#9DBEEA" />
      {/* Dim front key from high camera-left: reveals the hammered texture on the faces without flattening them. */}
      <rectAreaLight position={[-0.7, 0.9, 1.5]} rotation={[-0.45, -0.42, 0]} width={0.8} height={0.8} intensity={1.6} color="#E9DDD0" />
    </>
  );
};

export const Scene3D: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const g = frame + from; // global frame
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ThreeCanvas width={width} height={height} dpr={1} gl={{antialias: false, preserveDrawingBuffer: true}} camera={{fov: FOV, position: [0, 0, 2]}}>
        <CameraRig g={g} />
        <Stage />
        <Ingot g={g} />
        <PathTrace frame={g} samples={SAMPLES} bloom={{strength: 0.4, radius: 0.5, threshold: 1.6}} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

useGLTF.preload(MODEL);
