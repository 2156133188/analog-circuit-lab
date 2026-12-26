import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPARE_SCHEMAS, COMPARE_THRESHOLDS, getCompareSchema, isCompareSupported, SWEEP_FREQUENCIES,
} from './schema.js';
import {
  createCompareStore, diagnoseRound, evaluateRound, formatReading, formatSigned, makeBaseline, numberFrom, parseComparePaste,
  renderPrintHtml, renderSweepSvg, summarizeResults,
} from './store.js';

function qPointStore(storage = new Map()) {
  return {
    storage,
    store: createCompareStore('02', { storage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    }, now: (() => { let tick = 0; return () => `2026-12-25T12:00:${String(tick++).padStart(2, '0')}.000Z`; })() }),
  };
}

const qpointCaptures = (uc = 7.9) => ({ captures: {
  'measure:0': [2.56], 'measure:1': [uc], 'measure:2': [1.9],
} });

test('all six supported experiments expose the audited physical report mappings', () => {
  const supported = ['00', '01', '02', '05', '08', '09'];
  assert.deepEqual(Object.keys(COMPARE_SCHEMAS), supported);
  for (const course of supported) assert.equal(isCompareSupported(course), true);
  assert.deepEqual(getCompareSchema('01').tables[0].rows.slice(0, 6).map(item => [item.key, item.capture.key, item.capture.index]), [
    ['1:4', 'signal:0', 0], ['1:3', 'signal:0', 1], ['1:5', 'signal:0', 2],
    ['1:6', 'signal:0', 3], ['1:1', 'signal:0', 4], ['1:2', 'signal:0', 5],
  ]);
  assert.deepEqual(getCompareSchema('01').tables[1].rows.map(item => [item.key, item.capture.key]), [['1:28', 'device:0:1'], ['1:30', 'device:0:2']]);
  assert.deepEqual(getCompareSchema('05').tables[0].rows.slice(0, 7).map(item => [item.key, item.capture.key]), [
    ['1:0', 'measure:2'], ['1:1', 'measure:0'], ['1:2', 'measure:1'], ['1:3', 'measure:5'],
    ['1:4', 'measure:3'], ['1:5', 'measure:4'], ['1:6', 'measure:6'],
  ]);
  assert.deepEqual(getCompareSchema('08').tables[0].rows.map(item => item.key), Array.from({ length: 24 }, (_, index) =>
    `1:${Math.floor(index / 6) * 12 + Math.floor(index % 6 / 3) * 6 + index % 3 + 3}`));
  assert.equal(getCompareSchema('02').tables.find(table => table.id === 'qpoint').rows.map(item => item.key).join(','),
    '0:16,0:17,0:18,0:19,0:20');
  assert.deepEqual(getCompareSchema('09').tables[0].rows.map(item => item.frequency), SWEEP_FREQUENCIES);
  assert.deepEqual(COMPARE_THRESHOLDS, { PASS: 5, WARN: 15, isDefaultCalibration: true });
});

test('lab 00 maps both CH1 readings to the experience card and compares against the confirmed capture', () => {
  const schema = getCompareSchema('00');
  assert.equal(schema.tables.length, 1);
  const [table] = schema.tables;
  assert.equal(table.title, '体验卡 · CH1 信号测量');
  assert.deepEqual(table.rows.map(({ key, unit, capture }) => [key, unit, capture.key, capture.index]), [
    ['0:0', 'Hz', 'intro:scope', 0], ['0:1', 'Vpp', 'intro:scope', 1],
  ]);

  const store = createCompareStore('00', { storage: { getItem: () => null, setItem: () => {} } });
  const snapshot = { captures: { 'intro:scope': [1000, 2] }, reportValues: { '0:0': '900', '0:1': '3' } };
  const baseline = makeBaseline(schema, snapshot);
  const round = store.getState().rounds[0];
  const pending = evaluateRound(schema, round, baseline);
  assert.deepEqual(pending.map(({ reference, level }) => [reference.value, reference.source, level]), [
    [1000, 'capture', 'pending'], [2, 'capture', 'pending'],
  ]);

  store.previewPaste(table.id, 'CH1 频率,1040\n0:1,1.75');
  assert.equal(store.applyPaste(snapshot), 2);
  const result = evaluateRound(schema, store.getState().rounds[0]);
  assert.deepEqual(result.map(({ delta, percent, level }) => [delta, percent, level]), [
    [40, 4, 'pass'], [-.25, -12.5, 'warn'],
  ]);
  assert.deepEqual(makeBaseline(schema, { reportValues: snapshot.reportValues }).rows, { freq: null, vpp: null });
});

