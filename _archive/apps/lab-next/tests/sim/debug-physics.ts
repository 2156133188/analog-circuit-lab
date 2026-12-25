/**
 * debug-physics.ts — Wave 2 物理真实性复核（临时调试入口，非 runner 用例）。
 *
 * 目的：
 *  1. 09 振荡：列出选频网络真实 R/C，解析 Wien 理论 f0，多窗口瞬态检测频率，
 *     判断 733 Hz 是建模/检测口径问题还是真实闭环行为。
 *  2. 08 五组态 DC 增益理论值 vs 实测；02 增益；05 CMRR。
 *
 * 运行（仓库根）：
 *   node apps/lab-next/tests/sim/build-debug.mjs
 */

import { Simulator, frequencyFromWave } from '../../src/sim/kernel';
import { buildNetwork } from '../../src/sim/network';
import { solveCourse } from '../../src/sim/solve';
import { makeInput } from './helpers';

function fmt(x: number | null | undefined, d = 3): string {
  return x === null || x === undefined || Number.isNaN(x) ? '—' : x.toFixed(d);
}

// ---------- 09 选频网络复核 ----------
const base09 = makeInput('09', {
  patches: [['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B']],
  leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' },
  caseSettings: { feedback: 0.5, courseId: '09' },
});

const net = buildNetwork(base09);
console.log('\n=== 09 选频网络元素（R / C）===');
for (const e of net.elements) {
  if (e.type === 'R' || e.type === 'C') {
    console.log(`${e.type} ${e.a} ~ ${e.b}  value=${e.value}  id=${e.id ?? ''}`);
  }
}
console.log('解析 Wien f0 (1/(2π√r1r2c1c2)) =', fmt(net.oscHz, 1), 'Hz');

const sim = new Simulator(net);
const nodes = [net.oscNodes.out];
for (const mult of [80, 160, 320]) {
  const f0 = net.oscHz;
  const h = 1 / (f0 * 64);
  const tstop = Math.max(0.12, mult / f0);
  const kick = sim.elements.find((x) => x.id === 'panel_C3' || x.id === 'panel_C4');
  const tr = sim.transient({ h, tstop, nodes, kick: kick ? { id: kick._id!, v: 0.02 } : undefined });
  if (!tr.ok) { console.log(`tstop=${mult}/f: transient failed`); continue; }
  const out = tr.waves[net.oscNodes.out];
  const tail = Math.floor(tr.t.length * 0.65);
  const fDet = frequencyFromWave(tr.t.subarray(tail), out?.subarray(tail));
  const end = out?.subarray(Math.max(tail, out.length - 256));
  const span = end?.length ? Math.max(...end) - Math.min(...end) : 0;
  console.log(`tstop=${mult}/f (${(tstop * 1000).toFixed(1)} ms): 检测频率=${fmt(fDet, 1)} Hz, 末段峰峰值=${span.toFixed(3)} V, 样本数=${out?.length}`);
}

// 长时间瞬态：分段检测频率，观察是否收敛到稳定极限环
{
  const f0 = net.oscHz;
  const h = 1 / (f0 * 64);
  const tstop = 2;
  const sim2 = new Simulator(net);
  const kick = sim2.elements.find((x) => x.id === 'panel_C3' || x.id === 'panel_C4');
  const tr = sim2.transient({ h, tstop, nodes, kick: kick ? { id: kick._id!, v: 0.02 } : undefined });
  if (tr.ok) {
    const out = tr.waves[net.oscNodes.out]!;
    const t = tr.t;
    const win = 0.25;
    console.log('\n长时间瞬态分段频率（每 0.25 s 窗口）:');
    for (let w = 0; w < tstop; w += win) {
      const i0 = t.findIndex((x) => x >= w);
      const i1 = t.findIndex((x) => x >= w + win);
      if (i1 < 0) break;
      const f = frequencyFromWave(t.subarray(i0, i1), out.subarray(i0, i1));
      const seg = out.subarray(i0, i1);
      const span = seg.length ? Math.max(...seg) - Math.min(...seg) : 0;
      console.log(`  [${w.toFixed(2)}-${(w + win).toFixed(2)}s] f=${fmt(f, 1)} Hz, Vpp=${span.toFixed(3)}`);
    }
  } else {
    console.log('长时间瞬态失败');
  }
  const dc = sim2.dc();
  if (dc.ok) {
    const names = ['B1', 'C1', 'E1', 'B2', 'C2', 'E2', 'out', 'netout', 'netin'];
    console.log('DC 工作点:', names.map((n) => `${n}=${sim2.vAt(dc.v, n).toFixed(2)}`).join(', '));
  }
}

