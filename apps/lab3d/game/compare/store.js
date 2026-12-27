import { COMPARE_PROFILES, COMPARE_THRESHOLDS, FIELD_STATES, METER_RANGES, REVIEW_METHOD, getCompareSchema, isEditable, sweepOutputRms } from './schema.js?v=ui-26';
import { parseReportNumber, roundReportNumber } from '../report-number.js?v=ui-26';

const FORMAT = 'bench-field-compare-v1';
const SOURCES = ['capture', 'report', 'mixed', 'same-round'];
const EMPTY = Object.freeze({ status: 'pending', value: null });
export const SOURCE_LABELS = Object.freeze({ capture: '仿真采集', report: '原表读数', mixed: '混合参照', 'same-round': '按本轮工况推算' });
export const REVIEW_LABELS = Object.freeze({
  pass: '✓ 范围内', warn: '△ 建议复核', fail: '! 优先复核',
  pending: '待测', reference: '缺参照', blind: '盲测中',
  'sign-required': '! 需标负号', blocked: '— 暂缓判定', unresolved: '△ 待确认', context: '工况记录',
  'no-osc': '! 未起振', unstable: '△ 未稳定', ol: '! 超量程', 'cannot-measure': '△ 无法测出',
});

export const numberFrom = (value, targetUnit) => parseReportNumber(value, targetUnit === 'V / OL' ? 'V' : targetUnit);

export const digitsFor = item => item.unit === 'Hz' || item.unit === 'Ω' ? 1 : 3;

export function formatReading(value, digits = 3) {
  if (!Number.isFinite(value)) return '—';
  return roundReportNumber(value, digits).replace('-', '−');
}

export const formatSigned = (value, digits = 3) => {
  const text = formatReading(value, digits);
  return value > 0 && text !== '0' && text !== '—' ? `+${text}` : text;
};
export const formatDb = value => Number.isFinite(value) && value !== 0
  ? `${formatReading(20 * Math.log10(Math.abs(value)), 1)} dB` : '';
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const itemsOf = schema => schema.tables.flatMap(table => table.rows);
export const reportForActiveRound = (state, snapshot) =>
  (state.activeRound === 0 ? snapshot?.reportValues : undefined) ?? state.rounds[state.activeRound].reportValues;
export const referenceValue = (value, targetUnit) =>
  typeof value === 'string' && value.trim().toUpperCase() === 'OL' ? 'OL' : numberFrom(value, targetUnit);
const observed = value => value === 'OL' ? { status: 'ol', value: null } :
  Number.isFinite(value) ? { status: 'ok', value } : EMPTY;
const within = (value, limit) => value <= limit ||
  (Number.isFinite(value) && value - limit <= Number.EPSILON * 8 * Math.max(Math.abs(value), Math.abs(limit)));
const band = (value, pass, warn) => within(value, pass) ? 'pass' : within(value, warn) ? 'warn' : 'fail';

function baseFrom(item, snapshot, allowReport) {
  const descriptor = item.capture;
  const reading = descriptor && snapshot.captures?.[descriptor.key];
  const captured = referenceValue(item.frequency ? sweepOutputRms(reading) : reading?.[descriptor?.index]);
  if (captured !== null && (!item.frequency || numberFrom(reading[0]) === item.frequency)) {
    const value = captured === 'OL' ? 'OL' : numberFrom(captured * descriptor.scale);
    if (value !== null) return { value, source: 'capture' };
  }
  const reported = item.key && allowReport ? referenceValue(snapshot.reportValues?.[item.key], item.unit) : null;
  const value = reported === null ? null : reported === 'OL' ? 'OL' : numberFrom(reported * (item.reportScale ?? 1));
  return value === null ? null : { value, source: 'report' };
}

function peakRange(ids, valueFor, step) {
  const samples = ids.map(id => ({ value: valueFor(id), frequency: Number(id.split(':')[1]) }));
  const valid = samples.filter(sample => Number.isFinite(sample.value));
  if (valid.length < 3) return { value: null, unresolved: false };
  const max = Math.max(...valid.map(sample => sample.value));
  const indices = samples.flatMap(({ value }, index) =>
    Number.isFinite(value) && within(max - value, step + Number.EPSILON * Math.abs(max)) ? [index] : []);
  const first = indices[0], last = indices.at(-1);
  const bracketed = max > 0 && indices.length === last - first + 1 &&
    Number.isFinite(samples[first - 1]?.value) && Number.isFinite(samples[last + 1]?.value);
  if (!bracketed) return { value: null, unresolved: true };
  return { value: first === last ? samples[first].frequency : [samples[first].frequency, samples[last].frequency] };
}

export function makeBaseline(schema, snapshot = {}, { allowReport = false, at = new Date().toISOString() } = {}) {
  const rows = {};
  for (const item of itemsOf(schema)) {
    const base = baseFrom(item, snapshot ?? {}, allowReport);
    if (!item.formula) {
      rows[item.id] = base;
      continue;
    }
    const dependencies = (item.inputs ?? item.peakOf).map(id => rows[id]);
    const values = dependencies.map(reading => reading?.value);
    const value = item.peakOf ? peakRange(item.peakOf, id => rows[id]?.value, 0).value :
      values.every(Number.isFinite) ? numberFrom(item.calculate(...values)) : null;
    const sources = new Set(dependencies.filter(Boolean).map(reading => reading.source));
    rows[item.id] = value === null ? base : { value, source: sources.size === 1 ? [...sources][0] : 'mixed' };
    if (item.negative && Number.isFinite(rows[item.id]?.value)) {
      rows[item.id].value = -Math.abs(rows[item.id].value);
    }
  }
  return { at, ruleVersion: COMPARE_THRESHOLDS.version, rows };
}

function limitsFor(item) {
  const profile = COMPARE_PROFILES[item.profile] ?? COMPARE_PROFILES.instrument;
  const unit = ['Vpp', 'Vrms', 'V / OL'].includes(item.unit) && !profile.floors?.[item.unit] ? 'V' : item.unit;
  const [absPass, absWarn] = profile.floors?.[item.floor ?? unit] ?? [0, 0];
  return { ...profile, absPass, absWarn };
}

function numericBand(sim, measured, { passPct, warnPct, absPass, absWarn }) {
  const magnitude = Math.abs(sim);
  const difference = measured - sim;
  const delta = Math.abs(difference) < 1e-9 ? 0 : numberFrom(difference);
  const absolute = delta === null ? null : Math.abs(delta);
  const nearZero = magnitude <= absPass;
  const passLimit = nearZero ? absPass : Math.max(absPass, magnitude * passPct / 100);
  const warnLimit = nearZero ? absWarn : Math.max(absWarn, magnitude * warnPct / 100);
  const percent = delta === null || nearZero ? null : numberFrom(delta / magnitude * 100);
  return { delta, absolute, percent, passLimit, warnLimit,
    level: absolute === null ? 'fail' : band(Math.abs(difference), passLimit, warnLimit) };
}

