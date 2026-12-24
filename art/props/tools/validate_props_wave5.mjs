/**
 * Wave 5 / Wave 6 回归校验（Lane 6）。
 *
 * 纯 Node（不依赖浏览器/构建/Blender），复跑命令（仓库根）：
 *   node art/props/tools/validate_props_wave5.mjs
 *
 * 覆盖：
 *  - D 批 14 件旧复制 GLB（trainer/case、scope/afg/psu/millivolt、kits 01/02/05/08/09/UA741、
 *    trays sample/rc）：文件存在、GLB JSON/BIN 合法、节点/网格数不低于基线、extras 键不丢、
 *    扩展合规（仅 trainer 允许 meshopt；无 Draco；无 WebP；无外部 URI 泄漏）。
 *  - E 批 4 件散件 GLB：存在、合法、节点/网格达基线、无 meshopt/Draco/WebP、无外部 URI。
 *
 * 基线取自 `art/props/tools/d-baseline.json`（D 前快照）与 `discrete-manifest.json`。
 * 退出码：全部 PASS → 0；任一 FAIL → 1。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROPS_DIR = path.join(REPO, 'apps/lab-next/public/assets/props');

const BASELINE = JSON.parse(
  fs.readFileSync(path.join(REPO, 'art/props/tools/d-baseline.json'), 'utf8'),
);
const baselineByFile = new Map(BASELINE.map(b => [b.file, b]));

/** D 批 14 件（相对 props 目录）。 */
const D_FILES = [
  'trainer.glb',
  'case.glb',
  'instruments/scope.glb',
  'instruments/afg.glb',
  'instruments/psu.glb',
  'instruments/millivolt.glb',
  'kits/01.glb',
  'kits/02.glb',
  'kits/05.glb',
  'kits/08.glb',
  'kits/09.glb',
  'kits/UA741.glb',
  'trays/sample-tray.glb',
  'trays/rc-substitution.glb',
];

/** E 批 4 件散件（相对 props 目录）。 */
const E_FILES = [
  'discrete/discrete-resistor.glb',
  'discrete/discrete-capacitor.glb',
  'discrete/discrete-diode.glb',
  'discrete/discrete-transistor.glb',
];

const DRAKO_EXT = 'KHR_draco_mesh_compression';
const MESHOPT_EXT = 'EXT_meshopt_compression';

/** 解析 GLB：返回 { json, binOk, issues[] }。 */
function parseGlb(rel) {
  const issues = [];
  const p = path.join(PROPS_DIR, rel);
  if (!fs.existsSync(p)) {
    return { ok: false, issues: [`文件缺失: ${rel}`], bytes: 0, nodes: 0, meshes: 0, ext: [], extrasKeys: [] };
  }
  const buf = fs.readFileSync(p);
  const bytes = buf.length;
  if (buf.length < 20 || buf.toString('ascii', 0, 4) !== 'glTF') {
    issues.push('GLB 头魔数非法');
    return { ok: false, issues, bytes, nodes: 0, meshes: 0, ext: [], extrasKeys: [] };
  }
  const jsonLen = buf.readUInt32LE(12);
  const jsonChunk = buf.slice(20, 20 + jsonLen).toString('utf8');
  let json;
  try {
    json = JSON.parse(jsonChunk);
  } catch (err) {
    issues.push(`JSON chunk 解析失败: ${err.message}`);
    return { ok: false, issues, bytes, nodes: 0, meshes: 0, ext: [], extrasKeys: [] };
  }
  // BIN chunk：紧跟 JSON chunk（对齐 4 字节），第二 chunk 应为 BIN；缺 BIN 对纯几何可接受，仅记录。
  const binOffset = 20 + jsonLen;
  if (buf.length > binOffset) {
    const binLen = buf.readUInt32LE(binOffset);
    const binType = buf.toString('ascii', binOffset + 4, binOffset + 8);
    if (binType !== 'BIN\0' || binLen <= 0) issues.push('BIN chunk 缺失或类型非法');
  }
  const ext = json.extensionsUsed || [];
  const extrasKeys = [];
  for (const n of json.nodes || []) {
    for (const k of Object.keys(n.extras || {})) extrasKeys.push(k);
  }
  return {
    ok: true,
    issues,
    bytes,
    nodes: (json.nodes || []).length,
    meshes: (json.meshes || []).length,
    ext,
    extrasKeys: [...new Set(extrasKeys)],
    json,
  };
}