test('lab 02 derives UBE and UCE without NaN and merges saturation into one diagnosis', () => {
  const { store } = qPointStore();
  store.lockBaseline(qpointCaptures());
  store.setReading('UB', 4.28);
  store.setReading('UC', 4.2);
  store.setReading('UE', 3.6);
  const results = evaluateRound(store.schema, store.getState().rounds[0]);
  assert.ok(Math.abs(results.find(item => item.id === 'UBE').field.value - .68) < 1e-12);
  assert.ok(Math.abs(results.find(item => item.id === 'UCE').field.value - .6) < 1e-12);
  for (const item of results) assert.ok(![item.delta, item.percent].some(Number.isNaN));
  const cards = diagnoseRound(store.schema, results);
  assert.equal(cards.filter(card => card.table === 'qpoint').length, 1);
  assert.match(cards.find(card => card.table === 'qpoint').title, /饱和趋势/);
  assert.match(cards.find(card => card.table === 'qpoint').advice, /参考地.*\+12 V.*RP1/);
  assert.equal(summarizeResults(results, cards).reviewGroups, 1);
});

test('lab 02 clean q-point reads pass and cutoff trend receives one root-cause card', () => {
  const { store } = qPointStore();
  store.lockBaseline(qpointCaptures());
  for (const [id, value] of [['UB', 2.56], ['UC', 11.5], ['UE', 1.9]]) store.setReading(id, value);
  let results = evaluateRound(store.schema, store.getState().rounds[0]);
  assert.equal(results.find(item => item.id === 'UBE').level, 'pass');
  for (const [id, value] of [['UB', 0.1], ['UC', 11.8], ['UE', 0]]) store.setReading(id, value);
  results = evaluateRound(store.schema, store.getState().rounds[0]);
  const cards = diagnoseRound(store.schema, results).filter(card => card.table === 'qpoint');
  assert.equal(cards.length, 1);
  assert.match(cards[0].title, /截止趋势/);
});

test('lab 09 matches out-of-order TSV by Hz and leaves missing and no-osc values unmeasured', () => {
  const store = createCompareStore('09', { storage: null });
  const table = store.schema.tables.find(item => item.id === 'sweep');
  const preview = store.previewPaste('sweep', '频率 (Hz)\t幅值 (V)\t状态\n1100\t\t未起振\n800\t1.2\t\n1300\t\t待测');
  assert.deepEqual(preview.errors, []);
  assert.equal(preview.changes.length, 2);
  store.applyPaste({ captures: { 'sweep:800': [800, 3, .9], 'sweep:1100': [1100, 3, 1.4] } });
  const fields = store.getState().rounds[0].fields;
  assert.deepEqual(fields['sweep:1100'], { status: 'no-osc', value: null });
  assert.equal(fields['sweep:800'].value, 1.2);
  assert.equal(fields['sweep:1300'], undefined);
  assert.equal(evaluateRound(store.schema, store.getState().rounds[0]).find(item => item.id === 'sweep:1100').percent, null);
  assert.ok(!Object.values(fields).some(item => item.status === 'no-osc' && item.value === 0));
  assert.equal(table.rows.find(item => item.frequency === 800).key, '0:7');
});

test('frequency paste previews transactionally and can be undone', () => {
  const store = createCompareStore('09', { storage: null });
  store.previewPaste('sweep', '1300,1.1\n900,1.4');
  assert.equal(store.getState().rounds[0].fields['sweep:1300'], undefined);
  store.applyPaste({});
  assert.equal(store.getState().rounds[0].fields['sweep:900'].value, 1.4);
  assert.equal(store.canUndoPaste(), true);
  store.undoPaste();
  assert.deepEqual(store.getState().rounds[0].fields, {});
});

