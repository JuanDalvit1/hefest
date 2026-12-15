// Optional cloud SFX: ElevenLabs text-to-sound-effects REST API. Needs ELEVENLABS_API_KEY in engine/.env.
//
//   npm run sfx:eleven -- "cinematic whoosh, airy, fast" --dur 0.8 --out public/audio/sfx/whoosh-el.mp3
//   npm run sfx:eleven -- "soft room tone" --dur 10 --loop --out public/audio/sfx/room.mp3
//
// Endpoint (verified Dec 2026 against elevenlabs.io/docs/api-reference/text-to-sound-effects/convert):
//   POST https://api.elevenlabs.io/v1/sound-generation?output_format=<fmt>   header xi-api-key
//   body: text (required), model_id (eleven_text_to_sound_v3 | eleven_text_to_sound_v2, v2 deprecated 2027-03-01),
//         duration_seconds (0.5..30, null = auto), prompt_influence (0..1, default 0.3), loop (bool)
// Flags: --out <file>, --dur <s>, --influence <0..1>, --loop, --model <id>, --format <output_format>.
// Default format follows --out: .wav -> wav_48000 (non-looping only), otherwise mp3_44100_128.
// Some formats are plan-gated (e.g. mp3_44100_192, 44.1 kHz pcm/wav); a 4xx response is printed as returned.
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, extname, resolve} from 'node:path';
import {ENGINE, loadEnv, parseArgs, die, main} from './env.mjs';

const API = process.env.ELEVENLABS_API_BASE || 'https://api.elevenlabs.io';

main(async () => {
  loadEnv();
  const opts = parseArgs(process.argv.slice(2), ['loop']);
  const text = opts._.join(' ').trim();
  if (!text || !opts.out) {
    die('usage: npm run sfx:eleven -- "<description>" --dur <s> --out public/audio/sfx/<name>.mp3 [--loop] [--influence 0.5]');
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    die(
      'ElevenLabs is optional and not configured: ELEVENLABS_API_KEY is not set.\n' +
        'Copy engine/.env.example to engine/.env and put your key there (never commit .env),\n' +
        'or use the local generator instead: npm run sfx -- "<description>" --out public/audio/sfx/<name>.wav',
      2,
    );
  }

  const out = resolve(ENGINE, opts.out);
  const ext = extname(out).toLowerCase();
  const loop = Boolean(opts.loop);
  let format = opts.format;
  if (!format) format = ext === '.wav' && !loop ? 'wav_48000' : 'mp3_44100_128';
  if (ext === '.wav' && !format.startsWith('wav')) console.error(`[eleven] warning: ${format} written to a .wav name`);

  const body = {text, model_id: opts.model || 'eleven_text_to_sound_v3', loop};
  if (opts.dur !== undefined) {
    const d = Number(opts.dur);
    if (!(d >= 0.5 && d <= 30)) die('--dur must be between 0.5 and 30 seconds');
    body.duration_seconds = d;
  }
  if (opts.influence !== undefined) {
    const p = Number(opts.influence);
    if (!(p >= 0 && p <= 1)) die('--influence must be between 0 and 1');
    body.prompt_influence = p;
  }

  const url = `${API}/v1/sound-generation?output_format=${encodeURIComponent(format)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/*'},
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const hint = {401: 'invalid or missing API key', 422: 'invalid parameters', 429: 'rate limit / concurrency exceeded'}[res.status];
    die(`[eleven] HTTP ${res.status}${hint ? ` (${hint})` : ''}: ${detail.slice(0, 600)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, buf);
  writeFileSync(
    `${out}.json`,
    JSON.stringify({source: 'elevenlabs', endpoint: '/v1/sound-generation', format, request: body, bytes: buf.length,
      created: new Date().toISOString(), note: 'Generated audio; usage rights follow your ElevenLabs plan terms.'}, null, 2),
  );
  console.log(`[eleven] ${opts.out} (${(buf.length / 1024).toFixed(1)} KB, ${format}, model ${body.model_id})`);
});
