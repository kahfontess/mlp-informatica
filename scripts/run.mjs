import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const [task = 'dev'] = process.argv.slice(2);
const entries = {
  dev: ['server/index.mjs'],
  start: ['server/index.mjs', '--production'],
  build: ['scripts/build.mjs'],
  test: ['--test', 'server/lead-service.test.mjs', 'server/http.test.mjs', 'worker/worker.test.mjs'],
};
if (!entries[task]) throw new Error('Comando inválido: use dev, start, build ou test.');
const bundled = path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin', process.platform === 'win32' ? 'node.exe' : 'node');
const candidates = process.env.MLP_NODE_PATH ? [process.env.MLP_NODE_PATH] : [process.execPath, bundled];
const runtime = candidates.find(candidate => {
  if (!existsSync(candidate)) return false;
  const result = spawnSync(candidate, ['--version'], { encoding: 'utf8', windowsHide: true });
  return result.status === 0 && Number(result.stdout.trim().replace(/^v/, '').split('.')[0]) >= 24;
});
if (!runtime) { console.error('Use Node.js 24 LTS ou defina MLP_NODE_PATH para um executável compatível.'); process.exit(1); }
const result = spawnSync(runtime, entries[task], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PATH: `${path.dirname(runtime)}${path.delimiter}${process.env.PATH || ''}` },
  windowsHide: true,
});
process.exit(result.status ?? 1);
