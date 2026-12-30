// Browser Web Worker + Node.js real ngspice WASM solver engine for apps/lab3d.
// Uses eecircuit-engine (single-threaded ngspice WASM, ~58 MB flat memory across runs).

import { buildSpiceNetlist } from './ngspice-translator.js';
import { generatorSamplesPerPeriod } from './generator-panel.js';

let simInstance = null;
let simInitPromise = null;

export async function ensureNgspice(engineUrl = '../vendor/ngspice/eecircuit-engine.mjs') {
  if (simInstance) return simInstance;
  if (!simInitPromise) {
    simInitPromise = (async () => {
      const mod = await import(engineUrl);
      const Simulation = mod.Simulation || mod.default?.Simulation;
      if (!Simulation) throw new Error('ngspice Simulation export missing');
      const sim = new Simulation();
      await sim.start();
      simInstance = sim;
      return sim;
    })().catch(err => {
      simInitPromise = null;
      throw err;
    });
  }
  return simInitPromise;
}

export function isNgspiceReady() {
  return !!simInstance;
}

function extractNodeMap(res) {
  const out = new Map();
  if (!res || !Array.isArray(res.data)) return out;
  for (const item of res.data) {
    const nm = String(item.name || '').toLowerCase();
    if (nm === 'time') {
      out.set('time', item.values);
    } else if (nm.startsWith('v(') && nm.endsWith(')')) {
      out.set(nm.slice(2, -1), item.values);
    } else {
      out.set(nm, item.values);
    }
  }
  return out;
}

function checkNgspiceErrors(sim, res) {
  if (!res || !Array.isArray(res.data) || res.data.length === 0) {
    const errs = sim.getError?.() || [];
    return errs.join('; ') || 'ngspice returned empty result';
  }
  return null;
}

// Binary search linear interpolation on ngspice's variable-timestep time vector.
function resampleUniform(srcTime, srcVals, queryTimes) {
  const n = srcTime.length;
  if (!n || !srcVals || srcVals.length !== n) return queryTimes.map(() => 0);
  const out = new Array(queryTimes.length);
  let lo = 0;
  for (let i = 0; i < queryTimes.length; i++) {
    const t = queryTimes[i];
    if (t <= srcTime[0]) { out[i] = srcVals[0]; continue; }
    if (t >= srcTime[n - 1]) { out[i] = srcVals[n - 1]; continue; }
    // Advance monotonically when queryTimes is sorted, fallback to binary search
    if (srcTime[lo] > t) lo = 0;
    let hi = n - 1;
    // Fast local advance first
    while (lo + 1 < n && srcTime[lo + 1] < t) lo++;
    if (lo + 1 < n && srcTime[lo] <= t && t <= srcTime[lo + 1]) {
      const dt = srcTime[lo + 1] - srcTime[lo];
      const f = dt > 0 ? (t - srcTime[lo]) / dt : 0;
      out[i] = srcVals[lo] * (1 - f) + srcVals[lo + 1] * f;
    } else {
      let a = 0, b = hi;
      while (a + 1 < b) {
        const m = (a + b) >> 1;
        if (srcTime[m] <= t) a = m; else b = m;
      }
      lo = a;
      const dt = srcTime[b] - srcTime[a];
      const f = dt > 0 ? (t - srcTime[a]) / dt : 0;
      out[i] = srcVals[a] * (1 - f) + srcVals[b] * f;
    }
  }
  return out;
}

function frequencyFromWave(time, values) {
  if (!time?.length || !values?.length) return null;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  const mean = sum / values.length;
  let previous = values[0] - mean, crossings = 0, first = null, last = null;
  for (let i = 1; i < values.length; i++) {
    const current = values[i] - mean;
    if (previous <= 0 && current > 0) {
      const fraction = previous / (previous - current);
      const crossing = time[i - 1] + fraction * (time[i] - time[i - 1]);
      if (first === null) first = crossing;
      last = crossing;
      crossings++;
    }
    previous = current;
  }
  if (crossings < 2 || last <= first) return null;
  return (crossings - 1) / (last - first);
}

function cloneReading(src) {
  return {
    dmm: src.dmm ?? null,
    meter: src.meter ?? null,
    powered: !!src.powered,
    negativePowered: !!src.negativePowered,
    fault: src.fault ?? null,
    notes: Array.isArray(src.notes) ? [...src.notes] : [],
    voltages: { ...(src.voltages || {}) },
    scope: {
      time: [],
      ch1: null,
      ch2: null,
      vpp1: null,
      vpp2: null,
    },
  };
}

