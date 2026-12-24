import type { CourseSpec, GuideStep } from './types';
import { afgOff, docUrls, fixed, getState, labSnapshot, num, railOn, reportFilled, text } from './_helpers';

const AMP_ROWS = [30, 50, 70];
/**
 * RC/RL 四档（Lane 2 Wave 6 模型实测，bias=0.5、1 kHz、激励 50 mVpp）：
 * gain=|Av| 判分 rel 0.15；Ui/Uo 仅披露（Uo rel 0.20、Ui 依赖激励设置，不设绝对黄金）。
 * 注意：Q 点 VCE/VBE 区间判据只对默认 Rc=2.4k 档套用；Rc=1.2k 档 VCE≈8.237 属截止方向，不套 Q 点判据。
 */
const RC_ROWS = [
  { id: '2.4/2.4', label: '2.4 / 2.4', ui: 21.4, uo: 0.2197, gain: 10.25 },
  { id: '2.4/5.1', label: '2.4 / 5.1', ui: 21.4, uo: 0.2980, gain: 13.93 },
  { id: '1.2/5.1', label: '1.2 / 5.1', ui: 21.6, uo: 0.1791, gain: 8.31 },
  { id: '1.2/2.4', label: '1.2 / 2.4', ui: 21.6, uo: 0.1477, gain: 6.84 },
];
/** Ri≈7.48 kΩ、Ro≈2.37 kΩ（Lane 2 模型估算，容差 ±20%）；参考/比较幅度为波形读数，无黄金值 */
const RES_ROWS = [
  { id: 'rin', label: '输入电阻', resRef: 7.48 },
  { id: 'rout', label: '输出电阻', resRef: 2.37 },
];