const emptyComparison = level => ({ delta: null, absolute: null, percent: null, level });
const factorBetween = (left, right) => Math.max(Math.abs(left / right), Math.abs(right / left));
const handCalculationRule = { passPct: 5, warnPct: 15, absPass: .002, absWarn: .004 };
const inside = (value, [lo, hi]) => value >= lo && value <= hi;
const inRange = value => Array.isArray(value) ? value : [value, value];

export function compareReading(sim, field, item = {}) {
  const { status, value } = field;
  if (status === 'pending' || (status === 'ok' && !Number.isFinite(value) && !Array.isArray(value))) return emptyComparison('pending');
  if (status === 'ol' && (sim === 'OL' || item.diode === 'reverse')) {
    return { delta: 0, absolute: 0, percent: 0, level: 'pass' };
  }
  if ((status === 'ok' && (sim === 'OL' || item.diode === 'reverse')) || (status === 'ol' && item.diode === 'forward')) {
    return emptyComparison('fail');
  }
  if (status !== 'ok') return emptyComparison(status);

  const rules = limitsFor(item);
  if (item.negative && value > 0) return emptyComparison('sign-required');
  if ((item.negative && value === 0) || (item.positive && value <= 0)) return emptyComparison('fail');
  if (item.context) return emptyComparison('context');
  if (item.diode === 'forward') {
    const result = Number.isFinite(sim) ? numericBand(sim, value, rules) : emptyComparison('reference');
    return { ...result, level: inside(value, rules.diodePass) ? 'pass' : inside(value, rules.diodeWarn) ? 'warn' : 'fail' };
  }
  if (item.peakOf && (Array.isArray(sim) || Array.isArray(value)) && sim != null) {
    const [sLo, sHi] = inRange(sim), [mLo, mHi] = inRange(value);
    if (mHi < sLo) return numericBand(sLo, mHi, rules);
    if (mLo > sHi) return numericBand(sHi, mLo, rules);
    return numericBand(sLo, sLo, rules);
  }
  if (!Number.isFinite(sim)) return emptyComparison('reference');
  const measured = item.magnitude ? Math.abs(value) : value;
  const reference = item.magnitude ? Math.abs(sim) : sim;
  if (item.profile === 'spread') {
    const scale = Math.abs(sim);
    const { resolution } = rules;
    const [passFactor, warnFactor] = item.deviceSpread ? rules.deviceFactors : [rules.factorPass, rules.factorWarn];
    const metrics = numericBand(sim, value, { absPass: resolution, absWarn: resolution * 3, passPct: 0, warnPct: 0 });
    const { delta, absolute, percent } = metrics;
    if (scale <= resolution) return { delta, absolute, percent, level: metrics.level };
    if (Math.abs(value) <= resolution || Math.sign(value) !== Math.sign(sim)) {
      return { delta, absolute, percent, level: 'fail' };
    }
    const factor = factorBetween(sim, value);
    return { delta, absolute, percent, factor, level: band(factor, passFactor, warnFactor) };
  }
  return numericBand(reference, measured, rules);
}

function compareCommon(item, byId) {
  const rules = COMPARE_PROFILES.common;
  const measure = item.field.value;
  if (item.dbBand) {
    if (item.upstream.some(id => isSevere(byId[id].level))) return emptyComparison('blocked');
    if (!Number.isFinite(measure) || measure <= 0) return emptyComparison(item.level);
    const db = 20 * Math.log10(measure);
    const [passDb, warnDb] = rules[item.dbBand];
    const commonGain = byId[item.inputs[1]].computed?.value;
    const driveVolts = byId[item.inputs[2]].field.value / 1000;
    const belowResolution = Math.abs(commonGain * driveVolts) <= rules.resolution;
    item.lowerBound = belowResolution;
    const level = db >= passDb ? 'pass' : belowResolution ? 'unresolved' : db >= warnDb ? 'warn' : 'fail';
    return emptyComparison(level);
  }
  if (item.field.status !== 'ok') return emptyComparison(item.level);
  const input = byId[item.drive].field.value / 1000;
  if (!(input > .001)) return emptyComparison('unresolved');
  const isGain = item.unit === 'V/V';
  if (item.commonBand === 'tailSingle') {
    const reference = item.reference?.value;
    const simInput = byId[item.drive].reference?.value / 1000;
    if (!Number.isFinite(reference) || !(simInput > .001)) return emptyComparison('reference');
    const expected = Math.abs(reference) * (isGain ? 1 : input / simInput);
    item.reference = { value: expected, source: 'same-round' };
    const [absPass, absWarn] = rules.tailSingleFloor.map(floor => isGain ? floor : floor * input);
    return numericBand(expected, Math.abs(measure), { ...COMPARE_PROFILES.transfer, absPass, absWarn });
  }
  const scale = isGain ? 1 : input;
  const [absPass, absWarn] = rules.voltageFloor.map(floor => isGain ? floor / input : floor);
  const [passGain, warnGain] = rules[item.commonBand];
  const passLimit = Math.max(absPass, passGain * scale);
  const warnLimit = Math.max(absWarn, warnGain * scale);
  return { ...emptyComparison(band(Math.abs(measure), passLimit, warnLimit)), passLimit, warnLimit };
}

const isSevere = level => ['fail', 'sign-required', 'no-osc', 'unstable', 'ol', 'cannot-measure'].includes(level);
export const isFlagged = item => item.level === 'warn' || item.level === 'blocked' ||
  item.level === 'unresolved' || isSevere(item.level);
const severity = level => isSevere(level) ? 2 : level === 'warn' ? 1 : 0;
function raise(item, level, reason) {
  if (severity(level) >= severity(item.level)) {
    item.level = level;
    item.reason = reason;
  }
}

