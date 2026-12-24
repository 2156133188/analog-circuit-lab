import type { CourseSpec, GuideStep } from './types';
import { afgOff, afgOn, docUrls, fixed, gateRail, gateVbe, getState, labSnapshot, num, railOn, reportFilled, switchOn, text } from './_helpers';

/**
 * 表 9-1 幅频响应频点（对齐 SOP 09 §5.1 / §7）：
 * 报告口径 800/900/950/1000/1050/1100/1200/1300 Hz；讲义另列 200/500/2000 参考点。
 */
const TUNE_ROWS = [800, 900, 950, 1000, 1050, 1100, 1200, 1300];

/**
 * 表 9-4 阻容并入（每组一次并入一只，断电操作）。
 * 频率为 Lane 2 Wien 解析标称值（旧内核 733.2/753.6/819.1/416.4/630.7 Hz 检测口径缺陷，已作废）：
 * 原始阻容 f0≈994.7 Hz；并入 100k（R1/R2）→1071.3 Hz（↑）；并入 0.01µF（C1/C2）→703.4 Hz（↓）。
 */
const LOOP_ROWS = [
  { id: 'orig', label: '原始阻容', freq: 994.7, freqRel: 0.035, vppRef: 8.660, vppRel: 0.15, trend: '标称 R=16kΩ、C=10nF；f0=1/(2πRC)≈994.7 Hz（±35 Hz）；模型参考闭环 Uo≈8.660 Vpp' },
  { id: 'r1', label: 'R₁ 并入 100kΩ', freq: 1071.3, freqRel: 0.05, vppRef: null, trend: '并 R → 等效 R↓ → 振荡频率升高（解析 ≈1071.3 Hz）' },
  { id: 'r2', label: 'R₂ 并入 100kΩ', freq: 1071.3, freqRel: 0.05, vppRef: null, trend: '并 R → 等效 R↓ → 振荡频率升高（解析 ≈1071.3 Hz）' },
  { id: 'c1', label: 'C₁ 并入 0.01µF', freq: 703.4, freqRel: 0.05, vppRef: null, trend: '并 C → 等效 C↑ → 振荡频率降低（解析 ≈703.4 Hz）' },
  { id: 'c2', label: 'C₂ 并入 0.01µF', freq: 703.4, freqRel: 0.05, vppRef: null, trend: '并 C → 等效 C↑ → 振荡频率降低（解析 ≈703.4 Hz）' },
];

