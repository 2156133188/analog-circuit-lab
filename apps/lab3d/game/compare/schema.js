export const COMPARE_THRESHOLDS = Object.freeze({ PASS: 5, WARN: 15, isDefaultCalibration: true });
export const FIELD_STATES = Object.freeze({
  ok: '有效读数', 'no-osc': '未起振', unstable: '未稳定', ol: '超量程', pending: '待测',
});

const row = (id, label, unit, key, options) => ({ id, label, unit, key, ...options });
const capture = (key, index, scale = 1) => ({ capture: { key, index, scale } });
const measure = (step, index = 0, scale = 1) => capture(`measure:${step}`, index, scale);
const derived = (formula, inputs, calculate) => ({ formula, inputs, calculate });
const ratio = (numerator, denominator) => denominator === 0 ? null : numerator / denominator;
const gain = (output, input) => derived('Uo ÷ (Ui / 1000)', [output, input],
  (volts, millivolts) => ratio(volts, millivolts / 1000));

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
    `0:${index + 7}`, { ...capture(`sweep:${frequency}`, 2), frequency })),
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
    row('f0', 'f0 闭环振荡频率', 'Hz', '1:7', capture('oscillator', 0)),
    row('Uopp', 'Uopp 输出峰峰值', 'Vpp', '1:6', {
      ...capture('oscillator', 1, 2), reportScale: 2, setting: '原表 Uo = Vpp/2',
    }),
    row('feedbackR', 'RF + RP 反馈电阻', 'Ω', '1:20', capture('feedbackResistance', 0)),
  ],
};

export const COMPARE_SCHEMAS = Object.freeze({
  '01': null,
  '02': { id: '02', title: '单级共射放大电路', tables: [dc, unloaded, loaded, resistance] },
  '05': null,
  '08': null,
  '09': { id: '09', title: 'RC 正弦波振荡电路', tables: [sweep, sweepReference, oscillator] },
});

export function getCompareSchema(courseId) {
  return Object.hasOwn(COMPARE_SCHEMAS, courseId) ? COMPARE_SCHEMAS[courseId] : null;
}

export function isCompareSupported(courseId) {
  return Boolean(getCompareSchema(courseId));
}
