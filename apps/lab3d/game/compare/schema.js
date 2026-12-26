export const COMPARE_THRESHOLDS = Object.freeze({ PASS: 5, WARN: 15, isDefaultCalibration: true });
export const FIELD_STATES = Object.freeze({
  ok: '有效读数', 'no-osc': '未起振', unstable: '未稳定', ol: '超量程', 'cannot-measure': '无法测出', pending: '待测',
});

const row = (id, label, unit, key, options) => ({ id, label, unit, key, ...options });
const capture = (key, index, scale = 1) => ({ capture: { key, index, scale } });
const measure = (step, index = 0, scale = 1) => capture(`measure:${step}`, index, scale);
const derived = (formula, inputs, calculate) => ({ formula, inputs, calculate });
const ratio = (numerator, denominator) => denominator === 0 ? null : numerator / denominator;
const kcmr = (ad, ac, ad1, ac1, ad2, ac2) => {
  if (Math.abs(ac) > Math.max(1e-9, Math.abs(ad) * 1e-9)) return ratio(Math.abs(ad), Math.abs(ac));
  const left = ratio(Math.abs(ad1), Math.abs(ac1));
  const right = ratio(Math.abs(ad2), Math.abs(ac2));
  return left === null || right === null ? null : Math.sqrt(left * right);
};
const gain = (output, input) => derived('Uo ÷ (Ui / 1000)', [output, input],
  (volts, millivolts) => ratio(volts, millivolts / 1000));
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
    `1:${fields[column]}`, { ...capture(`signal:${captureIndex}`, index), abnormalOptions: voltageAbnormal, frequencyGroup: captureIndex }))),
};
const lab01Diodes = {
  id: 'diode', code: '表 1-2', title: '二极管正向与反向测试', condition: '万用表二极管档 · OL 为合法开路读数',
  rows: [
    row('diodeForward', '正向压降 · 红 A 黑 B', 'V', '1:28', { ...capture('device:0:1', 0), abnormalOptions: diodeAbnormal, diode: true }),
    row('diodeReverse', '反向压降 · 红 B 黑 A', 'V / OL', '1:30', { ...capture('device:0:2', 0), abnormalOptions: diodeAbnormal, diode: true }),
  ],
};

const lab05Static = {
  id: 'static', code: '表 5-1', title: '静态工作点', condition: 'A、B 接地 · 调 RP 使双端输出 Uo=0 · 对地测量',
  rows: [
    ...[['UCQ1', '1:0', 2], ['UBQ1', '1:1', 0], ['UEQ1', '1:2', 1], ['UCQ2', '1:3', 5],
      ['UBQ2', '1:4', 3], ['UEQ2', '1:5', 4], ['URE', '1:6', 6]].map(([id, key, step]) =>
      row(id, id, 'V', key, { ...measure(step), abnormalOptions: voltageAbnormal })),
    row('ICQ', 'ICQ', 'mA', '1:7', derived('URE / 20 或 (12 − UCQ1) / 10', ['URE', 'UCQ1'], (ure, ucq1) => (ure / 20 + (12 - ucq1) / 10) / 2)),
    row('IBQ', 'IBQ', 'μA', '1:8', derived('|UBQ1| / 10 × 1000', ['UBQ1'], ubq1 => Math.abs(ubq1) / 10 * 1000)),
    row('UCEQ', 'UCEQ', 'V', '1:9', derived('UCQ1 − UEQ1', ['UCQ1', 'UEQ1'], (ucq1, ueq1) => ucq1 - ueq1)),
  ],
};
const lab05GainTables = {
  id: 'gain', code: '表 5-2', title: '差模 / 共模增益与共模抑制比',
  condition: 'Ui、Uo1、Uo2、Uo 与增益 · 尾电阻 / 恒流源及差模 / 共模四种工况',
  rows: [0, 1, 2, 3].flatMap(config => {
    const base = 10 + config;
    const prefix = ['尾电阻差模', '尾电阻共模', '恒流源差模', '恒流源共模'][config];
    const ui = row(`ui${config}`, `${prefix} · Ui`, 'mV', `1:${base}`, { ...measure(7 + config, 3, 1000), abnormalOptions: voltageAbnormal });
    const uo1 = row(`uo1_${config}`, `${prefix} · Uo1`, 'V', `1:${14 + config}`, { ...measure(7 + config, 0), abnormalOptions: voltageAbnormal });
    const uo2 = row(`uo2_${config}`, `${prefix} · Uo2`, 'V', `1:${18 + config}`, { ...measure(7 + config, 1), abnormalOptions: voltageAbnormal });
    const uo = row(`uo_${config}`, `${prefix} · Uo`, 'V', `1:${22 + config}`, { ...measure(7 + config, 2), abnormalOptions: voltageAbnormal });
    const a1 = row(`a1_${config}`, `${prefix} · A1`, 'V/V', `1:${26 + config}`, derived('Uo1 / Ui', [uo1.id, ui.id], (out, input) => ratio(out, input / 1000)));
    const a2 = row(`a2_${config}`, `${prefix} · A2`, 'V/V', `1:${30 + config}`, derived('Uo2 / Ui', [uo2.id, ui.id], (out, input) => ratio(out, input / 1000)));
    const a = row(`a_${config}`, `${prefix} · A`, 'V/V', `1:${34 + config}`, derived('Uo / Ui', [uo.id, ui.id], (out, input) => ratio(out, input / 1000)));
    return [ui, uo1, uo2, uo, a1, a2, a];
  }).concat([
    row('kcmr_tail', '尾电阻差模 · KCMR', 'V/V', '1:38', { ...derived('|Ad / Ac|',
      ['a_0', 'a_1', 'a1_0', 'a1_1', 'a2_0', 'a2_1'], kcmr), dbOf: true }),
    row('kcmr_current', '恒流源差模 · KCMR', 'V/V', '1:40', { ...derived('|Ad / Ac|',
      ['a_2', 'a_3', 'a1_2', 'a1_3', 'a2_2', 'a2_3'], kcmr), dbOf: true }),
  ]),
};

