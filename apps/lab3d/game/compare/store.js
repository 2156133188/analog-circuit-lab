import { COMPARE_THRESHOLDS, FIELD_STATES, getCompareSchema } from './schema.js';

const FORMAT = 'bench-field-compare-v1';
const SOURCES = ['capture', 'report', 'mixed'];
const EMPTY = Object.freeze({ status: 'pending', value: null });
export const SOURCE_LABELS = Object.freeze({ capture: '仿真采集', report: '原表读数', mixed: '混合参照' });
export const REVIEW_LABELS = Object.freeze({
  pass: '✓ 范围内', warn: '△ 建议复核', fail: '! 优先复核',
  pending: '待测', reference: '缺参照', absolute: '仅比差值', blind: '盲测中',
  'no-osc': '! 未起振', unstable: '△ 未稳定', ol: '! 超量程', 'cannot-measure': '△ 无法测出',
});

export const numberFrom = value => {
  if (typeof value === 'string') {
    const text = value.trim().replaceAll('−', '-');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
    value = Number(text);
  }
  return Number.isFinite(value) ? value : null;
};

export function formatReading(value, digits = 2) {
  if (!Number.isFinite(value)) return '—';
  if (Object.is(value, -0)) value = 0;
  const magnitude = Math.abs(value);
  if (magnitude >= 1e7 || (magnitude > 0 && magnitude < 10 ** -digits)) return value.toExponential(2).replace('-', '−');
  return value.toFixed(digits).replace('-', '−');
}

export const formatSigned = (value, digits = 2) => {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1e7) return value.toExponential(2).replace('-', '−');
  const text = value.toFixed(digits);
  if (Number(text) === 0) return (0).toFixed(digits);
  return `${value > 0 ? '+' : ''}${text.replace('-', '−')}`;
};
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const itemsOf = schema => schema.tables.flatMap(table => table.rows);
const referenceValue = value => typeof value === 'string' && value.trim().toUpperCase() === 'OL' ? 'OL' : numberFrom(value);
const baseFrom = (item, snapshot, allowReport) => {
  const descriptor = item.capture;
  const reading = descriptor && snapshot.captures?.[descriptor.key];
  const captured = referenceValue(reading?.[descriptor?.index]);
  if (captured !== null && (!item.frequency || numberFrom(reading[0]) === item.frequency)) {
    const value = captured === 'OL' ? 'OL' : numberFrom(captured * descriptor.scale);
    if (value !== null) return { value, source: 'capture' };
  }
  const reported = item.key && allowReport ? referenceValue(snapshot.reportValues?.[item.key]) : null;
  const value = reported === null ? null : reported === 'OL' ? 'OL' : numberFrom(reported * (item.reportScale ?? 1));
  return value === null ? null : { value, source: 'report' };
};

const uniquePeak = (ids, valueFor) => {
  const samples = ids.map(id => [Number(id.split(':')[1]), valueFor(id)]).filter(([, value]) => Number.isFinite(value));
  if (samples.length < 3) return null;
  const peak = Math.max(...samples.map(([, value]) => value));
  const winners = samples.filter(([, value]) => value === peak);
  return peak > 0 && winners.length === 1 ? winners[0][0] : null;
};

export function makeBaseline(schema, snapshot = {}, { allowReport = false, at = new Date().toISOString() } = {}) {
  const rows = {};
  const items = itemsOf(schema);
  for (const item of items) {
    if (!item.formula) rows[item.id] = baseFrom(item, snapshot ?? {}, allowReport);
  }
  for (const item of items.filter(item => item.formula)) {
    const dependencies = (item.inputs ?? item.peakOf).map(id => rows[id]);
    const sources = new Set(dependencies.filter(Boolean).map(reading => reading.source));
    const value = item.peakOf ? uniquePeak(item.peakOf, id => rows[id]?.value) :
      dependencies.every(Boolean) ? numberFrom(item.calculate(...dependencies.map(reading => reading.value))) : null;
    rows[item.id] = value === null ? baseFrom(item, snapshot ?? {}, allowReport) :
      { value, source: sources.size === 1 ? [...sources][0] : 'mixed' };
  }
  return { at, rows };
}