test('correction and a new round retain 0.60 → 5.94 V with the student note', () => {
  const { store } = qPointStore();
  store.lockBaseline(qpointCaptures());
  store.setReading('UB', 4.28);
  store.setReading('UC', .6);
  store.setReading('UE', 0);
  store.updateRound({ note: '复核分压网络后重新调节 RP1，复测下沿完整。' });
  const index = store.addRound();
  for (const [id, value] of [['UB', 2.58], ['UC', 7.86], ['UE', 1.92]]) store.setReading(id, value);
  store.updateRound({ note: '复核分压网络后重新调节 RP1，复测下沿完整。' });
  const qpoint = evaluateRound(store.schema, store.getState().rounds[1]);
  assert.ok(Math.abs(qpoint.find(item => item.id === 'UCE').field.value - 5.94) < 1e-12);
  const html = renderPrintHtml(store.schema, store.getState());
  assert.match(html, /0\.60 → 5\.94 V/);
  assert.match(html, /复核分压网络后重新调节 RP1/);
  assert.equal(index, 1);
});

test('store uses its own isolated key and snapshot explicitly distinguishes capture from report', () => {
  const seeded = new Map([
    ['bench-public-report-v1-02', 'unchanged'], ['modian-guided-02', 'unchanged'],
  ]);
  const { storage, store } = qPointStore(seeded);
  store.setReading('UB', 2.56, 'ok', qpointCaptures());
  assert.deepEqual([...storage.keys()].sort(), ['bench-field-compare-v1-02', 'bench-public-report-v1-02', 'modian-guided-02']);
  const loaded = createCompareStore('02', { storage: {
    getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value),
  } });
  const result = loaded.getResults(qpointCaptures());
  assert.equal(result.find(item => item.id === 'UB').reference.source, 'capture');
  assert.equal(result.find(item => item.id === 'UC').reference.value, 7.9);
  const reportStore = createCompareStore('02', { storage: null });
  reportStore.setReading('UC', 7.8, 'ok', { reportValues: { '0:17': '—' } });
  assert.equal(reportStore.getState().rounds[0].baseline.rows.UC, null);
  const reportReference = makeBaseline(reportStore.schema, { reportValues: { '0:17': '7.80' } }, { allowReport: true });
  assert.deepEqual(reportReference.rows.UC, { value: 7.8, source: 'report' });
});

test('JSON and CSV backups round-trip full independent experiment data', () => {
  const source = qPointStore();
  source.store.lockBaseline(qpointCaptures());
  source.store.setReading('UB', 4.28);
  source.store.updateRound({ condition: 'RP1 复核', note: '检查分压支路' });
  source.store.addRound();
  source.store.setReading('UB', 2.56);
  for (const kind of ['JSON', 'CSV']) {
    const target = createCompareStore('02', { storage: null });
    target.importBackup(kind === 'JSON' ? source.store.exportJSON() : source.store.exportCSV());
    assert.deepEqual(target.getState(), source.store.getState());
  }
  assert.throws(() => createCompareStore('09', { storage: null }).importBackup(source.store.exportJSON()), /同一实验/);
});

test('abnormal comparisons never produce NaN or Infinity and zero-reference percent is N/A', () => {
  assert.equal(numberFrom('未起振'), null);
  const store = createCompareStore('02', { storage: null });
  store.lockBaseline({ captures: { 'measure:10': [0.1, 0] } });
  store.setReading('Us', 100);
  store.setReading('UiR', 100);
  const item = evaluateRound(store.schema, store.getState().rounds[0]).find(row => row.id === 'Ri');
  assert.equal(item.field.status, 'pending');
  for (const row of evaluateRound(store.schema, store.getState().rounds[0])) {
    assert.ok(![row.delta, row.absolute, row.percent].some(value => !Number.isFinite(value) && value !== null));
  }
});

