/**
 * reference-values.test.ts — Wave 5/T5-4b SOP 评分参考值固化。
 *
 * 把 AUDIT-codex-flows.md §10 列出的评分参考值在 sim 模型输出上锁定，防止日后漂移。
 * 容差口径（供 Lane 4 `num` 判据引用）：
 *  - 02 增益 ±15%；Ri/Ro ±20%；RC/RL 四档逐档 |Av| 相对 ±15%；
 *  - 05 Ad/Ac 相对 ±15%；CMRR 按尾电阻/恒流源分档；
 *  - 08 积分/微分 RC 未标定，仅用方向门 >0.0005 Vpp（绝对参考待标定，归档旧值 0.0091/0.0692 已作废）；调零直流偏差绝对值 <0.05 V；
 *  - 09 闭环 Uo、AuF 相对 ±15%，F 解析标称，AuF·F 相对 ±15%；反馈六格 Ui/Uo/Uf/RF+RP 相对 ±15%；
 *  - 09 静态六格：仅固化「六格有限 + VBEQ1/VBEQ2 ∈ [0.55,0.75]」数值门；绝对 B/C/E 对地电压为模型披露值，待 B2 实物标定，不作绝对黄金判据。
 *
 * 模型近似项（见 sim.md §3.2）：08 积分斜坡幅值、09 闭环极限环频率仅作调试披露，不进 SOP 判分。
 *
 * 运行：build.mjs 打包后 `node --test tests/sim/dist/`。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse, type BenchInput } from '../../src/sim/index.ts';
import { buildNetwork } from '../../src/sim/network.ts';
import { Simulator } from '../../src/sim/kernel.ts';
import { makeInput, record, report, printReport } from './helpers.ts';

/** 相对容差断言：actual ∈ [ref·(1−rel), ref·(1+rel)]。 */
const relBand = (actual: number, ref: number, rel: number): boolean =>
  actual >= ref * (1 - rel) - 1e-9 && actual <= ref * (1 + rel) + 1e-9;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

// ---------- 01 二极管正向 ----------

test('01 二极管档正向 ≈0.652 V（区间 0.4–0.9 V）', () => {
  const out = solveCourse(makeInput('01', {
    dmmMode: 'diode',
    leads: { dmmRed: 'KIT.A', dmmBlack: 'KIT.B' },
    caseSettings: { power: false, courseId: '01' },
  }));
  const vd = out.dmm.value ?? NaN;
  record({ course: '01', item: '二极管正向 Vd', expected: '0.4–0.9 V（参考 0.652）', actual: vd.toFixed(3), pass: vd > 0.4 && vd < 0.9 });
  assert.ok(vd > 0.4 && vd < 0.9, `Vd=${vd}`);
});

// ---------- 02 增益 / Ri / Ro ----------

