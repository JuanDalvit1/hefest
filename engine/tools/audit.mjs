// npm run audit -- <id> [cut frames...]
// The quality gate's automatic part: delivery specs, shot lengths, loudness, and contact sheets
// (hook, 1 fps strip, ±3 frames around every cut, loop seam) for the visual review.
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, rmSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const root = join(import.meta.dirname, '..');
const id = process.argv[2] ?? 'forge-01';
const cuts = process.argv.slice(3).map(Number);
const video = join(root, 'out', `${id}.mp4`);
const dir = join(root, 'out', 'audit', id);
rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});
const run = (cmd, args) => execFileSync(cmd, args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const results = [];
const check = (name, ok, detail) => { results.push({name, ok, detail}); };

// 1. Delivery spec
const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,codec_type,pix_fmt,color_space,width,height,r_frame_rate,nb_frames:format=duration,bit_rate', '-of', 'json', video]));
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
check('codec h264 / yuv420p', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', `${v.codec_name} ${v.pix_fmt}`);
check('1080x1920 @ 30fps', v.width === 1080 && v.height === 1920 && v.r_frame_rate === '30/1', `${v.width}x${v.height} ${v.r_frame_rate}`);
check('bt709 tagged', v.color_space === 'bt709', v.color_space ?? 'untagged');
const mbps = Number(probe.format.bit_rate) / 1e6;
// Heuristic, not a gate: dark, low-texture pieces legitimately encode far below 8 Mb/s at CRF 14.
console.log(`INFO  ${'master bitrate'.padEnd(30)} ${mbps.toFixed(1)} Mb/s (CRF 14; low on dark pieces is expected)`);
check('has audio', Boolean(a), a ? a.codec_name : 'none');

// 2. Shot lengths: no shot over 3 s (cuts given by the piece's timeline)
const fps = 30;
const total = Math.round(Number(probe.format.duration) * fps);
const bounds = [0, ...cuts, total];
const longest = Math.max(...bounds.slice(1).map((b, i) => b - bounds[i]));
check('max shot <= 90 frames (3 s)', longest <= 90, `${longest} frames`);

// 2b. Exposure: no frame may be "blown out" (Canon C8): near-white pixels (luma > 235) <= 8% of any frame.
{
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', video, '-vf', 'fps=6,scale=108:192,format=gray', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 28});
  const px = 108 * 192;
  let worst = 0, worstAt = 0, meanSum = 0, n = 0;
  for (let o = 0; o + px <= raw.length; o += px, n++) {
    let hi = 0, sum = 0;
    for (let i = o; i < o + px; i++) { const v = raw[i]; sum += v; if (v > 235) hi++; }
    meanSum += sum / px / 255;
    if (hi / px > worst) { worst = hi / px; worstAt = n; }
  }
  check('exposure: near-white <= 8%/frame', worst <= 0.08, `worst ${(worst * 100).toFixed(1)}% at ~${(worstAt / 6).toFixed(1)} s, mean luma ${(meanSum / n).toFixed(2)}`);
}

// 3. Loudness for social: -14 LUFS integrated (±1), true peak <= -1 dBTP
let lufs = NaN, tp = NaN;
if (a) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'});
  const summary = r.stderr.slice(r.stderr.lastIndexOf('Summary:'));
  lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  tp = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);
}

// 4. Contact sheets
const sheet = (name, frames) => {
  const tmp = join(dir, `_${name}`);
  mkdirSync(tmp, {recursive: true});
  frames.forEach((f, i) => run('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-vf', `select=eq(n\\,${f}),scale=270:-1,drawtext=text='${f}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6`, '-frames:v', '1', join(tmp, `${String(i).padStart(3, '0')}.png`)]));
  const n = frames.length;
  run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', join(tmp, '%03d.png'), '-vf', `tile=${n}x1`, '-frames:v', '1', join(dir, `${name}.png`)]);
  rmSync(tmp, {recursive: true, force: true});
};
sheet('hook', [0, 2, 4, 6, 10, 15, 20]);
sheet('strip-1fps', Array.from({length: Math.ceil(total / fps)}, (_, i) => i * fps));
cuts.forEach((c) => sheet(`cut-${c}`, [c - 3, c - 2, c - 1, c, c + 1, c + 2, c + 3]));
sheet('loop-seam', [total - 3, total - 2, total - 1, 0, 1, 2]);

console.log(`\nHefest audit — ${id}`);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(30)} ${r.detail}`);
if (!Number.isNaN(lufs)) {
  console.log(`${Math.abs(lufs + 14) <= 1 ? 'PASS' : 'WARN'}  ${'loudness -14 LUFS ±1'.padEnd(30)} ${lufs} LUFS`);
  console.log(`${tp <= -1 ? 'PASS' : 'WARN'}  ${'true peak <= -1 dBTP'.padEnd(30)} ${tp} dBTP`);
}
console.log(`\nContact sheets: ${dir}`);
console.log(readdirSync(dir).map((f) => `  ${f}`).join('\n'));
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