const guide: GuideStep[] = [
  {
    id: '02:handout',
    title: '阅读实验讲义',
    instruction: '打开讲义，对照单级共射放大电路原理图，认识单管区 VCC、地、信号输入、Ui、B/C/E、Uo 各测点。',
    why: '先弄清偏置回路与信号通路，再上电测量，避免把表笔接到电源端。',
    observe: '在板上找到 V₁ 的基极 B、集电极 C、发射极 E 与输出 Uo。',
    target: { kind: 'document', id: 'handout' },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true,
  },
  {
    id: '02:dc-power',
    title: '接好直流供电',
    instruction: '电源正端接 +12 V（VCC），回路端接 0 V（GND）；确认接线后再合上电源。',
    why: '共射放大先建立静态工作点，信号回路才能正常放大。',
    observe: '正电源轨有效上电，负电源轨本实验不用接。',
    target: { kind: 'device', device: 'psu', id: 'psu' },
    // T5-SOP-04：正轨使能（ctx.lab.psu.posOn）；02 为单正电源，负轨不参与。字段缺失按未满足。
    done: (ctx) => railOn(ctx, 'pos'),
  },
  {
    id: '02:q-point',
    title: '关闭信号源输出，万用表测静态工作点并调 RP₁',
    instruction: '先按 OUTPUT 关闭 MAIN；万用表黑表笔接 GND，红表笔依次测 B、C、E 对地电压。调节板上 RP₁ 使 **UCE = Vc − Ve ≈ 6.0 V（合格区间 5.5~6.5 V）**，**VBE = Vb − Ve ≈ 0.6~0.7 V**。对地参考：Vc≈8.0–8.3 V、Vb≈2.4–2.5 V、Ve≈1.8–1.9 V；默认台面 bias=0.5 已合格（Vc≈8.1 V、VCE≈6.29 V）。VCE 偏小（偏置过深、Q 点偏高）→ 饱和失真，输出负半周/底部削平；VCE 偏大（偏置过浅、Q 点偏低）→ 截止失真，输出正半周/顶部削平。',
    why: '静态工作点由管压降 UCE 与发射结压降 VBE 判断，不能用 Vc 对地直接对标 6 V；测静态必须在无外加交流下进行，否则直流读数被交流叠加跳动。',
    observe: '用 B/C/E 对地电压相减判断：VCE=Vc−Ve 落在 5.5~6.5 V，VBE=Vb−Ve 在 0.55~0.75 V。默认台面 Vc≈8.1 / Vb≈2.46 / Ve≈1.80（VCE≈6.29）已合格；VCE≈3.16 V（Vc≈5.96 / Ve≈2.79）属低管压降、饱和方向，输出底部/负半周削平、摆幅小；VCE 过大则属截止方向，输出顶部/正半周削平。',
    target: { kind: 'port', device: 'dmm', id: 'tp.B', label: 'B 测点' },
    hint: '晶体管已装在板上，测量时核对 B/C/E 引脚对应，不要短接相邻测点。',
    done: (ctx) => {
      // T5-SOP-04：测静态工作点前必须关闭信号源 MAIN（ctx.lab.afg.outputOn !== true）。
      if (!afgOff(ctx)) return false;
      const read = (k: string): number | null => {
        const v = ctx.report[k];
        const n = typeof v === 'number' ? v : Number(v);
        return Number.isFinite(n) ? n : null;
      };
      const vc = read('q_C');
      const vb = read('q_B');
      const ve = read('q_E');
      if (vc === null || vb === null || ve === null) return false;
      const uce = vc - ve;
      const vbe = vb - ve;
      return uce >= 5.5 && uce <= 6.5 && vbe >= 0.55 && vbe <= 0.75;
    },
  },
  {
    id: '02:ac-wire',
    title: '接入信号源与双通道示波器',
    instruction: '信号源接 S 和 GND；示波器 CH1 测 Ui、CH2 测 Uo，两路地夹均接 0 V。',
    why: '双通道对照输入与输出，才能观察反相关系并计算电压增益。',
    observe: 'CH1 为输入正弦波，CH2 为放大后的输出波形，两者相位相反。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    // T5-SOP-04：CH1 测 Ui、CH2 测 Uo，两路探头已连（ctx.lab.leads.ch1Tip/ch2Tip 非空）。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端 Ui/Uo 测点。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip);
    },
  },
  {
    id: '02:gain-sweep',
    title: '改变输入幅度记录增益',
    instruction: '依次取 30、50、70 mVpp 输入，记录实测输入、输出 Vpp 与增益（Uo/Ui）。',
    why: '在不失真范围内验证电压增益近似恒定；输入过大时输出会削顶。',
    observe: '输出幅度随输入成比例增大；增益 ≈ Uo/Ui，输入与输出反相。',
    target: { kind: 'reportField', id: 't2-input-output' },
    done: (ctx) => AMP_ROWS.every((v) => [`uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '02:distortion',
    title: '观察削顶失真（E1）',
    instruction: '分别把偏置调向 VCE 偏小/偏大（必要时再加大输入幅度），直到输出波形刚出现削顶；观察是底部（下半周/负半周）削平（饱和失真，Q 点偏高、VCE 过小）还是顶部（上半周/正半周）削平（截止失真，Q 点偏低、VCE 过大），记录失真形态。',
    why: '失真类型直接指示工作点往哪个方向调整；截止失真与饱和失真对应相反的偏置偏差。',
    observe: '底部（下半周/负半周）被削平 → 饱和失真、Q 点偏高（VCE 过小）；顶部（上半周/正半周）被削平 → 截止失真、Q 点偏低（VCE 过大）；波形出屏或判不清时先回调激励幅度。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    hint: '幅度再降回不失真区间后继续记录增益表。',
    done: (ctx) => reportFilled(ctx, 'distortion_type') || Boolean(getState(ctx, 'scope.ch2.vpp')),
  },
  {
    id: '02:rc-rl',
    title: '更换 RC 与 RL 记录输出',
    instruction: '按表切换集电极电阻 RC 与负载 RL（2.4 kΩ / 5.1 kΩ / 1.2 kΩ，可拔下负载做空载），记录各组输入、输出与增益。',
    why: 'RC 与 RL 共同决定交流负载线，影响增益与最大不失真输出幅度。',
    observe: '负载越轻（RL 越大）、RC 越大，增益越高；Rc=1.2 kΩ 时需通过跳线并入补充电阻。',
    target: { kind: 'switch', id: 'trainer.RC_RL' },
    done: (ctx) => RC_ROWS.every((r) => [`rc_in_${r.id}`, `rc_out_${r.id}`, `rc_gain_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '02:r-out-in',
    title: '估算输入电阻与输出电阻',
    instruction: '用输入侧幅值比估算输入电阻（串入已知电阻，比较 Us 与 Ui）；用有载与空载输出幅度估算输出电阻（RL ×（Uo/UoL − 1））。',
    why: '输入电阻影响信号源衰减，输出电阻带负载能力；这两项是放大电路的重要指标。',
    observe: '串入电阻后 Ui 比 Us 低；接上负载后 Uo 比空载低，下降越少输出电阻越小。',
    target: { kind: 'reportField', id: 't4-resistance' },
    done: (ctx) => RES_ROWS.every((r) => [`ref_${r.id}`, `cmp_${r.id}`, `res_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '02:report',
    title: '填写实验记录表',
    instruction: '把静态工作点、各组输入输出、增益与电阻估算写入记录表，并画出输入输出波形。',
    why: '完整记录供课后分析失真原因与复核。',
    observe: '四张表无空缺，波形图标注 CH1/CH2 与幅度相位关系。',
    target: { kind: 'reportField', id: 'report' },
    done: (ctx) =>
      ['q_B', 'q_C', 'q_E'].every((k) => reportFilled(ctx, k)) &&
      AMP_ROWS.every((v) => [`uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k))) &&
      RC_ROWS.every((r) => [`rc_in_${r.id}`, `rc_out_${r.id}`, `rc_gain_${r.id}`].every((k) => reportFilled(ctx, k))) &&
      RES_ROWS.every((r) => [`ref_${r.id}`, `cmp_${r.id}`, `res_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
];

const spec: CourseSpec = {
  meta: {
    id: '02',
    title: '单级共射放大电路',
    titleShort: '共射放大',
    subtitle: '静态工作点测量、电压增益、RC/RL 对输出的影响与输入输出电阻估算',
    objectives: [
      '学会调整并测量晶体管共射电路的静态工作点',
      '掌握电压增益的测量方法，理解反相放大与削顶失真',
      '了解集电极电阻、负载对增益与动态范围的影响',
    ],
    instruments: ['直流电源', '函数信号源', '双通道示波器', '数字万用表'],
    durationMin: 60,
    accent: '#5b7fb8',
  },
  tasks: [
    { id: '02:t1', text: '电源正端接 +12 V，回路接 0 V；万用表测 B、C、E，调节 RP₁ 设置工作点。', measure: '静态工作点三点记录' },
    { id: '02:t2', text: '信号源接 S，示波器 CH1 测 Ui、CH2 测 Uo，外接仪器参考地接 0 V。', measure: '双通道波形对照' },
    { id: '02:t3', text: '点击 RL 插位可换 2.4 kΩ、5.1 kΩ 或拔下负载，比较有载和空载输出。', measure: 'RC/RL 四组记录' },
  ],
  report: {
    tables: [
      {
        id: 't1-qpoint',
        title: '静态工作点',
        columns: ['测点', '电压 V'],
        rows: [
          { id: 'row-B', label: 'B', cells: [fixed('B'), num('q_B', 2.46, 0.1, 'V', '对地参考 Vb≈2.4–2.5 V；合格判定看 VBE=Vb−Ve≈0.6~0.7 V')] },
          { id: 'row-C', label: 'C', cells: [fixed('C'), num('q_C', 8.15, 0.08, 'V', '对地参考 Vc≈8.0–8.3 V；合格判定看 UCE=Vc−Ve∈[5.5,6.5]，不以 Vc 对地对标 6 V')] },
          { id: 'row-E', label: 'E', cells: [fixed('E'), num('q_E', 1.8, 0.12, 'V', '对地参考 Ve≈1.8–1.9 V；VBE=Vb−Ve、UCE=Vc−Ve 由 B/C/E 对地电压相减得到')] },
        ],
      },
      {
        id: 't2-input-output',
        title: '输入与输出',
        columns: ['输入设定 mVpp', '实测输入 mVpp', '输出 Vpp', '增益'],
        rows: AMP_ROWS.map((v) => ({
          id: `row-${v}`,
          label: `${v} mVpp`,
          cells: [
            fixed(String(v)),
            num(`uin_${v}`, v, 0.15, 'mVpp', '实测输入应与设定接近'),
            num(`uout_${v}`, (v * 20.45) / 1000, 0.25, 'Vpp', 'Lane 2 黄金：Ui 0.0213 Vpp→Uo 0.4361 Vpp；|Av|≈20.45'),
            num(`gain_${v}`, 20.45, 0.15, '', '|Av|=Uo,pp/Ui,pp；反相由双通道相位判定；Lane 2 黄金 ≈20.45（rel 0.15）'),
          ],
        })),
      },
      {
        id: 't3-rc-rl',
        title: '集电极电阻与负载',
        columns: ['RC / RL (kΩ)', '输入 mVpp', '输出 Vpp', '增益'],
        rows: RC_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`rc_in_${r.id}`),
            text(`rc_out_${r.id}`),
            num(`rc_gain_${r.id}`, r.gain, 0.15, '', `|Av|=Uo/Ui；模型参考 ≈${r.gain}（rel 0.15）；Ui≈${r.ui} mVpp、Uo≈${r.uo} Vpp 仅披露，不设绝对黄金`),
          ],
        })),
      },
      {
        id: 't4-resistance',
        title: '输入与输出电阻',
        columns: ['项目', '参考幅度 Vpp', '比较幅度 Vpp', '电阻 kΩ'],
        rows: RES_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`ref_${r.id}`),
            text(`cmp_${r.id}`),
            num(`res_${r.id}`, r.resRef, 0.2, 'kΩ', r.id === 'rin' ? 'Ri=RS·Ui/(Us−Ui)，RS=10 kΩ；模型参考 ≈7.48 kΩ' : 'Ro=RL·(Uo/UoL−1)；模型参考 ≈2.37 kΩ'),
          ],
        })),
      },
    ],
    guideFields: {},
  },
  guide,
  autoDemo: [
    {
      id: '02:demo-1',
      title: '打开讲义',
      narration: '阅读讲义，在单管区找到 VCC、地、输入、B/C/E 与输出测点。',
      apply: (draft) => { draft.handoutOpened = true; },
    },
    {
      id: '02:demo-2',
      title: '接直流供电',
      narration: '电源正端接 +12 V，回路接 0 V，确认后合上电源。',
      apply: (draft) => { draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: 0, enabled: false } }; },
      leads: [
        { id: '02:auto-psu-plus', color: 'red', kind: 'banana-red', a: { device: 'psu', terminal: '+' }, b: { device: 'trainer', terminal: 'J266.48' } },
        { id: '02:auto-psu-gnd', color: 'black', kind: 'banana-black', a: { device: 'psu', terminal: 'GND' }, b: { device: 'trainer', terminal: 'J103.232' } },
      ],
    },
    {
      id: '02:demo-3',
      title: '测量静态工作点',
      narration: '万用表黑表笔接地，红表笔依次测 B、C、E 对地电压；调节 RP₁ 使 UCE=Vc−Ve≈6 V（默认台面 Vc≈8.1 / Ve≈1.8，VCE≈6.29，已合格）。',
      apply: (draft) => { draft.dmm = { mode: 'dcV' }; },
      waitMs: 600,
    },
    {
      id: '02:demo-4',
      title: '接信号与双通道示波器',
      narration: '信号源接 S，CH1 测 Ui、CH2 测 Uo，地夹共接 0 V；输入取 30 mVpp 正弦波。',
      apply: (draft) => {
        draft.afg = { wave: 'sine', freqHz: 1000, ampVpp: 0.03, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      },
    },
    {
      id: '02:demo-5',
      title: '扫幅度与换负载',
      narration: '依次改变输入幅度，再切换 RC/RL 组合，记录各组输出与增益。',
      apply: () => undefined,
      waitMs: 600,
    },
  ],
  documents: docUrls('02'),
};

export default spec;
