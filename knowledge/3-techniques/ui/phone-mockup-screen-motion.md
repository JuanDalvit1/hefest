---
id: phone-mockup-screen-motion
layer: 3-techniques
tags: [ui, mockup, device, product-demo, container-transform, screen]
applies_to: [ui, 2d, 3d]
confidence: medium
sources: [material-motion, apple-hig-motion, drei-docs, remotion-docs]
---

# UI / phone mockup screen motion

**Rule:** Show product UI as a choreographed story, not as a screen recording. Rebuild the screens as live components at 2× resolution. Animate one interaction per shot. Move the device frame (tilt, push-in, crop to a detail) on a different beat from the UI motion inside it. Use the screen as a bridge: zoom through it, or let a UI element break out of the frame.

**Why it works:** Raw recordings carry tiny text, cursor wandering and dead time. Rebuilt UI lets every state change use the piece's motion tokens. A device moving at the same moment as its content creates competing motion, so alternate them. Container-transform patterns (a card expands into a full screen) give UI-native invisible cuts.

**Parameters:**
- Device scale on 9:16: the phone occupies 55–75% of the frame height in a wide shot. Crop to 120–200% for detail shots, so UI text is ≥ 3.5% of frame height on screen.
- Device tilt: rotateY ±10–20° and rotateX 5–10° with perspective 1600–2400 px (CSS) or a 25–35° FOV (3D). Return to front-facing when the UI must be read.
- Alternation: device move (14–20 f) → UI action (10–16 f) → hold (≥ reading time). They never overlap by more than 4 f.
- UI transitions inside: container transform 12–18 f with `(0.2,0,0,1)`. List items stagger 1–2 f. Taps get a ripple or scale of 0.96 → 1 over 6 f.
- Scrolling: a momentum curve. Accelerate over 4 f, then decelerate with `(0.16,1,0.3,1)` over 18–30 f. Never scroll at constant speed.
- Screen glare: a diagonal specular band at 4–8% opacity drifting with device rotation. Screen brightness should be ≥ that of the surrounding scene so the screen reads as emissive.
- Breakout: the key UI element (a card or chart) scales out of the bezel with a drop shadow (y 20–40 px, blur 40–80 px, 25–35% opacity), and becomes the next shot's subject.

**Use when / Avoid when:** Use for app promos, SaaS features and onboarding explainers. Avoid embedding a real screen recording unless it is required. If you must, crop it, speed-ramp the dead time, and overlay a rebuilt cursor ([[cursor-choreography]]).

**Failure → Fix:**
- A full-screen app at device scale with unreadable 12 px text → crop in and enlarge to UI scale ≥ 3.5% of the frame height, or simplify the screen to its 1–2 key elements.
- Device spinning while UI scrolls → separate the beats.
- Flat mockup with no depth → add perspective tilt, a contact shadow, and a screen glare band.
- Hard cut between app screens → container transform from the tapped element.

**Verifiable check:**
- Frames: the measured cap height of on-screen UI text is ≥ 3.5% of the frame height in any shot with readable copy. The flow regions of the device frame and of the screen contents are not both above 2 px/f for more than 4 consecutive frames.
- Code: screens are built from components (no `<Video>` of a screen capture) unless the brief's assets mandate it.

**Implementation:**
```tsx
const f = useCurrentFrame(); const { fps } = useVideoConfig();
const tilt = spring({ frame: f, fps, config: { mass: 1, stiffness: 120, damping: 24 } });        // device beat
const scroll = interpolate(f, [22, 46], [0, -640], { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); // UI beat after device settles
<AbsoluteFill style={{ perspective: 2000, alignItems: 'center', justifyContent: 'center' }}>
  <div style={{ width: 640, height: 1320, borderRadius: 84, overflow: 'hidden', background: '#0B0B0F',
    transform: `rotateY(${(1 - tilt) * -18}deg) rotateX(${(1 - tilt) * 8}deg) scale(${0.9 + 0.1 * tilt})`,
    boxShadow: '0 40px 80px rgba(0,0,0,.35)' }}>
    <div style={{ transform: `translateY(${scroll}px)` }}><FeedScreen /></div>
  </div>
</AbsoluteFill>
```

**Related:** [[cursor-choreography]] [[product-hero-turntable-macro]] [[fail-generic-transitions]]
