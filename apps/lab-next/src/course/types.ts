import type { Lead } from '../types';
/**
 * 课程数据层类型（Lane 4 主权）。
 *
 * 与 docs/deepseek/team/CONTRACT.md §4 对齐；本节为 Lane 4 本地细化版本。
 * 共享类型最终应由 Lane 3 在 src/types.ts 主笔（BenchState / SimOutput 等），
 * 本文件用结构等价的最小占位类型保证课程层可独立编译与测试，
 * 跨 lane 对齐需求已记录在 docs/deepseek/team/ui.md。
 */

export type CourseId = '01' | '02' | '05' | '08' | '09';

export type DeviceId = 'trainer' | 'psu' | 'afg' | 'scope' | 'dmm' | 'millivolt';

/** 报告输入单元格（与 CONTRACT §4 ReportRow 对齐） */
export type ReportCell =
  | { fixed: string }
  | {
      input: 'number' | 'text';
      unit?: string;
      key: string;
      /**
       * 数值评分容差；null 表示不做数值比对（仅要求非空）。
       * - 有 min/max：按区间判定；
       * - 有 abs：按绝对误差判定；
       * - 否则按相对误差 rel 判定。
       */
      tolerance: {
        ref: number;
        rel: number;
        min?: number;
        max?: number;
        abs?: number;
        /** 组合门判据：'vbe' 配对 PN 结压降门；'rail' 不顶轨门。配合 pair/role 使用。 */
        gate?: 'vbe' | 'rail';
        /** 配对测点键（vbe 门用：B 配 E、E 配 B） */
        pair?: string;
        /** 本格在 vbe 门中的角色：b 基极 / e 发射极 */
        role?: 'b' | 'e';
      } | null;
      /** 标准答案参考值（来自旧课程文档 / SOP 方向；Lane 2 黄金用例出来后回填） */
      ref?: number;
      note?: string;
    };

export interface ReportRow {
  id: string;
  label: string;
  cells: ReportCell[];
}

export interface ReportTable {
  id: string;
  title: string;
  columns: string[];
  rows: ReportRow[];
}

export interface ReportModel {
  tables: ReportTable[];
  /**
   * 旧 original-documents.js 的字段映射：
   * - 01 特殊：键 `page/row/col` → SVG 字段下标（page 从 0 起，row/col 从 1 起）
   * - 其余课程：预留 `page:field` 映射，暂为空
   */
  guideFields?: Record<string, number>;
}

export interface CourseMeta {
  id: CourseId;
  title: string;
  titleShort: string;
  subtitle: string;
  objectives: string[];
  instruments: string[];
  durationMin?: number;
  accent?: string;
  /** 选学/选做配置名称（不进必做主线；如 08 微分电路） */
  optionalConfigs?: string[];
}

export interface CourseTask {
  id: string;
  text: string;
  measure?: string;
}

/**
 * 引导步骤目标（CONTRACT §4 target）。
 * kind: port/terminal/device/document/reportField/switch/knob/button/card/chip/seat
 */
export interface GuideTarget {
  kind: string;
  device?: DeviceId;
  id?: string;
  label?: string;
}

/** 导线端点引用（结构等价 src/types.ts Endpoint；ctx 只读快照） */
export interface EndpointRef {
  device: string;
  terminal: string;
}

/** 电源面板快照（T5-SOP-04 静态谓词可读） */
export interface PsuSnapshot {
  posOn: boolean;
  negOn: boolean;
  posVoltage: number | null;
  negVoltage: number | null;
}

/** 信号源面板快照 */
export interface AfgSnapshot {
  /** 输出使能（等价 outputOn，兼容谓词写法） */
  on: boolean;
  outputOn: boolean;
  freqHz: number | null;
  vpp: number | null;
  offset: number | null;
}

/** 已连导线快照：按表笔角色暴露对端端点，all 兜底穷举原始端点对。 */
export interface LeadSnapshot {
  ch1Tip: EndpointRef | null;
  ch1Gnd: EndpointRef | null;
  ch2Tip: EndpointRef | null;
  ch2Gnd: EndpointRef | null;
  dmmRed: EndpointRef | null;
  dmmBlack: EndpointRef | null;
  all: { a: EndpointRef; b: EndpointRef }[];
}

