/**
 * validate-props.ts — sim 端子/位号查表 ↔ Lane 6 props.json ID 集合校验（Wave 2）。
 *
 * 比对项：
 *  A. 套件节点：KIT_PORTS[course] 的逻辑键与网络名 vs props.kits[course].nodes；
 *  B. 物理端口：CIRCUITS / RAILS / GROUNDS / GROUND_ALIASES / SHARED / BINDINGS /
 *     PANEL_PASSIVES 引用的物理端口是否存在于 props.trainer.ports；
 *  C. 芯座/芯片：sim 引用的位号 vs props.seats；chips.uA741.seat；
 *  D. 套件器件：KIT_COMPONENTS 引用 vs props.kits[course].components（缺口记录）。
 *
 * 运行（仓库根）：node apps/lab-next/tests/sim/build-validate.mjs
 * 报告同时打印到 stdout；差异由 Lane 2 写入 docs/deepseek/team/sim.md。
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  RAILS, GROUNDS, GROUND_ALIASES, CIRCUITS, SHARED, KIT_PORTS,
  KIT_COMPONENTS, PANEL_PASSIVES,
} from '../../src/sim/kit-data';
import type { CourseId } from '../../src/sim/types';

const repoRoot = process.cwd();
const propsPath = path.join(repoRoot, 'apps/lab-next/public/assets/props/props.json');
const props = JSON.parse(readFileSync(propsPath, 'utf8'));

const propPortIds: Record<string, { label: string; zone: string; style: string }> =
  props.trainer?.ports ?? {};
const propPortSet = new Set(Object.keys(propPortIds));

const courses = ['01', '02', '05', '08', '09'] as CourseId[];

interface Diff { area: string; course?: string; kind: 'missing-in-props' | 'extra-in-sim' | 'net-mismatch' | 'gap'; detail: string }
const diffs: Diff[] = [];

// ---- A. 套件节点对齐 ----
for (const c of courses) {
  const propNodes = props.kits?.[c]?.nodes ?? {};
  const simPorts = KIT_PORTS[c];
  for (const [simKey, simNet] of Object.entries(simPorts)) {
    const propNode = propNodes[simKey];
    if (!propNode) {
      diffs.push({ area: 'kit-node', course: c, kind: 'missing-in-props', detail: `${simKey}（sim 网络 ${simNet}）props 无对应节点` });
    } else if (propNode.net !== simNet) {
      diffs.push({ area: 'kit-node', course: c, kind: 'net-mismatch', detail: `${simKey}: sim=${simNet}, props=${propNode.net}` });
    }
  }
  for (const propKey of Object.keys(propNodes)) {
    if (!(propKey in simPorts)) {
      diffs.push({ area: 'kit-node', course: c, kind: 'extra-in-sim', detail: `props 节点 ${propKey}（net=${propNodes[propKey].net}）sim 查表未覆盖` });
    }
  }
}

// ---- B. 物理端口存在性 ----
const simPhysicalRefs = new Map<string, string[]>();
const pushRef = (ref: string, from: string) => {
  if (!ref) return;
  const list = simPhysicalRefs.get(ref) ?? [];
  list.push(from);
  simPhysicalRefs.set(ref, list);
};

for (const [c, map] of Object.entries(CIRCUITS)) {
  for (const [logical, physical] of Object.entries(map)) pushRef(physical, `${c}:${logical}`);
}
for (const [k, v] of Object.entries(RAILS)) pushRef(v, `RAILS.${k}`);
for (const g of GROUNDS) pushRef(g, 'GROUNDS');
for (const g of GROUND_ALIASES) pushRef(g, 'GROUND_ALIASES');
for (const [k, v] of Object.entries(SHARED)) pushRef(v, `SHARED.${k}`);
for (const p of PANEL_PASSIVES) { pushRef(p.a, 'PANEL.a'); pushRef(p.b, 'PANEL.b'); }

const TRAINER_PORT_RE = /^[JET]\d+\.\d+$/;
const missingPhysical: { ref: string; sources: string[] }[] = [];
const moduleLabels: { ref: string; sources: string[] }[] = [];
for (const [ref, sources] of simPhysicalRefs) {
  if (!TRAINER_PORT_RE.test(ref)) { moduleLabels.push({ ref, sources }); continue; }
  if (!propPortSet.has(ref)) missingPhysical.push({ ref, sources });
}

// ---- C. 芯座 / 芯片 ----
const propSeats = new Set(Object.keys(props.seats ?? {}));
const simSeatRefs = new Set<string>();
for (const [c, map] of Object.entries(CIRCUITS)) {
  for (const v of Object.values(map)) {
    if (/^U[A-Z0-9]$/.test(v)) simSeatRefs.add(v);
  }
}
simSeatRefs.add('UQ');
for (const seat of simSeatRefs) {
  if (!propSeats.has(seat)) diffs.push({ area: 'seat', kind: 'missing-in-props', detail: `sim 位号 ${seat} 不在 props.seats（${[...propSeats].join(',')}）` });
}
// 02/05 晶体管为 TO-92 套件器件，非 DIP 芯座，不参与 seat 校验。
const chipEntries = Object.entries(props.chips ?? {});
for (const [chipId, spec] of chipEntries) {
  const seat = (spec as { seat?: string }).seat;
  if (seat && !propSeats.has(seat)) diffs.push({ area: 'chip', kind: 'missing-in-props', detail: `${chipId} → seat ${seat} 不存在于 props.seats` });
}

// ---- D. 套件器件缺口 ----
for (const c of courses) {
  const propComps = props.kits?.[c]?.components;
  if (!Array.isArray(propComps)) {
    diffs.push({ area: 'component', course: c, kind: 'gap', detail: `props.kits[${c}].components 缺失；sim 内置 ${KIT_COMPONENTS[c].length} 个器件（${KIT_COMPONENTS[c].map((x) => x.ref).join(', ')}）` });
  }
}

// ---- 汇总输出 ----
console.log('=== props ID 校验报告 ===');
console.log(`props.trainer.ports = ${propPortSet.size}；sim 引用物理端口 = ${simPhysicalRefs.size}；缺失 = ${missingPhysical.length}；套件模块内部标签 = ${moduleLabels.length}`);
console.log(`props.seats = ${[...propSeats].join(',')}；props.chips = ${chipEntries.map(([id, s]) => `${id}→${(s as { seat?: string }).seat}`).join(',')}`);

if (missingPhysical.length) {
  console.log('\n-- 缺失台架端口（sim 引用但 props 无，需 Lane 6/3 补位号）--');
  for (const { ref, sources } of missingPhysical.sort((a, b) => a.ref.localeCompare(b.ref))) {
    console.log(`  ${ref}  ← ${sources.slice(0, 3).join(', ')}${sources.length > 3 ? ` (+${sources.length - 3})` : ''}`);
  }
}

if (moduleLabels.length) {
  console.log('\n-- 套件模块内部标签（非台架端口，由 props.kits[course].nodes 权威描述）--');
  for (const { ref, sources } of moduleLabels.sort((a, b) => a.ref.localeCompare(b.ref))) {
    console.log(`  ${ref}  ← ${sources.slice(0, 3).join(', ')}`);
  }
}

if (diffs.length) {
  console.log('\n-- 其余差异 --');
  for (const d of diffs) console.log(`  [${d.area}${d.course ? '/' + d.course : ''}] ${d.kind}: ${d.detail}`);
} else {
  console.log('\n套件节点 / 芯座 / 芯片 ID 全部对齐。');
}

// 供 build 脚本读取的机器可读汇总
export const validationSummary = {
  propPortCount: propPortSet.size,
  simRefCount: simPhysicalRefs.size,
  missingPhysical,
  moduleLabels,
  diffs,
};