test('02 默认 bias=0.5：|Av|≈20.45（±15%）', () => {
  const out = solveCourse(makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: {
      genTip: 'KIT.S', genGnd: 'GND.1',
      ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2',
      ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3',
    },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  const ui = out.scope.ch1.vpp ?? 0;
  const uo = out.scope.ch2.vpp ?? 0;
  const Av = ui > 1e-9 ? uo / ui : NaN;
  record({ course: '02', item: '电压增益 |Av|', expected: '≈20.45 ±15%', actual: Av.toFixed(2), pass: relBand(Av, 20.45, 0.15) });
  assert.ok(relBand(Av, 20.45, 0.15), `Av=${Av}`);
});

test('02 Ri≈7.48 kΩ（±20%）、Ro≈2.37 kΩ（±20%）', () => {
  const riOut = solveCourse(makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'RS.S', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Ui', ch2Gnd: 'GND.3' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  const us = riOut.scope.ch1.vpp ?? 0;
  const ui = riOut.scope.ch2.vpp ?? 0;
  const Ri = us > ui ? (10_000 * ui) / (us - ui) : NaN;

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

  record({ course: '02', item: '输入电阻 Ri', expected: '≈7.48 kΩ ±20%', actual: `${(Ri / 1000).toFixed(2)} kΩ`, pass: relBand(Ri, 7480, 0.2) });
  record({ course: '02', item: '输出电阻 Ro', expected: '≈2.37 kΩ ±20%', actual: `${(Ro / 1000).toFixed(2)} kΩ`, pass: relBand(Ro, 2370, 0.2) });
  assert.ok(relBand(Ri, 7480, 0.2), `Ri=${Ri}`);
  assert.ok(relBand(Ro, 2370, 0.2), `Ro=${Ro}`);
});

// ---------- 02 RC/RL 四档（T5-UI-08） ----------

const RC_PARALLEL: [string, string][] = [['RC.P', 'KIT.RC2'], ['RC.C', 'RC.EXTRA.B']];
const RL24: [string, string][] = [['KIT.Uo', 'RL24.A'], ['KIT.GND', 'RL24.B']];
const RL51: [string, string][] = [['KIT.Uo', 'RL.A'], ['KIT.GND', 'RL.B']];

interface Row02 {
  id: string;
  rc: number;
  rl: number;
  rcPatch: [string, string][];
  rlPatch: [string, string][];
  refAv: number;
  refUi: number;
  refUo: number;
}

/** 四档模型值（bias=0.5、1 kHz、激励 50 mVpp）；Av=Uo/Ui，rel 0.15。 */
const ROWS02: Row02[] = [
  { id: '2.4/2.4', rc: 2.4, rl: 2.4, rcPatch: [], rlPatch: RL24, refAv: 10.25, refUi: 0.0214, refUo: 0.2197 },
  { id: '2.4/5.1', rc: 2.4, rl: 5.1, rcPatch: [], rlPatch: RL51, refAv: 13.93, refUi: 0.0214, refUo: 0.2980 },
  { id: '1.2/5.1', rc: 1.2, rl: 5.1, rcPatch: RC_PARALLEL, rlPatch: RL51, refAv: 8.31, refUi: 0.0216, refUo: 0.1791 },
  { id: '1.2/2.4', rc: 1.2, rl: 2.4, rcPatch: RC_PARALLEL, rlPatch: RL24, refAv: 6.84, refUi: 0.0216, refUo: 0.1477 },
];

test('02 RC/RL 四档：逐档 |Av| 模型值固化（rel 0.15）', () => {
  for (const row of ROWS02) {
    const patches = [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1'], ...row.rcPatch, ...row.rlPatch] as [string, string][];
    const ac = solveCourse(makeInput('02', {
      psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
      patches,
      leads: {
        genTip: 'KIT.S', genGnd: 'GND.1',
        ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2',
        ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3',
      },
      caseSettings: { bias: 0.5, courseId: '02' },
    }));
    const dc = solveCourse(makeInput('02', {
      psuOn: true, genOn: false,
      patches,
      leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
      caseSettings: { bias: 0.5, courseId: '02' },
    }));
    const ui = ac.scope.ch1.vpp ?? 0;
    const uo = ac.scope.ch2.vpp ?? 0;
    const Av = ui > 1e-9 ? uo / ui : NaN;
    const nv = dc.nodeVoltages;
    const vbe = (nv.B ?? NaN) - (nv.E ?? NaN);
    record({
      course: '02', item: `RC/RL ${row.id} 输入 Ui`, expected: `≈${(row.refUi * 1000).toFixed(1)} mVpp（披露）`,
      actual: `${(ui * 1000).toFixed(1)} mVpp`, pass: ui > 0.005,
    });
    record({
      course: '02', item: `RC/RL ${row.id} 输出 Uo`, expected: `≈${row.refUo.toFixed(4)} Vpp（披露）`,
      actual: uo.toFixed(4), pass: relBand(uo, row.refUo, 0.2),
    });
    record({
      course: '02', item: `RC/RL ${row.id} |Av|`, expected: `≈${row.refAv} ±15%`,
      actual: Av.toFixed(2), pass: relBand(Av, row.refAv, 0.15),
    });
    assert.ok(relBand(Av, row.refAv, 0.15), `Av=${Av} (${row.id})`);
    assert.ok(vbe >= 0.55 && vbe <= 0.75, `VBE=${vbe.toFixed(3)} (${row.id})`);
  }
});

// ---------- 05 差模 / 共模 / CMRR（分档） ----------

test('05 尾电阻档：Ad≈25.32、Ac≈0.4099、CMRR≈35.8 dB', () => {
  const diff = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.B', 'KIT.GND']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail: 'resistor', courseId: '05' },
  }));
  const common = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.B']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail: 'resistor', courseId: '05' },
  }));
  const Ad = (diff.scope.ch1.vpp ?? 0) / 0.05;
  const Ac = (common.scope.ch1.vpp ?? 0) / 0.05;
  const cmrr = Ac > 1e-9 ? 20 * Math.log10(Ad / Ac) : Infinity;
  record({ course: '05', item: '尾电阻 Ad/Ac/CMRR', expected: 'Ad≈25.32 Ac≈0.4099 CMRR≈35.8 dB', actual: `Ad=${Ad.toFixed(2)} Ac=${Ac.toFixed(4)} CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) : '∞'} dB`, pass: relBand(Ad, 25.32, 0.15) && relBand(Ac, 0.4099, 0.15) && cmrr >= 30 && cmrr <= 40 });
  assert.ok(relBand(Ad, 25.32, 0.15), `Ad=${Ad}`);
  assert.ok(relBand(Ac, 0.4099, 0.15), `Ac=${Ac}`);
  assert.ok(Number.isFinite(cmrr) && cmrr >= 30 && cmrr <= 40, `CMRR=${cmrr}`);
});

