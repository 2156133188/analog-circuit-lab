// Physics regression + SPICE netlist translator verification for the P1 spike.
// Run: node tools/ngspice-spike/test-physics-fixes.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import CircuitLab from '../../apps/lab3d/vendor/circuit.js';
import {analogCaseData, supplies, opAmpConfigurations} from '../../apps/lab3d/game/analog-case-data.js';
import {analogNetwork} from '../../apps/lab3d/game/analog-network.js';
import {solveCase, emptyReading, dmmTestConfig} from '../../apps/lab3d/game/real-case-circuit.js';
import {metrics05, kcmr05, createAnalogCourseGuide} from '../../apps/lab3d/game/analog-course-guide.js';
import {reportAnswerFor} from '../../apps/lab3d/game/report-answers.js';
import {elementsToSpice, translateNetlist} from './netlist-translator.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
const geometry = read('../../apps/lab3d/game/assets/analog-v2/geometry.json');
const settings = {power: true, bias: .5, balance: 0, tail: 'resistor', feedback: .5, dc1: .2, dc2: .1, rotary: {'POT.100K': .5}, chip: true};
const common = {waveform: 'sine', frequency: 1000, vpp: .05, voltage: 12, dmmMode: 'V'};
function buildNet(course, state, patches = [], overrides = {}) {
  const kit = read(`../../apps/lab3d/game/assets/real-case/kits/${course}.json`);
  const panel = analogCaseData(course, geometry, kit);
  const merged = {...common, ...state, leads: state.leads ?? {}};
  return {kit, panel, net: analogNetwork(panel, kit, merged, patches, {...settings, ...overrides})};
}
const rms = values => {
  if (!values?.length) return null;
  const s = values.slice(0, -1);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / s.length);
};
let passed = 0;
const ok = (condition, label, detail = '') => {
  assert.ok(condition, label + (detail ? ' :: ' + detail : ''));
  passed++;
  if (detail) console.log('  PASS', label, '—', detail);
};

console.log('=== A. solver convergence / gmin / transient ===');
{
  // A real inconsistent circuit: two ideal voltage sources driving the same node.
  const bad = new CircuitLab.Simulator({elements: [
    {type: 'V', a: 'a', b: 'gnd', value: 5},
    {type: 'V', a: 'a', b: 'gnd', value: 10},
  ]});
  const r = bad.dc();
  ok(r.ok === false && r.converged === false, 'DC inconsistent circuit reports ok=false', `finalGmin=${r.finalGmin} residual=${r.maxResidual}`);

  // If Newton only converges while artificial gmin is still large, dc() must not claim success.
  const sim = new CircuitLab.Simulator({elements: [{type: 'V', a: 'a', b: 'gnd', value: 1}, {type: 'R', a: 'a', b: 'gnd', value: 1000}]});
  const origNewton = sim._newton;
  sim._newton = function (v0, mode, h, t, gmin) {
    if (gmin !== 1e-3) return null;
    return origNewton.call(this, v0, mode, h, t, gmin);
  };
  const leaky = sim.dc();
  ok(leaky.ok === false && leaky.converged === false && leaky.v instanceof Float64Array &&
      leaky.finalGmin === 1e-3 && Number.isFinite(leaky.maxResidual),
    'large-gmin-only convergence is flagged honestly',
    `ok=${leaky.ok} gmin=${leaky.finalGmin} residual=${leaky.maxResidual.toExponential(2)}`);

  // Permanent base leak 1e-12 S: a 1 GΩ + 1 GΩ divider must stay within 0.5 %.
  const divider = new CircuitLab.Simulator({elements: [
    {type: 'V', a: 'top', b: 'gnd', value: 1},
    {type: 'R', a: 'top', b: 'mid', value: 1e9},
    {type: 'R', a: 'mid', b: 'gnd', value: 1e9},
  ]});
  const d = divider.dc();
  const vmid = divider.vAt(d.v, 'mid');
  ok(d.ok && Math.abs(vmid - 0.5) < 0.003, 'base leak does not distort 1 GΩ divider', `Vmid=${vmid.toFixed(6)} V`);

  // transient() accepts an existing DC solution and must not call dc() again.
  const sim2 = new CircuitLab.Simulator({elements: [{type: 'V', a: 'a', b: 'gnd', value: 1}, {type: 'R', a: 'a', b: 'gnd', value: 1000}]});
  const dc = sim2.dc();
  let dcCalls = 0;
  const realDc = sim2.dc.bind(sim2);
  sim2.dc = () => { dcCalls++; return realDc(); };
  const tr = sim2.transient({dc, h: 1e-5, tstop: 1e-4, nodes: ['a']});
  ok(tr.ok && tr.converged === true && dcCalls === 0 && Math.abs(tr.waves.a[tr.steps] - 1) < 1e-6,
    'transient accepts preset DC and stays converged', `dcCalls=${dcCalls} endpoint=${tr.waves.a[tr.steps].toFixed(6)}`);

  // Persistent transient failure must report converged=false/failedAt and keep converged prefix only.
  const sim3 = new CircuitLab.Simulator({elements: [{type: 'V', a: 'a', b: 'gnd', value: 1}, {type: 'R', a: 'a', b: 'gnd', value: 1000}]});
  const dc3 = sim3.dc();
  sim3._build = () => ({A: new Float64Array(sim3.n * sim3.n), z: new Float64Array(sim3.n)});
  const trBad = sim3.transient({dc: dc3, h: 1e-5, tstop: 1e-4, nodes: ['a']});
  ok(trBad.ok === false && trBad.converged === false && trBad.failedAt === 1e-5 && trBad.t.length === 1,
    'transient failure is honest and does not write blown-up point',
    `failedAt=${trBad.failedAt} keptSamples=${trBad.t.length}`);
}