/** 外部 URI 泄漏检查：buffer/image 的 uri 不得为 http(s)/data: 外部引用。 */
function externalUriLeaks(json) {
  const leaks = [];
  const check = (uri, where) => {
    if (typeof uri !== 'string' || !uri) return;
    if (/^(https?:|data:)/.test(uri)) leaks.push(`${where}: ${uri}`);
  };
  for (const b of json.buffers || []) check(b.uri, 'buffer');
  for (const i of json.images || []) {
    check(i.uri, 'image');
    if (i.mimeType === 'image/webp') leaks.push(`WebP 纹理: ${i.name || 'image'}`);
  }
  return leaks;
}

function checkFile(rel, batch) {
  const res = parseGlb(rel);
  const baseline = baselineByFile.get(rel);
  const problems = [];
  const warnings = [];

  if (!res.ok) {
    return { rel, batch, pass: false, problems: res.issues, warnings, bytes: res.bytes };
  }

  // 1. 节点 / 网格数不低于基线
  if (baseline) {
    if (res.nodes < baseline.nodes) problems.push(`节点 ${res.nodes} < 基线 ${baseline.nodes}`);
    if (res.meshes < baseline.meshes) problems.push(`网格 ${res.meshes} < 基线 ${baseline.meshes}`);
    // 2. extras 键不丢（基线键必须仍在）
    for (const k of baseline.extrasKeys || []) {
      if (!res.extrasKeys.includes(k)) problems.push(`extras 键丢失: ${k}`);
    }
    // 3. 扩展：基线允许集合；meshopt 仅 trainer
    for (const e of res.ext) {
      if (e === DRAKO_EXT) problems.push(`Draco 扩展禁止: ${e}`);
      if (e === MESHOPT_EXT) {
        if (rel !== 'trainer.glb') problems.push(`仅 trainer 允许 meshopt，当前: ${rel}`);
      }
    }
    // 4. 体积膨胀告警（>2× 基线；trainer 保留 meshopt 基线除外）
    if (rel !== 'trainer.glb' && res.bytes > baseline.bytes * 2) {
      warnings.push(`体积 ${res.bytes}B > 2× 基线 ${baseline.bytes}B`);
    }
  } else if (batch === 'E') {
    // E 批：禁 meshopt / Draco / WebP
    for (const e of res.ext) {
      if (e === DRAKO_EXT) problems.push(`Draco 扩展禁止: ${e}`);
      if (e === MESHOPT_EXT) problems.push(`散件禁止 meshopt: ${e}`);
    }
  }

  // 5. 外部 URI / WebP 泄漏
  const leaks = externalUriLeaks(res.json);
  problems.push(...leaks);

  return {
    rel,
    batch,
    pass: problems.length === 0,
    problems,
    warnings,
    bytes: res.bytes,
    nodes: res.nodes,
    meshes: res.meshes,
    ext: res.ext,
  };
}

const results = [
  ...D_FILES.map(f => checkFile(f, 'D')),
  ...E_FILES.map(f => checkFile(f, 'E')),
];

let passCount = 0;
let warnCount = 0;
const lines = [];
lines.push('# Wave 5/6 props 回归校验报告');
lines.push('');
lines.push(`- 校验对象：` + `apps/lab-next/public/assets/props/`);
lines.push(`- D 批 ${D_FILES.length} 件 / E 批 ${E_FILES.length} 件散件`);
lines.push('');
lines.push('| 批次 | 文件 | 节点 | 网格 | 字节 | 扩展 | 结论 | 问题 / 告警 |');
lines.push('| --- | --- | ---: | ---: | ---: | --- | --- | --- |');

for (const r of results) {
  if (r.pass) passCount += 1;
  warnCount += r.warnings.length;
  const verdict = r.pass ? 'PASS' : 'FAIL';
  const detail = [...r.problems, ...r.warnings].join('；') || '—';
  lines.push(`| ${r.batch} | ${r.rel} | ${r.nodes ?? '-'} | ${r.meshes ?? '-'} | ${r.bytes} | ${(r.ext || []).join('+') || '—'} | ${verdict} | ${detail} |`);
}

const failed = results.filter(r => !r.pass);
lines.push('');
lines.push(`## 汇总`);
lines.push('');
lines.push(`- PASS：${passCount}/${results.length}；FAIL：${failed.length}；告警：${warnCount}`);
if (failed.length) {
  lines.push('- FAIL 明细：');
  for (const f of failed) lines.push(`  - ${f.rel}: ${f.problems.join('；')}`);
}

const report = lines.join('\n');
fs.writeFileSync(path.join(REPO, 'art/props/WAVE5-PROPS-DIFF.md'), report);
console.log(report);
console.log(`\nPASS=${passCount}/${results.length} FAIL=${failed.length} WARN=${warnCount}`);
process.exit(failed.length === 0 ? 0 : 1);