export function ruleSummary(item) {
  if (item.context) return '本轮已知驱动，不按仿真驱动电平分级';
  if (item.meterReading) return '合法档位，读数占量程 15%–100%';
  if (item.diode === 'reverse') return '反向截止应显示 OL';
  if (item.diode === 'forward') return '硅管正向 0.50–0.75 V 通过，0.40–0.85 V 内为边带';
  if (item.dbBand) {
    const [pass, warn] = COMPARE_PROFILES.common[item.dbBand];
    return '双端 KCMR ≥ ' + pass + ' dB 通过，≥ ' + warn + ' dB 建议复核';
  }
  if (item.commonBand && item.commonBand !== 'tailSingle') {
    const [pass, warn] = COMPARE_PROFILES.common[item.commonBand];
    return '共模增益 ≤ ' + pass + ' / ' + warn + ' V/V，泄漏电压地板 2 / 5 mV';
  }
  if (item.commonBand === 'tailSingle') {
    return '归一化单端增益 20% / 35%，绝对地板 0.02 / 0.06 V/V · 左右幅值差另查';
  }
  const rule = limitsFor(item);
  if (item.profile === 'spread') {
    const [pass, warn] = item.deviceSpread ? rule.deviceFactors : [rule.factorPass, rule.factorWarn];
    return '同号且可分辨，倍率 ≤ ' + pass + ' / ' + warn;
  }
  const unit = item.unit === '1' ? '' : ' ' + item.unit;
  const detail = item.negative ? ' · 反相增益须为负' : item.virtualPair ? ' · 虚短 ≤ 10 / 30 mV' :
    item.feedbackVoltage ? ' · 本轮 F × Uo' : item.feedbackFactor ? ' · 本轮反馈电阻' :
    item.normalizeDrive ? ' · 按本轮输入折算参照' : '';
  return '通过 / 复核 ' + rule.passPct + '% / ' + rule.warnPct + '% · 绝对地板 ' +
    formatReading(rule.absPass) + ' / ' + formatReading(rule.absWarn) + unit + detail;
}

export function evaluateRound(schema, round, baseline = round.baseline, reportValues = round.reportValues) {
  const items = itemsOf(schema);
  const fields = {}, computed = {}, reported = {};
  const references = baseline?.rows ?? {};
  const readField = (item, derivedField = EMPTY) => {
    const entered = round.fields[item.id];
    const fromReport = item.acceptReported && observed(referenceValue(reportValues?.[item.key], item.unit));
    if (entered) {
      if (entered.status !== 'pending' && item.formula) reported[item.id] = { ...entered, source: 'field' };
      return entered.status === 'pending' && item.formula ? derivedField : entered;
    }
    if (fromReport && fromReport !== EMPTY) {
      reported[item.id] = { ...fromReport, source: 'report' };
      return fromReport;
    }
    return derivedField;
  };
  for (const item of items) {
    let derivedField = EMPTY;
    if (item.peakOf) {
      const peak = peakRange(item.peakOf, id => fields[id]?.value, .001);
      if (peak.value !== null) derivedField = { status: 'ok', value: peak.value };
      else if (peak.unresolved) derivedField = { ...EMPTY, unresolved: true };
    } else if (item.formula) {
      const inputs = item.inputs.map(id => {
        // KCMR and gain formulas use observed amplitudes, not hand-calculated gains.
        return item.dbOf && computed[id] ? computed[id].value : fields[id]?.value;
      });
      if (inputs.every(Number.isFinite)) {
        const result = numberFrom(item.calculate(...inputs));
        derivedField = result === null ? { ...EMPTY, unresolved: true } : observed(result);
      }
      computed[item.id] = derivedField;
    }
    fields[item.id] = readField(item, derivedField);
  }
  const results = items.map(item => {
    const reference = references[item.id] ?? null;
    const field = fields[item.id];
    const comparison = field.unresolved ? emptyComparison('unresolved') : compareReading(reference?.value, field, item);
    return { ...item, field, reference, computed: computed[item.id], reported: reported[item.id], ...comparison };
  });
  const byId = Object.fromEntries(results.map(item => [item.id, item]));
  for (const item of results) {
    if (item.meterReading && item.field.status === 'ok') {
      const meter = fields[item.meterReading];
      const range = item.field.value;
      const legal = METER_RANGES.some(value => within(Math.abs(value - range), 1e-9));
      const level = !legal ? 'fail' : meter?.status !== 'ok' ? 'unresolved' :
        within(range * .15, meter.value) && within(meter.value, range) ? 'pass' : 'fail';
      Object.assign(item, emptyComparison(level));
    }
    if (item.commonBand) Object.assign(item, compareCommon(item, byId));
    if (item.negative && item.reported?.value < 0 && item.computed?.value < 0) {
      const expected = item.computed.value;
      const agreement = numericBand(expected, item.reported.value, handCalculationRule);
      if (agreement.level !== 'pass') raise(item, agreement.level, 'gainCalculation');
    }
    if (item.commonBand && item.reported?.status === 'ok' && item.computed?.status === 'ok') {
      const agreement = numericBand(Math.abs(item.computed.value), Math.abs(item.reported.value), handCalculationRule);
      if (agreement.level !== 'pass') raise(item, agreement.level, 'gainCalculation');
    }
    if (item.virtualPair && item.field.status === 'ok' && fields[item.virtualPair]?.status === 'ok') {
      const gap = Math.abs(item.field.value - fields[item.virtualPair].value);
      const level = band(gap, .01, .03);
      if (level !== 'pass') {
        raise(item, level, 'virtualShort');
        item.groupGap = gap;
      }
    }
  }

  if (schema.id === '02') {
    const ic = byId.ICQ.field.value, ib = byId.IBQ.field.value, beta = byId.beta.field.value;
    if (byId.IBQ.reported?.status === 'ok' && byId.beta.reported?.status === 'ok' && ic > 0 && ib > 0 && beta > 0) {
      const factor = factorBetween(1000 * ic, beta * ib);
      const level = band(factor, 1.25, 2);
      if (level !== 'pass') {
        for (const id of ['IBQ', 'beta']) {
          raise(byId[id], level, 'biasCurrent');
          byId[id].groupFactor = factor;
        }
      }
    }
  }
  if (schema.id === '05') {
    const collectors = [byId.UCQ1, byId.UCQ2];
    if (collectors.every(item => item.field.status === 'ok') &&
        Math.abs(collectors[0].field.value - collectors[1].field.value) > 1.5) {
      collectors.forEach(item => raise(item, 'warn', 'staticImbalance'));
    }
    const sides = [byId.uo1_1, byId.uo2_1];
    if (sides.every(item => item.field.status === 'ok')) {
      const [left, right] = sides.map(item => Math.abs(item.field.value));
      const avg = (left + right) / 2;
      const gap = Math.abs(left - right);
      const { imbalanceFloor, imbalanceFraction } = COMPARE_PROFILES.common;
      const limits = imbalanceFloor.map((floor, index) => Math.max(floor, avg * imbalanceFraction[index]));
      const level = band(gap, ...limits);
      if (level !== 'pass') for (const item of sides) {
        raise(item, level, 'imbalance');
        item.groupGap = gap;
      }
    }
    for (const item of results.filter(item => item.dbBand)) Object.assign(item, compareCommon(item, byId));
  }
  if (schema.id === '09') {
    const { fbUi, fbUo, fbUf, fbF, fbAuf } = byId;
    const fieldInput = fbUi.field.value;
    const simInput = fbUi.reference?.value;
    const simOutput = fbUo.reference?.value;
    if (fbUo.field.status === 'ok' && fieldInput > .001 && simInput > .001 && Number.isFinite(simOutput)) {
      const value = numberFrom(simOutput / simInput * fieldInput);
      fbUo.reference = value === null ? null : { value, source: 'same-round' };
      Object.assign(fbUo, compareReading(value, fbUo.field, fbUo));
    } else if (fbUo.field.status === 'ok') Object.assign(fbUo, emptyComparison('unresolved'));
    if (fbAuf.reported?.status === 'ok' && fbAuf.computed?.status === 'ok') {
      const agreement = numericBand(fbAuf.computed.value, fbAuf.reported.value, handCalculationRule);
      if (agreement.level !== 'pass') raise(fbAuf, agreement.level, 'gainCalculation');
    }
    const factor = fbF.computed?.value;
    for (const [item, expected] of [[fbF, factor], [fbUf, factor > 0 && fbUo.field.value > 0 ? factor * fbUo.field.value : null]]) {
      item.reference = Number.isFinite(expected) ? { value: expected, source: 'same-round' } : null;
      if (item.field.status === 'ok') Object.assign(item, item.reference ? compareReading(expected, item.field, item) : emptyComparison('unresolved'));
    }
  }
  return results;
}

