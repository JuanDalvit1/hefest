# earshot (third-party, MIT)

- Project: earshot, by Leon Lin — https://github.com/Leonxlnx/earshot
- License: MIT, full text in `LICENSE` next to this file (copyright notice kept verbatim).
- Pinned commit: `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97` (2026-11-20).

## How Hefest uses it

earshot is a Python package (about 39 MB with its learned-sound data). Instead of copying that data into this
repo, Hefest installs the exact pinned commit into a private per-user virtual environment outside the repo
(Windows `%LOCALAPPDATA%\hefest\venv-audio`, macOS/Linux `~/.cache/hefest/venv-audio`, override `HEFEST_AUDIO_VENV`)
the first time `npm run sfx` runs (or explicitly with `npm run sfx:setup`). The pinned requirement list is
`engine/tools/audio/earshot-requirements.txt`. Only the base install is used (`make`: no models, no network
after install, CPU only); the optional `listen`/`llm` extras are not installed.

Note: the name `earshot` on PyPI belongs to an unrelated project (voice activity detection). Never
`pip install earshot` from PyPI; always install from the pinned Git commit.

## Audit at integration time

Read before use: `pyproject.toml`, `skills/earshot/SKILL.md` (make, levels, motion scoring, setup),
`earshot/cli.py`, the `make` CLI flags. A grep over the whole package for process spawning, network access,
pickle loading and file deletion found: `ffmpeg`/`ffprobe` subprocess calls (format conversion and media
reads), network only in the optional Gemini critique (`llm.py`) and model download for the `listen` extra
(`models/hub.py`), `np.load(..., allow_pickle=False)` for data files. None of those network paths are reached by
`earshot make`. The package was not read line by line (≈64 k lines); re-audit when bumping the commit.

## Bundled data credits

earshot's learned sounds come from public-domain recordings; its own credit files live inside the installed
package (`earshot/data/*/CREDITS.md`). Generated output is computed at request time, not shipped audio.
