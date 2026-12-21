# 跨 lane 接口契约（CONTRACT.md）

> 版本：v0.5.3（2026-12-22，Lane 3 修订；变更记录见文末 §7）  
> 维护者：Lane 3 `app`（后续修订由 app 写入本文件，并在文末「变更记录」登记；字段变更必须同步通知受影响 lane）
> 所有 lane 以此文件为共享接口的唯一事实来源；与各自进度文件冲突时以本文件为准。

## 0. 通用约定

- 仓库根：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，分支 `deepseek/lab-rewrite`。
- 新应用根：`apps/lab-next/`；静态资源：`apps/lab-next/public/assets/`；新美术源：`art/`；新文档：`docs/deepseek/`。
- 旧目录 `apps/lab3d/`、`apps/lab2d/`、`model-source/`、`docs/` 原文件只读，仅可读取/复制引用，禁止改动。
- `CourseId = '01' | '02' | '05' | '08' | '09'`（01 仪器使用、02 共射放大、05 差分放大、08 运放线性应用、09 RC 振荡）。
- 所有 lane 不执行 `git add/commit/push`、不切分支、不执行 `git reset/clean/checkout`。
- 单位约定：电压 V、电流 A、电阻 Ω、频率 Hz、时间 s（波形周期/时间轴在 UI 显示时可按 μs/ms 换算；`scope.timebaseUs` 单位 μs）。幅度默认用峰峰值 Vpp（有效值另给 `vrms`）。

## 1. 资产清单 `apps/lab-next/public/assets/manifest.json`

由 Lane 3 汇总生成（读取 Lane 5/6/4 各自清单）。路径相对 `public/assets/`：

```json
{
  "version": 1,
  "lab":   { "glb": "lab/lab.glb", "texturesDir": "lab/textures/", "anchors": "lab/anchors.json" },
  "props": { "trainer": "props/trainer.glb", "index": "props/props.json", "instruments": {}, "kits": {}, "chips": {}, "seats": {}, "tools": {} },
  "docs":  { "01": "docs/01/index.json", "02": "docs/02/index.json", "05": "docs/05/index.json", "08": "docs/08/index.json", "09": "docs/09/index.json" }
}
```

> v0.3 起：`props.json` 新增 `chips` / `seats` / `tools` / `trays` 段（结构见 §6.5）；`manifest.json` 汇总器读取后原样汇总，运行时探测存在性并降级。

各 lane 落地位置与文件名：

- Lane 5 `scene`：`public/assets/lab/lab.glb`、`public/assets/lab/textures/*`、`public/assets/lab/anchors.json`。  
  `anchors.json`：`{ "version": 1, "units": "m", "anchors": { "<anchorId>": { "pos": [x,y,z], "rot": [x,y,z], "scale": 1 } } }`，至少包含 `bench.seat`、`bench.camera`、`trainer.slot`、`psu.slot`、`afg.slot`、`scope.slot`、`millivolt.slot`、`handout.slot`、`report.slot`（可扩展）。
- Lane 6 `props`：`public/assets/props/trainer.glb`、`instruments/*.glb`、`kits/*.glb`、`props.json`。  
  `props.json`（由 Lane 6 依 `model-source` 几何导出，节点/端口 ID 必须与旧 `geometry.json` / `panel.json` / `kits/*.json` 对齐）：  
  `{ "version": 1, "trainer": { "ports": { "<portId>": { "pos": [x,y,z], "normal": [x,y,z], "label": "..." } } }, "instruments": { "scope": {...}, "afg": {...}, "psu": {...}, "dmm": {...}, "millivolt": {...} }, "kits": { "01": { "nodes": {...} }, ... } }`
- Lane 4 `ui`：`public/assets/docs/{01,02,05,08,09}/index.json`（沿用旧 `apps/lab3d/game/assets/course-documents/<id>/index.json` 结构并补充电子讲义/字段映射），以及 `handout-*.html`、`report-*.svg` 等的复制版。旧目录只读，复制后在新目录维护。

## 2. `apps/lab-next/src/types.ts`（Lane 3 主笔，Lane 2/4 可提需求）