console.log('=== B. DMM Ω / DIODE input impedance & compliance ===');
{
  const {net: net01} = buildNet('01', {dmmMode: 'DIODE', leads: {dmmRed: 'KIT.A', dmmBlack: 'KIT.B'}}, [], {power: false});
  const fwd = solveCase(net01, CircuitLab);
  ok(Math.abs(fwd.dmm - 0.652) < 0.01, '01 diode forward ~0.652 V', `${fwd.dmm.toFixed(4)} V`);
  const {net: revNet} = buildNet('01', {dmmMode: 'DIODE', leads: {dmmRed: 'KIT.B', dmmBlack: 'KIT.A'}}, [], {power: false});
  const rev = solveCase(revNet, CircuitLab);
  ok(rev.dmm === 'OL', '01 diode reverse OL', String(rev.dmm));
  const {net: openNet} = buildNet('01', {dmmMode: 'DIODE', leads: {dmmRed: 'KIT.1', dmmBlack: 'KIT.3'}}, [], {power: false});
  const open = solveCase(openNet, CircuitLab);
  ok(open.dmm === 'OL', '01 diode open OL', String(open.dmm));

  const {net: ohmOpenNet} = buildNet('01', {dmmMode: 'OHM', dmmRange: 2e6,
    leads: {dmmRed: 'KIT.A', dmmBlack: 'KIT.1'}}, [], {power: false});
  const ohmOpen = solveCase(ohmOpenNet, CircuitLab);
  ok(ohmOpen.dmm === 'OL', 'ohmmeter open circuit returns OL', String(ohmOpen.dmm));

  const test = dmmTestConfig({dmmMode: 'OHM', dmmRange: 2e6});
  const synthetic = (extraElements) => ({
    elements: [{type: 'I', a: 'black', b: 'red', value: test.current, compliance: test.compliance}, ...extraElements],
    lead: {dmmRed: 'red', dmmBlack: 'black'}, observed: {}, reading: emptyReading(),
    frequency: 1000, diodeTest: false, resistanceTest: true, dmmTest: test,
  });
  const oneMeg = solveCase(synthetic([{type: 'R', a: 'red', b: 'black', value: 1e6}]), CircuitLab);
  const err = Math.abs(oneMeg.dmm - 1e6) / 1e6;
  ok(Number.isFinite(oneMeg.dmm) && err < 0.01, '1 MΩ measurement error < 1%', `${oneMeg.dmm.toFixed(2)} Ω, err=${(err * 100).toFixed(3)}%`);
  const synthOpen = solveCase(synthetic([]), CircuitLab);
  ok(synthOpen.dmm === 'OL', 'synthetic open ohmmeter OL', String(synthOpen.dmm));

  // 200 Ω range: display over-range threshold must follow the selected range,
  // not the solver compliance/current ceiling.
  const test200 = dmmTestConfig({dmmMode: 'OHM', dmmRange: 200});
  const synthetic200 = extraElements => ({
    elements: [{type: 'I', a: 'black', b: 'red', value: test200.current, compliance: test200.compliance}, ...extraElements],
    lead: {dmmRed: 'red', dmmBlack: 'black'}, observed: {}, reading: emptyReading(),
    frequency: 1000, diodeTest: false, resistanceTest: true, dmmTest: test200,
  });
  const r100 = solveCase(synthetic200([{type: 'R', a: 'red', b: 'black', value: 100}]), CircuitLab);
  ok(Number.isFinite(r100.dmm) && Math.abs(r100.dmm - 100) < 0.5, '200 Ω range measures 100 Ω accurately', `${r100.dmm.toFixed(2)} Ω`);
  const r190 = solveCase(synthetic200([{type: 'R', a: 'red', b: 'black', value: 190}]), CircuitLab);
  ok(Number.isFinite(r190.dmm) && Math.abs(r190.dmm - 190) < 0.5, '200 Ω range measures 190 Ω accurately', `${r190.dmm.toFixed(2)} Ω`);
  const r250 = solveCase(synthetic200([{type: 'R', a: 'red', b: 'black', value: 250}]), CircuitLab);
  ok(r250.dmm === 'OL', '200 Ω range returns OL above 200 Ω', String(r250.dmm));
  const r1k = solveCase(synthetic200([{type: 'R', a: 'red', b: 'black', value: 1000}]), CircuitLab);
  ok(r1k.dmm === 'OL', '200 Ω range returns OL for 1 kΩ', String(r1k.dmm));

  // 09 feedback resistor R_F + R_P = 1000 + 0.2*10000 = 3000 Ω (feedback=.8, power off).
  const {net: net09} = buildNet('09', {dmmMode: 'OHM', dmmRange: 20000, genOn: false, psuOn: false,
    leads: {dmmRed: 'KIT.C', dmmBlack: 'KIT.E1'}}, supplies['09'], {power: false, feedback: .8});
  const r09 = solveCase(net09, CircuitLab);
  ok(Number.isFinite(r09.dmm) && Math.abs(r09.dmm - 2999.1) < 3, '09 R_F + R_P accurate (~2999–3000 Ω)',
    `${r09.dmm.toFixed(2)} Ω`);
}

