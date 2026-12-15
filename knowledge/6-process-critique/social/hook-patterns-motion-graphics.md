---
id: hook-patterns-motion-graphics
layer: 6-process-critique
tags: [hook, patterns, retention, no-talent]
applies_to: [2d, 3d, type, ui, dataviz, logo]
confidence: medium   # patterns are established practice; mechanisms cite perception/curiosity research; no A/B data per pattern
sources: [franconeri-simons-2003, loewenstein-1994, tiktok-creative-codes, reber-2004, berlyne-1971]
---

# Visual hook patterns for motion graphics (no talking head)

**Rule:** Open every piece with exactly one of the eight hook patterns below, chosen by the piece's payoff type, executed within frames 0–30 and resolved no earlier than 60 % of runtime.

**Why it works:** Without a face or voice, the hook must come from perception (motion onset, looming, contrast), curiosity (an incomplete state the brain wants to close) or novelty (something physically impossible). TikTok's creative codes name suspense, surprise and visual stimulation as hook drivers; curiosity theory says a small, specific gap pulls hardest.

**Parameters (pattern → when → execution):**
| # | Pattern | Best payoff type | Execution (frames @30 fps) |
|---|---|---|---|
| 1 | **Impossible transformation, mid-way** | product, brand, concept | Start at 15–30 % of the morph; object visibly becoming something else by frame 10 |
| 2 | **Near-complete object** | satisfying / build | Shape 80–95 % assembled, one piece hovering; snap delayed to ≥ 60 % runtime |
| 3 | **Scale shock** | reveal, data | Extreme close-up (texture fills frame) pulling out ≥ 4× by frame 45, or crash-zoom in |
| 4 | **Counter / number in motion** | data, growth, price | Big number ticking (≥ 30 % frame width) from frame 0; destination value withheld |
| 5 | **Split before/after** | value prop, tool | Frame split 50/50 or wipe; "after" side partially masked |
| 6 | **Kinetic question/claim** | education, B2B | ≤ 5 words slamming in by frame 4–8, held ≥ 1.2 s, ending in "?" or a bold number |
| 7 | **Wrongness / rule break** | brand, novelty | Something violates physics (falls up, liquid stacks); motion starts frame 0 |
| 8 | **Looming object to lens** | product hero | Object scales 0.4→1.1 toward camera in 8–14 frames, hard audio hit at contact |

- Exactly one pattern per opening; combining two halves the clarity.
- Text-based hooks (6) need the text inside the critical safe zone ([[safe-zones-9x16]]).
- Rotate patterns across a series: same pattern ≤ 2 posts in a row (novelty decays; Berlyne's inverted-U).

**Use when / Avoid when:** Pattern 2 and 7 suit loops; 4 and 5 suit conversion pieces; 6 is weakest visually — use only when the claim itself is strong.

**Failure → Fix:**
- Pattern chosen without a matching payoff (counter that never lands) → every hook must map to a `payoff` beat.
- Gap too large ("what is this?" abstract noise) → anchor with a recognisable object or one word; curiosity peaks at moderate uncertainty.
- Hook resolved at 1.5 s → move resolution to 60–85 % runtime.

**Verifiable check:** Storyboard has `hookPattern ∈ {1..8}`, a `payoff` beat with `resolves: hookPattern`, `payoff.startFrame ≥ 0.6·dur`. Series log: no pattern used 3 times consecutively.

**Implementation:**
```ts
type HookPattern = 'transform-mid'|'near-complete'|'scale-shock'|'counter'|'split'|'kinetic-question'|'rule-break'|'looming';
const PAYOFF_FOR: Record<HookPattern, string[]> = {
  'transform-mid': ['product','brand','concept'], 'near-complete': ['satisfying'], 'scale-shock': ['reveal','data'],
  'counter': ['data','price'], 'split': ['value-prop'], 'kinetic-question': ['education'], 'rule-break': ['brand','novelty'], 'looming': ['product'],
};
export const pickHook = (payoff: string, recent: HookPattern[]) =>
  (Object.keys(PAYOFF_FOR) as HookPattern[]).filter(h => PAYOFF_FOR[h].includes(payoff) && recent.slice(-2).filter(r => r === h).length < 2)[0];
```

**Related:** [[hook-first-frame-motion]] [[open-loops-curiosity-gap]] [[satisfying-motion-psychology]] [[product-reveal-choreography]]
