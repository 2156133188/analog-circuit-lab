/**
 * debug-golden.ts — Wave 2b 黄金值回填测量脚本（临时调试入口，非 runner 用例）。
 *
 * 覆盖 ui.md §5 / SOP 清单：
 *  01 四频点 Vpp/Vrms/毫伏表读数 + 二极管/三极管组合；
 *  02 RP1 静态工作点扫描 + 三档输入增益 + Ri/Ro；
 *  05 两尾支路静态六点 + 差模/共模 Uo1/Uo2 + Ad/Ac/CMRR；
 *  08 调零直流偏差 + 积分方波 20Hz/2Vpp 斜坡；
 *  09 闭环稳态 Vpp + 开环 Ui/Uo/AuF/Uf + 反馈系数理论值。
 *
 * 运行（仓库根）：node apps/lab-next/tests/sim/build-golden.mjs
 */

import { Simulator } from '../../src/sim/kernel';
import { buildNetwork } from '../../src/sim/network';
import { solveCourse } from '../../src/sim/solve';
import { makeInput } from './helpers';
import type { BenchInput } from '../../src/sim/types';

const f3 = (x: number | null | undefined, d = 3) =>
  x === null || x === undefined || Number.isNaN(x) ? '—' : x.toFixed(d);

function dcRead(input: BenchInput, nodes: string[]): Record<string, number> {
  const net = buildNetwork(input);
  const sim = new Simulator({ elements: net.elements });
  const dc = sim.dc();
  const out: Record<string, number> = {};
  for (const n of nodes) out[n] = dc.ok ? sim.vAt(dc.v, net.kitNet(n)) : NaN;
  return out;
}

// ============ 02 RP1（bias）静态工作点扫描 ============
console.log('\n=== 02 RP1(bias) 静态工作点扫描（VCC=+12，信号源关）===');
console.log('bias  | Rp-kΩ | Vb(V)  | Vc(V)  | Ve(V)  | Vbe');
const sweep: { bias: number; Vb: number; Vc: number; Ve: number }[] = [];
for (let bias = 0; bias <= 1.001; bias += 0.1) {
  const input = makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias, courseId: '02' },
  });
  const r = dcRead(input, ['B', 'C', 'E']);
  sweep.push({ bias, Vb: r.B, Vc: r.C, Ve: r.E });
  const rb = (20 + bias * 100).toFixed(1);
  console.log(`${bias.toFixed(1)}  | ${rb}k | ${f3(r.B)} | ${f3(r.C)} | ${f3(r.E)} | ${f3(r.B - r.E, 3)}`);
}
const inTarget = sweep.filter((s) => s.Vc >= 5.5 && s.Vc <= 6.5);
console.log(`落入 Vc 5.5~6.5V 的粗扫 bias 点: ${inTarget.map((s) => s.bias.toFixed(1)).join(', ') || '无'}`);
// 细扫 0.20~0.30，定位 Vc≈6.0V
const fine: { bias: number; Vb: number; Vc: number; Ve: number }[] = [];
for (let bias = 0.2; bias <= 0.301; bias += 0.02) {
  const input = makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias, courseId: '02' },
  });
  const r = dcRead(input, ['B', 'C', 'E']);
  fine.push({ bias, Vb: r.B, Vc: r.C, Ve: r.E });
  console.log(`  细扫 bias=${bias.toFixed(2)}: Vb=${f3(r.B)} Vc=${f3(r.C)} Ve=${f3(r.E)}`);
}
const near6 = fine.reduce((a, b) => (Math.abs(b.Vc - 6) < Math.abs(a.Vc - 6) ? b : a));
console.log(`最接近 Vc=6.0V: bias=${near6.bias.toFixed(2)}, Vc=${f3(near6.Vc, 3)}, Vb=${f3(near6.Vb, 3)}, Ve=${f3(near6.Ve, 3)}`);
const defaultPoint = sweep.find((s) => Math.abs(s.bias - 0.5) < 1e-6);
console.log(`默认 bias=0.5: Vc=${f3(defaultPoint!.Vc, 3)}, Vb=${f3(defaultPoint!.Vb, 3)}, Ve=${f3(defaultPoint!.Ve, 3)}`);

