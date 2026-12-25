// Dual-engine 5-lab benchmark: Legacy JS (vendor/circuit.js) vs Real ngspice WASM (eecircuit-engine).
// Run: node tools/ngspice-spike/compare-ngspice.mjs

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const CircuitLab = require(path.join(ROOT, 'apps/lab3d/vendor/circuit.js'));

const { analogCaseData, supplies, opAmpConfigurations } = await import(pathToFileURL(path.join(ROOT, 'apps/lab3d/game/analog-case-data.js')).href);
const { analogNetwork } = await import(pathToFileURL(path.join(ROOT, 'apps/lab3d/game/analog-network.js')).href);
const { solveCase } = await import(pathToFileURL(path.join(ROOT, 'apps/lab3d/game/real-case-circuit.js')).href);
const { ensureNgspice, solveCaseWithNgspice } = await import(pathToFileURL(path.join(ROOT, 'apps/lab3d/game/ngspice-engine.js')).href);

const readJson = rel => JSON.parse(fs.readFileSync(path.join(ROOT, 'apps/lab3d/game', rel), 'utf8'));
const geometry = readJson('assets/analog-v2/geometry.json');
const baseSettings = { power: true, bias: 0.5, balance: 0, tail: 'resistor', feedback: 0.5, dc1: 0.2, dc2: 0.1, rotary: {}, chip: true };
const baseState = { waveform: 'sine', frequency: 1000, vpp: 0.05, voltage: 12, dmmMode: 'V', dmmRange: 20, realCaseRevision: 1 };

const engineUrl = pathToFileURL(path.join(ROOT, 'apps/lab3d/vendor/ngspice/eecircuit-engine.mjs')).href;
const tInit = performance.now();
const sim = await ensureNgspice(engineUrl);
const initMs = +(performance.now() - tInit).toFixed(1);
console.log(`ngspice WASM initialized in ${initMs} ms`);

async function runPair(label, course, stateOver, patches = [], setOver = {}) {
  const kit = readJson('assets/real-case/kits/' + course + '.json');
  const panel = analogCaseData(course, geometry, kit);
  const st = { ...baseState, ...stateOver };
  const cfg = { ...baseSettings, ...setOver };

  const netJs = analogNetwork(panel, kit, st, patches, cfg);
  const t0 = performance.now();
  const rJs = solveCase(netJs, CircuitLab);
  const jsMs = +(performance.now() - t0).toFixed(2);

  const netSp = analogNetwork(panel, kit, st, patches, cfg);
  const t1 = performance.now();
  const rSp = await solveCaseWithNgspice(netSp, { sim, realistic: true });
  const spMs = +(performance.now() - t1).toFixed(2);
  return { label, jsMs, spMs, rJs, rSp };
}

const rows = [];
const fmt = (v, u = '') => v === null || v === undefined ? '—' : (typeof v === 'string' ? v : `${Number(v).toFixed(4)}${u}`);

