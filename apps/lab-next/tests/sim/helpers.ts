/**
 * helpers.ts — 黄金用例构造工具：把旧版 check-analog 的简洁描述映射为 CONTRACT BenchInput。
 */

import type {
  BenchInput, BenchState, CourseId, Endpoint, Lead, Patch,
  DmmMode, ChipInstanceState, CaseSettings, KitState,
} from '../../src/sim/types';

export function ep(device: Endpoint['device'], terminal: string): Endpoint {
  return { device, terminal };
}

/** 旧版 state.leads 风格映射 → 引线数组。 */
function leadsFromMap(map: Record<string, string | null>): Lead[] {
  const out: Lead[] = [];
  const deviceFor = (key: string): Endpoint['device'] => {
    if (key.startsWith('gen')) return 'afg';
    if (key.startsWith('ch')) return 'scope';
    if (key.startsWith('dmm')) return 'dmm';
    if (key.startsWith('meter')) return 'millivolt';
    return 'trainer';
  };
  const terminalFor = (key: string): string => {
    const map2: Record<string, string> = {
      genTip: 'OUT', genGnd: 'GND',
      ch1Tip: 'CH1', ch1Gnd: 'CH1GND', ch2Tip: 'CH2', ch2Gnd: 'CH2GND',
      dmmRed: 'RED', dmmBlack: 'BLACK', meterTip: 'RED', meterGnd: 'BLACK',
    };
    return map2[key] ?? key;
  };
  for (const [key, terminal] of Object.entries(map)) {
    if (!terminal) continue;
    out.push({
      id: key,
      a: ep(deviceFor(key), terminalFor(key)),
      b: ep('trainer', terminal),
    });
  }
  return out;
}

function patchesFromMap(pairs: [string, string][]): Patch[] {
  return pairs.map(([from, to], i) => ({
    id: 'patch-' + i,
    from: ep('trainer', from),
    to: ep('trainer', to),
    kind: 'jumper',
  }));
}

export interface InputOpts {
  leads?: Record<string, string | null>;
  patches?: [string, string][];
  psuOn?: boolean;
  negOn?: boolean;
  voltage?: number;
  negativeVoltage?: number;
  genOn?: boolean;
  vpp?: number;
  frequency?: number;
  waveform?: string;
  dmmMode?: DmmMode;
  dmmRed?: string;
  dmmBlack?: string;
  meterTip?: string;
  meterGnd?: string;
  caseSettings?: CaseSettings;
  chips?: ChipInstanceState[];
  trainer?: Partial<BenchState['trainer']>;
}

export function makeInput(course: CourseId, opts: InputOpts = {}): BenchInput {
  const leads: Record<string, string | null> = { ...(opts.leads || {}) };
  if (opts.dmmRed) leads.dmmRed = opts.dmmRed;
  if (opts.dmmBlack) leads.dmmBlack = opts.dmmBlack;
  if (opts.meterTip) leads.meterTip = opts.meterTip;
  if (opts.meterGnd) leads.meterGnd = opts.meterGnd;

  const state: BenchState = {
    courseId: course,
    psu: {
      pos: { voltage: opts.voltage ?? 12, enabled: !!opts.psuOn },
      neg: { voltage: opts.negativeVoltage ?? 12, enabled: !!opts.negOn },
    },
    afg: {
      wave: (opts.waveform as BenchState['afg']['wave']) ?? 'sine',
      freqHz: opts.frequency ?? 1000,
      ampVpp: opts.vpp ?? 0.05,
      offsetV: 0,
      output: !!opts.genOn,
      amplitudeUnit: 'Vpp',
    },
    scope: {
      ch1: { scaleVPerDiv: 0.01, coupling: 'DC', probeX: 1, enabled: true },
      ch2: { scaleVPerDiv: 0.5, coupling: 'DC', probeX: 1, enabled: true },
      timebaseUsPerDiv: 200,
      triggerMode: 'AUTO',
      triggerSource: 'CH1',
      triggerLevelV: 0,
      running: true,
    },
    dmm: { mode: opts.dmmMode ?? 'dcV', range: '', red: null, black: null },
    millivolt: { rangeV: 1, red: null, black: null },
    trainer: { courseId: course, switches: {}, ...(opts.trainer || {}) },
  };

  const kit: KitState = { courseId: course, installed: {} };
  return {
    courseId: course,
    state,
    caseSettings: opts.caseSettings ?? { courseId: course },
    patches: patchesFromMap(opts.patches ?? []),
    leads: leadsFromMap(leads),
    kit,
    chips: opts.chips,
  };
}

/** 数值对比表收集器。 */
export interface Row {
  course: string;
  item: string;
  expected: string;
  actual: string;
  pass: boolean;
}

export const report: Row[] = [];

export function record(row: Row) {
  report.push(row);
  if (!row.pass) {
    console.error(`✗ ${row.course} ${row.item}: 期望 ${row.expected}, 实际 ${row.actual}`);
  }
}

export function printReport() {
  console.log('\n===== sim 黄金用例数值对比表 =====');
  console.table(report.map((r) => ({
    课程: r.course, 用例: r.item, 期望: r.expected, 实际: r.actual, 通过: r.pass ? '✓' : '✗',
  })));
  const passed = report.filter((r) => r.pass).length;
  console.log(`合计 ${passed}/${report.length} 通过`);
}
