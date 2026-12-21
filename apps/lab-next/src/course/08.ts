import type { CourseSpec, GuideStep } from './types';
import { chipSeated, docUrls, fixed, getState, labSnapshot, num, railOn, reportFilled, text } from './_helpers';

const CONFIG_ROWS = [
  { id: 'inverting', label: '反相', refGain: -1.988, note: '反相比例：Au = −Rf/R1；Lane 2 黄金 −1.988 V（理论 −2.000）' },
  { id: 'noninverting', label: '同相', refGain: 2.21, note: '同相比例：Au = 1 + Rf/R1；Lane 2 黄金 2.210 V（理论 2.200）' },
  { id: 'sum', label: '加法', refGain: -2.976, note: '反相加法：按两路输入电阻比例求和；Lane 2 黄金 −2.976 V（理论 −3.000）' },
  { id: 'difference', label: '减法', refGain: -0.988, note: '差分减法：Au = Rf/R1（对称匹配）；Lane 2 黄金 −0.988 V（理论 −1.000）' },
  { id: 'integral', label: '积分', refGain: 0, note: '积分电路：方波输入得斜坡；输出绝对值随板上 RC 标定变化，当前判据只判方向与量级（>0.0005 Vpp），不回填绝对参考；微分电路为选学，不进必做表' },
];

