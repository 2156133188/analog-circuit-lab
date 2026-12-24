/**
 * 共享类型定义（CONTRACT.md §2 / §6.5）。
 * Lane 3 主笔，Lane 2 / Lane 4 可提需求；字段变更必须登记进 CONTRACT.md。
 */

export type CourseId = '01' | '02' | '05' | '08' | '09';
export type DeviceId = 'trainer' | 'psu' | 'afg' | 'scope' | 'dmm' | 'millivolt';
export type TerminalId = string; // 例：'port.+V'、'tp.B'、'CH1'、'OUT'、'GND'
export type LeadColor =
  | 'red' | 'black' | 'blue' | 'gray' | 'yellow' | 'green'
  | 'probe-black' | 'probe-red' | 'clip-red' | 'clip-black' | 'clip-blue' | 'clip-gray';

export interface Endpoint {
  device: DeviceId;
  terminal: TerminalId;
}

/** 一根已连好的导线（渲染层用） */
export interface Lead {
  id: string;
  color: LeadColor;
  /** Lane 6 props.json.leads 键（如 banana-red / clip-black / probe-ch1）；缺省按 color 映射，GLB 失败回退 TubeGeometry */
  kind?: string;
  a: Endpoint;
  b: Endpoint;
}

/** 面板/连接关系（仿真层用）：从导线/跳线归并出的端子连通对 */
export interface Patch {
  id: string;
  from: Endpoint;
  to: Endpoint;
  kind?: 'lead' | 'jumper' | 'probe';
}

// ---------------------------------------------------------------------------
// 仪器面板设置（CONTRACT §2）
// ---------------------------------------------------------------------------