export const readingValueText = (value, digits = 3) => Array.isArray(value)
  ? value.map(bound => formatReading(bound, digits)).join('–') : formatReading(value, digits);

export function diagnoseRound(schema, results) {
  const byId = Object.fromEntries(results.map(item => [item.id, item]));
  const cards = [];
  const covered = new Set();
  const add = (table, ids, title, advice, evidence = '') => {
    const flagged = ids.filter(id => isFlagged(byId[id]) && !covered.has(id));
    if (!flagged.length) return;
    cards.push({ table, ids: flagged, title, advice, evidence, level: flagged.some(id => isSevere(byId[id].level)) ? 'fail' : 'warn' });
    flagged.forEach(id => covered.add(id));
  };
  const flaggedWith = reason => results.filter(item => item.reason === reason).map(item => item.id);
  const value = id => byId[id].field.value;
  const volts = id => formatReading(value(id)) + ' V';
  if (schema.id === '01') {
    add('diode', ['diodeForward', 'diodeReverse'], '复核二极管正反向读数',
      '先核对二极管档和表笔极性，再检查器件是否击穿或开路。正向读取压降，反向截止应显示 OL。');
    add('signal', results.filter(item => item.meterReading).map(item => item.id), '复核毫伏表量程',
      '选择能覆盖同行读数的合法档位，读数宜在满量程的 15%–100%。');
    for (let group = 0; group < 4; group++) {
      const ids = ['vpp', 'vrms', 'meter'].map(suffix => group + ':' + suffix);
      const [vpp, vrms, meter] = ids.map(value);
      if (![vpp, vrms, meter].every(Number.isFinite)) continue;
      if (Math.abs(vpp / (2 * Math.SQRT2) - vrms) > Math.max(.03, vrms * .12) ||
          Math.abs(meter - vrms) > Math.max(.03, vrms * .12)) {
        const before = cards.length;
        const advice = '检查探头倍率（1×/10×）、信号源 50Ω 负载设置及毫伏表量程。';
        add('signal', ids, '信号读数一致性异常', advice);
        if (cards.length === before && !ids.some(id => covered.has(id))) {
          cards.push({ table: 'signal', level: 'warn', title: '信号读数一致性异常', advice, ids });
        }
      }
    }
  }
  if (schema.id === '02') {
    add('qpoint', ['IBQ', 'beta'].filter(id => byId[id].reason === 'biasCurrent'), 'IBQ 与 β 联动异常',
      '优先核对 IBQ 的 mA / μA 换算，再用同一工作点的 ICQ 和 IBQ 复算 β。',
      'ICQ 与 β × IBQ 相差 ' + formatReading(byId.IBQ.groupFactor) + ' 倍');
    const dc = ['UB', 'UC', 'UE', 'UBE', 'UCE', 'ICQ', 'IEQ', 'IBQ', 'beta'];
    const uce = value('UCE');
    const saturation = Number.isFinite(uce) && uce <= 1;
    const cutoff = Number.isFinite(uce) && uce >= 10.8;
    add('qpoint', dc, saturation ? '偏置过深，有饱和趋势' : cutoff ? 'UCE 接近 VCC，有截止趋势' : '复核静态偏置',
      saturation ? '检查参考地、+12 V 供电和 RP1 偏置，再观察小信号输出是否削平。' :
        cutoff ? '检查偏置支路、RP1 及三极管引脚连接，复测 UB、UC、UE。' :
          '用同一参考地复测 UB、UC、UE，检查电流单位和 RP1 偏置。');
    for (const table of schema.tables.filter(table => table.id !== 'qpoint')) {
      add(table.id, table.rows.filter(item => byId[item.id].level === 'sign-required').map(item => item.id), 'Au 需标负号',
        '共射输出相对输入反相。用 −|Uo| ÷ |Ui| 填写增益，输出电压可按有效值幅值记录。');
      add(table.id, table.rows.filter(item => byId[item.id].reason === 'gainCalculation').map(item => item.id), '复核手算增益',
        '按同组输入、输出复算，注意把 mV 换算为 V。');
    }
  }
  if (schema.id === '05') {
    add('gain', flaggedWith('imbalance'), '尾电阻共模左右不平衡',
      '保持同一共模输入，复测两侧输出，核对双管参数、偏置及尾电阻接线。',
      '|Uo1 − Uo2| = ' + formatReading(byId.uo1_1.groupGap) + ' V');
    for (const [config, kind, kcmr] of [[1, '尾电阻', 'kcmr_tail'], [3, '恒流源', 'kcmr_current']]) {
      add('gain', ['ui' + config, ...['uo1_', 'uo2_', 'uo_', 'a1_', 'a2_', 'a_'].map(id => id + config), kcmr],
        kind + '共模读数待复核',
        '核对共模输入的 mV 单位、尾支路开关和同步双端输出，按同一输入复算共模增益。' +
          (byId[kcmr].level === 'blocked' ? ' 上游异常，双端 KCMR 暂缓判定。' : ''));
    }
    add('static', ['UCQ1', 'UCQ2', 'UBQ1', 'UBQ2', 'UEQ1', 'UEQ2', 'URE', 'ICQ', 'IBQ', 'UCEQ'],
      Math.abs(value('UCQ1') - value('UCQ2')) > 1.5 ? '静态工作点左右不对称' : '复核差分静态偏置',
      '核对公共地及两侧静态电压，调节调零电位器 RP 后复测。');
    add('gain', ['kcmr_tail', 'kcmr_current'], '复核双端共模抑制比', '用同步双端输出复测，共模输出低于分辨率时只能得到 KCMR 下界。');
  }
  if (schema.id === '08') {
    for (const item of results.filter(item => item.virtualPair && item.id < item.virtualPair)) {
      const pair = byId[item.virtualPair];
      const gap = item.groupGap ?? pair.groupGap;
      if (gap !== undefined) add('linear', [item.id, pair.id], '同工况虚短偏差',
        '核对同相端、反相端、反馈接线及公共地。', '|U+ − U−| = ' + formatReading(gap) + ' V');
    }
    const saturated = results.filter(item => item.opampOutput && Number.isFinite(item.field.value) &&
      Number.isFinite(item.reference?.value) && Math.abs(item.field.value) >= 10 && Math.abs(item.reference.value) < 8);
    add('linear', saturated.map(item => item.id), '运放输出进入饱和限幅',
      '检查 ±12 V 双电源、反馈电阻接线与输入幅值。');
    add('linear', results.filter(item => item.opampOutput).map(item => item.id), '运放输出偏差',
      '核对输出极性、输入设定和反馈电阻比，再测输出。');
  }
  if (schema.id === '09') {
    const peak = byId.sweepPeak;
    const sweepIds = results.filter(item => item.frequency).map(item => item.id);
    const peakTable = peak.level === 'unresolved' ? 'sweep' : 'sweep-reference';
    add(peakTable, ['sweepPeak'], peak.level === 'unresolved' ? '补扫以确认选频峰' : '复核选频峰值区间',
      '在候选峰两侧补测相邻频点，检查 R/C 和探头寄生电容。',
      peak.field.status === 'ok' ? readingValueText(peak.reference?.value, 1) + ' → ' + readingValueText(peak.field.value, 1) + ' Hz' : '');
    add('sweep', sweepIds, '复测异常扫频点', '核对 CH1 的 3 Vrms 校准，以及 CH2 输出有效值读法。');
    add('sweep-reference', ['sweepInput'], '复核扫频输入校准', '先将 CH1 输入有效值调到 3 Vrms，再重测各频点。');
    add('oscillator', ['f0', 'Uopp', 'feedbackR'], ['f0', 'Uopp'].some(id => byId[id].level === 'no-osc') ? '闭环未起振' : '复核闭环稳定性',
      '核对选频 R/C、正反馈接法与电位器 RP，等输出稳定后复测幅值和频率。');
    add('oscillator', ['fbUf'], '复核反馈电压 UF', '保持本轮驱动和 RP 不变，核对 CH2 探头倍率、反馈测点及接地。',
      byId.fbUf.reference ? '本轮 F × Uo = ' + formatReading(byId.fbUf.reference.value) + ' V，实测 ' + volts('fbUf') : '');
  }

  for (const table of schema.tables) {
    add(table.id, table.rows.map(item => item.id), '复核' + table.title, '按各行判据核对测量档位、单位、接线与工况。');
  }
  return cards;
}

