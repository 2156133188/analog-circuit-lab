/**
 * golden-values.test.ts — Wave 2b 黄金值回填固化用例。
 *
 * 数值来自 debug-golden.ts 实测（build-golden.mjs），容差按教学口径与模型稳定性设定。
 * 运行：build.mjs 打包后 `node --test tests/sim/dist/`。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { Simulator, buildNetwork, solveCourse, type BenchInput } from '../../src/sim/index.ts';
import { makeInput, record, report, printReport } from './helpers.ts';

/** 读取输入电路的 DC 节点电压（node 为 KIT_PORTS 内部网络名）。 */
function dcNodes(input: BenchInput, nodes: string[]): Record<string, number> {
  const net = buildNetwork(input);
  const sim = new Simulator({ elements: net.elements });
  const dc = sim.dc();
  const out: Record<string, number> = {};
  for (const n of nodes) out[n] = dc.ok ? sim.vAt(dc.v, net.kitNet(n)) : NaN;
  return out;
}

// ---------- 02 RP1 静态工作点 ----------

test('02 默认 bias=0.5：对地参考 Vc≈8.1V（标准判定看 VCE，见下条）', () => {
  const r = dcNodes(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }), ['B', 'C', 'E']);
  record({ course: '02', item: '默认 Q 点对地 Vc', expected: '7.28–8.90 V', actual: r.C.toFixed(3), pass: r.C > 7.28 && r.C < 8.90 });
  assert.ok(r.C > 7.28 && r.C < 8.90, `Vc=${r.C}`);
  assert.ok(Math.abs(r.B - r.E - 0.66) < 0.08, `Vbe=${r.B - r.E}`);
});

test('02 默认 bias=0.5：标准口径 VCE=Vc−Ve ∈ [5.8,6.6]，VBE ∈ [0.55,0.75]', () => {
  const r = dcNodes(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }), ['B', 'C', 'E']);
  const vce = r.C - r.E;
  const vbe = r.B - r.E;
  record({
    course: '02', item: '默认 Q 点 VCE',
    expected: 'VCE∈[5.8,6.6] V, VBE∈[0.55,0.75] V',
    actual: `Vc=${r.C.toFixed(3)} Ve=${r.E.toFixed(3)} VCE=${vce.toFixed(3)} VBE=${vbe.toFixed(3)}`,
    pass: vce >= 5.8 && vce <= 6.6 && vbe >= 0.55 && vbe <= 0.75,
  });
  assert.ok(vce >= 5.8 && vce <= 6.6, `VCE=${vce}`);
  assert.ok(vbe >= 0.55 && vbe <= 0.75, `VBE=${vbe}`);
});

test('02 bias 低位 → VCE 明显下降（饱和方向）；高位 → VCE 增大（截止方向）', () => {
  const low = dcNodes(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.24, courseId: '02' },
  }), ['B', 'C', 'E']);
  const lowVce = low.C - low.E;
  record({
    course: '02', item: 'bias=0.24 VCE（饱和方向）',
    expected: 'VCE < 4.0 V',
    actual: `Vc=${low.C.toFixed(3)} Ve=${low.E.toFixed(3)} VCE=${lowVce.toFixed(3)}`,
    pass: lowVce < 4.0,
  });
  assert.ok(lowVce < 4.0, `low VCE=${lowVce}`);

  const high = dcNodes(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.8, courseId: '02' },
  }), ['B', 'C', 'E']);
  const highVce = high.C - high.E;
  record({
    course: '02', item: 'bias=0.8 VCE（截止方向）',
    expected: 'VCE > 7.5 V',
    actual: `Vc=${high.C.toFixed(3)} Ve=${high.E.toFixed(3)} VCE=${highVce.toFixed(3)}`,
    pass: highVce > 7.5,
  });
  assert.ok(highVce > 7.5, `high VCE=${highVce}`);
});

