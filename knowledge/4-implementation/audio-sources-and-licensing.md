---
id: audio-sources-and-licensing
layer: 4-implementation
tags: [audio, sfx, music, licensing, attribution, earshot, elevenlabs, openverse, creative-commons]
applies_to: [2d, 3d, ui, type]
confidence: medium
sources: [earshot-repo, elevenlabs-sfx-api, elevenlabs-sfx-skill, openverse-api, cc-licenses]
---

# Audio sources: which generator or library, and what the licence lets a social post do

**Rule:** Get every sound from the cheapest source that is both good enough and provably cleared: built-in synth for
frame-locked ticks, earshot (local) for designed SFX, Openverse for real recordings and music beds under
`cc0 / pdm / by / by-sa` only, ElevenLabs only when the first three fail and a key is configured — and never render a
piece whose `public/audio/CREDITS.md` does not list every third-party file it uses.

**Why it works:** Generated or public-domain sound removes the licence question entirely; attribution licences are
safe only if the credit actually reaches the post. Picking by cost (offline → anonymous API → paid API) keeps renders
reproducible and the default install key-free.

**Parameters:**

| Source | Command | Cost / needs | Best for | Licence of the output |
|---|---|---|---|---|
| Built-in synth | `npm run audio` (cues in `tools/sound/<piece>.mjs`) | none, deterministic, sample-exact | ticks, pulses, sub hits that must land on an exact frame; loop-seamless beds | own code → own output |
| earshot (local) | `npm run sfx -- "<words>" --dur <s> --out public/audio/sfx/<n>.wav` | Python ≥ 3.10 once (auto venv in the per-user cache, outside the repo), ~3–8 s per sound on CPU, no key | whoosh, impact, riser, ting, thump, UI clicks, foley learned from public-domain recordings | tool MIT; sounds computed at request time from public-domain-derived data → no attribution needed (keep vendor/earshot/NOTICE.md) |
| Openverse | `npm run openverse -- search "<q>" --category sound_effect\|music` then `download <id> --out …` | free, anonymous rate-limited; optional OAuth in `.env` | real recordings, music beds, textures | per item; tool refuses anything outside `cc0, pdm, by, by-sa` |
| ElevenLabs | `npm run sfx:eleven -- "<words>" --dur <s> --out …` | `ELEVENLABS_API_KEY`, credits per second, 0.5–30 s | complex multi-part prompts, organic textures earshot lacks, seamless loops (`--loop`) | governed by your ElevenLabs plan terms (paid plans are the safe case for commercial use; check the current terms) |

Licence matrix for commercial social posts (TikTok/Reels/Shorts, including brand or client accounts):

| Licence | Commercial | Modify / mix into video | Must credit on the post | Extra obligation | Default |
|---|---|---|---|---|---|
| `cc0` | yes | yes | no (credit anyway in CREDITS.md) | none | allowed |
| `pdm` (Public Domain Mark) | yes | yes | no | mark is a statement, not a waiver: keep the landing URL | allowed |
| `by` | yes | yes | **yes**: title, creator, licence + link, source link, "modified" if edited | none | allowed |
| `by-sa` | yes | yes | **yes** | the adapted work (the video) must be offered under BY-SA; reject for client work that cannot be CC-licensed | allowed, flagged |
| `by-nd` | yes | **no** (syncing to picture/editing is an adaptation risk) | yes | — | refused |
| `by-nc*`, `nc-sampling+` | **no** | — | — | — | refused |
| `sampling+` | limited, retired licence | — | — | — | refused |

- Attribution format (CC "TASL"): `"Title" by Creator (creator URL), licensed under CC BY 4.0 (licence URL), source URL; modified.`
  Put it in the caption or the end card; CREDITS.md is the record, not the credit.
- Openverse returns Freesound **previews** (`…-hq.mp3`, ~128 kbps). Good for SFX; for a music bed, prefer Jamendo or
  Wikimedia items and check `bit_rate ≥ 128000`.
- Platform-library music (TikTok/IG commercial libraries) is a separate path: it is licensed inside the app only, never
  baked into a Hefest render.

**Use when / Avoid when:** Use this table whenever a piece needs sound beyond the built-in synth. Avoid Openverse
`by-sa` for client/brand deliverables and anything that will be re-licensed; avoid ElevenLabs for frame-exact ticks
(generation is stochastic; the synth or earshot `--seed` is reproducible).

**Failure → Fix:**
- File in `public/audio/` with no CREDITS.md line or `.json` sidecar → delete it or re-fetch through `openverse.mjs download`.
- CC BY sound used, caption has no credit → add the TASL line before publishing; the licence ends on non-compliance.
- Searching `--category sound_effect` directly in the API returns 0 → Freesound items have no category in Openverse;
  the tool maps it to `source=freesound` (verified Dec 2026).
- `earshot` installed with `pip install earshot` → wrong package (PyPI name belongs to an unrelated VAD project);
  use `npm run sfx:setup`, which installs the pinned Git commit.
- ElevenLabs output with no plan record → keep the `.json` sidecar the client writes and note the plan in CREDITS.md.

**Verifiable check:** For every `<Audio src>` / `staticFile('audio/...')` in a composition: either the file is built by
`tools/sound/` or `npm run sfx`, or it has `<file>.json` with `license ∈ {cc0, pdm, by, by-sa}` and a matching line in
`public/audio/CREDITS.md`. If any sidecar has `attribution_required: true`, the delivery checklist must contain the
caption credit. If any has `share_alike: true` and the piece is client work → BLOCK.

**Implementation:**
```bash
npm run openverse -- search "whoosh" --category sound_effect --max-dur 2          # filtered table: id, licence, seconds
npm run openverse -- download <id> --out public/audio/sfx/whoosh-ov.mp3           # + .json sidecar + CREDITS.md line
npm run sfx -- "a fast whoosh for a transition" --dur 0.5 --out public/audio/sfx/whoosh.wav
npm run sfx:eleven -- "airy cinematic whoosh, close, dry" --dur 0.8 --out public/audio/sfx/whoosh-el.mp3  # optional
```

**Related:** [[audio-sfx-generation]] · [[sound-accents-and-audio-bridges]] · [[audio-trending-vs-original]] · [[retention-conversion-qa-gate]]
