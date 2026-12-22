/**
 * types.ts — 仿真内核对外类型（对齐 CONTRACT.md §2/§3/§6.5）。
 *
 * 说明：CONTRACT §2 的共享类型由 Lane 3 主笔；本文件在 sim 域内保留一份等价声明，
 * 避免 sim 反向依赖 app 骨架。字段细化见 docs/deepseek/team/sim.md「契约细化建议」。
 */

export type CourseId = '01' | '02' | '05' | '08' | '09';
export type DeviceId = 'trainer' | 'psu' | 'afg' | 'scope' | 'dmm' | 'millivolt';
export type TerminalId = string;

export interface Endpoint { device: DeviceId; terminal: TerminalId }
export interface Lead { id: string; color?: string; a: Endpoint; b: Endpoint }
export interface Patch { id: string; from: Endpoint; to: Endpoint; kind?: 'lead' | 'jumper' | 'probe' }

export interface ScopeChannelSettings { scaleVPerDiv: number; coupling: 'DC' | 'AC' | 'GND'; probeX: 1 | 10; enabled: boolean; positionDiv?: number }
export interface ScopeSettings { ch1: ScopeChannelSettings; ch2: ScopeChannelSettings; timebaseUsPerDiv: number; triggerMode: 'AUTO' | 'NORMAL' | 'SINGLE'; triggerSource: 'CH1' | 'CH2'; triggerLevelV: number; running: boolean }
export interface AfgSettings { wave: 'sine' | 'square' | 'triangle' | 'ramp' | 'pulse'; freqHz: number; ampVpp: number; offsetV: number; output: boolean; amplitudeUnit: 'Vpp' | 'Vrms' }
export interface PsuRailSettings { voltage: number; enabled: boolean; currentLimitA?: number }
export interface PsuSettings { pos: PsuRailSettings; neg: PsuRailSettings; tracking?: boolean }
export type DmmMode = 'dcV' | 'acV' | 'dcI' | 'acI' | 'ohm' | 'diode' | 'hz' | 'off';
export interface DmmSettings { mode: DmmMode; range: string; red: Endpoint | null; black: Endpoint | null }
export interface MillivoltSettings { rangeV: number; red: Endpoint | null; black: Endpoint | null }
export interface TrainerSettings {
  courseId: CourseId;
  switches: Record<string, boolean | string>;
  feedbackPosition?: number;
  nullPosition?: number;
  balance?: number;
  dc1?: number;
  dc2?: number;
  rp1?: number;
  installedModules?: Record<string, string | null>;
  feedbackCard?: string;
  chip?: string;
}
export interface BenchState {
  courseId: CourseId;
  psu: PsuSettings;
  afg: AfgSettings;
  scope: ScopeSettings;
  dmm: DmmSettings;
  millivolt: MillivoltSettings;
  trainer: TrainerSettings;
}
export interface CaseSettings { courseId: CourseId; [key: string]: unknown }
export interface KitState { courseId: CourseId; installed: Record<string, string | null>; loose?: string[] }

/**
 * 芯片入座状态（CONTRACT §6.5）。规范以 Lane 3 `apps/lab-next/src/types.ts` 为准：
 * tray → inspect ⇄ tray；clamped → aligning → seated；misaligned/reversed/loose 为可恢复异常态。
 * 仿真按 phase 决定电气后果。
 */
export type CanonicalChipPhase =
  | 'tray' | 'inspect' | 'clamped' | 'aligning'
  | 'seated' | 'misaligned' | 'reversed' | 'loose' | 'returning';

/**
 * 接收阶段名：规范值 + 历史别名（`inspecting≡inspect`、`inserting≡aligning`）。
 * 进入 `adaptInput` 后一律归一到 `CanonicalChipPhase`。
 */
export type ChipPhase = CanonicalChipPhase | 'inspecting' | 'inserting';

/** 入座异常/空闲态（与 Lane 3 `ChipState` 对齐）。 */
export type ChipState = 'empty' | 'seated' | 'loose' | 'misaligned' | 'reversed';

/** 历史阶段名 → 规范阶段名的兼容映射（旧版 inspecting/inserting 仍可传入）。 */
export const CHIP_PHASE_ALIASES: Readonly<Record<string, CanonicalChipPhase>> = {
  inspecting: 'inspect',
  inserting: 'aligning',
};

/** 把任意来源的阶段名归一到规范 CanonicalChipPhase；空值按 tray 处理。 */
export function normalizeChipPhase(phase: string | undefined | null): CanonicalChipPhase {
  if (!phase) return 'tray';
  return CHIP_PHASE_ALIASES[phase] ?? (phase as CanonicalChipPhase);
}

export interface ChipInstanceState {
  /** 当前芯片；null 表示空座（与 Lane 3 `ChipId | null` 对齐）。 */
  chipId: string | null;
  phase: ChipPhase;
  seatId?: string;
  yawDeg?: number;
  inspectZoom?: number;
  pitchDeg?: number;
  rollDeg?: number;
  /** Lane 3 同步字段（可选）：入座异常态，优先于 phase 判定。 */
  state?: ChipState;
  /** Lane 3 同步字段（可选）：相对芯座方向角（度），180 视为反插。 */
  rotationDeg?: number;
  /** 引脚错位量（可选，Lane 6/2 细化）。 */
  pinOffsets?: Record<string, number>;
  /** 最近一次反馈消息（HUD / 引导层可读）。 */
  lastFeedback?: string;
}

export interface BenchInput {
  courseId: CourseId;
  state: BenchState;
  caseSettings: CaseSettings;
  patches: Patch[];
  leads: Lead[];
  kit: KitState;
  /** §6.5 芯片状态列表（Lane 3 合入 CONTRACT 后为正式字段）。 */
  chips?: ChipInstanceState[];
}

export interface ScopeTrace {
  connected: boolean;
  /** 一屏采样，单位由 samplesUnit 决定（sim 默认 volt）。 */
  samples: number[];
  samplesUnit: 'normalized' | 'volt';
  vpp: number | null;
  vrms: number | null;
  freqHz: number | null;
  periodUs: number | null;
  sampleSpanSec?: number;
}
export interface MeterReading { value: number | null; unit: string; display: string; overload?: boolean; needle01?: number }
export interface SimFault { code: string; message: string; severity: 'info' | 'warn' | 'error' }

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
  /** 09 振荡器标称频率（Hz，由 Wien 选频网络解析公式 f0=1/(2π√R1R2C1C2) 给出）；其余课程为 null。 */
  oscFreqHz?: number | null;
  /** 09 瞬态零交叉检测到的原始频率（Hz），仅供调试对照；未收敛时可能偏离标称值。 */
  oscDetectedHz?: number | null;
  /** 芯片状态回显：每颗芯片的相位与仿真判定结果。 */
  chipStatus?: Record<string, { phase: ChipPhase; ok: boolean; code: string | null }>;
}

/** Worker 协议（CONTRACT §3）。 */
export interface WorkerRequest { type: 'solve'; id: number; generation: number; input: BenchInput }
export interface WorkerResult { type: 'result'; id: number; generation: number; output: SimOutput }
export interface WorkerError { type: 'error'; id: number; generation: number; message: string }

export interface SimClient {
  solve(input: BenchInput): Promise<SimOutput>;
  dispose(): void;
}
