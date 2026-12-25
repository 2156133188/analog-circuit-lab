/**
 * network.ts — 由 BenchInput 归并电气网络并生成求解器元素表。
 *
 * 归并规则对齐旧版 analog-network.js / real-case-circuit.js：
 * 端子连通对做并查集；套件内部固定网络、面板阻容、仪器探头负载、信号源/电源驱动、
 * 二极管/电阻档注入电流、08 运放、09 选频网络与起振判定均在此构建。
 */

import type {
  BenchInput, ChipInstanceState, ChipPhase, CourseId, DmmMode, Patch, Lead,
} from './types';
import { normalizeChipPhase } from './types';
import {
  RAILS, GROUNDS, GROUND_ALIASES, CIRCUITS, SHARED, KIT_PORTS,
  KIT_COMPONENTS, PANEL_PASSIVES, KIT09_INTERNAL_PATCHES, BINDINGS, KitComponent,
} from './kit-data';
import type { SimElement } from './kernel';

export interface NormState {
  genOn: boolean;
  vpp: number;
  frequency: number;
  waveform: string;
  psuOn: boolean;
  voltage: number;
  negOn: boolean;
  negativeVoltage: number;
  dmmMode: DmmMode;
  load: number;
  tail: 'resistor' | 'current';
  loop: boolean;
  inputMode: 'diff' | 'common' | 'single';
  balance: number;
  bias: number;
  feedback: number;
  dc1: number;
  dc2: number;
  chip: boolean;
  power: boolean;
}

export interface NormNet {
  course: CourseId;
  elements: SimElement[];
  lead: Record<string, string | null>;
  /** 有效（被接线/仪器触达）的网络根节点集合。 */
  active: Set<string>;
  reading: { powered: boolean; negativePowered: boolean; fault: string | null; notes: string[] };
  oscillator: boolean;
  oscHz: number;
  frequency: number;
  diodeTest: boolean;
  resistanceTest: boolean;
  oscNodes: { out: string; netin: string; netout: string };
  warnings: { code: string; message: string; severity: 'info' | 'warn' | 'error' }[];
  chipStatus: Record<string, { phase: ChipPhase; ok: boolean; code: string | null }>;
  kitNet: (id: string) => string;
  node: (id: string) => string;
  drivers: Map<string, { ground: string; volts: number; dynamic?: boolean }>;
}

const ALIASES: Record<CourseId, Record<string, string>> = {
  '01': { SIG: 'in', COM: 'gnd' },
  '02': { VCC: 'vcc', GND: 'gnd', S: 'in', Ui: 'ui', B: 'b', C: 'c', E: 'e', Uo: 'out' },
  '05': { VCC: 'vcc', VEE: 'vee', GND: 'gnd', A: 'in1', B: 'in2' },
  '08': { VCC: 'vcc', VEE: 'vee', GND: 'gnd', Ui1: 'in1', Ui2: 'in2', INV: 'inv', NON: 'non', OUT: 'out' },
  '09': { VCC: 'vcc', GND: 'gnd', A: 'netout', B: 'netin', C: 'out' },
};

function componentValue(value: string, kind?: string): number {
  const v = String(value);
  const n = parseFloat(v);
  if (/[µμu]/.test(v)) return n * 1e-6;
  if (/n[Ff]/.test(v)) return n * 1e-9;
  if (/p[Ff]/.test(v)) return n * 1e-12;
  if (/[kK]/.test(v)) return n * 1e3;
  if (kind === 'res' && /M/.test(v)) return n * 1e6;
  return n;
}