```ts
export type CourseId = '01' | '02' | '05' | '08' | '09';
export type DeviceId = 'trainer' | 'psu' | 'afg' | 'scope' | 'dmm' | 'millivolt';
export type TerminalId = string; // 例：'port.+V'、'tp.B'、'CH1'、'OUT'、'GND'
export type LeadColor = 'red' | 'black' | 'blue' | 'gray' | 'yellow' | 'green' | 'probe-black' | 'probe-red' | 'clip-red' | 'clip-black' | 'clip-blue' | 'clip-gray';

export interface Endpoint { device: DeviceId; terminal: TerminalId; }

/** 一根已连好的导线（渲染层用） */
export interface Lead { id: string; color: LeadColor; a: Endpoint; b: Endpoint; }

/** 面板/连接关系（仿真层用）：从导线/跳线归并出的端子连通对 */
export interface Patch { id: string; from: Endpoint; to: Endpoint; kind?: 'lead' | 'jumper' | 'probe'; }

export interface ScopeChannelSettings { scaleVPerDiv: number; coupling: 'DC' | 'AC' | 'GND'; probeX: 1 | 10; enabled: boolean; positionDiv?: number; }
export interface ScopeSettings { ch1: ScopeChannelSettings; ch2: ScopeChannelSettings; timebaseUsPerDiv: number; triggerMode: 'AUTO' | 'NORMAL' | 'SINGLE'; triggerSource: 'CH1' | 'CH2'; triggerLevelV: number; running: boolean; }
export interface AfgSettings { wave: 'sine' | 'square' | 'triangle'; freqHz: number; ampVpp: number; offsetV: number; output: boolean; amplitudeUnit: 'Vpp' | 'Vrms'; }
export interface PsuRailSettings { voltage: number; enabled: boolean; currentLimitA?: number; }
export interface PsuSettings { pos: PsuRailSettings; neg: PsuRailSettings; tracking?: boolean; }
export interface DmmSettings { mode: 'dcV' | 'acV' | 'dcI' | 'acI' | 'ohm' | 'diode' | 'hz' | 'off'; range: string; red: Endpoint | null; black: Endpoint | null; }
export interface MillivoltSettings { rangeV: number; red: Endpoint | null; black: Endpoint | null; }
export interface TrainerSettings {
  courseId: CourseId;
  switches: Record<string, boolean | string>; // 例：02 的输入短接开关、05 的 TAIL SEL 与输入模式、09 的 LOOP / 阻容并入
  rp1?: number;          // 电位器 RP 位置（0..1 或按旧仿真定义）
  installedModules?: Record<string, string | null>; // 09：R1/R2/C1/C2 并入件
  feedbackCard?: string; // 08：反相/同相/加法/减法/积分
  chip?: string;         // 运放/晶体管型号或插位状态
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
export interface CaseSettings { courseId: CourseId; [key: string]: unknown } // 旧 analog-case / real-case 参数的 TS 映射，Lane 2 细化
export interface KitState { courseId: CourseId; installed: Record<string, string | null>; loose?: string[] } // 插接件安装状态，Lane 2 细化

export interface BenchInput {
  courseId: CourseId;
  state: BenchState;
  caseSettings: CaseSettings;
  patches: Patch[];
  leads: Lead[];
  kit: KitState;
  chips?: ChipInstanceState[]; // §6.5.5；缺省视为全部 seated
}
```

### 2.1 芯片类型（v0.3，详见 §6.5）

```ts
export type ChipId = string;
export type ChipSeatId = string;
export interface ChipSpec { id: ChipId; label: string; package: 'DIP-8'|'DIP-14'|'DIP-16'|'DIP-20'|'DIP-24'|'DIP-28'|'TO-92'|'SIP'; pins: number; pinMark: 'dot'|'notch'|'both'|'front-left'; glb?: string; pinNames?: string[]; initialSlot?: string; seat?: string; }
export interface ChipSeatSpec { device: DeviceId; package: string; pinCount: number; pin1Mark: string; pos: [number,number,number]; pitch?: number; bodyWidth?: number; source?: string; }
export interface ToolSpec { glb: string; kind: string; }
export type ChipPhase = 'tray' | 'inspect' | 'clamped' | 'aligning' | 'seated' | 'returning';
export type ChipState = 'empty' | 'seated' | 'loose' | 'misaligned' | 'reversed';
export interface ChipInstanceState { seatId: ChipSeatId; phase: ChipPhase; state: ChipState; chipId: ChipId | null; rotationDeg: number; pinOffsets?: Record<string, number>; lastFeedback?: string; }
```

## 3. 仿真接口 `apps/lab-next/src/sim/index.ts`（Lane 2 主权）

```ts
export function solveCourse(input: BenchInput): SimOutput;           // 同步纯函数
export function createSimClient(): SimClient;                        // Web Worker 封装（同构回退：Worker 不可用时同步）

export interface SimClient {
  solve(input: BenchInput): Promise<SimOutput>;  // 内部递增 generation，旧 generation 的结果丢弃
  dispose(): void;
}

export interface ScopeTrace {
  connected: boolean;          // 探头/通道是否接到有效节点
  samples: number[];           // 一屏采样（归一化到 -1..1 或电压），用于绘制波形，Lane 2 定义并写注释
  samplesUnit: 'normalized' | 'volt';
  vpp: number | null;          // V
  vrms: number | null;         // V
  freqHz: number | null;       // Hz
  periodUs: number | null;     // μs
}
export interface MeterReading { value: number | null; unit: string; display: string; overload?: boolean; needle01?: number; }
export interface SimFault { code: string; message: string; severity: 'info' | 'warn' | 'error'; }

export interface SimOutput {
  dmm: MeterReading;                     // 万用表读数（display 为 3.5 位 LCD 字符串）
  meter: MeterReading;                   // 交流毫伏表读数（needle01: 0..1 指针位置）
  powered: boolean;                      // 正电源轨是否有效上电
  negativePowered: boolean;              // 负电源轨是否有效上电
  fault: SimFault | null;                // 最严重故障/告警（短路、过载、反接等）
  oscillating: boolean;                  // 09 闭环是否起振（其余课程恒 false）
  scope: { ch1: ScopeTrace; ch2: ScopeTrace };
  // 可扩展字段（Lane 2 追加，向后兼容）：
  nodeVoltages?: Record<string, number>;
  warnings?: SimFault[];
  chipStatus?: Record<string, { phase: ChipPhase; ok: boolean; code: string | null }>; // §6.5.5
  oscFreqHz?: number | null;
}

/** Worker 协议（Lane 2 实现，Lane 3 对接） */
// main -> worker: { type: 'solve', id: number, generation: number, input: BenchInput }
// worker -> main: { type: 'result', id: number, generation: number, output: SimOutput }
// worker -> main: { type: 'error', id: number, generation: number, message: string }
```