export interface ScopeChannelSettings {
  scaleVPerDiv: number;
  coupling: 'DC' | 'AC' | 'GND';
  probeX: 1 | 10;
  enabled: boolean;
  positionDiv?: number;
}
export interface ScopeSettings {
  ch1: ScopeChannelSettings;
  ch2: ScopeChannelSettings;
  timebaseUsPerDiv: number;
  triggerMode: 'AUTO' | 'NORMAL' | 'SINGLE';
  triggerSource: 'CH1' | 'CH2';
  triggerLevelV: number;
  running: boolean;
}
export interface AfgSettings {
  wave: 'sine' | 'square' | 'triangle' | 'ramp' | 'pulse';
  freqHz: number;
  ampVpp: number;
  offsetV: number;
  output: boolean;
  amplitudeUnit: 'Vpp' | 'Vrms';
}
export interface PsuRailSettings {
  voltage: number;
  enabled: boolean;
  currentLimitA?: number;
}
export interface PsuSettings {
  pos: PsuRailSettings;
  neg: PsuRailSettings;
  tracking?: boolean;
}
export interface DmmSettings {
  mode: 'dcV' | 'acV' | 'dcI' | 'acI' | 'ohm' | 'diode' | 'hz' | 'off';
  range: string;
  red: Endpoint | null;
  black: Endpoint | null;
}
export interface MillivoltSettings {
  rangeV: number;
  red: Endpoint | null;
  black: Endpoint | null;
}
export interface TrainerSettings {
  courseId: CourseId;
  switches: Record<string, boolean | string>; // 例：02 输入短接开关、05 TAIL SEL 与输入模式、09 LOOP / 阻容并入
  feedbackPosition?: number;
  nullPosition?: number;
  balance?: number;
  dc1?: number;
  dc2?: number;
  rp1?: number; // 电位器 RP 位置（0..1 或按旧仿真定义）
  installedModules?: Record<string, string | null>; // 09：R1/R2/C1/C2 并入件
  feedbackCard?: string; // 08：反相/同相/加法/减法/积分
  chip?: string; // 运放/晶体管型号或插位状态（与 §6.5 芯片状态联动）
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
export interface CaseSettings {
  courseId: CourseId;
  [key: string]: unknown; // 旧 analog-case / real-case 参数的 TS 映射，Lane 2 细化
}
export interface KitState {
  courseId: CourseId;
  installed: Record<string, string | null>;
  loose?: string[]; // 插接件安装状态，Lane 2 细化
}

export interface BenchInput {
  courseId: CourseId;
  state: BenchState;
  caseSettings: CaseSettings;
  patches: Patch[];
  leads: Lead[];
  kit: KitState;
  /** §6.5 芯片状态列表；缺省视为全部 seated（对齐 Lane 2 兼容约定）。 */
  chips?: ChipInstanceState[];
}

// ---------------------------------------------------------------------------
// §6.5 芯片取放 / 查看 / 夹持 / 入座交互契约
// ---------------------------------------------------------------------------

export type ChipId = string;
export type ChipSeatId = string;

/** 实验模式（顶栏三模式入口）：引导=显示引导时间线；自由=收起时间线；自动演示=按 autoDemo 逐步 apply。 */
export type UiMode = 'guide' | 'free' | 'auto';

/** 芯片规格（Lane 6 从 props.json chips 注入；占位阶段由 Lane 3 提供默认值） */
export interface ChipSpec {
  id: ChipId;
  /** 丝印文字，如 µA741CN / 3DG6 */
  label: string;
  package: 'DIP-8' | 'DIP-14' | 'DIP-16' | 'DIP-20' | 'DIP-24' | 'DIP-28' | 'TO-92' | 'SIP';
  pins: number;
  pinMark: 'dot' | 'notch' | 'both' | 'front-left';
  /** glb 相对 public/assets/props/；缺失时用占位体 */
  glb?: string;
  /** 引脚名（可选，Lane 6 对齐旧 geometry/panel.json） */
  pinNames?: string[];
  /** 初始槽位：tray / 座 ID */
  initialSlot?: string;
  /** 目标芯座（如 UQ） */
  seat?: string;
  description?: string;
}

/** 芯座描述（props.json seats） */
export interface ChipSeatSpec {
  device: DeviceId;
  package: string;
  pinCount: number;
  pin1Mark: string;
  pos: [number, number, number];
  pitch?: number;
  bodyWidth?: number;
  source?: string;
}

/** 工具（props.json tools，如 ESD 芯片夹） */
export interface ToolSpec {
  glb: string;
  kind: string;
}

/**
 * 芯片当前所处阶段（交互流程机，CONTRACT §6.5 v0.3 规范词表）：
 * tray → inspect ⇄ tray；clamped → aligning → seated；任意未确认阶段可 cancel 回 tray / seated。
 * 兼容别名：inspecting ≡ inspect、inserting ≡ aligning（Lane 2 / SOP 08 旧称，见 CONTRACT v0.4）。
 */
export type ChipPhase =
  | 'tray'       // 在托盘/料盒中
  | 'inspect'    // 拿到眼前查看（抬起放大，可拖拽旋转 / 滚轮缩放）
  | 'clamped'    // 被芯片夹夹持
  | 'aligning'   // 对准 DIP 芯座
  | 'seated'     // 已入座压紧
  | 'inspecting' // 兼容别名 ≡ inspect
  | 'inserting'; // 兼容别名 ≡ aligning

/** 入座状态：插偏 / 反插 / 未压紧都属于可恢复的异常态 */
export type ChipState =
  | 'empty'
  | 'seated'
  | 'loose'
  | 'misaligned'
  | 'reversed';

export interface ChipInstanceState {
  seatId: ChipSeatId;
  phase: ChipPhase;
  state: ChipState;
  /** 当前芯片；null 表示空座 */
  chipId: ChipId | null;
  /** 相对芯座方向角（度）；0 正常，180 视为反插 */
  rotationDeg: number;
  /** 引脚错位量（可选），Lane 6/2 细化 */
  pinOffsets?: Record<string, number>;
  /** 最近一次反馈消息（HUD / 引导层可读） */
  lastFeedback?: string;
  // ---- Lane 2 仿真兼容字段（查看姿态 / 俯仰 / 缩放；缺省由交互层填） ----
  yawDeg?: number;
  inspectZoom?: number;
  pitchDeg?: number;
  rollDeg?: number;
}

export interface ChipTrayItem {
  chipId: ChipId;
  spec: ChipSpec;
}

// ---------------------------------------------------------------------------
// 应用壳 / 持久化（CONTRACT §5）
// ---------------------------------------------------------------------------

export type QualityTier = 'auto' | 'low' | 'medium' | 'high' | 'ultra';

export interface AppSettings {
  sound: boolean;
  language: 'zh' | 'en';
  /** 画质档位占位：当前不设帧率/面数限制，后期按档位落地 */
  qualityTier: QualityTier;
}

export interface CourseReportValues {
  [fieldKey: string]: string | number | null;
}

/** 全局存档（版本化；结构变更需升版本号并做兼容迁移） */
export interface SaveData {
  version: 1;
  currentCourse: CourseId | null;
  benches: Record<CourseId, BenchState>;
  /** 每课已连导线（渲染层）；仿真层归并为 Patch 后交 sim client */
  leads: Record<CourseId, Lead[]>;
  /** 每课报告值：reportValues[courseId][fieldKey] */
  reportValues: Record<CourseId, CourseReportValues>;
  settings: AppSettings;
  /** 芯片入座状态：chipStates[seatId]（跨课共享同一实训板芯片槽位） */
  chipStates: Record<ChipSeatId, ChipInstanceState>;
}

// ---------------------------------------------------------------------------
// 课程占位元数据（Lane 4 getCourse 接管后替换；此处仅供壳层占位渲染）
// ---------------------------------------------------------------------------

export interface PlaceholderCourseMeta {
  id: CourseId;
  title: string;
  titleShort: string;
  subtitle: string;
}
