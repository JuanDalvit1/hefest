// Builds every piece's sound design into public/audio/<piece>.wav
import {readdirSync, mkdirSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';

const dir = join(import.meta.dirname, 'sound');
mkdirSync(join(import.meta.dirname, '..', 'public', 'audio'), {recursive: true});
for (const file of readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'synth.mjs' && !f.includes('.sfx'))) {
  const piece = file.replace(/\.mjs$/, '');
  const {default: build} = await import(pathToFileURL(join(dir, file)).href);
  const out = join(import.meta.dirname, '..', 'public', 'audio', `${piece}.wav`);
  const raw = out.replace(/\.wav$/, '.raw.wav');
  await build(raw);
  // Social loudness target: -14 LUFS integrated, true peak -1.5 dBTP (knowledge: audio-sfx-generation).
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-11.5:TP=-1.2:LRA=11', '-ar', '48000', out]);
  rmSync(raw);
  console.log(`audio  ${piece} -> public/audio/${piece}.wav (mix -11.5 LUFS -> about -14 LUFS after the AAC master)`);
}
