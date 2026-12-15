// Openverse (api.openverse.org) search + download of openly licensed audio, with mandatory attribution.
//
//   npm run openverse -- search "whoosh" --category sound_effect --max-dur 2
//   npm run openverse -- search "ambient cinematic" --category music --min-dur 30 --licenses cc0,by
//   npm run openverse -- download <id> --out public/audio/sfx/whoosh-ov.mp3
//
// LICENSES: by default only cc0, pdm, by, by-sa are accepted (usable in commercial social posts; by/by-sa need
// on-post attribution, by-sa also imposes share-alike on the adaptation; see knowledge card
// audio-sources-and-licensing). Override with --licenses (comma list) only after checking the license yourself.
// Every download appends title/creator/license/URL to public/audio/CREDITS.md and writes <file>.json next to it.
//
// Auth: anonymous works (rate-limited, page_size capped). Optional OAuth2 client credentials from engine/.env:
// OPENVERSE_CLIENT_ID / OPENVERSE_CLIENT_SECRET -> POST /v1/auth_tokens/token/ (form-urlencoded, client_credentials).
// Verified Dec 2026 against https://api.openverse.org/v1/schema/ (GET /v1/audio/, GET /v1/audio/{id}/).
// Note: Freesound items (most sound effects) carry no `category` in Openverse, so `--category sound_effect`
// searches source=freesound instead of the category filter (which returns 0 results for them).
import {appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, extname, relative, resolve} from 'node:path';
import {ENGINE, loadEnv, parseArgs, die, main} from './env.mjs';

const API = 'https://api.openverse.org/v1';
const UA = 'hefest-audio-tools/0.1';
export const DEFAULT_LICENSES = ['cc0', 'pdm', 'by', 'by-sa'];
const KNOWN = ['by', 'by-nc', 'by-nc-nd', 'by-nc-sa', 'by-nd', 'by-sa', 'cc0', 'nc-sampling+', 'pdm', 'sampling+'];

loadEnv();

let token;
async function authHeaders() {
  const id = process.env.OPENVERSE_CLIENT_ID;
  const secret = process.env.OPENVERSE_CLIENT_SECRET;
  if (!id || !secret) return {};
  if (!token) {
    const res = await fetch(`${API}/auth_tokens/token/`, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA},
      body: new URLSearchParams({client_id: id, client_secret: secret, grant_type: 'client_credentials'}),
    });
    if (!res.ok) {
      console.error(`[openverse] token request failed (HTTP ${res.status}); continuing anonymously`);
      token = '';
    } else token = (await res.json()).access_token || '';
  }
  return token ? {Authorization: `Bearer ${token}`} : {};
}

async function api(path, params) {
  const url = new URL(`${API}${path}`);
  for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== '') url.searchParams.set(k, v);
  const res = await fetch(url, {headers: {'User-Agent': UA, Accept: 'application/json', ...(await authHeaders())}});
  if (res.status === 429) die('[openverse] 429 Too Many Requests: anonymous rate limit hit. Wait, or add OAuth credentials to engine/.env.');
  if (!res.ok) die(`[openverse] HTTP ${res.status} for ${url.pathname}: ${(await res.text()).slice(0, 400)}`);
  return res.json();
}

// Openverse reports Jamendo files as "mp32"; they are MP3.
const extOf = (t) => (/^mp3\d*$/i.test(t || '') ? 'mp3' : String(t || 'mp3').toLowerCase());

