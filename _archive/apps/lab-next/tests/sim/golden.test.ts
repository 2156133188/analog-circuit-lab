/**
 * golden.test.ts — 复刻旧版 check-analog-v2.mjs 的黄金用例与容差，并扩展到五实验。
 *
 * 运行（见 tests/sim/README.md）：先 build.mjs 打包到 dist，再 `node --test tests/sim/dist/`。
 * 每个用例记录真实数值对比表（helpers.report）。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse } from '../../src/sim/index.ts';
import { makeInput, record, report, printReport, type Row } from './helpers.ts';

const SUPPLIES = {
  '02': [['SUP.+12', 'KIT.VCC']] as [string, string][],
  '05': [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']] as [string, string][],
  '08': [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']] as [string, string][],
  '09': [['SUP.+12', 'KIT.VCC']] as [string, string][],
};

const OPAMP_PAIRS: Record<string, [string, string][]> = {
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
  integral: [
    ['KIT.AC', 'IN100.A'], ['IN100.B', 'KIT.INV'], ['KIT.INV', 'INTC.A'], ['INTC.B', 'KIT.Uo'],
    ['KIT.NON', 'INTEGRAL.GA'], ['INTEGRAL.GB', 'KIT.GND'], ['KIT.INV', 'INT.A'], ['INT.B', 'KIT.Uo'],
    ['KIT.INV', 'RESET.A'], ['RESET.B', 'KIT.Uo'],
  ],
  differential: [
    ['KIT.AC', 'DIFFC.A'], ['DIFFC.B', 'KIT.INV'], ['KIT.INV', 'INR1.A'], ['INR1.B', 'KIT.Uo'],
    ['KIT.NON', 'KIT.GND'],
  ],
};

const OPAMP_EXPECTED: Record<string, number> = {
  inverting: -2, noninverting: 2.2, sum: -3, difference: -1,
};

function row(course: string, item: string, expected: string, actual: string, pass: boolean): Row {
  const r = { course, item, expected, actual, pass };
  record(r);
  return r;
}

// ---------- 01 仪器使用 ----------

test('01 毫伏表测 SIG 正弦 ≈0.800 Vrms（容差 0.015）', () => {
  const input = makeInput('01', {
    genOn: true, vpp: 2.263, frequency: 1000, waveform: 'sine',
    leads: {
      genTip: 'KIT.SIG', genGnd: 'GND.1',
      ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2',
      meterTip: 'SIGNAL.METER', meterGnd: 'GND.3',
    },
    caseSettings: { power: false, courseId: '01' },
  });
  const out = solveCourse(input);
  const actual = out.meter.value ?? NaN;
  const pass = Math.abs(actual - 0.8) < 0.015;
  row('01', '毫伏表 SIG Vrms', '0.800 ±0.015', actual.toFixed(3), pass);
  assert.ok(pass, `meter=${actual}`);
  assert.equal(out.fault, null);
});

test('01 万用表二极管档测 A/B 正向 0.4–0.9 V', () => {
  const input = makeInput('01', {
    dmmMode: 'diode',
    leads: { dmmRed: 'KIT.A', dmmBlack: 'KIT.B' },
    caseSettings: { power: false, courseId: '01' },
  });
  const out = solveCourse(input);
  const actual = out.dmm.value ?? NaN;
  const pass = actual > 0.4 && actual < 0.9;
  row('01', '二极管档 A/B', '0.4–0.9 V', actual.toFixed(3), pass);
  assert.ok(pass, `dmm=${actual}`);
});

test('01 二极管反接（B/A）读数接近 0 或 OL', () => {
  const input = makeInput('01', {
    dmmMode: 'diode',
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.A' },
    caseSettings: { power: false, courseId: '01' },
  });
  const out = solveCourse(input);
  const actual = out.dmm.value;
  const pass = actual === null || actual < 0.2;
  row('01', '二极管档 B/A 反接', '<0.2 V / OL', actual === null ? 'OL' : actual.toFixed(3), pass);
  assert.ok(pass);
});

// ---------- 02 共射放大 ----------

test('02 共射：Q 点集电极电压 2–12 V，输出增益 >3×输入', () => {
  const input = makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05, frequency: 1000,
    patches: SUPPLIES['02'],
    leads: {
      genTip: 'KIT.S', genGnd: 'GND.1',
      ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2',
      ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3',
      dmmRed: 'KIT.C', dmmBlack: 'KIT.GND',
    },
    caseSettings: { bias: 0.5, courseId: '02' },
  });
  const out = solveCourse(input);
  const dmm = out.dmm.value ?? NaN;
  const vpp1 = out.scope.ch1.vpp ?? 0;
  const vpp2 = out.scope.ch2.vpp ?? 0;
  const pass = out.powered && dmm > 2 && dmm < 12 && vpp2 > vpp1 * 3;
  row('02', '集电极 Q 点电压', '2–12 V', dmm.toFixed(3), out.powered && dmm > 2 && dmm < 12);
  row('02', '输出/输入 Vpp', `>3× (ch1=${vpp1.toFixed(3)})`, vpp2.toFixed(3), vpp2 > vpp1 * 3);
  assert.ok(pass);
});

test('02 未供电时 dmm 无有效读数', () => {
  const input = makeInput('02', {
    genOn: true, vpp: 0.05,
    leads: { ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3', dmmRed: 'KIT.C', dmmBlack: 'KIT.GND' },
  });
  const out = solveCourse(input);
  assert.equal(out.powered, false);
  row('02', '未供电 powered', 'false', String(out.powered), !out.powered);
});

// ---------- 05 差分放大 ----------

test('05 尾电阻差模：两路输出 Vpp >0', () => {
  const input = makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05,
    patches: [...SUPPLIES['05'], ['KIT.B', 'KIT.GND']],
    leads: {
      genTip: 'KIT.A', genGnd: 'GND.1',
      ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2',
      ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3',
      dmmRed: 'KIT.Uo1', dmmBlack: 'KIT.GND',
    },
    caseSettings: { tail: 'resistor', courseId: '05' },
  });
  const out = solveCourse(input);
  const v1 = out.scope.ch1.vpp ?? 0;
  const v2 = out.scope.ch2.vpp ?? 0;
  const pass = out.powered && out.negativePowered && v1 > 0 && v2 > 0;
  row('05', '尾电阻差模 Uo1 Vpp', '>0', v1.toFixed(4), v1 > 0);
  row('05', '尾电阻差模 Uo2 Vpp', '>0', v2.toFixed(4), v2 > 0);
  assert.ok(pass);
});

test('05 恒流源共模增益小于尾电阻差模（Uo1 Vpp 下降）', () => {
  const diff = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05,
    patches: [...SUPPLIES['05'], ['KIT.B', 'KIT.GND']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3', dmmRed: 'KIT.Uo1', dmmBlack: 'KIT.GND' },
    caseSettings: { tail: 'resistor', courseId: '05' },
  }));
  const common = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: true, vpp: 0.05,
    patches: [...SUPPLIES['05'], ['KIT.A', 'KIT.B']],
    leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3', dmmRed: 'KIT.Uo1', dmmBlack: 'KIT.GND' },
    caseSettings: { tail: 'current', courseId: '05' },
  }));
  const vDiff = diff.scope.ch1.vpp ?? 0;
  const vCommon = common.scope.ch1.vpp ?? 0;
  const pass = vCommon < vDiff;
  row('05', '恒流共模 vs 尾阻差模 Uo1', `<${vDiff.toFixed(4)}`, vCommon.toFixed(4), pass);
  assert.ok(pass);
});

// ---------- 08 运放线性应用 ----------

for (const [mode, pairs] of Object.entries(OPAMP_PAIRS)) {
  const isAc = mode === 'integral' || mode === 'differential';
  test(`08 ${mode} 组态正确工作`, () => {
    const input = makeInput('08', {
      psuOn: true, negOn: true,
      genOn: isAc,
      waveform: mode === 'integral' ? 'square' : 'sine',
      frequency: 100,
      patches: [...SUPPLIES['08'], ...pairs],
      leads: isAc
        ? { genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' }
        : { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
      caseSettings: { dc1: 0.2, dc2: 0.1, chip: true, courseId: '08' },
    });
    const out = solveCourse(input);
    assert.ok(out.powered, '应正电源上电');
    assert.ok(out.negativePowered, '应负电源上电');
    if (isAc) {
      const vpp2 = out.scope.ch2.vpp ?? 0;
      const pass = vpp2 > 0.0005;
      row('08', `${mode} 输出 Vpp`, '>0.0005', vpp2.toFixed(4), pass);
      assert.ok(pass);
    } else {
      const expected = OPAMP_EXPECTED[mode];
      const actual = out.dmm.value ?? NaN;
      const pass = Math.abs(actual - expected) < 0.08;
      row('08', `${mode} 输出 DC`, `≈${expected} ±0.08`, actual.toFixed(3), pass);
      assert.ok(pass, `${mode}: dmm=${actual}`);
    }
  });
}

// ---------- 09 RC 正弦波振荡 ----------

test('09 闭环起振，Wien 标称频率 ≈994.7 Hz（±5%）', () => {
  const input = makeInput('09', {
    patches: [...SUPPLIES['09'], ['KIT.A', 'KIT.B']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  });
  const out = solveCourse(input);
  const f = out.oscFreqHz ?? out.scope.ch1.freqHz ?? NaN;
  const pass = out.oscillating && f > 945 && f < 1045;
  row('09', '起振标称频率', '≈994.7 ±5% Hz', f.toFixed(1), pass);
  assert.ok(pass, `osc=${out.oscillating}, f=${f}, detected=${out.oscDetectedHz}`);
});

test('09 并入 100kΩ 电阻后频率相对基准偏移 >5 Hz', () => {
  const base = solveCourse(makeInput('09', {
    patches: [...SUPPLIES['09'], ['KIT.A', 'KIT.B']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  const withR = solveCourse(makeInput('09', {
    patches: [...SUPPLIES['09'], ['KIT.A', 'KIT.B'], ['KIT.Ra', 'KIT.C'], ['KIT.Rb', 'KIT.SER']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' },
    caseSettings: { feedback: 0.5, courseId: '09' },
  }));
  const f0 = base.oscFreqHz ?? NaN;
  const f1 = withR.oscFreqHz ?? NaN;
  const pass = withR.oscillating && f1 > f0 + 5 && f1 > 1000 && f1 < 1130;
  row('09', '100k 并入频率', `≈1071.3 Hz (基准 ${f0.toFixed(1)})`, f1.toFixed(1), pass);
  assert.ok(pass, `f0=${f0}, f1=${f1}`);
});

const REPLACEMENT_DIR: Record<string, 'up' | 'down'> = {
  'KIT.A~KIT.GND': 'up',
  'C3.A~C3.B': 'down',
  'C4.A~C4.B': 'down',
};
for (const [a, b, c, d] of [
  ['KIT.Ra', 'KIT.Rb', 'KIT.A', 'KIT.GND'],
  ['KIT.Ca', 'KIT.Cb', 'C3.A', 'C3.B'],
  ['KIT.Ca', 'KIT.Cb', 'C4.A', 'C4.B'],
] as [string, string, string, string][]) {
  test(`09 替换阻容 ${a}/${b} → ${c}/${d} 频率按方向偏移`, () => {
    const base = solveCourse(makeInput('09', {
      patches: [...SUPPLIES['09'], ['KIT.A', 'KIT.B']],
      leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3' },
      caseSettings: { feedback: 0.5, courseId: '09' },
    }));
    const changed = solveCourse(makeInput('09', {
      patches: [...SUPPLIES['09'], ['KIT.A', 'KIT.B'], [a, c], [b, d]],
      leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3' },
      caseSettings: { feedback: 0.5, courseId: '09' },
    }));
    const f0 = base.oscFreqHz ?? NaN;
    const f1 = changed.oscFreqHz ?? NaN;
    const dir = REPLACEMENT_DIR[`${c}~${d}`] ?? 'down';
    const pass = changed.oscillating && (dir === 'up' ? f1 > f0 + 5 : f1 < f0 - 5);
    row('09', `替换 ${a}/${b}`, `${dir === 'up' ? '↑' : '↓'} >5 Hz (基准 ${f0.toFixed(1)})`, f1.toFixed(1), pass);
    assert.ok(pass, `f0=${f0}, f1=${f1}`);
  });
}

test('09 未接 +12 V 时 powered=false', () => {
  const out = solveCourse(makeInput('09', {
    patches: [['KIT.A', 'KIT.B']],
    leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' },
  }));
  assert.equal(out.powered, false);
  row('09', '未供电 powered', 'false', String(out.powered), !out.powered);
});

test('收尾：打印数值对比表', () => {
  printReport();
  const failed = report.filter((r) => !r.pass);
  assert.equal(failed.length, 0, `存在未通过用例：${failed.map((f) => f.item).join(', ')}`);
});
