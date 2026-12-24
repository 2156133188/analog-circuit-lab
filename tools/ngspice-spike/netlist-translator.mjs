// SPICE netlist translator for the net.elements produced by
// apps/lab3d/game/analog-network.js (courses 01/02/05/08/09).
//
// Public API:
//   elementsToSpice(net, options)  -> SPICE netlist string
//   translateNetlist(net, options) -> { netlist, nodeMap, reverseNodeMap, warnings, analysis, ic }
//
// options:
//   analysis: 'op' | 'ac' | 'tran'   (default 'op')
//   title: string
//   tstep, tstop, tstart, tmax, uic  (.tran)
//   acPoints, acStart, acStop        (.ac)
//   ic: [{a, b?, value}]             explicit .ic entries
//   kick: number                     oscillator startup cap kick (default 0.02)
//   integratorIc: number             op-amp integrator initial output (default 0)
//   autoIc: boolean                  auto-generate .ic for 09 loop / 08 integrator (default true)
//   oampSubckt: string               replace ideal OA with a real subckt (e.g. 'uA741')
//   oampInclude: string              .include line for the real subckt library
//   oampLib: string                  raw subckt text appended before .end
//   oampPinOrder: string[]           pin order for real OA subckt
//                                    (default ['out','non','inv','vcc','vee'])
//   oampSupplyNodes: {vcc, vee}      reuse existing supply nodes instead of local DC sources

const DIODE_MODELS = {
  diode4148: {Is: 2.5e-9, n: 1.75, name: '1N4148'},
  diode4007: {Is: 1.2e-9, n: 1.85, name: '1N4007'},
};
const BJT_MODELS = {
  q9013: {Is: 1.2e-14, betaF: 120, betaR: 2, nF: 1, nR: 1, VA: 100, name: '9013'},
  q9012: {Is: 1.0e-14, betaF: 120, betaR: 2, nF: 1, nR: 1, VA: 100, name: '9012'},
  q3904: {Is: 6.7e-15, betaF: 200, betaR: 2, nF: 1, nR: 1, VA: 120, name: '2N3904'},
};

const GROUND = new Set(['0', 'gnd', 'ground']);

const num = value => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  if (n === 0) return '0';
  return String(Number(n.toPrecision(10)));
};

function sanitizeNode(raw, used, counts) {
  // SPICE is case-insensitive, and '.'/'/'/non-ASCII are unsafe in node names.
  let base = String(raw).replace(/[^\x20-\x7E]/g, ch => 'u' + ch.codePointAt(0).toString(16));
  base = base.replace(/[^A-Za-z0-9_]/g, '_');
  if (!base || /^[0-9]/.test(base)) base = 'N_' + base;
  let name = base, key = base.toUpperCase(), suffix = 1;
  while (used.has(key)) {
    suffix++;
    name = base + '_' + suffix;
    key = name.toUpperCase();
  }
  used.add(key);
  counts.set(raw, name);
  return name;
}

function collectNodes(net) {
  const raw = [];
  const push = node => {
    if (node === undefined || node === null) return;
    raw.push(String(node));
  };
  for (const e of net.elements || []) {
    const type = e.type;
    if (type === 'Q') { push(e.c); push(e.b); push(e.e); }
    else if (type === 'OA') { push(e.p); push(e.n); push(e.out); }
    else if (type === 'POT') { push(e.a); push(e.b); push(e.w); }
    else { push(e.a); push(e.b); }
  }
  return raw;
}

function makeNodeMap(net, extraNodes = []) {
  const map = new Map(), used = new Set(['0']);
  let groundName = 'gnd';
  const rawNodes = [...collectNodes(net), ...extraNodes.filter(node => node !== undefined && node !== null && node !== '')];
  for (const raw of rawNodes) {
    if (map.has(raw)) continue;
    if (GROUND.has(raw.trim().toLowerCase())) {
      map.set(raw, '0');
      groundName = raw;
    } else {
      sanitizeNode(raw, used, map);
    }
  }
  const nodeMap = Object.fromEntries(map);
  const reverseNodeMap = { '0': groundName };
  for (const [raw, spice] of map) if (spice !== '0' && reverseNodeMap[spice] === undefined) reverseNodeMap[spice] = raw;
  return { map, nodeMap, reverseNodeMap };
}

function modelName(prefix, raw) {
  const clean = String(raw || 'default').replace(/[^A-Za-z0-9_]/g, '_');
  return prefix + '_' + clean;
}

