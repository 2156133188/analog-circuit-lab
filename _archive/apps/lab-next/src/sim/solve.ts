/**
 * solve.ts — 同步纯函数求解入口：solveCourse(input) → SimOutput。
 *
 * 流程对齐旧版 real-case-circuit.js solveCase：DC 工作点 → 瞬态/直流波形 →
 * 万用表 / 毫伏表 / 示波器读数 → 故障与告警归并。不读 DOM、不依赖 three。
 */

import type {
  BenchInput, SimOutput, ScopeTrace, MeterReading, SimFault, ScopeTrace as Trace,
} from './types';
import { Simulator, MODELS, frequencyFromWave, type SimElement } from './kernel';
import { buildNetwork, type NormNet } from './network';

const SAMPLES_PER_SCREEN = 128;
const PERIODS_ON_SCREEN = 2;

function emptyTrace(): ScopeTrace {
  return { connected: false, samples: [], samplesUnit: 'volt', vpp: null, vrms: null, freqHz: null, periodUs: null };
}

function traceFromWave(time: number[], wave: number[] | undefined, frequency: number | null): ScopeTrace {
  if (!wave || wave.length < 2) return emptyTrace();
  const n = wave.length;
  const mean = wave.reduce((s, v) => s + v, 0) / n;
  const centered = wave.map((v) => v - mean);
  const vpp = Math.max(...wave) - Math.min(...wave);
  const rms = Math.sqrt(centered.reduce((s, v) => s + v * v, 0) / n);
  const detected = frequencyFromWave(time, wave);
  const freqHz = detected ?? frequency;
  // 截取最后两个周期并线性重采样到 SAMPLES_PER_SCREEN
  const target = SAMPLES_PER_SCREEN;
  const samples = new Array<number>(target).fill(0);
  const span = Math.max(1, n - 1);
  for (let i = 0; i < target; i++) {
    const idx = Math.floor((i / target) * span);
    samples[i] = wave[idx];
  }
  return {
    connected: true,
    samples,
    samplesUnit: 'volt',
    vpp: vpp > 0 ? vpp : null,
    vrms: rms > 1e-9 ? rms : null,
    freqHz,
    periodUs: freqHz && freqHz > 0 ? 1e6 / freqHz : null,
    sampleSpanSec: Math.max(0, time.at(-1) ?? 0) - Math.max(0, time[0] ?? 0),
  };
}

function dcTrace(diff: number): ScopeTrace {
  return {
    connected: true,
    samples: new Array(SAMPLES_PER_SCREEN).fill(diff),
    samplesUnit: 'volt',
    vpp: 0,
    vrms: Math.abs(diff),
    freqHz: null,
    periodUs: null,
    sampleSpanSec: 0,
  };
}

function clampFault(severity: SimFault['severity'], message: string): SimFault {
  let code: string;
  if (message.startsWith('电路未收敛')) code = 'circuit_nonconvergent';
  else if (message.includes('瞬态')) code = 'transient_failed';
  else if (message.includes('公共地')) code = 'ground_not_common';
  else if (/短接/.test(message)) code = 'short_circuit';
  else if (/电源/.test(message)) code = 'power_wiring';
  else code = 'wiring_fault';
  return { code, message, severity };
}

function formatDmm(value: number | string | null, mode: string): MeterReading {
  if (value === null) return { value: null, unit: '', display: '----' };
  if (typeof value === 'string') return { value: null, unit: 'Ω', display: value, overload: true };
  if (mode === 'ohm') return { value, unit: 'Ω', display: value.toFixed(1) };
  if (mode === 'diode') return { value, unit: 'V', display: value.toFixed(3) };
  // value 始终以基础单位（V / Ω）存储；显示串按量程格式化。
  const abs = Math.abs(value);
  if (abs < 1) return { value, unit: 'mV', display: (value * 1000).toFixed(2) };
  return { value, unit: 'V', display: value.toFixed(3) };
}

