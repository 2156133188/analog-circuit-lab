/**
 * build.mjs — 用仓库根 node_modules 的 esbuild 把 sim 测试打包到 dist/。
 * Node 22 可直接跑打包产物：`node --test tests/sim/dist/`。
 *
 * 用法（仓库根目录）：
 *   node apps/lab-next/tests/sim/build.mjs
 *   node --test apps/lab-next/tests/sim/dist/
 */

import { build } from 'esbuild';
import { readdirSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const srcDir = here;
const outDir = path.join(here, 'dist');

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const entries = readdirSync(srcDir)
  .filter((f) => f.endsWith('.test.ts'))
  .map((f) => path.join(srcDir, f));

await build({
  entryPoints: entries,
  outdir: outDir,
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  external: ['node:*'],
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'info',
});

console.log('built →', outDir);