- 黄金测试：`apps/lab-next/tests/sim/**`，用 Node 直跑（`node --test` 或 npm script），须复刻旧 `npm run check:analog` 的用例与容差，并覆盖五实验。
- 端口/节点 ID：以 Lane 6 的 `props.json` 与旧 `apps/lab3d/game/assets/analog-v2/geometry.json`、`real-case/panel.json`、`kits/*.json` 为准，Lane 2 不另造 ID。

## 4. 课程接口 `apps/lab-next/src/course/index.ts`（Lane 4 主权）

```ts
export function getCourse(id: CourseId): CourseSpec;
export function scoreSubmission(courseId: CourseId, progress: CourseProgress): ScoreResult;

export interface CourseMeta { id: CourseId; title: string; titleShort: string; subtitle: string; objectives: string[]; instruments: string[]; durationMin?: number; accent?: string; }
export interface CourseTask { id: string; text: string; measure?: string; }
export interface ReportTable { id: string; title: string; columns: string[]; rows: ReportRow[]; }
export interface ReportRow { id: string; cells: (string | { fixed: string } | { input: 'number' | 'text'; unit?: string; key: string; tolerance?: { ref: number; rel: number } | null })[]; }
export interface ReportModel { tables: ReportTable[]; guideFields?: Record<string, { page: number; field: number } | number>; }

export interface GuideContext { state: BenchState; sim: SimOutput | null; report: Record<string, unknown>; }
export interface GuideStep {
  id: string; title: string; instruction: string; why: string; observe?: string;
  target?: { kind: 'port' | 'terminal' | 'device' | 'document' | 'reportField' | 'switch' | 'knob' | 'button' | 'card'; device?: DeviceId; id?: string; label?: string };
  done: (ctx: GuideContext) => boolean;
  hint?: string;
}
export interface AutoDemoStep { id: string; title: string; narration: string; apply: (draft: BenchState) => void; waitMs?: number; }

export interface CourseSpec {
  meta: CourseMeta;
  tasks: CourseTask[];
  report: ReportModel;
  guide: GuideStep[];
  autoDemo: AutoDemoStep[];
  documents: { indexUrl: string; handoutUrl: string; reportPrintUrl: string; reportPages: string[] };
}
export interface ScoreResult { total: number; max: number; passed: boolean; items: { id: string; label: string; ok: boolean; score: number; detail?: string }[]; }
export interface CourseProgress { reportValues: Record<string, string | number | null>; guideDone?: string[]; startedAt?: number; submittedAt?: number; }
```

- `guide[].done` 只读 `GuideContext`，不直接读写 DOM；UI 层按 `target` 做高亮/镜头引导。
- 报告表格字段必须与 `public/assets/docs/<id>/report-*.svg` 的输入区对齐（`guideFields` 映射沿用旧 `original-documents.js` 规则，01 特殊：`page/row/col` 键）。

## 5. 应用壳与状态（Lane 3）

- `src/state/**`：`SaveData`（版本号、当前课程、每课 `BenchState`、每课 `Lead[]`、报告值、设置、画质档位占位、芯片入座状态 `chipStates`）持久化到 `localStorage`（键 `lab-next:v1:*`，存档键 `lab-next:v1:save`），支持导出/重置。结构变更需升版本并兼容旧数据。
- `src/ui/**`（Lane 4）为无框架组件（原生 TS + DOM/CSS），由 Lane 3 的 shell 挂载：封面/选课、HUD、引导时间线、文档与报告查看器、提交与复核；Lane 3 只提供挂载点与事件总线，不写 Lane 4 的文件。
- 事件总线：`src/core/bus.ts`，基础事件含 `course:enter`、`course:exit`、`state:changed`、`sim:updated`、`guide:step`、`doc:open`、`report:submit`；`state:changed` 带 `scope: bench|report|settings|chip` 与可选 `courseId`。
- v0.3 起芯片事件（§6.5）：`chip:inspect`、`chip:inspect-close`、`chip:clamp`、`chip:align`、`chip:seat`、`chip:eject`、`chip:feedback`、`chip:cancel`。

## 6. 文档/审计路径