console.log('=== C. 05 CMRR / measured-input / synchronous difference ===');
const run05 = (mode, tail) => {
  const differential = mode === 'diff';
  const leads = differential
    ? {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'KIT.B', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'}
    : {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'};
  const patches = differential ? [...supplies['05']] : [...supplies['05'], ['KIT.A', 'KIT.B']];
  const vpp = differential ? .05 * 2 * Math.SQRT2 : 2 * Math.SQRT2;
  const {net} = buildNet('05', {genOn: true, vpp, leads}, patches, {tail});
  const r = solveCase(net, CircuitLab);
  const ch1 = r.scope.ch1, ch2 = r.scope.ch2;
  const diff = ch1 && ch2 ? ch1.map((v, i) => v - ch2[i]) : null;
  return {r, row: [rms(ch1), rms(ch2), rms(diff), r.inputRms]};
};
const fiveResDiff = run05('diff', 'resistor');
const fiveResCm = run05('cm', 'resistor');
const fiveCurDiff = run05('diff', 'current');
const fiveCurCm = run05('cm', 'current');
const captures05 = {
  'measure:7': fiveResDiff.row, 'measure:8': fiveResCm.row,
  'measure:9': fiveCurDiff.row, 'measure:10': fiveCurCm.row,
};
{
  const [u1, u2, ud, ui] = fiveResCm.row;
  const [d1, d2, dd, dui] = fiveResDiff.row;
  ok(u1 > 0.3 && Math.abs(ud) < 1e-6 && ui > 0.5, 'common-mode double-ended Vout1−Vout2 is ~0, not RMS sum',
    `u1=${u1.toFixed(4)} u2=${u2.toFixed(4)} diff=${ud.toExponential(2)} scalarSum=${(u1 + u2).toFixed(4)}`);
  const md = metrics05(fiveResDiff.row, .05, false);
  const mc = metrics05(fiveResCm.row, 1, true);
  ok(Math.abs(md.ui - dui) < 1e-12 && Math.abs(mc.ui - ui) < 1e-12,
    'gain denominator uses measured input RMS, not nominal 1 Vrms',
    `Ui_diff=${dui.toFixed(6)} Vrms (nominal .05), Ui_cm=${ui.toFixed(6)} Vrms (nominal 1)`);
  ok(Math.abs(md.a1 - d1 / dui) < 1e-9 && Math.abs(mc.a1 - u1 / ui) < 1e-9,
    'A1/A2/A use measured RMS denominators', `Ad1=${md.a1.toFixed(2)} Ac1=${mc.a1.toFixed(4)}`);
  const k = kcmr05(md, mc);
  const expectedSingle = Math.sqrt(Math.abs((md.a1 / mc.a1) * (md.a2 / mc.a2)));
  ok(Number.isFinite(k.value) && Math.abs(k.value - expectedSingle) / expectedSingle < 1e-9,
    'KCMR falls back to single-ended ratio when double-ended Ac is below resolution',
    `KCMR=${k.value.toFixed(2)} (double-ended=${k.double.toExponential(2)})`);
  const kc = kcmr05(metrics05(fiveCurDiff.row, .05, false), metrics05(fiveCurCm.row, 1, true));
  ok(kc.value > k.value * 10, 'current-source tail CMRR >> resistor tail', `${kc.value.toFixed(1)} vs ${k.value.toFixed(2)}`);

  // report-answers must agree with the scoring guide for table 5-2.
  const answer = reportAnswerFor({courseId: '05', step: {}, captures: captures05});
  const entries = answer.entries ?? [];
  const values = {};
  for (const entry of entries) if (entry.page === 1 && entry.field >= 10 && entry.field <= 41) values['1:' + entry.field] = entry.value;
  const guide = createAnalogCourseGuide({id: '05', mode: 'case'});
  const scored = guide.score({captures: captures05, values});
  const tableErrors = scored.errors.filter(error => String(error.label).includes('表 5-2'));
  ok(tableErrors.length === 0, 'report-answers fills table 5-2 consistently with scorer',
    `filled=${Object.keys(values).length} tableErrors=${tableErrors.length}` +
    (tableErrors.length ? ' :: ' + JSON.stringify(tableErrors.slice(0, 3)) : ''));
  const uiCells = [10, 11, 12, 13].map(field => values['1:' + field]);
  ok(Math.abs(Number(uiCells[0]) - fiveResDiff.row[3] * 1000) < 0.1 && Number(uiCells[1]) > 800,
    'report Ui cells store measured mV, not nominal 50/1000', uiCells.join(' / '));
  const uoCommon = Number(values['1:23']) === 0 ? 0 : Number(values['1:23']);
  ok(Math.abs(uoCommon) < 1e-6, 'report common-mode Uo cell is synchronous difference (~0)',
    `1:22 diff=${values['1:22']}, 1:23 common=${values['1:23']}`);
}

// Real experiment order: diff (0/2) is captured before common (1/3). KCMR cells
// 38/40 must be filled when the common-mode capture of each tail arrives.
{
  const guide = createAnalogCourseGuide({id: '05', mode: 'case'});
  const captures = {}, values = {};
  // Table 5-1 static captures (measure:0..6) precede table 5-2 in the real flow.
  for (let i = 0; i < 7; i++) captures['measure:' + i] = [0];
  const results = [fiveResDiff.r, fiveResCm.r, fiveCurDiff.r, fiveCurCm.r];
  const tails = ['resistor', 'resistor', 'current', 'current'];
  const modes = ['diff', 'cm', 'diff', 'cm'];
  const keyOf = ([a, b]) => [a, b].sort().join('/');
  for (let config = 0; config < 4; config++) {
    const tail = tails[config], mode = modes[config];
    const inputRms = mode === 'diff' ? .05 : 1;
    const leads = mode === 'diff'
      ? {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'KIT.B', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'}
      : {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'};
    const recipePatches = mode === 'cm' ? [['KIT.A', 'KIT.B']] : [];
    const setupKeys = new Set([...supplies['05'], ...recipePatches].map(keyOf));
    const state = {waveform: 'sine', frequency: 1000, vpp: inputRms * 2 * Math.SQRT2,
      genOn: true, ch1On: true, ch2On: true, scopeRunning: true, leads};
    const data = {
      taken: true, submitted: false, skipped: new Set(),
      state, caseSettings: {tail, chip: true}, casePower: true,
      terminal: id => id, portLabel: id => id,
      patchConnected: (a, b) => setupKeys.has(keyOf([a, b])),
      equivalent: (a, b) => a === b,
      result: results[config], held: null, captures, values,
    };
    const step = guide.getStep(data);
    assert.equal(step.action, 'capture', `config ${config} expected capture step, got ${step.id} (${step.title})`);
    assert.equal(step.key, 'measure:' + (7 + config));
    captures[step.key] = [...step.reading];
    for (const {page, field, value} of step.record ?? []) values[page + ':' + field] = String(value);
  }
  ok(values['1:38'] !== undefined && Number.isFinite(Number(values['1:38'])),
    '05 sequential capture/record fills KCMR cell 38', `1:38=${values['1:38']}`);
  ok(values['1:40'] !== undefined && Number.isFinite(Number(values['1:40'])),
    '05 sequential capture/record fills KCMR cell 40', `1:40=${values['1:40']}`);
  const scored = guide.score({captures, values});
  const tableErrors = scored.errors.filter(error => String(error.label).includes('表 5-2'));
  ok(tableErrors.length === 0, '05 sequential capture/record table 5-2 scores clean',
    `tableErrors=${tableErrors.length}` + (tableErrors.length ? ' :: ' + JSON.stringify(tableErrors.slice(0, 3)) : ''));
}

console.log('=== D. 09 closed-loop solve: single DC call + repeatability + timing ===');
{
  const state09 = {leads: {ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND'}};
  let dcCalls = 0;
  class CountingSimulator extends CircuitLab.Simulator {
    dc(...args) { dcCalls++; return super.dc(...args); }
  }
  const lib = {...CircuitLab, Simulator: CountingSimulator};
  const {net} = buildNet('09', state09, [...supplies['09'], ['KIT.A', 'KIT.B']], {power: true});
  const t0 = performance.now();
  const first = solveCase(net, lib);
  const elapsed = performance.now() - t0;
  const {net: net2} = buildNet('09', state09, [...supplies['09'], ['KIT.A', 'KIT.B']], {power: true});
  const second = solveCase(net2, CircuitLab);
  ok(first.fault === null && first.oscillating === true && first.scope.vpp1 > 1, '09 closed loop oscillates',
    `f=${first.scope.frequency.toFixed(1)} Hz Vpp=${first.scope.vpp1.toFixed(3)} V`);
  ok(dcCalls === 1, 'solveCase invokes simulator.dc() only once (transient reuses DC)', `dcCalls=${dcCalls}, solve=${elapsed.toFixed(0)} ms`);
  ok(Math.abs(first.scope.frequency - second.scope.frequency) < 1e-6 && Math.abs(first.scope.vpp1 - second.scope.vpp1) < 1e-6,
    '09 readings are repeatable', `${second.scope.frequency.toFixed(2)} Hz / ${second.scope.vpp1.toFixed(3)} Vpp`);
  ok(elapsed < 15000, '09 solve time sane', `${elapsed.toFixed(0)} ms`);
}

console.log('=== E. SPICE netlist translator over 01/02/05/08(6)/09 ===');
const nets = [];
{
  const {net: n01} = buildNet('01', {genOn: true, vpp: 2.263,
    leads: {genTip: 'KIT.SIG', genGnd: 'GND.1', ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2', meterTip: 'SIGNAL.METER', meterGnd: 'GND.3'}},
    [], {power: false});
  nets.push({name: '01', net: n01, analysis: 'tran', options: {tstop: .005, tstep: 2e-6}});
  const {net: n02} = buildNet('02', {genOn: true,
    leads: {genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3'}},
    supplies['02']);
  nets.push({name: '02', net: n02, analysis: 'tran', options: {tstop: .004, tstep: 2e-6}});
  const diffLeads = {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'KIT.B', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'};
  const {net: n05diff} = buildNet('05', {genOn: true, vpp: .05 * 2 * Math.SQRT2, leads: diffLeads}, supplies['05'], {tail: 'resistor'});
  nets.push({name: '05-diff-res', net: n05diff, analysis: 'tran', options: {tstop: .004, tstep: 2e-6}});
  const {net: n05cm} = buildNet('05', {genOn: true, vpp: 2 * Math.SQRT2,
    leads: {ch1Gnd: 'GND.2', ch2Gnd: 'GND.3', genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch2Tip: 'KIT.Uo2'}},
    [...supplies['05'], ['KIT.A', 'KIT.B']], {tail: 'current'});
  nets.push({name: '05-cm-cur', net: n05cm, analysis: 'tran', options: {tstop: .004, tstep: 2e-6}});
  for (const [mode, pairs] of Object.entries(opAmpConfigurations)) {
    const ac = ['integral', 'differential'].includes(mode);
    const {net} = buildNet('08', {genOn: ac, waveform: mode === 'integral' ? 'square' : 'sine', frequency: 100,
      leads: ac ? {genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3'}
        : {dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND'}}, [...supplies['08'], ...pairs], {chip: true});
    nets.push({name: '08-' + mode, net, analysis: 'tran', options: {tstop: .04, tstep: 1e-4}});
  }
  const {net: n09} = buildNet('09', {leads: {ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND'}},
    [...supplies['09'], ['KIT.A', 'KIT.B']], {power: true});
  nets.push({name: '09-loop', net: n09, analysis: 'tran', options: {tstop: .02, tstep: 1e-5}});
}

function validateNetlist(entry, translated) {
  const {net, name, analysis} = entry;
  const text = translated.netlist;
  assert.ok(text.startsWith('* '), name + ': title line');
  assert.ok(text.trimEnd().endsWith('.end'), name + ': .end');
  const lines = text.split(/\r?\n/);
  // Node map safety & bidirectional uniqueness (ground may collapse several aliases).
  const nonGround = [], seenUpper = new Set();
  for (const [raw, spice] of Object.entries(translated.nodeMap)) {
    if (spice === '0') continue;
    assert.match(spice, /^[A-Za-z_][A-Za-z0-9_]*$/, name + ': unsafe node ' + raw + ' -> ' + spice);
    const up = spice.toUpperCase();
    assert.ok(!seenUpper.has(up), name + ': case-insensitive collision ' + spice);
    seenUpper.add(up);
    nonGround.push(spice);
  }
  for (const [spice, raw] of Object.entries(translated.reverseNodeMap)) {
    if (spice === '0') continue;
    assert.equal(translated.nodeMap[raw], spice, name + ': reverse map mismatch ' + spice);
  }
  // Original unsafe node names must not leak into the SPICE text.
  const rawNodes = new Set();
  for (const e of net.elements) for (const key of ['a', 'b', 'c', 'e', 'p', 'n', 'out', 'w']) if (e[key] != null) rawNodes.add(String(e[key]));
  const tokens = new Set(text.split(/[\s(),=]+/));
  for (const raw of rawNodes) {
    // Numeric-only names collide with value tokens; the node map assertion already covers them.
    const unsafeChars = /[^A-Za-z0-9_]/.test(raw);
    if (!unsafeChars || raw === 'gnd' || raw === '0') continue;
    assert.ok(!tokens.has(raw), name + ': raw node leaked: ' + raw);
  }
  // Device line sanity + model/subckt references.
  const models = new Set(), subckts = new Set();
  for (const line of lines) {
    const s = line.trim();
    let m;
    if ((m = s.match(/^\.model\s+(\S+)/i))) models.add(m[1]);
    if ((m = s.match(/^\.subckt\s+(\S+)/i))) subckts.add(m[1]);
  }
  let inSubckt = false;
  const deviceCounts = {};
  for (const line of lines) {
    const s = line.trim();
    if (!s || s.startsWith('*')) continue;
    if (/^\.subckt\b/i.test(s)) { inSubckt = true; continue; }
    if (/^\.ends\b/i.test(s)) { inSubckt = false; continue; }
    if (inSubckt) continue;
    if (s.startsWith('.')) continue;
    assert.match(s, /^[A-Za-z][A-Za-z0-9_]*\s+/, name + ': malformed device line: ' + s);
    const parts = s.split(/\s+/);
    assert.ok(!s.includes('NaN') && !s.includes('undefined'), name + ': NaN/undefined in line: ' + s);
    const prefix = parts[0][0].toUpperCase();
    deviceCounts[prefix] = (deviceCounts[prefix] || 0) + 1;
    if (prefix === 'Q') assert.ok(models.has(parts[4]), name + ': Q model missing: ' + s);
    if (prefix === 'D') assert.ok(models.has(parts[3]), name + ': D model missing: ' + s);
    if (prefix === 'X') assert.ok(subckts.has(parts[parts.length - 1]) || /^uA741$/i.test(parts[parts.length - 1]), name + ': X subckt missing: ' + s);
  }
  if (analysis === 'tran') assert.ok(lines.some(l => /^\.tran\s+/.test(l)), name + ': .tran');
  if (analysis === 'ac') assert.ok(lines.some(l => /^\.ac\s+dec\s+/.test(l)), name + ': .ac');
  if (analysis === 'op') assert.ok(lines.some(l => /^\.op\s*$/.test(l)), name + ': .op');
  // POT expansion: each potentiometer produces two R lines.
  const potCount = net.elements.filter(e => e.type === 'POT').length;
  const rawR = net.elements.filter(e => e.type === 'R').length;
  const swCount = net.elements.filter(e => e.type === 'SW').length;
  assert.ok((deviceCounts.R || 0) >= rawR + potCount * 2 + swCount, name + ': POT/SW resistor expansion');
  if (name === '09-loop') {
    assert.ok(lines.some(l => /^C\d+\s+\S+\s+\S+\s+\S+\s+IC=0\.02$/.test(l)),
      '09-loop: Wien kick capacitor IC=0.02 missing');
    assert.ok(!lines.some(l => /^\.ic\s+V\([^)]*,[^)]*\)=0\.02/.test(l)),
      '09-loop: differential .ic syntax should not be used for capacitor kick');
    assert.ok(lines.some(l => /^\.tran\s+.*\buic\b/.test(l)), '09-loop: .tran uic missing');
  }
  if (name === '08-integral') {
    assert.ok(lines.some(l => /^\.ic\s+V\(/.test(l)), '08-integral: integrator .ic missing');
  }
  return {deviceCounts, models: models.size, subckts: subckts.size};
}

const translatedByName = new Map();
for (const entry of nets) {
  const translated = translateNetlist(entry.net, {analysis: entry.analysis, course: entry.name, ...entry.options});
  translatedByName.set(entry.name, translated);
  const info = validateNetlist(entry, translated);
  console.log(`  ${entry.name.padEnd(18)} ${entry.analysis.padEnd(4)} elements=${String(entry.net.elements.length).padStart(2)} ` +
    `dev=${JSON.stringify(info.deviceCounts)} nodes=${Object.keys(translated.nodeMap).length} models=${info.models} subckts=${info.subckts} ` +
    `ic=${translated.ic.length} warnings=${translated.warnings.length}`);
}
passed += nets.length;

// All three analyses must generate valid directives.
for (const [course, state, patches, overrides] of [
  ['01', {genOn: true, leads: {genTip: 'KIT.SIG', genGnd: 'GND.1'}}, [], {power: false}],
  ['02', {genOn: true, leads: {genTip: 'KIT.S', genGnd: 'GND.1'}}, supplies['02'], {}],
  ['05', {genOn: true, leads: {genTip: 'KIT.A', genGnd: 'KIT.B'}}, supplies['05'], {}],
  ['08', {dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND'}, [...supplies['08'], ...opAmpConfigurations.inverting], {chip: true}],
  ['09', {leads: {ch1Tip: 'KIT.C', ch1Gnd: 'GND.3'}}, [...supplies['09'], ['KIT.A', 'KIT.B']], {power: true}],
]) {
  const {net} = buildNet(course, state, patches, overrides);
  for (const analysis of ['op', 'ac', 'tran']) {
    const t = translateNetlist(net, {analysis, course: course + '-' + analysis, tstop: .01, tstep: 1e-4});
    assert.match(t.netlist, analysis === 'op' ? /^\.op$/m : analysis === 'ac' ? /^\.ac dec /m : /^\.tran /m, course + ' ' + analysis);
    assert.ok(t.netlist.trimEnd().endsWith('.end'));
  }
}
passed++;

// VSIN waveform mapping and OA replacement interface.
{
  const {net: net08int} = buildNet('08', {genOn: true, waveform: 'square', frequency: 100,
    leads: {genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3'}},
    [...supplies['08'], ...opAmpConfigurations.integral], {chip: true});
  assert.match(translatedByName.get('08-integral').netlist, /PULSE\(/, 'square -> PULSE');
  const sine = elementsToSpice(net08int, {analysis: 'tran', tstop: .01});
  assert.match(sine, /PULSE\(/);
  const {net: net01} = buildNet('01', {genOn: true, leads: {genTip: 'KIT.SIG', genGnd: 'GND.1'}}, [], {power: false});
  assert.match(elementsToSpice(net01, {analysis: 'tran', tstop: .01}), /SIN\(/);
  const {net: net02} = buildNet('02', {genOn: true, leads: {genTip: 'KIT.S', genGnd: 'GND.1'}}, supplies['02']);
  assert.match(elementsToSpice(net02, {analysis: 'ac'}), /AC /);
  const {net: net08inv} = buildNet('08', {dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND'},
    [...supplies['08'], ...opAmpConfigurations.inverting], {chip: true});
  const uaInclude = translateNetlist(net08inv, {analysis: 'op', oampSubckt: 'uA741', oampInclude: 'models/uA741.lib'});
  assert.match(uaInclude.netlist, /^XOA\d+\s+\S+\s+\S+\s+\S+\s+OA_\d+_VCC\s+OA_\d+_VEE\s+uA741$/m);
  assert.match(uaInclude.netlist, /^\.include "models\/uA741\.lib"$/m);
  assert.ok(!/^\.subckt uA741 /m.test(uaInclude.netlist), 'oampInclude mode should not inline subckt');
  const uaLib = translateNetlist(net08inv, {analysis: 'op', oampSubckt: 'uA741',
    oampLib: '.subckt uA741 out non inv vcc vee\n.ends uA741'});
  assert.match(uaLib.netlist, /^XOA\d+\s+\S+\s+\S+\s+\S+\s+OA_\d+_VCC\s+OA_\d+_VEE\s+uA741$/m);
  assert.match(uaLib.netlist, /^\.subckt uA741 /m);
  assert.ok(!/^\.include /m.test(uaLib.netlist), 'oampLib mode should not emit .include');
  assert.throws(() => translateNetlist(net08inv, {analysis: 'op', oampSubckt: 'uA741',
    oampInclude: 'models/uA741.lib', oampLib: '.subckt uA741 out non inv vcc vee\n.ends uA741'}),
    /mutually exclusive/i, 'oampInclude + oampLib must throw');
  console.log('  OA replacement hook: oampInclude / oampLib / mutual-exclusion verified');
  passed++;

  // Supply nodes passed through options must go through the safe node map.
  const supplyNet = {elements: [
    {type: 'V', a: 'KIT.VCC', b: 'gnd', value: 12},
    {type: 'V', a: 'KIT.VEE', b: 'gnd', value: -12},
    {type: 'OA', p: 'inp', n: 'inn', out: 'out', vcc: 12, vee: -12, A: 1e5, rin: 2e6, vos: 0},
  ]};
  const supplyTr = translateNetlist(supplyNet, {analysis: 'op', oampSubckt: 'uA741',
    oampSupplyNodes: {vcc: 'KIT.VCC', vee: 'KIT.VEE'}});
  assert.equal(supplyTr.nodeMap['KIT.VCC'], 'KIT_VCC');
  assert.equal(supplyTr.nodeMap['KIT.VEE'], 'KIT_VEE');
  assert.match(supplyTr.netlist, /^XOA1\s+out\s+inp\s+inn\s+KIT_VCC\s+KIT_VEE\s+uA741$/m);
  assert.ok(!/^XOA1\s+.*KIT\.VCC/m.test(supplyTr.netlist), 'raw dotted supply node leaked');
  console.log('  OA supply node mapping: KIT.VCC/KIT.VEE -> KIT_VCC/KIT_VEE verified');
  passed++;

  // Non-sine phase: PULSE waves get equivalent TD; triangle emits an explicit warning.
  const phaseNet = wave => ({elements: [{type: 'VSIN', a: 'out', b: 'gnd', freq: 1000, wave, amp: 1, offset: 0, phase: 90}]});
  const sq = translateNetlist(phaseNet('square'), {analysis: 'tran', tstop: .01});
  assert.match(sq.netlist, /PULSE\(1 -1 0\.00075 /, 'square phase 90 -> TD 0.00075');
  const pu = translateNetlist(phaseNet('pulse'), {analysis: 'tran', tstop: .01});
  assert.match(pu.netlist, /PULSE\(1 -1 0\.00075 /, 'pulse phase 90 -> TD 0.00075');
  const ra = translateNetlist(phaseNet('ramp'), {analysis: 'tran', tstop: .01});
  assert.match(ra.netlist, /PULSE\(-1 1 0\.00075 /, 'ramp phase 90 -> TD 0.00075');
  const tri = translateNetlist(phaseNet('triangle'), {analysis: 'tran', tstop: .01});
  assert.ok(tri.warnings.some(w => /triangle phase shift/.test(w)), 'triangle phase warning');
  console.log('  VSIN non-sine phase: square/pulse/ramp TD + triangle warning verified');
  passed++;

  // Sample netlist summary: show the short 01 op netlist and the key 09 tran lines.
  const short = translateNetlist(net01, {analysis: 'op', course: '01'}).netlist.split('\n').slice(0, 12).join('\n');
  console.log('\n  --- sample 01 .op netlist (first 12 lines) ---\n' + short.split('\n').map(l => '  ' + l).join('\n'));
  const loopLines = translatedByName.get('09-loop').netlist.split('\n')
    .filter(l => /^\.(ic|tran|model|subckt|ends)/.test(l) || /\bIC=/.test(l));
  console.log('\n  --- 09 .tran directives/ICs ---\n' + loopLines.map(l => '  ' + l).join('\n'));
}

console.log('=== F. launcher MIME support ===');
{
  const ps = fs.readFileSync(path.join(root, 'apps/lab3d/launch.ps1'), 'utf8');
  const py = fs.readFileSync(path.join(root, 'apps/lab3d/launch.py'), 'utf8');
  ok(/\.wasm'\s*=\s*'application\/wasm'/.test(ps), 'launch.ps1 maps .wasm to application/wasm');
  ok(/\.wasm'?:\s*'application\/wasm'/.test(py), 'launch.py maps .wasm to application/wasm');
}

console.log(`\nALL PHYSICS + TRANSLATOR CHECKS PASSED (${passed} assertions)`);
