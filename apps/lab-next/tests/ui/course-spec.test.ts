import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getCourse, listCourses, collectInputCells, reportValueKey, fieldRefMap } from '../../src/course/index';
import type { CourseId, CourseSpec, ReportCell } from '../../src/course/types';

const COURSE_IDS: CourseId[] = ['01', '02', '05', '08', '09'];

interface IndexField { label?: string; box: number[]; sketch?: boolean; multiline?: boolean }
interface IndexPage { file: string; width: number; height: number; fields: IndexField[] }
interface IndexManifest { report: IndexPage[]; guideFields?: Record<string, number> }

function docPath(id: CourseId, file: string): string {
  return path.join(process.cwd(), 'apps', 'lab-next', 'public', 'assets', 'docs', id, file);
}

function loadManifest(id: CourseId): IndexManifest {
  return JSON.parse(readFileSync(docPath(id, 'index.json'), 'utf8')) as IndexManifest;
}

function isInput(cell: ReportCell): cell is Extract<ReportCell, { input: string }> {
  return 'input' in cell;
}

/** guideFields 键 → 语义 cell.key：cell:<key> 直取；g/r/c 定位到模型输入格取其 key。 */
function resolveGuideSemantic(spec: CourseSpec, key: string): string | undefined {
  if (key.startsWith('cell:')) return key.slice(5);
  const parts = key.split('/').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) return undefined;
  const [g, r, c] = parts;
  const cell = spec.report.tables[g]?.rows[r]?.cells[c];
  return cell && 'input' in cell && typeof cell.key === 'string' ? cell.key : undefined;
}

test('五课都已注册，ID 与契约一致', () => {
  const courses = listCourses();
  assert.equal(courses.length, 5);
  assert.deepEqual(courses.map((c) => c.meta.id).sort(), [...COURSE_IDS]);
});

