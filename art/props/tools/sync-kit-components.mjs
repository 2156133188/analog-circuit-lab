/**
 * Lane 6 kit-components sync (zero Blender).
 *
 * Single source of truth = apps/lab-next/src/sim/kit-data.ts (Lane 2 定稿).
 * Bundles the TS with esbuild, reads KIT_COMPONENTS / KIT_BOARD_PARTS, and
 * writes tools/kit-components.json consumed by build_props_json.mjs.
 *
 * Re-run after Lane 2 revises kit-data.ts; do not hand-edit the JSON.
 *
 * Run: node art/props/tools/sync-kit-components.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const KIT_DATA = path.join(REPO, 'apps/lab-next/src/sim/kit-data.ts');
const OUT_JSON = path.join(REPO, 'art/props/tools/kit-components.json');
const TEMP_MJS = path.join(REPO, 'art/props/tools/kit-components.generated.mjs');

buildSync({
  entryPoints: [KIT_DATA],
  outfile: TEMP_MJS,
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  external: ['node:*'],
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'warning',
});

const mod = await import(pathToFileURL(TEMP_MJS).href);
const components = mod.KIT_COMPONENTS;
const boardParts = mod.KIT_BOARD_PARTS;

const strip = (list) => (list || []).map(({ ref, type, value, terminals }) => ({
  ref, type, value, terminals,
}));

const out = {
  source: 'apps/lab-next/src/sim/kit-data.ts (KIT_COMPONENTS / KIT_BOARD_PARTS, Lane 2 定稿 2026-12-22)',
  components: Object.fromEntries(Object.entries(components).map(([c, list]) => [c, strip(list)])),
  boardParts: Object.fromEntries(Object.entries(boardParts).map(([c, list]) => [c, strip(list)])),
};

fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 2) + '\n', 'utf8');
fs.rmSync(TEMP_MJS, { force: true });

const counts = Object.fromEntries(Object.entries(out.components).map(([c, l]) => [c, l.length]));
console.log('SYNC kit-components.json', JSON.stringify(counts));
