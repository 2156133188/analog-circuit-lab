/**
 * uce.test.ts — 02 静态工作点 UCE 判据（L7-027 / E2E uceCheck 仿真侧覆盖）。
 *
 * 取值口径（CONTRACT v0.5）：nodeVoltages 电极键 B/C/E；
 * 合格判据：VCE = C − E ∈ [5.5, 6.5] V，VBE = B − E ∈ [0.55, 0.75] V；
 * 不得用集电极对地电压直接对标 6 V。默认 bias=0.5 参考：
 * B≈2.464、C≈8.096、E≈1.803 → VCE≈6.293、VBE≈0.661。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse } from '../../src/sim/index.ts';
import { makeInput, record, report, printReport, type Row } from './helpers.ts';
import type { ChipPhase } from '../../src/sim/types';

function row(course: string, item: string, expected: string, actual: string, pass: boolean): Row {
  const r = { course, item, expected, actual, pass };
  record(r);
  return r;
}

function solveTransistor(phase: ChipPhase) {
  return solveCourse(makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: {
      genTip: 'KIT.S', genGnd: 'GND.1',
      ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3',
      dmmRed: 'KIT.C', dmmBlack: 'KIT.GND',
    },
    caseSettings: { bias: 0.5, courseId: '02' },
    chips: [{ chipId: 'V1', phase, seatId: 'V1' }],
  }));
}

function electrodeKeys(out: ReturnType<typeof solveCourse>) {
  const nv = out.nodeVoltages ?? {};
  return {
    B: typeof nv.B === 'number' ? nv.B : undefined,
    C: typeof nv.C === 'number' ? nv.C : undefined,
    E: typeof nv.E === 'number' ? nv.E : undefined,
  };
}

test('02 seated：B/C/E 电极键齐全，VCE/VBE 落在合格区间', () => {
  const out = solveTransistor('seated');
  const { B, C, E } = electrodeKeys(out);
  const missing = (['B', 'C', 'E'] as const).filter((k) => typeof (k === 'B' ? B : k === 'C' ? C : E) !== 'number');
  row('02', 'seated 电极键', 'B/C/E 齐全', missing.length ? `缺 ${missing.join(',')}` : '齐全', missing.length === 0);
  assert.equal(missing.length, 0, `缺电极键：${missing.join(',')}`);

  const VCE = C - E;
  const VBE = B - E;
  const okUce = VCE >= 5.5 && VCE <= 6.5;
  const okVbe = VBE >= 0.55 && VBE <= 0.75;
  row('02', 'seated VCE', '∈ [5.5,6.5]', VCE.toFixed(3), okUce);
  row('02', 'seated VBE', '∈ [0.55,0.75]', VBE.toFixed(3), okVbe);
  assert.ok(okUce, `VCE=${VCE.toFixed(3)} 不在 [5.5,6.5]`);
  assert.ok(okVbe, `VBE=${VBE.toFixed(3)} 不在 [0.55,0.75]`);
  assert.equal(out.powered, true);
});

test('02 故障态：电极键不丢失，故障码与状态一致', () => {
  for (const phase of ['reversed', 'misaligned', 'loose'] as const) {
    const out = solveTransistor(phase);
    const { B, C, E } = electrodeKeys(out);
    const missing = (['B', 'C', 'E'] as const).filter((k) => typeof (k === 'B' ? B : k === 'C' ? C : E) !== 'number');
    row('02', `${phase} 电极键`, 'B/C/E 不丢失', missing.length ? `缺 ${missing.join(',')}` : '齐全', missing.length === 0);
    assert.equal(missing.length, 0, `${phase} 缺电极键：${missing.join(',')}`);
    const code = out.fault?.code ?? out.warnings?.find((w) => w.code === 'chip_loose')?.code ?? out.warnings?.[0]?.code;
    const expect = phase === 'reversed' ? 'chip_reversed' : phase === 'misaligned' ? 'chip_misaligned' : 'chip_loose';
    row('02', `${phase} 故障码`, expect, code ?? 'none', code === expect);
    assert.equal(code, expect, `${phase} 故障码不符：${code ?? 'none'}`);
  }
});

test('收尾：打印 02 UCE 用例对比表', () => {
  printReport();
  const failed = report.filter((r) => !r.pass);
  assert.equal(failed.length, 0, `存在未通过用例：${failed.map((f) => f.item).join(', ')}`);
});
