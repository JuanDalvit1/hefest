---
id: cursor-choreography
layer: 3-techniques
tags: [ui, cursor, pointer, click, demo, arcs]
applies_to: [ui, 2d]
confidence: medium
sources: [illusion-of-life, fitts-1954, material-motion]
---

# Cursor choreography

**Rule:** A demo cursor moves along slight arcs with a fast-out, slow-in speed profile (a Fitts-like approach: ballistic phase, then corrective deceleration). It pauses 4–8 f before clicking, and gives visible click feedback. The cursor is a lead element: only one thing moves when it moves.

**Why it works:** Real pointing has a ballistic phase followed by a corrective homing phase near the target, which is why human cursors decelerate strongly at the end. Straight, constant-speed lines read as robotic. Arcs come from wrist rotation. A pause before the click lets the viewer predict it (anticipation).

**Parameters:**
- Travel time: `T = 8 + 5·log2(1 + D/W)` frames (a Fitts-style form; D = distance, W = target width). Clamped to 10–26 f.
- Path: a quadratic Bézier with its control point offset perpendicular to the chord by 8–15% of the chord length. The arc side stays consistent (e.g. always bowing down).
- Speed profile: `(0.3, 0, 0.1, 1)`, an early peak with a long deceleration. Optional overshoot of 2–6 px with a 3–4 f correction on long moves.
- Click: hover state at arrival. Pre-click pause 4–8 f. Press: cursor scale 1 → 0.85 over 3 f and back over 5 f. A target ripple of 0 → 1.6× the target size over 12 f with opacity 0.3 → 0. A sound tick on the press.
- Size: 3.5–5% of the frame width on 9:16 (larger than real, for readability). Drop shadow 0 4 10 at 25% opacity.
- Typing: 2–3 f per character, with ±1 f jitter from seeded random. Spaces and punctuation get +2 f.

**Use when / Avoid when:** Use for SaaS demos, feature callouts and tutorials. Avoid a cursor on mobile-app mockups (use touch ripples instead). Avoid wandering idle cursor motion.

**Failure → Fix:**
- Linear, constant-speed move → arc plus the decelerating profile.
- Click with no pause or feedback → add the pause, the press scale and the ripple.
- Cursor and UI animating simultaneously → the UI reaction starts ≥ 2 f after the press bottom.
- Tiny cursor → scale it up to ≥ 3.5% of the width.

**Verifiable check:**
- Frames: the cursor speed profile has its peak in the first 40% of travel, and speed at arrival is < 15% of peak. The path has curvature (max deviation from the chord ≥ 5% of its length).
- Code: the UI response start minus the click frame is ≥ 2 f.

**Implementation:**
```ts
import { interpolate, Easing } from 'remotion';
export function cursorAt(f: number, a: { x: number; y: number }, b: { x: number; y: number }, start: number, targetW = 80) {
  const D = Math.hypot(b.x - a.x, b.y - a.y);
  const T = Math.min(26, Math.max(10, Math.round(8 + 5 * Math.log2(1 + D / targetW))));
  const t = interpolate(f, [start, start + T], [0, 1], { easing: Easing.bezier(0.3, 0, 0.1, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const nx = -(b.y - a.y) / (D || 1), ny = (b.x - a.x) / (D || 1);       // perpendicular
  const c = { x: (a.x + b.x) / 2 + nx * D * 0.12, y: (a.y + b.y) / 2 + ny * D * 0.12 };
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y, arrive: start + T };
}
```

**Related:** [[phone-mockup-screen-motion]] [[fail-everything-at-once]]