test('02 三档输入增益 |Av|≈20.4（1 kHz）', () => {
  for (const [vpp, uiExp, uoExp] of [[0.03, 0.0128, 0.2617], [0.05, 0.0213, 0.4361], [0.07, 0.0299, 0.6105]] as const) {
    const out = solveCourse(makeInput('02', {
      psuOn: true, genOn: true, vpp, frequency: 1000,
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
    const gain = ui > 1e-9 ? uo / ui : NaN;
    record({
      course: '02', item: `增益 ${(vpp * 1000).toFixed(0)} mVpp`,
      expected: `Ui≈${uiExp} Uo≈${uoExp} |Av|≈20.4`,
      actual: `Ui=${ui.toFixed(4)} Uo=${uo.toFixed(4)} |Av|=${gain.toFixed(2)}`,
      pass: Math.abs(ui - uiExp) < 0.002 && Math.abs(uo - uoExp) < 0.03 && gain > 16 && gain < 25,
    });
    assert.ok(gain > 16 && gain < 25, `gain=${gain}`);
  }
});

test('02 Ri/Ro 模型估算（口径见 sim.md §2.1）', () => {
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
  record({ course: '02', item: 'Ri 估算', expected: '3–12 kΩ', actual: `${(Ri / 1000).toFixed(2)} kΩ`, pass: Ri > 3000 && Ri < 12000 });
  record({ course: '02', item: 'Ro 估算', expected: '1–4 kΩ', actual: `${(Ro / 1000).toFixed(2)} kΩ`, pass: Ro > 1000 && Ro < 4000 });
  assert.ok(Ri > 3000 && Ri < 12000);
  assert.ok(Ro > 1000 && Ro < 4000);
});

// ---------- 01 四频点 ----------

test('01 四频点 Vpp/Vrms/毫伏表（正弦 Vrms≈0.3536·Vpp）', () => {
  const rows: [number, number, number, number, number][] = [
    [100, 0.566, 0.5660, 0.1993, 0.2001],
    [1000, 2.263, 2.2629, 0.7969, 0.8000],
    [10000, 1.0, 0.9999, 0.3522, 0.3535],
    [50000, 3.0, 2.9999, 1.0565, 1.0606],
  ];
  for (const [freq, vpp, vppExp, vrmsExp, mvExp] of rows) {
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
    const pass = Math.abs(v1 - vppExp) < 0.01 * vpp && Math.abs(vr - vrmsExp) < 0.02 * vpp && Math.abs(mv - mvExp) < 0.02 * vpp;
    record({
      course: '01', item: `${freq} Hz`,
      expected: `Vpp≈${vppExp} Vrms≈${vrmsExp} 毫伏表≈${mvExp}`,
      actual: `Vpp=${v1.toFixed(4)} Vrms=${vr.toFixed(4)} 表=${mv.toFixed(4)}`,
      pass,
    });
    assert.ok(pass, `${freq} Hz`);
  }
});

// ---------- 05 两尾支路静态 + 差模/共模 ----------

test('05 两尾支路静态六点有限且对称', () => {
  for (const tail of ['resistor', 'current'] as const) {
    const r = dcNodes(makeInput('05', {
      psuOn: true, negOn: true, genOn: false,
      patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.GND'], ['KIT.B', 'KIT.GND']],
      leads: { dmmRed: 'KIT.B1', dmmBlack: 'KIT.GND' },
      caseSettings: { tail, courseId: '05' },
    }), ['B1', 'B2', 'C1', 'C2', 'E1', 'E2']);
    const sym = Math.abs(r.C1 - r.C2) < 0.2 && Math.abs(r.E1 - r.E2) < 0.05;
    record({
      course: '05', item: `${tail} 静态`,
      expected: '六点有限、两路对称',
      actual: `B1=${r.B1.toFixed(3)} C1=${r.C1.toFixed(3)} E1=${r.E1.toFixed(3)} B2=${r.B2.toFixed(3)} C2=${r.C2.toFixed(3)} E2=${r.E2.toFixed(3)}`,
      pass: Object.values(r).every(Number.isFinite) && sym,
    });
    assert.ok(Object.values(r).every(Number.isFinite), tail);
    assert.ok(sym, `${tail} 不对称`);
  }
});

test('05 差模/共模与 CMRR：恒流源档显著高于尾电阻档', () => {
  const measure = (tail: string, common: boolean) => solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: common
      ? [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.B']]
      : [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.B', 'KIT.GND']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' },
    caseSettings: { tail, courseId: '05' },
  }));
  const ui = 0.05;
  for (const [tail, adExp, acExp, cmrrLo, cmrrHi] of [
    ['resistor', 25.32, 0.4099, 30, 40],
    ['current', 26.18, 0.0022, 75, 87],
  ] as const) {
    const d = measure(tail, false);
    const c = measure(tail, true);
    const ad = (d.scope.ch1.vpp ?? 0) / ui;
    const ac = (c.scope.ch1.vpp ?? 0) / ui;
    const cmrr = ac > 1e-9 ? 20 * Math.log10(ad / ac) : Infinity;
    record({
      course: '05', item: `${tail} CMRR`,
      expected: `Ad≈${adExp} Ac≈${acExp} CMRR ${cmrrLo}–${cmrrHi} dB`,
      actual: `Ad=${ad.toFixed(2)} Ac=${ac.toFixed(4)} CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) : '∞'} dB`,
      pass: Math.abs(ad - adExp) < 3 && Math.abs(ac - acExp) < 0.05 && Number.isFinite(cmrr) && cmrr > cmrrLo && cmrr < cmrrHi,
    });
    assert.ok(Number.isFinite(cmrr) && cmrr > cmrrLo && cmrr < cmrrHi, `${tail} CMRR=${cmrr}`);
  }
});

// ---------- 08 调零 / 积分 ----------

test('08 调零后输出直流偏差 <0.05V；积分输出 >0', () => {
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
  record({ course: '08', item: '调零直流偏差', expected: '<0.05 V', actual: `${off.toFixed(4)} V`, pass: Math.abs(off) < 0.05 });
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
  const ramp = integral.scope.ch2;
  record({ course: '08', item: '积分斜坡 Vpp', expected: '>0', actual: (ramp.vpp ?? 0).toFixed(4), pass: (ramp.vpp ?? 0) > 0 });
  assert.ok((ramp.vpp ?? 0) > 0);
});

// ---------- 09 闭环 / 开环反馈 ----------

test('09 闭环稳态起振；开环 AuF·F≈1（幅值条件）', () => {
  const loop = solveCourse(makeInput('09', {
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  record({
    course: '09', item: '闭环稳态 Vpp', expected: '>0，标称 994.7 Hz',
    actual: `Vpp=${(loop.scope.ch1.vpp ?? 0).toFixed(4)} f=${(loop.oscFreqHz ?? NaN).toFixed(1)}`,
    pass: loop.oscillating && (loop.scope.ch1.vpp ?? 0) > 0,
  });
  assert.ok(loop.oscillating);
  assert.ok((loop.scope.ch1.vpp ?? 0) > 0);

  const open = solveCourse(makeInput('09', {
    psuOn: true, genOn: true, vpp: 0.5, frequency: 1000,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { genTip: 'KIT.B', genGnd: 'GND.1', ch1Tip: 'KIT.C', ch1Gnd: 'GND.2', ch2Tip: 'KIT.B', ch2Gnd: 'GND.3' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  const uo = open.scope.ch1.vpp ?? 0;
  const ui = open.scope.ch2.vpp ?? 0;
  const AuF = ui > 1e-9 ? uo / ui : NaN;
  // F = RE1/(RE1+RF+RP)；模型 RE1=1.2k，RF=1k，RP=(1−feedback)·10k=5k
  const F = 1200 / (1200 + 1000 + 5000);
  const product = AuF * F;
  record({
    course: '09', item: '开环 AuF / F / AuF·F',
    expected: 'AuF≈5.5, F≈0.167, AuF·F≈1',
    actual: `AuF=${AuF.toFixed(2)} F=${F.toFixed(4)} AuF·F=${product.toFixed(3)}`,
    pass: AuF > 3 && AuF < 8 && product > 0.5 && product < 1.5,
  });
  assert.ok(product > 0.5 && product < 1.5, `AuF·F=${product}`);
});

test('收尾：打印黄金值对比表', () => {
  printReport();
  assert.equal(report.filter((r) => !r.pass).length, 0, '存在未通过黄金值用例');
});