// ============ 02 三档输入增益 + Ri/Ro ============
console.log('\n=== 02 三档输入增益（bias=0.5, 1 kHz）===');
for (const vpp of [0.03, 0.05, 0.07]) {
  const out = solveCourse(makeInput('02', {
    psuOn: true, genOn: true, vpp, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: {
      genTip: 'KIT.S', genGnd: 'GND.1',
      ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2',
      ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3',
      dmmRed: 'KIT.C', dmmBlack: 'KIT.GND',
    },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  const ui = out.scope.ch1.vpp ?? 0;
  const uo = out.scope.ch2.vpp ?? 0;
  console.log(`设定 ${(vpp * 1000).toFixed(0)} mVpp: Ui=${f3(ui, 4)} Vpp, Uo=${f3(uo, 4)} Vpp, |Av|=${f3(uo / ui, 2)}`);
}

// Ri：CH1 测 Us(RS.S)，CH2 测 Ui；Ri = 10k × Ui/(Us−Ui)
const riOut = solveCourse(makeInput('02', {
  psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
  patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
  leads: {
    genTip: 'KIT.S', genGnd: 'GND.1',
    ch1Tip: 'RS.S', ch1Gnd: 'GND.2',
    ch2Tip: 'KIT.Ui', ch2Gnd: 'GND.3',
  },
  caseSettings: { bias: 0.5, courseId: '02' },
}));
const us = riOut.scope.ch1.vpp ?? 0;
const uiRi = riOut.scope.ch2.vpp ?? 0;
const Ri = us > uiRi ? (10_000 * uiRi) / (us - uiRi) : NaN;
console.log(`Ri 估算: Us=${f3(us, 4)}, Ui=${f3(uiRi, 4)}, Ri≈${f3(Ri / 1000, 2)} kΩ（口径 Ri=10k·Ui/(Us−Ui)）`);

// Ro：空载 Uo vs 带 2.4k 负载 UoL；Ro = RL·(Uo/UoL − 1)
const noload = solveCourse(makeInput('02', {
  psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
  patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
  leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
  caseSettings: { bias: 0.5, courseId: '02' },
}));
const loaded = solveCourse(makeInput('02', {
  psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
  patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1'], ['KIT.Uo', 'RL24.A'], ['KIT.GND', 'RL24.B']],
  leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
  caseSettings: { bias: 0.5, courseId: '02' },
}));
const uo0 = noload.scope.ch2.vpp ?? 0;
const uoL = loaded.scope.ch2.vpp ?? 0;
const Ro = uoL > 0 ? 2400 * (uo0 / uoL - 1) : NaN;
console.log(`Ro 估算: Uo(空载)=${f3(uo0, 4)}, UoL(带2.4k)=${f3(uoL, 4)}, Ro≈${f3(Ro / 1000, 2)} kΩ（口径 Ro=RL·(Uo/UoL−1)）`);

// ============ 01 四频点 + 器件组合 ============
console.log('\n=== 01 信号四频点 ===');
const ROWS01: [number, number][] = [[100, 0.566], [1000, 2.263], [10000, 1.0], [50000, 3.0]];
const RANGES = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10];
for (const [freq, vpp] of ROWS01) {
  const out = solveCourse(makeInput('01', {
    genOn: true, vpp, frequency: freq, waveform: 'sine',
    leads: {
      genTip: 'KIT.SIG', genGnd: 'GND.1',
      ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2',
      meterTip: 'SIGNAL.METER', meterGnd: 'GND.3',
    },
    caseSettings: { power: false, courseId: '01' },
  }));
  const v1 = out.scope.ch1.vpp ?? 0;
  const vr = out.scope.ch1.vrms ?? 0;
  const mv = out.meter.value ?? 0;
  const range = RANGES.find((r) => mv >= 0.19 * r && mv <= r);
  console.log(`${freq} Hz / 设定 ${vpp} Vpp: CH1 Vpp=${f3(v1, 4)}, Vrms=${f3(vr, 4)}, 毫伏表=${f3(mv, 4)} V, 建议量程=${range ? f3(range, 3) + ' V' : 'OL'}`);
}

console.log('\n=== 01 器件二极管档组合 ===');
const diodePair = (red: string, black: string) => {
  const out = solveCourse(makeInput('01', {
    dmmMode: 'diode',
    leads: { dmmRed: red, dmmBlack: black },
    caseSettings: { power: false, courseId: '01' },
  }));
  return out.dmm.value;
};
console.log(`二极管 A→B: ${f3(diodePair('KIT.A', 'KIT.B'), 3)} V; B→A: ${diodePair('KIT.B', 'KIT.A') === null ? 'OL' : f3(diodePair('KIT.B', 'KIT.A'), 3)}`);
for (const [x, y] of [['KIT.1', 'KIT.2'], ['KIT.1', 'KIT.3'], ['KIT.2', 'KIT.3']]) {
  const fwd = diodePair(x, y);
  const rev = diodePair(y, x);
  console.log(`三极管 ${x}/${y}: ${fwd === null ? 'OL' : f3(fwd, 3)} / ${rev === null ? 'OL' : f3(rev, 3)}`);
}

// ============ 05 两尾支路：静态 + 差模/共模 ============
console.log('\n=== 05 静态工作点（A/B 接地，信号源关）===');
for (const tail of ['resistor', 'current'] as const) {
  const input = makeInput('05', {
    psuOn: true, negOn: true, genOn: false,
    patches: [...SUPPLIES05(), ['KIT.A', 'KIT.GND'], ['KIT.B', 'KIT.GND']],
    leads: { dmmRed: 'KIT.B1', dmmBlack: 'KIT.GND' },
    caseSettings: { tail, courseId: '05' },
  });
  const r = dcRead(input, ['B1', 'B2', 'C1', 'C2', 'E1', 'E2']);
  const net = buildNetwork(input);
  const sim = new Simulator({ elements: net.elements });
  const dc = sim.dc();
  const tailV = dc.ok ? sim.vAt(dc.v, 'TAIL') : NaN;
  console.log(`[${tail}] B1=${f3(r.B1)} B2=${f3(r.B2)} C1=${f3(r.C1)} C2=${f3(r.C2)} E1=${f3(r.E1)} E2=${f3(r.E2)} TAIL=${f3(tailV)}`);
}

console.log('\n=== 05 差模/共模（输入 0.05 Vpp，1 kHz）===');
for (const tail of ['resistor', 'current'] as const) {
  const diff = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [...SUPPLIES05(), ['KIT.B', 'KIT.GND']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail, courseId: '05' },
  }));
  const common = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [...SUPPLIES05(), ['KIT.A', 'KIT.B']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail, courseId: '05' },
  }));
  const ui = 0.05;
  const d1 = diff.scope.ch1.vpp ?? 0, d2 = diff.scope.ch2.vpp ?? 0;
  const c1 = common.scope.ch1.vpp ?? 0, c2 = common.scope.ch2.vpp ?? 0;
  const Ad1 = d1 / ui, Ac1 = c1 / ui;
  const cmrr = Ac1 > 1e-9 ? 20 * Math.log10(Ad1 / Ac1) : Infinity;
  console.log(`[${tail}] 差模 Uo1=${f3(d1, 4)} Uo2=${f3(d2, 4)} | 共模 Uo1=${f3(c1, 4)} Uo2=${f3(c2, 4)} | Ad(单端)=${f3(Ad1, 2)}, Ac(单端)=${f3(Ac1, 4)}, CMRR=${Number.isFinite(cmrr) ? f3(cmrr, 1) + ' dB' : '∞'}`);
}

