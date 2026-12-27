// Legacy export for consumers of the former global thresholds.
export const COMPARE_THRESHOLDS = Object.freeze({ PASS: 5, WARN: 15, isDefaultCalibration: true, version: 2 });
export const COMPARE_PROFILES = Object.freeze({
  instrument: { passPct: 8, warnPct: 15, floors: { V: [.005, .015], Hz: [.5, 1], 'μs': [.5, 1], junction: [.05, .1] },
    diodePass: [.5, .75], diodeWarn: [.4, .85] },
  linear: { passPct: 10, warnPct: 20, floors: { V: [.01, .03], mV: [.5, 1.5], Hz: [5, 10], '1': [.01, .03] } },
  bias: { passPct: 15, warnPct: 30, floors: { V: [.12, .25], nearGround: [.06, .12], mA: [.03, .08] } },
  transfer: { passPct: 20, warnPct: 35, floors: { V: [.02, .06], Vpp: [.04, .12], mV: [1, 3], 'kΩ': [.1, .25],
    'Ω': [100, 250], 'V/V': [.1, .25] } },
  spread: { factorPass: 1.5, factorWarn: 2, deviceFactors: [2.5, 5], resolution: .001 },
  common: { voltageFloor: [.002, .005], resolution: .001, tailSingleFloor: [.02, .06], tailDouble: [.1, .2], currentSingle: [.02, .05], currentDouble: [.01, .03],
    imbalanceFloor: [.01, .025], imbalanceFraction: [.1, .25], tailDb: [40, 30], currentDb: [60, 50] },
});
export const REVIEW_METHOD = '按物理量分档复核（含近零绝对容差）';
export const METER_RANGES = Object.freeze([.001, .003, .01, .03, .1, .3, 1, 3, 10]);
export const FIELD_STATES = Object.freeze({
  ok: '有效读数', 'no-osc': '未起振', unstable: '未稳定', ol: '超量程', 'cannot-measure': '无法测出', pending: '待测',
});

const row = (id, label, unit, key, options) => ({ id, label, unit, key, profile: 'instrument', ...options });
export const isEditable = item => !item.formula || item.acceptReported === true;
const capture = (key, index, scale = 1) => ({ capture: { key, index, scale } });
const measure = (step, index = 0, scale = 1) => capture(`measure:${step}`, index, scale);
const derived = (formula, inputs, calculate) => ({ formula, inputs, calculate });
const ratio = (numerator, denominator, resolution = .001) => Math.abs(denominator) <= resolution ? null : numerator / denominator;
const gain = (output, input) => ({
  ...derived('−|Uo| ÷ (Ui / 1000)', [output, input], (volts, millivolts) => ratio(-Math.abs(volts), Math.abs(millivolts) / 1000)),
  profile: 'transfer', negative: true, acceptReported: true,
});
const voltageAbnormal = ['ol', 'cannot-measure'];
const diodeAbnormal = ['ol', 'cannot-measure'];
const oscillatorAbnormal = ['no-osc', 'unstable', 'ol'];

const lab00Signal = {
  id: 'signal', code: '体验卡', title: '体验卡 · CH1 信号测量',
  condition: '用示波器 CH1 测量正弦信号的频率与峰峰值',
  rows: [
    row('freq', 'CH1 频率', 'Hz', '0:0', { ...capture('intro:scope', 0), abnormalOptions: ['unstable', 'cannot-measure'] }),
    row('vpp', '峰峰值', 'Vpp', '0:1', { ...capture('intro:scope', 1), setting: 'CH1 峰峰值', abnormalOptions: voltageAbnormal }),
  ],
};

