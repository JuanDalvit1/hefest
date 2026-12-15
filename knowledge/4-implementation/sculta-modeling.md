---
id: sculta-modeling
layer: 4-implementation
tags: [sculta, 3d, modeling, csg, glb, mcp, cli, geometry]
applies_to: [3d, logo]
confidence: high
sources: [sculta-readme, sculta-skill, sculta-agents, sculta-types, sculta-roadmap, codrops-sculta, sculta-press]
---

# Sculta: scripting 3D geometry (what it is, how to drive it, what it can't do)

**Rule:** Use Sculta only to **build geometry** (hard-surface parts, extruded logos/text, lathed objects, procedural arrays) via a Sculta-Pipe script, export a multi-part GLB with `--scene`, and do all motion, camera, light, materials refinement and rendering in R3F/three.js.

**Why it works:** Sculta (formerly "Forma"; pure Rust; ~1.7 MB native / ~0.8 MB WASM; GPL-3.0-or-later; npm `sculta-3d` v0.4.6 at time of writing) evaluates a short declarative script into watertight, manifold solids in milliseconds and rolls back any operation that breaks the mesh (strict mode). Its roadmap explicitly keeps a PBR renderer, rigging, skinning, shape keys and animation **out of core** (planned companion apps). So it is a reliable geometry source, not an animation tool.

**Parameters (verified from SKILL.md / types):**
- Language: Sculta-Pipe — `name = expr | op | op`, `#` comments, `def f(a, b=1) = expr`, list comprehensions `[… for i in range(n)]`, seeded `rand(i, seed)`; `_name` = local helper (excluded from exports); `del("name")`.
- Coordinates **Z-up**, unit metres by default (`units("mm")` or `--unit mm`); `.glb` is written in metres (Y-up glTF); primitives centred at origin unless `at=(x,y,z)` / `z0=`.
- Primitives: `box, cyl(r,h,segs=32,axis=), cone, sphere(r,segs,rings), icosphere(r,subdiv), torus(R,r), pipe(ro,ri,h), gear(teeth,module,h,bore), extrude2d([(x,y)…],z0,z1,holes=), revolve([(r,z)…],segs), loft([(z,[(x,y)…])…],segs), thread, arc_tube, tube([(x,y,z)…],r), sheet, text3d("TEXT",height,depth), load("x.glb|obj|stl")`.
- Ops: `add/cut/intersect(b, at=[…])` (batched CSG), `bevel(vertical|top_rim|outer_rim|sharp|all, w, segs)`, `shell(t, open_top)`, `subsurf(levels, crease=true)`, `extrude/inset(faces…)`, `mirror`, `pattern_linear`, `pattern_radial`, `decimate`, `move/rot/scale`, `on(base)`, `align(...)`; topics via `sculta spec --topic deform|curves|uv|remesh|scene` (bend/twist/taper, bezier/nurbs/sweep, `smooth(angle=35)`, `unwrap()`, `vcolor`, `group("a/b")`, `pivot`, `inst` instancing).
- Materials: `mat("name", color=(r,g,b), metallic, roughness, alpha, emissive, emissive_strength, transmission, ior, double_sided)`; colours in display sRGB, converted to linear in GLB; **factors only, no textures**.
- Interfaces: CLI `sculta eval --strict --scene --out scene.glb --render preview.png <script>` (zero-install: `npx -y sculta-3d eval …`); `sculta spec` (~485-token reference; `--gbnf` grammar); `sculta lint --json`; MCP `npx -y -p sculta-3d sculta-mcp` with tools `eval`, `inspect`, `tx`, `export`; JS `exportMesh(code, 'glb', {scene: true, unit: 'mm'})`, `evalPipe`, `renderPng`, `loadSculta()` → `createSession()` → `session.exportSceneBytes('glb')`.
- Speed (maintainer-reported, not independently verified): ~15 ms cold eval + GLB export vs ~1.3 s headless Blender; CPU preview PNG ~3 ms.

**Use when / Avoid when:** Hard-surface objects, product stand-ins, mechanical/kinetic toys, 3D type and extruded logos, architectural blocks, instanced arrays — anything describable as solids + booleans + bevels. Avoid for organic sculpting, characters, cloth sims, textured/photoreal assets, rigged or animated assets, and anything needing UV-mapped image textures (only `unwrap()` LSCM UVs, no texture authoring).

**Failure → Fix:**
- Export contains only the last part → pass `--scene` (CLI) / `scene: true` (MCP/JS).
- Strict mode exit code 3 on a boolean → make cutters taller than the target (avoid coplanar faces), overlap joined solids by ~0.02 units; don't silence with `--no-strict` for hero geometry.
- Specular highlights look faceted on curves → raise `segs` (64 for hero cylinders), `subsurf(1, crease=true)`, `bevel(…, segs=3)` on edges that catch light, or `smooth(angle=35)` (uv topic); else fix normals in three ([[sculta-glb-to-r3f]]).
- Need a moving sub-part (lid, gear, door) → model it as a **separate named part** with a sensible `pivot`, so it exports as its own node to animate in R3F.

**Verifiable check:** `sculta eval` output reports `WT=ok NM=0` per part; `sculta lint --json` has no `warn`; GLB has one node per animatable part (inspect with `gltf-transform inspect` or three's `scene.getObjectByName`). The script contains no non-seeded randomness (`rand(i, seed)` only).

**Implementation:**
```sculta
# hero.sculta — extruded logo plate + lid as separate animatable parts (metres)
units("m")
base = box(1.2, 1.2, 0.12, z0=0)
  | bevel(vertical, 0.08, segs=4)
  | mat("anodized", color=(0.10, 0.11, 0.13), metallic=1.0, roughness=0.35)
mark = text3d("H", height=0.7, depth=0.08)
  | move(0, 0, 0.12)
  | bevel(all, 0.006, segs=2)
  | mat("copper", color=(0.85, 0.45, 0.25), metallic=1.0, roughness=0.3)
ring = torus(0.75, 0.025, segs=96, rings=24) | move(0, 0, 0.06)
  | mat("glow", color=(1.0, 0.6, 0.3), emissive=(1.0, 0.6, 0.3), emissive_strength=3.0)
```
```bash
npx -y sculta-3d eval --strict --scene --out public/hero.glb --render out/hero_preview.png hero.sculta
```
```ts
// Programmatic (Node, build step — not inside the Remotion render)
import {exportMesh} from 'sculta-3d';
import {readFile, writeFile} from 'node:fs/promises';
const code = await readFile('hero.sculta', 'utf8');
await writeFile('public/hero.glb', await exportMesh(code, 'glb', {scene: true, strict: true}));
```

**Related:** [[sculta-glb-to-r3f]] [[r3f-glb-materials-lights]] [[engine-choice]]