const lab08 = {
  id: 'linear', code: '表 8-1—8-4', title: '四类线性运算电路实测', condition: '只对 U+、U−、Uo 的万用表实测列进行对照',
  rows: ['反相比例', '同相比例', '反相加法', '减法运算'].flatMap((mode, table) => [0, 1].flatMap(rowIndex =>
    ['U+', 'U−', 'Uo'].map((pin, column) => {
      const index = table * 6 + rowIndex * 3 + column;
      return row(`m${index}`, `${mode} · 第 ${rowIndex + 1} 行 · ${pin} 实测`, 'V', `1:${table * 12 + rowIndex * 6 + column + 3}`,
        { ...measure(index), abnormalOptions: voltageAbnormal, opampOutput: column === 2 });
    }))),
};

const dc = {
  id: 'qpoint', code: '表 2-1', title: '静态工作点', condition: 'VCC 12 V · 空载 · 直流电压档 · 对地测量',
  rows: [
    row('UB', 'UB 基极', 'V', '0:16', measure(0)),
    row('UC', 'UC 集电极', 'V', '0:17', measure(1)),
    row('UE', 'UE 发射极', 'V', '0:18', measure(2)),
    row('UBE', 'UBE 基射极', 'V', '0:19', derived('UB − UE', ['UB', 'UE'], (base, emitter) => base - emitter)),
    row('UCE', 'UCE 集射极', 'V', '0:20', derived('UC − UE', ['UC', 'UE'], (collector, emitter) => collector - emitter)),
  ],
};

const unloaded = {
  id: 'unloaded', code: '表 2-2', title: '空载电压增益', condition: 'VCC 12 V · 空载 · CH1 / CH2 有效值',
  rows: [[30, 1, 3], [50, 4, 4], [70, 6, 5]].flatMap(([input, field, step]) => [
    row(`Ui${input}`, 'Ui 实测输入', 'mV', null, { ...measure(step, 0, 1000), setting: `Ui 设定 ${input} mV`, jumpKey: `1:${field}` }),
    row(`Uo${input}`, 'Uo 空载输出', 'V', `1:${field}`, { ...measure(step, 1), setting: `Ui 设定 ${input} mV` }),
    row(`Au${input}`, 'Au 电压增益', 'V/V', `1:${field + 1}`, { ...gain(`Uo${input}`, `Ui${input}`), setting: `Ui 设定 ${input} mV` }),
  ]),
};

const loaded = {
  id: 'loaded', code: '表 2-3', title: '带载电压增益', condition: 'VCC 12 V · Ui 设定 70 mV · CH1 / CH2 有效值',
  rows: [
    row('UiL', 'Ui 带载输入', 'mV', '1:8', measure(6, 0, 1000)),
    row('UoL', 'Uo 带载输出', 'V', '1:9', measure(6, 1)),
    row('AuL', 'Au 带载增益', 'V/V', '1:10', gain('UoL', 'UiL')),
  ].map(item => ({ ...item, setting: 'RC 2.4 kΩ · RL 2.4 kΩ' })),
};

