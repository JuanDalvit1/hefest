---
id: hyperframes-timeline-seek
layer: 4-implementation
tags: [hyperframes, gsap, timeline, seek, determinism, html]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [hyperframes-skill, hyperframes-vs-remotion]
---

# HyperFrames: how its timeline and rendering work

**Rule:** In HyperFrames, every visible state must be a function of timeline time: one **paused** GSAP timeline per composition registered as `window.__timelines["<id>"] = tl` after all tweens are added, tweens placed at absolute seconds with `fromTo`, and any canvas/WebGL drawn from `e.detail.time` inside an `hf-seek` listener.

**Why it works:** HyperFrames renders by pausing the page and **seeking** the registered timelines to each frame's time, then capturing. Frames may be captured out of order and by several workers, so anything driven by the clock, `requestAnimationFrame`, timers or previous-frame state will differ between workers. During render `Date.now()`/`performance.now()` are frozen to the seek time and rAF only fires on seek.

**Parameters:**
- Structure: `index.html` root (`data-composition-id`, `data-width/height`, `data-duration` in s) mounts scenes from `compositions/*.html` (content inside `<template>`, root styled as `#root`).
- Timed elements: `class="clip"`, `data-start`, `data-duration` (seconds); visible over `[start, start+duration)` — land end states one frame before the end.
- Tweens: `tl.fromTo(sel, from, to, atSeconds)`; never `from()` inside scenes (re-seek drifts), never tween `display/visibility/autoAlpha` on a `.clip` (animate a child), never CSS `transform` on an element GSAP transforms.
- Repeats finite: `repeat: Math.max(0, Math.floor(duration / cycle) - 1)`; never `repeat: -1`.
- Randomness: seeded PRNG (e.g. mulberry32); never `Math.random()`.
- Async setup (fonts, GLB, shader compile): build inside the async callback and register the timeline **at the end**; long setup registers `window.__hf.buildReady["key"] = promise`; await library promises (`renderer.compileAsync`), never rAF/timers/`scheduler.yield()`.
- Canvas/three.js: `window.addEventListener('hf-seek', e => renderAt(e.detail.time))`; async GPU work via `e.detail.waitUntil(promise)` called synchronously.
- Other runtimes: CSS `@keyframes` (finite, `fill-mode: both`), WAAPI (`fill: 'both'` then `pause()`), Lottie (`autoplay:false`, push to `window.__hfLottie`), anime.js v4 (`autoplay:false`, `window.__hfAnime`).
- Fonts: bundled families resolve by name (Inter, Montserrat, Oswald, Space Mono, Playfair Display, …); others need `@font-face` to `assets/fonts/*.woff2`.

**Use when / Avoid when:** Use HyperFrames when the source is HTML/GSAP/Lottie, when designers want the DOM editor, or when Apache-2.0 licensing matters ([[engine-choice]]). Avoid porting React component logic into it by hand — Remotion is the natural home for React.

**Failure → Fix:**
- Blank/frozen scene → timeline registered before async build; host id ≠ scene id ≠ timeline key (each mismatch costs a 45 s wait per scene).
- Stutter between renders → layout measured in `onUpdate`, rAF clock, or two timelines on one property; measure once before building tweens.
- Drift on seek-back → `from()` → `fromTo()`.
- Particle sim differs per worker → simulate once at load into arrays, look up by `t`.

**Verifiable check:** `npx hyperframes check --json` (lint + runtime + layout + motion assertions) has zero errors. `npx hyperframes snapshot --at 4,0,4` → the two 4 s stills byte-identical. A `<name>.motion.json` with `appearsBy`/`staysInFrame`/`keepsMoving` assertions passes.

**Implementation:**
```html
<!-- compositions/hook.html -->
<template>
  <style>#root{position:absolute;inset:0;background:#0b0b0f} #hook-title span{display:inline-block}</style>
  <div id="root" data-composition-id="hook" data-width="1080" data-height="1920">
    <h1 id="hook-title" class="clip" data-start="0" data-duration="2.4"
        style="position:absolute;top:760px;width:100%;text-align:center;font:800 120px Inter;color:#f4f1ea">
      <span>Stop</span> <span>scrolling.</span></h1>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo('#hook-title span', { y: 60, opacity: 0, filter: 'blur(8px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out', stagger: 0.067 }, 0);
    tl.to('#hook-title', { scale: 6, opacity: 0, duration: 0.35, ease: 'power3.in' }, 2.0); // zoom-through exit
    window.__timelines['hook'] = tl;
  </script>
</template>
```

**Related:** [[hyperframes-premium-output]] [[engine-choice]] [[cross-tool-equivalence]] [[hyperframes-threejs]]
