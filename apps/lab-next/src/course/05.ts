import type { CourseSpec, GuideStep } from './types';
import { afgOff, band, docUrls, fixed, labSnapshot, num, railOn, reportFilled, text } from './_helpers';

const Q_ROWS = [
  { id: 'B1', label: 'B₁' },
  { id: 'B2', label: 'B₂' },
  { id: 'C1', label: 'C₁' },
  { id: 'C2', label: 'C₂' },
  { id: 'E1', label: 'E₁' },
  { id: 'E2', label: 'E₂' },
  { id: 'TAIL', label: '尾电阻' },
];
/** 差模/共模输出参考（SOP 05 §5.2，Lane 2 sim 模型实测；Ad/Ac 相对容差 rel 0.15） */
const DIFF_ROWS = [
  { id: 'res-diff', label: '尾电阻 / 差模', o1: 1.2658, o2: 1.2435, rel: 0.15 },
  { id: 'res-common', label: '尾电阻 / 共模', o1: 0.0205, o2: 0.0205, rel: 0.15 },
  { id: 'cur-diff', label: '恒流源 / 差模', o1: 1.3090, o2: 1.3088, rel: 0.15 },
  { id: 'cur-common', label: '恒流源 / 共模', o1: 0.0001, o2: 0.0001, rel: 0.15 },
];
/** CMRR 区间判定（Lane 2 定稿）：尾电阻档 30–40 dB（模型 35.8）；恒流源档 75–87 dB（模型 81.4，SOP 归档 81.2 在区间内） */
const CMRR_ROWS = [
  { id: 'res', label: '尾电阻', dbRef: 35.8, min: 30, max: 40 },
  { id: 'cur', label: '恒流源', dbRef: 81.4, min: 75, max: 87 },
];

/** 静态六点对地电压参考（SOP 05 §5.1，模型参考值；TAIL 恒流源档记 —） */
const Q_REFS: Record<string, { tail: number; cur: number | null }> = {
  B1: { tail: -0.044, cur: -0.056 },
  B2: { tail: -0.044, cur: -0.056 },
  C1: { tail: 6.395, cur: 4.878 },
  C2: { tail: 6.397, cur: 4.882 },
  E1: { tail: -0.677, cur: -0.696 },
  E2: { tail: -0.677, cur: -0.696 },
  TAIL: { tail: -0.705, cur: null },
};

