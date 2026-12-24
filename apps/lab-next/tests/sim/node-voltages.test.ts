/**
 * node-voltages.test.ts — Wave 5 读数链路契约固化。
 *
 * 覆盖：
 *  - 02 即使未接任何测量表笔，DC 电极键 B/C/E 仍随输出暴露（E2E 直读 UCE）；
 *  - 表笔键（dmmRed/dmmBlack/...）在接线时写入 nodeVoltages；
 *  - 05/09 电极键 B1/C1/E1、B2/C2/E2 存在且数值有限；
 *  - 01/08 输出 nodeVoltages 对象存在，无 NaN/Inf 泄漏。
 *
 * 运行：build.mjs 打包后 `node --test tests/sim/dist/`。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse, type BenchInput } from '../../src/sim/index.ts';
import { makeInput } from './helpers.ts';

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

test('02 未接测量表笔时，电极键 B/C/E 仍暴露且有限（无 anyMeasured 提前返回丢键）', () => {
  const out = solveCourse(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  const nv = out.nodeVoltages ?? {};
  for (const k of ['B', 'C', 'E']) {
    assert.ok(finite(nv[k]), `02 缺电极键或非有限值：${k}=${String(nv[k])}`);
  }
  const vce = (nv.C as number) - (nv.E as number);
  const vbe = (nv.B as number) - (nv.E as number);
  assert.ok(vce >= 5.8 && vce <= 6.6, `VCE=${vce.toFixed(3)}`);
  assert.ok(vbe >= 0.55 && vbe <= 0.75, `VBE=${vbe.toFixed(3)}`);
  assert.ok(out.chipStatus, 'chipStatus 应随输出带上');
});

test('02 接 DMM 表笔时，表笔键 dmmRed/dmmBlack 写入 nodeVoltages', () => {
  const out = solveCourse(makeInput('02', {
    psuOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.GND', 'GND.1']],
    leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  const nv = out.nodeVoltages ?? {};
  assert.ok(finite(nv.dmmRed), `dmmRed=${String(nv.dmmRed)}`);
  assert.ok(finite(nv.dmmBlack), `dmmBlack=${String(nv.dmmBlack)}`);
  assert.ok(finite(nv.B) && finite(nv.C) && finite(nv.E));
});

test('05 两管电极键 B1/C1/E1、B2/C2/E2 存在且有限', () => {
  const out = solveCourse(makeInput('05', {
    psuOn: true, negOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE'], ['KIT.A', 'KIT.GND'], ['KIT.B', 'KIT.GND']],
    caseSettings: { tail: 'resistor', courseId: '05' },
  }));
  const nv = out.nodeVoltages ?? {};
  for (const k of ['B1', 'C1', 'E1', 'B2', 'C2', 'E2']) {
    assert.ok(finite(nv[k]), `05 缺电极键或非有限值：${k}=${String(nv[k])}`);
  }
});

test('09 两管电极键 B1/C1/E1、B2/C2/E2 存在且有限', () => {
  const out: BenchInput = makeInput('09', {
    patches: [['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B']],
    caseSettings: { feedback: 0.5, courseId: '09' },
  });
  const res = solveCourse(out);
  const nv = res.nodeVoltages ?? {};
  for (const k of ['B1', 'C1', 'E1', 'B2', 'C2', 'E2']) {
    assert.ok(finite(nv[k]), `09 缺电极键或非有限值：${k}=${String(nv[k])}`);
  }
});

test('01/08 输出 nodeVoltages 对象存在，无 NaN/Inf 泄漏', () => {
  const forCourse = (course: '01' | '08', input: BenchInput) => {
    const out = solveCourse(input);
    assert.ok(out.nodeVoltages, `${course} nodeVoltages 应为对象`);
    for (const v of Object.values(out.nodeVoltages!)) {
      assert.ok(finite(v), `${course} 出现非有限电压：${String(v)}`);
    }
  };
  forCourse('01', makeInput('01', {
    genOn: true, vpp: 0.5, frequency: 1000,
    leads: { genTip: 'KIT.SIG', genGnd: 'GND.1', ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2' },
    caseSettings: { power: false, courseId: '01' },
  }));
  forCourse('08', makeInput('08', {
    psuOn: true, negOn: true, genOn: false,
    patches: [['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']],
    caseSettings: { dc1: 0, dc2: 0, chip: true, courseId: '08' },
  }));
});
