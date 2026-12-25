import type {
  CourseId,
  CourseProgress,
  CourseSpec,
  ReportCell,
  ScoreItem,
  ScoreResult,
} from './types';
import { withinTolerance } from './_helpers';
import spec01 from './01';
import spec02 from './02';
import spec05 from './05';
import spec08 from './08';
import spec09 from './09';

const COURSES: Record<CourseId, CourseSpec> = {
  '01': spec01,
  '02': spec02,
  '05': spec05,
  '08': spec08,
  '09': spec09,
};

/** 通过课程 ID 获取 CourseSpec；未知 ID 抛错（不静默回退）。 */
export function getCourse(id: CourseId): CourseSpec {
  const spec = COURSES[id];
  if (!spec) throw new Error(`未知课程 ID：${String(id)}`);
  return spec;
}

/** 全部课程（封面选课用） */
export function listCourses(): CourseSpec[] {
  return [spec01, spec02, spec05, spec08, spec09];
}

export interface ScoredCell {
  key: string;
  label: string;
  cell: Extract<ReportCell, { input: string }>;
}

/** 收集报告模型中所有可填输入格（含表格/行列标签） */
export function collectInputCells(spec: CourseSpec): ScoredCell[] {
  const cells: ScoredCell[] = [];
  for (const table of spec.report.tables) {
    for (const row of table.rows) {
      row.cells.forEach((cell, colIndex) => {
        if ('input' in cell) {
          const column = table.columns[colIndex] ?? `列 ${colIndex + 1}`;
          cells.push({
            key: cell.key,
            label: `${table.title} · ${row.label} · ${column}`,
            cell,
          });
        }
      });
    }
  }
  return cells;
}

/**
 * 报告草稿持久化键（规范键 = 语义 cell.key）。
 * - 01 特殊：另有 guideFields 反向映射（语义 key → report-2 的 `page:field`），见 fieldRefMap；
 * - 02–09：模型输入格按表格/行/列顺序与 SVG 字段顺序位置对齐，阅读器据此写语义键。
 */
export function reportValueKey(_courseId: CourseId, cell: ReportCell): string {
  return 'input' in cell ? cell.key : '';
}

/** 语义 key → 报告页字段引用（`{ page, field }`；page 为报告页下标，field 为该页 SVG 字段下标） */
export function fieldRefMap(spec: CourseSpec): Map<string, { page: number; field: number }> {
  const map = new Map<string, { page: number; field: number }>();
  const guideFields = spec.report.guideFields ?? {};

  // 位置兜底：按表/行/列顺序，字段序号从 0 起；显式 guideFields 随后覆盖。
  let field = 0;
  for (const table of spec.report.tables) {
    for (const row of table.rows) {
      for (const cell of row.cells) {
        if ('input' in cell) {
          map.set(cell.key, { page: 0, field });
          field += 1;
        }
      }
    }
  }

  // 显式 guideFields 覆盖：
  //  - `cell:<语义键>`：直接按语义 cell.key 映射到报告页（页下标由条目给出，01/09 静态格为页 1）；
  //  - `g/r/c`：表 g、行 r、列 c 定位到模型输入格（01 旧字段下标）。
  for (const [key, fieldIndex] of Object.entries(guideFields)) {
    if (key.startsWith('cell:')) {
      map.set(key.slice(5), { page: 1, field: fieldIndex });
      continue;
    }
    const parts = key.split('/').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) continue;
    const [g, r, c] = parts;
    const cell = spec.report.tables[g]?.rows[r]?.cells[c];
    if (cell && 'input' in cell && typeof cell.key === 'string') {
      map.set(cell.key, { page: 1, field: fieldIndex });
    }
  }
  return map;
}

/** 宽松数值解析：去首尾空白、全角数字/小数点/负号归一，提取前导数值（容忍尾随单位）；无法解析返回 null */
function parseNumeric(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  let s = String(raw).trim();
  if (!s) return null;
  s = s
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/．/g, '.')
    .replace(/－/g, '-');
  const m = s.match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}