- 五实验 SOP：`docs/deepseek/sop/00-总则.md`、`01-常用电子仪器.md`、`02-单级共射放大.md`、`05-差分放大.md`、`08-运放线性应用.md`、`09-RC振荡.md`。
- 旧流程审计：`docs/deepseek/sop/AUDIT-codex-flows.md`。
- 引导/自由/自动演示验收矩阵：`docs/deepseek/sop/ACCEPTANCE-matrix.md`。
- 问题单：`docs/deepseek/qa/ISSUES.md`；RSI：`docs/deepseek/RSI/{PLAYBOOK,STATE,QUEUE,LOG}.md`（Lane 7）。
- 团队状态：`docs/deepseek/team/TEAM_STATE.md`（Chief 维护）；各 lane 进度：`docs/deepseek/team/<lane>.md`。

## 6.5 芯片取放 / 查看 / 夹持 / 入座交互契约（v0.3，v0.4 细化）

> 本节 v0.2 旧版（2026-12-21）已并入本版，只保留这一节；旧词表 `inspecting` / `inserting` 仅作兼容别名保留（见 §6.5.1）。
>
> 产品定位：课前云端预习模拟，学生能独立照做；交互要真实、可发现、有反馈。芯片交互覆盖「查看丝印/缺口/1 脚 → 夹持 → 对准芯座 → 入座压紧 → 拔出换芯片」全流程。无 3D 模型时用占位体，接口按 `ChipInstanceState` 落位，Lane 6 模型到位后直接替换。

### 6.5.1 状态机（ChipPhase × ChipState）

- `tray`：芯片在托盘/料盒；点击芯片 → `inspect`。
- `inspect`：拿到眼前抬起放大；可拖拽旋转、滚轮缩放，看清丝印、缺口、1 脚圆点；`Esc`/关闭 → 回 `tray`。
- `clamped`：被 ESD 芯片夹夹持；随后进入 `aligning`。
- `aligning`：对准 DIP 芯座；拖拽绕竖直轴旋转，`rotationDeg` 实时回写；`Esc`/取消 → 回 `tray`。
- `seated`：入座压紧；可 `eject` 拔出回托盘。
- 入座异常态（可恢复）：
  - `loose`：已放下但未压紧；再压紧 → `seated`。
  - `misaligned`：引脚偏斜未对准插孔；可重对齐或拔出。
  - `reversed`：芯片反插（缺口/1 脚方向错 180°）；需旋转 180° 重对齐或拔出。
- 稳定状态只有 `tray`（未入座）与 `seated`（已入座压紧）；`Esc` 取消未确认步骤时回到上一个稳定状态。
- **兼容别名（v0.4 登记）**：规范词表为 `tray | inspect | clamped | aligning | seated | misaligned | reversed | loose`；`inspecting` ≡ `inspect`、`inserting` ≡ `aligning`。Lane 2 仿真侧须接受两组别名并归一到规范词表；壳层/交互层对外只发规范词表。

### 6.5.2 事件总线载荷

| 事件 | 载荷 |
|---|---|
| `chip:inspect` | `{ chipId, seatId? }` |
| `chip:inspect-close` | `{ seatId? }` |
| `chip:clamp` | `{ chipId, seatId }` |
| `chip:align` | `{ seatId, rotationDeg }` |
| `chip:seat` | `{ seatId, chipId, state, rotationDeg }` |
| `chip:eject` | `{ seatId }` |
| `chip:feedback` | `{ seatId, code, message, severity: 'info'|'warn'|'error' }` |
| `chip:cancel` | `{ seatId, fromPhase }` |
| `chip:phase` | `{ seatId, phase: ChipPhase | ChipState, chipId, state?, rotationDeg? }`；阶段变化（含 inspect/clamped/aligning）实时广播，Lane 4 chip-hint 据此同步内存阶段，不依赖持久化回读 |

### 6.5.3 props.json 扩展（Lane 6 主权）

```jsonc
{
  "chips": {
    "uA741": {
      "model": "uA741", "glb": "chips/uA741.glb", "silkscreen": "µA741CN",
      "notch": "left", "pin1Mark": "left", "package": "DIP-8", "pinCount": 8,
      "pins": ["NULL1","INV","NON","VEE","NULL5","OUT","VCC","NC"],
      "initialSlot": "tray", "seat": "UQ"
    }
  },
  "seats": { "UQ": { "device": "trainer", "package": "DIP-8", "pinCount": 8, "pin1Mark": "front-left", "pos": [x,y,z], "pitch": 0.00254, "bodyWidth": 0.00762, "source": "panel.json" } },
  "tools": { "chipClip": { "glb": "tools/chip-clip.glb", "kind": "esd_ic_tweezer" } },
  "trays": { }
}
```

- 芯座 ID 以 `seats` 键为准（如 `UQ` = DIP-8 运放座）；芯片 `seat` 指向目标芯座。
- 方向识别：`pin1Mark` / `notch` 决定正反判据；旋转角 0° 为正常，≈180° 判反插，其余超差判 `misaligned`。
- 镜头规则：查看、夹持、对准期间保持焦点在芯片/芯座，不丢失视角；入座或取消后回到入座视角。

### 6.5.4 持久化

- 每芯座一条 `ChipInstanceState`，存入 `SaveData.chipStates[seatId]`；跨课共享同一实训板槽位。
- 临时阶段（inspect/clamped/aligning）不写入座结果；异常态与 `seated` 结果持久化，刷新后可恢复。

