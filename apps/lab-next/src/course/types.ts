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
      tolerance: { ref: number; rel: number; min?: number; max?: number; abs?: number } | null;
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

/** 引导上下文；只读，不读写 DOM。 */
export interface GuideContext {
  /** BenchState（占位结构，最终对齐 src/types.ts） */
  state: Record<string, unknown>;
  /** SimOutput（占位结构，最终对齐 src/sim/index.ts）；未仿真时为 null */
  sim: Record<string, unknown> | null;
  /** 已填写的报告值：key -> 字符串/数值/空 */
  report: Record<string, unknown>;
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
