import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCourse } from '../../src/sim/index.ts';
import { makeInput } from './helpers.ts';
import type { Lead, Patch } from '../../src/types';

const lead = (id: string, terminal: string, train: string, color: Lead['color']): Lead => ({
  id, color, kind: color === 'red' ? 'banana-red' : color === 'blue' ? 'banana-blue' : 'banana-black',
  a: { device: 'psu', terminal }, b: { device: 'trainer', terminal: train },
});
const toPatch = (l: Lead): Patch => ({ id: l.id, from: l.a, to: l.b, kind: 'lead' });

test('02 autoDemo PSU 引线：powered=true 且 VCE/VBE 合格', () => {
  const input = makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05,
    caseSettings: { bias: 0.5, courseId: '02' },
    chips: [{ chipId: 'V1', phase: 'seated', seatId: 'V1' }],
  });
  const ls = [lead('p1', '+', 'J266.48', 'red'), lead('g1', 'GND', 'J103.232', 'black')];
  input.leads = ls; input.patches = ls.map(toPatch);
  const out = solveCourse(input);
  const B = out.nodeVoltages.B, C = out.nodeVoltages.C, E = out.nodeVoltages.E;
  console.log('02 powered', out.powered, 'B/C/E', B?.toFixed(3), C?.toFixed(3), E?.toFixed(3), 'VCE', (C - E).toFixed(3), 'VBE', (B - E).toFixed(3));
  assert.equal(out.powered, true);
  assert.ok(C - E >= 5.5 && C - E <= 6.5 && B - E >= 0.55 && B - E <= 0.75);
});

test('08 芯片状态：未上电 seated ok=true；reversed/misaligned 正确；±12V 后双电源上电', () => {
  const mk = (phase: 'seated' | 'reversed' | 'misaligned', power: boolean) => {
    const input = makeInput('08', {
      psuOn: power, negOn: power, voltage: 12, negativeVoltage: 12,
      caseSettings: { courseId: '08' },
    });
    input.chips = [{ chipId: 'uA741', seatId: 'UQ', phase }];
    if (power) {
      const ls = [lead('p', '+', 'J478.571', 'red'), lead('g', 'GND', 'J366.758', 'black'), lead('n', '−', 'J552.648', 'blue')];
      input.leads = ls; input.patches = ls.map(toPatch);
    }
    return solveCourse(input);
  };
  const off = mk('seated', false);
  console.log('08 seated off', JSON.stringify(off.chipStatus));
  assert.equal(off.chipStatus.UQ.ok, true);
  assert.equal(off.chipStatus.UQ.code, null);
  const rev = mk('reversed', false);
  console.log('08 rev', JSON.stringify(rev.chipStatus));
  assert.equal(rev.chipStatus.UQ.code, 'chip_reversed');
  const mis = mk('misaligned', false);
  console.log('08 mis', JSON.stringify(mis.chipStatus));
  assert.equal(mis.chipStatus.UQ.code, 'chip_misaligned');
  const on = mk('seated', true);
  console.log('08 on powered', on.powered, on.negativePowered, JSON.stringify(on.chipStatus));
  assert.equal(on.powered, true);
  assert.equal(on.negativePowered, true);
  assert.equal(on.chipStatus.UQ.ok, true);
});