const lab01Signal = {
  id: 'signal', code: '表 1-1', title: '四频点信号测量',
  condition: '按设定频点测量频率、周期、Vpp、Vrms 与毫伏表读数',
  rows: [
    ['1 kHz', 0, [4, 3, 5, 6, 1, 2]], ['100 Hz', 1, [11, 10, 12, 13, 8, 9]],
    ['10 kHz', 2, [18, 17, 19, 20, 15, 16]], ['50 kHz', 3, [25, 24, 26, 27, 22, 23]],
  ].flatMap(([label, captureIndex, fields]) => [
    ['frequency', '实测频率', 'Hz', 0], ['period', '周期', 'μs', 1], ['vpp', 'CH1 Vpp', 'V', 2],
    ['vrms', 'CH1 Vrms', 'V', 3], ['range', '毫伏表量程', 'V', 4], ['meter', '毫伏表读数', 'V', 5],
  ].map(([suffix, name, unit, index], column) => row(`${captureIndex}:${suffix}`, `${label} · ${name}`, unit,
    `1:${fields[column]}`, { ...capture(`signal:${captureIndex}`, index), abnormalOptions: voltageAbnormal, frequencyGroup: captureIndex,
      ...(suffix === 'range' ? { meterReading: `${captureIndex}:meter` } : {}) }))),
};
const lab01Diodes = {
  id: 'diode', code: '表 1-2', title: '二极管正向与反向测试', condition: '万用表二极管档 · OL 为合法开路读数',
  rows: [
    row('diodeForward', '正向压降 · 红 A 黑 B', 'V', '1:28', { ...capture('device:0:1', 0), abnormalOptions: diodeAbnormal, diode: 'forward' }),
    row('diodeReverse', '反向压降 · 红 B 黑 A', 'V / OL', '1:30', { ...capture('device:0:2', 0), abnormalOptions: diodeAbnormal, diode: 'reverse' }),
  ],
};

const lab05Static = {
  id: 'static', code: '表 5-1', title: '静态工作点', condition: 'A、B 接地 · 调 RP 使双端输出 Uo=0 · 对地测量',
  rows: [
    ...[['UCQ1', '1:0', 2], ['UBQ1', '1:1', 0], ['UEQ1', '1:2', 1], ['UCQ2', '1:3', 5],
      ['UBQ2', '1:4', 3], ['UEQ2', '1:5', 4], ['URE', '1:6', 6]].map(([id, key, step]) =>
      row(id, id, 'V', key, { ...measure(step), profile: 'bias', floor: id.startsWith('UB') ? 'nearGround' : undefined,
        abnormalOptions: voltageAbnormal })),
    row('ICQ', 'ICQ', 'mA', '1:7', { ...derived('URE / 20 与 (12 − UCQ1) / 10 的均值', ['URE', 'UCQ1'],
      (ure, ucq1) => (ure / 20 + (12 - ucq1) / 10) / 2), profile: 'bias' }),
    row('IBQ', 'IBQ', 'μA', '1:8', { ...derived('|UBQ1| / 10 × 1000', ['UBQ1'], ubq1 => Math.abs(ubq1) / 10 * 1000),
      profile: 'spread', deviceSpread: true }),
    row('UCEQ', 'UCEQ', 'V', '1:9', { ...derived('UCQ1 − UEQ1', ['UCQ1', 'UEQ1'], (ucq1, ueq1) => ucq1 - ueq1), profile: 'bias' }),
  ],
};
const lab05GainTables = {
  id: 'gain', code: '表 5-2', title: '差模 / 共模增益与共模抑制比',
  condition: 'Ui、Uo1、Uo2、Uo 与增益 · 尾电阻 / 恒流源及差模 / 共模四种工况',
  rows: [0, 1, 2, 3].flatMap(config => {
    const base = 10 + config;
    const prefix = ['尾电阻差模', '尾电阻共模', '恒流源差模', '恒流源共模'][config];
    const ui = row(`ui${config}`, `${prefix} · Ui`, 'mV', `1:${base}`,
      { ...measure(7 + config, 3, 1000), profile: 'transfer', abnormalOptions: voltageAbnormal });
    const channels = [['uo1_', 'Uo1', 'a1_', 'A1', 14, 26], ['uo2_', 'Uo2', 'a2_', 'A2', 18, 30], ['uo_', 'Uo', 'a_', 'A', 22, 34]];
    const pairs = channels.map(([outId, outLabel, gainId, gainLabel, outField, gainField], channel) => {
      const profile = config % 2 ? 'common' : 'spread';
      const commonBand = config === 1 ? (channel === 2 ? 'tailDouble' : 'tailSingle') :
        config === 3 ? (channel === 2 ? 'currentDouble' : 'currentSingle') : undefined;
      const output = row(outId + config, `${prefix} · ${outLabel}`, 'V', `1:${outField + config}`,
        { ...measure(7 + config, channel), profile, commonBand, drive: ui.id, abnormalOptions: voltageAbnormal });
      const gainRow = row(gainId + config, `${prefix} · ${gainLabel}`, 'V/V', `1:${gainField + config}`,
        { ...derived(`${outLabel} ÷ (Ui / 1000)`, [output.id, ui.id], (out, input) => ratio(out, input / 1000)),
          profile, commonBand, drive: ui.id, acceptReported: true });
      return [output, gainRow];
    });
    return [ui, ...pairs.map(([output]) => output), ...pairs.map(([, gainRow]) => gainRow)];
  }).concat([
    ...[['tail', 0, 38], ['current', 2, 40]].map(([kind, diff, field]) =>
      row(`kcmr_${kind}`, `${kind === 'tail' ? '尾电阻' : '恒流源'} · 双端 KCMR`, 'V/V', `1:${field}`, {
        ...derived('|Ad / Ac|（双端）', [`a_${diff}`, `a_${diff + 1}`, `ui${diff + 1}`],
          (ad, ac, input) => input > 1 ? ratio(Math.abs(ad),
            Math.max(Math.abs(ac), COMPARE_PROFILES.common.resolution * 1000 / input), 0) : null),
        profile: 'common', dbOf: true, dbBand: kind + 'Db',
        upstream: [`ui${diff + 1}`, ...['uo1_', 'uo2_', 'uo_', 'a1_', 'a2_', 'a_'].map(id => id + (diff + 1))],
      })),
  ]),
};

