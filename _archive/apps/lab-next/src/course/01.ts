import type { CourseSpec, GuideStep } from './types';
import { afgOff, band, docUrls, fixed, getState, labSnapshot, num, reportFilled, text } from './_helpers';

/**
 * 表 1 信号测量（对齐 SOP 01 §5.1 / §7）：
 * 频点 100 / 1000 / 10000 / 50000 Hz；各行幅值按 SOP 给定，不再全用 2.263 Vpp。
 * Vrms = Vpp/(2√2) ≈ 0.3536·Vpp；毫伏表读有效值，示波器读 Vpp。
 */
const FREQ_ROWS = [
  { f: 100, periodUs: 10000, vpp: 0.566, vrms: 0.2, vrmsRel: 0.15 },
  { f: 1000, periodUs: 1000, vpp: 2.263, vrms: 0.8, vrmsRel: 0.015 }, // Lane 2 黄金 0.800 Vrms ±0.015
  { f: 10000, periodUs: 100, vpp: 1.0, vrms: 0.354, vrmsRel: 0.15 },
  { f: 50000, periodUs: 20, vpp: 3.0, vrms: 1.061, vrmsRel: 0.15 },
];
/** 二极管正向导通区间 0.4–0.9 V（黄金 0.652 V）；三极管各格仅定性记录 */
const DEVICE_ROWS = [
  { id: 'ab', label: 'A / B', isDiode: true },
  { id: '12', label: '1 / 2', isDiode: false },
  { id: '13', label: '1 / 3', isDiode: false },
  { id: '23', label: '2 / 3', isDiode: false },
];

