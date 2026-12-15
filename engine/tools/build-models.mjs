// Compiles every models/*.sculta into public/models/*.glb (strict: watertight, manifold).
import {readdirSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

const root = join(import.meta.dirname, '..');
mkdirSync(join(root, 'public', 'models'), {recursive: true});
const bin = join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'sculta.cmd' : 'sculta');
for (const file of readdirSync(join(root, 'models')).filter((f) => f.endsWith('.sculta'))) {
  const out = join('public', 'models', file.replace(/\.sculta$/, '.glb'));
  execFileSync(bin, ['eval', '--strict', '--scene', '--out', out, join('models', file)], {cwd: root, stdio: 'pipe', shell: process.platform === 'win32'});
  console.log(`model  ${file} -> ${out}`);
}