/** 从 CONTRACT BenchInput 归一化出旧仿真风格的状态与引线表。 */
export function adaptInput(input: BenchInput): { state: NormState; leads: Record<string, string | null>; patches: [string, string][]; chips: ChipInstanceState[]; kit: BenchInput['kit'] } {
  const s = input.state;
  const cs = input.caseSettings || {};
  const trainer = s.trainer || { courseId: input.courseId, switches: {} };

  const legacy = (key: string, fallback: unknown): unknown => {
    const v = cs[key];
    return v === undefined ? fallback : v;
  };

  const state: NormState = {
    genOn: s.afg.output,
    vpp: s.afg.ampVpp ?? 0.05,
    frequency: s.afg.freqHz ?? 1000,
    waveform: s.afg.wave ?? 'sine',
    psuOn: s.psu.pos.enabled || trainer.switches?.power === true || cs.power === true,
    voltage: s.psu.pos.voltage ?? 12,
    negOn: s.psu.neg.enabled || trainer.switches?.power === true || cs.power === true,
    negativeVoltage: s.psu.neg.voltage ?? 12,
    dmmMode: s.dmm.mode,
    load: Number(legacy('load', 1e9)),
    tail: (trainer.switches?.tail === 'current' || cs.tail === 'current') ? 'current' : 'resistor',
    loop: trainer.switches?.loop === true || cs.loop === true,
    inputMode: (trainer.switches?.inputMode as NormState['inputMode']) ?? (cs.inputMode as NormState['inputMode']) ?? 'single',
    balance: Number(trainer.balance ?? legacy('balance', 0)),
    bias: Number(legacy('bias', 0.5)),
    feedback: Number(trainer.feedbackPosition ?? legacy('feedback', 0.5)),
    dc1: Number(trainer.dc1 ?? legacy('dc1', 0)),
    dc2: Number(trainer.dc2 ?? legacy('dc2', 0)),
    chip: trainer.chip !== undefined ? !!trainer.chip : cs.chip !== false,
    // 旧契约在未提供 caseSettings.power 时默认按蓝箱已上电处理。
    // 新应用会显式传入 true/false，因此关闭状态仍然严格生效。
    power: trainer.switches?.power === true || cs.power !== false,
  };

  // 引线归并：优先 CONTRACT 的 leads 数组 / 仪器端点，兼容旧 state.leads 映射。
  const leads: Record<string, string | null> = {
    genTip: null, genGnd: null, ch1Tip: null, ch1Gnd: null,
    ch2Tip: null, ch2Gnd: null, meterTip: null, meterGnd: null,
    dmmRed: null, dmmBlack: null,
    psuPlus: null, psuMinus: null, negMinus: null, negCommon: null,
  };

  const legacyLeads = (s as unknown as { leads?: Record<string, string | null> }).leads;
  if (legacyLeads) {
    for (const k of Object.keys(leads)) {
      if (legacyLeads[k] !== undefined) leads[k] = legacyLeads[k];
    }
  }

  const classify = (device: string, terminal: string): string | null => {
    const t = terminal.toUpperCase();
    if (device === 'afg') return t.includes('GND') || t.includes('COM') ? 'genGnd' : 'genTip';
    if (device === 'scope') {
      if (t === 'CH1' || t === 'CH1+') return 'ch1Tip';
      if (t === 'CH1GND' || t === 'CH1-') return 'ch1Gnd';
      if (t === 'CH2' || t === 'CH2+') return 'ch2Tip';
      if (t === 'CH2GND' || t === 'CH2-') return 'ch2Gnd';
    }
    if (device === 'dmm') return t.includes('BLACK') || t.includes('-') || t.includes('COM') ? 'dmmBlack' : 'dmmRed';
    if (device === 'millivolt') return t.includes('BLACK') || t.includes('-') || t.includes('COM') ? 'meterGnd' : 'meterTip';
    return null;
  };

  const pullEndpoint = (ep: { device: string; terminal: string } | null, slot: string) => {
    if (!ep) return;
    const slotName = classify(ep.device, ep.terminal);
    if (slotName) leads[slotName] = ep.terminal;
    void slot;
  };
  pullEndpoint(s.dmm.red, 'dmmRed');
  pullEndpoint(s.dmm.black, 'dmmBlack');
  pullEndpoint(s.millivolt.red, 'meterTip');
  pullEndpoint(s.millivolt.black, 'meterGnd');

  const instrumentDevices = new Set(['afg', 'scope', 'dmm', 'millivolt']);
  for (const lead of input.leads || []) {
    // 直流稳压电源（PSU）引线：'+' → psuPlus，'GND' → psuMinus 且兼作负电源回路 negCommon，'−'/'-' → negMinus。
    if (lead.a.device === 'psu' || lead.b.device === 'psu') {
      const psuEp = lead.a.device === 'psu' ? lead.a : lead.b;
      const train = psuEp === lead.a ? lead.b : lead.a;
      const t = psuEp.terminal.trim();
      const tu = t.toUpperCase();
      if (tu === 'GND' || tu === 'COM' || tu.includes('GND')) {
        if (!leads.psuMinus) leads.psuMinus = train.terminal;
        if (!leads.negCommon) leads.negCommon = train.terminal;
      } else if (t.includes('+')) {
        if (!leads.psuPlus) leads.psuPlus = train.terminal;
      } else if (t.includes('-') || t.includes('−') || t.includes('－')) {
        if (!leads.negMinus) leads.negMinus = train.terminal;
      }
      continue;
    }
    const inst = instrumentDevices.has(lead.a.device) ? lead.a : lead.b;
    const train = inst === lead.a ? lead.b : lead.a;
    const slotName = classify(inst.device, inst.terminal);
    if (slotName && !leads[slotName]) leads[slotName] = train.terminal;
  }

  const patches: [string, string][] = [];
  for (const p of input.patches || []) patches.push([p.from.terminal, p.to.terminal]);

  const chips = (input.chips || []).map((chip) => {
    // Lane 3 同步字段 state 为异常态时优先；否则按 phase（含历史别名归一）判定。
    const state = chip.state;
    const override = state === 'loose' || state === 'misaligned' || state === 'reversed'
      ? state
      : state === 'empty' ? 'tray' : null;
    return { ...chip, phase: override ?? normalizeChipPhase(chip.phase) };
  });
  return { state, leads, patches, chips, kit: input.kit };
}

