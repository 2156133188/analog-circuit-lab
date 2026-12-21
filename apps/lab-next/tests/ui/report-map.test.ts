/**
 * report-map.test.ts — 报告 32 格字段映射一致性（L7-028 类问题静态回归）。
 *
 * 校验：
 * - 每课所有可填输入格都能在 fieldRefMap 中找到 `{page, field}` 引用；
 * - 引用下标为非负整数；同一 `page:field` 不被两个不同输入格占用（映射冲突）；
 * - 01 guideFields 反向映射覆盖全部输入格，不存在「报告格有值但评分取不到」的悬空引用。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listCourses, collectInputCells, fieldRefMap } from '../../src/course/index';

const COURSE_IDS = ['01', '02', '05', '08', '09'] as const;

test('每课输入格字段映射齐全且无冲突', () => {
  const specs = listCourses();
  assert.equal(specs.length, COURSE_IDS.length);

  for (const spec of specs) {
    const cells = collectInputCells(spec);
    const refs = fieldRefMap(spec);
    const reverse = new Map<string, string>();

    for (const cell of cells) {
      const ref = refs.get(cell.key);
      assert.ok(ref, `课程 ${spec.meta.id} 输入格 ${cell.key} 缺字段映射`);
      assert.ok(Number.isInteger(ref.page) && ref.page >= 0, `课程 ${spec.meta.id} ${cell.key} page 非法：${ref.page}`);
      assert.ok(Number.isInteger(ref.field) && ref.field >= 0, `课程 ${spec.meta.id} ${cell.key} field 非法：${ref.field}`);

      const raw = `${ref.page}:${ref.field}`;
      const prior = reverse.get(raw);
      assert.ok(!prior || prior === cell.key, `课程 ${spec.meta.id} 字段 ${raw} 被 ${prior} 与 ${cell.key} 冲突占用`);
      reverse.set(raw, cell.key);
    }
  }
});

test('01 guideFields 反向映射覆盖全部输入格', () => {
  const spec = listCourses().find((s) => s.meta.id === '01')!;
  const cells = collectInputCells(spec);
  const refs = fieldRefMap(spec);
  assert.ok(cells.length > 0, '01 报告应有输入格');
  for (const cell of cells) {
    assert.ok(refs.has(cell.key), `01 输入格 ${cell.key} 未被 guideFields 映射`);
  }
});

test('映射引用数与输入格数一致（无多余/悬空引用）', () => {
  for (const spec of listCourses()) {
    const cells = collectInputCells(spec);
    const refs = fieldRefMap(spec);
    assert.equal(refs.size, cells.length, `课程 ${spec.meta.id} 映射数 ${refs.size} ≠ 输入格数 ${cells.length}`);
  }
});