function SUPPLIES05(): [string, string][] {
  return [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']];
}

// ============ 08 调零偏差 + 积分 ============
console.log('\n=== 08 调零（反相组态，输入 0，输出直流偏差）===');
const nullOut = solveCourse(makeInput('08', {
  psuOn: true, negOn: true, genOn: false,
  patches: [
    ...SUPPLIES08(),
    ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
    ['KIT.NON', 'MATCH91.A'], ['MATCH91.B', 'KIT.GND'],
    ['NULL.1', 'NULL.A'], ['NULL.5', 'NULL.B'], ['KIT.VEE', 'NULL.W'],
  ],
  leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
  caseSettings: { dc1: 0, dc2: 0, chip: true, courseId: '08' },
}));
console.log(`调零后 Uo 直流偏差=${f3(nullOut.dmm.value, 4)} V`);

console.log('\n=== 08 积分：方波 20 Hz / 2 Vpp ===');
const integral = solveCourse(makeInput('08', {
  psuOn: true, negOn: true, genOn: true, waveform: 'square', frequency: 20, vpp: 2,
  patches: [
    ...SUPPLIES08(),
    ['KIT.AC', 'IN100.A'], ['IN100.B', 'KIT.INV'], ['KIT.INV', 'INTC.A'], ['INTC.B', 'KIT.Uo'],
    ['KIT.NON', 'INTEGRAL.GA'], ['INTEGRAL.GB', 'KIT.GND'], ['KIT.INV', 'INT.A'], ['INT.B', 'KIT.Uo'],
    ['KIT.INV', 'RESET.A'], ['RESET.B', 'KIT.Uo'],
  ],
  leads: { genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
  caseSettings: { chip: true, courseId: '08' },
}));
const ramp = integral.scope.ch2;
console.log(`积分输出 Uo Vpp=${f3(ramp.vpp, 4)}, 周期=${ramp.periodUs ? f3(ramp.periodUs / 1000, 3) + ' ms' : '—'}, 检测频率=${f3(ramp.freqHz, 1)} Hz`);

function SUPPLIES08(): [string, string][] {
  return [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']];
}

// ============ 09 闭环稳态 + 开环反馈 ============
console.log('\n=== 09 闭环稳态（A–B 接通，标称阻容）===');
const loop09 = solveCourse(makeInput('09', {
  patches: [...SUPPLIES09(), ['KIT.A', 'KIT.B']],
  leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3' },
  caseSettings: { feedback: 0.5, courseId: '09' },
}));
console.log(`闭环振荡=${loop09.oscillating}, Uo Vpp=${f3(loop09.scope.ch1.vpp, 4)}, 标称频率=${f3(loop09.oscFreqHz, 1)} Hz, 检测(调试)=${f3(loop09.oscDetectedHz, 1)} Hz`);

console.log('\n=== 09 开环反馈测量（断 A–B，信号源接 B 点）===');
const open09 = solveCourse(makeInput('09', {
  psuOn: true, genOn: true, vpp: 0.5, frequency: 1000,
  patches: SUPPLIES09(),
  leads: { genTip: 'KIT.B', genGnd: 'GND.1', ch1Tip: 'KIT.C', ch1Gnd: 'GND.2', ch2Tip: 'KIT.B', ch2Gnd: 'GND.3' },
  caseSettings: { feedback: 0.5, courseId: '09' },
}));
const uo9 = open09.scope.ch1.vpp ?? 0;
const ui9 = open09.scope.ch2.vpp ?? 0;
const AuF = ui9 > 1e-9 ? uo9 / ui9 : NaN;
console.log(`Ui(B)=${f3(ui9, 4)} Vpp, Uo(C)=${f3(uo9, 4)} Vpp, AuF=Uo/Ui=${f3(AuF, 2)}`);

// Uf（E1）开环瞬态读取
const openNet = buildNetwork(makeInput('09', {
  psuOn: true, genOn: true, vpp: 0.5, frequency: 1000,
  patches: SUPPLIES09(),
  leads: { genTip: 'KIT.B', genGnd: 'GND.1', ch1Tip: 'KIT.C', ch1Gnd: 'GND.2', ch2Tip: 'KIT.B', ch2Gnd: 'GND.3' },
  caseSettings: { feedback: 0.5, courseId: '09' },
}));
{
  const sim = new Simulator({ elements: openNet.elements });
  const tr = sim.transient({ h: 1 / (1000 * 64), tstop: 4 / 1000, nodes: ['E1', 'out', 'netin'] });
  if (tr.ok) {
    const span = (w: Float64Array | undefined) => (w ? Math.max(...w) - Math.min(...w) : NaN);
    console.log(`Uf(E1) Vpp=${f3(span(tr.waves.E1), 4)}, Uo(out)=${f3(span(tr.waves.out), 4)}, Ui(netin)=${f3(span(tr.waves.netin), 4)}`);
  } else {
    console.log('Uf 瞬态失败：', tr.error);
  }
}
// 反馈系数理论值：RE1=1.2k，RF=1k，RP 由 feedback 映射（(1-feedback)·10k）
const RE1 = 1200, RF = 1000, RPmodel = (1 - 0.5) * 10_000;
const Ftheory = RE1 / (RE1 + RF + RPmodel);
console.log(`反馈支路模型: RF=${RF}Ω, RP(模型)=${RPmodel}Ω, RE1=${RE1}Ω; F=RE1/(RE1+RF+RP)=${f3(Ftheory, 4)}; AuF·F=${f3(AuF * Ftheory, 3)}`);

function SUPPLIES09(): [string, string][] {
  return [['SUP.+12', 'KIT.VCC']];
}