### 6.5.5 仿真输入 / 输出细化（v0.4，对齐 Lane 2）

`BenchInput` 增补可选芯片列表（缺省视为全部 `seated`，不阻断旧用例）：

```ts
interface BenchInput {
  // ... §2 既有字段
  chips?: ChipInstanceState[];  // 缺省视为全部 seated
}
```

`ChipInstanceState` 由交互层完整透传，字段含 `seatId`、`phase`、`state`、`chipId`、`rotationDeg`、`yawDeg?`、`inspectZoom?`、`pitchDeg?`、`rollDeg?`、`lastFeedback?`；仿真侧按 `chipId` 与 `seatId` 双路查表寻址。

`SimOutput` 增补芯片状态回读与振荡频率：

```ts
interface SimOutput {
  // ... §3 既有字段
  chipStatus?: Record<seatId, { phase: ChipPhase; ok: boolean; code: string | null }>;
  oscFreqHz?: number | null;      // 09 起振频率（Hz）；非振荡课程为 null
}
```

**故障码枚举**（`chipStatus[seatId].code` 与 `SimFault.code` 共用）：

| 故障码 | 含义 | 严重度倾向 |
|---|---|---|
| `chip_reversed` | 芯片反插（缺口/1 脚方向错 180°） | error |
| `chip_misaligned` | 插偏，引脚未全部入孔 | warn |
| `chip_loose` | 未压紧/翘起，接触不良 | warn |
| `chip_missing` | 未入座，器件不接入电路 | error |
| `ground_not_common` | 信号源/示波器/毫伏表地夹未共地 | error |
| `short_circuit` | 输出/电源短接 | error |
| `power_wiring` | 电源接线缺失或错误 | error |
| `circuit_nonconvergent` | 电路不收敛 | warn |
| `transient_failed` | 瞬态求解失败 | warn |
| `wiring_fault` | 其它接线故障 | warn |

**读数单位约定**（§0 重申，仿真/UI 一致）：电压 V（峰峰值 Vpp，有效值另给 `vrms`）、电流 A、电阻 Ω、频率 Hz、时间 s；示波器时间轴 `timebaseUsPerDiv` 单位 μs，波形周期 `periodUs` 单位 μs；`dmm.mode = 'ohm'` 时读数单位 Ω。UI 显示可按 μs/ms 换算，但仿真输出字段单位保持本约定。

### 6.5.6 就绪事件、`window.__lab` 探针与课程直达（v0.5）

**ready 语义**：`window.__lab.ready` 只能在以下条件全部满足后置 `true`：
1. `lab.glb` 场景加载 settled（成功加载进场景，或失败 / 缺失降级占位）；
2. props.json、仪器 GLB、引线 `allSettled` 完成；
3. `assembleChips()` 已执行；
4. 首帧渲染已挂载。

加载期间 `__lab.phase = 'loading'`、`ready = false`；就绪后 `phase = 'ready'`。就绪后壳层清除「正在加载…」状态文案。`lab:ready` DOM 事件与 `__lab.ready` 同步派发，载荷 `{ chips: boolean, failed: string[] }`。

**`window.__lab` 探针形状（QA / E2E 只读）**：

```ts
window.__lab = {
  ready: boolean;
  courseId: string | null;
  labLoaded: boolean;                 // lab.glb 是否已 settled
  phase: 'loading' | 'ready';
  app: SceneApp;                      // 控制器实例（验收钩子入口）
  chips: ChipProbe[] | null;
  failedAssets: string[];
  hudReadings: {
    nodeVoltages: Record<string, number>;
    dmm: SimOutput['dmm'] | null;
    meter: SimOutput['meter'] | null;
    powered: boolean;
    negativePowered: boolean;
    fault: SimOutput['fault'];
    oscillating: boolean;
    chipStatus: SimOutput['chipStatus'];
    oscFreqHz: number | null;
  };
  simOutput: SimOutput | null;
  chip: ChipProbe | null;
};

interface ChipProbe {
  seatId: string;
  chipId: ChipId | null;
  phase: ChipPhase | ChipState;
  state: ChipState | null;
  rotationDeg: number;
  held: boolean;
  /** 控制器已装配（runner 据此判断芯片交互钩子可用）。 */
  hasController: boolean;
}
```

- `hudReadings` / `simOutput` 与 `renderReadings(output)` 同源，每次 `solve()` 成功后刷新；`nodeVoltages` 直接取 `output.nodeVoltages` 的键，不另造键名。
- `chip` 字段随 `chip:phase / chip:inspect / chip:clamp / chip:align / chip:seat / chip:press / chip:eject / chip:return / chip:swap / chip:cancel / chip:feedback` 事件刷新。
- **02 `nodeVoltages` 键名（当前 sim 实现）**：`ch1Tip, ch1Gnd, ch2Tip, ch2Gnd, meterTip, meterGnd, dmmRed, dmmBlack`（仅已接线的键存在）；当前 `nodeVoltages` **不含 B/C/E 电极键**。Vb/Vc/Ve 由万用表红表笔接 B/C/E 时的 `dmmRed` 对地读数给出，`VBE = Vb − Ve`、`UCE = Vc − Ve` 由 UI / 测试侧相减；B/C/E 电极节点直读属 Lane 2 待补。