export function solveCourse(input: BenchInput): SimOutput {
  const net = buildNetwork(input);
  const l = net.lead;

  const base: SimOutput = {
    dmm: { value: null, unit: '', display: '----' },
    meter: { value: null, unit: 'V', display: '----' },
    powered: net.reading.powered,
    negativePowered: net.reading.negativePowered,
    fault: null,
    oscillating: false,
    scope: { ch1: emptyTrace(), ch2: emptyTrace() },
    warnings: [],
    chipStatus: net.chipStatus,
    nodeVoltages: {},
  };

  const channels = ['ch1', 'ch2', 'meter'] as const;
  const ready = (k: string) => !!l[k + 'Tip'] && !!l[k + 'Gnd'];

  // 先归并故障（旧版：有 fault 直接返回，不求解）
  if (net.reading.fault) {
    const fault = clampFault('error', net.reading.fault);
    base.fault = fault;
    base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
    return base;
  }

  // 挂载器件模型
  for (const e of net.elements) {
    if (e.modelId) e.model = MODELS[e.modelId];
  }

  let simulator: Simulator;
  try {
    simulator = new Simulator({ elements: net.elements });
  } catch (err) {
    base.fault = { code: 'simulator_error', message: '电路求解器初始化失败：' + (err as Error).message, severity: 'error' };
    return base;
  }

  const dc = simulator.dc();
  if (!dc.ok || !dc.v) {
    base.fault = clampFault('error', '电路未收敛，请检查电源及反馈连线');
    base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
    return base;
  }
  const dcAt = (n: string) => simulator.vAt(dc.v, n);

  const nodeVoltages: Record<string, number> = {};
  for (const k of ['ch1Tip', 'ch1Gnd', 'ch2Tip', 'ch2Gnd', 'meterTip', 'meterGnd', 'dmmRed', 'dmmBlack']) {
    if (l[k]) nodeVoltages[k] = dcAt(l[k]!);
  }

  // 晶体管电极对地直流电压键（E2E 直读 Vb/Vc/Ve 判 UCE）。
  // 02：B/C/E；05/09：B1/C1/E1（V1）、B2/C2/E2（V2）。网络名经 kitNet 归并。
  const electrodeKeys: [string, string][] = net.course === '02'
    ? [['B', net.kitNet('B')], ['C', net.kitNet('C')], ['E', net.kitNet('E')]]
    : (net.course === '05' || net.course === '09')
      ? [
        ['B1', net.kitNet('B1')], ['C1', net.kitNet('C1')], ['E1', net.kitNet('E1')],
        ['B2', net.kitNet('B2')], ['C2', net.kitNet('C2')], ['E2', net.kitNet('E2')],
      ]
      : [];
  for (const [key, netName] of electrodeKeys) nodeVoltages[key] = dcAt(netName);
  // 电极/表笔对地电压随输出带上；即使无示波器/毫伏表接线、提前返回也不丢失。
  base.nodeVoltages = nodeVoltages;

  // ---- 万用表 ----
  if (l.dmmRed && l.dmmBlack) {
    let reading = dcAt(l.dmmRed) - dcAt(l.dmmBlack);
    if (net.diodeTest && (reading > 3 || reading < -0.1)) {
      base.dmm = formatDmm('OL', 'diode');
    } else if (net.resistanceTest) {
      const ohm = Math.abs(reading) / 1e-6;
      base.dmm = formatDmm(ohm, 'ohm');
    } else {
      base.dmm = formatDmm(reading, input.state.dmm.mode);
    }
  }

  if (!channels.some(ready)) return withWarnings(base, net);

  // ---- 波形求解 ----
  let f = net.frequency;
  const measuredNodes = channels.filter(ready).flatMap((k) => [l[k + 'Tip']!, l[k + 'Gnd']!]);
  const nodes = [...new Set(net.oscillator ? [...measuredNodes, net.oscNodes.out] : measuredNodes)];

  let waves: Record<string, number[]> = {};
  let time: number[] = [];
  let transientOk = true;

  if (net.oscillator) {
    f = net.oscHz;
    const kick = simulator.elements.find((e) => e.id === 'panel_C3' || e.id === 'panel_C4');
    const tr = simulator.transient({ h: 1 / (f * 64), tstop: Math.max(0.12, 80 / f), nodes, kick: kick ? { id: kick._id!, v: 0.02 } : undefined });
    if (!tr.ok) {
      base.fault = clampFault('error', '振荡器瞬态求解失败，请检查 A–B 反馈与阻容接线');
      return withWarnings(base, net);
    }
    const output = tr.waves[net.oscNodes.out];
    const tail = Math.floor(tr.t.length * 0.65);
    const detected = frequencyFromWave(tr.t.subarray(tail), output?.subarray(tail));
    const ending = output?.subarray(Math.max(tail, output.length - 256));
    const endingSpan = ending?.length ? Math.max(...ending) - Math.min(...ending) : 0;
    base.oscillating = !!detected && endingSpan > 0.08;
    // 瞬态未收敛窗口内的零交叉检测只用于判定是否起振与保留调试对照；
    // 对外报告的频率取 Wien 选频网络解析标称值 f0（物理教学基准）。
    base.oscDetectedHz = detected;
    f = net.oscHz;
    base.oscFreqHz = net.oscHz;
    const samplesPerPeriod = 64, periods = 2, count = samplesPerPeriod * periods;
    const duration = periods / f;
    const end = tr.t[tr.t.length - 1];
    time = Array.from({ length: count + 1 }, (_, i) => (i * duration) / count);
    for (const n of nodes) {
      const source = tr.waves[n];
      if (!source) continue;
      waves[n] = time.map((t0) => {
        const sourceTime = end - (duration - t0);
        const index = Math.max(0, Math.min(source.length - 1, (sourceTime - tr.t[0]) / (tr.t[1] - tr.t[0])));
        const left = Math.floor(index), right = Math.min(source.length - 1, left + 1), fraction = index - left;
        return source[left] * (1 - fraction) + source[right] * fraction;
      });
    }
  } else if (net.elements.some((e) => e.type === 'VSIN')) {
    const samples = 64, periods = 4;
    const tr = simulator.transient({ h: 1 / (f * samples), tstop: periods / f, nodes });
    if (!tr.ok) {
      base.fault = clampFault('error', '当前接线无法取得稳定波形');
      return withWarnings(base, net);
    }
    const offset = Math.max(0, tr.t.length - 2 * samples - 1);
    time = Array.from(tr.t.slice(offset), (t) => t - tr.t[offset]);
    for (const n of nodes) if (tr.waves[n]) waves[n] = Array.from(tr.waves[n].subarray(offset));
  } else {
    time = [0, 1 / f, 2 / f];
    for (const n of nodes) waves[n] = time.map(() => dcAt(n));
  }
  void transientOk;

  const diff = (k: string): number[] | null => {
    if (!ready(k)) return null;
    const tip = l[k + 'Tip']!, gnd = l[k + 'Gnd']!;
    const wt = waves[tip] ?? time.map(() => 0);
    const wg = waves[gnd] ?? time.map(() => 0);
    return wt.map((v, i) => v - (wg[i] ?? 0));
  };

  const ch1 = diff('ch1'), ch2 = diff('ch2'), meterWave = diff('meter');
  base.scope.ch1 = ch1 ? traceFromWave(time, ch1, f) : emptyTrace();
  base.scope.ch2 = ch2 ? traceFromWave(time, ch2, f) : emptyTrace();

  if (meterWave) {
    const values = meterWave.slice(0, -1);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const rms = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
    const rangeV = input.state.millivolt.rangeV || 1;
    const overload = rms > rangeV;
    base.meter = {
      value: rms,
      unit: rangeV < 1 ? 'mV' : 'V',
      display: overload ? 'OL' : (rms * (rangeV < 1 ? 1000 : 1)).toFixed(rangeV < 1 ? 2 : 3),
      overload,
      needle01: overload ? 1 : Math.min(1, rms / rangeV),
    };
  }

  return withWarnings(base, net);
}

function withWarnings(base: SimOutput, net: NormNet): SimOutput {
  base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
  // 最严重故障：error > warn > info；芯片 error 提升为 fault
  const chipError = base.warnings!.find((w) => w.severity === 'error');
  if (!base.fault && chipError) base.fault = chipError;
  return base;
}