/** 实训板开关快照 */
export interface TrainerSnapshot {
  switches: Record<string, boolean | string>;
}

/** 芯片入座快照（与 __lab.chip / ChipInstanceState 同源） */
export interface ChipSnapshot {
  phase: string;
  /** ChipState 字面量（idle/held/...）；空座为 null */
  state: string | null;
  seatId: string;
  chipId: string | null;
  rotationDeg: number;
}

/**
 * 课程运行 ctx 的稳定只读状态快照（Lane 3 装配，Lane 4 挂判据）。
 * 与 `__lab` 探针语义一致；动作发生后同帧/下一帧由 buildCtx 重新读取最新值。
 */
export interface LabSnapshot {
  psu: PsuSnapshot;
  afg: AfgSnapshot;
  leads: LeadSnapshot;
  trainer: TrainerSnapshot;
  chip: ChipSnapshot;
  /** 最近一次仿真输出透传（未仿真为 null）；与 __lab.simOutput 同源 */
  sim: Record<string, unknown> | null;
}

/** 引导上下文；只读，不读写 DOM。 */
export interface GuideContext {
  /** BenchState（占位结构，最终对齐 src/types.ts） */
  state: Record<string, unknown>;
  /** SimOutput（占位结构，最终对齐 src/sim/index.ts）；未仿真时为 null */
  sim: Record<string, unknown> | null;
  /** 已填写的报告值：key -> 字符串/数值/空 */
  report: Record<string, unknown>;
  /** 结构化只读快照（面板/导线/芯片 + sim 透传）；见 LabSnapshot */
  lab: LabSnapshot;
}

export interface GuideStep {
  id: string;
  title: string;
  instruction: string;
  /** 为什么这样做（标准操作依据） */
  why: string;
  /** 看什么现象 / 怎么判断 */
  observe?: string;
  target?: GuideTarget;
  /** 完成谓词：基于 GuideContext 判断；sim 字段未定时返回 false 并留 TODO */
  done: (ctx: GuideContext) => boolean;
  hint?: string;
}

export interface AutoDemoStep {
  id: string;
  title: string;
  narration: string;
  /** 把草稿 BenchState 改成该步的标准状态（不触发仿真） */
  apply: (draft: Record<string, unknown>) => void;
  /** 可选：该步同步接好的引线（电源/仪器）。自动演示用于把 PSU 真正接到 KIT 端口。 */
  leads?: Lead[];
  waitMs?: number;
}

export interface CourseDocuments {
  indexUrl: string;
  handoutUrl: string;
  reportPrintUrl: string;
  reportPages: string[];
}

export interface CourseSpec {
  meta: CourseMeta;
  tasks: CourseTask[];
  report: ReportModel;
  guide: GuideStep[];
  autoDemo: AutoDemoStep[];
  documents: CourseDocuments;
}

export interface ScoreItem {
  id: string;
  label: string;
  ok: boolean;
  score: number;
  detail?: string;
}

export interface ScoreResult {
  total: number;
  max: number;
  passed: boolean;
  items: ScoreItem[];
}

export interface CourseProgress {
  reportValues: Record<string, string | number | null>;
  guideDone?: string[];
  startedAt?: number;
  submittedAt?: number;
}

/**
 * 芯片交互阶段（占位类型；联调时以 Lane 3 `src/types.ts` 的 ChipPhase 为准替换）。
 * 命名已对齐契约 §6.5：tray → inspect ⇄ tray；clamped → aligning → seated；
 * 任意未确认阶段可 cancel 回 tray / seated。
 */
export type ChipPhase =
  | 'tray'
  | 'inspect'
  | 'clamped'
  | 'aligning'
  | 'seated'
  | 'returning';

/** 入座状态：插偏 / 反插 / 未压紧都属于可恢复的异常态（对齐 Lane 3 ChipState） */
export type ChipState =
  | 'empty'
  | 'seated'
  | 'loose'
  | 'misaligned'
  | 'reversed';

/** 芯片实例状态（占位结构，最终对齐 Lane 3 `ChipInstanceState`） */
export interface ChipInstanceState {
  seatId: string;
  phase: ChipPhase;
  state: ChipState;
  chipId: string | null;
  rotationDeg: number;
  pinOffsets?: Record<string, number>;
  lastFeedback?: string;
}
