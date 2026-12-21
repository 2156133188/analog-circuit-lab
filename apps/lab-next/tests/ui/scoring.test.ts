import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCourse, scoreSubmission, collectInputCells, fieldRefMap, PASS_THRESHOLD } from '../../src/course/index';
import type { CourseId, CourseProgress } from '../../src/course/types';

const COURSE_IDS: CourseId[] = ['01', '02', '05', '08', '09'];

/** 按容差填入标准答案（文本格填非空值；组合门填合格区间内代表值） */
function fullMarks(id: CourseId): CourseProgress {
  const spec = getCourse(id);
  const reportValues: Record<string, string | number> = {};
  for (const cell of collectInputCells(spec)) {
    const t = cell.cell.tolerance;
    if (cell.cell.input === 'number' && t) {
      if (t.gate === 'rail') {
        reportValues[cell.key] = 6.0;
      } else if (t.gate === 'vbe') {
        // B≈2.1、E≈1.45 → VBE≈0.65，落在 [0.55,0.75]
        reportValues[cell.key] = t.role === 'b' ? 2.1 : 1.45;
      } else {
        reportValues[cell.key] = t.ref;
      }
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
    // 把一半数值格改成明显超差的值；组合门（vbe/rail）按区间/配对判定，不参与相对容差错值统计
    const numericCells = cells.filter(
      (c) => c.cell.input === 'number' && c.cell.tolerance && !c.cell.tolerance.gate,
    );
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

test('02 RC/RL 四档：增益 rel 0.15 判分，Ui/Uo 仅披露文本格', () => {
  const spec = getCourse('02');
  const cells = collectInputCells(spec);
  const gainIds = ['2.4/2.4', '2.4/5.1', '1.2/5.1', '1.2/2.4'];
  for (const id of gainIds) {
    const gainCell = cells.find((c) => c.key === `rc_gain_${id}`);
    const inCell = cells.find((c) => c.key === `rc_in_${id}`);
    const outCell = cells.find((c) => c.key === `rc_out_${id}`);
    assert.ok(gainCell && inCell && outCell, `缺少四档格：${id}`);
    assert.equal(gainCell.cell.input, 'number');
    assert.equal(inCell.cell.input, 'text');
    assert.equal(outCell.cell.input, 'text');
    const ref = gainCell.cell.tolerance!.ref;
    // 容差内 5% 通过
    const ok = scoreSubmission('02', { reportValues: { [gainCell.key]: ref * 0.95 } });
    assert.ok(ok.items.find((i) => i.id === gainCell.key)!.ok, `容差内应通过：${id}`);
    // 超差 30% 失败
    const bad = scoreSubmission('02', { reportValues: { [gainCell.key]: ref * 0.7 } });
    assert.ok(!bad.items.find((i) => i.id === gainCell.key)!.ok, `超差应失败：${id}`);
    // 空值失败
    const empty = scoreSubmission('02', { reportValues: { [gainCell.key]: '' } });
    assert.ok(!empty.items.find((i) => i.id === gainCell.key)!.ok, `空值应失败：${id}`);
  }
});

test('09 静态六格：VBE∈[0.55,0.75] + 不顶轨门，配对缺失/顶轨/VBE 越界失败，不判对地绝对值', () => {
  const spec = getCourse('09');
  const cells = collectInputCells(spec);
  const byKey = (k: string) => cells.find((c) => c.key === k)!;
  // 模型披露值（B2 节点实物对应待核对，仅作为门判输入，不设对地绝对黄金）
  const good: Record<string, number> = {
    q_B1: 2.135, q_C1: 7.224, q_E1: 1.481,
    q_B2: 1.410, q_C2: 4.437, q_E2: 0.750,
  };
  let res = scoreSubmission('09', { reportValues: good });
  for (const k of Object.keys(good)) {
    assert.ok(res.items.find((i) => i.id === k)!.ok, `应通过：${k}`);
  }
  // 近零 / 顶轨失败
  const railBad = scoreSubmission('09', { reportValues: { ...good, q_C1: 0.02, q_C2: 12.0 } });
  assert.ok(!railBad.items.find((i) => i.id === 'q_C1')!.ok, 'C1 近零应失败');
  assert.ok(!railBad.items.find((i) => i.id === 'q_C2')!.ok, 'C2 顶轨应失败');
  // VBE 越界失败：抬高 B1 使 VBE=B1−E1>0.75
  const vbeBad = scoreSubmission('09', { reportValues: { ...good, q_B1: 3.0 } });
  assert.ok(!vbeBad.items.find((i) => i.id === 'q_B1')!.ok, 'VBE 越界应失败');
  // 配对 E1 未填 → B1 失败并提示配对测点
  const { q_E1: _e1, ...missingPair } = good;
  const pairMiss = scoreSubmission('09', { reportValues: missingPair });
  assert.ok(!pairMiss.items.find((i) => i.id === 'q_B1')!.ok, '配对缺失应失败');
  assert.match(pairMiss.items.find((i) => i.id === 'q_B1')!.detail ?? '', /配对/);
});

test('09 反馈六格模型参考值可判分通过（Ui/Uo/Uf/RF+RP/AuF/F）', () => {
  const spec = getCourse('09');
  const cells = collectInputCells(spec);
  const expect: Record<string, number> = {
    fb_ui: 0.5000, fb_uo: 2.7454, fb_uf: 0.4990, fb_rfp: 6000, fb_auf: 5.49, fb_f: 0.1667,
  };
  for (const [k, model] of Object.entries(expect)) {
    const cell = cells.find((c) => c.key === k);
    assert.ok(cell, `缺少反馈格：${k}`);
    const res = scoreSubmission('09', { reportValues: { [k]: model } });
    assert.ok(res.items.find((i) => i.id === k)!.ok, `模型值应通过：${k}`);
  }
});

test('未知课程 ID 抛错，不静默回退', () => {
  assert.throws(() => scoreSubmission('99' as CourseId, { reportValues: {} }));
});
