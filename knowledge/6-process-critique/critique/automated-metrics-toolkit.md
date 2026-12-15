---
id: automated-metrics-toolkit
layer: 6-process-critique
tags: [automation, optical-flow, shot-detection, frame-diff, contrast, audio-onset]
applies_to: [2d, 3d, ui, type]
confidence: high
sources: [opencv-optical-flow, farneback-2003, pyscenedetect-docs, ffmpeg-docs, librosa-docs, wcag-21, remotion-docs]
---

# Automated metrics toolkit for the quality gate

**Rule:** Compute five signal families on every render: shot boundaries, per-frame motion (optical flow), frame diffs, contrast and text duration, and audio-onset alignment. Feed them as evidence into the rubric. The model judges only what the numbers cannot.

**Why it works:** Code-rendered motion is deterministic and has a known ground truth (`shotlist.json`, element timelines). Classic CV metrics are therefore reliable here. Dense optical flow (Farnebäck polynomial expansion) gives a per-pixel velocity field. From it you derive velocity profiles, the moments of stops, holds and the motion at cuts. Content-based shot detectors (HSV-delta thresholds) recover the actual cut list. Comparing that list with the planned one catches accidental pops.

**Parameters:**
- **Shot detection:**
  - PySceneDetect `ContentDetector` (threshold around 27, version-dependent; `min_scene_len=15` frames by default).
  - `AdaptiveDetector` (`adaptive_threshold=3.0`) is better with fast camera moves. Use it for whip-heavy pieces.
  - ffmpeg alternative: `select='gt(scene,0.3)'`.
  - Invisible cuts are *supposed* to score low. A detector hit on a planned bridge counts as negative evidence for the invisible-cut criterion.
- **Optical flow (OpenCV Farnebäck):** `pyr_scale=0.5, levels=3, winsize=15, iterations=3, poly_n=5, poly_sigma=1.2` on luma downscaled to 540 px wide. Derived signals:
  - `speed[f]` = 95th-percentile flow magnitude (px/f). Use the 95th percentile, not the mean, because the mean is diluted by static background.
  - **Linear move:** a run of ≥ 6 f with `|Δspeed| < 3% of speed` while speed > 1 px/f.
  - **Weightless stop:** `speed[f-1] > 6 px/f` and `speed[f] < 0.5` (drop ≥ 90% in 1 f).
  - **Dead frame:** `speed < 0.2` for > 45 f (1.5 s) with no text being read and no secondary action.
  - **Hierarchy:** the ratio of the top saliency region's flow to the second region's flow (grid 4×4 cells). Target ≥ 2.
- **Frame diff:** mean absolute luma diff (0–255). At cuts, < 12 means continuous. Over 40 with no planned flood or whip means a hard cut. Within shots, a single-frame spike > 3× the local median is a pop or glitch.
- **Contrast/legibility:** for each text layer's bbox (from the composition's data or OCR), sample the background ring 8 px outside the glyph bounds. Compute WCAG contrast with the text color. Target ≥ 4.5:1, or ≥ 7:1 over moving imagery.
- **Text duration:** from code, take the frames where the text is fully resolved (opacity ≥ 0.95, scale within 2% of final, not mid-split). Compare with `need = (0.4 + chars/15) × fps`. If code data is missing, use OCR on every 3rd frame and measure the run length of a stable string.
- **Audio alignment:** `librosa.onset.onset_detect(units='time')` and `librosa.beat.beat_track`. For each cut and each impact (a local speed max followed by a drop), take the distance to the nearest onset. Pass if ≤ 2 f.
- **Banding/aliasing:** see [[fail-aliasing-jitter-banding]].

**Use when / Avoid when:** Use on every final render. In the animatic, run only shot detection, audio alignment and text duration, because flow on grey boxes is still valid but finishing metrics are not.

**Failure → Fix:** Metrics that disagree with the model's judgement get re-inspected at the frame level. Metrics never override a clear visual failure. Thresholds were set for 1080×1920 at 30 fps. Scale px/f values linearly with width, and divide them by 2 at 60 fps.

**Verifiable check:** `metrics.json` exists with all five families. The audit refuses a score of 3 when the matching metric fails.

**Implementation:**
```python
import cv2, numpy as np
cap = cv2.VideoCapture("out.mp4"); prev=None; speed=[]; diff=[]
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(fr, (540, int(540*fr.shape[0]/fr.shape[1]))), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        mag = np.linalg.norm(flow, axis=2)
        speed.append(float(np.percentile(mag, 95)) * 2)   # x2 -> px at 1080w
        diff.append(float(np.abs(g.astype(int) - prev.astype(int)).mean()))
    prev = g
s = np.array(speed)
weightless = [i for i in range(1, len(s)) if s[i-1] > 6 and s[i] < 0.5]
```
```bash
scenedetect -i out.mp4 detect-adaptive list-scenes   # actual cut list vs shotlist.json
```

**Related:** [[per-cut-audit-procedure]] [[rubric-structure-criteria]] [[rubric-surface-criteria]]
