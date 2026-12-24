/**
 * Lane 6 props.json alignment validator.
 *
 * Compares the new props/props.json ID sets against legacy sources:
 *  - analog-v2/geometry.json  (trainer ports/controls/sockets/indicators)
 *  - real-case/panel.json   (case ports/controls/indicators/seats)
 *  - real-case/kits/*.json   (kit nodes/controls/chip)
 *  - legacy instrument GLB extras (gameKey controls / socketKey terminals)
 *
 * Writes art/props/PORT-DIFF.md. Exit code 0 when every section has zero
 * unexplained diffs; otherwise exit 1 (diffs are listed in the report).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OLD = path.join(REPO, 'apps/lab3d/game/assets');
const PROPS_DIR = path.join(REPO, 'apps/lab-next/public/assets/props');
const PROPS = JSON.parse(fs.readFileSync(path.join(PROPS_DIR, 'props.json'), 'utf8'));

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function glbJson(p) {
  const buf = fs.readFileSync(p);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
}
function extras(glb, key) {
  const out = [];
  for (const n of glb.nodes || []) {
    const v = n.extras?.[key];
    if (v) out.push(v);
  }
  return [...new Set(out)];
}
function diffSet(actual, expected) {
  const a = new Set(actual), e = new Set(expected);
  return { missing: [...e].filter(x => !a.has(x)), extra: [...a].filter(x => !e.has(x)) };
}

const sections = [];
function check(name, actual, expected, note = '') {
  const d = diffSet(actual, expected);
  sections.push({ name, expected: expected.length, actual: actual.length, ...d, note });
}

const geo = readJson(path.join(OLD, 'analog-v2/geometry.json'));
const panel = readJson(path.join(OLD, 'real-case/panel.json'));

// trainer
check('trainer.ports', Object.keys(PROPS.trainer.ports), geo.ports.map(p => p.id));
check('trainer.controls', Object.keys(PROPS.trainer.controls), geo.controls.map(c => c.id));

// case panel
check('case.ports', Object.keys(PROPS.case.ports), panel.ports.map(p => p.id));
check('case.controls', Object.keys(PROPS.case.controls), panel.controls.map(c => c.id));
check('case.indicators', Object.keys(PROPS.case.indicators), panel.indicators.map(i => i.id));
check('seats', Object.keys(PROPS.seats), panel.sockets.map(s => s.id));

// kits
const kitsDir = path.join(OLD, 'real-case/kits');
const kitComps = readJson(path.join(REPO, 'art/props/tools/kit-components.json'));
for (const f of fs.readdirSync(kitsDir).filter(f => f.endsWith('.json'))) {
  const j = readJson(path.join(kitsDir, f));
  const kit = PROPS.kits[j.course];
  if (!kit) { sections.push({ name: `kits.${j.course}`, expected: 1, actual: 0, missing: [f], extra: [], note: 'kit missing' }); continue; }
  check(`kits.${j.course}.nodes`, Object.keys(kit.nodes), j.ports.map(p => p.id));
  check(`kits.${j.course}.controls`, Object.keys(kit.controls), (j.controls || []).map(c => c.id));
  // components: sim KIT_COMPONENTS refs, order and case must match sidecar (synced from kit-data.ts)
  const expComps = kitComps.components[j.course] || [];
  const propComps = Array.isArray(kit.components) ? kit.components : [];
  check(`kits.${j.course}.components`, propComps.map(c => c.ref), expComps.map(c => c.ref));
  const expParts = kitComps.boardParts[j.course] || [];
  const propParts = Array.isArray(kit.boardParts) ? kit.boardParts : [];
  check(`kits.${j.course}.boardParts`, propParts.map(c => c.ref), expParts.map(c => c.ref));
}

// instrument GLB extras
const scopeGlb = glbJson(path.join(OLD, 'instruments/GDS-1102A-U.glb'));
const afgGlb = glbJson(path.join(OLD, 'instruments/AFG-2005.glb'));
check('instruments.scope.controls', Object.keys(PROPS.instruments.scope.controls), extras(scopeGlb, 'gameKey'));
check('instruments.scope.terminals', Object.keys(PROPS.instruments.scope.terminals), extras(scopeGlb, 'socketKey'));
check('instruments.afg.controls', Object.keys(PROPS.instruments.afg.controls), extras(afgGlb, 'gameKey'));
check('instruments.afg.terminals', Object.keys(PROPS.instruments.afg.terminals), extras(afgGlb, 'socketKey'));

const psuGlb = glbJson(path.join(OLD, 'classroom/INS_PSU.glb'));
const psuLabels = [...new Set((psuGlb.nodes || []).filter(n => n.extras?.panel_label).map(n => n.extras.panel_label))];
check('instruments.psu.terminals', Object.keys(PROPS.instruments.psu.terminals), psuLabels);

// PSU controls: each control node must exist in the psu GLB unless flagged missingMesh.
const psuNames = new Set((psuGlb.nodes || []).map(n => n.name));
const psuCtrl = PROPS.instruments.psu.controls;
const psuCtrlMissing = Object.entries(psuCtrl)
  .filter(([, v]) => !v.missingMesh && !psuNames.has(v.node))
  .map(([k]) => k);
sections.push({
  name: 'instruments.psu.controls(mesh)', expected: Object.keys(psuCtrl).length,
  actual: Object.keys(psuCtrl).length - psuCtrlMissing.length, missing: psuCtrlMissing, extra: [],
  note: 'control node must exist in psu GLB or be flagged missingMesh',
});

const dmmGlb = glbJson(path.join(PROPS_DIR, 'instruments/dmm.glb'));
const dmmGameKeys = extras(dmmGlb, 'gameKey');
const dmmNames = new Set((dmmGlb.nodes || []).map(n => n.name));
const dmmGameKeyNodes = new Set((dmmGlb.nodes || []).filter(n => n.extras?.gameKey).map(n => n.name));
const dmmGameKeyCtrls = Object.keys(PROPS.instruments.dmm.controls)
  .filter(k => dmmGameKeyNodes.has(PROPS.instruments.dmm.controls[k].node));
check('instruments.dmm.controls(gameKey)', dmmGameKeyCtrls, dmmGameKeys);
const dmmBtnMissing = Object.entries(PROPS.instruments.dmm.controls)
  .filter(([, v]) => v.node && !dmmNames.has(v.node))
  .map(([k]) => k);
sections.push({
  name: 'instruments.dmm.controls(mesh)', expected: Object.keys(PROPS.instruments.dmm.controls).length,
  actual: Object.keys(PROPS.instruments.dmm.controls).length - dmmBtnMissing.length, missing: dmmBtnMissing, extra: [],
  note: 'button/dial node must exist in dmm GLB',
});

const mvGlb = glbJson(path.join(OLD, 'classroom/INS_AC_MILLIVOLT.glb'));
const mvNodes = (mvGlb.nodes || []).map(n => n.name);
check('instruments.millivolt.controls(needle)', PROPS.instruments.millivolt.controls.needle ? ['needle'] : [], mvNodes.some(n => n.includes('control.needle')) ? ['needle'] : []);

// chip / seat cross-reference
const chip = PROPS.chips.uA741;
const seatOk = !!PROPS.seats[chip.seat];
sections.push({ name: 'chips.uA741.seatRef', expected: 1, actual: seatOk ? 1 : 0, missing: seatOk ? [] : [chip.seat], extra: [], note: 'chip.seat must exist in seats' });

// leads: ID set against manifest; anchor nodes must exist in each GLB
const leadsMan = readJson(path.join(REPO, 'art/props/tools/leads-manifest.json'));
check('leads.ids', Object.keys(PROPS.leads || {}), leadsMan.map(m => m.id));
const leadAnchorMissing = [];
for (const m of leadsMan) {
  const entry = PROPS.leads?.[m.id];
  if (!entry) continue;
  const glb = glbJson(path.join(PROPS_DIR, entry.glb));
  const names = new Set((glb.nodes || []).map(n => n.name));
  for (const a of m.anchors) {
    if (!names.has(a)) leadAnchorMissing.push(`${m.id}:${a}`);
  }
}
sections.push({ name: 'leads.anchors', expected: leadsMan.reduce((n, m) => n + m.anchors.length, 0), actual: leadsMan.reduce((n, m) => n + m.anchors.length, 0) - leadAnchorMissing.length, missing: leadAnchorMissing, extra: [], note: 'anchor node must exist in lead GLB' });

// boards: ID set against R2 manifest; anchor nodes must exist in each GLB
const boardsMan = readJson(path.join(REPO, 'art/props/tools/r2-manifest.json'));
check('boards.ids', Object.keys(PROPS.boards || {}), boardsMan.map(m => m.id));
const boardAnchorMissing = [];
for (const m of boardsMan) {
  const entry = PROPS.boards?.[m.id];
  if (!entry) continue;
  const glb = glbJson(path.join(PROPS_DIR, entry.glb));
  const names = new Set((glb.nodes || []).map(n => n.name));
  for (const a of m.anchors) {
    if (!names.has(a)) boardAnchorMissing.push(`${m.id}:${a}`);
  }
}
sections.push({ name: 'boards.anchors', expected: boardsMan.reduce((n, m) => n + m.anchors.length, 0), actual: boardsMan.reduce((n, m) => n + m.anchors.length, 0) - boardAnchorMissing.length, missing: boardAnchorMissing, extra: [], note: 'anchor node must exist in board GLB' });

// GLB file existence
const glbRefs = [];
function collectGlb(obj, prefix = '') {
  for (const [k, v] of Object.entries(obj || {})) {
    if (typeof v === 'string' && v.endsWith('.glb')) glbRefs.push(`${prefix}${k}: ${v}`);
    else if (v && typeof v === 'object') collectGlb(v, `${prefix}${k}.`);
  }
}
collectGlb(PROPS);
const missingGlb = glbRefs.filter(ref => {
  const rel = ref.split(': ')[1];
  return !fs.existsSync(path.join(PROPS_DIR, rel));
});
sections.push({ name: 'glb.files', expected: glbRefs.length, actual: glbRefs.length - missingGlb.length, missing: missingGlb, extra: [], note: 'referenced GLB must exist on disk' });

// ---------- report ----------
const totalMissing = sections.reduce((n, s) => n + s.missing.length, 0);
const totalExtra = sections.reduce((n, s) => n + s.extra.length, 0);
const lines = [];
lines.push('# Lane 6 props 端口 / 节点对齐报告');
lines.push('');
lines.push(`- 校验对象：\`apps/lab-next/public/assets/props/props.json\``);
lines.push(`- 旧源：\`apps/lab3d/game/assets/\`（geometry.json / panel.json / kits/*.json / 仪器 GLB extras）`);
lines.push(`- 结论：**${totalMissing === 0 && totalExtra === 0 ? '全部对齐（差异 0）' : `存在 ${totalMissing} 个缺失、${totalExtra} 个多余 ID，见下表`}**`);
lines.push('');
lines.push('| 分区 | 旧源数量 | props 数量 | 缺失 | 多余 | 备注 |');
lines.push('| --- | ---: | ---: | --- | --- | --- |');
for (const s of sections) {
  lines.push(`| ${s.name} | ${s.expected} | ${s.actual} | ${s.missing.length ? s.missing.join('、') : '—'} | ${s.extra.length ? s.extra.join('、') : '—'} | ${s.note || ''} |`);
}
lines.push('');
lines.push('## 数量汇总');
lines.push('');
for (const s of sections) {
  lines.push(`- ${s.name}: 旧源 ${s.expected} / props ${s.actual}`);
}
lines.push('');

const report = lines.join('\n');
fs.writeFileSync(path.join(REPO, 'art/props/PORT-DIFF.md'), report);
console.log(report);
console.log(`\nmissing=${totalMissing} extra=${totalExtra}`);
process.exit(totalMissing === 0 && totalExtra === 0 ? 0 : 1);
