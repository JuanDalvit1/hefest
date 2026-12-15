---
id: adjective-parameter-map
layer: 5-styles
tags: [adjectives, mood, translation, timing, easing, springs, palette, camera]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [valdez-mehrabian-1994, wilms-oberfeld-2018, kinematics-emotion, carbon-motion, m3-motion-tokens-src, fluentui-tokens-src, wwdc23-springs, ms-consensus-derived]
---

# Adjective → parameter map

> **Canon override:** where this card disagrees with [Canon C3 — exit duration](../CANON.md#c3--exit-duration), the canon wins.

**Rule:** Hefest never answers a mood word with a question. It looks the word up in this table, gets exact numbers and fills [[style-tokens-schema]]. When there are several words, it combines them with the resolution rules below. "More / less X" moves the dials one notch per the modifier table.

**Why it works:** Mood in motion comes down to a few measurable channels. **Speed** is the most consistent kinematic cue for arousal (animated-shape and point-light studies). **Saturation** drives arousal and **brightness** drives pleasantness (Valdez & Mehrabian 1994: Pleasure ≈ 0.69·B + 0.22·S, Arousal ≈ 0.60·S − 0.31·B; Wilms & Oberfeld 2018 confirm that saturation raises arousal). **Overshoot / damping** maps to how physical, soft or toy-like something feels, from ζ 1 (inert, controlled) down to ζ 0.4 (cartoon). Published systems tie restrained curves to "productive or serious" and fuller curves to "expressive" (Carbon). The table is a calibrated synthesis of these. The exact cut-offs are Hefest conventions (medium confidence).

**Parameters:**

Legend: **A** = arousal level 0–4 (used for blending). Enter is in ms / frames @30. Ease is the cubic-bezier for enters (exits use the paired accelerate, 0.75× duration, range 0.6–0.85 — Canon C3). OS = target overshoot % (ζ). Stagger is in frames. Shot = shot length (s) / cuts per second. Palette: temperature · chroma (OKLCH C) · lightness contrast. Cam = camera energy 0–4 ([[style-tokens-schema]]). Default style = the recipe card to start from.

| Adjective (synonyms) | A | Enter | Ease (enter) | OS (ζ) | Stagger | Shot / cuts·s⁻¹ | Palette | Cam | Default style |
|---|---|---|---|---|---|---|---|---|---|
| **luxurious** (premium, high-end, expensive) | 1 | 700–1000 / 21–30 | 0.05, 0.7, 0.1, 1 | 0–0.6 (0.85–1) | 5–6 | 2.5–3 / 0.35 | neutral-dark · ≤ 0.03 + 1 accent (gold/champagne C 0.08–0.12) · L span ≥ 0.7 | 1–2 | premium-tech-minimal |
| **elegant** (refined, graceful, sophisticated) | 1 | 600–900 / 18–27 | 0.16, 1, 0.3, 1 | 0 (1.0) | 4–6 | 2.5–3 / 0.35 | neutral or cool · ≤ 0.06 · high | 1 | premium-tech-minimal (serif display) |
| **minimal** (clean, simple) | 1 | 400–600 / 12–18 | 0, 0, 0, 1 | 0–1.5 (0.8–1) | 3–4 | 2–3 / 0.4 | 1 hue + neutrals · accent ≤ 8 % area | 1 | premium-tech-minimal |
| **calm** (serene, peaceful, relaxing) | 0 | 800–1500 / 24–45 | 0.37, 0, 0.63, 1 | 0 (1.0) | 6–10 | 2.5–3 / 0.33 | cool/neutral · 0.04–0.08 · low (L span 0.3–0.5) | 1 | liquid-blob / parallax-2-5d |
| **soft** (gentle, tender) | 1 | 600–900 / 18–27 | 0.33, 0, 0.1, 1 | 1.5–5 (0.7–0.8) | 4–6 | 2–3 / 0.4 | pastel L 0.8–0.9 · 0.05–0.10 | 1 | clay-soft-3d |
| **trustworthy** (reliable, safe, secure) | 1 | 400–600 / 12–18 | 0, 0, 0.38, 0.9 | 0 (1.0) | 3–4 | 2–3 / 0.4 | blue family h 230–260 · 0.10–0.15 · high | 1 | data-infographic / premium-tech-minimal |
| **serious** (corporate, professional, formal) | 1 | 300–500 / 9–15 | 0.2, 0, 0.38, 0.9 | 0 (1.0) | 3 | 2–3 / 0.4 | neutral · ≤ 0.10 · high | 1 | data-infographic / kinetic-swiss |
| **mysterious** (dark, moody) | 1 | 900–1500 / 27–45 | 0.33, 0, 0.67, 1 | 0 (1.0) | 6–10 | 2.5–3 / 0.35 | cold · 0.05–0.10 · low-key L 0.03–0.2 + 1 cold accent | 1–2 | parallax-2-5d (fog, DOF) |
| **organic** (natural, earthy, sustainable) | 1 | 800–1200 / 24–36 | 0.37, 0, 0.63, 1 | 3–8 (0.65–0.75) | 5–8 | 2–3 / 0.4 | warm greens/browns · 0.06–0.12 | 1 | liquid-blob / parallax-2-5d |
| **nostalgic** (retro, vintage, heritage) | 1 | 400–700 / 12–21, stepped 12 fps | 0.45, 0, 0.55, 1 | 0–5 (0.7–1) | 3–5 | 1.5–3 / 0.5 | warm muted · 0.08–0.14 · cream paper, black ≥ L 0.15 | 1 | retro-grain-print |
| **authentic** (handmade, human, indie) | 2 | 2–3 f slap, on twos | step | 10–20 slap | 2–4 | 0.8–2 / 0.8 | paper + 2 inks · 0.15–0.25 | 1 | collage-mixed-media |
| **intelligent** (smart, innovative, insightful) | 2 | 400–600 / 12–18 | 0, 0, 0.3, 1 | 0–1.5 (0.8–1) | 3 | 1.5–2.5 / 0.5 | cool-neutral + 1 accent · 0.15–0.2 | 2 | data-infographic / isometric |
| **technical** (precise, engineered) | 1 | 300–500 / 9–15 | 0.65, 0, 0.35, 1 | 0 (1.0) | 2 | 1.5–2.5 / 0.5 | neutral + 1 signal · mono type | 1 | isometric / kinetic-swiss |
| **modern** (contemporary, fresh) | 2 | 300–500 / 9–15 | 0.2, 0, 0, 1 | 1.5 (0.8) | 3 | 1.5–2.5 / 0.5 | neutral + 1–2 hues · 0.12–0.2 | 2 | premium-tech-minimal / glass-3d |
| **futuristic** (tech, sci-fi, AI) | 2 | 300–600 / 9–18 | 0.1, 0.9, 0.2, 1 | 0–3 (0.75–1) | 2–3 | 1–2.5 / 0.6 | cool h 200–290 · dark bg L ≤ 0.15 · accent 0.2–0.3 + glow | 2–3 | glass-3d / premium-tech-minimal |
| **friendly** (approachable, warm, welcoming) | 2 | 400–600 / 12–18 | spring | 5–10 (0.6–0.7) | 3–4 | 1.5–2.5 / 0.5 | warm h 20–90 · 0.10–0.16 · medium-high L | 1–2 | clay-soft-3d |
| **whimsical** (magical, dreamy) | 2 | 600–1000 / 18–30 | 0.37, 0, 0.63, 1 | 5–15 (0.5–0.7) | 4–6 | 1.5–2.5 / 0.5 | purple/pink/gold · 0.10–0.18 | 2 | liquid-blob / clay-soft-3d |
| **cute** (adorable, kawaii) | 2 | 300–500 / 9–15 | spring | 15–25 (0.4–0.5) | 2–3 | 1–2 / 0.7 | pastel L 0.82–0.92 · 0.06–0.12 | 1–2 | clay-soft-3d |
| **playful** (fun, cheerful, quirky) | 3 | 300–500 / 9–15 | spring | 10–20 (0.45–0.6) | 2–3 | 1–2 / 0.7 | 3–4 warm hues · 0.15–0.22 | 2 | clay-soft-3d / bold-maximalist-social |
| **bold** (confident, striking) | 3 | 250–400 / 8–12 | 0, 0, 0, 1 | 1.5–5 (0.7–0.8) | 2 | 1–2 / 0.8 | 2 hues · ≥ 0.2 · L contrast ≥ 0.6 | 2–3 | kinetic-swiss / bold-maximalist-social |
| **energetic** (dynamic, lively, vibrant) | 3 | 200–350 / 6–10 | 0.1, 0.9, 0.2, 1 | 5–15 (0.5–0.7) | 1–2 | 0.7–1.5 / 1.0 | warm-leaning · 0.18–0.28 | 3 | bold-maximalist-social |
| **cinematic** (epic, grand) | 2 | camera 1000–2000 / 30–60; elements 600–900 | 0.65, 0, 0.35, 1 | 0 (1.0) | 6–8 | 2.5–3 / 0.4 + micro hits | split temp (warm key / cool shadows) · 0.08–0.14 · low-key | 2–3 | parallax-2-5d / premium 3D |
| **dramatic** (intense reveal) | 3 | slow 600–1000 holds + 3–4 f hits | 0.7, 0, 0.84, 0 → hit | 0 | varied | alternate 3 s / 0.5 s | L span ≥ 0.8 (chiaroscuro) · 1 accent | 2 with 4-spikes | premium-tech-minimal (dark) |
| **sporty** (athletic, fast, competitive) | 4 | 150–300 / 4–9 | 0.1, 0.9, 0.2, 1; whip pans 6–8 f | 0–5 (0.7–1) | 1–2 | 0.5–1 / 1.5 | high chroma 0.2–0.3 · diagonals 8–15° | 4 | bold-maximalist-social |
| **exciting** (hype, thrilling, launch) | 4 | 150–300 / 4–9 | 0.1, 0.9, 0.2, 1 | 10–20 (0.45–0.6) | 1–2 | 0.5–1.2 / 1.5 | 3–4 hues · ≥ 0.2 | 4 | bold-maximalist-social |
| **youthful** (Gen-Z, trendy) | 4 | 150–300 / 4–9 | spring | 10–20 (0.45–0.6) | 1–2 | 0.5–1.2 / 1.3 | clashing 3–4 hues · 0.2–0.3 | 3–4 | bold-maximalist-social / collage |
| **aggressive** (powerful, fierce, intense) | 4 | 100–250 / 3–8; exits 0.9, 0.1, 1, 0.2 into cut | 0, 0, 0, 1 | 0–5 hard (0.7–1) | 0–1 | 0.4–1 / 1.6 | black + red/orange 0.25 · max contrast | 4 (shake 2–3 %) | brutalist / bold-maximalist-social |
| **edgy** (raw, rebellious, underground) | 3 | 0–150 / 0–4, linear or stepped | linear / steps | 0 | 0–1 | 0.4–1.2 / 1.4 | B/W + 1 acid hue ≥ 0.25 | 0 (crop jumps) | brutalist |
| **efficient** (fast, productive, no-nonsense) | 2 | 200–300 / 6–9 | 0, 0, 0.38, 0.9 | 0 | 1–2 | 1–2 / 0.7 | neutral + brand | 1 | kinetic-swiss / data-infographic |
| **healthy** (care, medical, clean-wellness) | 1 | 400–700 / 12–21 | 0, 0, 0.38, 0.9 | 0 (1.0) | 3–4 | 2–3 / 0.4 | white-dominant · teal/blue 0.08–0.12 · L ≥ 0.9 bg | 1 | data-infographic / liquid-blob (soft) |

Modifier ("more X" / "less X", or comparative briefs like "make it pop"). One notch:

| Request | Durations | OS | Stagger | Cut rate | Chroma | Cam |
|---|---|---|---|---|---|---|
| more energetic / faster / "pop" | ×0.8 | +5 pp (cap 25) | −1 f | ×1.25 | +0.03 | +1 |
| calmer / slower / "breathe" | ×1.25 | −5 pp (floor 0) | +1 f | ×0.8 | −0.03 | −1 |
| more premium / classier | ×1.3 | → ≤ 1.5 % | +1 f | ×0.8 | −0.05 on non-accent | → 1–2, never 0 |
| more playful / fun | ×0.9 | +8 pp | 0 | ×1.1 | +0.04, +1 hue | +0 |
| more serious / trustworthy | ×1.1 | → 0 | 0 | ×0.85 | −0.04 | −1 |
| more aggressive / punchy | ×0.7 | 0 (hard stops) | −1 f | ×1.4 | +0.05, contrast up | +2 (shake) |

Two-notch requests ("much more", "super", "way more") apply the step twice. Never more than 3 notches, so the result stays inside the style's legal ranges.

Combining words (resolution rules):
1. **Timing** (durations, cut rate, stagger) = weighted mean of the rows: 60 % first-named / dominant word, 40 % second.
2. **Overshoot** = the *minimum* of the rows if any word belongs to {luxurious, elegant, trustworthy, serious, healthy, technical, intelligent}. Restraint wins over bounce. Otherwise use the mean.
3. **Palette** comes from the *brand or valence* word (warm/friendly/trustworthy/nostalgic), not from the energy word.
4. **Default style** comes from the word with the higher A when the brief targets social and conversion, and from the lower A when it targets B2B or high-ticket.
5. Contradictions resolve into **contrast within the piece**, never into an average mush. For "calm but energetic", use calm shots (A 0–1) with energetic micro-shots on the beats, at a ratio of 70 : 30.

Platform nudges (applied after the adjectives): TikTok / Reels / Shorts → +1 notch energy unless the row is luxurious or calm. LinkedIn / B2B → −1 notch. 16:9 YouTube → shots ×1.2.

**Use when / Avoid when:** Use for every brief, as step 2 of the doctrine flow (visual thesis). Where the user gave explicit numbers or brand motion guidelines, those override this table.

**Failure → Fix:**
- Mood word interpreted with a single dial (only speed) → always set all 8 columns.
- "Premium + energetic" averaged into a mediocre middle → rule 5: slow, heavy hero shots plus fast accent micro-shots, with OS kept at ≤ 1.5 % by rule 2.
- Asking the user "how energetic?" → forbidden by the doctrine (§1.1). Pick the row and go.

**Verifiable check:** The resolved StyleTokens values fall inside the union of the source rows' ranges, or exactly match the modifier arithmetic. The rendered median shot length and measured overshoot are within ±15 % of the resolved values. Mean chroma of the rendered frames is within ±0.04 of the resolved palette chroma midpoint.

**Implementation:**
```ts
type Row = {A: number; enterMs: [number, number]; ease: [number, number, number, number];
  os: [number, number]; stagger: [number, number]; shot: [number, number]; cps: number;
  chroma: [number, number]; cam: number; style: string; restrained?: boolean};

export const ADJ: Record<string, Row> = {
  luxurious: {A: 1, enterMs: [700, 1000], ease: [0.05, 0.7, 0.1, 1], os: [0, 0.6], stagger: [5, 6], shot: [2.5, 3], cps: 0.35, chroma: [0, 0.03], cam: 1.5, style: 'premium-tech-minimal', restrained: true},
  trustworthy: {A: 1, enterMs: [400, 600], ease: [0, 0, 0.38, 0.9], os: [0, 0], stagger: [3, 4], shot: [2, 3], cps: 0.4, chroma: [0.1, 0.15], cam: 1, style: 'data-infographic', restrained: true},
  playful: {A: 3, enterMs: [300, 500], ease: [0.1, 0.9, 0.2, 1], os: [10, 20], stagger: [2, 3], shot: [1, 2], cps: 0.7, chroma: [0.15, 0.22], cam: 2, style: 'clay-soft-3d'},
  energetic: {A: 3, enterMs: [200, 350], ease: [0.1, 0.9, 0.2, 1], os: [5, 15], stagger: [1, 2], shot: [0.7, 1.5], cps: 1.0, chroma: [0.18, 0.28], cam: 3, style: 'bold-maximalist-social'},
  calm: {A: 0, enterMs: [800, 1500], ease: [0.37, 0, 0.63, 1], os: [0, 0], stagger: [6, 10], shot: [2.5, 3], cps: 0.33, chroma: [0.04, 0.08], cam: 1, style: 'liquid-blob'},
  // ... remaining rows transcribed from the table above
};

const mid = ([a, b]: [number, number]) => (a + b) / 2;
const lerp = (a: number, b: number, w: number) => a * w + b * (1 - w);

export const resolveMood = (words: string[]) => {
  const [p, s = p] = words.map((w) => ADJ[w]).filter(Boolean);
  const w = words.length > 1 ? 0.6 : 1;
  const restrained = [p, s].some((r) => r.restrained);
  return {
    enterMs: lerp(mid(p.enterMs), mid(s.enterMs), w),
    staggerFrames: Math.round(lerp(mid(p.stagger), mid(s.stagger), w)),
    cutsPerSec: lerp(p.cps, s.cps, w),
    overshootPct: restrained ? Math.min(mid(p.os), mid(s.os)) : lerp(mid(p.os), mid(s.os), w),
    cameraEnergy: Math.round(lerp(p.cam, s.cam, w)),
    ease: p.ease,
    style: (p.A >= s.A ? p : s).style, // social default; flip for B2B per rule 4
  };
};

export const notch = (r: ReturnType<typeof resolveMood>, dir: 'energy+' | 'energy-' | 'premium') =>
  dir === 'energy+' ? {...r, enterMs: r.enterMs * 0.8, overshootPct: Math.min(25, r.overshootPct + 5), cutsPerSec: r.cutsPerSec * 1.25, cameraEnergy: Math.min(4, r.cameraEnergy + 1)}
  : dir === 'energy-' ? {...r, enterMs: r.enterMs * 1.25, overshootPct: Math.max(0, r.overshootPct - 5), cutsPerSec: r.cutsPerSec * 0.8, cameraEnergy: Math.max(0, r.cameraEnergy - 1)}
  : {...r, enterMs: r.enterMs * 1.3, overshootPct: Math.min(1.5, r.overshootPct), cutsPerSec: r.cutsPerSec * 0.8, cameraEnergy: Math.max(1, Math.min(2, r.cameraEnergy))};
```

**Related:** [[style-selection-from-brief]] [[spring-config-translation]] [[style-tokens-schema]] [[ms-cross-system-consensus]]
