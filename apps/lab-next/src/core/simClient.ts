/**
 * 仿真客户端对接层（CONTRACT §3 / v0.4）。
 * - Lane 2 在 src/sim/index.ts 提供 createSimClient() / solveCourse()；
 *   本模块静态引用，构造失败 / Worker 不可用时由 Lane 2 回退同步求解，再兜底内置 Mock 适配器。
 * - 芯片状态在进入仿真前做词表归一：兼容别名 inspecting≡inspect、inserting≡aligning；
 *   入座异常态（misaligned/reversed/loose）按异常相位透传给 Lane 2。
 */
import type {
  BenchInput,
  ChipInstanceState,
  ChipPhase,
} from '../types';
import { createSimClient as lane2CreateSimClient } from '../sim/index';

export interface ScopeTrace {
  connected: boolean;
  samples: number[];
  samplesUnit: 'normalized' | 'volt';
  vpp: number | null;
  vrms: number | null;
  freqHz: number | null;
  periodUs: number | null;
  sampleSpanSec?: number;
}

export interface MeterReading {
  value: number | null;
  unit: string;
  display: string;
  overload?: boolean;
  needle01?: number;
}

export interface SimFault {
  code: string;
  message: string;
  severity: 'info' | 'warn' | 'error';
}

export interface SimChipStatus {
  phase: string;
  ok: boolean;
  code: string | null;
}

export interface SimOutput {
  dmm: MeterReading;
  meter: MeterReading;
  powered: boolean;
  negativePowered: boolean;
  fault: SimFault | null;
  oscillating: boolean;
  scope: { ch1: ScopeTrace; ch2: ScopeTrace };
  nodeVoltages?: Record<string, number>;
  warnings?: SimFault[];
  /** 09 振荡器估算频率（Hz）；其余课程为 null。 */
  oscFreqHz?: number | null;
  oscDetectedHz?: number | null;
  /** 芯片状态回显：位号/座号 -> 相位与仿真判定结果。 */
  chipStatus?: Record<string, SimChipStatus>;
}

export interface SimClient {
  solve(input: BenchInput): Promise<SimOutput>;
  dispose(): void;
}

/** 兼容别名归一：inspecting ≡ inspect；inserting ≡ aligning。 */
export function canonicalPhase(phase: ChipPhase): ChipPhase {
  if (phase === 'inspecting') return 'inspect';
  if (phase === 'inserting') return 'aligning';
  return phase;
}

/**
 * 归一为 Lane 2 仿真接受的相位词表：
 * inspecting / clamped / inserting / seated / tray / misaligned / reversed / loose。
 * 入座异常态以 ChipState 为准透传。
 */
function simChipPhase(c: ChipInstanceState): string {
  if (c.state === 'misaligned') return 'misaligned';
  if (c.state === 'reversed') return 'reversed';
  if (c.state === 'loose') return 'loose';
  const phase = canonicalPhase(c.phase);
  switch (phase) {
    case 'inspect': return 'inspecting';
    case 'clamped': return 'clamped';
    case 'aligning': return 'inserting';
    case 'seated': return 'seated';
    case 'tray': return 'tray';
    default: return 'tray';
  }
}

/** 把交互层芯片状态归并为仿真输入（Lane 2 ChipInstanceState 形状，完整字段透传）。 */
export function toSimChips(states: ChipInstanceState[]): Array<{
  chipId: string;
  phase: string;
  seatId?: string;
  state?: ChipInstanceState['state'];
  rotationDeg?: number;
  yawDeg?: number;
  inspectZoom?: number;
  pitchDeg?: number;
  rollDeg?: number;
  lastFeedback?: string;
}> {
  return states.map((c) => ({
    // Lane 2 以位号/座号寻址；chipId 与 seatId 都放位号，兼容两种查表路径。
    chipId: c.seatId,
    phase: simChipPhase(c),
    seatId: c.seatId,
    state: c.state,
    rotationDeg: c.rotationDeg,
    yawDeg: c.yawDeg,
    inspectZoom: c.inspectZoom,
    pitchDeg: c.pitchDeg,
    rollDeg: c.rollDeg,
    lastFeedback: c.lastFeedback,
  }));
}

/** 封装仿真输入：芯片状态归一为 Lane 2 词表后再下发。 */
function withSimChips(input: BenchInput): BenchInput {
  return { ...input, chips: toSimChips(input.chips ?? []) } as BenchInput;
}

/** 合成一屏正弦（归一化 -1..1）。 */
function sineTrace(active: boolean, freqHz: number, sampleCount = 120): number[] {
  if (!active) return new Array(sampleCount).fill(0);
  const samples: number[] = [];
  for (let i = 0; i < sampleCount; i += 1) {
    const t = i / sampleCount;
    samples.push(Math.sin(2 * Math.PI * freqHz * t));
  }
  return samples;
}

class MockSimClient implements SimClient {
  async solve(input: BenchInput): Promise<SimOutput> {
    const { state } = input;
    const powered = state.psu.pos.enabled;
    const negativePowered = state.psu.neg.enabled;
    const afgActive = state.afg.output;
    const freq = state.afg.freqHz;
    const amp = state.afg.ampVpp;

    const ch1: ScopeTrace = {
      connected: afgActive,
      samples: sineTrace(afgActive, freq),
      samplesUnit: 'normalized',
      vpp: afgActive ? amp : null,
      vrms: afgActive ? amp / (2 * Math.sqrt(2)) : null,
      freqHz: afgActive ? freq : null,
      periodUs: afgActive ? Math.round(1e6 / freq) : null,
    };
    return {
      dmm: { value: 0, unit: 'V', display: '0.000', overload: false },
      meter: { value: 0, unit: 'V', display: '0.0', needle01: 0 },
      powered,
      negativePowered,
      fault: null,
      oscillating: false,
      scope: { ch1, ch2: { ...ch1, connected: false, samples: new Array(120).fill(0) } },
      oscFreqHz: null,
      chipStatus: {},
    };
  }

  dispose(): void {
    /* noop */
  }
}

/** 接 Lane 2 真仿真客户端（静态 import，Vite 自动分包 worker）；
 *  构造失败或 Worker 不可用时由 Lane 2 客户端回退同步求解，本层再兜底 Mock 适配器。 */
export async function createSimClient(): Promise<SimClient> {
  try {
    const lane2 = lane2CreateSimClient();
    return {
      solve: (input: BenchInput) => lane2.solve(withSimChips(input)),
      dispose: () => lane2.dispose(),
    };
  } catch (err) {
    console.warn('[lab-next] Lane 2 仿真客户端初始化失败，使用 Mock 适配器（占位读数）', err);
  }
  return new MockSimClient();
}