export function buildNetwork(input: BenchInput): NormNet {
  const course = input.courseId;
  const { state, leads, patches, chips } = adaptInput(input);

  const parent = new Map<string, string>();
  function find(id: string): string {
    if (!parent.has(id)) return id;
    let root = id;
    while (parent.has(root)) root = parent.get(root)!;
    if (id !== root) parent.set(id, root);
    return root;
  }
  function join(a: string | null, b: string | null) {
    if (!a || !b) return;
    a = find(a); b = find(b);
    if (a === b) return;
    if (b === 'gnd') parent.set(a, b); else parent.set(b, a);
  }

  // 物理端口 → 内部网络
  const physicalNet = new Map<string, string>();
  for (const g of GROUND_ALIASES) physicalNet.set(g, 'gnd');
  for (const [id, net] of Object.entries(KIT_PORTS[course])) physicalNet.set(terminalOf(course, id), net);
  for (const [id, net] of BINDINGS[course]) physicalNet.set(terminalOf(course, id), net);

  function terminalOf(c: CourseId, id: string): string {
    return SHARED[id] ?? CIRCUITS[c][id] ?? id;
  }
  function physical(id: string): string | undefined {
    return physicalNet.get(terminalOf(course, id)) ?? terminalOf(course, id);
  }
  function node(id: string): string {
    return find(physical(id) ?? id);
  }
  const kitNet = (id: string) => find(ALIASES[course][id] ?? id);

  for (const [a, b] of patches) join(physical(a) ?? null, physical(b) ?? null);
  if (course === '09') for (const [a, b] of KIT09_INTERNAL_PATCHES) join(physical(a) ?? null, physical(b) ?? null);

  // 引线按归并后的网络根节点存储（旧版 lead[key] = node(id)），保证共地判定按网络而非物理串号。
  const resolvedLead: Record<string, string | null> = {};
  for (const [k, v] of Object.entries(leads)) resolvedLead[k] = v ? node(v) : null;

  const active = new Set<string>();
  const touch = (id: string | null) => { if (id) active.add(find(id)); };
  for (const p of patches) { touch(physical(p[0]) ?? null); touch(physical(p[1]) ?? null); }
  for (const v of Object.values(resolvedLead)) touch(v);

  const elements: SimElement[] = [];
  const drivers = new Map<string, { ground: string; volts: number; dynamic?: boolean }>();
  const reading = { powered: false, negativePowered: false, fault: null as string | null, notes: [] as string[] };
  const warnings: NormNet['warnings'] = [];

  const add = (type: SimElement['type'], a: string | null, b: string | null, value?: number, extra: Partial<SimElement> = {}) => {
    if (a && b && a !== b) elements.push({ type, a, b, value, ...extra });
  };
  const fail = (message: string) => { reading.fault ??= message; };

  // ---- 芯片状态判定（§6.5）----
  const chipStatus: NormNet['chipStatus'] = {};
  const chipByRef: Record<string, ChipInstanceState> = {};
  const seatForCourse: Record<string, string> = course === '08' ? { OA: 'UQ' } : {};
  for (const chip of chips) {
    if (chip.seatId) chipByRef[chip.seatId] = chip;
    if (chip.chipId) chipByRef[chip.chipId] = chip;
  }
  const defaultChip: ChipPhase = 'seated';
  const chipFor = (ref: string): ChipInstanceState | undefined =>
    chipByRef[ref] ?? chipByRef[seatForCourse[ref] ?? ''];

  /** 未入座 / 无法导通的规范阶段集合（对齐 Lane 3 流程机）。 */
  const NON_SEATED: ReadonlySet<ChipPhase> = new Set([
    'tray', 'inspect', 'clamped', 'aligning', 'returning', 'misaligned',
  ]);
  const isNonSeated = (p: ChipPhase) => NON_SEATED.has(p);

  function markChip(chipId: string, phase: ChipPhase, ok: boolean, code: string | null) {
    if (chipStatus[chipId]) { chipStatus[chipId] = { phase, ok, code }; }
    else chipStatus[chipId] = { phase, ok, code };
  }

  // ---- 驱动源 ----
  function drive(a: string | null, b: string | null, volts: number, label: string, dynamic?: { freq: number; wave: string; amp: number }) {
    if (!a || !b) return;
    if (a === b) { if (volts || dynamic) fail(label + ' 输出短接'); return; }
    if (drivers.has(a) || (drivers.has(b) && b !== 'gnd')) { fail(label + ' 与另一输出短接'); return; }
    drivers.set(a, { ground: b, volts, dynamic: !!dynamic });
    const src = 'source/' + label;
    if (dynamic) elements.push({ type: 'VSIN', a: src, b, freq: dynamic.freq, wave: dynamic.wave, amp: dynamic.amp, offset: 0 });
    else add('V', src, b, volts);
    add('R', src, a, dynamic ? 50 : 0.1);
  }

  const connected = (pin: string, rail: string) => {
    const p = node(pin); const r = node(rail);
    return !!p && !!r && p === r;
  };

  // 蓝箱电源从真实的电源轨出发，必须通过箱上的端子接到电路节点。
  // psuOn / negOn 仍兼容旧自动演示流程。自动演示若把外置 PSU 直接接到
  // KIT.VCC / KIT.VEE，则使用该直接接线作为电源源点，不重复给同一节点加源。
  const plusSourceOn = state.psuOn || state.power;
  const minusSourceOn = state.negOn || state.power;
  const externalPlusDirect = plusSourceOn
    && resolvedLead.psuPlus === node('KIT.VCC')
    && resolvedLead.psuMinus === 'gnd';
  const externalMinusDirect = minusSourceOn
    && resolvedLead.negMinus === node('KIT.VEE')
    && resolvedLead.negCommon === 'gnd';

  const railDefs: [keyof typeof RAILS, number, string, boolean][] = [
    ['plus', state.voltage, '+12 V', plusSourceOn],
    ['minus', -state.negativeVoltage, '−12 V', minusSourceOn],
    ['plus5', 5, '+5 V', plusSourceOn],
    ['minus5', -5, '−5 V', minusSourceOn],
    ['dc1', state.dc1, '直流可调 1', plusSourceOn],
    ['dc2', state.dc2, '直流可调 2', plusSourceOn],
  ];
  for (const [key, value, label, on] of railDefs) {
    const railNode = node(RAILS[key]);
    const skip = (key === 'plus' && externalPlusDirect) || (key === 'minus' && externalMinusDirect);
    if (on && active.has(railNode) && !skip) drive(railNode, 'gnd', value, label);
  }
  if (externalPlusDirect) drive(resolvedLead.psuPlus, resolvedLead.psuMinus, state.voltage, '外置电源');
  if (externalMinusDirect) drive(resolvedLead.negMinus, resolvedLead.negCommon, -state.negativeVoltage, '外置负电源');
  if (state.genOn) {
    drive(resolvedLead.genTip, resolvedLead.genGnd, 0, '信号源', { freq: state.frequency, wave: state.waveform, amp: state.vpp / 2 });
  }
  const earths = ['ch1Gnd', 'ch2Gnd', 'genGnd', 'meterGnd'].map((k) => resolvedLead[k]).filter(Boolean);
  if (new Set(earths).size > 1) fail('信号源、示波器和毫伏表的地夹需接公共地');

  if (course !== '01') {
    reading.powered = (plusSourceOn && connected('KIT.VCC', RAILS.plus)) || externalPlusDirect;
    if (course === '05' || course === '08') {
      reading.negativePowered = (minusSourceOn && connected('KIT.VEE', RAILS.minus)) || externalMinusDirect;
    }
  }

  // ---- 套件器件 ----
  const looseSeries = 100_000; // 接触不良（loose）时的串联等效电阻
  for (const comp of KIT_COMPONENTS[course]) {
    const [a, b, c] = comp.terminals.split('|').map(kitNet);
    const chip = chipFor(comp.ref);
    const phase = chip?.phase ?? defaultChip;

    if (comp.type === 'diode') {
      add('D', a, b, 0, { modelId: 'diode4007' });
      continue;
    }
    if (comp.type === 'npn' || comp.type === 'sample') {
      // 旧版：c=第三脚, b=第二脚, e=第一脚
      if (isNonSeated(phase)) {
        markChip(comp.ref, phase, false, phase === 'misaligned' ? 'chip_misaligned' : 'chip_missing');
        warnings.push({ code: phase === 'misaligned' ? 'chip_misaligned' : 'chip_missing', message: `${comp.ref} 未正确入座，晶体管不导通`, severity: 'warn' });
        continue;
      }
      const reversed = phase === 'reversed';
      const e = a, bb = b, cc = c;
      if (phase === 'loose') {
        add('R', e, 'e_loose', looseSeries); add('R', bb, 'b_loose', looseSeries); add('R', cc, 'c_loose', looseSeries);
        markChip(comp.ref, phase, false, 'chip_loose');
        warnings.push({ code: 'chip_loose', message: `${comp.ref} 未压紧，接触电阻偏大，读数异常`, severity: 'warn' });
        elements.push({ type: 'Q', c: 'c_loose', b: 'b_loose', e: 'e_loose' });
      } else if (reversed) {
        markChip(comp.ref, phase, false, 'chip_reversed');
        warnings.push({ code: 'chip_reversed', message: `${comp.ref} 方向插反，集电极/发射极颠倒`, severity: 'error' });
        elements.push({ type: 'Q', c: e, b: bb, e: cc });
      } else {
        markChip(comp.ref, phase, true, null);
        elements.push({ type: 'Q', c: cc, b: bb, e: e });
      }
      continue;
    }
    if (comp.type === 'res') add('R', a, b, componentValue(comp.value, 'res'), { id: 'kit_' + comp.ref });
    if (comp.type === 'film' || comp.type === 'can') add('C', a, b, componentValue(comp.value), { id: 'kit_' + comp.ref });
    if (comp.type === 'removable_resistor' && state.load < 1e9) add('R', a, b, state.load, { id: 'kit_' + comp.ref });
    if (comp.type === 'toggle') add('R', b, state.tail === 'current' ? c! : a, 0.04);
    if (comp.type === 'knob' && course === '05') {
      elements.push({ type: 'POT', a, b: c, w: b, value: 100, pos: 0.5 + 0.48 * state.balance });
    }
  }

  // ---- 面板阻容（仅触达节点接入）----
  for (const p of PANEL_PASSIVES) {
    const pa = find(physical(p.a) ?? p.a), pb = find(physical(p.b) ?? p.b);
    if (active.has(pa) || active.has(pb)) add(p.type, pa, pb, p.value, { id: p.id });
  }

  // ---- 课程专用 ----
  if (course === '02') {
    // 偏置电阻：20k + 电位器 100k（旧版 bias 设置）
    add('R', kitNet('VCC'), kitNet('B'), 20000 + state.bias * 100000);
  }

  if (course === '08') {
    const chip = chipFor('UQ') ?? chipFor('OA');
    const phase = chip?.phase ?? 'seated';
    const seatOk = reading.powered && reading.negativePowered;
    const trimmed = node('NULL.1') === node('NULL.A') && node('NULL.5') === node('NULL.B') && node('KIT.VEE') === node('NULL.W');
    const offset = 0.001 + (trimmed ? ((0.5) - 0.5) * 0.02 : 0);
    const vcc = connected('KIT.VCC', RAILS.plus) ? 12 : state.voltage;
    const vee = connected('KIT.VEE', RAILS.minus) ? -12 : -state.negativeVoltage;

    if (isNonSeated(phase)) {
      markChip('UQ', phase, false, phase === 'misaligned' ? 'chip_misaligned' : 'chip_missing');
      warnings.push({ code: phase === 'misaligned' ? 'chip_misaligned' : 'chip_missing', message: 'µA741 未入座，运放不工作', severity: 'error' });
    } else if (phase === 'reversed') {
      // 反插：电源/信号脚颠倒，运放不构成正常反馈，输出被钳到负轨饱和（旧基线无此用例，按异常后果建模）。
      markChip('UQ', phase, false, 'chip_reversed');
      warnings.push({ code: 'chip_reversed', message: 'µA741 方向插反，电源脚颠倒，输出饱和异常', severity: 'error' });
      if (seatOk) {
        add('V', node('KIT.Uo'), 'gnd', -11.5);
      }
    } else if (phase === 'loose') {
      markChip('UQ', phase, false, 'chip_loose');
      warnings.push({ code: 'chip_loose', message: 'µA741 未压紧，接触不良，输出异常', severity: 'warn' });
      if (seatOk) {
        add('R', node('KIT.NON'), 'oa_loose_p', looseSeries);
        add('R', node('KIT.INV'), 'oa_loose_n', looseSeries);
        add('R', node('KIT.Uo'), 'oa_loose_o', looseSeries);
        elements.push({ type: 'OA', p: 'oa_loose_p', n: 'oa_loose_n', out: 'oa_loose_o', vcc, vee, A: 2e4, rin: 2e6, vos: offset * 2e4 });
      }
    } else if (seatOk) {
      markChip('UQ', phase, true, null);
      elements.push({ type: 'OA', p: node('KIT.NON'), n: node('KIT.INV'), out: node('KIT.Uo'), vcc, vee, A: 2e4, rin: 2e6, vos: offset * 2e4 });
    } else {
      // 芯片已压紧入座即视为安装正常；仅因未上电不并入运放模型（ok 与上电状态解耦）。
      markChip('UQ', phase, true, null);
    }
  }

  if (course === '09') {
    add('C', node('C3.A'), node('C3.B'), 1e-8, { id: 'panel_C3' });
    add('C', node('C4.A'), node('C4.B'), 1e-8, { id: 'panel_C4' });
    add('R', node('KIT.C'), node('KIT.F'), Math.max(1, (1 - state.feedback) * 10000));
  }

  // ---- 万用表二极管 / 电阻档 ----
  const diodeTest = state.dmmMode === 'diode' && !!resolvedLead.dmmRed && !!resolvedLead.dmmBlack;
  const resistanceTest = state.dmmMode === 'ohm' && !!resolvedLead.dmmRed && !!resolvedLead.dmmBlack;
  if (diodeTest || resistanceTest) {
    if (reading.powered || reading.negativePowered || state.genOn || drivers.has(resolvedLead.dmmRed!) || drivers.has(resolvedLead.dmmBlack!)) {
      fail('请先关闭被测回路电源和信号源');
    } else {
      add('I', resolvedLead.dmmBlack!, resolvedLead.dmmRed!, diodeTest ? 0.001 : 1e-6);
    }
  }
  if (resolvedLead.dmmRed && resolvedLead.dmmBlack) add('R', resolvedLead.dmmRed, resolvedLead.dmmBlack, 1e7);

  // ---- 仪器探头负载 ----
  for (const key of ['ch1', 'ch2', 'meter'] as const) {
    const tip = resolvedLead[key + 'Tip'], gnd = resolvedLead[key + 'Gnd'];
    if (tip && gnd) {
      add('R', tip, gnd, key === 'meter' ? 1e6 : 1e7);
      if (key !== 'meter') add('C', tip, gnd, 15e-12);
    }
  }

  // ---- 09 起振判定与选频网络参数 ----
  const oscillator = course === '09' && node('KIT.A') === node('KIT.B') && reading.powered && !state.genOn;
  const oscNodes = { out: node('KIT.C'), netin: node('KIT.B'), netout: node('KIT.A') };
  const across = (a: string, b: string, x: string, y: string) =>
    [node(a), node(b)].sort().join('/') === [node(x), node(y)].sort().join('/');

  const parallelResistor = 100_000;
  const parallelCapacitor = 0.01e-6;
  let r1 = 16000, r2 = 16000, c1 = 1e-8, c2 = 1e-8;
  if (oscillator) {
    const ra = node('KIT.Ra'), rb = node('KIT.Rb');
    const ca = node('KIT.Ca'), cb = node('KIT.Cb');
    if (across('KIT.Ra', 'KIT.Rb', 'KIT.C', 'KIT.SER')) r1 = 1 / (1 / 16000 + 1 / parallelResistor);
    if (across('KIT.Ra', 'KIT.Rb', 'KIT.A', 'KIT.GND')) r2 = 1 / (1 / 16000 + 1 / parallelResistor);
    if (across('KIT.Ca', 'KIT.Cb', 'C3.A', 'C3.B')) c1 += parallelCapacitor;
    if (across('KIT.Ca', 'KIT.Cb', 'C4.A', 'C4.B')) c2 += parallelCapacitor;
  }
  const oscHz = 1 / (2 * Math.PI * Math.sqrt(r1 * r2 * c1 * c2));

  return {
    course, elements, lead: resolvedLead, active, reading, oscillator, oscHz,
    frequency: state.frequency || 1000, diodeTest, resistanceTest, oscNodes,
    warnings, chipStatus, kitNet, node, drivers,
  };
}