**芯片 QA 测试钩子（仅测试用，非用户操作入口）**：`window.__lab.app.setRotationDeg(deg: number)`（`SceneApp` 公有方法）转交内部 `ChipController`：在 `inspect` / `aligning` 阶段设置 `rotationDeg`，同步 `held.group.rotation.y` 并经 `chip:align` / `chip:phase` 广播；非这两个阶段不生效。调用后 `SceneApp` 立即 `publishProbe()`，使 `__lab.chip.rotationDeg` 立刻反映新值。`ChipController.snapshot()` 返回的 `ChipProbe` 携带 `rotationDeg` 与 `hasController: true`（runner 据此判断钩子可用）。E2E 据此确定性判定：反插 180° → `reversed`、偏 45°~90° → `misaligned`、0° → `loose`，不必依赖像素级拖拽。

**课程直达**：`?lab=<courseId>`（查询参数；`#lab/<courseId>` 兼容）进入实验，`courseId ∈ {01,02,05,08,09}`。

**降级规则**：单器材 GLB 加载失败只降级该件，不阻塞其它器材与后续芯片装配；加载器注册 `MeshoptDecoder`，单件超时（默认 9s）重试 1 次，仍失败记入 `failedAssets`。切课时页面卸载取消未完成的 lab.glb fetch，`net::ERR_ABORTED` 属预期（导航导致，不计失败）。

### 6.5.7 引线 / 探头索引（Lane 6 `props.json.leads`）

渲染层按 `Lead.kind` 选 GLB，缺省由 `Lead.color` 映射；GLB 缺失/加载失败回退 `TubeGeometry`。索引键与 GLB 路径：

| kind | GLB | 类型 / 颜色 |
|---|---|---|
| `banana-red` | `leads/LEAD_BANANA_RED.glb` | 香蕉线 / 红 |
| `banana-black` | `leads/LEAD_BANANA_BLACK.glb` | 香蕉线 / 黑 |
| `clip-red` | `leads/LEAD_CLIP_RED.glb` | 鳄鱼夹线 / 红 |
| `clip-black` | `leads/LEAD_CLIP_BLACK.glb` | 鳄鱼夹线 / 黑 |
| `probe-ch1` | `leads/LEAD_SCOPE_CH1.glb` | 示波器探头 / CH1 |
| `probe-ch2` | `leads/LEAD_SCOPE_CH2.glb` | 示波器探头 / CH2 |
| `probe-dmm-red` | `leads/LEAD_DMM_RED.glb` | 万用表探头 / 红 |
| `probe-dmm-black` | `leads/LEAD_DMM_BLACK.glb` | 万用表探头 / 黑 |

其余 `leads/ADAPTER_BNC_T.glb`、`LEAD_BNC_BREAKOUT.glb`、`LEAD_BNC_PATCH.glb`、`RACK_PROBE.glb` 为附件/挂架，按 `props.json.leads` 锚点挂位，不参与引线连通渲染。

### 6.5.8 课程运行 ctx 只读快照（T5-SOP-04，v0.5.3）

课程引导谓词（`GuideStep.done(ctx)`）在原有 `ctx.state / ctx.sim / ctx.report` 之外，新增结构化只读快照 **`ctx.lab`**（类型 `LabSnapshot`，定义于 `src/course/types.ts`；默认空值工厂 `emptyLabSnapshot()` 于 `src/course/_helpers.ts`）。快照由 `UiController.buildLabSnapshot()` 在 `state:changed`、`sim:updated`、芯片事件后重建，动作发生后同帧/下一帧谓词即可读到新值；**只读**，不回写持久化状态，不破坏 `__lab` 结构与 `__lab.ready` 时序。

