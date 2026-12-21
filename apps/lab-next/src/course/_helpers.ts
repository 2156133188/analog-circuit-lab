import type {
  CourseDocuments,
  CourseId,
  GuideContext,
  ReportCell,
} from './types';

/** 文档静态资源路径（相对 public/assets/） */
export function docUrls(id: CourseId): CourseDocuments {
  return {
    indexUrl: `assets/docs/${id}/index.json`,
    handoutUrl: `assets/docs/${id}/handout-reflow.html`,
    reportPrintUrl: `assets/docs/${id}/report-print.html`,
    reportPages: [`assets/docs/${id}/report-1.svg`, `assets/docs/${id}/report-2.svg`],
  };
}

/** 数值输入格：ref 为标准答案参考值，rel 为相对容差；extra 可带区间 min/max 或绝对误差 abs */
export function num(
  key: string,
  ref: number,
  rel: number,
  unit?: string,
  note?: string,
  extra?: { min?: number; max?: number; abs?: number },
): ReportCell {
  return { input: 'number', key, unit, ref, tolerance: { ref, rel, ...(extra ?? {}) }, note };
}

/** 区间判定格：min ≤ 读数 ≤ max；ref 取区间中值仅作展示参考 */
export function band(
  key: string,
  min: number,
  max: number,
  unit?: string,
  note?: string,
): ReportCell {
  return { input: 'number', key, unit, ref: (min + max) / 2, tolerance: { ref: (min + max) / 2, rel: 0, min, max }, note };
}

/** 文本输入格：仅要求非空，不做数值比对 */
export function text(key: string): ReportCell {
  return { input: 'text', key, tolerance: null };
}

/** 固定（不可填）文本格 */
export function fixed(label: string): ReportCell {
  return { fixed: label };
}

/** 安全读取嵌套状态字段 */
export function getState(ctx: GuideContext, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[part];
    return undefined;
  }, ctx.state);
}

/** 报告某格是否已填写（非空字符串/有限数） */
export function reportFilled(ctx: GuideContext, key: string): boolean {
  const v = ctx.report[key];
  if (v === null || v === undefined) return false;
  if (typeof v === 'number') return Number.isFinite(v);
  return String(v).trim().length > 0;
}

/** 数值比对：绝对误差或相对误差任一满足即通过 */
export function withinTolerance(value: number, ref: number, rel: number): boolean {
  if (!Number.isFinite(value) || !Number.isFinite(ref)) return false;
  const abs = Math.abs(value - ref);
  return abs <= Math.max(0.001, rel * Math.abs(ref));
}
