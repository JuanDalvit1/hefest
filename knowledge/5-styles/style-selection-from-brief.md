---
id: style-selection-from-brief
layer: 5-styles
tags: [style, decision-tree, brief, autonomy]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [ms-consensus-derived, carbon-motion, valdez-mehrabian-1994, trend-roundups]
---

# Picking the style from a brief, automatically

**Rule:** Hefest chooses exactly one primary style and at most one texture overlay by walking a fixed decision tree: **hard constraints → content type → audience/category → goal and platform → mood words → asset check**. It never presents options. When nothing is known, the fallback is **premium-tech-minimal at +1 energy notch, 9:16, 15 s**.

**Why it works:** A deterministic tree makes the choice repeatable and explainable in the direction note (doctrine §1.1). The order matters. Constraints that cannot be broken (brand guidelines, data accuracy, asset type) must prune the options before taste words like "premium" or "fun" choose among what is left.

**Parameters:** the decision tree, evaluated top to bottom, first match wins at each level.

**Level 0: hard constraints (override everything)**
- The brand has published motion guidelines or tokens → use them as the StyleTokens and pick only the texture and camera here.
- The brief includes real numbers or charts → those shots use **data-infographic** rules (0 % value overshoot) regardless of the primary style.
- Only photos or footage are supplied and no 3D is possible → candidates are parallax-2-5d, collage-mixed-media and kinetic-swiss.
- Lots of on-screen copy (> 25 words per 15 s) → kinetic-swiss is the primary or a secondary shot type.

**Level 1: content type**

| The piece is mainly… | Candidates |
|---|---|
| a physical product hero | premium-tech-minimal (3D), glass-3d, clay-soft-3d |
| an app / SaaS / UI | premium-tech-minimal, glass-3d, isometric (architecture), data-infographic |
| a process / system explanation | isometric, data-infographic, clay-soft-3d |
| a message / announcement / quote | kinetic-swiss, brutalist, bold-maximalist-social |
| a story / place / culture | parallax-2-5d, collage-mixed-media, retro-grain-print |
| an abstract brand film | liquid-blob, glass-3d, premium-tech-minimal |

**Level 2: audience × category (narrow the candidates)**

| Signal | Push toward | Push away from |
|---|---|---|
| Finance, health, insurance, legal, enterprise B2B | premium-tech-minimal, data-infographic, isometric | maximalist, brutalist, collage |
| Luxury, fashion high-end, hardware, automotive | premium-tech-minimal, glass-3d | clay, maximalist |
| Kids, family, beginner fintech, consumer apps | clay-soft-3d, playful maximalist (softened) | brutalist, mysterious premium |
| Gen-Z, creator, gaming, music, streetwear | bold-maximalist-social, collage, brutalist | data-heavy, slow premium |
| Food & beverage, local business, heritage | retro-grain-print, collage, clay | brutalist |
| Wellness, beauty, audio | liquid-blob, glass-3d (soft), premium light | brutalist, maximalist |
| Dev tools, design, art | kinetic-swiss, brutalist, isometric | clay (unless the brand is playful) |
| AI products | glass-3d, liquid-blob, premium-tech-minimal | retro (unless intentional contrast) |

**Level 3: goal × platform (set energy, not style)**

| Goal | Energy notch | Shot range | Notes |
|---|---|---|---|
| Awareness / launch hype | +1 | 0.6–2 s | hook in 1 s; 1 expressive beat per 3–4 s |
| Conversion / direct response | +1 | 0.8–2 s | product and CTA visible by 3 s and again in the last 2 s; CTA in accent color |
| Explainer / education | 0 | 1.5–3 s | 1 idea per shot; data rules |
| Brand film / premium | −1 | 2–3 s | fewer, longer, heavier moves |

Platform: TikTok/Reels/Shorts +1 notch (unless luxury or calm). LinkedIn −1. YouTube 16:9 ×1.2 shot length. Default canvas is 9:16, 1080×1920, 30 fps. Use 60 fps only if the style has camera energy ≥ 3 *and* fast pans.

**Level 4: mood words** → [[adjective-parameter-map]]. If its "default style" column names a candidate still alive after levels 0–2, choose it. Otherwise keep the level-2 winner and apply only the adjective's numbers (timing, OS, palette, camera).