export function compareReading(sim, field, thresholds = COMPARE_THRESHOLDS) {
  if (field.status === 'ol' && sim === 'OL') return { delta: 0, absolute: 0, percent: 0, level: 'pass' };
  if (field.status !== 'ok' || !Number.isFinite(field.value)) {
    return { delta: null, absolute: null, percent: null, level: field.status === 'ok' ? 'pending' : field.status };
  }
  if (!Number.isFinite(sim)) return { delta: null, absolute: null, percent: null, level: 'reference' };
  const difference = field.value - sim;
  const delta = Math.abs(difference) < 1e-9 ? 0 : numberFrom(difference);
  const absolute = delta === null ? null : Math.abs(delta);
  const rawPercent = delta === null || Math.abs(sim) < 1e-9 ? null : numberFrom(delta / Math.abs(sim) * 100);
  const percent = rawPercent === null ? null : Math.abs(rawPercent) < 1e-9 ? 0 : rawPercent;
  const magnitude = Math.abs(percent);
  const level = percent === null ? 'absolute' : magnitude <= thresholds.PASS ? 'pass' : magnitude <= thresholds.WARN ? 'warn' : 'fail';
  return { delta, absolute, percent, level };
}

export function evaluateRound(schema, round, baseline = round.baseline) {
  const fields = { ...round.fields };
  const items = itemsOf(schema);
  for (const item of items.filter(item => item.formula)) {
    const dependencies = item.inputs?.map(id => fields[id] ?? EMPTY);
    const value = item.peakOf ? uniquePeak(item.peakOf, id => fields[id]?.value) :
      dependencies.every(reading => reading.status === 'ok') ?
        numberFrom(item.calculate(...dependencies.map(reading => reading.value))) : null;
    fields[item.id] = value === null ? EMPTY : { value, status: 'ok' };
  }
  return items.map(item => {
    const field = fields[item.id] ?? EMPTY;
    const reference = baseline?.rows[item.id] ?? null;
    return { ...item, field, reference, ...compareReading(reference?.value, field) };
  });
}

const isFlagged = item => ['warn', 'fail', 'no-osc', 'unstable', 'ol', 'cannot-measure'].includes(item.level);