const lab08 = {
  id: 'linear', code: '表 8-1—8-4', title: '四类线性运算电路实测', condition: '只对 U+、U−、Uo 的万用表实测列进行对照',
  rows: ['反相比例', '同相比例', '反相加法', '减法运算'].flatMap((mode, table) => [0, 1].flatMap(rowIndex =>
    ['U+', 'U−', 'Uo'].map((pin, column) => {
      const index = table * 6 + rowIndex * 3 + column;
      return row(`m${index}`, `${mode} · 第 ${rowIndex + 1} 行 · ${pin} 实测`, 'V', `1:${table * 12 + rowIndex * 6 + column + 3}`,
        { ...measure(index), profile: 'linear', abnormalOptions: voltageAbnormal,
          opampOutput: column === 2, virtualPair: column < 2 ? `m${index + (column === 0 ? 1 : -1)}` : undefined });
    }))),
};

const dc = {
  id: 'qpoint', code: '表 2-1', title: '静态工作点', condition: 'VCC 12 V · 空载 · 直流电压档 · 对地测量',
  rows: [
    row('UB', 'UB 基极', 'V', '0:16', { ...measure(0), profile: 'bias' }),
    row('UC', 'UC 集电极', 'V', '0:17', { ...measure(1), profile: 'bias' }),
    row('UE', 'UE 发射极', 'V', '0:18', { ...measure(2), profile: 'bias' }),
    row('UBE', 'UBE 基射极', 'V', '0:19', { ...derived('UB − UE', ['UB', 'UE'], (base, emitter) => base - emitter), floor: 'junction' }),
    row('UCE', 'UCE 集射极', 'V', '0:20', { ...derived('UC − UE', ['UC', 'UE'], (collector, emitter) => collector - emitter), profile: 'bias' }),
    row('ICQ', 'ICQ 集电极电流', 'mA', '0:21', { ...derived('(12 − UC) / 2.4', ['UC'], uc => (12 - uc) / 2.4),
      profile: 'bias', acceptReported: true }),
    row('IEQ', 'IEQ 发射极电流', 'mA', '0:22', { ...derived('UE / 1.1', ['UE'], ue => ue / 1.1),
      profile: 'bias', acceptReported: true }),
    row('IBQ', 'IBQ 基极电流', 'μA', '0:23', { ...derived('1000 × (IEQ − ICQ)', ['IEQ', 'ICQ'], (ie, ic) => 1000 * (ie - ic)),
      profile: 'spread', deviceSpread: true, acceptReported: true }),
    row('beta', 'β 电流放大倍数', 'β', '0:24', { ...derived('1000 × ICQ / IBQ', ['ICQ', 'IBQ'], (ic, ib) => ratio(1000 * ic, ib)),
      profile: 'spread', deviceSpread: true, acceptReported: true }),
  ],
};

const unloaded = {
  id: 'unloaded', code: '表 2-2', title: '空载电压增益', condition: 'VCC 12 V · 空载 · CH1 / CH2 有效值',
  rows: [[30, 1, 3], [50, 4, 4], [70, 6, 5]].flatMap(([input, field, step]) => [
    row(`Ui${input}`, 'Ui 实测输入', 'mV', null, { ...measure(step, 0, 1000), profile: 'linear', setting: `Ui 设定 ${input} mV`, jumpKey: `1:${field}` }),
    row(`Uo${input}`, 'Uo 空载输出', 'V', `1:${field}`, { ...measure(step, 1), profile: 'transfer', magnitude: true, setting: `Ui 设定 ${input} mV` }),
    row(`Au${input}`, 'Au 电压增益', 'V/V', `1:${field + 1}`, { ...gain(`Uo${input}`, `Ui${input}`), setting: `Ui 设定 ${input} mV` }),
  ]),
};

