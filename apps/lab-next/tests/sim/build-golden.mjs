/**
 * build-golden.mjs — 打包并执行黄金值回填调试脚本 debug-golden.ts（非 runner 用例）。
 * 用法（仓库根）：node apps/lab-next/tests/sim/build-golden.mjs
 */
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, 'dist');
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.join(here, 'debug-golden.ts')],
  outfile: path.join(outDir, 'debug-golden.mjs'),
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  external: ['node:*'],
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'info',
});

execSync(`node "${path.join(outDir, 'debug-golden.mjs')}"`, { stdio: 'inherit' });