test('empty, abnormal, and missing-reference rows keep a null delta and print an em dash', () => {
  const store = createCompareStore('02', { storage: null });
  store.lockBaseline({ captures: { 'measure:0': [2.56] } });
  store.setReading('UB', '', 'pending');
  store.setReading('UC', 7.8);
  store.setReading('UE', null, 'ol');
  const results = evaluateRound(store.schema, store.getState().rounds[0]);
  assert.equal(results.find(item => item.id === 'UB').delta, null);
  assert.equal(results.find(item => item.id === 'UC').delta, null);
  assert.equal(results.find(item => item.id === 'UE').delta, null);
  const html = renderPrintHtml(store.schema, store.getState());
  assert.match(html, /<td>—<\/td>/);
  assert.doesNotMatch(html, /<td>0\.00<\/td>/);
});

test('diode OL readings match OL references as a normal result', () => {
  const store = createCompareStore('01', { storage: null });
  const snapshot = { captures: { 'device:0:2': ['OL'] } };
  store.lockBaseline(snapshot);
  store.setReading('diodeReverse', null, 'ol', snapshot);
  const diode = evaluateRound(store.schema, store.getState().rounds[0]).find(item => item.id === 'diodeReverse');
  assert.equal(diode.reference.value, 'OL');
  assert.equal(diode.delta, 0);
  assert.equal(diode.level, 'pass');
});

test('lab 01 merges Vpp, Vrms, and millivoltmeter consistency into one diagnosis', () => {
  const store = createCompareStore('01', { storage: null });
  store.lockBaseline({ captures: { 'signal:0': [1000, 1000, 2.26, .8, 1, .8] } });
  store.setReading('0:vpp', 2.26);
  store.setReading('0:vrms', .5);
  store.setReading('0:meter', .8);
  const cards = diagnoseRound(store.schema, evaluateRound(store.schema, store.getState().rounds[0]));
  assert.equal(cards.filter(card => card.table === 'signal').length, 1);
  assert.match(cards[0].advice, /探头倍率.*50Ω.*毫伏表量程/);
});

test('abnormal options are limited to the physical measurement type', () => {
  const byId = Object.fromEntries(['01', '02', '05', '08', '09'].flatMap(course =>
    getCompareSchema(course).tables.flatMap(table => table.rows)).map(item => [item.id, item]));
  assert.deepEqual(byId.diodeReverse.abnormalOptions, ['ol', 'cannot-measure']);
  assert.deepEqual(byId.UBQ1.abnormalOptions, ['ol', 'cannot-measure']);
  assert.deepEqual(byId['sweep:800'].abnormalOptions, ['no-osc', 'unstable', 'ol']);
  assert.deepEqual(byId.f0.abnormalOptions, ['no-osc', 'unstable', 'ol']);
  assert.equal(byId.UBQ1.abnormalOptions.includes('no-osc'), false);
});

test('lab 05 derives KCMR from diff and common-mode gain rows', () => {
  const store = createCompareStore('05', { storage: null });
  const captures = {
    'measure:7': [.8, .6, 1, .05], 'measure:8': [.01, .01, .005, 1],
    'measure:9': [.8, .6, .7, .05], 'measure:10': [.001, .001, .004, 1],
  };
  store.lockBaseline({ captures });
  for (const [id, value] of [['ui0', 50], ['uo_0', 1], ['uo1_0', .8], ['uo2_0', .6],
    ['ui1', 1000], ['uo_1', .005], ['uo1_1', .01], ['uo2_1', .01],
    ['ui2', 50], ['uo_2', .7], ['uo1_2', .8], ['uo2_2', .6],
    ['ui3', 1000], ['uo_3', .004], ['uo1_3', .001], ['uo2_3', .001]]) store.setReading(id, value);
  const results = evaluateRound(store.schema, store.getState().rounds[0]);
  assert.equal(results.find(item => item.id === 'kcmr_tail').field.value, 4000);
  assert.ok(Math.abs(results.find(item => item.id === 'kcmr_current').field.value - 3500) < 1e-9);
  store.setReading('UCQ1', 5);
  store.setReading('UCQ2', 8);
  const cards = diagnoseRound(store.schema, evaluateRound(store.schema, store.getState().rounds[0]));
  assert.match(cards.find(card => card.title.includes('不对称')).advice, /调零电位器 RP/);
});