const resistance = {
  id: 'resistance', code: '表 2-4', title: '输入与输出电阻', condition: 'VCC 12 V · 同一信号条件 · 电压读有效值',
  rows: [
    row('Us', 'Us 信号源', 'mV', '1:24', { ...measure(10, 0, 1000), setting: 'RS 10 kΩ' }),
    row('UiR', 'Ui 放大器输入', 'mV', '1:25', { ...measure(10, 1, 1000), setting: 'RS 10 kΩ' }),
    row('Ri', 'Ri 输入电阻', 'kΩ', '1:26', derived('10 kΩ × Ui ÷ (Us − Ui)', ['Us', 'UiR'],
      (source, input) => ratio(10 * input, source - input))),
    row('UoOpen', 'Uo 空载输出', 'V', '1:28', { ...measure(5, 1), setting: '空载 · Ui 70 mV' }),
    row('UoLoad', 'Uo 带载输出', 'V', '1:29', { ...measure(11, 1), setting: 'RL 2.4 kΩ · Ui 70 mV' }),
    row('Ro', 'Ro 输出电阻', 'kΩ', '1:30', derived('2.4 kΩ × (Uo 空载 ÷ Uo 带载 − 1)',
      ['UoOpen', 'UoLoad'], (open, load) => load === 0 ? null : 2.4 * (open / load - 1))),
  ],
};

export const SWEEP_FREQUENCIES = Object.freeze([800, 900, 950, 1000, 1050, 1100, 1200, 1300]);
const sweep = {
  id: 'sweep', code: '表 9-1', title: 'RC 选频网络扫频', condition: '串并联选频 · CH1 输入校准至 3 Vrms · CH2 输出幅值 Vpp/2',
  rows: SWEEP_FREQUENCIES.map((frequency, index) => row(`sweep:${frequency}`, `${frequency} Hz`, 'V',
    `0:${index + 7}`, { ...capture(`sweep:${frequency}`, 2), frequency, abnormalOptions: oscillatorAbnormal })),
};

const sweepReference = {
  id: 'sweep-reference', code: '表 9-1', title: '扫频校准与峰值', condition: '同一输入电平 · 根据主表频点估计峰值',
  rows: [
    row('sweepInput', 'Ui 输入有效值', 'Vrms', '0:6', capture('sweep:800', 1)),
    row('sweepPeak', '选频峰值频率', 'Hz', '0:15', {
      formula: '有效扫频点中唯一最大幅值的频率', peakOf: sweep.rows.map(item => item.id),
    }),
  ],
};

const oscillator = {
  id: 'oscillator', code: '表 9-3 / 9-5', title: '闭环起振与反馈', condition: '闭环稳定后读数 · 调节 RP · 量反馈电阻前断开电源与信号源',
  rows: [
    row('f0', 'f0 闭环振荡频率', 'Hz', '1:7', { ...capture('oscillator', 0), abnormalOptions: oscillatorAbnormal }),
    row('Uopp', 'Uopp 输出峰峰值', 'Vpp', '1:6', {
      ...capture('oscillator', 1, 2), reportScale: 2, setting: '原表 Uo = Vpp/2', abnormalOptions: oscillatorAbnormal,
    }),
    row('feedbackR', 'RF + RP 反馈电阻', 'Ω', '1:20', { ...capture('feedbackResistance', 0), abnormalOptions: voltageAbnormal }),
  ],
};

export const COMPARE_SCHEMAS = Object.freeze({
  '00': { id: '00', title: '认识实验室', tables: [lab00Signal] },
  '01': { id: '01', title: '常用电子仪器的使用', tables: [lab01Signal, lab01Diodes] },
  '02': { id: '02', title: '单级共射放大电路', tables: [dc, unloaded, loaded, resistance] },
  '05': { id: '05', title: '差分放大电路', tables: [lab05Static, lab05GainTables] },
  '08': { id: '08', title: '运算放大电路的线性应用', tables: [lab08] },
  '09': { id: '09', title: 'RC 正弦波振荡电路', tables: [sweep, sweepReference, oscillator] },
});

export function getCompareSchema(courseId) {
  return Object.hasOwn(COMPARE_SCHEMAS, courseId) ? COMPARE_SCHEMAS[courseId] : null;
}

export function isCompareSupported(courseId) {
  return Boolean(getCompareSchema(courseId));
}
