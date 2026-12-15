---
id: remotion-object-reuse-transitions
layer: 4-implementation
tags: [remotion, transitions, invisible-cut, match-cut, shared-element, transitionseries]
applies_to: [2d, 3d, ui, type, logo]
confidence: medium
sources: [remotion-transitions, remotion-custom-presentation, hyperframes-skill]
---

# Remotion: object-reuse transitions (why not built-in presentations, and how to build them)

**Rule:** Never ship `fade()`, `slide()`, `wipe()`, `flip()` or `clockWipe()` between shots; every cut is carried by an on-screen object — either (a) a **persistent element** animated on the global frame across the boundary, or (b) a **custom `TransitionPresentation`** whose motion is caused by that object (mask grows from it, its fill becomes the next frame).

**Why it works:** Built-in presentations transform the *whole scene* regardless of content, which the eye reads as an edit-template effect. An object that continues with matching direction and speed across the cut gives the eye a continuous tracking target, so the cut disappears (layer 7: invisible cuts). Built-ins are fine as mechanics; the problem is that they are content-blind.

**Parameters:**
- Overlap window of a presentation: 6–15 f @30 (200–500 ms). `linearTiming({durationInFrames})` + your own easing inside the component, or `springTiming({config:{damping:200}})`.
- Remember the arithmetic: a `Transition` overlaps scenes and **shortens** the total by its duration; an `Overlay` sits on the cut and does not.
- Object-becomes-world: hero scales from ~8 % to ~250 % of frame height over 0.35–0.65 s with strong ease-in (`bezier(0.7,0,0.84,0)`), its fill = next shot's background; surroundings blur ~15 px and fade in 0.3 s.
- Iris/mask from object: `clip-path: circle(r at x y)` with r from object radius → frame diagonal (√(1080²+1920²) ≈ 2203 px for 9:16) in 5–10 f.
- Velocity continuity: velocity of the hero at the last outgoing frame = velocity at the first incoming frame (± 10 %). Cut on the fastest frame of the move.

**Use when / Avoid when:** (a) persistent element when the same object exists in both shots (logo → button, card → screen). (b) custom presentation when the next shot must be revealed *through* the object (iris from a dot, fill expansion). Avoid any presentation that moves both full scenes uniformly (push/slide) unless a camera move in both shots motivates it.

**Failure → Fix:**
- Generic `fade()` → replace with a dip cut (outgoing darkens ~40 % over 3 f, then hard cut) only if no object can carry the cut; otherwise object reuse.
- Hero duplicated inside both shots → pops at the seam; lift it out of the `Series` and animate on global frame.
- Speed mismatch across the seam → mirror easings: outgoing `ease-in` with the same bezier as incoming `ease-out`.
- Presentation ignores direction → use `presentationDirection` (`'entering' | 'exiting'`) so only the entering scene is masked.

**Verifiable check:** grep for `@remotion/transitions/(fade|slide|wipe|flip|clock-wipe)` → zero hits. For each cut, extract frames cut−2…cut+2 and track the hero centroid: displacement per frame continuous (no step > 1.5× neighbour), no frame where the hero is absent.

**Implementation:**
```tsx
// (b) Custom presentation: iris reveal of the entering scene from a point the hero occupies.
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {AbsoluteFill, Easing} from 'remotion';

type IrisProps = {x: number; y: number; r0: number; width: number; height: number};

const Iris: React.FC<TransitionPresentationComponentProps<IrisProps>> = ({
  children, presentationDirection, presentationProgress, passedProps,
}) => {
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const {x, y, r0, width, height} = passedProps;
  const t = Easing.bezier(0.7, 0, 0.84, 0)(presentationProgress); // accelerate through the cut
  const rMax = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const r = r0 + (rMax - r0) * t;
  return <AbsoluteFill style={{clipPath: `circle(${r}px at ${x}px ${y}px)`}}>{children}</AbsoluteFill>;
};
export const iris = (p: IrisProps): TransitionPresentation<IrisProps> => ({component: Iris, props: p});

// usage
// <TransitionSeries.Transition presentation={iris({x: 540, y: 1100, r0: 60, width: 1080, height: 1920})}
//   timing={linearTiming({durationInFrames: 9})} />

// (a) Persistent hero across a cut at global frame CUT (outside <Series>):
import {interpolate, useCurrentFrame} from 'remotion';
export const Hero: React.FC<{cut: number}> = ({cut}) => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [cut - 12, cut, cut + 10], [1, 6, 25], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: [Easing.bezier(0.7, 0, 0.84, 0), Easing.bezier(0.16, 1, 0.3, 1)], output: 'perceptual-scale',
  });
  return <div style={{position: 'absolute', left: 490, top: 1050, width: 100, height: 100,
    borderRadius: 50, background: '#f4f1ea', scale}} />; // its fill becomes the next shot's ground
};
```

**Related:** [[remotion-sequencing]] [[remotion-svg-paths-morph]] [[hyperframes-timeline-seek]] [[cross-tool-equivalence]]