test('lab 08 excludes all theoretical fields and diagnoses output saturation', () => {
  const schema = getCompareSchema('08');
  const editableKeys = schema.tables.flatMap(table => table.rows).map(item => item.key);
  for (let table = 0; table < 4; table++) for (let row = 0; row < 2; row++) for (let column = 0; column < 3; column++) {
    assert.equal(editableKeys.includes(`1:${table * 12 + row * 6 + column}`), false);
  }
  assert.deepEqual(editableKeys, Array.from({ length: 24 }, (_, index) =>
    `1:${Math.floor(index / 6) * 12 + Math.floor(index % 6 / 3) * 6 + index % 3 + 3}`));
  const store = createCompareStore('08', { storage: null });
  const captures = Object.fromEntries(Array.from({ length: 24 }, (_, index) => [`measure:${index}`, [index === 2 ? 2 : 1]]));
  store.lockBaseline({ captures });
  store.setReading('m2', 11.5);
  const cards = diagnoseRound(schema, evaluateRound(schema, store.getState().rounds[0]));
  assert.match(cards.find(card => card.title.includes('饱和')).advice, /±12 V/);
});

test('near-identical sweep readings render clean zero deltas and percentages', () => {
  const store = createCompareStore('09', { storage: null });
  store.lockBaseline({ captures: {
    'sweep:900': [900, 3, 1.16], 'sweep:1300': [1300, 3, .84],
  } });
  store.setReading('sweep:900', 1.1599999999999998);
  store.setReading('sweep:1300', 0.8399999999999999);
  const results = evaluateRound(store.schema, store.getState().rounds[0]);
  for (const id of ['sweep:900', 'sweep:1300']) {
    const item = results.find(result => result.id === id);
    assert.equal(item.delta, 0);
    assert.equal(item.percent, 0);
  }
  assert.equal(formatReading(-0), '0.00');
  assert.equal(formatSigned(-0, 1), '0.0');
  assert.equal(formatSigned(-2.22e-16), '0.00');
  assert.equal(formatSigned(4.96e-6, 2), '0.00');
  assert.equal(formatSigned(-4.96e-6, 2), '0.00');
  assert.equal(formatSigned(4.96e-4, 1), '0.0');
  assert.equal(formatSigned(0.01, 2), '+0.01');
  assert.equal(formatSigned(-0.01, 2), '−0.01');
  assert.equal(formatSigned(Infinity, 2), '—');
  assert.equal(formatSigned(NaN, 2), '—');
  assert.equal(formatReading(4.96e-6), '4.96e−6');
});

test('lab 00 tiny CH1 Vpp delta and relative percentage use fixed-width signed formatting', () => {
  const store = createCompareStore('00', { storage: null });
  store.lockBaseline({ captures: { 'intro:scope': [1000, 0.99999504] } });
  store.setReading('vpp', '1');
  const vpp = evaluateRound(store.schema, store.getState().rounds[0]).find(item => item.id === 'vpp');
  assert.equal(formatSigned(vpp.delta), '0.00');
  assert.equal(`${formatSigned(vpp.percent, 1)}%`, '0.0%');
});

test('print appendix includes printable semantic table, point gaps, safety and escaped notes', () => {
  const store = createCompareStore('09', { storage: null });
  store.lockBaseline({ captures: Object.fromEntries(SWEEP_FREQUENCIES.map(frequency =>
    [`sweep:${frequency}`, [frequency, 3, 1 - Math.abs(frequency - 1000) / 1000, 0]])) });
  store.setReading('sweep:900', 0.8);
  store.setReading('sweep:1100', '', 'no-osc');
  store.updateRound({ note: '排查 <反馈> 环路' });
  const output = renderPrintHtml(store.schema, store.getState());
  assert.match(output, /<!doctype html>/i);
  assert.match(output, /@page\{size:A4/);
  assert.match(output, /table/);
  assert.match(output, /data:image|<svg[^>]*viewBox="0 0 760 140"/);
  assert.match(output, /break-before:page/);
  assert.match(output, /排查 &lt;反馈&gt; 环路/);
  assert.doesNotMatch(output, /张三|请输入姓名/);
  const svg = renderSweepSvg(evaluateRound(store.schema, store.getState().rounds[0]));
  assert.equal((svg.match(/NaN|Infinity/g) ?? []).length, 0);
  assert.deepEqual(store.getState().rounds[0].fields['sweep:1100'], { status: 'no-osc', value: null });
});