const loaded = {
  id: 'loaded', code: '表 2-3', title: '带载电压增益', condition: 'VCC 12 V · Ui 设定 70 mV · CH1 / CH2 有效值',
  rows: [[2.4, 2.4], [2.4, 5.1], [1.2, 5.1], [1.2, 2.4]].flatMap(([rc, rl], index) => {
    const suffix = index ? `L${index + 1}` : 'L';
    const field = 8 + index * 4;
    const step = 6 + index;
    const setting = `RC ${rc} kΩ · RL ${rl} kΩ`;
    return [
      row('Ui' + suffix, 'Ui 带载输入', 'mV', `1:${field}`, { ...measure(step, 0, 1000), profile: 'linear', setting }),
      row('Uo' + suffix, 'Uo 带载输出', 'V', `1:${field + 1}`, { ...measure(step, 1), profile: 'transfer', magnitude: true, setting }),
      row('Au' + suffix, 'Au 带载增益', 'V/V', `1:${field + 2}`, { ...gain('Uo' + suffix, 'Ui' + suffix), setting }),
    ];
  }),
};

const resistance = {
  id: 'resistance', code: '表 2-4', title: '输入与输出电阻', condition: 'VCC 12 V · 同一信号条件 · 电压读有效值',
  rows: [
    row('Us', 'Us 信号源', 'mV', '1:24', { ...measure(10, 0, 1000), profile: 'linear', setting: 'RS 10 kΩ' }),
    row('UiR', 'Ui 放大器输入', 'mV', '1:25', { ...measure(10, 1, 1000), profile: 'linear', setting: 'RS 10 kΩ' }),
    row('Ri', 'Ri 输入电阻', 'kΩ', '1:26', { ...derived('10 kΩ × Ui ÷ (Us − Ui)', ['Us', 'UiR'],
      (source, input) => ratio(10 * input, source - input, .5)), profile: 'transfer', positive: true }),
    row('UoOpen', 'Uo 空载输出', 'V', '1:28', { ...measure(5, 1), profile: 'transfer', magnitude: true, setting: '空载 · Ui 70 mV' }),
    row('UoLoad', 'Uo 带载输出', 'V', '1:29', { ...measure(11, 1), profile: 'transfer', magnitude: true, setting: 'RL 2.4 kΩ · Ui 70 mV' }),
    row('Ro', 'Ro 输出电阻', 'kΩ', '1:30', { ...derived('2.4 kΩ × (Uo 空载 ÷ Uo 带载 − 1)',
      ['UoOpen', 'UoLoad'], (open, load) => {
        const quotient = ratio(Math.abs(open), Math.abs(load));
        return quotient === null ? null : 2.4 * (quotient - 1);
      }), profile: 'transfer', positive: true }),
  ],
};

export const SWEEP_FREQUENCIES = Object.freeze([800, 900, 950, 1000, 1050, 1100, 1200, 1300]);
// Older persisted captures used [Hz, input RMS, output peak, phase]. A fifth
// element marks new captures with output RMS. Three-element rows already use RMS.
export const sweepOutputRms = reading => reading?.length === 4 && Number.isFinite(reading[2])
  ? reading[2] / Math.SQRT2 : reading?.[2];
export const RC_SUBSTITUTIONS = [
  { id: 'rr', title: '双并 R', field: 9 },
  { id: 'rrc', title: '双并 R+C', field: 11 },
  { id: 'cc', title: '双并 C', field: 15 },
];
const sweep = {
  id: 'sweep', code: '表 9-1', title: 'RC 选频网络扫频', condition: '串并联选频 · CH1 输入校准至 3 Vrms · CH2 输出同样记录有效值（Vrms）',
  rows: SWEEP_FREQUENCIES.map((frequency, index) => row(`sweep:${frequency}`, `${frequency} Hz`, 'V',
    `0:${index + 7}`, { ...capture(`sweep:${frequency}`, 2), frequency, setting: 'CH2 输出有效值（Vrms）', abnormalOptions: oscillatorAbnormal })),
};

