/**
 * 清单汇总器（CONTRACT §1）：读取 Lane 5/6/4 各自清单，汇总生成 public/assets/manifest.json。
 * 缺失项保持路径占位；运行时由 manifest.ts 探测存在性并降级。
 * 用法：npm run manifest
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(here, '../../public/assets');
const DOC_IDS = ['01', '02', '05', '08', '09'];

function readJson(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

fs.mkdirSync(assetsDir, { recursive: true });

const propsJson = readJson(path.join(assetsDir, 'props/props.json')) ?? {};
const instruments = propsJson.instruments ?? {};
const kits = propsJson.kits ?? {};
const chips = propsJson.chips ?? {};
const seats = propsJson.seats ?? {};
const tools = propsJson.tools ?? {};
const trays = propsJson.trays ?? {};

const manifest = {
  version: 1,
  lab: {
    glb: 'lab/lab.glb',
    texturesDir: 'lab/textures/',
    anchors: 'lab/anchors.json',
  },
  props: {
    trainer: 'props/trainer.glb',
    index: 'props/props.json',
    instruments,
    kits,
    chips,
    seats,
    tools,
    trays,
  },
  docs: Object.fromEntries(DOC_IDS.map((id) => [id, `docs/${id}/index.json`])),
};

fs.writeFileSync(
  path.join(assetsDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log('[lab-next] manifest.json 已生成 →', path.join(assetsDir, 'manifest.json'));