const licensesFrom = (opts) => {
  const list = (opts.licenses ? String(opts.licenses) : DEFAULT_LICENSES.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
  const bad = list.filter((l) => !KNOWN.includes(l));
  if (bad.length) die(`[openverse] unknown license(s): ${bad.join(', ')}. Known: ${KNOWN.join(', ')}`);
  const extra = list.filter((l) => !DEFAULT_LICENSES.includes(l));
  if (extra.length) console.error(`[openverse] WARNING: ${extra.join(', ')} is outside the commercial-social default set; check its terms before publishing.`);
  return list;
};

async function search(opts) {
  const q = opts._.slice(1).join(' ').trim();
  if (!q) die('usage: npm run openverse -- search "<query>" [--category music|sound_effect] [--licenses cc0,pdm,by,by-sa] [--min-dur s] [--max-dur s] [--length shortest,short,medium,long] [--source freesound] [--page n] [--page-size n] [--json]');
  const licenses = licensesFrom(opts);
  const params = {q, license: licenses.join(','), page: opts.page, page_size: opts['page-size'] || 20, length: opts.length, source: opts.source, extension: opts.extension};
  if (opts.category === 'sound_effect') params.source = params.source || 'freesound';
  else if (opts.category) params.category = opts.category;
  const data = await api('/audio/', params);
  const min = opts['min-dur'] !== undefined ? Number(opts['min-dur']) * 1000 : -Infinity;
  const max = opts['max-dur'] !== undefined ? Number(opts['max-dur']) * 1000 : Infinity;
  const rows = data.results.filter((r) => licenses.includes(r.license) && (r.duration ?? 0) >= min && (r.duration ?? Infinity) <= max);
  if (opts.json) { console.log(JSON.stringify({...data, results: rows}, null, 2)); return; }
  console.log(`[openverse] "${q}": ${data.result_count} matches, page ${data.page}/${data.page_count}; ${rows.length} shown after license/duration filters`);
  for (const r of rows) {
    const dur = r.duration ? `${(r.duration / 1000).toFixed(2)}s` : '?';
    console.log(`${r.id}  ${r.license.padEnd(5)} ${dur.padStart(8)}  ${(r.source || '').padEnd(15)} ${r.title} — ${r.creator || 'unknown'}`);
  }
  if (rows.length) console.log(`\ndownload: npm run openverse -- download <id> --out public/audio/sfx/<name>.${extOf(rows[0].filetype)}`);
}

function creditLine(r, file) {
  const lic = `${r.license === 'pdm' ? 'Public Domain Mark' : r.license === 'cc0' ? 'CC0' : `CC ${r.license.toUpperCase()}`}${r.license_version && !['cc0', 'pdm'].includes(r.license) ? ` ${r.license_version}` : ''}`;
  return `- \`${file}\` — "${r.title}" by ${r.creator || 'unknown'} (${r.creator_url || 'no creator URL'}). ` +
    `License: ${lic} (${r.license_url}). Source: ${r.foreign_landing_url} via Openverse (id ${r.id}).`;
}

async function download(opts) {
  const id = opts._[1];
  if (!id || !opts.out) die('usage: npm run openverse -- download <id> --out public/audio/<dir>/<name>.<ext> [--credits public/audio/CREDITS.md]');
  const licenses = licensesFrom(opts);
  const r = await api(`/audio/${encodeURIComponent(id)}/`);
  if (!licenses.includes(r.license)) {
    die(`[openverse] refused: "${r.title}" is ${r.license}, not in the allowed set (${licenses.join(', ')}). Nothing was downloaded.`);
  }
  const out = resolve(ENGINE, opts.out);
  const res = await fetch(r.url, {headers: {'User-Agent': UA}});
  if (!res.ok) die(`[openverse] file download failed: HTTP ${res.status} from ${new URL(r.url).host}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (r.filetype && extname(out).slice(1).toLowerCase() !== extOf(r.filetype)) {
    console.error(`[openverse] note: file is ${r.filetype} but --out ends in ${extname(out) || '(none)'}`);
  }
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, buf);

  const credits = resolve(ENGINE, opts.credits || 'public/audio/CREDITS.md');
  const rel = relative(dirname(credits), out).replace(/\\/g, '/');
  const meta = {
    source: 'openverse', id: r.id, title: r.title, creator: r.creator, creator_url: r.creator_url,
    license: r.license, license_version: r.license_version, license_url: r.license_url,
    landing_url: r.foreign_landing_url, file_url: r.url, provider: r.provider, attribution: r.attribution,
    duration_ms: r.duration, filetype: r.filetype, downloaded: new Date().toISOString(), file: rel,
    attribution_required: !['cc0', 'pdm'].includes(r.license), share_alike: r.license.endsWith('-sa'),
  };
  writeFileSync(`${out}.json`, JSON.stringify(meta, null, 2));
  mkdirSync(dirname(credits), {recursive: true});
  if (!existsSync(credits)) {
    writeFileSync(credits, '# Audio credits\n\nThird-party audio used in Hefest renders. Written by `tools/audio/openverse.mjs`; ' +
      'CC BY / BY-SA entries must also be credited in the published post (caption or end card).\n\n');
  }
  const line = creditLine(r, rel);
  const current = readFileSync(credits, 'utf8');
  if (!current.includes(`(id ${r.id})`) || !current.includes(`\`${rel}\``)) appendFileSync(credits, `${line}\n`);
  console.log(`[openverse] ${opts.out} (${(buf.length / 1024).toFixed(1)} KB, ${r.license})`);
  console.log(`[openverse] credited in ${relative(ENGINE, credits).replace(/\\/g, '/')}${meta.attribution_required ? ' — attribution REQUIRED on the post' : ''}`);
  if (meta.share_alike) console.log('[openverse] share-alike: the published video that adapts this audio must be offered under BY-SA too.');
}

main(async () => {
  const opts = parseArgs(process.argv.slice(2), ['json']);
  const cmd = opts._[0];
  if (cmd === 'search') await search(opts);
  else if (cmd === 'download') await download(opts);
  else die('usage: npm run openverse -- search "<query>" [...] | download <id> --out <file>');
});