const guide: GuideStep[] = [
  {
    id: '01:handout',
    title: '阅读实验讲义',
    instruction: '打开实验讲义，确认本课四个频点、信号幅值口径（Vpp/Vrms）与器件测量对象。',
    why: '先弄清各仪表测点、公共地与量程选择，避免上电后反复拆线、接错档位。',
    observe: '在讲义与报告中找到表 1 四行与表 2 四行组合。',
    target: { kind: 'document', id: 'handout' },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true,
  },
  {
    id: '01:parallel-wire',
    title: '信号源、示波器、毫伏表并联到同一信号与公共地',
    instruction: '信号源探头接 SIG、地夹接 GND.1；CH1 探头接并联小孔、地夹接 GND.2；毫伏表测量夹接并联小孔、地夹接 GND.3。三表信号端同为 in，地夹同为 gnd。',
    why: '同一信号多点测量必须共地，否则波形基准不一致，读数失去可比性；不得把两个被测点短接。',
    observe: '三根信号线信号端并接在同一接点，三根地线并接在公共地；任一仪表地夹接到非 gnd 节点应触发故障。',
    target: { kind: 'port', device: 'afg', id: 'KIT.SIG', label: 'SIG 信号端' },
    // T5-SOP-04：读 ctx.lab 快照判定接线（ch1Tip/dmmRed 已连）；gen/meter 表笔端点快照未暴露，回退旧 state 键。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端目标器件。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      const genTip = getState(ctx, 'leads.genTip');
      const meterTip = getState(ctx, 'leads.meterTip');
      return Boolean(lab.leads.ch1Tip && (lab.leads.dmmRed || meterTip) && genTip);
    },
  },
  {
    id: '01:set-signal',
    title: '设置正弦波并逐频点复核波形',
    instruction: 'FUNC 选正弦，OFST 置 0；按表逐行设置频率与幅值（见表 1 各行），打开 MAIN 输出；示波器 AUTO 后微调，保证 1~8 个周期、峰峰占 1.8~7.6 格、不出屏。',
    why: '先定波形/频率/幅值再加到被测板；偏移为 0 保证信号对称。',
    observe: '频率与设定偏差 ≤0.2%（1 kHz 档 ≤2 Hz）；波形完整可读、上下限在 ±4 格内。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    done: (ctx) => FREQ_ROWS.every((r) => reportFilled(ctx, `f_${r.f}`) && reportFilled(ctx, `vpp_${r.f}`)),
  },
  {
    id: '01:read-scope',
    title: '读示波器频率、周期、Vpp、Vrms 记入表 1',
    instruction: '从 CH1 读取实测频率、周期（μs = 1e6/f）、峰峰值 Vpp 与有效值 Vrms，记入表 1 对应行。',
    why: '建立峰峰值与有效值的换算与实测对照：正弦 Vrms ≈ 0.3536·Vpp。',
    observe: 'Vrms 与 Vpp 满足正弦换算关系；vpp>0、无 fault。',
    target: { kind: 'reportField', id: 't1-signal' },
    hint: '周期单位 μs；幅值单位 Vpp，有效值单位 V。',
    done: (ctx) => FREQ_ROWS.every((r) => ['f', 'period', 'vpp', 'vrms'].every((k) => reportFilled(ctx, `${k}_${r.f}`))),
  },
  {
    id: '01:meter-read',
    title: '选毫伏表量程并读有效值',
    instruction: '从大量程往下选，使指针落在满度 1/3~2/3；记录所选量程与读数，与 CH1 Vrms 对照。',
    why: '量程过大读数偏钝、过小打表；指针在中段精度最高。',
    observe: '读数有限且 >0，落在 (0.19·量程, 量程) 内；与 CH1 Vrms 同量级。',
    target: { kind: 'device', device: 'millivolt', id: 'millivolt' },
    done: (ctx) => FREQ_ROWS.every((r) => reportFilled(ctx, `mrange_${r.f}`) && reportFilled(ctx, `mreading_${r.f}`)),
  },
  {
    id: '01:diode-check',
    title: '关闭信号源，万用表二极管档测量器件正反向',
    instruction: '先按 OUTPUT 关闭 MAIN 输出；万用表切 DIODE、关闭 HOLD/REL。依次测 A/B 与 1/2、1/3、2/3 组合：红表笔接一端、黑表笔接另一端读数，再交换表笔读数。',
    why: '二极管档以小恒流正向测 PN 结压降；器件测量必须在无外加交流下进行，带电测量会被拦截。',
    observe: '二极管正向导通读数约 0.4~0.9 V（Lane 2 黄金：1N4007 正向 0.652 V），反向截止显示 OL；两次都 OL 或都导通需复查接触。三极管 VT1 为浮置样管、无基极偏置网络，二极管档读数仅作管脚极性演示，不据以推增益/β；sim 参考 2 脚为基极：2→1 0.678 V、2→3 0.668 V，反向 OL。',
    target: { kind: 'device', device: 'dmm', id: 'dmm' },
    hint: '据 NPN 规律定位 B/E/C：基极对另外两脚均呈正向 PN 结；样管放大特性未建模。',
    // T5-SOP-04：器件测量前必须关闭信号源 MAIN（ctx.lab.afg.outputOn !== true）；缺字段按未满足。
    done: (ctx) => afgOff(ctx) && DEVICE_ROWS.every((r) => reportFilled(ctx, `fwd_${r.id}`) && reportFilled(ctx, `rev_${r.id}`)),
  },
  {
    id: '01:report',
    title: '填写实验记录表',
    instruction: '把频率、周期、Vpp、Vrms、毫伏表量程与读数、器件正反向读数及判定结论写入记录表，完成预习与课后题。',
    why: '完整记录是课后分析与复核的依据；数据要来自真实仿真读数。',
    observe: '表 1、表 2 无空缺，单位与量程标注清楚。',
    target: { kind: 'reportField', id: 'report' },
    done: (ctx) =>
      FREQ_ROWS.every((r) => ['f', 'period', 'vpp', 'vrms', 'mrange', 'mreading'].every((k) => reportFilled(ctx, `${k}_${r.f}`))) &&
      DEVICE_ROWS.every((r) => ['fwd', 'rev'].every((k) => reportFilled(ctx, `${k}_${r.id}`))),
  },
];

