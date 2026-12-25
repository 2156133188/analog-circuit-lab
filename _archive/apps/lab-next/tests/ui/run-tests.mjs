/**
 * run-tests.mjs — ui 测试跨平台运行器（Lane 4 / ui · qa 提供）。
 * 与 `run-tests.ps1` 等价：esbuild 打包 tests/ui 下 .test.ts 到 _build，再用 node --test 跑显式 .mjs。
 * 不依赖 pwsh，Linux / Windows 均可执行。
 *
 * 用法（仓库根目录）：
 *   node apps/lab-next/tests/ui/run-tests.mjs
 *
 * 依赖：仓库根 node_modules 的 esbuild（与 sim/build.mjs 同一套）。
 */
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, rmSync } from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tests = ['course-spec.test', 'scoring.test', 'draft-roundtrip.test', 'report-map.test'];
const buildDir = path.join(here, '_build');

rmSync(buildDir, { recursive: true, force: true });
mkdirSync(buildDir, { recursive: true });

await build({
  entryPoints: tests.map((t) => path.join(here, `${t}.ts`)),
  outdir: buildDir,
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  external: ['node:*'],
  loader: { '.css': 'empty' },
  outExtension: { '.js': '.mjs' },
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'warning',
});

const mjs = tests.map((t) => path.join(buildDir, `${t}.mjs`));
const res = spawnSync(process.execPath, ['--test', ...mjs], { stdio: 'inherit' });
process.exit(res.status ?? 1);