function spiceSourceValue(e, analysis, warnings, label, tstop) {
  const type = e.type;
  if (type === 'V') {
    const v = typeof e.value === 'function' ? 0 : Number(e.value) || 0;
    if (typeof e.value === 'function') warnings.push(label + ': function V value used as 0 in netlist');
    return 'DC ' + num(v);
  }
  if (type === 'I') {
    const v = typeof e.value === 'function' ? 0 : Number(e.value) || 0;
    if (typeof e.value === 'function') warnings.push(label + ': function I value used as 0 in netlist');
    return 'DC ' + num(v);
  }
  // VSIN
  const off = Number(e.offset) || 0;
  const amp = Number(e.amp) || 0;
  const freq = Number(e.freq) || 1000;
  const phase = Number(e.phase) || 0;
  if (analysis !== 'tran') {
    if (analysis === 'ac') return 'DC ' + num(off) + ' AC ' + num(amp || 1);
    return 'DC ' + num(off);
  }
  const period = 1 / freq;
  const wave = e.wave || 'sine';
  if (wave === 'sine') {
    return `SIN(${num(off)} ${num(amp)} ${num(freq)} 0 0 ${num(phase)})`;
  }
  const tr = Math.max(period * 1e-5, 1e-12);
  // circuit.js evaluates non-sine waves at 2πf·t + phase; a positive phase
  // advances the wave, equivalent to a PULSE TD of (-phase/360 mod 1)·T.
  const phaseDelay = phase ? (((-phase / 360) % 1 + 1) % 1) * period : 0;
  if (wave === 'square') {
    // High for the first half-cycle (matching sin(x) >= 0 in circuit.js).
    const high = off + amp, low = off - amp;
    return `PULSE(${num(high)} ${num(low)} ${num(phaseDelay)} ${num(tr)} ${num(tr)} ${num(period / 2 - tr)} ${num(period)})`;
  }
  if (wave === 'ramp') {
    return `PULSE(${num(off - amp)} ${num(off + amp)} ${num(phaseDelay)} ${num(period - tr)} ${num(tr)} 0 ${num(period)})`;
  }
  if (wave === 'pulse') {
    const high = off + amp, low = off - amp;
    return `PULSE(${num(high)} ${num(low)} ${num(phaseDelay)} ${num(tr)} ${num(tr)} ${num(period / 4 - tr)} ${num(period)})`;
  }
  if (wave === 'triangle') {
    if (phase) warnings.push(label + ': triangle phase shift ' + num(phase) + ' deg is not represented as TD; PWL starts at phase 0');
    const pts = [];
    const n = Math.max(2, Math.ceil((Number(tstop) || period * 4) / (period / 4)));
    for (let i = 0; i <= n; i++) {
      const t = i * period / 4;
      const phaseQ = i % 4;
      const v = phaseQ === 0 ? 0 : phaseQ === 1 ? 1 : phaseQ === 2 ? 0 : -1;
      pts.push(num(t), num(off + amp * v));
    }
    return 'PWL(' + pts.join(' ') + ')';
  }
  warnings.push(label + ': unknown VSIN wave "' + wave + '", using SIN');
  return `SIN(${num(off)} ${num(amp)} ${num(freq)} 0 0 ${num(phase)})`;
}

