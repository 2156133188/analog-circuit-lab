import type {
  CourseDocuments,
  CourseId,
  EndpointRef,
  GuideContext,
  LabSnapshot,
  ReportCell,
} from './types';

/** 空快照默认值：面板关闭、无导线、芯片空座、sim 未仿真；供 ctx 初始 / 降级使用。 */
export function emptyLabSnapshot(): LabSnapshot {
  return {
    psu: { posOn: false, negOn: false, posVoltage: null, negVoltage: null },
    afg: { on: false, outputOn: false, freqHz: null, vpp: null, offset: null },
    leads: { ch1Tip: null, ch1Gnd: null, ch2Tip: null, ch2Gnd: null, dmmRed: null, dmmBlack: null, all: [] },
    trainer: { switches: {} },
    chip: { phase: 'tray', state: null, seatId: 'UQ', chipId: null, rotationDeg: 0 },
    sim: null,
  };
}

/** 文档静态资源路径（相对 public/assets/） */
export function docUrls(id: CourseId): CourseDocuments {
  return {
    indexUrl: `assets/docs/${id}/index.json`,
    handoutUrl: `assets/docs/${id}/handout-digital.html`,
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

/** VBE 压降门格：B 配 E、E 配 B；判 VBE=B−E ∈ [0.55,0.75]，不判对地绝对值（待 B2 实物标定） */
export function gateVbe(key: string, pair: string, role: 'b' | 'e', unit: string, note: string): ReportCell {
  return { input: 'number', key, unit, ref: 0, tolerance: { ref: 0, rel: 0, gate: 'vbe', pair, role }, note };
}

/** 不顶轨门格：0.05 < v < 11.5 V；不判对地绝对值（待 B2 实物标定） */
export function gateRail(key: string, unit: string, note: string): ReportCell {
  return { input: 'number', key, unit, ref: 0, tolerance: { ref: 0, rel: 0, gate: 'rail' }, note };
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

/** 取结构化只读快照；ctx.lab 缺失时降级为空快照，谓词不崩溃（缺字段按未满足） */
export function labSnapshot(ctx: GuideContext): LabSnapshot {
  return ctx.lab ?? emptyLabSnapshot();
}

/** 端点对端是否已接到指定器件/端子（terminal 省略则只匹配器件） */
export function endpointMatches(ref: EndpointRef | null, device: string, terminal?: string): boolean {
  if (!ref || ref.device !== device) return false;
  return terminal === undefined || ref.terminal === terminal;
}

/** 电源轨使能：pos 正轨 / neg 负轨；字段缺失按未满足 */
export function railOn(ctx: GuideContext, rail: 'pos' | 'neg'): boolean {
  const lab = labSnapshot(ctx);
  return rail === 'pos' ? lab.psu.posOn === true : lab.psu.negOn === true;
}

/** 信号源输出是否关闭（静态测量前置：MAIN 未开） */
export function afgOff(ctx: GuideContext): boolean {
  const lab = labSnapshot(ctx);
  return lab.afg.outputOn !== true && lab.afg.on !== true;
}

/** 信号源输出是否开启（扫频/波形测量前置） */
export function afgOn(ctx: GuideContext): boolean {
  return !afgOff(ctx);
}

/** 实训板开关为通态（Record 值 boolean|string；缺失/未定义按未满足） */
export function switchOn(ctx: GuideContext, key: string): boolean {
  const v = labSnapshot(ctx).trainer.switches[key];
  return v === true || v === 'on' || v === '1';
}

/** 芯片已正确入座压紧（phase/state 均为 seated；tray/inspect/clamped/aligning/misaligned/reversed/loose 均不算） */
export function chipSeated(ctx: GuideContext): boolean {
  const chip = labSnapshot(ctx).chip;
  return chip.phase === 'seated' && chip.state === 'seated';
}