const guide: GuideStep[] = [
  {
    id: '09:handout',
    title: '阅读实验讲义',
    instruction: '打开讲义，对照 RC 桥式振荡电路原理图，认识振荡区 +UCC、D（地）、A/B、C（Uo）、反馈接点与 V₁/V₂ 各引脚。',
    why: '振荡电路由选频网络、放大与正反馈构成，先看清断开/闭合反馈的接点，再分步测量。',
    observe: '在板上找到 LOOP 反馈开关、NET IN/NET OUT、R₁/R₂、C₁/C₂ 插接位。',
    target: { kind: 'document', id: 'handout' },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true,
  },
  {
    id: '09:tune-network',
    title: '断开 A–B，扫频测量 RC 选频网络幅频/相频特性',
    instruction: '断电确认 A–B 断开（A/0V 与 KIT.B 之间无跳线）；信号源探头接 NET IN、地夹接 GND，CH1 接 C 点、CH2 接 A 点，两地夹接 GND。按表 9-1 频点逐点给正弦激励（≈3 Vrms，≈8.49 Vpp），读 CH2 输出幅值与双通道相位，找到输出最大、近同相的频率。',
    why: 'RC 串并联选频网络在谐振频率上反馈系数最大、相移为零，这是振荡的相位条件。开环才能测网络本身的传输特性。',
    observe: '谐振点附近输出幅值最大、相位近 0°（同相）；偏离谐振点幅值下降、相位超前或滞后。有效读数：afg.output=true、双通道 vpp>0、频率匹配、无 fault。',
    target: { kind: 'device', device: 'scope', id: 'scope' },
    hint: '讲义另列 200/500/2000 Hz 参考点；报告主表按 800~1300 Hz 八点记录。',
    // T5-SOP-04：开环扫频信号源已开（ctx.lab.afg.outputOn===true）；CH1 接 C 点、CH2 接 A 点，两路探头已连。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端 NET IN/A 点。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return afgOn(ctx) && Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip) &&
        TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_phase_${f}`].every((k) => reportFilled(ctx, k)));
    },
  },
  {
    id: '09:q-point',
    title: '关闭信号源，测量两只晶体管静态工作点',
    instruction: '先按 OUTPUT 关闭 MAIN；接入 +12 V 单正电源。万用表 dcV，黑表笔接 GND，红表笔依次测 V₁、V₂ 的 B1/C1/E1/B2/C2/E2 对地电压，计算 VBEQ1=VB1−VE1、VBEQ2=VB2−VE2。',
    why: '先确认放大级静态偏置正常，闭环起振后才有稳定放大。信号源未关会让直流读数被交流叠加跳动。',
    observe: '硅管 VBE≈0.6~0.7 V；各极电位不顶到电源轨/地轨；读数有限、无 fault。',
    target: { kind: 'port', device: 'dmm', id: 'tp.B1', label: 'V₁ 基极' },
    hint: '晶体管已装在板上，测量核对 B/C/E 引脚对应，避免短接相邻测点。',
    // T5-SOP-04：静态测量前关闭信号源 MAIN、+12 V 单正电源已通（ctx.lab.psu.posOn）；六格有限 + VBE/不顶轨门见报告格判据。
    done: (ctx) =>
      afgOff(ctx) && railOn(ctx, 'pos') &&
      ['B1', 'C1', 'E1', 'B2', 'C2', 'E2'].every((p) => reportFilled(ctx, `q_${p}`)),
  },
  {
    id: '09:oscillate',
    title: '断电接通 A–B，通电起振并调 RP 稳幅',
    instruction: '断电；跳线 A/0V → KIT.B 接通反馈环；信号源不接放大输入，通电。CH1 测 KIT.Uo，观察是否起振；调稳幅电位器 RP 使输出稳定、不削顶，记录输出幅值（Vpp 与峰值 Vpp/2）、振荡频率与波形状态。',
    why: '闭环后选频网络选频、放大级提供增益，满足幅值/相位条件即自激；RP 改变增益，过深削波、过浅停振。',
    observe: '出现稳定正弦波、oscillating=true；标称参数下频率 ≈994.7 Hz（±35 Hz）；波形正弦、无明显削顶。旧内核 733.2 等频率为检测口径缺陷值，已作废，不作合格判据。模型局限（L7-025）：简化 BJT 模型全闭环极限环收敛在 ≈648 Hz，对外报值以 Wien 标称 994.7 Hz 为准；极限环现象仅作已知局限披露，待 rbe/密勒/级间相移模型迭代复测。',
    target: { kind: 'switch', id: 'trainer.LOOP' },
    // T5-SOP-04：闭环 A–B 跳线已接通（ctx.lab.trainer.switches.LOOP 为通态）；回退旧 state 键兼容。
    done: (ctx) => {
      const loopOn = switchOn(ctx, 'LOOP') || getState(ctx, 'trainer.switches.LOOP') === true;
      return loopOn && LOOP_ROWS.slice(0, 1).every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k)));
    },
  },
  {
    id: '09:rc-change',
    title: '断电逐只并入电阻/电容重复测量',
    instruction: '每次只并入一只，断电操作：R₁ 并入 100kΩ（KIT.Ra）、R₂ 并入 100kΩ（KIT.Rb）、C₁ 并入 0.01µF（KIT.C）、C₂ 并入 0.01µF（KIT.SER）。每组并入后通电调 RP 稳幅，记录输出幅值与频率；完成后断电拆除全部并入件。',
    why: '隔离单只参数对谐振频率的影响，便于归因；带电并入会被拦截，同时并入多只无法归因。',
    observe: '并入电阻 → 等效 R 减小 → 频率升高；并入电容 → 等效 C 增大 → 频率降低。四组频率/幅值有效，趋势与理论一致。',
    target: { kind: 'switch', id: 'trainer.RC_MODULE' },
    done: (ctx) => LOOP_ROWS.slice(1).every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k))),
  },
  {
    id: '09:feedback-measure',
    title: '负反馈测量：Ui/Uo/Uf/RF+RP，计算 AuF 与 F',
    instruction: '拆除并入件，保持闭环 A–B 接通，记录参考振荡幅值与频率。断电断开 A–B，信号源接 KIT.B（放大输入），通电按参考振荡频率给正弦激励；CH1 测 Ui（B 点）、CH2 测 Uo，调激励使 Uo 与参考幅值相当；再把 CH2 移到 E1（KIT.RE1）测 Uf。断电用 ohm 档测 KIT.RF 到 KIT.RE1 反馈支路总阻 RF+RP；计算 AuF=Uo/Ui、F=Uf/Uo（理论 F=RE1/(RE1+RF+RP)）。',
    why: '振荡幅值条件 AuF·F≈1；用实测反馈系数核对放大倍数是否满足起振要求。带电测电阻、电阻档未断开回路会使读数含并联支路，产生偏差。',
    observe: 'Ui、Uo、Uf 有效、同频；RF+RP 有限、与标称同量级；AuF·F 与 1 同量级（稳幅闭环条件）。',
    target: { kind: 'reportField', id: 't3-feedback' },
    done: (ctx) => ['fb_ui', 'fb_uo', 'fb_uf', 'fb_rfp', 'fb_auf', 'fb_f'].every((k) => reportFilled(ctx, k)),
  },
  {
    id: '09:report',
    title: '填写实验记录表',
    instruction: '把选频网络数据、闭环起振记录、阻容变化结果与反馈系数计算写入记录表，并画实际波形。',
    why: '完整记录供课后核对振荡条件与频率估算。',
    observe: '三张表无空缺，波形图标注稳态频率与幅值。',
    target: { kind: 'reportField', id: 'report' },
    done: (ctx) =>
      TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_phase_${f}`].every((k) => reportFilled(ctx, k))) &&
      LOOP_ROWS.every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k))) &&
      ['fb_ui', 'fb_uo', 'fb_uf', 'fb_rfp', 'fb_auf', 'fb_f'].every((k) => reportFilled(ctx, k)),
  },
];

