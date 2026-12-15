// Local SFX generation with earshot (MIT, Leon Lin; see vendor/earshot/). CPU only, no API key, no network after setup.
//
//   npm run sfx -- "a fast whoosh for a transition" --dur 0.5 --out public/audio/sfx/whoosh.wav
//   npm run sfx -- "a heavy impact" --out public/audio/sfx/hit.wav --seed 2 --json
//   npm run sfx:setup            (optional: the first `npm run sfx` does this automatically)
//
// Flags: --out <file> (required; extension picks wav/flac/ogg/mp3), --dur <s>, --seed <n>, --n <takes>, --lufs <L>,
// --sound <design id>, --mono, --json. Any other --flag is passed through to `earshot make`.
// Python >= 3.10 must be on PATH (or set HEFEST_PYTHON to an interpreter path).
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {ENGINE, parseArgs, die, main} from './env.mjs';

// The Python env lives OUTSIDE the repo (per-user cache), so no third-party files land in the project folder.
// Override with HEFEST_AUDIO_VENV.
const VENV = process.env.HEFEST_AUDIO_VENV ||
  (process.platform === 'win32'
    ? join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'hefest', 'venv-audio')
    : join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'hefest', 'venv-audio'));
const REQS = join(ENGINE, 'tools', 'audio', 'earshot-requirements.txt');
const venvPython = () =>
  process.platform === 'win32' ? join(VENV, 'Scripts', 'python.exe') : join(VENV, 'bin', 'python');

function findSystemPython() {
  const candidates = [];
  if (process.env.HEFEST_PYTHON) candidates.push([process.env.HEFEST_PYTHON]);
  if (process.platform === 'win32') candidates.push(['py', '-3'], ['python']);
  else candidates.push(['python3'], ['python']);
  for (const [cmd, ...pre] of candidates) {
    const r = spawnSync(cmd, [...pre, '-c', 'import sys;print("%d.%d" % sys.version_info[:2])'], {encoding: 'utf8'});
    if (r.status !== 0) continue;
    const [maj, min] = r.stdout.trim().split('.').map(Number);
    if (maj === 3 && min >= 10) return [cmd, ...pre];
  }
  return null;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {stdio: 'inherit', cwd: ENGINE, ...opts});
  if (r.error) die(`failed to start ${cmd}: ${r.error.message}`);
  return r.status ?? 1;
}

export function setup({force = false} = {}) {
  if (existsSync(venvPython()) && !force) {
    const ok = spawnSync(venvPython(), ['-I', '-c', 'import earshot'], {encoding: 'utf8'});
    if (ok.status === 0) return venvPython();
  }
  const py = findSystemPython();
  if (!py) die('earshot needs Python >= 3.10 on PATH (or HEFEST_PYTHON=/path/to/python). Install it and retry.');
  console.error(`[sfx] creating ${VENV} and installing earshot (pinned commit, one time, ~1-2 min)...`);
  if (run(py[0], [...py.slice(1), '-m', 'venv', VENV]) !== 0) die('[sfx] python -m venv failed');
  const pipArgs = ['-I', '-m', 'pip', 'install', '--disable-pip-version-check', '-q', '-r', REQS];
  if (run(venvPython(), pipArgs) !== 0) die('[sfx] pip install failed (needs git on PATH and network for this one step)');
  console.error('[sfx] earshot ready.');
  return venvPython();
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename);
if (isMain) main(() => {
  const argv = process.argv.slice(2);
  if (argv[0] === 'setup') {
    setup({force: argv.includes('--force')});
    return;
  }
  const opts = parseArgs(argv, ['json', 'mono']);
  const want = opts._.join(' ').trim();
  if (!want || !opts.out) {
    die('usage: npm run sfx -- "<description>" --dur <s> --out public/audio/sfx/<name>.wav [--seed n] [--json]');
  }
  const python = setup();
  const out = resolve(ENGINE, opts.out);
  mkdirSync(dirname(out), {recursive: true});
  const args = ['-I', '-m', 'earshot', 'make', want, '-o', out];
  for (const [k, v] of Object.entries(opts)) {
    if (k === '_' || k === 'out') continue;
    if (v === true) args.push(`--${k}`);
    else if (v !== false && v !== undefined) args.push(`--${k}`, String(v));
  }
  process.exitCode = run(python, args);
});