/** 判定单个输入格是否通过（reportValues 供 vbe 组合门取配对测点） */
function judgeCell(
  cell: ScoredCell['cell'],
  raw: string | number | null | undefined,
  reportValues?: Record<string, string | number | null>,
): {
  ok: boolean;
  detail?: string;
} {
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return { ok: false, detail: '未填写' };
  }
  if (cell.input === 'text') {
    return { ok: true };
  }
  const value = parseNumeric(raw);
  if (value === null) return { ok: false, detail: '不是有效数值' };
  const t = cell.tolerance;
  if (!t) return { ok: true };
  if (t.gate === 'rail') {
    if (value > 0.05 && value < 11.5) {
      return { ok: true, detail: '不顶轨（0.05–11.5 V）' };
    }
    return { ok: false, detail: `数值 ${value} 顶轨或近零，应在 0.05–11.5 V 之间` };
  }
  if (t.gate === 'vbe') {
    const pairRaw = t.pair ? reportValues?.[t.pair] : undefined;
    const pairVal = parseNumeric(pairRaw);
    if (pairVal === null) return { ok: false, detail: '配对测点未填写，无法计算 VBE' };
    const vbe = t.role === 'b' ? value - pairVal : pairVal - value;
    if (vbe >= 0.55 && vbe <= 0.75) {
      return { ok: true, detail: `VBE≈${vbe.toFixed(3)} V（0.55–0.75）` };
    }
    return { ok: false, detail: `VBE≈${vbe.toFixed(3)} V，不在 0.55–0.75 V 区间` };
  }
  if (t.min !== undefined || t.max !== undefined) {
    const low = t.min ?? -Infinity;
    const high = t.max ?? Infinity;
    if (value >= low && value <= high) {
      return { ok: true, detail: `合格区间 ${low}–${high}` };
    }
    return { ok: false, detail: `数值 ${value} 不在合格区间 ${low}–${high}` };
  }
  if (t.abs !== undefined) {
    if (Math.abs(value - t.ref) <= t.abs) {
      return { ok: true, detail: `参考 ${t.ref}，绝对误差 ±${t.abs}` };
    }
    return { ok: false, detail: `数值 ${value} 超出参考 ${t.ref} 的绝对误差 ±${t.abs}` };
  }
  if (withinTolerance(value, t.ref, t.rel)) {
    return { ok: true, detail: `参考 ${t.ref}，容差 ±${Math.round(t.rel * 100)}%` };
  }
  return {
    ok: false,
    detail: `数值 ${value} 超出参考 ${t.ref} 的容差范围`,
  };
}

/** 提交达标比例阈值：≥70% 判为通过 */
export const PASS_THRESHOLD = 0.7;

/** 草稿取值：先按语义 cell.key 取；缺失时回退 01 的 `page:field` 反向映射键。 */
function lookupValue(
  reportValues: Record<string, string | number | null> | undefined,
  scored: ScoredCell,
  refs: Map<string, { page: number; field: number }>,
): string | number | null | undefined {
  if (!reportValues) return undefined;
  const direct = reportValues[scored.key];
  if (direct !== undefined) return direct;
  const ref = refs.get(scored.key);
  if (ref) return reportValues[`${ref.page}:${ref.field}`];
  return undefined;
}

/**
 * 按课程报告提交评分。
 * - 数值格：按 tolerance 容差比对；
 * - 文本格：仅要求非空；
 * - 空提交：全部项不通过，passed=false；
 * - 草稿键同时接受语义 cell.key 与 `page:field`（01 guideFields 映射）。
 */
export function scoreSubmission(courseId: CourseId, progress: CourseProgress): ScoreResult {
  const spec = getCourse(courseId);
  const cells = collectInputCells(spec);
  const refs = fieldRefMap(spec);
  const items: ScoreItem[] = cells.map((scored) => {
    const raw = lookupValue(progress.reportValues, scored, refs);
    const { ok, detail } = judgeCell(scored.cell, raw, progress.reportValues);
    return {
      id: scored.key,
      label: scored.label,
      ok,
      score: ok ? 1 : 0,
      detail,
    };
  });
  const max = items.length;
  const total = items.filter((i) => i.ok).length;
  const passed = max > 0 && total / max >= PASS_THRESHOLD;
  return { total, max, passed, items };
}

export * from './types';
