import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCourse, scoreSubmission, collectInputCells, fieldRefMap, PASS_THRESHOLD } from '../../src/course/index';
import type { CourseId, CourseProgress } from '../../src/course/types';

const COURSE_IDS: CourseId[] = ['01', '02', '05', '08', '09'];

/** 按容差填入标准答案（文本格填非空值） */
function fullMarks(id: CourseId): CourseProgress {
  const spec = getCourse(id);
  const reportValues: Record<string, string | number> = {};
  for (const cell of collectInputCells(spec)) {
    if (cell.cell.input === 'number' && cell.cell.tolerance) {
      reportValues[cell.key] = cell.cell.tolerance.ref;
    } else {
      reportValues[cell.key] = '已填';
    }
  }
  return { reportValues };
}

test('空提交：全部项不通过，passed=false', () => {
  for (const id of COURSE_IDS) {
    const result = scoreSubmission(id, { reportValues: {} });
    assert.equal(result.total, 0);
    assert.equal(result.passed, false);
    assert.equal(result.items.length, collectInputCells(getCourse(id)).length);
    assert.ok(result.items.every((i) => !i.ok));
  }
});

test('全对提交：通过，total=max', () => {
  for (const id of COURSE_IDS) {
    const result = scoreSubmission(id, fullMarks(id));
    assert.equal(result.total, result.max);
    assert.equal(result.passed, true);
    assert.ok(result.items.every((i) => i.ok));
  }
});

test('01 草稿按 page:field 键存储也可正确评分（guideFields 反向映射）', () => {
  const spec = getCourse('01');
  const refs = fieldRefMap(spec);
  const reportValues: Record<string, string | number> = {};
  for (const cell of collectInputCells(spec)) {
    const ref = refs.get(cell.key);
    assert.ok(ref, `缺少字段引用：${cell.key}`);
    reportValues[`${ref.page}:${ref.field}`] =
      cell.cell.input === 'number' && cell.cell.tolerance ? cell.cell.tolerance.ref : '已填';
  }
  const result = scoreSubmission('01', { reportValues });
  assert.equal(result.total, result.max);
  assert.equal(result.passed, true);
  assert.ok(result.items.every((i) => i.ok));
});

test('部分对错：按 70% 阈值判定，错项给出原因', () => {
  for (const id of COURSE_IDS) {
    const spec = getCourse(id);
    const cells = collectInputCells(spec);
    const progress = fullMarks(id);
    // 把一半数值格改成明显超差的值
    const numericCells = cells.filter((c) => c.cell.input === 'number' && c.cell.tolerance);
    const wrongKeys = new Set(numericCells.slice(0, Math.ceil(numericCells.length / 2)).map((c) => c.key));
    for (const key of wrongKeys) progress.reportValues[key] = 99999;

    const result = scoreSubmission(id, progress);
    const expectedOk = cells.length - wrongKeys.size;
    assert.equal(result.total, expectedOk);
    const ratio = expectedOk / cells.length;
    assert.equal(result.passed, ratio >= PASS_THRESHOLD);
    for (const item of result.items) {
      if (wrongKeys.has(item.id)) {
        assert.ok(!item.ok);
        assert.ok(item.detail && item.detail.includes('超出参考'));
      } else {
        assert.ok(item.ok);
      }
    }
  }
});

test('数值格无法解析 / 文本格留空判为不通过', () => {
  const spec = getCourse('02');
  const cells = collectInputCells(spec);
  const numberCell = cells.find((c) => c.cell.input === 'number');
  const textCell = cells.find((c) => c.cell.input === 'text');
  assert.ok(numberCell && textCell);

  const garbage = scoreSubmission('02', {
    reportValues: { [numberCell.key]: 'abc', [textCell.key]: '' },
  });
  const byKey = new Map(garbage.items.map((i) => [i.id, i]));
  assert.equal(byKey.get(numberCell.key)?.ok, false);
  assert.match(byKey.get(numberCell.key)?.detail ?? '', /有效数值/);
  assert.equal(byKey.get(textCell.key)?.ok, false);
  assert.match(byKey.get(textCell.key)?.detail ?? '', /未填写/);
  assert.equal(garbage.passed, false);
});

test('数值格宽松解析：全角数字/尾随单位/空格/科学计数可判分，非法值仍不通过', () => {
  const spec = getCourse('05');
  const cells = collectInputCells(spec);
  const cell = cells.find((c) => c.key === 'q_C1')!;
  const ref = 6.395;
  const okValues = [
    ` ${ref} `,
    `${ref} V`,
    ref.toExponential(2),
    '６．４', // 全角数字 + 全角小数点
  ];
  for (const v of okValues) {
    const result = scoreSubmission('05', { reportValues: { [cell.key]: v } });
    const item = result.items.find((i) => i.id === cell.key)!;
    assert.ok(item.ok, `应通过：${v}`);
  }
  const bad = scoreSubmission('05', { reportValues: { [cell.key]: 'abc' } });
  assert.equal(bad.items.find((i) => i.id === cell.key)!.ok, false);
});

test('未知课程 ID 抛错，不静默回退', () => {
  assert.throws(() => scoreSubmission('99' as CourseId, { reportValues: {} }));
});