**Level 5: asset check (veto)**
- Glass needs a colorful moving background and a 3D or blur budget. Without one → premium-tech-minimal.
- Clay and isometric need modeled objects (Sculta/R3F). Without them, use 2D iso or clay illustrations, or fall back to the parallax treatment.
- Retro and collage need texture generation (grain, paper), which is always available procedurally, so there is no veto.

Texture overlay (optional, max 1): grain 1–3 % (premium, parallax, glass) · halftone (maximalist, retro) · paper (collage, clay 2D). Never overlay glass and grain at more than 3 %.

Tie-breakers, in order: (1) the style whose bridges (doctrine §4.1) fit the transformation chain best; (2) the style with the lower render cost; (3) premium-tech-minimal.

Direction note (sent with delivery, not as a question): "Style: X because <category/audience>, energy <n> because <goal/platform>, key numbers: enter N f, OS N %, cuts N/s, palette …".

**Use when / Avoid when:** Use at step 2 (visual thesis) of every job. Re-run only if a level-0 fact changes.

**Failure → Fix:**
- Style picked from the mood word alone ("fun" → maximalist for a bank) → level 2 vetoes. Keep the bank-safe style and apply "fun" only as numbers (OS +8 pp, warmer palette).
- Two primary styles mixed → one primary plus ≤ 1 texture overlay.
- Asking the user to choose → forbidden. Decide and explain in the direction note.

**Verifiable check:** The job log records a level-by-level trace (the candidate set after each level). The final style is in the candidate set from level 2. The direction note contains the style, energy notch and at least 4 numbers.

**Implementation:**
```ts
type Brief = {
  content: 'product' | 'app' | 'process' | 'message' | 'story' | 'abstract';
  category?: 'finance' | 'health' | 'b2b' | 'luxury' | 'kids' | 'genz' | 'food' | 'wellness' | 'devtools' | 'ai';
  goal?: 'awareness' | 'conversion' | 'explainer' | 'brand';
  platform?: 'tiktok' | 'reels' | 'shorts' | 'linkedin' | 'youtube';
  moods?: string[]; has3D?: boolean; hasData?: boolean; brandTokens?: unknown;
};

const BY_CONTENT: Record<Brief['content'], string[]> = {
  product: ['premium-tech-minimal', 'glass-3d', 'clay-soft-3d'],
  app: ['premium-tech-minimal', 'glass-3d', 'isometric', 'data-infographic'],
  process: ['isometric', 'data-infographic', 'clay-soft-3d'],
  message: ['kinetic-swiss', 'brutalist', 'bold-maximalist-social'],
  story: ['parallax-2-5d', 'collage-mixed-media', 'retro-grain-print'],
  abstract: ['liquid-blob', 'glass-3d', 'premium-tech-minimal'],
};
const AWAY: Partial<Record<NonNullable<Brief['category']>, string[]>> = {
  finance: ['bold-maximalist-social', 'brutalist', 'collage-mixed-media'],
  health: ['bold-maximalist-social', 'brutalist', 'collage-mixed-media'],
  b2b: ['bold-maximalist-social', 'brutalist', 'collage-mixed-media'],
  luxury: ['clay-soft-3d', 'bold-maximalist-social'],
  kids: ['brutalist'], wellness: ['brutalist', 'bold-maximalist-social'],
};

export const pickStyle = (b: Brief, moodDefault?: string) => {
  let c = BY_CONTENT[b.content];
  if (b.category && AWAY[b.category]) c = c.filter((s) => !AWAY[b.category!]!.includes(s));
  if (!b.has3D) c = c.map((s) => (['clay-soft-3d', 'isometric', 'glass-3d'].includes(s) ? 'parallax-2-5d' : s));
  const style = moodDefault && c.includes(moodDefault) ? moodDefault : c[0] ?? 'premium-tech-minimal';
  const energy = (b.goal === 'awareness' || b.goal === 'conversion' ? 1 : b.goal === 'brand' ? -1 : 0)
    + (['tiktok', 'reels', 'shorts'].includes(b.platform ?? 'tiktok') && b.category !== 'luxury' ? 1 : 0)
    + (b.platform === 'linkedin' ? -1 : 0);
  return {style, energyNotch: Math.max(-2, Math.min(2, energy)), dataShotsUse: b.hasData ? 'data-infographic' : null};
};
```

**Related:** [[adjective-parameter-map]] [[style-tokens-schema]] [[ms-cross-system-consensus]]