const sweepReference = {
  id: 'sweep-reference', code: '表 9-1', title: '扫频校准与峰值', condition: '同一输入电平 · 根据主表频点估计峰值',
  rows: [
    row('sweepInput', 'Ui 输入有效值', 'Vrms', '0:6', capture('sweep:800', 1)),
    row('sweepPeak', '选频峰值频率', 'Hz', '0:15', {
      formula: '峰值或相邻平台区间（实测步进 1 mV）', peakOf: sweep.rows.map(item => item.id), profile: 'linear',
    }),
  ],
};

const oscillator = {
  id: 'oscillator', code: '表 9-3 / 9-5', title: '闭环起振与反馈', condition: '闭环稳定后读数 · 调节 RP · 量反馈电阻前断开电源与信号源',
  rows: [
    row('f0', 'f0 闭环振荡频率', 'Hz', '1:7', { ...capture('oscillator', 0), profile: 'linear', abnormalOptions: oscillatorAbnormal }),
    row('Uopp', 'Uopp 输出峰峰值', 'Vpp', '1:6', {
      ...capture('oscillator', 1, 2), reportScale: 2, profile: 'transfer', setting: '原表 Uo = Vpp/2', abnormalOptions: oscillatorAbnormal,
    }),
    row('fbUi', 'Ui 反馈试验输入', 'V', '1:17', { ...capture('feedbackInput', 0), context: true, acceptReported: true, positive: true }),
    row('fbUo', 'Uo 反馈试验输出', 'V', '1:18', { ...capture('feedbackInput', 1), profile: 'transfer', normalizeDrive: true, acceptReported: true }),
    row('feedbackR', 'RF + RP 反馈电阻', 'Ω', '1:20', { ...capture('feedbackResistance', 0), profile: 'transfer', positive: true,
      acceptReported: true, abnormalOptions: voltageAbnormal }),
    row('fbUf', 'UF 反馈电压', 'V', '1:19', { ...capture('feedbackUf', 0), profile: 'linear', feedbackVoltage: true, acceptReported: true }),
    row('fbAuf', 'AuF 反馈放大倍数', 'V/V', '1:21', { ...derived('Uo / Ui', ['fbUo', 'fbUi'], ratio), profile: 'transfer', acceptReported: true }),
    row('fbF', 'F 反馈系数', '1', '1:22', { ...derived('1200 / (1200 + RF + RP)', ['feedbackR'], resistance =>
      resistance > 0 ? 1200 / (1200 + resistance) : null), profile: 'linear', feedbackFactor: true, acceptReported: true }),
  ],
};

const rcSubstitution = {
  id: 'rc-sub', code: '表 9-4', title: '改变 R 或 C 值的振荡特性',
  condition: '100 kΩ 电阻与 0.01 μF 电容各两颗 · 稳幅后记录 Uo = Vpp/2 与 f0',
  rows: RC_SUBSTITUTIONS.flatMap(({ id, title, field }) => [
    row(`sub:${id}:uo`, `${title} · Uo`, 'V', `1:${field}`, {
      ...capture(`sub:${id}`, 1), profile: 'transfer', abnormalOptions: oscillatorAbnormal,
    }),
    row(`sub:${id}:f0`, `${title} · f0`, 'Hz', `1:${field + 1}`, {
      ...capture(`sub:${id}`, 0), profile: 'linear', abnormalOptions: oscillatorAbnormal,
    }),
  ]),
};

export const COMPARE_SCHEMAS = Object.freeze({
  '00': { id: '00', title: '认识实验室', tables: [lab00Signal] },
  '01': { id: '01', title: '常用电子仪器的使用', tables: [lab01Signal, lab01Diodes] },
  '02': { id: '02', title: '单级共射放大电路', tables: [dc, unloaded, loaded, resistance] },
  '05': { id: '05', title: '差分放大电路', tables: [lab05Static, lab05GainTables] },
  '08': { id: '08', title: '运算放大电路的线性应用', tables: [lab08] },
  '09': { id: '09', title: 'RC 正弦波振荡电路', tables: [sweep, sweepReference, oscillator, rcSubstitution] },
});

export function getCompareSchema(courseId) {
  return Object.hasOwn(COMPARE_SCHEMAS, courseId) ? COMPARE_SCHEMAS[courseId] : null;
}

export function isCompareSupported(courseId) {
  return Boolean(getCompareSchema(courseId));
}