| 字段路径 | 类型 | 来源（实时状态） | 更新时机 |
|---|---|---|---|
| `ctx.lab.psu.posOn` | `boolean` | `BenchState.psu.pos.enabled` | 电源正路使能切换后 |
| `ctx.lab.psu.negOn` | `boolean` | `BenchState.psu.neg.enabled` | 电源负路使能切换后 |
| `ctx.lab.psu.posVoltage` | `number \| null` | `BenchState.psu.pos.voltage` | 正路电压调节后 |
| `ctx.lab.psu.negVoltage` | `number \| null` | `BenchState.psu.neg.voltage` | 负路电压调节后 |
| `ctx.lab.afg.on` | `boolean` | `BenchState.afg.output`（与 `outputOn` 同义） | 信号源输出使能切换后 |
| `ctx.lab.afg.outputOn` | `boolean` | `BenchState.afg.output` | 同上 |
| `ctx.lab.afg.freqHz` | `number \| null` | `BenchState.afg.freqHz` | 频率调节后 |
| `ctx.lab.afg.vpp` | `number \| null` | `BenchState.afg.ampVpp` | 幅度调节后 |
| `ctx.lab.afg.offset` | `number \| null` | `BenchState.afg.offsetV` | 偏置调节后 |
| `ctx.lab.leads.ch1Tip` | `EndpointRef \| null` | `Lead[]` 中 `scope/ch1` 端点对端（未接线 null） | 导线连/拆后 |
| `ctx.lab.leads.ch1Gnd` | `EndpointRef \| null` | 探头地端（当前 props 未定义独立地端，恒 null；保留键） | 导线连/拆后 |
| `ctx.lab.leads.ch2Tip` | `EndpointRef \| null` | `Lead[]` 中 `scope/ch2` 端点对端 | 导线连/拆后 |
| `ctx.lab.leads.ch2Gnd` | `EndpointRef \| null` | 探头地端（同上，恒 null） | 导线连/拆后 |
| `ctx.lab.leads.dmmRed` | `EndpointRef \| null` | `Lead[]` 中 `dmm/red` 端点对端 | 导线连/拆后 |
| `ctx.lab.leads.dmmBlack` | `EndpointRef \| null` | `Lead[]` 中 `dmm/black` 端点对端 | 导线连/拆后 |
| `ctx.lab.leads.all` | `{a: EndpointRef, b: EndpointRef}[]` | 当前课全部已连导线原始端点对（兜底穷举） | 导线连/拆后 |
| `ctx.lab.trainer.switches` | `Record<string, boolean \| string>` | `BenchState.trainer.switches`（浅拷贝） | 实训板开关切换后 |
| `ctx.lab.chip.phase` | `string` | 内存 `livePhase` 优先，回退 `ChipInstanceState.phase`，再回退 `'tray'` | 芯片事件后 |
| `ctx.lab.chip.state` | `string \| null` | `ChipInstanceState.state`（空座 null） | 芯片事件后 |
| `ctx.lab.chip.seatId` | `string` | 芯座 ID（`UQ`） | 装配时固定 |
| `ctx.lab.chip.chipId` | `string \| null` | `ChipInstanceState.chipId`（空座 null） | 芯片事件后 |
| `ctx.lab.chip.rotationDeg` | `number` | `ChipInstanceState.rotationDeg` | 芯片对齐/入座后 |
| `ctx.lab.sim` | `Record<string, unknown> \| null` | 最近一次 `SimOutput` 透传（未仿真 null）；与 `__lab.simOutput` 同源 | 每次 solve 后 |

`EndpointRef = { device: string; terminal: string }`，与 `src/types.ts Endpoint` 结构一致。已有 sim 读数（`SimOutput.dmm/meter/powered/negativePowered/fault/oscillating/scope/nodeVoltages/warnings/oscFreqHz/chipStatus`）继续经 `ctx.sim` 与 `ctx.lab.sim` 透传，谓词无需重复解析。

## 7. 变更记录