const spec: CourseSpec = {
  meta: {
    id: '09',
    title: 'RC 正弦波振荡电路',
    titleShort: 'RC 振荡',
    subtitle: '选频网络扫描、闭环起振与稳幅、阻容变化对频率的影响及反馈系数测量',
    objectives: [
      '理解 RC 桥式振荡的相位与幅值条件',
      '学会观察起振到稳幅过程，调节 RP 得到稳定正弦波',
      '掌握选频网络 R/C 变化对振荡频率的影响与反馈系数计算',
    ],
    instruments: ['直流电源（+12V 单正）', '函数信号源', '双通道示波器', '数字万用表'],
    durationMin: 60,
    accent: '#b8745b',
  },
  tasks: [
    { id: '09:t1', text: '幅频特性：断开 A、B；函数发生器接 NET IN，CH1 测 C、CH2 测 A，按表 9-1 八点扫频找输出最大且同相的频率（200/500/2000 为讲义参考点）。', measure: '选频网络八点记录' },
    { id: '09:t2', text: '静态工作点：关闭信号源，接入 +12 V，万用表测 V₁、V₂ 的 B/C/E 电压与 VBEQ。', measure: '静态六点记录' },
    { id: '09:t3', text: '闭环振荡：断电连接 A、B 再通电，CH1 测 Uo，调 RP 至波形稳定接近正弦，记录幅值与频率并画波形。', measure: '闭环原始阻容记录' },
    { id: '09:t4', text: '阻容变化：断电一次只并入一只元件，R₁/R₂ 并 100 kΩ、C₁/C₂ 并 0.01 µF，每组调 RP 稳幅后记录趋势。', measure: '阻容并入四组记录' },
    { id: '09:t5', text: '负反馈测量：恢复原阻容，断开 A、B 从 B 输入，测 Ui/Uo/Uf，断电测 R_F+R_P，计算 F 与 AuF。', measure: '反馈系数计算' },
  ],
  report: {
    tables: [
      {
        id: 't1-tune',
        title: '表 9-1 幅频响应（开环）',
        columns: ['频率 Hz', '输入 Vpp', '网络输出 Vpp', '相位（同相/超前/滞后）'],
        rows: TUNE_ROWS.map((f) => ({
          id: `row-${f}`,
          label: `${f} Hz`,
          cells: [
            fixed(String(f)),
            text(`tn_in_${f}`),
            text(`tn_out_${f}`),
            text(`tn_phase_${f}`),
          ],
        })),
      },
      {
        id: 't2-qpoint',
        title: '表 9-2 静态工作点',
        columns: ['测点', '对地电压 V'],
        rows: [
          { id: 'row-B1', label: 'V₁ 基极 B1', cells: [fixed('B1'), gateVbe('q_B1', 'q_E1', 'b', 'V', 'VBEQ1=VB1−VE1 ∈ [0.55,0.75]；模型披露 B1≈2.135 V（待 B2 实物标定，不设绝对黄金）')] },
          { id: 'row-C1', label: 'V₁ 集电极 C1', cells: [fixed('C1'), gateRail('q_C1', 'V', '不顶轨（0.05–11.5 V）；模型披露 C1≈7.224 V（待 B2 实物标定，不设绝对黄金）')] },
          { id: 'row-E1', label: 'V₁ 发射极 E1', cells: [fixed('E1'), gateVbe('q_E1', 'q_B1', 'e', 'V', 'VBEQ1=VB1−VE1 ∈ [0.55,0.75]；模型披露 E1≈1.481 V（待 B2 实物标定，不设绝对黄金）')] },
          { id: 'row-B2', label: 'V₂ 基极 B2', cells: [fixed('B2'), gateVbe('q_B2', 'q_E2', 'b', 'V', 'VBEQ2=VB2−VE2 ∈ [0.55,0.75]；模型披露 B2≈1.410 V，B2 节点实物对应待核对')] },
          { id: 'row-C2', label: 'V₂ 集电极 C2', cells: [fixed('C2'), gateRail('q_C2', 'V', '不顶轨（0.05–11.5 V）；模型披露 C2≈4.437 V（待 B2 实物标定，不设绝对黄金）')] },
          { id: 'row-E2', label: 'V₂ 发射极 E2', cells: [fixed('E2'), gateVbe('q_E2', 'q_B2', 'e', 'V', 'VBEQ2=VB2−VE2 ∈ [0.55,0.75]；模型披露 E2≈0.750 V（待 B2 实物标定，不设绝对黄金）')] },
        ],
      },
      {
        id: 't3-loop',
        title: '表 9-3 / 9-4 闭环振荡与阻容并入',
        columns: ['配置', '稳态频率 Hz', '稳态 Vpp', '趋势说明'],
        rows: LOOP_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            num(`lp_freq_${r.id}`, r.freq, r.freqRel, 'Hz', r.trend),
            r.vppRef === null
              ? text(`lp_vpp_${r.id}`)
              : num(`lp_vpp_${r.id}`, r.vppRef, r.vppRel, 'Vpp', r.trend),
            fixed(r.trend),
          ],
        })),
      },
      {
        id: 't3-feedback',
        title: '表 9-5 负反馈测量',
        columns: ['Ui', 'Uo', 'Uf', 'RF+RP Ω', 'AuF=Uo/Ui', 'F=Uf/Uo'],
        rows: [
          {
            id: 'row-feedback',
            label: '闭环反馈',
            cells: [
              num('fb_ui', 0.500, 0.15, 'Vpp', 'SOP 09 §5.1 模型参考 Ui=0.500 Vpp；反馈支路节点与幅值待 Lane 2 实物复核'),
              num('fb_uo', 2.745, 0.15, 'Vpp', 'SOP 09 §5.1 模型参考 Uo=2.745 Vpp'),
              num('fb_uf', 0.499, 0.15, 'Vpp', 'SOP 09 §5.1 模型参考 Uf=0.499 Vpp'),
              num('fb_rfp', 6000, 0.15, 'Ω', '模型口径 RF+RP≈6 kΩ（RF=1 kΩ、RP=5 kΩ）'),
              num('fb_auf', 5.49, 0.15, '', '模型参考 AuF=Uo/Ui≈5.49；AuF·F≈0.92，与 1 同量级'),
              num('fb_f', 0.167, 0, '', '模型参考 F=Uf/Uo≈0.167（理论 RE1/(RE1+RF+RP)）；绝对误差 <0.001', { abs: 0.001 }),
            ],
          },
        ],
      },
    ],
    // 显式格位覆盖（对齐 report-2 SVG 字段 0 基下标）：静态六格 0–5；反馈六格 17–22。
    // 选频网络八点 / 闭环与阻容并入各行仍按位置兜底映射，逐格框位对位待云端 E2E 截图走查（T5-UI-11）。
    guideFields: {
      'cell:q_B1': 0, 'cell:q_C1': 1, 'cell:q_E1': 2,
      'cell:q_B2': 3, 'cell:q_C2': 4, 'cell:q_E2': 5,
      'cell:fb_ui': 17, 'cell:fb_uo': 18, 'cell:fb_uf': 19,
      'cell:fb_rfp': 20, 'cell:fb_auf': 21, 'cell:fb_f': 22,
    },
  },
  guide,
  autoDemo: [
    {
      id: '09:demo-1',
      title: '打开讲义',
      narration: '阅读讲义，认识 LOOP 开关、选频网络、反馈接点与两管引脚。',
      apply: (draft) => { draft.handoutOpened = true; },
    },
    {
      id: '09:demo-2',
      title: '扫描选频网络',
      narration: '断开 LOOP，信号源接 NET IN，示波器测 NET IN/OUT，按 800~1300 Hz 八点扫描找最大同相点（激励 ≈3 Vrms）。',
      apply: (draft) => {
        draft.afg = { wave: 'sine', freqHz: 1000, ampVpp: 8.49, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      },
    },
    {
      id: '09:demo-3',
      title: '测静态工作点',
      narration: '关闭信号源，接入 +12 V，万用表测两管 B/C/E 电压。',
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: 0, enabled: false } };
        draft.dmm = { mode: 'dcV' };
      },
      leads: [
        { id: '09:auto-psu-plus', color: 'red', kind: 'banana-red', a: { device: 'psu', terminal: '+' }, b: { device: 'trainer', terminal: 'J832.66' } },
        { id: '09:auto-psu-gnd', color: 'black', kind: 'banana-black', a: { device: 'psu', terminal: 'GND' }, b: { device: 'trainer', terminal: 'J865.212' } },
      ],
      waitMs: 600,
    },
    {
      id: '09:demo-4',
      title: '闭合反馈起振',
      narration: '断电连接 A、B 再通电，CH1 测 Uo，调 RP 使波形稳定接近正弦，记录频率与幅值；再逐只并入阻容观察频率趋势。',
      apply: (draft) => { draft.trainer = { switches: { LOOP: true } }; },
      waitMs: 800,
    },
  ],
  documents: docUrls('09'),
};

export default spec;