export function readingText(reading, unit, digits = digitsFor({ unit })) {
  return reading.status === 'ok' ? readingValueText(reading.value, digits) + ' ' + unit : FIELD_STATES[reading.status];
}

function parseDelimited(text, delimiter) {
  const source = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rows = [];
  let cells = [], cell = '', quoted = false, closed = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[index + 1] === '"') { cell += '"'; index++; }
      else { quoted = false; closed = true; }
    } else if (char === delimiter || char === '\n') {
      cells.push(cell);
      cell = '';
      closed = false;
      if (char === '\n') { rows.push(cells); cells = []; }
    } else if (char === '"' && !closed && !cell) quoted = true;
    else if (closed || char === '"') throw new Error('分隔文件中的引号无效。');
    else cell += char;
  }
  if (quoted) throw new Error('分隔文件有未闭合的引号。');
  if (cells.length || cell || closed) rows.push([...cells, cell]);
  return rows.filter(cells => cells.some(cell => cell.trim()));
}

const fieldStatus = text => Object.entries(FIELD_STATES).find(([key, label]) =>
  key === text.toLowerCase() || label === text)?.[0];

function checkedReading(value, status = value == null || !String(value).trim() ? 'pending' : 'ok', targetUnit) {
  if (!Object.hasOwn(FIELD_STATES, status)) throw new Error('未知读数状态。');
  if (status !== 'ok') return { status, value: null };
  const numeric = numberFrom(value, targetUnit);
  if (numeric === null) throw new Error('请输入有限数值，或选择异常状态。');
  return { status, value: numeric };
}

const sameValue = (left, right) => left === right ||
  (Array.isArray(left) && Array.isArray(right) && left[0] === right[0] && left[1] === right[1]);
const sameReading = (left, right) => left.status === right.status &&
  (left.status === 'pending' || sameValue(left.value, right.value));

export function parseComparePaste(table, text) {
  const rows = parseDelimited(text, text.includes('\t') ? '\t' : ',');
  const direct = table.rows.filter(isEditable);
  const changes = [], errors = [];
  const used = new Set();
  rows.forEach(([key = '', raw = '', flag = '', ...extra], index) => {
    key = key.trim();
    if (index === 0 && /^(?:频率|frequency|hz|测量量|字段|field|id)(?:\s*[\[(（]?\s*hz\s*[\])）]?)?$/i.test(key)) return;
    const hz = numberFrom(key, 'Hz');
    const item = direct.find(item => item.id === key || item.key === key || item.label === key ||
      (item.frequency && item.frequency === hz));
    try {
      if (!item) throw new Error(`找不到字段 ${key || '（空）'}`);
      if (used.has(item.id)) throw new Error(`重复字段 ${key}`);
      if (extra.some(cell => cell.trim())) throw new Error('只接受字段、数值、状态三列');
      const status = (flag.trim() && fieldStatus(flag.trim())) || (!flag.trim() && fieldStatus(raw.trim())) || undefined;
      if (flag.trim() && !status) throw new Error(`未知状态 ${flag.trim()}`);
      const reading = checkedReading(raw, status, item.unit);
      changes.push({ id: item.id, ...reading });
      used.add(item.id);
    } catch (error) { errors.push(`第 ${index + 1} 行：${error.message}`); }
  });
  return { changes, errors };
}

const csvLine = cells => cells.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',');
const csvHeader = ['record', 'round', 'field', 'value', 'status', 'details'];