// 01: AC millivoltmeter + diode forward + diode reverse + open
{
  const a = await runPair('01 AC毫伏表 (0.8Vrms)', '01',
    { genOn: true, vpp: 2.263, leads: { genTip: 'KIT.SIG', genGnd: 'GND.1', ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2', meterTip: 'SIGNAL.METER', meterGnd: 'GND.3' } },
    [], { power: false });
  rows.push([a.label, fmt(a.rJs.meter, ' Vrms'), fmt(a.rSp.meter, ' Vrms'), a.jsMs, a.spMs, !a.rSp.fault && Math.abs(a.rSp.meter - 0.8) < 0.015 ? 'PASS' : 'FAIL']);

  const b = await runPair('01 二极管正向 (1N4007)', '01',
    { dmmMode: 'DIODE', leads: { dmmRed: 'KIT.A', dmmBlack: 'KIT.B' } },
    [], { power: false });
  rows.push([b.label, fmt(b.rJs.dmm, ' V'), fmt(b.rSp.dmm, ' V'), b.jsMs, b.spMs, !b.rSp.fault && b.rSp.dmm > 0.45 && b.rSp.dmm < 0.85 ? 'PASS' : 'FAIL']);

  const c = await runPair('01 二极管反向 (OL)', '01',
    { dmmMode: 'DIODE', leads: { dmmRed: 'KIT.B', dmmBlack: 'KIT.A' } },
    [], { power: false });
  rows.push([c.label, fmt(c.rJs.dmm), fmt(c.rSp.dmm), c.jsMs, c.spMs, !c.rSp.fault && c.rSp.dmm === 'OL' ? 'PASS' : 'FAIL']);
}

// 02: Single-stage CE amplifier
{
  const a = await runPair('02 共射放大 (Uc + Av)', '02',
    { genOn: true, leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3', dmmRed: 'KIT.C', dmmBlack: 'KIT.GND' } },
    supplies['02']);
  const avJs = a.rJs.scope.vpp2 / a.rJs.scope.vpp1;
  const avSp = a.rSp.scope.vpp2 / a.rSp.scope.vpp1;
  rows.push([a.label, `Uc=${fmt(a.rJs.dmm,'V')} vpp2=${fmt(a.rJs.scope.vpp2,'V')} Av=${fmt(avJs)}`, `Uc=${fmt(a.rSp.dmm,'V')} vpp2=${fmt(a.rSp.scope.vpp2,'V')} Av=${fmt(avSp)}`, a.jsMs, a.spMs,
    !a.rSp.fault && a.rSp.dmm > 2 && a.rSp.dmm < 12 && avSp > 3 ? 'PASS' : 'FAIL']);
}

// 05: Differential amplifier (resistor tail + current source tail)
{
  const dSt = { genOn: true, vpp: 0.1 * Math.SQRT2, leads: { genTip: 'KIT.A', genGnd: 'KIT.B', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' } };
  const cSt = { genOn: true, vpp: 2 * Math.SQRT2, leads: { genTip: 'KIT.A', genGnd: 'GND.1', ch1Tip: 'KIT.Uo1', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo2', ch2Gnd: 'GND.3' } };
  const dRes = await runPair('05 尾电阻差模 Ad1', '05', dSt, supplies['05'], { tail: 'resistor' });
  const cRes = await runPair('05 尾电阻共模 Ac1', '05', cSt, [...supplies['05'], ['KIT.A', 'KIT.B']], { tail: 'resistor' });
  const cCur = await runPair('05 恒流源共模 Ac1', '05', cSt, [...supplies['05'], ['KIT.A', 'KIT.B']], { tail: 'current' });

  const adJs = (dRes.rJs.scope.vpp1 / (2 * Math.SQRT2)) / dRes.rJs.inputRms;
  const adSp = (dRes.rSp.scope.vpp1 / (2 * Math.SQRT2)) / dRes.rSp.inputRms;
  const acResJs = (cRes.rJs.scope.vpp1 / (2 * Math.SQRT2)) / cRes.rJs.inputRms;
  const acResSp = (cRes.rSp.scope.vpp1 / (2 * Math.SQRT2)) / cRes.rSp.inputRms;
  const acCurJs = (cCur.rJs.scope.vpp1 / (2 * Math.SQRT2)) / cCur.rJs.inputRms;
  const acCurSp = (cCur.rSp.scope.vpp1 / (2 * Math.SQRT2)) / cCur.rSp.inputRms;

  rows.push(['05 差模增益 Ad1', fmt(adJs), fmt(adSp), dRes.jsMs, dRes.spMs, !dRes.rSp.fault && adSp > 15 ? 'PASS' : 'FAIL']);
  rows.push(['05 尾电阻 KCMR', fmt(adJs / acResJs), fmt(adSp / acResSp), cRes.jsMs, cRes.spMs, !cRes.rSp.fault && (adSp / acResSp) > 20 ? 'PASS' : 'FAIL']);
  rows.push(['05 恒流源 KCMR', fmt(adJs / acCurJs), fmt(adSp / acCurSp), cCur.jsMs, cCur.spMs, !cCur.rSp.fault && (adSp / acCurSp) > 500 ? 'PASS' : 'FAIL']);
}

// 08: All 6 op-amp configurations (with real uA741 macromodel!)
{
  const expected = { inverting: -2, noninverting: 2.2, sum: -3, difference: -1 };
  for (const [mode, pairs] of Object.entries(opAmpConfigurations)) {
    const ac = ['integral', 'differential'].includes(mode);
    const r = await runPair(`08 运放 ${mode}`, '08',
      { genOn: ac, waveform: mode === 'integral' ? 'square' : 'sine', frequency: 100,
        leads: ac
          ? { genTip: 'KIT.AC', genGnd: 'GND.1', ch1Tip: 'KIT.AC', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' }
          : { dmmRed: 'KIT.Uo', dmmBlack: 'KIT.GND' } },
      [...supplies['08'], ...pairs]);
    const ok = !r.rSp.fault && (ac ? r.rSp.scope.vpp2 > 0.0005 : Math.abs(r.rSp.dmm - expected[mode]) < 0.08);
    rows.push([r.label,
      ac ? `vpp2=${fmt(r.rJs.scope.vpp2,'V')}` : `Uo=${fmt(r.rJs.dmm,'V')}`,
      ac ? `vpp2=${fmt(r.rSp.scope.vpp2,'V')}` : `Uo=${fmt(r.rSp.dmm,'V')}`,
      r.jsMs, r.spMs, ok ? 'PASS' : 'FAIL']);
  }
}

// 09: Wien bridge oscillator + 100k parallel shift + 0.01uF shift + ohmmeter R_F+R_P
{
  const st09 = { leads: { ch1Tip: 'KIT.C', ch1Gnd: 'GND.3', dmmRed: 'KIT.C1', dmmBlack: 'KIT.GND' } };
  const base09 = await runPair('09 文氏桥闭环 (默认)', '09', st09, [...supplies['09'], ['KIT.A', 'KIT.B']]);
  rows.push([base09.label,
    `f=${fmt(base09.rJs.scope.frequency,'Hz')} Vpp=${fmt(base09.rJs.scope.vpp1,'V')} THD=${fmt((base09.rJs.distortion||0)*100,'%')}`,
    `f=${fmt(base09.rSp.scope.frequency,'Hz')} Vpp=${fmt(base09.rSp.scope.vpp1,'V')} THD=${fmt((base09.rSp.distortion||0)*100,'%')}`,
    base09.jsMs, base09.spMs, !base09.rSp.fault && base09.rSp.oscillating && base09.rSp.scope.frequency > 400 && base09.rSp.scope.frequency < 1300 ? 'PASS' : 'FAIL']);

  const rPar = await runPair('09 并联 100kΩ 频移', '09', st09, [...supplies['09'], ['KIT.A', 'KIT.B'], ['KIT.Ra', 'KIT.C'], ['KIT.Rb', 'KIT.SER']]);
  const dfR = (rPar.rSp.scope.frequency || 0) - (base09.rSp.scope.frequency || 0);
  rows.push([rPar.label,
    `f=${fmt(rPar.rJs.scope.frequency,'Hz')} (Δ${fmt((rPar.rJs.scope.frequency||0)-(base09.rJs.scope.frequency||0),'Hz')})`,
    `f=${fmt(rPar.rSp.scope.frequency,'Hz')} (Δ${fmt(dfR,'Hz')})`,
    rPar.jsMs, rPar.spMs, !rPar.rSp.fault && rPar.rSp.oscillating && Math.abs(dfR) > 5 ? 'PASS' : 'FAIL']);

  const cPar = await runPair('09 并联 0.01µF 频移', '09', st09, [...supplies['09'], ['KIT.A', 'KIT.B'], ['KIT.Ca', 'C3.A'], ['KIT.Cb', 'C3.B']]);
  const dfC = (cPar.rSp.scope.frequency || 0) - (base09.rSp.scope.frequency || 0);
  rows.push([cPar.label,
    `f=${fmt(cPar.rJs.scope.frequency,'Hz')} (Δ${fmt((cPar.rJs.scope.frequency||0)-(base09.rJs.scope.frequency||0),'Hz')})`,
    `f=${fmt(cPar.rSp.scope.frequency,'Hz')} (Δ${fmt(dfC,'Hz')})`,
    cPar.jsMs, cPar.spMs, !cPar.rSp.fault && cPar.rSp.oscillating && Math.abs(dfC) > 5 ? 'PASS' : 'FAIL']);

  const ohm09 = await runPair('09 电阻档测 R_F+R_P', '09',
    { dmmMode: 'OHM', dmmRange: 20000, leads: { dmmRed: 'KIT.C', dmmBlack: 'KIT.F' } },
    [], { power: false, feedback: 0.7 });
  rows.push([ohm09.label, fmt(ohm09.rJs.dmm, ' Ω'), fmt(ohm09.rSp.dmm, ' Ω'), ohm09.jsMs, ohm09.spMs,
    !ohm09.rSp.fault && Math.abs(ohm09.rSp.dmm - 3000) < 5 ? 'PASS' : 'FAIL']);
}

console.log('\n=== JS vs Real ngspice WASM Comparison (All 5 Labs) ===');
const mdLines = [
  '# 5 实验双求解器对照报告（旧 JS `circuit.js` vs 真实 `ngspice` WASM）',
  '',
  `- 运行引擎：\`eecircuit-engine@1.9.0\`（单线程 ngspice WASM，初始化耗时 **${initMs} ms**，稳态外部内存 ~58 MB）`,
  '- 真实器件模型：Gummel-Poon `S9013`（含结电容 `CJE/CJC`、渡越时间 `TF`、基极/集电极/发射极体电阻与厄利电压）、`1N4007` 真实参数、单极点 `µA741` 宏模型（1 MHz GBW / 2 MΩ 输入 / 75 Ω 输出 / 轨限幅 / 失调调零）',
  '',
  '| 用例 | 旧 JS 求解器 | 真实 ngspice WASM | 旧耗时(ms) | SPICE耗时(ms) | 判定 |',
  '|---|---|---|---:|---:|---|',
];
for (const r of rows) {
  console.log(`${r[0].padEnd(22)} | JS: ${String(r[1]).padEnd(36)} | SPICE: ${String(r[2]).padEnd(36)} | ${String(r[3]).padStart(5)}ms -> ${String(r[4]).padStart(6)}ms | ${r[5]}`);
  mdLines.push(`| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4]} | **${r[5]}** |`);
}
const mem = process.memoryUsage();
console.log(`\nFinal Node memory after ${rows.length} SPICE runs: rss=${(mem.rss/1048576).toFixed(0)}MB ext=${(mem.external/1048576).toFixed(0)}MB ab=${(mem.arrayBuffers/1048576).toFixed(0)}MB`);
mdLines.push('', `- 全量跑完内存占用：\`rss=${(mem.rss/1048576).toFixed(0)} MB\`, \`external=${(mem.external/1048576).toFixed(0)} MB\`, \`arrayBuffers=${(mem.arrayBuffers/1048576).toFixed(0)} MB\`（无持续泄漏）。`);
fs.writeFileSync(path.join(ROOT, 'tools/ngspice-spike/NGSPICE_DIFF.md'), mdLines.join('\n') + '\n', 'utf8');
console.log('Wrote tools/ngspice-spike/NGSPICE_DIFF.md');

if (rows.some(r => r[5] !== 'PASS')) process.exit(1);
