---
id: remotion-sequencing
layer: 4-implementation
tags: [remotion, sequence, series, premount, timeline, shots]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [remotion-sequencing, remotion-transitions, remotion-skill]
---

# Remotion: shot structure with `Sequence` / `Series`

**Rule:** Build a social piece as a `<Series>` of shots ≤ 3 s (≤ 90 f @30), each premounted, with overlaps expressed as negative `offset` — and keep any object that crosses a cut **outside** the Series so it is never unmounted.

**Why it works:** `Sequence` re-bases `useCurrentFrame()` to 0 for its children, so each shot is authored in local time and can be re-timed by changing one number. Premounting mounts the shot before it is visible so fonts, images and GLBs are loaded when the cut lands (no blank first frame).

**Parameters:**
- Shot length: 1–3 s (30–90 f @30; 24–72 f @24). Hook visible at frame 0.
- `premountFor={fps}` (1 s) on every Sequence; GLB/3D shots `premountFor={2 * fps}`.
- Overlap between shots that share motion: `offset={-k}` on the next `Series.Sequence`, k = 4–10 f (130–330 ms @30) — the incoming shot starts while the outgoing move is at its fastest.
- `layout="none"` when the child must not be wrapped in an absolute-fill div (text inline flows, and mandatory inside `<ThreeCanvas>`).
- Beat grid: frame of beat n = `Math.round(n * fps * 60 / bpm)`; never accumulate rounded beat lengths (drift of ~2 f per 32 beats at 128 BPM/30 fps).
- Nested composition at its own size: `<Sequence width={…} height={…}>` overrides `useVideoConfig()` inside.

**Use when / Avoid when:** Always for shot structure. Avoid putting persistent "hero" elements (the object that carries the invisible cut) inside per-shot Sequences — put them in a sibling layer animated on the **global** frame ([[remotion-object-reuse-transitions]]).

**Failure → Fix:**
- Blank or font-fallback first frame of a shot → add `premountFor`.
- Shots summed by hand drift off the beat → compute starts from the beat grid, derive `durationInFrames` as differences.
- Hero object "jumps" at a cut because two shots each render their own copy → render one copy outside the Series, driven by global frame.
- `<Sequence>` div inside ThreeCanvas throws → `layout="none"`.

**Verifiable check:** No `Series.Sequence` has `durationInFrames > 3 * fps` (unless a documented hold). Every Sequence has `premountFor`. Render the frames at each cut (`--frames=cut-1,cut`) and diff the hero object's bounding box: Δposition per frame matches the velocity before the cut (no jump).

**Implementation:**
```tsx
import {AbsoluteFill, Series, useVideoConfig} from 'remotion';

const BPM = 120;
const beat = (n: number, fps: number) => Math.round((n * fps * 60) / BPM);

export const Reel: React.FC = () => {
  const {fps} = useVideoConfig();
  const cuts = [0, 4, 8, 12, 16].map((n) => beat(n, fps)); // shot boundaries on beats
  const shots = [ShotHook, ShotProblem, ShotProduct, ShotCTA];
  return (
    <AbsoluteFill>
      <Series>
        {shots.map((Shot, i) => (
          <Series.Sequence
            key={i}
            durationInFrames={cuts[i + 1] - cuts[i]}
            premountFor={fps}
          >
            <Shot />
          </Series.Sequence>
        ))}
      </Series>
      {/* persistent hero lives here, on the global frame — see remotion-object-reuse-transitions */}
    </AbsoluteFill>
  );
};
declare const ShotHook: React.FC, ShotProblem: React.FC, ShotProduct: React.FC, ShotCTA: React.FC;
```

**Related:** [[remotion-object-reuse-transitions]] [[remotion-frame-driven-animation]] [[remotion-performance]]