export function diagnoseRound(schema, results) {
  const byId = Object.fromEntries(results.map(item => [item.id, item]));
  const cards = [];
  const add = (table, level, title, advice, ids, evidence = '') => cards.push({ table, level, title, advice, ids, evidence });
  const valueOf = id => byId[id].field.value;
  const gapIs = (id, direction) => Number.isFinite(byId[id].delta) && byId[id].delta * direction > 0;
  if (schema.id === '02') {
    const dc = ['UB', 'UC', 'UE', 'UBE', 'UCE'];
    const uce = valueOf('UCE');
    const saturation = Number.isFinite(uce) && uce <= 1 && gapIs('UB', 1) && gapIs('UE', 1) && gapIs('UC', -1);
    const cutoff = Number.isFinite(uce) && uce >= 10.8;
    if (saturation || cutoff || dc.some(id => isFlagged(byId[id]))) {
      const evidence = ['UB', 'UC', 'UE', 'UCE'].filter(id => Number.isFinite(valueOf(id)))
        .map(id => `${id} ${formatReading(valueOf(id))} V`).join(' · ');
      add('qpoint', saturation || cutoff || dc.some(id => byId[id].level === 'fail') ? 'fail' : 'warn',
        saturation ? '偏置过深，有饱和趋势' : cutoff ? 'UCE 接近 VCC，有截止趋势' : '复核静态偏置',
        saturation ? '先核对参考地、+12 V 供电和 RP1 偏置，再观察小信号输出下沿是否削平。' :
          cutoff ? '检查偏置支路、RP1 及三极管引脚连接，复测 UB、UC、UE。' :
            '用同一参考地复测 UB、UC、UE，核对供电和 RP1 后再判断。', dc, evidence);
    }
    for (const table of schema.tables.filter(table => table.id !== 'qpoint')) {
      const flagged = table.rows.map(item => byId[item.id]).filter(isFlagged);
      if (!flagged.length) continue;
      const lowGain = flagged.some(item => item.id.startsWith('Au') && item.percent < 0);
      add(table.id, flagged.some(item => item.level === 'fail') ? 'fail' : 'warn', lowGain ? '电压增益偏低' : `复核${table.title}`,
        lowGain ? '检查旁路电容、负载接法以及输入信号是否失真，保持同一输入电平复测。' :
          '核对信号源设置、有效值档位及负载接法，保持同一工况复测。', flagged.map(item => item.id));
    }
  }
  if (schema.id === '09') {
    const peak = byId.sweepPeak;
    const sweep = results.filter(item => item.frequency && isFlagged(item));
    if (peak.delta || sweep.length) {
      add('sweep', sweep.some(item => item.level === 'fail') || peak.level === 'fail' ? 'fail' : 'warn',
        peak.delta ? `选频峰值${peak.delta > 0 ? '偏高' : '偏低'}` : '复测异常扫频点',
        peak.delta ? '在候选峰值附近补扫，检查 R/C 标称误差及布线、探头引入的寄生电容。' :
          '核对发生器频率、CH1 输入有效值与 CH2 幅值读法，复测标记的频点。',
        sweep.length ? sweep.map(item => item.id) : [`sweep:${peak.field.value}`],
        peak.delta ? `${peak.reference.value} → ${peak.field.value} Hz · 基于有效采样点` : sweep.map(item => item.label).join(' · '));
    }
    const closed = ['f0', 'Uopp', 'feedbackR'];
    if (closed.some(id => byId[id].level === 'no-osc')) {
      add('oscillator', 'fail', '闭环未起振', '检查正反馈环路增益、连接极性与电位器 RP 的调节点，稳定后再记录 f0 和 Uopp。', closed);
    } else if (closed.some(id => isFlagged(byId[id]))) {
      const shift = isFlagged(byId.f0) && Number.isFinite(byId.f0.delta);
      add('oscillator', 'warn', shift ? `闭环频率${byId.f0.delta > 0 ? '偏高' : '偏低'}` : '复核闭环稳定性',
        shift ? '检查选频 R/C 标称误差和寄生电容，再在稳定波形上复测频率。' :
          '核对 RP 调节位置与反馈接法，等输出稳定后读取幅值。', closed);
    }
    if (isFlagged(byId.sweepInput)) {
      add('sweep-reference', 'warn', '复核扫频输入校准', '先将 CH1 输入有效值调到 3 Vrms，再重测各频点。', ['sweepInput']);
    }
  }
  if (schema.id === '01') {
    const signal = results.filter(item => item.frequencyGroup !== undefined && ['vpp', 'vrms', 'meter'].some(key => item.id.endsWith(`:${key}`)));
    const inconsistent = signal.some(item => item.id.endsWith(':vpp') && (() => {
      const prefix = item.id.slice(0, item.id.lastIndexOf(':'));
      const vpp = byId[`${prefix}:vpp`].field.value;
      const vrms = byId[`${prefix}:vrms`].field.value;
      const meter = byId[`${prefix}:meter`].field.value;
      return Number.isFinite(vpp) && Number.isFinite(vrms) && Number.isFinite(meter) &&
        (Math.abs(vpp / (2 * Math.sqrt(2)) - vrms) > Math.max(.03, vrms * .12) || Math.abs(meter - vrms) > Math.max(.03, vrms * .12));
    })());
    if (inconsistent) add('signal', 'warn', '信号读数一致性异常', '检查探头倍率（1×/10×）、信号源 50Ω 负载设置或毫伏表量程。', signal.map(item => item.id));
  }
  if (schema.id === '05') {
    const uc1 = valueOf('UCQ1'), uc2 = valueOf('UCQ2');
    if (Number.isFinite(uc1) && Number.isFinite(uc2) && Math.abs(uc1 - uc2) > 1.5) {
      add('static', 'warn', '静态工作点左右不对称', '调节调零电位器 RP，使双端输出接近零后复测。', ['UCQ1', 'UCQ2'], `UCQ1 ${formatReading(uc1)} V · UCQ2 ${formatReading(uc2)} V`);
    }
    const poorKcmr = ['kcmr_tail', 'kcmr_current'].filter(id => Number.isFinite(valueOf(id)) && valueOf(id) < 30);
    if (poorKcmr.length || [1, 3].some(config => Number.isFinite(valueOf(`uo_${config}`)) && Math.abs(valueOf(`uo_${config}`)) > .1)) {
      add('gain', 'warn', '共模抑制偏低或共模输出偏大', '核对尾电流开关位置与共模输入短接方式。', [...poorKcmr, 'uo_1', 'uo_3']);
    }
  }
  if (schema.id === '08') {
    const saturated = results.filter(item => item.opampOutput && Number.isFinite(item.field.value) &&
      Number.isFinite(item.reference?.value) && Math.abs(item.field.value) >= 10 && Math.abs(item.reference.value) < 8);
    if (saturated.length) add('linear', 'fail', '运放输出进入饱和限幅', '检查 ±12 V 双电源、反馈电阻接线与输入幅值。', saturated.map(item => item.id));
    const inaccurate = results.filter(item => !item.opampOutput && item.level === 'fail');
    if (inaccurate.length) add('linear', 'warn', '运放比例误差偏大', '检查虚短、虚断与接地公共端。', inaccurate.map(item => item.id));
  }
  return cards;
}