const guide: GuideStep[] = [
  {
    id: '08:handout',
    title: '阅读实验讲义',
    instruction: '打开讲义，对照运放线性应用原理图，认识第二组 8P 芯座、IN1/IN2、TP1/TP2、输出 Uo 与反馈网络接点。',
    why: '运放电路接法多，先看清反相端、同相端、反馈支路与供电脚，再装芯片接线。',
    observe: '在板上找到 µA741 芯座（DIP-8）与两路直流可调源、交流信号接点。',
    target: { kind: 'document', id: 'handout' },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true,
  },
  {
    id: '08:chip-inspect',
    title: '拿起芯片放大查看丝印与缺口',
    instruction: '点击工位旁托盘上的 µA741，把芯片拿到眼前放大；拖拽旋转查看封装丝印，确认型号（如 µA741CN）、缺口方向与 1 脚圆点标记。',
    why: '装片前必须核对型号与方向；缺口和 1 脚标记决定引脚排列，方向错会不导通甚至发热。',
    observe: '丝印型号清楚可读；一端有半圆缺口（或圆点），缺口旁即为 1 脚。',
    target: { kind: 'chip', id: 'uA741', label: 'µA741 芯片' },
    // T5-SOP-04：芯片已拿起查看（ctx.lab.chip.phase === 'inspect'，旧别名 inspecting）；回退旧 state 键兼容。
    done: (ctx) => {
      const phase = labSnapshot(ctx).chip.phase;
      return phase === 'inspect' || phase === 'inspecting' ||
        getState(ctx, 'chip.phase') === 'inspect' || getState(ctx, 'chip.inspected') === true;
    },
    hint: '可旋转/缩放查看；再点“放回桌面”或按 Esc 回到托盘。',
  },
  {
    id: '08:chip-clamp',
    title: '用芯片夹夹持芯片',
    instruction: '用 IC 夹（取放夹）夹住芯片两侧，保持缺口方向不变；夹住后可整体移动到芯座上方。',
    why: '直接用手捏引脚容易变形或留下汗液污染；用夹取工具保持芯片平整。',
    observe: '芯片被夹子平稳夹住，两排引脚平行下垂，没有歪斜。',
    target: { kind: 'chip', id: 'uA741' },
    // T5-SOP-04：芯片已被夹具夹住（ctx.lab.chip.phase === 'clamped'）；回退旧 state 键兼容。
    done: (ctx) => labSnapshot(ctx).chip.phase === 'clamped' || getState(ctx, 'chip.phase') === 'clamped',
  },
  {
    id: '08:chip-align',
    title: '对准 DIP-8 芯座方向',
    instruction: '把芯片移到第二组 8P 芯座上方，缺口与芯座标记（1 脚位置）对齐；两排引脚分别对准两侧插孔，不要偏到孔外。',
    why: '方向与对位是入座前提；缺口对错即为插反，引脚偏出孔外即为插偏，都不会正确导通。',
    observe: '8 根引脚一一落在插孔正中，芯片缺口朝向与芯座标记一致。',
    target: { kind: 'seat', id: 'UQ', label: 'DIP-8 芯座' },
    // T5-SOP-04：芯片已对准芯座（ctx.lab.chip.phase === 'aligning'，旧别名 inserting）；回退旧 state 键兼容。
    done: (ctx) => {
      const phase = labSnapshot(ctx).chip.phase;
      return phase === 'aligning' || phase === 'inserting' ||
        getState(ctx, 'chip.phase') === 'aligning' || getState(ctx, 'chip.aligned') === true;
    },
    hint: '若方向不对，松开夹子转回芯片重新对齐；插偏会被系统判定为未入座并提示原因。',
  },
  {
    id: '08:chip-seat',
    title: '入座并压紧',
    instruction: '对准后向下把芯片压入芯座，轻轻压紧，使全部引脚没入孔内、芯片贴平座面。',
    why: '未压紧会接触不良，表现为读数异常、输出饱和或仅有噪声；压紧后电气连接才有效。',
    observe: '芯片贴平座面，两侧引脚无翘起；系统判定为已压紧（seated），不是 loose/misaligned/reversed。',
    target: { kind: 'seat', id: 'UQ' },
    // T5-SOP-04：芯片已入座压紧（phase/state 均 seated；loose/misaligned/reversed 不算）。回退旧 state 键兼容。
    done: (ctx) => chipSeated(ctx) || getState(ctx, 'chip.phase') === 'seated',
    hint: '拔出/换芯片：松开夹子后垂直取出，放回托盘；可换其它芯片或留空座。',
  },
  {
    id: '08:dual-power',
    title: '接好 ±12 V 供电',
    instruction: '正电源红线接 +V、黑线接 0 V；负电源蓝线接 −V、灰线接 0 V；两路独立开启，确认正负轨有效。',
    why: '运放线性工作需要正负对称电源提供输出摆幅；共地是测量基准。',
    observe: '正负电源轨均上电，芯片 V+、V− 脚供电正常。',
    target: { kind: 'device', device: 'psu', id: 'psu' },
    // T5-SOP-04：±12 V 双路独立开启（ctx.lab.psu.posOn/negOn）；负轨不得悬空。字段缺失按未满足。
    done: (ctx) => railOn(ctx, 'pos') && railOn(ctx, 'neg'),
  },
  {
    id: '08:nulling',
    title: '通电调零：输入短路，调零电位器使 6 脚输出直流 ≈0',
    instruction: '运放输入端短路（同相端接地），万用表直流档测 6 脚输出直流；调节 1/5 脚之间的调零电位器，使输出直流接近 0（判据 <0.05 V）。',
    why: '运放输入失调电压会被放大为输出直流偏置；调零把输出静态工作点拉到零点，交流测量才不被偏置淹没。',
    observe: '模型参考调零输出直流 ≈0.0111 V（仅 note 参考；判据 <0.05 V）；若输出顶到电源轨或偏移很大，先复查供电、输入短路与芯片是否入座压紧。',
    target: { kind: 'port', device: 'dmm', id: 'tp.OUT', label: '6 脚输出' },
    hint: '调零网络接线：1/5 → NULL.A/B，VEE → NULL.W。',
    done: (ctx) => reportFilled(ctx, 'nulling_vout') || Math.abs(Number(getState(ctx, 'scope.ch1.dcV') ?? 0)) < 0.05,
  },
  {
    id: '08:inverting',
    title: '反相比例测量',
    instruction: '按反相比例接线，用两路直流可调源（或交流信号）设置输入，测输出电压/波形，记录增益。',
    why: '反相比例是最基础的运放组态，增益由反馈电阻与输入电阻之比决定，输出与输入反相。',
    observe: '输出与输入反相，幅值比 ≈ Rf/R1；模型参考输出 ≈ −1.988 V（理论 −2.000）。',
    target: { kind: 'switch', id: 'trainer.FB_INV' },
    done: (ctx) => ['inverting'].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '08:noninverting',
    title: '同相比例测量',
    instruction: '切换为同相比例组态，测量输入输出并记录增益。',
    why: '同相比例输入阻抗高，增益为 1 + Rf/R1，输出与输入同相。',
    observe: '输出与输入同相，幅值比 ≈ 1 + Rf/R1；模型参考输出 ≈ 2.210 V（理论 2.200）。',
    target: { kind: 'switch', id: 'trainer.FB_NON' },
    done: (ctx) => ['noninverting'].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '08:sum',
    title: '反相加法测量',
    instruction: '切到加法组态，两路输入单独激励再叠加，测输出并按电阻比例核算求和系数。',
    why: '加法电路输出为各路输入的加权和，权重由各输入支路电阻决定。',
    observe: '输出随两路输入加权代数和变化；模型参考输出 ≈ −2.976 V（理论 −3.000）。',
    target: { kind: 'switch', id: 'trainer.FB_SUM' },
    done: (ctx) => ['sum'].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '08:difference',
    title: '减法（差分）测量',
    instruction: '切到减法组态，两路分别加信号，测输出并核算差分增益。',
    why: '减法电路放大两输入之差，要求两侧电阻对称匹配。',
    observe: '输出与两输入之差成正比，Au = Rf/R1（对称匹配）；模型参考输出 ≈ −0.988 V（理论 −1.000）。',
    target: { kind: 'switch', id: 'trainer.FB_DIFF' },
    done: (ctx) => ['difference'].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '08:integral',
    title: '积分波形观察',
    instruction: '切到积分组态，输入低频方波（约 20 Hz、2 Vpp），示波器看输出斜坡；用板上开关复位积分电容。',
    why: '积分电路输出与输入对时间的积分成正比，方波输入对应线性斜坡。',
    observe: '方波高电平时输出单向斜坡，低电平时反向斜坡；输出幅值 >0.0005 Vpp 即判方向有效；复位后积分电容清零。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    done: (ctx) => ['integral'].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '08:report',
    title: '填写实验记录表',
    instruction: '把五种组态的输入、输出、频率与增益/相位写入记录表，并画积分波形。',
    why: '对照阻容比验证预期结果，是判断接线与计算是否正确的依据。',
    observe: '五种组态记录齐全，积分波形图标注斜坡方向与复位点。',
    target: { kind: 'reportField', id: 'report' },
    done: (ctx) => CONFIG_ROWS.every((c) => [`fb_in_${c.id}`, `fb_out_${c.id}`, `fb_gain_${c.id}`].every((k) => reportFilled(ctx, k))),
  },
];