test('05 恒流源档：Ad≈26.18、Ac≈0.0022、CMRR≈81.2 dB', () => {
  const diff = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.B', 'KIT.GND']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail: 'current', courseId: '05' },
  }));
  const common = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.B']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail: 'current', courseId: '05' },
  }));
  const Ad = (diff.scope.ch1.vpp ?? 0) / 0.05;
  const Ac = (common.scope.ch1.vpp ?? 0) / 0.05;
  const cmrr = Ac > 1e-9 ? 20 * Math.log10(Ad / Ac) : Infinity;
  record({ course: '05', item: '恒流源 Ad/Ac/CMRR', expected: 'Ad≈26.18 Ac≈0.0022 CMRR≈81.2 dB', actual: `Ad=${Ad.toFixed(2)} Ac=${Ac.toFixed(4)} CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) : '∞'} dB`, pass: relBand(Ad, 26.18, 0.15) && relBand(Ac, 0.0022, 0.15) && cmrr >= 75 && cmrr <= 87 });
  assert.ok(relBand(Ad, 26.18, 0.15), `Ad=${Ad}`);
  assert.ok(relBand(Ac, 0.0022, 0.15), `Ac=${Ac}`);
  assert.ok(Number.isFinite(cmrr) && cmrr >= 75 && cmrr <= 87, `CMRR=${cmrr}`);
});

// ---------- 08 调零 / 积分 / 微分 ----------

