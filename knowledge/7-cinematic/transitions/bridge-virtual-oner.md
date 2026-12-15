---
id: bridge-virtual-oner
layer: 7-cinematic
tags: [transitions, camera, oner, one-shot, continuous-camera, 3d, spline]
applies_to: [3d, 2d]
confidence: medium
sources: [som-six-transitions, drei-portal, hefest-derived]
---

# Bridge: continuous virtual camera (the oner)

**Rule:** The whole sequence (or a run of shots) is one unbroken camera path through a connected world. "Shots" are *stations* along the path, and every transition is the camera moving from one station to the next through a physical connector: an aperture, a corner, an occluder, a scale change or a rotation of the world. The camera never stops, and its velocity is continuous (C1) along the entire path.

**Why it works:** With no cut, nothing triggers the reorienting saccade that follows an edit. Attention is guided by the camera's motion and the arrival of each station's hero. The viewer experiences a single journey. In code-rendered 3D, this costs nothing extra: all the spaces can coexist in one scene, at different scales or behind walls.

**Parameters:**
- **Path:** `CatmullRomCurve3` (centripetal, tension 0.5) through station waypoints, with extra control points at connectors. Parametrize by *arc length* (`getPointAt`, `getTangentAt`), not by `getPoint`, or speed will vary with control-point spacing.
- **Speed profile:** at stations, slow to 15–30% of travel speed (never 0, since a full stop reads as a held shot). Between stations, accelerate to travel speed. Each station dwell is 1.5–3 s (45–90 frames), and each connector traversal is 10–20 frames. Speed is defined as a smooth function s(t) integrated to arc length. Make s(t) C1 (no corners) using smoothstep blends of ≥ 8 frames.
- **Look-at:** the camera target is a separate spline (or a lerp between station heroes) leading the camera by 10–25 frames. Target swaps between heroes are blended over 12–20 frames to avoid snap pans.
- **Connectors** (pick one per station change):
  - Through an aperture: door, window, screen or ring (see [[bridge-dive-into-detail]]).
  - Past an occluder: a pillar or foreground object (see [[bridge-foreground-pass]]).
  - Scale cut: the next station is a miniature inside the current one, and the camera shrinks (move closer while reducing FOV and near plane).
  - World rotation: the set rotates 90° around the camera so the floor becomes a wall.
- **Roll:** ±3–8° of banking into curves (roll ∝ curvature × speed, capped at 8°). It gives a "flying" feel. 0° is mechanical; above 12° causes disorientation.
- **Focal length:** 28–50 mm equivalent (FOV 40–65° vertical in 9:16) for travel, narrowing 10–20% at stations to "frame" the hero.
- **Depth cues:** fog or depth-of-field so the next station is hinted (visible but soft) ≥ 10 frames before arrival.

**Use when / Avoid when:** Use for product tours (camera flies through the inside of a product), "a day in the life" journeys, brand worlds, process explainers (step 1 → step 2 → step 3 as rooms), and 3D map journeys. Avoid it when the piece needs very different visual worlds with no plausible spatial connection (use object-based bridges), and for pieces under 6 s, where there is no room for travel.

**Failure → Fix:**
- Speed jumps at control points. Use arc-length parametrization and a C1 speed profile.
- Camera stops at each station (a slideshow). Keep 15–30% minimum speed plus subtle drift.
- Look-at snaps between heroes (whip-like jerk). Blend the target over 12–20 frames, leading the path.
- Travel segments are empty and boring. Keep each connector ≤ 20 frames, and populate the path with parallax elements at 3 depths.
- Uses `useFrame`/clock time (non-deterministic in Remotion renders). Derive everything from `useCurrentFrame()` via `@remotion/three`.

**Verifiable check:**
- Sample camera position per frame. Speed (Δpos) > 0 for all frames.
- Per-frame acceleration |Δspeed| ≤ 15% of travel speed (no jerks).
- Tangent angle change per frame ≤ 6°.
- No scene-graph swap (`visible` toggles) of the main set inside the oner range, unless it is hidden by an occluder or aperture with 100% coverage.
- Look-at angular velocity ≤ 8°/frame.

**Implementation:**
```tsx
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useLayoutEffect, useMemo} from 'react';

const path = new THREE.CatmullRomCurve3([/* station & connector points */], false, 'centripetal');
const look = new THREE.CatmullRomCurve3([/* hero positions */], false, 'centripetal');

// speed profile: stations at frames [st0, st1, ...]; slow there, fast between; integrated to [0..1] arc length
const progress = (f: number, stations: number[], total: number) => {
  // cumulative integral of s(f); s = 0.25 near stations (smoothstep window 10f), 1.0 elsewhere
  let acc = 0, sum = 0;
  for (let i = 0; i <= total; i++) {
    const near = Math.max(...stations.map((s) => 1 - Math.min(1, Math.abs(i - s) / 10)));
    const v = 1 - 0.75 * near * near * (3 - 2 * near);
    if (i <= f) acc += v; sum += v;
  }
  return acc / sum;
};

const Rig: React.FC<{stations: number[]}> = ({stations}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {camera} = useThree();
  const u = progress(f, stations, durationInFrames - 1);
  useLayoutEffect(() => {
    camera.position.copy(path.getPointAt(u));
    camera.lookAt(look.getPointAt(Math.min(1, u + 0.04)));
  }, [u, camera]);
  return null;
};
// <ThreeCanvas width={1080} height={1920}><Rig stations={[45, 120, 200]} />{/* world */}</ThreeCanvas>
```
Precompute the cumulative progress table once (`useMemo`) for long videos. The loop above is O(n) per frame for clarity. 2D equivalent: one giant canvas (all scenes laid out on a big plane) with a camera transform (translate + scale + rotate) following the same arc-length and speed-profile rules.

**Related:** [[bridge-dive-into-detail]] · [[bridge-foreground-pass]] · [[bridge-continuous-line]] · [[motion-vector-continuity]]
