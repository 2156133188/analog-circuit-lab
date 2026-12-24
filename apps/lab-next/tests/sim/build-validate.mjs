/**
 * build-validate.mjs — 打包 validate-props.ts 到 dist 并执行（ID 集合校验，非 runner 用例）。
 * 用法（仓库根）：node apps/lab-next/tests/sim/build-validate.mjs
 */
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, 'dist');
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.join(here, 'validate-props.ts')],
  outfile: path.join(outDir, 'validate-props.mjs'),
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  external: ['node:*'],
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'info',
});