- v0.1 2026-12-21 Chief：首版落盘（类型骨架、sim/course API、资产清单、目录约定）。
- v0.2 2026-12-21 Lane 3：应用壳/状态/总线落地——`SaveData` 增补每课 `Lead[]`、报告值、设置、芯片状态字段；挂载点 `cover/hud/timeline/doc`；事件增补 `course:exit`、`state:changed` 作用域；清单运行时探测与占位降级。
- v0.3 2026-12-21 Lane 3（Chief 审定产品定位）：产品定位为「真实大学实验课课前云端预习模拟」，非游戏化通关；新增 §6.5 芯片取放/查看/夹持/入座交互契约（状态机、事件载荷、props.json `chips/seats/tools/trays` 扩展、镜头与持久化规则）；类型增补 §2.1；清单汇总器纳入 chips/seats/tools。
- v0.4 2026-12-22 Lane 3：合并 §6.5 重复块（v0.2 正文并入 v0.3，仅留一节）；登记兼容别名 `inspecting ≡ inspect`、`inserting ≡ aligning`（Lane 2 侧接受别名并归一）；§6.5.5 合入仿真细化——`BenchInput.chips`、`SimOutput.chipStatus`、故障码枚举（chip_reversed/misaligned/loose/missing、ground_not_common、short_circuit、power_wiring、circuit_nonconvergent、transient_failed、wiring_fault）与读数单位约定；§6.5.6 登记 `lab:ready` 事件（`__lab.ready/chips/failed`）与 `?lab=` 课程直达；§6.5.7 登记引线/探头 GLB 索引与 TubeGeometry 兜底；新增 `chip:phase` 事件载荷。
- v0.4.1 2026-12-22 Lane 3：芯片控制器命令事件「订阅 + emitOwn 防自触发」守卫。`bus.emit` 同步遍历订阅者，而 `ChipController` 既订阅同一批命令事件、内部阶段切换时又对外 emit 同名事件，未加守卫会回环触发自身处理器，造成同步栈溢出 / async 无限递归（被 bus try/catch 吞成海量 console.error）。现控制器增加 `emittingOwn` 重入守卫与 `emitOwn()` 方法，`bindBus` 各处理器开头跳过内部广播；守卫覆盖 `chip:inspect / chip:clamp / chip:align / chip:seat / chip:press / chip:eject / chip:return / chip:swap / chip:cancel`。`chip:phase / chip:feedback / chip:inspect-close` 无订阅回环，仍直连 `bus.emit`。命令事件契约与载荷不变，Lane 4 chip-hint 按钮仍经 bus 发命令。
- v0.5 2026-12-22 Lane 3：`window.__lab` QA 探针契约落地。ready 语义收紧为「lab.glb settled + props/仪器/引线 allSettled + assembleChips + 首帧」全部满足后置位；探针扩展 `ready/courseId/labLoaded/phase/app/chips/failedAssets/hudReadings/simOutput/chip`，`hudReadings`/`simOutput` 与 `renderReadings` 同源、每次 solve 后刷新，`chip` 随芯片事件刷新；新增芯片 QA 测试钩子 `setRotationDeg(deg)`（仅测试用），支持确定性判定 reversed/misaligned/loose；登记 02 `nodeVoltages` 真实键名（ch1Tip/ch1Gnd/ch2Tip/ch2Gnd/meterTip/meterGnd/dmmRed/dmmBlack，无 B/C/E 电极键）；favicon 空图标消除控制台 404；切课卸载取消 lab.glb 导致的 `ERR_ABORTED` 属预期。修复 `THREE.GLTF` 命名空间不存在导致的 TS2694（改为从 GLTFLoader 模块导入 `type GLTF`）。
- v0.5.1 2026-12-22 Lane 3：QA 钩子层级对齐 runner。`__lab.app` 为 `SceneApp` 实例，原 `setRotationDeg` 仅存在于 `ChipController`，runner 调 `lab.app.setRotationDeg` 取不到函数；现 `SceneApp` 增加公有方法 `setRotationDeg(deg)` 转交内部控制器，调用后立即 `publishProbe()` 刷新探针；`ChipProbe.snapshot()` 增补 `hasController: true`（runner 据此判断钩子可用），并保留 `rotationDeg`。控制器侧 `setRotationDeg` 已核对同步 `held.group.rotation.y`、`rotationDeg`、`emitOwn('chip:align')`、`broadcast('chip:phase', { rotationDeg })`。
- v0.5.2 2026-12-22 Lane 3（T5-5 边界 / T5-9 HUD 与机位）：① 芯片状态机边界加固——`clamp()` 异步流程加 `busy` 重入锁防连点并发重复挂夹；操作中再点托盘芯片忽略，避免旧模型孤儿化；`eject()` 把芯片复位回托盘原位；`cancel()` 持久化清空芯座并复位模型；dispose 统一退订 bus / keydown / pointer / wheel / resize 监听，异步 GLB 就绪后加 `disposed` 守卫；入座异常反馈码对齐 Lane 2 规范码 `chip_reversed / chip_misaligned / chip_loose`。② HUD 布局契约：`index.html :root` 定义 `--hud-left-w / --hud-right-w / --hud-top`；`#shell-timeline` 左栏、`#shell-hint` 右上读数卡之下、`#shell-status` 居中于两栏之间且空内容隐藏；读数卡与 chip 卡同宽对齐；媒体查询 `max-width:1500px`、`max-height:800px` 收紧。③ 相机首帧按 `anchors.json` 锚点实算（不用房间包围盒估距）：换算 `posThree=[x,z,-y]`；`trainer.slot` → three `(ref.x,ref.y,ref.z)`，学生侧为 three **-Z**，相机置于 trainer 的 -Z 一侧。注视点 `target=(ref.x, ref.y+0.10, ref.z)`；相机 `pos=target+(0,+0.85,-1.35)`（y≈1.74m、俯角≈31°、距离≈1.60m，FOV 45；高度 0.75–0.95、后距 1.25–1.45 可调）；加载完成立即 `snap()` 就位。`camera.setViewOffset` 可见区 `x=左宽+16、y=顶栏H、w=W−左宽−右宽−32、h=H−顶栏−40`，resize / 进课 / `?lab=08` 后重算。④ 探针两阶段（ready false/true）形状保持合法：`chip:null`、`chips:null`、`failedAssets:[]`、`hudReadings` 初值；核心 `lab.glb` 失败记入 `failedAssets` 但保留占位不静默崩溃。
- v0.5.3 2026-12-22 Lane 3（L3-W6-1，T5-SOP-04 ctx 暴露）：课程 `GuideContext` 新增结构化只读快照 `ctx.lab`（`LabSnapshot`），覆盖 `psu`（posOn/negOn/posVoltage/negVoltage）、`afg`（on/outputOn/freqHz/vpp/offset）、`leads`（ch1Tip/ch1Gnd/ch2Tip/ch2Gnd/dmmRed/dmmBlack/all）、`trainer.switches`、`chip`（phase/state/seatId/chipId/rotationDeg）；sim 读数经 `ctx.sim`/`ctx.lab.sim` 透传。类型与默认空值工厂 `emptyLabSnapshot()` 落 `src/course/types.ts`、`src/course/_helpers.ts`；快照在 `UiController.buildLabSnapshot()` 装配，随 `state:changed`/`sim:updated`/芯片事件重建，同帧或下一帧可读；不回写状态、不改动 `__lab` 探针结构与 ready 时序。字段路径/类型/来源/更新时机见 §6.5.8。