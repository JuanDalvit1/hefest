// Shared helpers for the audio tools: engine root, .env loading (no dependency), tiny argv parser.
import {existsSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

export const ENGINE = resolve(import.meta.dirname, '..', '..');

// Loads engine/.env into process.env without overriding variables already set in the shell.
export function loadEnv() {
  const file = join(ENGINE, '.env');
  if (!existsSync(file)) return;
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim().replace(/^export\s+/, '');
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

// --flag value | --flag=value | --bool ; everything else is positional.
export function parseArgs(argv, booleans = []) {
  const opts = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { opts._.push(a); continue; }
    const [k, inline] = a.slice(2).split(/=(.*)/s);
    if (booleans.includes(k)) opts[k] = inline === undefined ? true : inline !== 'false';
    else if (inline !== undefined) opts[k] = inline;
    else opts[k] = argv[++i];
  }
  return opts;
}

// die() throws instead of calling process.exit(): exiting while a fetch socket is still closing trips a libuv
// assertion on Windows. main() catches it, prints the message and sets the exit code.
class Halt extends Error { constructor(msg, code) { super(msg); this.code = code; } }
export const die = (msg, code = 1) => { throw new Halt(msg, code); };
export const main = (fn) => Promise.resolve().then(fn).catch((e) => {
  console.error(e instanceof Halt ? e.message : e);
  process.exitCode = e instanceof Halt ? e.code : 1;
});