const spec: CourseSpec = {
  meta: {
    id: '08',
    title: '运算放大电路的线性应用',
    titleShort: '运放应用',
    subtitle: 'µA741 安装、反相/同相/加法/减法/积分组态的增益与波形测量',
    objectives: [
      '掌握 DIP-8 运放芯片的标准查看、夹持、对准、入座、压紧与通电调零流程',
      '理解反相、同相、加法、减法组态的增益关系与相位',
      '观察积分电路对输入波形的变换，会用示波器记录斜坡波形',
    ],
    optionalConfigs: ['微分电路（选学，不进必做主线；自由模式可作为可选入口）'],
    instruments: ['双路直流电源', '函数信号源', '双通道示波器', '数字万用表', 'IC 取放夹'],
    durationMin: 60,
    accent: '#3d9b7a',
  },
  tasks: [
    { id: '08:t1', text: '断电完成芯片和反馈网络接线，核对芯片方向、供电与公共地。', measure: 'µA741 正确入座压紧' },
    { id: '08:t2', text: '比较反相、同相、求和、差分和积分配置；每次改变反馈接线后再通电测量。', measure: '五种组态记录' },
    { id: '08:t3', text: '测量输入输出波形、增益和相位，比较与阻容比所决定的预期结果。', measure: '增益/相位对照' },
  ],
  report: {
    tables: [
      {
        id: 't1-closed-loop',
        title: '闭环响应',
        columns: ['配置', '输入 Vpp', '输出 Vpp', '频率 Hz', '增益或相位'],
        rows: CONFIG_ROWS.map((c) => ({
          id: `row-${c.id}`,
          label: c.label,
          cells: [
            fixed(c.label),
            text(`fb_in_${c.id}`),
            c.id === 'integral'
              ? text(`fb_out_${c.id}`)
              : num(`fb_out_${c.id}`, c.refGain, 0.08, '', c.note),
            text(`fb_freq_${c.id}`),
            text(`fb_gain_${c.id}`),
          ],
        })),
      },
    ],
    guideFields: {},
  },
  guide,
  autoDemo: [
    {
      id: '08:demo-1',
      title: '打开讲义',
      narration: '阅读讲义，找到 µA741 芯座、反相/同相端、反馈支路与供电脚。',
      apply: (draft) => { draft.handoutOpened = true; },
    },
    {
      id: '08:demo-2',
      title: '查看芯片',
      narration: '点击托盘上的 µA741 拿到眼前放大，旋转核对丝印型号、缺口与 1 脚圆点。',
      apply: (draft) => { draft.chip = { chipId: 'uA741', phase: 'inspect' }; },
      waitMs: 700,
    },
    {
      id: '08:demo-3',
      title: '夹持对准入座',
      narration: '用 IC 夹夹住芯片，移到 DIP-8 芯座上方，缺口对准芯座标记，向下入座并压紧。',
      apply: (draft) => { draft.chip = { chipId: 'uA741', phase: 'seated', seatId: 'UQ' }; },
      waitMs: 700,
    },
    {
      id: '08:demo-4',
      title: '接 ±12 V',
      narration: '正电源接 +V/0 V，负电源接 −V/0 V，两路独立开启。',
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: -12, enabled: true } };
      },
      leads: [
        { id: '08:auto-psu-plus', color: 'red', kind: 'banana-red', a: { device: 'psu', terminal: '+' }, b: { device: 'trainer', terminal: 'J478.571' } },
        { id: '08:auto-psu-gnd', color: 'black', kind: 'banana-black', a: { device: 'psu', terminal: 'GND' }, b: { device: 'trainer', terminal: 'J366.758' } },
        { id: '08:auto-psu-neg', color: 'blue', kind: 'banana-blue', a: { device: 'psu', terminal: '−' }, b: { device: 'trainer', terminal: 'J552.648' } },
      ],
    },
    {
      id: '08:demo-5',
      title: '逐组态测量',
      narration: '依次切到反相、同相、加法、减法组态测增益；积分组态输入 20 Hz 方波观察斜坡。',
      apply: (draft) => {
        draft.afg = { wave: 'sine', freqHz: 1000, ampVpp: 0.2, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      },
    },
  ],
  documents: docUrls('08'),
};

export default spec;