const spec: CourseSpec = {
  meta: {
    id: '01',
    title: '常用电子仪器的使用',
    titleShort: '仪器使用',
    subtitle: '信号源、示波器、毫伏表与万用表的标准接线、量程选择与读数方法',
    objectives: [
      '掌握函数信号源、双通道示波器、交流毫伏表、万用表的面板与接线',
      '学会用示波器测量周期、峰峰值，用毫伏表读有效值并互相换算',
      '能用二极管档判别二极管正反向与三极管引脚组合',
    ],
    instruments: ['AFG-2005 函数发生器', 'GDS-1102A-U 双通道示波器', '交流毫伏表', 'UT61E+ 数字万用表'],
    durationMin: 45,
    accent: '#3d8b8b',
  },
  tasks: [
    { id: '01:t1', text: '信号源探头接 SIG，地夹接 COM；示波器和毫伏表并联到同一信号和公共地。', measure: '三机共地、信号端并接' },
    { id: '01:t2', text: '按表 1 四个频点及对应幅值，记录频率、周期、峰峰值、有效值与毫伏表量程读数。', measure: '表 1 四行数据齐全' },
    { id: '01:t3', text: '关闭信号源后切二极管档，比较 A/B 与 1/2/3 各组合的正反向读数并判定引脚。', measure: '表 2 四行数据齐全' },
  ],
  report: {
    tables: [
      {
        id: 't1-signal',
        title: '信号测量',
        columns: ['设定频率 Hz', '实测频率 Hz', '周期 μs', 'CH1 Vpp', 'CH1 Vrms', '毫伏表量程 V', '毫伏表读数 V'],
        rows: FREQ_ROWS.map((r) => ({
          id: `row-${r.f}`,
          label: `${r.f} Hz`,
          cells: [
            fixed(String(r.f)),
            num(`f_${r.f}`, r.f, 0.002, 'Hz', '频率与设定偏差 ≤0.2%（1k 档 ≤2 Hz）'),
            num(`period_${r.f}`, r.periodUs, 0.1, 'μs', '周期 = 1/频率，按 μs 记录'),
            num(`vpp_${r.f}`, r.vpp, 0.15, 'Vpp', '示波器峰峰值'),
            num(`vrms_${r.f}`, r.vrms, r.vrmsRel, 'V', '正弦有效值 ≈0.3536·Vpp；1000 Hz 行为 Lane 2 黄金 0.800 Vrms'),
            text(`mrange_${r.f}`),
            text(`mreading_${r.f}`),
          ],
        })),
      },
      {
        id: 't2-device',
        title: '器件测量',
        columns: ['红 / 黑表笔', '按顺序 V / OL', '交换表笔 V / OL'],
        rows: DEVICE_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            r.isDiode
              ? band(`fwd_${r.id}`, 0.4, 0.9, 'V', '二极管正向导通区间 0.4–0.9 V（黄金 0.652 V）')
              : text(`fwd_${r.id}`),
            text(`rev_${r.id}`),
          ],
        })),
      },
    ],
    // 01 特殊映射（report-2.svg 页下标 1）：
    //  - `g/r/c` 键：表 g、行 r、列 c，沿用旧 original-documents.js 字段下标；
    //  - `cell:<语义键>` 键：旧指南行/列布局与新模型不一致，按语义键直映字段下标。
    guideFields: {
      '0/0/1': 4, '0/0/2': 3, '0/0/3': 5, '0/0/4': 6, '0/0/5': 1, '0/0/6': 2,
      '0/1/1': 11, '0/1/2': 10, '0/1/3': 12, '0/1/4': 13, '0/1/5': 8, '0/1/6': 9,
      '0/2/1': 18, '0/2/2': 17, '0/2/3': 19, '0/2/4': 20, '0/2/5': 15, '0/2/6': 16,
      '0/3/1': 25, '0/3/2': 24, '0/3/3': 26, '0/3/4': 27, '0/3/5': 22, '0/3/6': 23,
      'cell:fwd_ab': 28, 'cell:rev_ab': 30,
      'cell:fwd_12': 31, 'cell:rev_12': 32,
      'cell:fwd_13': 29, 'cell:rev_13': 33,
      'cell:fwd_23': 34, 'cell:rev_23': 35,
    },
  },
  guide,
  autoDemo: [
    {
      id: '01:demo-1',
      title: '打开讲义',
      narration: '先阅读实验讲义，认识各仪器测点、量程与记录表。',
      apply: (draft) => { draft.handoutOpened = true; },
    },
    {
      id: '01:demo-2',
      title: '并联接线并设置信号',
      narration: '信号源、CH1、毫伏表并接到同一 SIG 与公共地；正弦波、OFST 0，先以 1000 Hz、2.263 Vpp 起调。',
      apply: (draft) => {
        draft.afg = { wave: 'sine', freqHz: 1000, ampVpp: 2.263, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: false }, running: true };
      },
    },
    {
      id: '01:demo-3',
      title: '逐频点记录',
      narration: '依次改变频率到 100、1000、10000、50000 Hz，按 AUTO 稳定波形，记录周期、Vpp、Vrms 与毫伏表读数。',
      apply: (draft) => { draft.afg = { ...(draft.afg as object), freqHz: 100 }; },
      waitMs: 800,
    },
    {
      id: '01:demo-4',
      title: '器件正反向判别',
      narration: '关闭 MAIN 输出，万用表切二极管档，依次测量 A/B 与 1/2、1/3、2/3 组合并记录。',
      apply: (draft) => { draft.afg = { ...(draft.afg as object), output: false }; draft.dmm = { mode: 'diode' }; },
    },
  ],
  documents: docUrls('01'),
};

export default spec;
