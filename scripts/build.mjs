import { build as viteBuild } from 'vite';
import { build as esbuild } from 'esbuild';
import { mkdir, readFile, readdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
await viteBuild({ build: { outDir: 'dist/client', emptyOutDir: true } });
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const assets = {};
async function collect(dir, prefix = '') {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    const key = prefix + '/' + item.name;
    if (item.isDirectory()) await collect(file, key);
    else assets[key] = { type: types[path.extname(file)] || 'application/octet-stream', body: (await readFile(file)).toString('base64') };
  }
}
await collect(path.join(root, 'dist', 'client'));
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await esbuild({ entryPoints: ['worker/index.js'], bundle: true, format: 'esm', platform: 'browser', target: 'es2022', outfile: 'dist/server/index.js', minify: true, define: { __ASSET_MANIFEST__: JSON.stringify(assets) } });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
console.log('Worker e arquivos estáticos preparados.');