export function translateNetlist(net, options = {}) {
  if (options.oampInclude && options.oampLib) {
    throw new Error('oampInclude and oampLib are mutually exclusive: provide either an .include path or inline subckt text, not both');
  }
  const analysis = ['op', 'ac', 'tran'].includes(options.analysis) ? options.analysis : 'op';
  const warnings = [];
  const supplyNodes = options.oampSupplyNodes
    ? [options.oampSupplyNodes.vcc, options.oampSupplyNodes.vee] : [];
  const { map, nodeMap, reverseNodeMap } = makeNodeMap(net, supplyNodes);
  const N = raw => map.get(String(raw)) ?? '0';
  const lines = [];
  const title = options.title || ('Analog Lab 3D netlist (' + (options.course || 'net') + ', ' + analysis + ')');
  const body = [];
  const modelLines = [];
  const subcktLines = [];
  const ic = [];
  const usedModels = new Set();
  const usedSubckts = new Set();
  let xCount = 0;
  const explicitIc = Array.isArray(options.ic) && options.ic.length > 0;
  const autoKickCap = !explicitIc && options.autoIc !== false && net.oscillator
    ? (net.elements || []).find(e => e.type === 'C' && (e.id === 'panel_C3' || e.id === 'panel_C4'))
    : null;
  const kickValue = options.kick ?? 0.02;

  const addModel = (name, kind, params) => {
    if (usedModels.has(name)) return name;
    usedModels.add(name);
    modelLines.push(`.model ${name} ${kind} (${params})`);
    return name;
  };
  const newName = (prefix, counter) => prefix + (++counter.value);
  const counters = {
    R: { value: 0 }, C: { value: 0 }, V: { value: 0 }, I: { value: 0 },
    D: { value: 0 }, Q: { value: 0 }, X: { value: 0 },
  };

  for (const e of net.elements || []) {
    const type = e.type;
    if (type === 'R') {
      const name = newName('R', counters.R);
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${num(Math.max(0, Number(e.value) || 0))}`);
    } else if (type === 'C') {
      const name = newName('C', counters.C);
      const kick = e === autoKickCap ? ` IC=${num(kickValue)}` : '';
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${num(Math.max(0, Number(e.value) || 0))}${kick}`);
    } else if (type === 'POT') {
      const pos = Math.min(0.999, Math.max(0.001, Number.isFinite(Number(e.pos)) ? Number(e.pos) : 0.5));
      const total = Math.max(Number(e.value) || 1, 1);
      const rA = newName('R', counters.R), rB = newName('R', counters.R);
      body.push(`${rA} ${N(e.a)} ${N(e.w)} ${num(total * pos)}`);
      body.push(`${rB} ${N(e.w)} ${N(e.b)} ${num(total * (1 - pos))}`);
    } else if (type === 'SW') {
      const name = newName('R', counters.R);
      const closed = e.closed === true || Number(e.closed) > 0;
      const r = closed ? 0.02 : 1e12;
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${num(r)}`);
      if (e.value !== undefined && e.value !== 0) warnings.push(name + ': SW value ignored, using ' + num(r));
    } else if (type === 'V' || type === 'VSIN') {
      const name = newName('V', counters.V);
      const value = spiceSourceValue(e, analysis, warnings, name, options.tstop);
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${value}`);
    } else if (type === 'I') {
      const name = newName('I', counters.I);
      const value = spiceSourceValue(e, analysis, warnings, name, options.tstop);
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${value}`);
      if (e.compliance) warnings.push(name + ': compliance clamp not represented in DC netlist (value=' + num(e.compliance) + ')');
    } else if (type === 'D') {
      const name = newName('D', counters.D);
      const key = e.modelId || (e.model && e.model.name) || 'diode4148';
      const model = e.model || DIODE_MODELS[key] || DIODE_MODELS.diode4148;
      const mname = addModel(modelName('D', key), 'D',
        `IS=${num(model.Is ?? 1e-12)} N=${num(model.n ?? 1.75)}`);
      body.push(`${name} ${N(e.a)} ${N(e.b)} ${mname}`);
    } else if (type === 'Q') {
      const name = newName('Q', counters.Q);
      const key = e.modelId || (e.model && e.model.name) || 'q9013';
      const model = e.model || BJT_MODELS[key] || BJT_MODELS.q9013;
      const mname = addModel(modelName('Q', key), 'NPN',
        `IS=${num(model.Is ?? 1e-14)} BF=${num(model.betaF ?? 100)} BR=${num(model.betaR ?? 2)} NF=${num(model.nF ?? 1)} NR=${num(model.nR ?? 1)} VAF=${num(model.VA ?? 100)}`);
      body.push(`${name} ${N(e.c)} ${N(e.b)} ${N(e.e)} ${mname}`);
    } else if (type === 'OA') {
      const name = 'XOA' + (++xCount);
      const vcc = Number.isFinite(Number(e.vcc)) ? Number(e.vcc) : 12;
      const vee = Number.isFinite(Number(e.vee)) ? Number(e.vee) : -12;
      const gain = Number.isFinite(Number(e.A)) ? Number(e.A) : 1e5;
      const rin = Number.isFinite(Number(e.rin)) ? Number(e.rin) : 2e6;
      const vos = Number.isFinite(Number(e.vos)) ? Number(e.vos) : 0;
      const vsp = Number.isFinite(Number(e.vsatP)) ? Number(e.vsatP) : vcc - 1.3;
      const vsn = Number.isFinite(Number(e.vsatN)) ? Number(e.vsatN) : vee + 1.3;
      if (options.oampSubckt) {
        // Real op-amp hook (e.g. uA741). Supply pins can reuse existing nodes or
        // get local DC sources matching the behavioural vcc/vee values.
        const supply = options.oampSupplyNodes || {};
        let vccNode = supply.vcc ? N(supply.vcc) : null;
        let veeNode = supply.vee ? N(supply.vee) : null;
        if (!vccNode) {
          vccNode = 'OA_' + xCount + '_VCC';
          body.push(`VOA_${xCount}_VCC ${vccNode} 0 DC ${num(vcc)}`);
        }
        if (!veeNode) {
          veeNode = 'OA_' + xCount + '_VEE';
          body.push(`VOA_${xCount}_VEE ${veeNode} 0 DC ${num(vee)}`);
        }
        const pins = options.oampPinOrder || ['out', 'non', 'inv', 'vcc', 'vee'];
        const nodes = { out: N(e.out), non: N(e.p), inv: N(e.n), vcc: vccNode, vee: veeNode };
        body.push(`${name} ${pins.map(pin => nodes[pin] ?? '0').join(' ')} ${options.oampSubckt}`);
        if (options.oampInclude && !usedModels.has('__oamp_include__')) {
          usedModels.add('__oamp_include__');
          modelLines.push('.include "' + options.oampInclude + '"');
        }
        if (e.ib) warnings.push(name + ': real OA input bias current not auto-added');
      } else {
        const sub = 'OA_IDEAL_' + xCount;
        if (!usedSubckts.has(sub)) {
          usedSubckts.add(sub);
          subcktLines.push(
            `.subckt ${sub} non inv out`,
            `RIN_${xCount} non inv ${num(rin)}`,
            `BOUT_${xCount} oa_int_${xCount} 0 V = max(${num(vsn)}, min(${num(vsp)}, ${num(gain)}*(v(non)-v(inv)) + ${num(vos)}))`,
            `ROUT_${xCount} oa_int_${xCount} out 1m`,
            `.ends ${sub}`
          );
        }
        body.push(`${name} ${N(e.p)} ${N(e.n)} ${N(e.out)} ${sub}`);
        if (e.ib && Number(e.ib) !== 0) {
          body.push(`IB_${xCount}_P 0 ${N(e.p)} DC ${num(e.ib)}`);
          body.push(`IB_${xCount}_N 0 ${N(e.n)} DC ${num(e.ib)}`);
        }
      }
    } else {
      warnings.push('unsupported element type: ' + type);
    }
  }

  // Initial conditions: explicit options.ic first, then automatic transient seeds.
  const addIc = item => {
    const value = Number(item.value) || 0;
    const a = N(item.a ?? item.node);
    const b = item.b ?? item.ref;
    if (a === '0' && (b === undefined || N(b) === '0')) return;
    if (b !== undefined && b !== null && b !== '') {
      ic.push(`.ic V(${a},${N(b)})=${num(value)}`);
    } else {
      ic.push(`.ic V(${a})=${num(value)}`);
    }
  };
  if (Array.isArray(options.ic) && options.ic.length) {
    for (const item of options.ic) addIc(item);
  } else if (options.autoIc !== false) {
    // Integrator topology: a capacitor directly across an op-amp output and input.
    if (analysis === 'tran') {
      for (const oa of (net.elements || []).filter(e => e.type === 'OA')) {
        const feedbackCap = (net.elements || []).find(e => e.type === 'C' &&
          ((e.a === oa.out && (e.b === oa.n || e.b === oa.p)) ||
           (e.b === oa.out && (e.a === oa.n || e.a === oa.p))));
        if (feedbackCap) addIc({ a: oa.out, value: options.integratorIc ?? 0 });
      }
    }
  }

  // Assemble the netlist.
  lines.push('* ' + title);
  lines.push('* generated by tools/ngspice-spike/netlist-translator.mjs');
  for (const line of subcktLines) lines.push(line);
  for (const line of modelLines) lines.push(line);
  for (const line of body) lines.push(line);
  for (const line of ic) lines.push(line);
  if (options.oampLib) {
    for (const raw of String(options.oampLib).split(/\r?\n/)) lines.push(raw);
  }
  if (analysis === 'tran') {
    const tstop = Number(options.tstop) || 0.005;
    const tstep = Number(options.tstep) || tstop / 1000;
    const tstart = Number.isFinite(Number(options.tstart)) ? Number(options.tstart) : 0;
    const tmax = Number.isFinite(Number(options.tmax)) ? Number(options.tmax) : tstep;
    const uic = options.uic !== undefined ? options.uic : (ic.length > 0 || !!autoKickCap);
    lines.push(`.tran ${num(tstep)} ${num(tstop)} ${num(tstart)} ${num(tmax)}${uic ? ' uic' : ''}`);
  } else if (analysis === 'ac') {
    const points = Number(options.acPoints) || 20;
    const start = Number(options.acStart) || 1;
    const stop = Number(options.acStop) || 1e5;
    lines.push(`.ac dec ${num(points)} ${num(start)} ${num(stop)}`);
  } else {
    lines.push('.op');
  }
  lines.push('.end');

  return {
    netlist: lines.join('\n') + '\n',
    nodeMap,
    reverseNodeMap,
    warnings,
    analysis,
    ic: ic.slice(),
  };
}

export function elementsToSpice(net, options = {}) {
  return translateNetlist(net, options).netlist;
}

export { DIODE_MODELS, BJT_MODELS };
