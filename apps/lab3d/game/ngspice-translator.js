// Shared Browser + Node SPICE netlist translator for apps/lab3d (courses 01/02/05/08/09).
// Produces ngspice-compatible netlists with realistic BJT/diode/uA741 models,
// compliance-clamped DMM test sources, and safe case-insensitive node mapping.

const REALISTIC_DIODE_MODELS = {
  // ONSemi / Vishay 1N4007 & 1N4148 SPICE parameters
  diode4007: 'IS=1.4e-9 N=1.80 RS=0.042 BV=1000 IBV=5e-6 CJO=18p VJ=0.7 M=0.33 TT=2.5u',
  diode4148: 'IS=2.52e-9 N=1.752 RS=0.568 BV=100 IBV=1e-4 CJO=4p VJ=0.7 M=0.33 TT=6n',
};

const REALISTIC_BJT_MODELS = {
  // S9013 / 9011 / 9014 small-signal NPN Gummel-Poon parameters
  q9013: 'IS=1.4e-14 BF=140 NF=1.0 VAF=85 IKF=0.35 ISE=1.8e-14 NE=1.5 BR=4 NR=1.0 VAR=20 RB=12 RC=1.2 RE=0.35 CJE=22p VJE=0.75 MJE=0.33 CJC=7.5p VJC=0.75 MJC=0.33 TF=0.45n TR=45n',
  q9012: 'IS=1.2e-14 BF=135 NF=1.0 VAF=80 IKF=0.35 ISE=1.5e-14 NE=1.5 BR=4 NR=1.0 VAR=20 RB=12 RC=1.2 RE=0.35 CJE=22p VJE=0.75 MJE=0.33 CJC=7.5p VJC=0.75 MJC=0.33 TF=0.45n TR=45n',
  q3904: 'IS=6.734e-15 BF=200 NF=1.0 VAF=74.03 IKF=0.0668 ISE=6.734e-15 NE=1.259 BR=0.7371 NR=1.0 RB=10 RC=1 RE=0.2 CJE=4.493p VJE=0.75 MJE=0.2593 CJC=3.638p VJC=0.75 MJC=0.3085 TF=0.3012n TR=239.5n',
};

const SIMPLE_DIODE_MODELS = {
  diode4148: 'IS=2.5e-9 N=1.75',
  diode4007: 'IS=1.2e-9 N=1.85',
};

const SIMPLE_BJT_MODELS = {
  q9013: 'IS=1.2e-14 BF=120 BR=2 NF=1 NR=1 VAF=100',
  q9012: 'IS=1.0e-14 BF=120 BR=2 NF=1 NR=1 VAF=100',
  q3904: 'IS=6.7e-15 BF=200 BR=2 NF=1 NR=1 VAF=120',
};

const GROUND = new Set(['0', 'gnd', 'ground']);

const num = value => {
  const n = Number(value);
  if (!Number.isFinite(n) || n === 0) return '0';
  return String(Number(n.toPrecision(10)));
};

function sanitizeNode(raw, used, map) {
  let base = String(raw).replace(/[^\x20-\x7E]/g, ch => 'u' + ch.codePointAt(0).toString(16));
  base = base.replace(/[^A-Za-z0-9_]/g, '_');
  if (!base || /^[0-9]/.test(base)) base = 'n_' + base;
  base = base.toLowerCase();
  let name = base, suffix = 1;
  while (used.has(name)) {
    suffix++;
    name = base + '_' + suffix;
  }
  used.add(name);
  map.set(raw, name);
  return name;
}

function collectNodes(net, extra = []) {
  const raw = [];
  const push = n => { if (n !== undefined && n !== null && n !== '') raw.push(String(n)); };
  for (const e of net.elements || []) {
    if (e.type === 'Q') { push(e.c); push(e.b); push(e.e); }
    else if (e.type === 'OA') { push(e.p); push(e.n); push(e.out); }
    else if (e.type === 'POT') { push(e.a); push(e.b); push(e.w); }
    else { push(e.a); push(e.b); }
  }
  for (const n of extra) push(n);
  return raw;
}

