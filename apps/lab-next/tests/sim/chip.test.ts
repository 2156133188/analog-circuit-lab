/**
 * chip.test.ts — §6.5 芯片入座状态用例：seated / reversed / misaligned / loose / missing。
 *
 * 仿真后果：
 * - seated：按正确芯片模型计算；
 * - reversed：运放电源脚颠倒 → 输出饱和；晶体管 C/E 颠倒；fault code=chip_reversed；
 * - misaligned：器件不导通；fault code=chip_misaligned；
 * - loose：串联大接触电阻，读数异常；warning code=chip_loose；
 * - missing（tray/inspect/clamped/aligning/returning）：无器件；fault code=chip_missing。
 * 历史别名 inspecting/inserting 由 sim 映射层归一为 inspect/aligning，兼容旧调用。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse } from '../../src/sim/index.ts';
import { makeInput, record, report, printReport, type Row } from './helpers.ts';
import type { ChipInstanceState, ChipPhase } from '../../src/sim/types';

function chip(phase: ChipPhase, chipId = 'UQ'): ChipInstanceState[] {
  return [{ chipId, phase, seatId: 'UQ' }];
}

const INV_PAIRS: [string, string][] = [
  ['KIT.Ui1', 'INR1.A'], ['INR1.B', 'KIT.INV'], ['KIT.INV', 'FB.A'], ['FB.B', 'KIT.Uo'],
  ['KIT.NON', 'MATCH91.A'], ['MATCH91.B', 'KIT.GND'],
];

function row(course: string, item: string, expected: string, actual: string, pass: boolean): Row {
  const r = { course, item, expected, actual, pass };
  record(r);
  return r;
}

function solveOpAmp(phase: ChipPhase) {
  return solveCourse(makeInput('08', {
    psuOn: true, negOn: true,
    patches: [...([['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']] as [string, string][]), ...INV_PAIRS],
    leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
    caseSettings: { dc1: 0.2, dc2: 0.1, chip: true, courseId: '08' },
    chips: chip(phase),
  }));
}

test('08 seated：反相组态输出 ≈-2 V', () => {
  const out = solveOpAmp('seated');
  const actual = out.dmm.value ?? NaN;
  const pass = Math.abs(actual + 2) < 0.08;
  row('08', 'seated 输出', '≈-2 V', actual.toFixed(3), pass);
  assert.ok(pass);
  assert.equal(out.fault, null);
});

test('08 reversed：故障码 chip_reversed，输出饱和/异常', () => {
  const normal = solveOpAmp('seated');
  const out = solveOpAmp('reversed');
  const actual = out.dmm.value;
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  const pass = code === 'chip_reversed' && out.fault?.severity === 'error' && actual !== (normal.dmm.value ?? NaN);
  row('08', 'reversed 故障码', 'chip_reversed', code ?? 'none', code === 'chip_reversed');
  row('08', 'reversed 输出异常', '≠ seated', actual === null ? 'null' : actual.toFixed(3), pass);
  assert.ok(pass);
});

test('08 misaligned：故障码 chip_misaligned，运放不导通', () => {
  const out = solveOpAmp('misaligned');
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  const pass = code === 'chip_misaligned';
  row('08', 'misaligned 故障码', 'chip_misaligned', code ?? 'none', pass);
  assert.ok(pass);
});

test('08 loose：告警 chip_loose，读数被接触电阻衰减', () => {
  const out = solveOpAmp('loose');
  const code = out.warnings?.find((w) => w.code === 'chip_loose')?.code;
  const pass = code === 'chip_loose';
  row('08', 'loose 告警码', 'chip_loose', code ?? 'none', pass);
  assert.ok(pass);
});

test('08 missing（tray）：故障码 chip_missing', () => {
  const out = solveOpAmp('tray');
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  const pass = code === 'chip_missing';
  row('08', 'missing 故障码', 'chip_missing', code ?? 'none', pass);
  assert.ok(pass);
});

test('08 历史别名 inspecting/inserting 兼容为未入座（chip_missing）', () => {
  for (const legacy of ['inspecting', 'inserting']) {
    const out = solveCourse(makeInput('08', {
      psuOn: true, negOn: true,
      patches: [...([['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']] as [string, string][]), ...INV_PAIRS],
      leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
      caseSettings: { dc1: 0.2, dc2: 0.1, chip: true, courseId: '08' },
      chips: [{ chipId: 'UQ', phase: legacy as ChipPhase, seatId: 'UQ' }],
    }));
    const code = out.fault?.code ?? out.warnings?.[0]?.code;
    assert.equal(code, 'chip_missing', `legacy=${legacy}`);
    row('08', `别名 ${legacy}`, 'chip_missing', code ?? 'none', code === 'chip_missing');
  }
});

test('08 Lane3 state 字段优先：state=reversed 时判 chip_reversed', () => {
  const out = solveCourse(makeInput('08', {
    psuOn: true, negOn: true,
    patches: [...([['SUP.+12', 'KIT.VCC'], ['SUP.-12', 'KIT.VEE']] as [string, string][]), ...INV_PAIRS],
    leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' },
    caseSettings: { dc1: 0.2, dc2: 0.1, chip: true, courseId: '08' },
    chips: [{ chipId: 'UQ', phase: 'seated' as ChipPhase, state: 'reversed' as ChipInstanceState['state'], seatId: 'UQ' }],
  }));
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  row('08', 'state=reversed 优先', 'chip_reversed', code ?? 'none', code === 'chip_reversed');
  assert.equal(code, 'chip_reversed');
});

// ---------- 02 晶体管入座状态 ----------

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

test('02 V1 seated：集电极电压 2–12 V', () => {
  const out = solveTransistor('seated');
  const dmm = out.dmm.value ?? NaN;
  const pass = dmm > 2 && dmm < 12;
  row('02', 'V1 seated Q 点', '2–12 V', dmm.toFixed(3), pass);
  assert.ok(pass);
});

test('02 V1 misaligned：故障码 chip_misaligned', () => {
  const out = solveTransistor('misaligned');
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  const pass = code === 'chip_misaligned';
  row('02', 'V1 misaligned 故障码', 'chip_misaligned', code ?? 'none', pass);
  assert.ok(pass);
});

test('02 V1 reversed：故障码 chip_reversed', () => {
  const out = solveTransistor('reversed');
  const code = out.fault?.code ?? out.warnings?.[0]?.code;
  const pass = code === 'chip_reversed';
  row('02', 'V1 reversed 故障码', 'chip_reversed', code ?? 'none', pass);
  assert.ok(pass);
});

test('02 V1 loose：告警 chip_loose', () => {
  const out = solveTransistor('loose');
  const code = out.warnings?.find((w) => w.code === 'chip_loose')?.code;
  const pass = code === 'chip_loose';
  row('02', 'V1 loose 告警码', 'chip_loose', code ?? 'none', pass);
  assert.ok(pass);
});

test('收尾：打印芯片用例对比表', () => {
  printReport();
  const failed = report.filter((r) => !r.pass);
  assert.equal(failed.length, 0, `存在未通过用例：${failed.map((f) => f.item).join(', ')}`);
});
