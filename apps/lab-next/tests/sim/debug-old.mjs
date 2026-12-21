/**
 * debug-old.mjs — 旧版基线对照脚本（非 node --test 用例）。
 * 直接驱动旧 lab3d vendor 内核 + analog-network/real-case-circuit，输出基线读数，
 * 供新 TS 求解器回归比对。运行：node apps/lab-next/tests/sim/debug-old.mjs
 */
import fs from 'node:fs';
import CircuitLab from '../../../lab3d/vendor/circuit.js';
import { analogCaseData, opAmpConfigurations } from '../../../lab3d/game/analog-case-data.js';
import { analogNetwork } from '../../../lab3d/game/analog-network.js';
import { solveCase } from '../../../lab3d/game/real-case-circuit.js';

const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const geometry = read('../../../lab3d/game/assets/analog-v2/geometry.json');
const kit = read('../../../lab3d/game/assets/real-case/kits/08.json');
const panel = analogCaseData('08', geometry, kit);
const settings = { power: true, bias: .5, balance: 0, tail: 'resistor', feedback: .5, dc1: .2, dc2: .1, rotary: {}, chip: true };
const common = { waveform: 'sine', frequency: 1000, vpp: .05, voltage: 12, dmmMode: 'V' };
const patches = [...([['SUP.+12','KIT.VCC'],['SUP.-12','KIT.VEE']]), ...opAmpConfigurations.difference];
const state = { genOn: false, leads: { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' } };
const net = analogNetwork(panel, kit, { ...common, ...state }, patches, settings);
const res = solveCase(net, CircuitLab);
console.log('OLD dmm', res.dmm, 'fault', res.fault);

// 09 base / other
const kit09 = read('../../../lab3d/game/assets/real-case/kits/09.json');
const panel09 = analogCaseData('09', geometry, kit09);
const state09 = { leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' } };
function run09(patches09, label) {
  const n = analogNetwork(panel09, kit09, { ...common, ...state09 }, patches09, settings);
  const r = solveCase(n, CircuitLab);
  console.log(label, 'osc', r.oscillating, 'freq', r.scope.frequency, 'R:', n.elements.filter(e => e.type === 'R').map(e => `${e.a}-${e.b}:${e.value}`).join(','));
}
run09([['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B']], 'base09');
run09([['SUP.+12', 'KIT.VCC'], ['KIT.A', 'KIT.B'], ['KIT.Ra', 'KIT.C'], ['KIT.Rb', 'KIT.SER']], 'other09');
