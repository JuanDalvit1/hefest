// npm run doctor — checks everything Hefest needs to forge, with the fix for each failure.
import {execFileSync} from 'node:child_process';
import {existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const root = join(import.meta.dirname, '..');
const sh = process.platform === 'win32';
const ok = (name, pass, fix) => console.log(`${pass ? ' OK ' : 'FAIL'}  ${name}${pass ? '' : `\n      fix: ${fix}`}`);
const has = (cmd, args = ['-version']) => { try { execFileSync(cmd, args, {stdio: 'ignore', shell: sh}); return true; } catch { return false; } };

const major = Number(process.versions.node.split('.')[0]);
ok(`Node ${process.versions.node} (>= 20)`, major >= 20, 'install Node.js 20+ from nodejs.org');
ok('dependencies installed', existsSync(join(root, 'node_modules', 'remotion')), 'run: npm install');
ok('ffmpeg on PATH (audit tool)', has('ffmpeg'), 'install ffmpeg (winget install Gyan.FFmpeg / brew install ffmpeg / apt install ffmpeg)');
ok('ffprobe on PATH (audit tool)', has('ffprobe'), 'comes with ffmpeg');
ok('Sculta CLI', has(join(root, 'node_modules', '.bin', sh ? 'sculta.cmd' : 'sculta'), ['version']), 'run: npm install');
const models = existsSync(join(root, 'models')) ? readdirSync(join(root, 'models')).filter((f) => f.endsWith('.sculta')) : [];
const glbs = models.filter((m) => existsSync(join(root, 'public', 'models', m.replace('.sculta', '.glb'))));
ok(`3D models built (${glbs.length}/${models.length})`, glbs.length === models.length, 'run: npm run models');
let gpu = 'unknown';
try { gpu = execFileSync('nvidia-smi', ['--query-gpu=name', '--format=csv,noheader'], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim(); } catch { /* not NVIDIA */ }
console.log(` ..   GPU: ${gpu} (3D renders with --gl=angle; without a GPU Remotion falls back to software, slower)`);