function readBackup(text, schema) {
  text = String(text).replace(/^\uFEFF/, '').trim();
  let data;
  if (text.startsWith('{')) data = JSON.parse(text);
  else {
    const [header, envelope, ...records] = parseDelimited(text, ',');
    if (header?.join(',') !== csvHeader.join(',') || envelope?.[0] !== 'workspace') throw new Error('无法识别对照备份。');
    data = { ...JSON.parse(envelope[5]), rounds: [] };
    for (const [type, index, id, value, status, details] of records) {
      if (type === 'round' && Number(index) === data.rounds.length + 1) {
        data.rounds.push({ ...JSON.parse(details), fields: {} });
      } else if (type === 'reading' && data.rounds[Number(index) - 1] && !Object.hasOwn(data.rounds[Number(index) - 1].fields, id)) {
        Object.defineProperty(data.rounds[Number(index) - 1].fields, id, {
          value: checkedReading(value, status), enumerable: true,
        });
      } else throw new Error('备份轮次或字段无效。');
    }
  }
  if (data.format !== FORMAT || data.courseId !== schema.id || !Array.isArray(data.rounds) || !data.rounds.length ||
      !Number.isInteger(data.activeRound) || !data.rounds[data.activeRound] || typeof data.blind !== 'boolean') {
    throw new Error('请导入同一实验的对照备份。');
  }
  const items = itemsOf(schema);
  const ids = new Set(items.map(item => item.id));
  const peakIds = new Set(items.filter(item => item.peakOf).map(item => item.id));
  const invalid = () => { throw new Error('备份中的读数或复测记录无效。'); };
  const textValue = value => typeof value === 'string' ? value : invalid();
  const peakInterval = value => Array.isArray(value) && value.length === 2 &&
    value.every(Number.isFinite) && value[0] < value[1];
  const restoreReading = (id, reading) => peakIds.has(id) && reading.status === 'ok' && peakInterval(reading.value)
    ? { status: 'ok', value: reading.value } : checkedReading(reading.value, textValue(reading.status));
  const restoreBaseline = baseline => {
    const legacy = baseline.ruleVersion === undefined;
    const rows = Object.fromEntries(Object.entries(baseline.rows).map(([id, reading]) => {
      if (!ids.has(id) || (reading !== null && (!SOURCES.includes(reading.source) ||
          (!Number.isFinite(reading.value) && reading.value !== 'OL' && !(peakIds.has(id) && peakInterval(reading.value)))))) invalid();
      if (reading === null) return [id, null];
      const item = items.find(item => item.id === id);
      let value = reading.value;
      if (legacy && Number.isFinite(value)) {
        if (item.frequency && reading.source === 'capture') value /= Math.SQRT2;
        if (item.negative) value = -Math.abs(value);
      }
      // Older KCMR references could use a single-ended fallback.
      return [id, legacy && item.dbOf ? null : { value, source: reading.source }];
    }));
    return { at: textValue(baseline.at), ruleVersion: COMPARE_THRESHOLDS.version, rows };
  };
  return {
    format: FORMAT, courseId: schema.id, activeRound: data.activeRound, blind: data.blind,
    rounds: data.rounds.map(round => ({
      createdAt: textValue(round.createdAt), condition: textValue(round.condition), note: textValue(round.note),
      fields: Object.fromEntries(Object.entries(round.fields).map(([id, reading]) => {
        if (!ids.has(id)) invalid();
        return [id, restoreReading(id, reading)];
      })),
      ...(round.reportValues ? { reportValues: Object.fromEntries(items.filter(item => item.acceptReported)
        .map(item => [item.key, referenceValue(round.reportValues[item.key], item.unit)]).filter(([, value]) => value !== null)) } : {}),
      baseline: round.baseline === null ? null : restoreBaseline(round.baseline),
      revisions: round.revisions.map(entry => {
        if (!ids.has(entry.id) || !['edit', 'paste', 'undo'].includes(entry.kind)) invalid();
        return { id: entry.id, kind: entry.kind, at: textValue(entry.at),
          from: restoreReading(entry.id, entry.from), to: restoreReading(entry.id, entry.to) };
      }),
    })),
  };
}