for (const id of COURSE_IDS) {
  const spec = getCourse(id);
  const manifest = loadManifest(id);

  test(`课程 ${id}：meta / tasks / documents 字段完整`, () => {
    const m = spec.meta;
    assert.equal(m.id, id);
    assert.ok(m.title.length > 0);
    assert.ok(m.titleShort.length > 0);
    assert.ok(m.subtitle.length > 0);
    assert.ok(m.objectives.length >= 2);
    assert.ok(m.instruments.length >= 3);
    assert.ok(spec.tasks.length >= 2);
    for (const task of spec.tasks) {
      assert.ok(task.id);
      assert.ok(task.text.length > 0);
    }
    const d = spec.documents;
    assert.equal(d.indexUrl, `assets/docs/${id}/index.json`);
    assert.equal(d.handoutUrl, `assets/docs/${id}/handout-digital.html`);
    assert.equal(d.reportPrintUrl, `assets/docs/${id}/report-print.html`);
    assert.deepEqual(d.reportPages, [`assets/docs/${id}/report-1.svg`, `assets/docs/${id}/report-2.svg`]);
    // 清单内报告页文件真实存在
    for (const page of manifest.report) {
      assert.ok(readFileSync(docPath(id, page.file), 'utf8').includes('<svg'));
    }
  });

  test(`课程 ${id}：guide 步骤含 title/instruction/why，目标与谓词齐备`, () => {
    assert.ok(spec.guide.length >= 5);
    const ids = new Set<string>();
    for (const step of spec.guide) {
      assert.ok(step.id);
      assert.ok(!ids.has(step.id), `步骤 ID 重复：${step.id}`);
      ids.add(step.id);
      assert.ok(step.title.length > 0);
      assert.ok(step.instruction.length > 0);
      assert.ok(step.why.length > 0);
      assert.equal(typeof step.done, 'function');
    }
  });

  test(`课程 ${id}：autoDemo 步骤含 narration 与 apply 草稿变更`, () => {
    assert.ok(spec.autoDemo.length >= 3);
    for (const demo of spec.autoDemo) {
      assert.ok(demo.id);
      assert.ok(demo.title.length > 0);
      assert.ok(demo.narration.length > 0);
      assert.equal(typeof demo.apply, 'function');
      const draft: Record<string, unknown> = {};
      demo.apply(draft);
      assert.ok(Object.keys(draft).length >= 1 || demo.waitMs !== undefined);
    }
  });

  test(`课程 ${id}：报告表格输入格 key 唯一、数值格容差齐备`, () => {
    const cells = collectInputCells(spec);
    assert.ok(cells.length >= 4);
    const keys = new Set<string>();
    for (const cell of cells) {
      assert.ok(cell.key, '输入格缺少 key');
      assert.ok(!keys.has(cell.key), `报告 key 重复：${cell.key}`);
      keys.add(cell.key);
      if (cell.cell.input === 'number') {
        assert.ok(cell.cell.tolerance, '数值格必须声明容差（可为 null 的文本格除外）');
      }
    }
    // 模型格与 SVG 填写框的逐格框位对位，属云端 E2E 截图走查范围（T5-UI-11）；
    // 本地只校验 key 唯一与判据齐备，不做模型格数 ≤ SVG 框数 的强断言。
  });

  test(`课程 ${id}：guideFields 映射目标在 SVG 字段范围内`, () => {
    const refs = fieldRefMap(spec);
    const guideFields = spec.report.guideFields ?? {};
    // 01 沿用旧 g/r/c 规则；09 为 cell:<语义键>。映射页/下标统一经 fieldRefMap 解析，
    // 再与对应报告页 SVG 字段数核对（逐格框位对位仍待云端 E2E 走查 T5-UI-11）。
    for (const [key, fieldIndex] of Object.entries(guideFields)) {
      const semantic = resolveGuideSemantic(spec, key);
      assert.ok(semantic, `guideFields 无法解析：${key}`);
      const ref = refs.get(semantic);
      assert.ok(ref, `guideFields 缺少字段引用：${key}`);
      const pageMeta = manifest.report[ref.page];
      assert.ok(pageMeta, `guideFields 页 ${ref.page} 不存在`);
      assert.ok(Number.isInteger(fieldIndex) && fieldIndex >= 0, `字段下标非法：${fieldIndex}`);
      assert.ok(fieldIndex < pageMeta.fields.length, `字段下标 ${fieldIndex} 超出第 ${ref.page} 页字段数 ${pageMeta.fields.length}（键 ${key}）`);
    }
  });

  test(`课程 ${id}：reportValueKey 与 fieldRefMap 键映射合法`, () => {
    const refs = fieldRefMap(spec);
    const cells = collectInputCells(spec);
    assert.ok(refs.size === cells.length, `字段引用数 ${refs.size} ≠ 输入格数 ${cells.length}`);
    const explicit = new Set(
      Object.keys(spec.report.guideFields ?? {})
        .map((k) => resolveGuideSemantic(spec, k))
        .filter((v): v is string => Boolean(v)),
    );
    const usedBoxes = new Map<string, string>();
    for (const scored of cells) {
      assert.equal(reportValueKey(id, scored.cell), scored.key);
      const ref = refs.get(scored.key);
      assert.ok(ref, `缺少字段引用：${scored.key}`);
      const boxKey = `${ref.page}:${ref.field}`;
      assert.ok(!usedBoxes.has(boxKey), `字段框 ${boxKey} 被多个格共用：${usedBoxes.get(boxKey)}、${scored.key}`);
      usedBoxes.set(boxKey, scored.key);
      if (explicit.has(scored.key)) {
        // 显式映射：page/field 必须落在对应 SVG 字段范围内
        const pageMeta = manifest.report[ref.page];
        assert.ok(pageMeta, `字段页 ${ref.page} 不存在（${scored.key}）`);
        assert.ok(ref.field >= 0 && ref.field < pageMeta.fields.length, `字段 ${ref.field} 越界（${scored.key}）`);
      } else {
        // 位置映射：阅读器按报告页字段顺序对齐；逐格框位最终以云端 E2E 走查为准（T5-UI-11）
        assert.equal(ref.page, 0);
        assert.ok(ref.field >= 0 && ref.field < cells.length, `位置字段 ${ref.field} 越界（${scored.key}）`);
      }
    }
  });
}

test('08 课程包含芯片查看/夹持/对准/入座压紧引导步骤', () => {
  const spec: CourseSpec = getCourse('08');
  const kinds = spec.guide.map((s) => s.target?.kind);
  assert.ok(kinds.includes('chip'));
  assert.ok(kinds.includes('seat'));
  const titles = spec.guide.map((s) => s.title).join(' ');
  for (const word of ['丝印', '夹', '对准', '压紧']) {
    assert.ok(titles.includes(word), `缺少芯片步骤关键词：${word}`);
  }
});