export function readingText(reading, unit, digits = 2) {
  return reading.status === 'ok' ? `${formatReading(reading.value, digits)} ${unit}` : FIELD_STATES[reading.status];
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

function checkedReading(value, status = value == null || !String(value).trim() ? 'pending' : 'ok') {
  if (!Object.hasOwn(FIELD_STATES, status)) throw new Error('未知读数状态。');
  if (status !== 'ok') return { status, value: null };
  const numeric = numberFrom(value);
  if (numeric === null) throw new Error('请输入有限数值，或选择异常状态。');
  return { status, value: numeric };
}

const sameReading = (left, right) => left.status === right.status &&
  (left.status === 'pending' || left.value === right.value);

export function parseComparePaste(table, text) {
  const rows = parseDelimited(text, text.includes('\t') ? '\t' : ',');
  const direct = table.rows.filter(item => !item.formula);
  const changes = [], errors = [];
  const used = new Set();
  rows.forEach(([key = '', raw = '', flag = '', ...extra], index) => {
    key = key.trim();
    if (index === 0 && /^(?:频率|frequency|hz|测量量|字段|field|id)(?:\s*[\[(（]?\s*hz\s*[\])）]?)?$/i.test(key)) return;
    const hz = numberFrom(key.replace(/\s*hz$/i, ''));
    const item = direct.find(item => item.id === key || item.key === key || item.label === key ||
      (item.frequency && item.frequency === hz));
    try {
      if (!item) throw new Error(`找不到字段 ${key || '（空）'}`);
      if (used.has(item.id)) throw new Error(`重复字段 ${key}`);
      if (extra.some(cell => cell.trim())) throw new Error('只接受字段、数值、状态三列');
      const status = (flag.trim() && fieldStatus(flag.trim())) || (!flag.trim() && fieldStatus(raw.trim())) || undefined;
      if (flag.trim() && !status) throw new Error(`未知状态 ${flag.trim()}`);
      const reading = checkedReading(raw, status);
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
  const editable = new Set(items.filter(item => !item.formula).map(item => item.id));
  const invalid = () => { throw new Error('备份中的读数或复测记录无效。'); };
  const textValue = value => typeof value === 'string' ? value : invalid();
  return {
    format: FORMAT, courseId: schema.id, activeRound: data.activeRound, blind: data.blind,
    rounds: data.rounds.map(round => ({
      createdAt: textValue(round.createdAt), condition: textValue(round.condition), note: textValue(round.note),
      fields: Object.fromEntries(Object.entries(round.fields).map(([id, reading]) => {
        if (!ids.has(id)) invalid();
        return [id, checkedReading(reading.value, textValue(reading.status))];
      })),
      baseline: round.baseline === null ? null : {
        at: textValue(round.baseline.at), rows: Object.fromEntries(Object.entries(round.baseline.rows).map(([id, reading]) => {
          if (!ids.has(id) || (reading !== null && (!SOURCES.includes(reading.source) || !Number.isFinite(reading.value)))) invalid();
          return [id, reading === null ? null : { value: reading.value, source: reading.source }];
        })),
      },
      revisions: round.revisions.map(entry => {
        if (!editable.has(entry.id) || !['edit', 'paste', 'undo'].includes(entry.kind)) invalid();
        return { id: entry.id, kind: entry.kind, at: textValue(entry.at),
          from: checkedReading(entry.from.value, textValue(entry.from.status)),
          to: checkedReading(entry.to.value, textValue(entry.to.status)) };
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
  const editable = new Set(items.filter(item => !item.formula).map(item => item.id));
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
    const before = evaluateRound(schema, round, round.baseline ?? makeBaseline(schema, snapshot));
    const updates = changes.map(({ id, value, status }) => {
      if (!editable.has(id)) throw new Error('该字段为只读或不存在。');
      return { id, from: round.fields[id] ?? EMPTY, to: checkedReading(value, status) };
    }).filter(({ from, to }) => !sameReading(from, to));
    if (!updates.length) return [];
    if (!round.baseline) round.baseline = makeBaseline(schema, snapshot, { at: now() });
    for (const change of updates) {
      if (kind === 'undo' && change.to.status === 'pending') delete round.fields[change.id];
      else round.fields[change.id] = change.to;
      if (change.from.status !== 'pending' || kind !== 'edit') round.revisions.push({ ...change, at: now(), kind });
    }
    const after = evaluateRound(schema, round, round.baseline);
    for (const item of after.filter(item => item.formula)) {
      const old = before.find(previous => previous.id === item.id).field;
      if (old.status !== item.field.status || old.value !== item.field.value) {
        round.revisions.push({ id: item.id, from: old, to: item.field, at: now(), kind });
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
      state.rounds.push(newRound(active()));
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
      save();
    },
    setReading(id, value, status, snapshot) { changeFields([{ id, value, status }], 'edit', snapshot); },
    getResults(snapshot) {
      const baseline = active().baseline ?? makeBaseline(schema, snapshot, { at: now() });
      return evaluateRound(schema, active(), baseline);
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
  const direct = results.filter(item => !item.formula);
  return {
    recorded: direct.filter(item => item.field.status !== 'pending').length,
    total: direct.length,
    comparable: direct.filter(item => item.delta !== null).length,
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
      .filter(item => !item.formula && item.field.status !== 'pending').length;
    const current = featured.field.value;
    const progression = current !== null && previous !== null && current !== previous ?
      `${formatReading(previous)} → ${formatReading(current)} ${featured.unit}` : null;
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
    return `<text x="${xPos}" y="127" text-anchor="middle">${item.frequency}</text>${interactive ?
      `<rect class="cmp-chart-hit" data-point="${item.id}" x="${leftEdge}" y="${top}" width="${rightEdge - leftEdge}" height="118" tabindex="0" role="button" aria-label="定位 ${item.frequency} Hz"><title>${item.frequency} Hz · ${escapeHtml(readingText(item.field, item.unit))}</title></rect>` : ''}`;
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
      ${results.filter(item => table.rows.some(row => row.id === item.id)).map(item => `<tr>
      <th scope="row">${escapeHtml(item.label)} · ${escapeHtml(item.unit)}${item.setting ? `<br><small>${escapeHtml(item.setting)}</small>` : ''}</th>
      <td>${item.reference?.value === 'OL' ? 'OL' : formatReading(item.reference?.value)}${item.dbOf && Number.isFinite(item.reference?.value) && item.reference.value > 0 ? `<br>${formatReading(20 * Math.log10(Math.abs(item.reference.value)), 1)} dB` : ''}${item.reference ? `<br><small>${SOURCE_LABELS[item.reference.source]}</small>` : ''}</td>
      <td>${escapeHtml(readingText(item.field, item.unit))}${item.dbOf && item.field.status === 'ok' && item.field.value > 0 ? `<br>${formatReading(20 * Math.log10(Math.abs(item.field.value)), 1)} dB` : ''}</td><td>${item.delta === null ? '—' : formatSigned(item.delta)}</td>
      <td>${item.percent === null ? '—' : `${formatSigned(item.percent, 1)}%`}</td><td>${REVIEW_LABELS[item.level]}</td></tr>`).join('')}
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
    <p>默认复核阈值：✓ ≤ ${COMPARE_THRESHOLDS.PASS}% · △ ≤ ${COMPARE_THRESHOLDS.WARN}% · ! 超出 ${COMPARE_THRESHOLDS.WARN}%（待教师校准）</p>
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