export function createCompareStore(courseId, options = {}) {
  const schema = getCompareSchema(courseId);
  if (!schema) throw new Error('此实验暂未开放对照。');
  const storage = options.storage ?? (() => { try { return globalThis.localStorage; } catch { return null; } })();
  const now = options.now ?? (() => new Date().toISOString());
  const storageKey = `${FORMAT}-${schema.id}`;
  const newRound = (previous = {}) => ({
    createdAt: now(), condition: previous.condition ?? '', note: '', fields: {},
    baseline: previous.baseline ?? null, revisions: [],
  });
  let state = { format: FORMAT, courseId: schema.id, activeRound: 0, blind: false, rounds: [newRound()] };
  let storageStatus = storage ? 'ready' : 'unavailable';
  try {
    const saved = storage?.getItem(storageKey);
    if (saved) state = readBackup(saved, schema);
  } catch { storageStatus = 'unavailable'; }

  const active = () => state.rounds[state.activeRound];
  const items = itemsOf(schema);
  const editable = new Map(items.filter(isEditable).map(item => [item.id, item.unit]));
  const rememberReport = snapshot => Object.fromEntries(items.filter(item => item.acceptReported)
    .map(item => [item.key, referenceValue(snapshot?.reportValues?.[item.key], item.unit)])
    .filter(([, value]) => value !== null));
  let undo = null;
  let preview = null;

  function save() {
    try {
      if (storage) {
        storage.setItem(storageKey, JSON.stringify(state));
        storageStatus = 'saved';
      }
    } catch { storageStatus = 'unavailable'; }
  }

  function changeFields(changes, kind, snapshot) {
    const round = active();
    const currentReport = reportForActiveRound(state, snapshot);
    const reportValues = currentReport ? rememberReport({ reportValues: currentReport }) : undefined;
    const before = evaluateRound(schema, round, round.baseline ?? makeBaseline(schema, snapshot), reportValues);
    const updates = changes.map(({ id, value, status }) => {
      if (!editable.has(id)) throw new Error('该字段为只读或不存在。');
      return { id, from: round.fields[id] ?? EMPTY, to: checkedReading(value, status, editable.get(id)) };
    }).filter(({ from, to }) => !sameReading(from, to));
    if (!updates.length) return [];
    if (!round.baseline) round.baseline = makeBaseline(schema, snapshot, { at: now() });
    if (reportValues) round.reportValues = reportValues;
    for (const change of updates) {
      if (kind === 'undo' && change.to.status === 'pending') delete round.fields[change.id];
      else round.fields[change.id] = change.to;
      if (change.from.status !== 'pending' || kind !== 'edit') round.revisions.push({ ...change, at: now(), kind });
    }
    const after = evaluateRound(schema, round, round.baseline);
    const changedIds = new Set(updates.map(change => change.id));
    for (const item of after.filter(item => item.formula && !changedIds.has(item.id))) {
      const old = before.find(previous => previous.id === item.id).field;
      if (!sameReading(old, item.field)) {
        const clean = ({ status, value }) => ({ status, value });
        round.revisions.push({ id: item.id, from: clean(old), to: clean(item.field), at: now(), kind });
      }
    }
    save();
    return updates;
  }

  return {
    schema, storageKey,
    getState: () => structuredClone(state),
    getStorageStatus: () => storageStatus,
    setBlind(blind) { state.blind = Boolean(blind); save(); },
    selectRound(index) {
      if (!Number.isInteger(index) || !state.rounds[index]) throw new Error('找不到该轮复测。');
      state.activeRound = index;
      save();
    },
    addRound() {
      state.rounds.push({ ...newRound(active()), reportValues: {} });
      state.activeRound = state.rounds.length - 1;
      save();
      return state.activeRound;
    },
    updateRound({ note, condition }) {
      if (typeof note === 'string') active().note = note;
      if (typeof condition === 'string') active().condition = condition;
      save();
    },
    lockBaseline(snapshot, { allowReport = false } = {}) {
      active().baseline = makeBaseline(schema, snapshot, { allowReport, at: now() });
      if (snapshot?.reportValues) active().reportValues = rememberReport(snapshot);
      save();
    },
    setReading(id, value, status, snapshot) { changeFields([{ id, value, status }], 'edit', snapshot); },
    getResults(snapshot) {
      const baseline = active().baseline ?? makeBaseline(schema, snapshot, { at: now() });
      return evaluateRound(schema, active(), baseline, reportForActiveRound(state, snapshot));
    },
    previewPaste(tableId, text) {
      const table = schema.tables.find(item => item.id === tableId);
      if (!table) throw new Error('请选择对照表。');
      const result = parseComparePaste(table, text);
      const round = active();
      const changes = result.changes.map(({ id, ...to }) => ({ id, from: round.fields[id] ?? EMPTY, to }))
        .filter(({ from, to }) => !sameReading(from, to));
      preview = { round, changes, errors: result.errors };
      return structuredClone({ ...result, changes });
    },
    applyPaste(snapshot) {
      if (!preview || preview.errors.length || preview.round !== active() || preview.changes.some(({ id, from }) =>
        !sameReading(from, active().fields[id] ?? EMPTY))) throw new Error('预览已失效，请重新预览。');
      const changes = changeFields(preview.changes.map(({ id, to }) => ({ id, ...to })), 'paste', snapshot);
      preview = null;
      if (changes.length) undo = { round: active(), changes };
      return changes.length;
    },
    canUndoPaste() {
      return Boolean(undo && undo.round === active() && undo.changes.every(({ id, to }) => sameReading(to, active().fields[id] ?? EMPTY)));
    },
    undoPaste() {
      if (!undo || undo.round !== active() || undo.changes.some(({ id, to }) => !sameReading(to, active().fields[id] ?? EMPTY))) {
        throw new Error('粘贴数据已经修改，无法撤销。');
      }
      changeFields(undo.changes.map(({ id, from }) => ({ id, ...from })), 'undo');
      undo = null;
    },
    exportJSON() { return JSON.stringify(state, null, 2); },
    exportCSV() {
      const { rounds, ...envelope } = state;
      return [csvLine(csvHeader), csvLine(['workspace', '', '', '', '', JSON.stringify(envelope)]),
        ...rounds.flatMap(({ fields, ...details }, index) => [
          csvLine(['round', index + 1, '', '', '', JSON.stringify(details)]),
          ...Object.entries(fields).map(([id, field]) => csvLine(['reading', index + 1, id, field.value, field.status])),
        ]),
      ].join('\r\n');
    },
    importBackup(text) {
      state = readBackup(text, schema);
      undo = null;
      preview = null;
      save();
    },
  };
}

export function summarizeResults(results, cards) {
  const direct = results.filter(isEditable);
  return {
    recorded: direct.filter(item => item.field.status !== 'pending').length,
    total: direct.length,
    comparable: direct.filter(item => ['pass', 'warn', 'fail', 'sign-required'].includes(item.level)).length,
    reviewGroups: cards.length,
  };
}

export function getRoundProgress(schema, rounds, tableId) {
  const table = schema.tables.find(item => item.id === tableId);
  const preferred = { qpoint: 'UCE', unloaded: 'Au70', loaded: 'AuL', resistance: 'Ro', sweep: 'sweepPeak', oscillator: 'f0' };
  const id = preferred[tableId] ?? table.rows.at(-1).id;
  let previous = null;
  return rounds.map((round, index) => {
    const results = evaluateRound(schema, round);
    const featured = results.find(item => item.id === id);
    const count = results.filter(item => table.rows.includes(item) || table.rows.some(row => row.id === item.id))
      .filter(item => isEditable(item) && item.field.status !== 'pending').length;
    const current = featured.field.value;
    const progression = current !== null && previous !== null && !sameValue(current, previous) ?
      `${readingValueText(previous, digitsFor(featured))} → ${readingText(featured.field, featured.unit)}` : null;
    if (current !== null) previous = current;
    return { index, featured, count, progression };
  });
}

export function renderSweepSvg(results, { blind = false, interactive = false } = {}) {
  const sweep = results.filter(item => item.frequency).sort((left, right) => left.frequency - right.frequency);
  if (!sweep.length) return '';
  const sim = sweep.map(item => blind ? null : item.reference?.value ?? null);
  const field = sweep.map(item => item.field.status === 'ok' ? item.field.value : null);
  const values = [...sim, ...field].filter(Number.isFinite);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = Math.max(1, Math.abs(min), max);
  const floor = min / span;
  const ceiling = Math.max(0.1, max / span) * 1.08;
  const left = 65, right = 713, top = 12, bottom = 98;
  const first = sweep[0].frequency, last = sweep.at(-1).frequency;
  const pointX = frequency => left + (frequency - first) / (last - first || 1) * (right - left);
  const pointY = value => bottom - (value / span - floor) / (ceiling - floor) * (bottom - top);
  function curve(series, color, dashed) {
    let gap = true;
    const commands = [];
    const dots = [];
    series.forEach((value, index) => {
      if (!Number.isFinite(value)) { gap = true; return; }
      const xPos = pointX(sweep[index].frequency).toFixed(2), yPos = pointY(value).toFixed(2);
      commands.push(`${gap ? 'M' : 'L'}${xPos} ${yPos}`);
      dots.push(`<circle cx="${xPos}" cy="${yPos}" r="${dashed ? 4 : 3}" fill="${dashed ? color : '#fff'}" stroke="${color}" stroke-width="1.5"/>`);
      gap = false;
    });
    return commands.length ? `<path d="${commands.join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" ${dashed ? 'stroke-dasharray="7 5"' : ''}/>${dots.join('')}` : '';
  }
  const grid = Array.from({ length: 5 }, (_, index) => {
    const tick = floor + (ceiling - floor) * index / 4;
    const yPos = bottom - (bottom - top) * index / 4;
    return `<path d="M${left} ${yPos}H${right}" stroke="#dbe4e8"/><text x="52" y="${yPos + 4}" text-anchor="end">${formatReading(tick * span)}</text>`;
  }).join('');
  const ticks = sweep.map((item, index) => {
    const xPos = pointX(item.frequency);
    const leftEdge = index ? (xPos + pointX(sweep[index - 1].frequency)) / 2 : left - 20;
    const rightEdge = index + 1 < sweep.length ? (xPos + pointX(sweep[index + 1].frequency)) / 2 : right + 20;
    return `<text x="${xPos.toFixed(2)}" y="127" text-anchor="middle">${item.frequency}</text>${interactive ?
      `<rect class="cmp-chart-hit" data-point="${item.id}" x="${leftEdge.toFixed(2)}" y="${top}" width="${(rightEdge - leftEdge).toFixed(2)}" height="118" tabindex="0" role="button" aria-label="定位 ${item.frequency} Hz"><title>${item.frequency} Hz · ${escapeHtml(readingText(item.field, item.unit))}</title></rect>` : ''}`;
  }).join('');
  return `<svg class="cmp-sweep-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 140" ${interactive ? 'role="group"' : 'role="img"'} aria-label="RC 幅频曲线，横轴频率 Hz，纵轴输出幅值 V">
    <g fill="#484c52" font-size="12" font-family="system-ui,sans-serif">${grid}<text x="12" y="16">V</text><text x="738" y="128">Hz</text>
    ${curve(sim, '#116B87', false)}${curve(field, '#A85B12', true)}${ticks}</g></svg>`;
}

