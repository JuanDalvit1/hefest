// npm run render -- <composition-id>   -> out/<id>.mp4 with the canonical social master settings.
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

const id = process.argv[2] ?? 'forge-01';
const root = join(import.meta.dirname, '..');
const args = ['remotion', 'render', 'src/index.ts', id, `out/${id}.mp4`,
  '--codec=h264', '--crf=14', '--x264-preset=slow', '--pixel-format=yuv420p', '--color-space=bt709',
  '--image-format=png', '--gl=angle'];
execFileSync('npx', args, {cwd: root, stdio: 'inherit', shell: process.platform === 'win32'});