// ---------- 08 五组态 DC ----------
const OPAIR: Record<string, [string, string][]> = {
  inverting: [
    ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
    ['KIT.NON', 'MATCH91.A'], ['MATCH91.B', 'KIT.GND'],
  ],
  noninverting: [
    ['KIT.GND', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
    ['KIT.Ui1', 'MATCH91.A'], ['MATCH91.B', 'KIT.NON'],
  ],
  sum: [
    ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.Ui2', 'INR2.A'], ['INR2.B', 'KIT.INV'],
    ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'], ['KIT.NON', 'MATCH62.A'], ['MATCH62.B', 'KIT.GND'],
  ],
  difference: [
    ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
    ['KIT.Ui2', 'INR2.A'], ['INR2.B', 'KIT.NON'], ['KIT.NON', 'MATCH2.A'], ['MATCH2.B', 'KIT.GND'],
  ],
};
const THEORY8: Record<string, number> = { inverting: -2.0, noninverting: 2.2, sum: -3.0, difference: -1.0 };
console.log('\n=== 08 组态增益（理论 vs 实测）===');
for (const [mode, pairs] of Object.entries(OPAIR)) {
  const out = solveCourse(makeInput('08', {
    psuOn: true, negOn: true, genOn: false,
    patches: [...([['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.GND', 'GND.2']] as [string, string][]), ...pairs],
    leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
    caseSettings: { dc1: 0.2, dc2: 0.1, chip: true, courseId: '08' },
  }));
  const act = out.dmm.value ?? NaN;
  console.log(`${mode}: 理论 ${fmt(THEORY8[mode], 3)} V, 实测 ${fmt(act, 3)} V, 偏差 ${fmt(act - THEORY8[mode], 3)} V`);
}

// ---------- 02 增益 ----------
const out02 = solveCourse(makeInput('02', {
  psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
  patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
  leads: {
    genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2',
    ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3', dmmRed: 'KIT.C', dmmBlack: 'KIT.GND',
  },
  caseSettings: { bias: 0.5, courseId: '02' },
}));
const g02 = (out02.scope.ch2.vpp ?? 0) / (out02.scope.ch1.vpp ?? 1e-12);
console.log('\n=== 02 共射 ===');
console.log(`Q 点 Vc=${fmt(out02.dmm.value, 3)} V, 输入 Vpp=${fmt(out02.scope.ch1.vpp, 4)}, 输出 Vpp=${fmt(out02.scope.ch2.vpp, 4)}, 实测增益 |Av|=${fmt(g02, 2)}`);

// ---------- 05 CMRR ----------
const diff05 = solveCourse(makeInput('05', {
  psuOn: true, negOn: true, genOn: true, vpp: 0.05,
  patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.GND', 'GND.2'], ['KIT.B', 'KIT.GND']],
  leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2' },
  caseSettings: { tail: 'resistor', courseId: '05' },
}));
const common05 = solveCourse(makeInput('05', {
  psuOn: true, negOn: true, genOn: true, vpp: 0.05,
  patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.B']],
  leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2' },
  caseSettings: { tail: 'current', courseId: '05' },
}));
const ad = diff05.scope.ch1.vpp ?? 0;
const ac = common05.scope.ch1.vpp ?? 0;
const cmrr = ac > 1e-9 ? 20 * Math.log10(ad / ac) : Infinity;
console.log('\n=== 05 差分放大 ===');
console.log(`差模 Uo1=${fmt(ad, 4)} Vpp, 共模 Uo1=${fmt(ac, 4)} Vpp, CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) + ' dB' : '∞'} (输入 0.05 Vpp)`);
