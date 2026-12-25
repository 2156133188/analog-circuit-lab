// Lane 7 QA · 资源完整性检查
// 用法：node tools/qa/check-resources.mjs [--json]
// 检查：旧版五课文档/套件/几何端口/仪器资产；新应用 manifest 与约定路径（存在时）。
// 退出码：0 完成检查（缺失项记入 result.gaps）；1 旧版关键资产缺失。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const apps = path.join(repo, 'apps');
const courses = ['01', '02', '05', '08', '09'];

const exists = p => fs.existsSync(p);
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));

const result = { checkedAt: new Date().toISOString(), repo, oldApp: {}, newApp: { present: false }, gaps: [], warnings: [] };

// ---------- 旧版 lab3d ----------
const lab3d = path.join(apps, 'lab3d');
result.oldApp.present = exists(lab3d);
if (!result.oldApp.present) {
  result.gaps.push('apps/lab3d 不存在');
} else {
  const docsDir = path.join(lab3d, 'game', 'assets', 'course-documents');
  const kitsDir = path.join(lab3d, 'game', 'assets', 'real-case', 'kits');
  const geoPath = path.join(lab3d, 'game', 'assets', 'analog-v2', 'geometry.json');

  result.oldApp.documents = {};
  for (const id of courses) {
    const idx = path.join(docsDir, id, 'index.json');
    if (!exists(idx)) { result.gaps.push(`缺课程文档 ${id}/index.json`); continue; }
    try {
      const manifest = readJson(idx);
      const fields = (manifest.report || []).reduce((n, page) => n + (page.fields || []).length, 0);
      result.oldApp.documents[id] = { reportPages: (manifest.report || []).length, fields };
    } catch (e) {
      result.gaps.push(`课程文档 ${id}/index.json 解析失败: ${e.message}`);
    }
  }

  result.oldApp.kits = {};
  for (const id of courses) {
    const kit = path.join(kitsDir, `${id}.json`);
    if (!exists(kit)) { result.gaps.push(`缺套件 ${id}.json`); continue; }
    try {
      const j = readJson(kit);
      result.oldApp.kits[id] = { components: (j.components || []).length, ports: (j.ports || []).length };
    } catch (e) {
      result.gaps.push(`套件 ${id}.json 解析失败: ${e.message}`);
    }
  }

  if (exists(geoPath)) {
    try {
      const geo = readJson(geoPath);
      result.oldApp.geometry = { ports: (geo.ports || []).length, jacks: (geo.ports || []).filter(p => p.style === 'jack').length };
    } catch (e) {
      result.gaps.push(`geometry.json 解析失败: ${e.message}`);
    }
  } else {
    result.gaps.push('缺 analog-v2/geometry.json');
  }

  const instrumentAssets = ['bench.glb'];
  const instDir = path.join(lab3d, 'game', 'assets', 'instruments');
  result.oldApp.instrumentAssets = [];
  if (exists(instDir)) {
    result.oldApp.instrumentAssets = fs.readdirSync(instDir).filter(f => /\.(glb|gltf|json)$/i.test(f));
  }
  for (const f of instrumentAssets) {
    if (!exists(path.join(lab3d, 'game', 'assets', f))) result.warnings.push(`缺仪器/台面资产 ${f}`);
  }
}

// ---------- 新应用 lab-next（存在时） ----------
const labNext = path.join(apps, 'lab-next');
result.newApp.present = exists(labNext);
if (result.newApp.present) {
  const manifestPath = path.join(labNext, 'public', 'assets', 'manifest.json');
  const required = [
    'public/assets/lab/lab.glb', 'public/assets/lab/anchors.json',
    'public/assets/props/trainer.glb', 'public/assets/props/props.json',
  ];
  for (const rel of required) {
    if (!exists(path.join(labNext, rel))) result.gaps.push(`lab-next 缺 ${rel}`);
  }
  if (exists(manifestPath)) {
    try {
      const manifest = readJson(manifestPath);
      result.newApp.manifest = { version: manifest.version, hasLab: !!manifest.lab, hasProps: !!manifest.props, hasDocs: !!manifest.docs };
      for (const id of courses) {
        const rel = manifest.docs?.[id];
        if (!rel) { result.gaps.push(`manifest 缺文档映射 ${id}`); continue; }
        if (!exists(path.join(labNext, 'public', 'assets', rel))) result.gaps.push(`lab-next 缺文档 ${rel}`);
      }
    } catch (e) {
      result.gaps.push(`manifest.json 解析失败: ${e.message}`);
    }
  } else {
    result.warnings.push('lab-next 尚未生成 public/assets/manifest.json');
  }
  for (const rel of ['package.json', 'index.html', 'src/main.ts', 'src/types.ts']) {
    if (!exists(path.join(labNext, rel))) result.gaps.push(`lab-next 缺 ${rel}`);
  }
} else {
  result.warnings.push('apps/lab-next 尚未落地；新应用资源/构建探活待落地后执行（见 probe-lab-next.mjs）');
}

const asJson = process.argv.includes('--json');
if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log('=== 资源完整性检查 ===');
  console.log(`旧版 lab3d 存在: ${result.oldApp.present}`);
  if (result.oldApp.documents) console.log('课程文档:', JSON.stringify(result.oldApp.documents));
  if (result.oldApp.kits) console.log('套件:', JSON.stringify(result.oldApp.kits));
  if (result.oldApp.geometry) console.log('几何端口:', JSON.stringify(result.oldApp.geometry));
  console.log(`新应用 lab-next 存在: ${result.newApp.present}`);
  if (result.newApp.manifest) console.log('manifest:', JSON.stringify(result.newApp.manifest));
  if (result.warnings.length) { console.log('警告:'); result.warnings.forEach(w => console.log('  - ' + w)); }
  if (result.gaps.length) { console.log('缺失/待补:'); result.gaps.forEach(g => console.log('  - ' + g)); }
  else console.log('关键资产齐全。');
}

process.exit(result.oldApp.present && result.gaps.some(g => g.startsWith('缺') || g.includes('解析失败')) ? 1 : 0);