export function buildNodeMap(net, extraNodes = []) {
  const map = new Map(), used = new Set(['0']);
  let groundName = 'gnd';
  for (const raw of collectNodes(net, extraNodes)) {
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
  for (const [raw, spice] of map) {
    if (spice !== '0' && reverseNodeMap[spice] === undefined) reverseNodeMap[spice] = raw;
  }
  return { map, nodeMap, reverseNodeMap };
}

function sourceSpec(e, analysis, tstop) {
  if (e.type === 'V' || e.type === 'I') {
    const v = typeof e.value === 'function' ? 0 : (Number(e.value) || 0);
    return 'DC ' + num(v);
  }
  const off = Number(e.offset) || 0;
  const amp = Number(e.amp) || 0;
  const freq = Number(e.freq) || 1000;
  const phase = Number(e.phase) || 0;
  const dc = Number(e.dc ?? off);
  if (analysis !== 'tran') {
    if (analysis === 'ac') return `DC ${num(dc)} AC ${num(amp || 1)}`;
    return 'DC ' + num(dc);
  }
  const period = 1 / freq;
  if (e.timing) {
    const {initial,delay,rise,hold,fall}=e.timing;
    const times=[delay,rise,fall,hold,1].map(fraction=>num(fraction*period));
    // ngspice substitutes its transient step when PULSE width is exactly zero.
    if (hold === 0) times[3] = num(period * 1e-12);
    return `DC ${num(dc)} PULSE(${num(off+amp*initial)} ${num(off-amp*initial)} ${times.join(' ')})`;
  }
  const wave = e.wave || 'sine';
  if (wave === 'sine') {
    return `SIN(${num(off)} ${num(amp)} ${num(freq)} 0 0 ${num(phase)})`;
  }
  const tr = Math.max(period * 1e-4, 1e-9);
  const td = phase ? (((-phase / 360) % 1 + 1) % 1) * period : 0;
  if (wave === 'square') {
    const high = off + amp, low = off - amp;
    return `PULSE(${num(high)} ${num(low)} ${num(td)} ${num(tr)} ${num(tr)} ${num(period / 2 - tr)} ${num(period)})`;
  }
  if (wave === 'ramp') {
    return `PULSE(${num(off - amp)} ${num(off + amp)} ${num(td)} ${num(period - tr)} ${num(tr)} 0 ${num(period)})`;
  }
  if (wave === 'pulse') {
    const high = off + amp, low = off - amp;
    return `PULSE(${num(high)} ${num(low)} ${num(td)} ${num(tr)} ${num(tr)} ${num(period / 4 - tr)} ${num(period)})`;
  }
  if (wave === 'triangle') {
    const pts = [];
    const n = Math.max(2, Math.ceil((Number(tstop) || period * 4) / (period / 4)));
    for (let i = 0; i <= n; i++) {
      const t = i * period / 4;
      const q = i % 4;
      const v = q === 0 ? 0 : q === 1 ? 1 : q === 2 ? 0 : -1;
      pts.push(num(t), num(off + amp * v));
    }
    return `PWL(${pts.join(' ')})`;
  }
  return `SIN(${num(off)} ${num(amp)} ${num(freq)} 0 0 ${num(phase)})`;
}

// Realistic uA741 single-pole macromodel:
// - 2 MOhm differential input resistance
// - 100k open-loop DC gain, 1 MHz GBW (dominant pole at 10 Hz -> stabilizes differentiator)
// - Smooth tanh saturation to [V(vee)+1.3, V(vcc)-1.3]
// - 75 Ohm output resistance
// - Input-referred offset voltage VOS_IN (supports Lab 08 POT.100K offset-null trim)
function ua741Subckt(subName, { rin, gain, vcc, vee, vosIn, gbw = 1e6, rout = 75 }) {
  const vsatP = vcc - 1.3;
  const vsatN = vee + 1.3;
  const vmid = (vsatP + vsatN) * 0.5;
  const vhalf = Math.max(0.5, (vsatP - vsatN) * 0.5);
  // Dominant pole: fp = gbw / gain => RP = 1e5, CP = 1 / (2*pi*fp*RP)
  const rp = 1e5;
  const fp = Math.max(1, gbw / Math.max(gain, 100));
  const cp = 1 / (2 * Math.PI * fp * rp);
  const gm = gain / rp;
  return [
    `.subckt ${subName} non inv out`,
    `VOS non non_i DC ${num(vosIn)}`,
    `RIN non_i inv ${num(rin)}`,
    `G1 0 pole non_i inv ${num(gm)}`,
    `RP pole 0 ${num(rp)}`,
    `CP pole 0 ${num(cp)}`,
    `BSAT out_int 0 V = ${num(vmid)} + ${num(vhalf)} * tanh((v(pole) - ${num(vmid)}) / ${num(vhalf)})`,
    `ROUT out_int out ${num(rout)}`,
    `.ends ${subName}`,
  ];
}

export function buildSpiceNetlist(net, options = {}) {
  const analysis = ['op', 'ac', 'tran'].includes(options.analysis) ? options.analysis : 'op';
  const realistic = options.realistic !== false;
  const diodeLib = realistic ? REALISTIC_DIODE_MODELS : SIMPLE_DIODE_MODELS;
  const bjtLib = realistic ? REALISTIC_BJT_MODELS : SIMPLE_BJT_MODELS;

  const extra = [];
  if (net.lead) {
    for (const v of Object.values(net.lead)) if (v) extra.push(v);
  }
  if (net.oscNodes) {
    for (const v of Object.values(net.oscNodes)) if (v) extra.push(v);
  }
  const { map, nodeMap, reverseNodeMap } = buildNodeMap(net, extra);
  const N = raw => map.get(String(raw)) ?? '0';

  const body = [];
  const models = [];
  const subckts = [];
  const usedModels = new Set();
  const ic = [];
  const counts = { R: 0, C: 0, V: 0, I: 0, D: 0, Q: 0, X: 0 };
  const next = p => p + (++counts[p]);

  const addModel = (name, kind, params) => {
    if (usedModels.has(name)) return name;
    usedModels.add(name);
    models.push(`.model ${name} ${kind} (${params})`);
    return name;
  };

  const kickCap = null;
  const kickV = options.kick ?? 0.02;

  let hasComplianceClamp = false;

  for (const e of net.elements || []) {
    const t = e.type;
    if (t === 'R') {
      const r = Math.max(1e-6, Number(e.value) || 1e-6);
      body.push(`${next('R')} ${N(e.a)} ${N(e.b)} ${num(r)}`);
    } else if (t === 'C') {
      const c = Math.max(1e-15, Number(e.value) || 1e-15);
      const icPart = e === kickCap ? ` IC=${num(kickV)}` : '';
      body.push(`${next('C')} ${N(e.a)} ${N(e.b)} ${num(c)}${icPart}`);
    } else if (t === 'POT') {
      const pos = Math.min(0.999, Math.max(0.001, Number.isFinite(Number(e.pos)) ? Number(e.pos) : 0.5));
      const val = Math.max(Number(e.value) || 1, 1);
      body.push(`${next('R')} ${N(e.a)} ${N(e.w)} ${num(val * pos)}`);
      body.push(`${next('R')} ${N(e.w)} ${N(e.b)} ${num(val * (1 - pos))}`);
    } else if (t === 'SW') {
      const closed = e.closed === true || Number(e.closed) > 0;
      body.push(`${next('R')} ${N(e.a)} ${N(e.b)} ${closed ? '0.02' : '1e12'}`);
    } else if (t === 'V' || t === 'VSIN') {
      body.push(`${next('V')} ${N(e.a)} ${N(e.b)} ${sourceSpec(e, analysis, options.tstop)}`);
    } else if (t === 'I') {
      const iname = next('I');
      const na = N(e.a), nb = N(e.b);
      body.push(`${iname} ${na} ${nb} ${sourceSpec(e, analysis, options.tstop)}`);
      if (e.compliance && Number(e.compliance) > 0) {
        hasComplianceClamp = true;
        const vlim = Number(e.compliance);
        const clampModel = addModel('d_clamp', 'D', 'IS=1e-14 N=0.05 RS=0.1');
        // Clamp V(nb) - V(na) <= vlim cleanly when open-circuit or high impedance
        const vcNode = `${iname.toLowerCase()}_vcl`;
        body.push(`V${iname}_CL ${vcNode} ${na} DC ${num(Math.max(0, vlim - 0.04))}`);
        body.push(`D${iname}_CL ${nb} ${vcNode} ${clampModel}`);
        // Also prevent reverse breakdown below -vlim
        const vnNode = `${iname.toLowerCase()}_vn`;
        body.push(`V${iname}_CN ${na} ${vnNode} DC ${num(Math.max(0, vlim - 0.04))}`);
        body.push(`D${iname}_CN ${vnNode} ${nb} ${clampModel}`);
        // Weak reference to ground if floating isolated component under test
        if (na !== '0') body.push(`R${iname}_REF ${na} 0 1e11`);
      }
    } else if (t === 'D') {
      const key = e.modelId || 'diode4007';
      const params = diodeLib[key] || diodeLib.diode4007;
      const mname = addModel('d_' + key.replace(/[^a-z0-9_]/gi, '_').toLowerCase(), 'D', params);
      body.push(`${next('D')} ${N(e.a)} ${N(e.b)} ${mname}`);
    } else if (t === 'Q') {
      const key = e.modelId || 'q9013';
      const params = bjtLib[key] || bjtLib.q9013;
      const kind = key === 'q9012' ? 'PNP' : 'NPN';
      const mname = addModel('q_' + key.replace(/[^a-z0-9_]/gi, '_').toLowerCase(), kind, params);
      body.push(`${next('Q')} ${N(e.c)} ${N(e.b)} ${N(e.e)} ${mname}`);
    } else if (t === 'OA') {
      const xname = next('X');
      const vcc = Number.isFinite(Number(e.vcc)) ? Number(e.vcc) : 12;
      const vee = Number.isFinite(Number(e.vee)) ? Number(e.vee) : -12;
      const rawA = Number.isFinite(Number(e.A)) ? Number(e.A) : 1e5;
      const rin = Number.isFinite(Number(e.rin)) ? Number(e.rin) : 2e6;
      // analog-network stores vos = inputOffset * e.A
      const vosIn = Number.isFinite(Number(e.vos)) ? Number(e.vos) / Math.max(rawA, 1) : 0;
      const subName = `ua741_${counts.X}`;
      subckts.push(...ua741Subckt(subName, {
        rin,
        gain: realistic ? 1e5 : rawA,
        vcc,
        vee,
        vosIn,
        gbw: realistic ? 1e6 : 1e8,
        rout: realistic ? 75 : 1e-3,
      }));
      body.push(`${xname} ${N(e.p)} ${N(e.n)} ${N(e.out)} ${subName}`);
    }
  }

  // Explicit 100 GOhm bleed resistor to ground on every non-ground node prevents
  // singular matrices on unused floating pins/capacitors (0.001% impact on 1 MOhm).
  let rgCount = 0;
  const seenSpice = new Set(['0']);
  for (const sp of map.values()) {
    if (seenSpice.has(sp)) continue;
    seenSpice.add(sp);
    body.push(`R_GND_${++rgCount} ${sp} 0 1e11`);
  }

  // For oscillator startup, preserve true DC bias (no UIC) and inject a brief 0.2 ms
  // 50 uA startup noise impulse that vanishes completely before steady-state measurement.
  if (analysis === 'tran' && net.oscillator && options.autoIc !== false && net.oscNodes?.netin) {
    const kickNode = N(net.oscNodes.netin);
    if (kickNode !== '0') {
      body.push(`I_OSC_KICK 0 ${kickNode} PULSE(0 50u 0.1m 10u 10u 0.2m 10)`);
    }
  }

  // Auto IC for Lab 08 integrator (feedback capacitor across OA output and inverting input)
  if (analysis === 'tran' && options.autoIc !== false) {
    for (const oa of (net.elements || []).filter(e => e.type === 'OA')) {
      const fbCap = (net.elements || []).find(e => e.type === 'C' &&
        ((e.a === oa.out && (e.b === oa.n || e.b === oa.p)) ||
         (e.b === oa.out && (e.a === oa.n || e.a === oa.p))));
      if (fbCap) {
        const outN = N(oa.out);
        if (outN !== '0') ic.push(`.ic v(${outN})=0`);
      }
    }
  }

  const lines = [
    `* Analog Lab 3D (${analysis}, ${realistic ? 'ngspice-realistic' : 'ngspice-simple'})`,
    '.options gmin=1e-12 rshunt=1e12 reltol=1e-3 abstol=1e-12 vntol=1e-6 itl1=300 itl4=100 method=gear',
    ...subckts,
    ...models,
    ...body,
    ...ic,
  ];

  if (analysis === 'tran') {
    const tstop = Number(options.tstop) || 0.005;
    const tstep = Number(options.tstep) || tstop / 400;
    const tstart = Number.isFinite(Number(options.tstart)) ? Number(options.tstart) : 0;
    const tmax = Number.isFinite(Number(options.tmax)) ? Number(options.tmax) : tstep;
    const uic = options.uic !== undefined ? options.uic : (ic.length > 0 || !!kickCap);
    lines.push(`.tran ${num(tstep)} ${num(tstop)} ${num(tstart)} ${num(tmax)}${uic ? ' uic' : ''}`);
  } else if (analysis === 'ac') {
    lines.push(`.ac dec ${num(options.acPoints || 20)} ${num(options.acStart || 1)} ${num(options.acStop || 1e5)}`);
  } else {
    lines.push('.op');
  }
  lines.push('.end');

  return {
    netlist: lines.join('\n') + '\n',
    nodeMap,
    reverseNodeMap,
    hasComplianceClamp,
    analysis,
  };
}