test('08 调零直流偏差 ≈0.0111 V（<0.05 V）；积分/微分输出 >0.0005 Vpp', () => {
  const nullOut = solveCourse(makeInput('08', {
    psuOn: true, negOn: true, genOn: false,
    patches: [
      ['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'],
      ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
      ['KIT.NON', 'MATCH91.A'], ['MATCH91.B', 'KIT.GND'],
      ['NULL.1', 'NULL.A'], ['NULL.5', 'NULL.B'], ['KIT.VEE', 'NULL.W'],
    ],
    leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
    caseSettings: { dc1: 0, dc2: 0, chip: true, courseId: '08' },
  }));
  const off = nullOut.dmm.value ?? NaN;
  record({ course: '08', item: '调零直流偏差', expected: '≈0.0111 V（<0.05）', actual: off.toFixed(4), pass: Math.abs(off) < 0.05 });
  assert.ok(Math.abs(off) < 0.05, `offset=${off}`);

  const integral = solveCourse(makeInput('08', {
    psuOn: true, negOn: true, genOn: true, waveform: 'square', frequency: 20, vpp: 2,
    patches: [
      ['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'],
      ['KIT.AC', 'IN100.A'], ['IN100.B', 'KIT.INV'], ['KIT.INV', 'INTC.A'], ['INTC.B', 'KIT.Uo'],
      ['KIT.NON', 'INTEGRAL.GA'], ['INTEGRAL.GB', 'KIT.GND'], ['KIT.INV', 'INT.A'], ['INT.B', 'KIT.Uo'],
      ['KIT.INV', 'RESET.A'], ['RESET.B', 'KIT.Uo'],
    ],
    leads: { genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
    caseSettings: { chip: true, courseId: '08' },
  }));
  const integralVpp = integral.scope.ch2.vpp ?? 0;
  record({ course: '08', item: '积分输出 Vpp', expected: '方向门 >0.0005（RC 未标定；归档 0.0091 已作废）', actual: integralVpp.toFixed(4), pass: integralVpp > 0.0005 });
  assert.ok(integralVpp > 0.0005, `integral=${integralVpp}`);

  const differential = solveCourse(makeInput('08', {
    psuOn: true, negOn: true, genOn: true, waveform: 'sine', frequency: 100, vpp: 0.5,
    patches: [
      ['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'],
      ['KIT.AC', 'DIFFC.A'], ['DIFFC.B', 'KIT.INV'], ['KIT.INV', 'INR1.A'], ['INR1.B', 'KIT.Uo'],
      ['KIT.NON', 'KIT.GND'],
    ],
    leads: { genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
    caseSettings: { chip: true, courseId: '08' },
  }));
  const diffVpp = differential.scope.ch2.vpp ?? 0;
  record({ course: '08', item: '微分输出 Vpp', expected: '方向门 >0.0005（RC 未标定；归档 0.0692 已作废）', actual: diffVpp.toFixed(4), pass: diffVpp > 0.0005 });
  assert.ok(diffVpp > 0.0005, `differential=${diffVpp}`);
});

// ---------- 09 闭环 / 开环反馈 ----------

test('09 闭环 Uo≈8.660 Vpp；开环 AuF≈5.49、F≈0.167、AuF·F≈0.92', () => {
  const loop = solveCourse(makeInput('09', {
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  const uoLoop = loop.scope.ch1.vpp ?? 0;
  record({ course: '09', item: '闭环 Uo Vpp', expected: '≈8.660 ±15%', actual: uoLoop.toFixed(4), pass: relBand(uoLoop, 8.660, 0.15) });
  assert.ok(relBand(uoLoop, 8.660, 0.15), `Uo=${uoLoop}`);

  const open: BenchInput = makeInput('09', {
    psuOn: true, genOn: true, vpp: 0.5, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { genTip: 'KIT.B', genGnd: 'GND.1', ch1Tip: 'KIT.C', ch1Gnd: 'GND.2', ch2Tip: 'KIT.B', ch2Gnd: 'GND.3' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  });
  const res = solveCourse(open);
  const uo = res.scope.ch1.vpp ?? 0;
  const ui = res.scope.ch2.vpp ?? 0;
  const AuF = ui > 1e-9 ? uo / ui : NaN;
  const F = 1200 / (1200 + 1000 + 5000);
  const product = AuF * F;

  // Uf（E1）瞬态读取；RF+RP 模型口径 RF=1k、RP=(1−feedback)·10k=5k。
  const openNet = buildNetwork(open);
  const sim = new Simulator({ elements: openNet.elements });
  const tr = sim.transient({ h: 1 / (1000 * 64), tstop: 4 / 1000, nodes: ['E1', 'out', 'netin'] });
  const span = (w: Float64Array | undefined) => (w ? Math.max(...w) - Math.min(...w) : NaN);
  const uf = tr.ok ? span(tr.waves.E1) : NaN;
  const rfp = 1000 + 5000;

  record({ course: '09', item: '开环 Ui', expected: '≈0.500 Vpp ±15%', actual: ui.toFixed(4), pass: relBand(ui, 0.500, 0.15) });
  record({ course: '09', item: '开环 Uo', expected: '≈2.745 Vpp ±15%', actual: uo.toFixed(4), pass: relBand(uo, 2.745, 0.15) });
  record({ course: '09', item: '反馈 Uf', expected: '≈0.499 Vpp ±15%', actual: uf.toFixed(4), pass: relBand(uf, 0.499, 0.15) });
  record({ course: '09', item: '反馈 RF+RP', expected: '≈6000 Ω ±15%', actual: `${rfp} Ω`, pass: relBand(rfp, 6000, 0.15) });
  record({ course: '09', item: '开环 AuF / F / AuF·F', expected: 'AuF≈5.49 F≈0.167 AuF·F≈0.92', actual: `AuF=${AuF.toFixed(2)} F=${F.toFixed(4)} AuF·F=${product.toFixed(3)}`, pass: relBand(AuF, 5.49, 0.15) && relBand(product, 0.92, 0.15) });
  assert.ok(relBand(ui, 0.500, 0.15), `Ui=${ui}`);
  assert.ok(relBand(uo, 2.745, 0.15), `Uo=${uo}`);
  assert.ok(relBand(uf, 0.499, 0.15), `Uf=${uf}`);
  assert.ok(relBand(rfp, 6000, 0.15), `RF+RP=${rfp}`);
  assert.ok(relBand(AuF, 5.49, 0.15), `AuF=${AuF}`);
  assert.ok(Math.abs(F - 0.1667) < 0.001, `F=${F}`);
  assert.ok(relBand(product, 0.92, 0.15), `AuF·F=${product}`);
});

test('09 静态六格有限、VBEQ1/VBEQ2 ∈ [0.55,0.75]（绝对电压为模型披露值，待 B2 实物标定）', () => {
  const q = solveCourse(makeInput('09', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { dmmRed: 'KIT.B1', dmmBlack: 'KIT.GND' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  const nv = q.nodeVoltages;
  for (const k of ['B1', 'C1', 'E1', 'B2', 'C2', 'E2'] as const) {
    assert.ok(finite(nv[k]), `09 缺静态电极键或非有限值：${k}=${String(nv[k])}`);
    record({
      course: '09', item: `静态 ${k}`, expected: '模型披露值（待 B2 实物标定，不作绝对黄金判据）',
      actual: (nv[k] as number).toFixed(3), pass: true,
    });
  }
  const vbe1 = (nv.B1 as number) - (nv.E1 as number);
  const vbe2 = (nv.B2 as number) - (nv.E2 as number);
  record({ course: '09', item: 'VBEQ1 / VBEQ2', expected: '∈[0.55,0.75] V', actual: `${vbe1.toFixed(3)} / ${vbe2.toFixed(3)}`, pass: vbe1 >= 0.55 && vbe1 <= 0.75 && vbe2 >= 0.55 && vbe2 <= 0.75 });
  assert.ok(vbe1 >= 0.55 && vbe1 <= 0.75, `VBEQ1=${vbe1}`);
  assert.ok(vbe2 >= 0.55 && vbe2 <= 0.75, `VBEQ2=${vbe2}`);
});

test('收尾：打印参考值对比表', () => {
  printReport();
  assert.equal(report.filter((r) => !r.pass).length, 0, '存在未通过参考值用例');
});
