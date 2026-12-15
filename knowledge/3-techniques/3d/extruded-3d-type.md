---
id: extruded-3d-type
layer: 3-techniques
tags: [3d, typography, text3d, extrusion, bevel]
applies_to: [3d, type, logo]
confidence: medium
sources: [threejs-docs, drei-docs, remotion-three, sculta-notes]
---

# 3D type (extruded, beveled, lit)

**Rule:** 3D type uses a shallow extrusion (depth 10–30% of the cap height), a small bevel that catches light, and a material and lighting setup that separates the face from the sides. Animate per letter or per word as separate meshes, and keep a front-on, readable pose for the reading hold.

**Why it works:** The bevel's highlight edge is what makes type read as 3D under motion. Without a bevel, extruded letters have razor edges that alias and look like flat cut-outs. Deep extrusions turn words into blocks and kill legibility at an angle. Readability needs the face plane within about ±20° of camera-facing during the hold.

**Parameters:**
- Depth 0.1–0.3 × size. Bevel: `bevelThickness` 0.02–0.05 × size, `bevelSize` 0.01–0.03 × size, `bevelSegments` 3–6, `curveSegments` 8–16 (≥ 12 for round letterforms).
- three.js rename: `TextGeometry` uses `depth` (formerly `height`; renamed around r163). drei `<Text3D>` passes props through, so check the installed version.
- Fonts: typeface JSON via the facetype converter, or generate meshes with Sculta (script → GLB) for complex lettering, then load them in R3F.
- Materials: face and sides as separate material groups. Example: face = brand color with roughness 0.35, sides = darker or metallic. Or one physical material with clearcoat 0.5–1.
- Lighting: a rim light to separate letters from dark backgrounds, and a key at 30–45° for bevel highlights ([[fail-flat-lighting-demo-3d]]).
- Motion: letters rise or rotate in with a 2–3 f stagger, rotateX 60–90° → 0 around the baseline with a spring (stiffness 160, damping 20). Hold front-facing (yaw/pitch within ±15°) for the reading time. A camera dolly of ≤ 5% during the hold.
- Center with drei `<Center>` and measure the bounding box to fit 80–88% of the frame width.

**Use when / Avoid when:** Use for hero titles, logos, numbers in 3D worlds, and type as set (letters as architecture). Avoid it for body copy and for > 3 words in one 3D line on 9:16.

**Failure → Fix:**
- No bevel → aliasing and flat reading. Add a bevel and enable antialiasing/DPR 2.
- Faceted curves on O, S, C → raise `curveSegments`.
- Unreadable while rotating → cut or settle to front-facing before the hold starts.
- Uniform material, so the letter sides merge with the face → split the material groups, or add a rim light.

**Verifiable check:**
- Code: bevelEnabled true, curveSegments ≥ 8, depth/size between 0.1 and 0.3.
- Frames: OCR succeeds on hold frames. The face-normal angle to the camera (from code) is ≤ 20° during the hold.

**Implementation:**
```tsx
import { Text3D, Center } from '@react-three/drei';
import { spring, useCurrentFrame, useVideoConfig, staticFile } from 'remotion';
export const Word3D: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return <Center>{text.split('').map((ch, i) => {
    const s = spring({ frame: f - i * 2, fps, config: { mass: 1, stiffness: 160, damping: 20 } });
    return <group key={i} position={[i * 0.72, 0, 0]} rotation={[(1 - s) * -Math.PI / 2.2, 0, 0]}>
      <Text3D font={staticFile('fonts/Inter_Bold.json')} size={1} height={0.2} /* three r163+: depth */ bevelEnabled
        bevelThickness={0.035} bevelSize={0.02} bevelSegments={4} curveSegments={12}>
        {ch}<meshPhysicalMaterial color="#F2EDE4" roughness={0.35} clearcoat={0.6} />
      </Text3D>
    </group>;
  })}</Center>;
};
// (per-letter x spacing should come from measured glyph advances, not a constant, in production)
```

**Related:** [[per-glyph-stagger-reveal]] [[product-hero-turntable-macro]] [[kinetic-logo-reveal]]