export async function solveCaseWithNgspice(net, options = {}) {
  const sim = options.sim || await ensureNgspice(options.engineUrl);
  const r = cloneReading(net.reading);
  const l = net.lead;
  const observed = net.observed || {};
  r.feedback = net.feedback;
  r.solver = 'ngspice';
  if (r.fault) return r;

  const ready = key => l[key + 'Tip'] && l[key + 'Gnd'];
  const channels = ['ch1', 'ch2', 'meter'];
  if (!((l.dmmRed && l.dmmBlack) || channels.some(ready) || Object.keys(observed).length > 1)) {
    return r;
  }

  // 1. Operating Point (.op)
  const opSpec = buildSpiceNetlist(net, { analysis: 'op', realistic: options.realistic !== false });
  sim.setNetList(opSpec.netlist);
  const opRes = await sim.runSim();
  const opErr = checkNgspiceErrors(sim, opRes);
  if (opErr) {
    r.fault = '电路未收敛，请检查电源及反馈连线';
    r.notes.push('ngspice .op: ' + opErr);
    return r;
  }
  const opMap = extractNodeMap(opRes);
  const dcAt = rawNode => {
    if (!rawNode) return 0;
    const sp = opSpec.nodeMap[String(rawNode)];
    if (!sp || sp === '0') return 0;
    const vals = opMap.get(sp);
    return vals && Number.isFinite(vals[0]) ? vals[0] : 0;
  };

  const ground = dcAt(observed.caseCommon);
  for (const [k, n] of Object.entries(observed)) {
    if (k !== 'caseCommon') r.voltages[k] = dcAt(n) - ground;
  }

  if (l.dmmRed && l.dmmBlack) {
    const raw = dcAt(l.dmmRed) - dcAt(l.dmmBlack);
    const test = net.dmmTest;
    r.dmm = raw;
    if (net.diodeTest) {
      const limit = test?.compliance ?? 3;
      if (raw > limit - 0.08 || raw < -0.1) r.dmm = 'OL';
    }
    if (net.resistanceTest) {
      if (test?.mode === 'OHM') {
        const ohms = Math.abs(raw) / test.current;
        const overCompliance = Math.abs(raw) > test.compliance - 0.08;
        const overRange = Number.isFinite(test.range) && ohms > test.range * 1.02;
        r.dmm = overCompliance || overRange ? 'OL' : ohms;
      } else {
        r.dmm = Math.abs(raw) / 1e-6;
      }
    }
  }

  if (!channels.some(ready)) return r;

  // 2. Transient (.tran) or Pure DC Scope
  let f = net.frequency || 1000;
  const genNodes = net.elements.some(e => e.type === 'VSIN') && l.genTip && l.genGnd ? [l.genTip, l.genGnd] : [];
  const measuredNodes = channels.filter(ready).flatMap(k => [l[k + 'Tip'], l[k + 'Gnd']]);
  const nodes = [...new Set([...measuredNodes, ...genNodes, ...(net.oscillator ? [net.oscNodes.out] : [])])];
  let waves = {}, time = [];
  const samples = generatorSamplesPerPeriod(net.elements);

  if (net.oscillator) {
    f = net.oscHz || 1000;
    const tstop = Math.max(0.14, 90 / f);
    const tstep = 1 / (f * 48);
    const trSpec = buildSpiceNetlist(net, {
      analysis: 'tran',
      realistic: options.realistic !== false,
      tstep,
      tstop,
      tmax: tstep,
      uic: false,
    });
    sim.setNetList(trSpec.netlist);
    const trRes = await sim.runSim();
    const trErr = checkNgspiceErrors(sim, trRes);
    if (trErr) {
      r.fault = '振荡器瞬态求解失败，请检查 A–B 反馈与阻容接线';
      r.notes.push('ngspice osc .tran: ' + trErr);
      return r;
    }
    const trMap = extractNodeMap(trRes);
    const srcTime = trMap.get('time') || [];
    const waveAt = rawNode => {
      const sp = trSpec.nodeMap[String(rawNode)];
      if (!sp || sp === '0') return srcTime.map(() => 0);
      return trMap.get(sp) || srcTime.map(() => 0);
    };
    const outWave = waveAt(net.oscNodes.out);
    const tEnd = srcTime[srcTime.length - 1] || tstop;
    const tailStart = tEnd * 0.65;
    let tailIdx = 0;
    while (tailIdx < srcTime.length && srcTime[tailIdx] < tailStart) tailIdx++;
    const tailTime = srcTime.slice(tailIdx);
    const tailWave = outWave.slice(tailIdx);
    const detectedFreq = frequencyFromWave(tailTime, tailWave);
    let tailMin = Infinity, tailMax = -Infinity;
    for (let i = Math.max(0, tailWave.length - 256); i < tailWave.length; i++) {
      if (tailWave[i] < tailMin) tailMin = tailWave[i];
      if (tailWave[i] > tailMax) tailMax = tailWave[i];
    }
    const endingSpan = tailWave.length ? (tailMax - tailMin) : 0;
    r.oscillating = !!detectedFreq && endingSpan > 0.08;
    f = r.oscillating ? detectedFreq : net.oscHz;

    const samplesPerPeriod = 64, periods = 2, count = samplesPerPeriod * periods;
    const duration = periods / f;
    time = Array.from({ length: count + 1 }, (_, i) => i * duration / count);
    const queryTimes = time.map(t => tEnd - (duration - t));
    for (const n of nodes) {
      waves[n] = resampleUniform(srcTime, waveAt(n), queryTimes);
    }

    const waveform = waves[net.oscNodes.out];
    if (waveform?.length > 2) {
      const half = Math.floor((waveform.length - 1) / 2);
      const span = vals => Math.max(...vals) - Math.min(...vals);
      const first = waveform.slice(0, half), second = waveform.slice(half, half * 2);
      const firstSpan = span(first), secondSpan = span(second);
      r.settling = r.oscillating && firstSpan > 0 && Math.abs(secondSpan - firstSpan) <= firstSpan * 0.08;
      const seg = second.slice(0, Math.min(128, second.length));
      const harmonic = order => {
        let re = 0, im = 0;
        for (let i = 0; i < seg.length; i++) {
          const ang = 2 * Math.PI * order * i / seg.length;
          re += seg[i] * Math.cos(ang);
          im += seg[i] * Math.sin(ang);
        }
        return 2 * Math.hypot(re, im) / seg.length;
      };
      const h1 = harmonic(1);
      r.distortion = h1 > 1e-9
        ? Math.sqrt([2, 3, 4, 5, 6, 7, 8].reduce((s, ord) => s + harmonic(ord) ** 2, 0)) / h1
        : null;
    } else {
      r.settling = false;
    }
  } else if (net.elements.some(e => e.type === 'VSIN')) {
    const periods = 4;
    const tstop = periods / f;
    const tstep = 1 / (f * samples);
    const trSpec = buildSpiceNetlist(net, {
      analysis: 'tran',
      realistic: options.realistic !== false,
      tstep,
      tstop,
      tmax: tstep,
    });
    sim.setNetList(trSpec.netlist);
    const trRes = await sim.runSim();
    const trErr = checkNgspiceErrors(sim, trRes);
    if (trErr) {
      r.fault = '当前接线无法取得稳定波形';
      r.notes.push('ngspice .tran: ' + trErr);
      return r;
    }
    const trMap = extractNodeMap(trRes);
    const srcTime = trMap.get('time') || [];
    const waveAt = rawNode => {
      const sp = trSpec.nodeMap[String(rawNode)];
      if (!sp || sp === '0') return srcTime.map(() => 0);
      return trMap.get(sp) || srcTime.map(() => 0);
    };
    const count = 2 * samples;
    const duration = 2 / f;
    const tEnd = srcTime[srcTime.length - 1] || tstop;
    time = Array.from({ length: count + 1 }, (_, i) => i * duration / count);
    const queryTimes = time.map(t => tEnd - (duration - t));
    for (const n of nodes) {
      waves[n] = resampleUniform(srcTime, waveAt(n), queryTimes);
    }
  } else {
    time = [0, 1 / f, 2 / f];
    for (const n of nodes) waves[n] = time.map(() => dcAt(n));
  }

  const diff = k => ready(k) ? time.map((_, i) => (waves[l[k + 'Tip']]?.[i] || 0) - (waves[l[k + 'Gnd']]?.[i] || 0)) : null;
  const span = arr => arr ? Math.max(...arr) - Math.min(...arr) : null;
  const rmsWave = arr => {
    if (!arr || arr.length < 2) return null;
    const values = arr.slice(0, -1);
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length);
  };

  if (genNodes.length === 2 && waves[l.genTip]) {
    const input = waves[l.genTip].map((v, i) => v - (waves[l.genGnd]?.[i] ?? 0));
    const inputRms = rmsWave(input);
    if (Number.isFinite(inputRms)) r.inputRms = inputRms;
  }
  const ch1 = diff('ch1'), ch2 = diff('ch2');
  r.scope = { time, ch1, ch2, vpp1: span(ch1), vpp2: span(ch2), frequency: f };
  const meter = diff('meter');
  if (meter) r.meter = rmsWave(meter);
  return r;
}