export function hasFieldRecords(state) {
  return state.rounds.some(round => Object.keys(round.fields).length || round.note.trim() || round.condition.trim() || round.revisions.length);
}

export function renderPrintAppendix(schema, state, courseTitle = schema.title) {
  const title = `实验 ${schema.id} · ${courseTitle}｜仿真与实测对照附页`;
  const rounds = state.rounds.map((round, index) => {
    const results = evaluateRound(schema, round);
    const tables = schema.tables.map(table => `<section><h3>${escapeHtml(`${table.code} ${table.title}`)}</h3>
      <p>${escapeHtml(table.condition)}</p><table><thead><tr><th>测量量</th><th>仿真参照</th><th>现场实测</th><th>Δ</th><th>相对偏差</th><th>状态</th></tr></thead><tbody>
      ${results.filter(item => table.rows.some(row => row.id === item.id)).map(item => {
        const sim = item.reference?.value;
        const simDb = item.dbOf ? formatDb(sim) : '';
        const fieldDb = item.dbOf && item.field.status === 'ok' ? formatDb(item.field.value) : '';
        return `<tr>
      <th scope="row">${escapeHtml(item.label)} · ${escapeHtml(item.unit)}${item.setting ? `<br><small>${escapeHtml(item.setting)}</small>` : ''}<br><small>${escapeHtml(ruleSummary(item))}</small></th>
      <td>${sim === 'OL' ? 'OL' : readingValueText(sim, digitsFor(item))}${simDb ? `<br>${simDb}` : ''}${item.reference ? `<br><small>${SOURCE_LABELS[item.reference.source]}</small>` : ''}</td>
      <td>${escapeHtml(readingText(item.field, item.unit))}${fieldDb ? `<br>${item.lowerBound ? '≥ ' : ''}${fieldDb}` : ''}${item.reported?.source === 'report' ? '<br><small>原表实测</small>' : ''}${item.reported && item.computed?.status === 'ok' ? `<br><small>复算 ${readingValueText(item.computed.value, digitsFor(item))}</small>` : ''}</td><td>${formatSigned(item.delta, digitsFor(item))}</td>
      <td>${item.percent === null ? '—' : `${formatSigned(item.percent, 1)}%`}</td><td>${REVIEW_LABELS[item.level]}</td></tr>`;
      }).join('')}
      </tbody></table>${table.id === 'sweep' ? `<figure>${renderSweepSvg(results)}<figcaption>青蓝实线 · 仿真　｜　琥珀虚线 · 实测</figcaption></figure>` : ''}</section>`).join('');
    const revisions = round.revisions.map(({ id, from, to, at }) => {
      const item = results.find(item => item.id === id);
      return `<li>${escapeHtml(item.label)}　${escapeHtml(readingText(from, item.unit))} → ${escapeHtml(readingText(to, item.unit))}　<small>${escapeHtml(at)}</small></li>`;
    }).join('');
    const diagnoses = diagnoseRound(schema, results).map(card => `<li><strong>${escapeHtml(card.title)}</strong>　${escapeHtml(card.evidence)}<br>${escapeHtml(card.advice)}</li>`).join('');
    return `<article><h2>第 ${index + 1} 轮</h2><p>工况：${escapeHtml(round.condition || '按各表标注')}
      <br>仿真快照：${escapeHtml(round.baseline?.at ?? '未锁定')}</p>${tables}
      ${diagnoses ? `<h3>复核建议</h3><ul>${diagnoses}</ul>` : ''}${revisions ? `<h3>录入修订</h3><ul>${revisions}</ul>` : ''}
      <h3>排查备注</h3><p class="note">${escapeHtml(round.note || '暂无记录')}</p></article>`;
  }).join('');
  const progression = schema.tables.flatMap(table => getRoundProgress(schema, state.rounds, table.id).filter(item => item.progression)
    .map(item => `<li>${escapeHtml(table.code)} · 第 ${item.index + 1} 轮 · ${escapeHtml(item.featured.label)}　${escapeHtml(item.progression)}</li>`)).join('');
  return `<h1>${escapeHtml(title)}</h1>
    <p>${REVIEW_METHOD}</p>
    ${progression ? `<h2>复测演进</h2><ul>${progression}</ul>` : ''}${rounds}`;
}

export function renderPrintHtml(schema, state, courseTitle = schema.title) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${escapeHtml(courseTitle)}｜仿真与实测对照附页</title>
    <style>@page{size:A4;margin:13mm}html{font:11pt/1.45 system-ui,sans-serif;color:#1d1d1f;font-variant-numeric:tabular-nums}
    body{max-width:184mm;margin:1rem auto}h1{font-size:1.45rem}h2{font-size:1.15rem}h3{font-size:1rem}p{margin:.4rem 0}
    table{border-collapse:collapse;width:100%;font-size:.78rem}th,td{border:1px solid #c7c7cc;text-align:left;padding:.25rem .4rem}
    thead{background:#f5f5f7;display:table-header-group}tr,figure{break-inside:avoid}h2,h3{break-after:avoid}figure{margin:.5rem 0}
    svg{width:100%}.note{white-space:pre-wrap;overflow-wrap:anywhere}small,figcaption{color:#484c52}
    @media print{body{margin:0}button{display:none}article+article{break-before:page}}</style>
    <body><button type="button" onclick="window.print()">打印 / 保存 PDF</button>${renderPrintAppendix(schema, state, courseTitle)}</body></html>`;
}
