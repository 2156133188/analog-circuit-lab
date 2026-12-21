import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftKey, serializeDraft, parseDraft } from '../../src/ui/report-reader';
import { getCourse, scoreSubmission, collectInputCells } from '../../src/course/index';

test('草稿键名符合状态持久化约定', () => {
  assert.equal(draftKey('01'), 'lab-next:v1:report:01');
  assert.equal(draftKey('09'), 'lab-next:v1:report:09');
});

test('报告草稿序列化 / 反序列化 round-trip 保持数据', () => {
  const draft: Record<string, unknown> = {
    '0:0': '张三',
    '0:1': '20260001',
    '1:3': '1000',
    '1:4': '1.414',
    // 绘图区笔画：数组的数组
    '0:2': [
      ['10,20', '30,40', '50,60'],
      ['5,5', '9,9'],
    ],
    '1:7': null,
  };
  const restored = parseDraft(serializeDraft(draft));
  assert.deepEqual(restored, draft);
  assert.deepEqual(restored['0:2'], draft['0:2']);
});

test('损坏的草稿字符串回退为空对象，不抛错', () => {
  assert.deepEqual(parseDraft(''), {});
  assert.deepEqual(parseDraft('{这不是合法JSON'), {});
  assert.deepEqual(parseDraft('[]'), {});
});

test('课程报告值可整体提交评分并回读', () => {
  const spec = getCourse('08');
  const cells = collectInputCells(spec);
  const reportValues: Record<string, string | number> = {};
  for (const cell of cells) {
    reportValues[cell.key] = cell.cell.input === 'number' && cell.cell.tolerance
      ? cell.cell.tolerance.ref
      : '已填';
  }
  // 序列化后再解析，模拟 localStorage 落盘后重启
  const restored = parseDraft(serializeDraft(reportValues)) as Record<string, string | number>;
  for (const cell of cells) assert.ok(cell.key in restored);

  const result = scoreSubmission('08', { reportValues: restored });
  assert.equal(result.total, result.max);
  assert.equal(result.passed, true);
});