const guide: GuideStep[] = [
  {
    id: '05:handout',
    title: '阅读实验讲义',
    instruction: '打开讲义，对照差分放大电路原理图，认识差动区 +12 V、−12 V、0 V、输入 A/B、输出 Uo1/Uo2 与 B1/B2/C1/C2/E1/E2、尾电阻测点。',
    why: '差分电路有正负双电源与对称两支路，先认清测点避免接反电源。',
    observe: '在板上找到 V₁、V₂ 的各引脚与尾电流支路接点。',
    target: { kind: 'document', id: 'handout' },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true,
  },
  {
    id: '05:dual-power',
    title: '接好 ±12 V 与 0 V，两路独立开启',
    instruction: '正电源红线接 +V、黑线接 0 V；负电源蓝线接 −V、灰线接 0 V。两路电源分别独立开启，确认正负轨都有效上电。',
    why: '差分对需要正负对称电源提供静态偏置；共地是两路波形比较的基准。',
    observe: '正电源轨与负电源轨均有效，两支路供电对称。',
    target: { kind: 'device', device: 'psu', id: 'psu' },
    // T5-SOP-04：±12 V 双路独立开启（ctx.lab.psu.posOn/negOn）；负轨不得悬空。字段缺失按未满足。
    done: (ctx) => railOn(ctx, 'pos') && railOn(ctx, 'neg'),
  },
  {
    id: '05:balance-q',
    title: '关闭信号源，A/B 接地调零并测静态工作点',
    instruction: '先关 MAIN；把 A、B 两端接地，用 RP 调零（Uo1≈Uo2）。万用表依次测 B1、B2、C1、C2、E1、E2 对地电压；尾电阻支路记下两端压差，切到恒流源支路后再分别记录另一套静态。',
    why: '对称电路静态时两输出应接近相等；调零消除管子不对称带来的输出偏移。测静态必须在无外加交流下进行，否则直流读数被交流叠加跳动。',
    observe: '两管 VBE≈0.6~0.7 V，集电极电压对称；尾电阻两端压差只在尾电阻接法下记录，恒流源接法该格记 —。',
    target: { kind: 'port', device: 'dmm', id: 'tp.B1', label: 'B₁ 测点' },
    hint: '晶体管已装在板上，测量核对引脚对应，避免短接相邻测点。',
    // T5-SOP-04：测静态前关闭信号源 MAIN（ctx.lab.afg.outputOn !== true）；A/B 接地由导线状态判定（TODO Lane 6）。
    done: (ctx) =>
      afgOff(ctx) &&
      Q_ROWS.every(
        (r) => reportFilled(ctx, `q_${r.id}`) && (r.id === 'TAIL' || reportFilled(ctx, `q_${r.id}_cur`)),
      ),
  },
  {
    id: '05:diff-mode',
    title: '差模信号测量',
    instruction: '信号源探头接 A、地夹接 0 V，B 端接地；示波器测 Uo1、Uo2，记录输入与两路输出。单端 Ad1=Uo1/Ui；双端 Ad=(Uo1−Uo2)/Ui，按相位取差分。',
    why: '差模是需要放大的信号；双端输出差分增益为单端的两倍。',
    observe: 'Uo1 与 Uo2 幅度相近、相位相反；差分输出 = Uo1 − Uo2。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    // T5-SOP-04：CH1 测 Uo1、CH2 测 Uo2，两路探头已连（ctx.lab.leads.ch1Tip/ch2Tip 非空）。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip) &&
        ['res-diff', 'cur-diff'].every((r) => [`d_in_${r}`, `d_o1_${r}`, `d_o2_${r}`, `d_gain_${r}`].every((k) => reportFilled(ctx, k)));
    },
  },
  {
    id: '05:common-mode',
    title: '共模信号测量',
    instruction: '用跳线并接 A、B，同一信号同时加到两个输入端；示波器测 Uo1、Uo2，记录共模输出。共模增益 Ac=Uo/Ui（单端或双端口径与差模一致）。',
    why: '共模是需要抑制的干扰；电路对称性越好，共模输出越小。',
    observe: 'A、B 等电位，两路输出幅度都很小且近似同相。',
    target: { kind: 'switch', id: 'trainer.DIFF_COMMON' },
    done: (ctx) => ['res-common', 'cur-common'].every((r) => [`d_in_${r}`, `d_o1_${r}`, `d_o2_${r}`, `d_gain_${r}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '05:tail-switch',
    title: '切换尾电阻与恒流源重复测量',
    instruction: '拨动差动区 K 开关，在尾电阻支路与恒流源支路之间切换，重复差模与共模测量。',
    why: '恒流源等效尾电阻极大，能显著提高共模抑制比。',
    observe: '恒流源方式下共模增益更低、CMRR 更高。',
    target: { kind: 'switch', id: 'trainer.DIFF_TAIL' },
    done: (ctx) => DIFF_ROWS.every((r) => [`d_in_${r.id}`, `d_o1_${r.id}`, `d_o2_${r.id}`, `d_gain_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '05:cmrr',
    title: '计算差模/共模增益与共模抑制比',
    instruction: '按记录算出两种尾电路下的差模增益、共模增益与 CMRR（dB）。',
    why: 'CMRR 衡量电路抑制共模干扰的能力，是差分放大的核心指标。',
    observe: 'CMRR=|Ad/Ac|、dB=20lg|Ad/Ac|；恒流源支路 CMRR ≥ 尾电阻支路。',
    target: { kind: 'reportField', id: 't3-cmrr' },
    done: (ctx) => CMRR_ROWS.every((r) => [`cmrr_ad_${r.id}`, `cmrr_ac_${r.id}`, `cmrr_db_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '05:report',
    title: '填写实验记录表',
    instruction: '把静态工作点、差模/共模数据、增益与 CMRR 写入记录表。',
    why: '完整记录供课后分析对称性与共模抑制能力。',
    observe: '三张表无空缺，差分输出与 CMRR 计算过程清楚。',
    target: { kind: 'reportField', id: 'report' },
    done: (ctx) =>
      Q_ROWS.every(
        (r) => reportFilled(ctx, `q_${r.id}`) && (r.id === 'TAIL' || reportFilled(ctx, `q_${r.id}_cur`)),
      ) &&
      DIFF_ROWS.every((r) => [`d_in_${r.id}`, `d_o1_${r.id}`, `d_o2_${r.id}`, `d_gain_${r.id}`].every((k) => reportFilled(ctx, k))) &&
      CMRR_ROWS.every((r) => [`cmrr_ad_${r.id}`, `cmrr_ac_${r.id}`, `cmrr_db_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
];

const spec: CourseSpec = {
  meta: {
    id: '05',
    title: '差分放大电路',
    titleShort: '差分放大',
    subtitle: '双电源静态工作点、差模/共模测量、尾电阻与恒流源对比及共模抑制比',
    objectives: [
      '掌握差分放大电路的双电源供电与静态调零方法',
      '学会测量差模与共模增益，理解双端输出的放大作用',
      '比较尾电阻与恒流源对共模抑制比的影响',
    ],
    instruments: ['双路直流电源', '函数信号源', '双通道示波器', '数字万用表'],
    durationMin: 60,
    accent: '#8a6fb8',
  },
  tasks: [
    { id: '05:t1', text: '接好 +12 V、−12 V 与 0 V，两台电源独立开启。', measure: '正负轨均上电' },
    { id: '05:t2', text: '在 A、B 接入信号，测 Uo1、Uo2 相对 0 V 的波形；共模时近看板面，点击 A、B 两端接上跳线。', measure: '差模/共模四组记录' },
    { id: '05:t3', text: '拨动 K 比较尾电阻和恒流支路，用 RP 调零。', measure: 'CMRR 两组计算' },
  ],
  report: {
    tables: [
      {
        id: 't1-qpoint',
        title: '静态工作点',
        columns: ['测点', '尾电阻接法 V', '恒流源接法 V'],
        rows: Q_ROWS.map((r) => {
          const ref = Q_REFS[r.id];
          return {
            id: `row-${r.id}`,
            label: r.label,
            cells: [
              fixed(r.label),
              num(`q_${r.id}`, ref.tail, 0.2, 'V', '模型参考对地电压；两管 VBE≈0.6~0.7 V、集电极对称，待实物偏置重建后复核'),
              ref.cur === null
                ? fixed('—')
                : num(`q_${r.id}_cur`, ref.cur, 0.2, 'V', '恒流源接法模型参考对地电压'),
            ],
          };
        }),
      },
      {
        id: 't2-diff-common',
        title: '差模与共模',
        columns: ['尾电路 / 输入', '输入 mVpp', 'OUT1 Vpp', 'OUT2 Vpp', '增益'],
        rows: DIFF_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`d_in_${r.id}`),
            num(`d_o1_${r.id}`, r.o1, r.rel, 'Vpp', `SOP 05 §5.2 模型参考 Uo1=${r.o1} Vpp`),
            num(`d_o2_${r.id}`, r.o2, r.rel, 'Vpp', `SOP 05 §5.2 模型参考 Uo2=${r.o2} Vpp`),
            text(`d_gain_${r.id}`),
          ],
        })),
      },
      {
        id: 't3-cmrr',
        title: '共模抑制比',
        columns: ['尾电路', '差模增益', '共模增益', 'CMRR dB'],
        rows: CMRR_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`cmrr_ad_${r.id}`),
            text(`cmrr_ac_${r.id}`),
            band(`cmrr_db_${r.id}`, r.min, r.max, 'dB', `CMRR=20lg|Ad/Ac|；${r.label}档合格区间 ${r.min}–${r.max} dB（模型参考 ${r.dbRef}），恒流源档 ≥ 尾电阻档`),
          ],
        })),
      },
    ],
    guideFields: {},
  },
  guide,
  autoDemo: [
    {
      id: '05:demo-1',
      title: '打开讲义',
      narration: '阅读讲义，认识差动区双电源、输入 A/B、输出 Uo1/Uo2 与各晶体管测点。',
      apply: (draft) => { draft.handoutOpened = true; },
    },
    {
      id: '05:demo-2',
      title: '接双电源',
      narration: '正电源接 +V/0 V，负电源接 −V/0 V，两路分别独立开启。',
      apply: (draft) => {
        draft.psu = {
          pos: { voltage: 12, enabled: true },
          neg: { voltage: -12, enabled: true },
        };
      },
      leads: [
        { id: '05:auto-psu-plus', color: 'red', kind: 'banana-red', a: { device: 'psu', terminal: '+' }, b: { device: 'trainer', terminal: 'J497.281' } },
        { id: '05:auto-psu-gnd', color: 'black', kind: 'banana-black', a: { device: 'psu', terminal: 'GND' }, b: { device: 'trainer', terminal: 'J412.420' } },
        { id: '05:auto-psu-neg', color: 'blue', kind: 'banana-blue', a: { device: 'psu', terminal: '−' }, b: { device: 'trainer', terminal: 'J497.502' } },
      ],
    },
    {
      id: '05:demo-3',
      title: '调零测静态工作点',
      narration: 'A、B 接地，RP 调零，万用表测两管 B/C/E 与尾电阻压差。',
      apply: (draft) => { draft.dmm = { mode: 'dcV' }; },
      waitMs: 600,
    },
    {
      id: '05:demo-4',
      title: '差模与共模测量',
      narration: 'A 输入、B 接地测差模；短接 A、B 测共模；再切恒流源重复一遍。',
      apply: (draft) => {
        draft.afg = { wave: 'sine', freqHz: 1000, ampVpp: 0.1, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      },
    },
  ],
  documents: docUrls('05'),
};

export default spec;
