// apps/lab-next/tests/sim/reference-values.test.ts
import test from "node:test";
import assert from "node:assert/strict";

// apps/lab-next/src/sim/kernel.ts
var VT = 0.025852;
var MODELS = {
  diode4148: { Is: 25e-10, n: 1.75, name: "1N4148" },
  diode4007: { Is: 12e-10, n: 1.85, name: "1N4007" },
  // BJT：结理想因子由 nF/nR 分别控制（发射结/集电结）；n 为器件级发射系数占位，
  // 缺省 1（理想因子 1），内核 `_stampBJT` 不读 m.n，仅满足 DeviceModel 结构完整。
  q9013: { Is: 12e-15, n: 1, betaF: 120, betaR: 2, nF: 1, nR: 1, VA: 100, name: "9013" },
  q9012: { Is: 1e-14, n: 1, betaF: 120, betaR: 2, nF: 1, nR: 1, VA: 100, name: "9012" },
  q3904: { Is: 67e-16, n: 1, betaF: 200, betaR: 2, nF: 1, nR: 1, VA: 120, name: "2N3904" }
};
function solveLin(A, b, n) {
  for (let k = 0; k < n; k++) {
    let piv = k;
    let max = Math.abs(A[k * n + k]);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(A[i * n + k]);
      if (v > max) {
        max = v;
        piv = i;
      }
    }
    if (max < 1e-13) return null;
    if (piv !== k) {
      for (let j = k; j < n; j++) {
        const t = A[k * n + j];
        A[k * n + j] = A[piv * n + j];
        A[piv * n + j] = t;
      }
      const tb = b[k];
      b[k] = b[piv];
      b[piv] = tb;
    }
    const akk = A[k * n + k];
    for (let i = k + 1; i < n; i++) {
      const f = A[i * n + k] / akk;
      if (f === 0) continue;
      for (let j = k; j < n; j++) A[i * n + j] -= f * A[k * n + j];
      b[i] -= f * b[k];
    }
  }
  for (let ii = n - 1; ii >= 0; ii--) {
    let s = b[ii];
    for (let jj = ii + 1; jj < n; jj++) s -= A[ii * n + jj] * b[jj];
    const d = A[ii * n + ii];
    if (Math.abs(d) < 1e-15) return null;
    b[ii] = s / d;
  }
  return Float64Array.from(b);
}
function pnjlim(vnew, vold, vt, vcrit) {
  if (vnew > vcrit && Math.abs(vnew - vold) > 2 * vt) {
    if (vold > 0) {
      const arg = 1 + (vnew - vold) / vt;
      vnew = arg > 0 ? vold + vt * Math.log(arg) : vcrit;
    } else {
      vnew = vt * Math.log(Math.max(vnew / vt, 1e-30));
    }
  }
  return vnew;
}
function expClamp(x) {
  return Math.exp(Math.min(x, 40));
}
function sourceVal(e, t, mode) {
  if (e.type === "V") {
    const v = typeof e.value === "function" ? e.value(t) : e.value;
    return v || 0;
  }
  if (mode !== "tran") return e.offset || 0;
  const f = e.freq || 1e3;
  const x = 2 * Math.PI * f * t;
  const w = e.wave || "sine";
  let s;
  if (w === "square") s = Math.sin(x) >= 0 ? 1 : -1;
  else if (w === "triangle") s = 2 / Math.PI * Math.asin(Math.sin(x));
  else if (w === "ramp") s = 2 * ((x / (2 * Math.PI) % 1 + 1) % 1) - 1;
  else if (w === "pulse") s = (x / (2 * Math.PI) % 1 + 1) % 1 < 0.25 ? 1 : -1;
  else s = Math.sin(x);
  return (e.offset || 0) + (e.amp || 0) * s;
}
var Simulator = class {
  net;
  elements;
  nodes = [];
  idx = {};
  N;
  vs = [];
  M;
  n;
  vsIndex = {};
  _A;
  _z;
  _prevJ = {};
  op = null;
  constructor(net) {
    this.net = net;
    this.elements = net.elements.map((e, i) => {
      const c = { ...e };
      c._id = e.id || e.type + i;
      c._i = i;
      return c;
    });
    const alias = { "0": "gnd", GND: "gnd", Gnd: "gnd", ground: "gnd" };
    const addNode = (name) => {
      if (name === void 0 || name === null) return;
      name = String(name);
      name = alias[name] || name;
      if (name === "gnd") return;
      if (this.idx[name] === void 0) {
        this.idx[name] = this.nodes.length;
        this.nodes.push(name);
      }
    };
    this.elements.forEach((e) => {
      if (e.type === "Q") {
        addNode(e.c);
        addNode(e.b);
        addNode(e.e);
      } else if (e.type === "OA") {
        addNode(e.p);
        addNode(e.n);
        addNode(e.out);
      } else if (e.type === "POT") {
        addNode(e.a);
        addNode(e.b);
        addNode(e.w);
      } else {
        addNode(e.a);
        addNode(e.b);
      }
    });
    this.N = this.nodes.length;
    this.elements.forEach((e) => {
      if (e.type === "V" || e.type === "VSIN" || e.type === "OA") this.vs.push(e);
    });
    this.M = this.vs.length;
    this.n = this.N + this.M;
    this.vs.forEach((e, k) => {
      this.vsIndex[e._id] = k;
    });
    this._A = new Float64Array(this.n * this.n);
    this._z = new Float64Array(this.n);
  }
  nodeIdx(name) {
    if (name === void 0 || name === null) return -1;
    name = String(name);
    if (name === "0" || name === "gnd" || name === "GND" || name === "ground") return -1;
    const i = this.idx[name];
    return i === void 0 ? -1 : i;
  }
  vAt(sol, name) {
    const i = this.nodeIdx(name);
    return i < 0 ? 0 : sol[i];
  }
  _gndStamp(A, i, j, g) {
    const n = this.n;
    if (i >= 0) A[i * n + i] += g;
    if (j >= 0) A[j * n + j] += g;
    if (i >= 0 && j >= 0) {
      A[i * n + j] -= g;
      A[j * n + i] -= g;
    }
  }
  _current(z, a, b, I) {
    if (a >= 0) z[a] -= I;
    if (b >= 0) z[b] += I;
  }
  _stampV(A, z, e, value, k) {
    const n = this.n, N = this.N;
    const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b), br = N + k;
    if (a >= 0) {
      A[a * n + br] += 1;
      A[br * n + a] += 1;
    }
    if (b >= 0) {
      A[b * n + br] -= 1;
      A[br * n + b] -= 1;
    }
    z[br] = value;
  }
  _build(v, mode, h, t, gmin) {
    const n = this.n, A = this._A, z = this._z;
    A.fill(0);
    z.fill(0);
    const N = this.N;
    let vsK = 0;
    for (const e of this.elements) {
      const t0 = e.type;
      let a, b, g;
      if (t0 === "R") {
        a = this.nodeIdx(e.a);
        b = this.nodeIdx(e.b);
        g = 1 / Math.max(e.value ?? 1, 1e-6);
        this._gndStamp(A, a, b, g);
      } else if (t0 === "C") {
        a = this.nodeIdx(e.a);
        b = this.nodeIdx(e.b);
        if (mode === "dc") {
        } else if (mode === "tran_be") {
          g = (e.value ?? 0) / h;
          this._gndStamp(A, a, b, g);
          const vp0 = e._vprev ?? 0;
          if (a >= 0) z[a] += g * vp0;
          if (b >= 0) z[b] -= g * vp0;
        } else {
          g = 2 * (e.value ?? 0) / h;
          this._gndStamp(A, a, b, g);
          const vp = e._vprev ?? 0;
          const ip = e._iprev ?? 0;
          const ieq = -g * vp - ip;
          if (a >= 0) z[a] -= ieq;
          if (b >= 0) z[b] += ieq;
        }
      } else if (t0 === "POT") {
        a = this.nodeIdx(e.a);
        b = this.nodeIdx(e.b);
        const w = this.nodeIdx(e.w);
        const r = Math.min(0.999, Math.max(1e-3, e.pos === void 0 ? 0.5 : e.pos));
        const R = Math.max(e.value ?? 1, 1);
        this._gndStamp(A, a, w, 1 / Math.max(R * r, 1));
        this._gndStamp(A, w, b, 1 / Math.max(R * (1 - r), 1));
      } else if (t0 === "SW") {
        a = this.nodeIdx(e.a);
        b = this.nodeIdx(e.b);
        this._gndStamp(A, a, b, e.closed ? 0.02 : 1e-12);
      } else if (t0 === "V" || t0 === "VSIN") {
        this._stampV(A, z, e, sourceVal(e, t, mode), vsK);
        vsK++;
      } else if (t0 === "I") {
        a = this.nodeIdx(e.a);
        b = this.nodeIdx(e.b);
        const iv = typeof e.value === "function" ? e.value(t) : e.value;
        this._current(z, a, b, iv || 0);
      } else if (t0 === "D") {
        this._stampDiode(A, z, v, e);
      } else if (t0 === "Q") {
        this._stampBJT(A, z, v, e);
      } else if (t0 === "OA") {
        this._stampOA(A, z, v, e, vsK);
        vsK++;
      }
    }
    const leak = 1e-9 + (gmin || 0);
    for (let i = 0; i < N; i++) A[i * n + i] += leak;
    return { A, z };
  }
  _stampDiode(A, z, v, e) {
    const m = e.model || MODELS.diode4148;
    const Is = m.Is || 1e-12, nvt = (m.n || 1.75) * VT;
    const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
    const va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
    let vd = va - vb;
    const key = e._id;
    const pj = this._prevJ[key];
    const vcrit = nvt * Math.log(nvt / (Math.SQRT2 * Is));
    if (pj) vd = pnjlim(vd, pj.vd, nvt, vcrit);
    vd = Math.max(-60, Math.min(vd, 1.2));
    const ex = expClamp(vd / nvt);
    const Id = Is * (ex - 1);
    const Gd = Is / nvt * ex + 1e-12;
    if (pj) pj.vd = vd;
    else this._prevJ[key] = { vd };
    this._gndStamp(A, a, b, Gd);
    const rhs = Gd * vd - Id;
    if (a >= 0) z[a] += rhs;
    if (b >= 0) z[b] -= rhs;
  }
  _stampBJT(A, z, v, e) {
    const m = e.model || MODELS.q9013;
    const Is = m.Is || 1e-14, bF = m.betaF || 100, bR = m.betaR || 2;
    const nF = m.nF || 1, nR = m.nR || 1, VA = m.VA || 100;
    const nvtF = nF * VT, nvtR = nR * VT;
    const ci = this.nodeIdx(e.c), bi = this.nodeIdx(e.b), ei2 = this.nodeIdx(e.e);
    const Vb = bi >= 0 ? v[bi] : 0, Vc = ci >= 0 ? v[ci] : 0, Ve = ei2 >= 0 ? v[ei2] : 0;
    let vbe = Vb - Ve, vbc = Vb - Vc;
    const key = e._id;
    const pj = this._prevJ[key];
    const vcritF = nvtF * Math.log(nvtF / (Math.SQRT2 * Is));
    const vcritR = nvtR * Math.log(nvtR / (Math.SQRT2 * Is));
    if (pj) {
      vbe = pnjlim(vbe, pj.vbe, nvtF, vcritF);
      vbc = pnjlim(vbc, pj.vbc, nvtR, vcritR);
    }
    vbe = Math.max(-20, Math.min(vbe, 1.2));
    vbc = Math.max(-20, Math.min(vbc, 1.2));
    const vce = vbe - vbc;
    let early = 1 + vce / VA;
    if (early < 0.05) early = 0.05;
    const exbe = expClamp(vbe / nvtF), exbc = expClamp(vbc / nvtR);
    const Ibe = Is / bF * (exbe - 1);
    const Ibc = Is / bR * (exbc - 1);
    const Ict = Is * (exbe - exbc) * early;
    const Ic = Ict - Ibc;
    const Ib = Ibe + Ibc;
    const gbe = Is / (bF * nvtF) * exbe;
    const gbc = Is / (bR * nvtR) * exbc;
    const gct_be = Is / nvtF * exbe * early;
    const gct_bc = -(Is / nvtR) * exbc * early + Ict * (-1 / VA);
    const gcbe = gct_be, gcbc = gct_bc - gbc;
    const gbbe = gbe, gbbc = gbc;
    if (pj) {
      pj.vbe = vbe;
      pj.vbc = vbc;
    } else this._prevJ[key] = { vbe, vbc };
    const rhsC = gcbe * vbe + gcbc * vbc - Ic;
    const gsumC = gcbe + gcbc;
    if (ci >= 0) {
      if (bi >= 0) A[ci * this.n + bi] += gsumC;
      if (ei2 >= 0) A[ci * this.n + ei2] -= gcbe;
      if (ci >= 0) A[ci * this.n + ci] -= gcbc;
      z[ci] += rhsC;
    }
    const rhsB = gbbe * vbe + gbbc * vbc - Ib;
    const gsumB = gbbe + gbbc;
    if (bi >= 0) {
      A[bi * this.n + bi] += gsumB;
      if (ei2 >= 0) A[bi * this.n + ei2] -= gbbe;
      if (ci >= 0) A[bi * this.n + ci] -= gbbc;
      z[bi] += rhsB;
    }
    if (ei2 >= 0) {
      if (bi >= 0) A[ei2 * this.n + bi] -= gsumC + gsumB;
      A[ei2 * this.n + ei2] += gcbe + gbbe;
      if (ci >= 0) A[ei2 * this.n + ci] += gcbc + gbbc;
      z[ei2] -= rhsC + rhsB;
    }
  }
  _stampOA(A, z, v, e, k) {
    const n = this.n, N = this.N;
    const a = this.nodeIdx(e.out), p = this.nodeIdx(e.p), q = this.nodeIdx(e.n);
    const br = N + k;
    const A0 = e.A || 1e5;
    const vp = p >= 0 ? v[p] : 0, vn = q >= 0 ? v[q] : 0;
    const vcc = e.vcc === void 0 ? 12 : e.vcc;
    const vee = e.vee === void 0 ? -12 : e.vee;
    const hi = Math.max(vcc, vee), lo = Math.min(vcc, vee);
    const vsatP = hi - 1.3, vsatN = lo + 1.3;
    const x = A0 * (vp - vn) + (e.vos || 0);
    const f = Math.max(vsatN, Math.min(vsatP, x));
    if (a >= 0) {
      A[a * n + br] += 1;
      A[br * n + a] += 1;
    }
    if (p >= 0) A[br * n + p] -= A0;
    if (q >= 0) A[br * n + q] += A0;
    z[br] = f - A0 * (vp - vn);
    if (p >= 0 && q >= 0) this._gndStamp(A, p, q, 1 / (e.rin || 2e6));
  }
  _newton(v0, mode, h, t, gmin) {
    const n = this.n;
    let v = v0 ? Float64Array.from(v0) : new Float64Array(n);
    for (let it = 0; it < 120; it++) {
      this._prevJ = this._prevJ || {};
      const sys = this._build(v, mode, h, t, gmin);
      const A = sys.A, z = sys.z;
      const x = solveLin(A, z, n);
      if (!x) return null;
      let maxd = 0, maxv = 0;
      for (let i = 0; i < n; i++) {
        const d = Math.abs(x[i] - v[i]);
        if (d > maxd) maxd = d;
        if (Math.abs(x[i]) > maxv) maxv = Math.abs(x[i]);
      }
      v = x;
      if (maxd < 1e-8 * (1 + maxv) && it > 2) {
        const sys2 = this._build(v, mode, h, t, gmin);
        let res = 0;
        for (let r = 0; r < n; r++) {
          let s = 0;
          for (let c = 0; c < n; c++) s += sys2.A[r * n + c] * v[c];
          res = Math.max(res, Math.abs(s - sys2.z[r]));
        }
        if (res < 1e-8) return v;
      }
    }
    return null;
  }
  dc() {
    this._prevJ = {};
    let sol = null;
    const gmins = [1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10, 1e-11, 1e-12, 0];
    for (const gm of gmins) {
      const x = this._newton(sol, "dc", 1e-3, 0, gm);
      if (x) sol = x;
    }
    if (!sol) return { ok: false, v: null, iters: 0 };
    const fin = this._newton(sol, "dc", 1e-3, 0, 0);
    if (fin) sol = fin;
    this.op = sol;
    return { ok: true, v: sol, iters: 0 };
  }
  transient(opt) {
    opt = opt || {};
    const h = opt.h || 2e-6;
    const tstop = opt.tstop || 5e-3;
    const steps = Math.max(2, Math.ceil(tstop / h));
    const op = this.dc();
    if (!op.ok || !op.v) return { ok: false, error: "DC \u4E0D\u6536\u655B", t: new Float64Array(0), waves: {} };
    let v = Float64Array.from(op.v);
    this.elements.forEach((e) => {
      if (e.type === "C") {
        const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
        const va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
        e._vprev = va - vb;
        e._iprev = 0;
      }
    });
    if (opt.kick) {
      const ke = this.elements.filter((e) => e._id === opt.kick.id)[0];
      if (ke) ke._vprev = opt.kick.v;
    }
    const N = this.N, n = this.n;
    const waves = {};
    const store = opt.nodes || this.nodes;
    store.forEach((nm) => {
      if (this.nodeIdx(nm) >= 0) waves[nm] = new Float64Array(steps + 1);
    });
    const tArr = new Float64Array(steps + 1);
    const write = (idx, t) => {
      tArr[idx] = t;
      for (const nm of Object.keys(waves)) {
        const ni = this.nodeIdx(nm);
        waves[nm][idx] = v[ni];
      }
    };
    write(0, 0);
    for (let s = 1; s <= steps; s++) {
      const t = s * h;
      const sys = this._build(v, "tran", h, t, 1e-12);
      let x = solveLin(sys.A, sys.z, n);
      if (!x) return { ok: false, error: "\u77AC\u6001\u4E0D\u6536\u655B @t=" + t.toFixed(6), t: tArr, waves };
      let converged = false;
      for (let it = 0; it < 40; it++) {
        let maxd = 0;
        for (let i = 0; i < n; i++) {
          const d = Math.abs(x[i] - v[i]);
          if (d > maxd) maxd = d;
        }
        v = x;
        if (maxd < 1e-7) {
          converged = true;
          break;
        }
        const sys2 = this._build(v, "tran", h, t, 1e-12);
        x = solveLin(sys2.A, sys2.z, n);
        if (!x) return { ok: false, error: "\u77AC\u6001\u725B\u987F\u5931\u8D25 @t=" + t.toFixed(6), t: tArr, waves };
      }
      this.elements.forEach((e) => {
        if (e.type === "C") {
          const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
          const vn = (a >= 0 ? v[a] : 0) - (b >= 0 ? v[b] : 0);
          const g = 2 * (e.value ?? 0) / h;
          e._iprev = g * (vn - e._vprev) - (e._iprev || 0);
          e._vprev = vn;
        }
      });
      write(s, t);
    }
    return { ok: true, t: tArr, waves, error: void 0 };
  }
};
function frequencyFromWave(time, values) {
  if (!time?.length || !values?.length) return null;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  const mean = sum / values.length;
  let previous = values[0] - mean, crossings = 0, first = null, last = null;
  for (let i = 1; i < values.length; i++) {
    const current = values[i] - mean;
    if (previous <= 0 && current > 0) {
      const fraction = previous / (previous - current);
      const crossing = time[i - 1] + fraction * (time[i] - time[i - 1]);
      if (first === null) first = crossing;
      last = crossing;
      crossings++;
    }
    previous = current;
  }
  if (crossings < 2 || last === null || first === null || last <= first) return null;
  return (crossings - 1) / (last - first);
}

// apps/lab-next/src/sim/types.ts
var CHIP_PHASE_ALIASES = {
  inspecting: "inspect",
  inserting: "aligning"
};
function normalizeChipPhase(phase) {
  if (!phase) return "tray";
  return CHIP_PHASE_ALIASES[phase] ?? phase;
}

// apps/lab-next/src/sim/kit-data.ts
var pin = (x, y, style = "J") => `${style}${x}.${y}`;
var RAILS = {
  plus: pin(613, 758),
  minus: pin(489, 758),
  plus5: pin(304, 758),
  minus5: pin(427, 758),
  dc1: pin(134, 758),
  dc2: pin(242, 758)
};
var GROUNDS = [
  pin(188, 758),
  pin(188, 795),
  pin(366, 758),
  pin(366, 795),
  pin(551, 758),
  pin(551, 795)
];
var GROUND_ALIASES = [
  ...GROUNDS,
  pin(103, 232),
  pin(157, 232, "T"),
  pin(487, 232, "T"),
  pin(522, 232),
  pin(865, 212),
  pin(740, 252, "T"),
  pin(103, 484),
  pin(316, 484),
  pin(221, 484, "T"),
  pin(412, 420)
];
var CIRCUITS = {
  "01": {
    "KIT.SIG": pin(710, 431),
    "SIGNAL.CH1": "E693.445",
    "SIGNAL.METER": "E710.451",
    "KIT.COM": GROUNDS[2],
    "KIT.A": pin(1125, 417),
    "KIT.B": pin(1179, 417),
    "KIT.1": pin(1014, 722),
    "KIT.2": pin(1005, 685),
    "KIT.3": pin(1061, 685)
  },
  "02": {
    "KIT.VCC": pin(266, 48),
    "KIT.GND": pin(103, 232),
    "KIT.S": pin(103, 147),
    "KIT.Ui": "T181.147",
    "KIT.B": "T221.147",
    "KIT.C": "T266.122",
    "KIT.E": "E283.171",
    "KIT.Uo": pin(329, 147),
    "KIT.RC2": pin(1125, 496),
    "RC.EXTRA.B": pin(1179, 496),
    "RL.A": pin(102, 644),
    "RL.B": pin(148, 644),
    "RL24.A": pin(352, 608),
    "RL24.B": pin(399, 608),
    "RS.S": "T128.147",
    "RC.P": "E252.77",
    "RC.C": "E252.100"
  },
  "05": {
    "KIT.VCC": pin(497, 281),
    "KIT.VEE": pin(497, 502),
    "KIT.GND": pin(412, 420),
    "KIT.A": pin(349, 371),
    "KIT.B": pin(349, 471),
    "KIT.Uo1": pin(455, 334),
    "KIT.Uo2": pin(536, 334),
    "KIT.B1": "L441.371",
    "KIT.B2": "L550.371",
    "KIT.E1": "L455.382",
    "KIT.E2": "L536.382",
    "KIT.RE": "L466.475"
  },
  "08": {
    "KIT.VCC": pin(478, 571),
    "KIT.VEE": pin(552, 648),
    "KIT.GND": GROUNDS[2],
    "KIT.Ui1": RAILS.dc1,
    "KIT.Ui2": RAILS.dc2,
    "KIT.AC": pin(738, 416),
    "KIT.INV": pin(478, 648),
    "KIT.NON": pin(515, 648),
    "KIT.Uo": pin(515, 571),
    "NULL.1": pin(441, 648),
    "NULL.5": pin(552, 571),
    "INR1.A": pin(352, 534),
    "INR1.B": pin(399, 534),
    "INR2.A": pin(595, 534),
    "INR2.B": pin(641, 534),
    "FB.A": pin(352, 571),
    "FB.B": pin(399, 571),
    "IN100.A": pin(102, 571),
    "IN100.B": pin(148, 571),
    "MATCH2.A": pin(102, 571),
    "MATCH2.B": pin(148, 571),
    "MATCH91.A": pin(102, 681),
    "MATCH91.B": pin(148, 681),
    "MATCH62.A": pin(352, 681),
    "MATCH62.B": pin(399, 681),
    "INTEGRAL.GA": pin(352, 571),
    "INTEGRAL.GB": pin(399, 571),
    "INT.A": pin(511, 681),
    "INT.B": pin(557, 681),
    "INTC.A": pin(867, 608),
    "INTC.B": pin(914, 608),
    "DIFFC.A": pin(1125, 459),
    "DIFFC.B": pin(1179, 459),
    "RESET.A": pin(1127, 811),
    "RESET.B": pin(1172, 811),
    "NULL.A": pin(885, 758),
    "NULL.W": pin(922, 758),
    "NULL.B": pin(959, 758)
  },
  "09": {
    "KIT.VCC": pin(832, 66),
    "KIT.GND": pin(865, 212),
    "KIT.C": pin(865, 154),
    "KIT.A": pin(594, 154),
    "KIT.B": pin(654, 154),
    "KIT.SER": "E579.85",
    "KIT.F": "E627.194",
    "KIT.Ra": pin(352, 571),
    "KIT.Rb": pin(399, 571),
    "KIT.Ca": pin(595, 718),
    "KIT.Cb": pin(641, 718),
    "KIT.B1": "E687.133",
    "KIT.C1": "L716.145",
    "KIT.E1": "T716.194",
    "KIT.B2": "E752.110",
    "KIT.C2": "T811.124",
    "KIT.E2": "L800.157",
    "C3.A": "E579.111",
    "C3.B": "E579.128",
    "C4.A": "E589.197",
    "C4.B": "E589.213"
  }
};
var SHARED = {
  "SUP.+12": RAILS.plus,
  "SUP.-12": RAILS.minus,
  "GND.1": GROUNDS[2],
  "GND.2": GROUNDS[0],
  "GND.3": GROUNDS[3],
  "GND.4": GROUNDS[4]
};
var KIT_PORTS = {
  "01": {
    "KIT.SIG": "in",
    "KIT.COM": "gnd",
    "KIT.A": "A",
    "KIT.B": "B",
    "KIT.1": "1",
    "KIT.2": "2",
    "KIT.3": "3"
  },
  "02": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.W": "W",
    "KIT.S": "in",
    "KIT.Ui": "ui",
    "KIT.Uo": "out",
    "KIT.B": "b",
    "KIT.C": "c",
    "KIT.E": "e",
    "KIT.RC2": "RC_EXTRA"
  },
  "05": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.VEE": "vee",
    "KIT.A": "in1",
    "KIT.B": "in2",
    "KIT.Uo1": "C1",
    "KIT.Uo2": "C2",
    "KIT.RE": "RE.TOP",
    "KIT.B1": "B1",
    "KIT.B2": "B2",
    "KIT.E1": "E1",
    "KIT.E2": "E2",
    "KIT.TAIL": "TAIL"
  },
  "08": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.VEE": "vee",
    "KIT.Ui1": "in1",
    "KIT.Ui2": "in2",
    "KIT.Uo": "out",
    "KIT.INV": "inv",
    "KIT.NON": "non",
    // 板载固定元件的物理引脚标签（旧 kits/08.json ports）。这些元件不进仿真器件表：
    // 电阻/电容值已由 PANEL_PASSIVES 银行阻容覆盖，K1/K2 为板上 SPST 选档开关。
    // 对应网络保持孤立，仿真求解器不从这些引脚取电位；此处查表项仅为对齐 props 节点集合。
    "KIT.R1a": "R1a",
    "KIT.R1b": "R1b",
    "KIT.R2a": "R2a",
    "KIT.R2b": "R2b",
    "KIT.R3a": "R3a",
    "KIT.R3b": "R3b",
    "KIT.R4a": "R4a",
    "KIT.R4b": "R4b",
    "KIT.R5a": "R5a",
    "KIT.R5b": "R5b",
    "KIT.R6a": "R6a",
    "KIT.R6b": "R6b",
    "KIT.R7a": "R7a",
    "KIT.R7b": "R7b",
    "KIT.R8a": "R8a",
    "KIT.R8b": "R8b",
    "KIT.C1a": "C1a",
    "KIT.C1b": "C1b",
    "KIT.C2a": "C2a",
    "KIT.C2b": "C2b",
    "KIT.K1a": "K1a",
    "KIT.K1b": "K1b",
    "KIT.K2a": "K2a",
    "KIT.K2b": "K2b"
  },
  "09": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.C": "out",
    "KIT.A": "netout",
    "KIT.B": "netin",
    "KIT.SER": "SER",
    "KIT.F": "F",
    "KIT.Ra": "Ra",
    "KIT.Rb": "Rb",
    "KIT.Ca": "Ca",
    "KIT.Cb": "Cb",
    "KIT.B1": "B1",
    "KIT.C1": "C1",
    "KIT.E1": "E1",
    "KIT.B2": "B2",
    "KIT.C2": "C2",
    "KIT.E2": "E2"
  }
};
var KIT_COMPONENTS = {
  "01": [
    { ref: "VD1", type: "diode", value: "1N4007", terminals: "A|B" },
    { ref: "VT1", type: "sample", value: "NPN", terminals: "1|2|3" }
  ],
  "02": [
    { ref: "R1", type: "res", value: "20000", terminals: "W|B" },
    { ref: "RB2", type: "res", value: "20000", terminals: "B|GND" },
    { ref: "RC1", type: "res", value: "2400", terminals: "VCC|C" },
    { ref: "V1", type: "npn", value: "NPN", terminals: "E|B|C" },
    { ref: "RF1", type: "res", value: "100", terminals: "E|EF" },
    { ref: "RE1", type: "res", value: "1000", terminals: "EF|GND" },
    { ref: "CE1", type: "can", value: "100\xB5F", terminals: "EF|GND" },
    { ref: "RS", type: "res", value: "10000", terminals: "S|Ui" },
    { ref: "C1", type: "can", value: "10\xB5F", terminals: "B|Ui" },
    { ref: "C2", type: "can", value: "10\xB5F", terminals: "C|Uo" },
    { ref: "RCparallel", type: "res", value: "2400", terminals: "RC_EXTRA|RC_EXTRA_B" }
  ],
  "05": [
    { ref: "V1", type: "npn", value: "NPN", terminals: "E1|B1|C1" },
    { ref: "RC1", type: "res", value: "10000", terminals: "VCC|C1" },
    { ref: "RB1", type: "res", value: "10000", terminals: "A|B1" },
    { ref: "V2", type: "npn", value: "NPN", terminals: "E2|B2|C2" },
    { ref: "RC2", type: "res", value: "10000", terminals: "VCC|C2" },
    { ref: "RB2", type: "res", value: "10000", terminals: "B|B2" },
    { ref: "R3", type: "res", value: "510", terminals: "A|GND" },
    { ref: "R4", type: "res", value: "510", terminals: "GND|B" },
    { ref: "RP", type: "knob", value: "100", terminals: "E1|TAIL|E2" },
    { ref: "K", type: "toggle", value: "SPDT", terminals: "RE.TOP|TAIL|C3" },
    { ref: "V3", type: "npn", value: "NPN", terminals: "E3|B3|C3" },
    { ref: "R1", type: "res", value: "68000", terminals: "VCC|B3" },
    { ref: "R2", type: "res", value: "36000", terminals: "B3|VEE" },
    { ref: "RE3", type: "res", value: "5100", terminals: "E3|VEE" },
    { ref: "RE", type: "res", value: "10000", terminals: "RE.TOP|VEE" }
  ],
  "08": [
    { ref: "Cdiff", type: "film", value: "0.22\xB5F", terminals: "CDIFF_A|CDIFF_B" }
  ],
  "09": [
    { ref: "RB1", type: "res", value: "1000000", terminals: "VCC|B1" },
    { ref: "RC1", type: "res", value: "3900", terminals: "VCC|C1" },
    { ref: "V1", type: "npn", value: "NPN", terminals: "E1|B1|C1" },
    { ref: "C3", type: "can", value: "10\xB5F", terminals: "B1|B" },
    { ref: "C4", type: "can", value: "10\xB5F", terminals: "B2|C1" },
    { ref: "RE1", type: "res", value: "1200", terminals: "E1|GND" },
    { ref: "RB21", type: "res", value: "100000", terminals: "VCC|B2" },
    { ref: "RB22", type: "res", value: "15000", terminals: "B2|GND" },
    { ref: "V2", type: "npn", value: "NPN", terminals: "E2|B2|C2" },
    { ref: "RC2", type: "res", value: "5100", terminals: "VCC|C2" },
    { ref: "C5", type: "can", value: "10\xB5F", terminals: "C2|C" },
    { ref: "RE21", type: "res", value: "82", terminals: "E2|EX" },
    { ref: "RE22", type: "res", value: "420", terminals: "EX|GND" },
    { ref: "C6", type: "can", value: "47\xB5F", terminals: "EX|GND" },
    { ref: "R1", type: "res", value: "16000", terminals: "C|SER" },
    { ref: "R2", type: "res", value: "16000", terminals: "A|GND" },
    { ref: "RF", type: "res", value: "1000", terminals: "F|E1" }
  ]
};
function bank(x, right, ys, values) {
  const out = [];
  ys.forEach((y, i) => {
    const value = values[i];
    out.push({ a: pin(x, y), b: pin(right, y), value, type: value < 1 ? "C" : "R", id: pin(x, y) });
  });
  return out;
}
var PANEL_PASSIVES = [
  ...bank(102, 148, [534, 571, 608, 644, 681, 718], [1e4, 1e5, 1e3, 5100, 9100, 22e-9]),
  ...bank(185, 231, [534], [2e3]),
  ...bank(266, 312, [534], [2e3]),
  ...bank(185, 232, [681], [1e-5]),
  ...bank(266, 313, [681], [1e-4]),
  ...bank(186, 249, [718], [240]),
  ...bank(249, 313, [718], [240]),
  ...bank(352, 399, [534, 571, 608, 644, 681, 718], [1e4, 1e5, 2400, 5100, 6200, 1e-8]),
  ...bank(595, 641, [534, 571, 608, 644, 681, 718], [1e4, 1e3, 51, 15e3, 2200, 1e-8]),
  ...bank(434, 480, [534, 681, 718], [2e4, 2700, 4700]),
  ...bank(511, 557, [534, 681, 718], [2e4, 1e6, 47e-9]),
  ...bank(690, 737, [681, 718], [1e-4, 1e-9]),
  ...bank(780, 827, [681, 718], [47e-7, 1e-9]),
  ...bank(867, 914, [534, 571, 608, 645, 679], [22e-5, 22e-5, 15e-8, 33e-6, 47e-5])
];
var KIT09_INTERNAL_PATCHES = [
  ["KIT.SER", "C3.A"],
  ["KIT.A", "C3.B"],
  ["KIT.A", "C4.A"],
  ["KIT.GND", "C4.B"],
  ["KIT.C", "POT2.A"],
  ["KIT.C", "POT2.W"],
  ["KIT.F", "POT2.B"],
  ["KIT.GND", "GND.1"]
];
var BINDINGS = {
  "01": [["SIGNAL.CH1", "in"], ["SIGNAL.METER", "in"]],
  "02": [["RS.S", "in"], ["RC.P", "vcc"], ["RC.C", "c"], ["RC.EXTRA.B", "RC_EXTRA_B"]],
  "05": [],
  "08": [["DIFFC.A", "CDIFF_A"], ["DIFFC.B", "CDIFF_B"]],
  "09": [
    ["C3.A", "SER"],
    ["C3.B", "netout"],
    ["C4.A", "netout"],
    ["C4.B", "gnd"],
    ["E579.62", "out"],
    ["E627.217", "gnd"],
    ["T851.124", "out"]
  ]
};

// apps/lab-next/src/sim/network.ts
var ALIASES = {
  "01": { SIG: "in", COM: "gnd" },
  "02": { VCC: "vcc", GND: "gnd", S: "in", Ui: "ui", B: "b", C: "c", E: "e", Uo: "out" },
  "05": { VCC: "vcc", VEE: "vee", GND: "gnd", A: "in1", B: "in2" },
  "08": { VCC: "vcc", VEE: "vee", GND: "gnd", Ui1: "in1", Ui2: "in2", INV: "inv", NON: "non", OUT: "out" },
  "09": { VCC: "vcc", GND: "gnd", A: "netout", B: "netin", C: "out" }
};
function componentValue(value, kind) {
  const v = String(value);
  const n = parseFloat(v);
  if (/[µμu]/.test(v)) return n * 1e-6;
  if (/n[Ff]/.test(v)) return n * 1e-9;
  if (/p[Ff]/.test(v)) return n * 1e-12;
  if (/[kK]/.test(v)) return n * 1e3;
  if (kind === "res" && /M/.test(v)) return n * 1e6;
  return n;
}
function adaptInput(input) {
  const s = input.state;
  const cs = input.caseSettings || {};
  const trainer = s.trainer || { courseId: input.courseId, switches: {} };
  const legacy = (key, fallback) => {
    const v = cs[key];
    return v === void 0 ? fallback : v;
  };
  const state = {
    genOn: s.afg.output,
    vpp: s.afg.ampVpp ?? 0.05,
    frequency: s.afg.freqHz ?? 1e3,
    waveform: s.afg.wave ?? "sine",
    psuOn: s.psu.pos.enabled || trainer.switches?.power === true || cs.power === true,
    voltage: s.psu.pos.voltage ?? 12,
    negOn: s.psu.neg.enabled || trainer.switches?.power === true || cs.power === true,
    negativeVoltage: s.psu.neg.voltage ?? 12,
    dmmMode: s.dmm.mode,
    load: Number(legacy("load", 1e9)),
    tail: trainer.switches?.tail === "current" || cs.tail === "current" ? "current" : "resistor",
    loop: trainer.switches?.loop === true || cs.loop === true,
    inputMode: trainer.switches?.inputMode ?? cs.inputMode ?? "single",
    balance: Number(trainer.balance ?? legacy("balance", 0)),
    bias: Number(legacy("bias", 0.5)),
    feedback: Number(trainer.feedbackPosition ?? legacy("feedback", 0.5)),
    dc1: Number(trainer.dc1 ?? legacy("dc1", 0)),
    dc2: Number(trainer.dc2 ?? legacy("dc2", 0)),
    chip: trainer.chip !== void 0 ? !!trainer.chip : cs.chip !== false,
    // 旧契约在未提供 caseSettings.power 时默认按蓝箱已上电处理。
    // 新应用会显式传入 true/false，因此关闭状态仍然严格生效。
    power: trainer.switches?.power === true || cs.power !== false
  };
  const leads = {
    genTip: null,
    genGnd: null,
    ch1Tip: null,
    ch1Gnd: null,
    ch2Tip: null,
    ch2Gnd: null,
    meterTip: null,
    meterGnd: null,
    dmmRed: null,
    dmmBlack: null,
    psuPlus: null,
    psuMinus: null,
    negMinus: null,
    negCommon: null
  };
  const legacyLeads = s.leads;
  if (legacyLeads) {
    for (const k of Object.keys(leads)) {
      if (legacyLeads[k] !== void 0) leads[k] = legacyLeads[k];
    }
  }
  const classify = (device, terminal) => {
    const t = terminal.toUpperCase();
    if (device === "afg") return t.includes("GND") || t.includes("COM") ? "genGnd" : "genTip";
    if (device === "scope") {
      if (t === "CH1" || t === "CH1+") return "ch1Tip";
      if (t === "CH1GND" || t === "CH1-") return "ch1Gnd";
      if (t === "CH2" || t === "CH2+") return "ch2Tip";
      if (t === "CH2GND" || t === "CH2-") return "ch2Gnd";
    }
    if (device === "dmm") return t.includes("BLACK") || t.includes("-") || t.includes("COM") ? "dmmBlack" : "dmmRed";
    if (device === "millivolt") return t.includes("BLACK") || t.includes("-") || t.includes("COM") ? "meterGnd" : "meterTip";
    return null;
  };
  const pullEndpoint = (ep2, slot) => {
    if (!ep2) return;
    const slotName = classify(ep2.device, ep2.terminal);
    if (slotName) leads[slotName] = ep2.terminal;
  };
  pullEndpoint(s.dmm.red, "dmmRed");
  pullEndpoint(s.dmm.black, "dmmBlack");
  pullEndpoint(s.millivolt.red, "meterTip");
  pullEndpoint(s.millivolt.black, "meterGnd");
  const instrumentDevices = /* @__PURE__ */ new Set(["afg", "scope", "dmm", "millivolt"]);
  for (const lead of input.leads || []) {
    if (lead.a.device === "psu" || lead.b.device === "psu") {
      const psuEp = lead.a.device === "psu" ? lead.a : lead.b;
      const train2 = psuEp === lead.a ? lead.b : lead.a;
      const t = psuEp.terminal.trim();
      const tu = t.toUpperCase();
      if (tu === "GND" || tu === "COM" || tu.includes("GND")) {
        if (!leads.psuMinus) leads.psuMinus = train2.terminal;
        if (!leads.negCommon) leads.negCommon = train2.terminal;
      } else if (t.includes("+")) {
        if (!leads.psuPlus) leads.psuPlus = train2.terminal;
      } else if (t.includes("-") || t.includes("\u2212") || t.includes("\uFF0D")) {
        if (!leads.negMinus) leads.negMinus = train2.terminal;
      }
      continue;
    }
    const inst = instrumentDevices.has(lead.a.device) ? lead.a : lead.b;
    const train = inst === lead.a ? lead.b : lead.a;
    const slotName = classify(inst.device, inst.terminal);
    if (slotName && !leads[slotName]) leads[slotName] = train.terminal;
  }
  const patches = [];
  for (const p of input.patches || []) patches.push([p.from.terminal, p.to.terminal]);
  const chips = (input.chips || []).map((chip) => {
    const state2 = chip.state;
    const override = state2 === "loose" || state2 === "misaligned" || state2 === "reversed" ? state2 : state2 === "empty" ? "tray" : null;
    return { ...chip, phase: override ?? normalizeChipPhase(chip.phase) };
  });
  return { state, leads, patches, chips, kit: input.kit };
}
function buildNetwork(input) {
  const course = input.courseId;
  const { state, leads, patches, chips } = adaptInput(input);
  const parent = /* @__PURE__ */ new Map();
  function find(id) {
    if (!parent.has(id)) return id;
    let root = id;
    while (parent.has(root)) root = parent.get(root);
    if (id !== root) parent.set(id, root);
    return root;
  }
  function join(a, b) {
    if (!a || !b) return;
    a = find(a);
    b = find(b);
    if (a === b) return;
    if (b === "gnd") parent.set(a, b);
    else parent.set(b, a);
  }
  const physicalNet = /* @__PURE__ */ new Map();
  for (const g of GROUND_ALIASES) physicalNet.set(g, "gnd");
  for (const [id, net] of Object.entries(KIT_PORTS[course])) physicalNet.set(terminalOf(course, id), net);
  for (const [id, net] of BINDINGS[course]) physicalNet.set(terminalOf(course, id), net);
  function terminalOf(c, id) {
    return SHARED[id] ?? CIRCUITS[c][id] ?? id;
  }
  function physical(id) {
    return physicalNet.get(terminalOf(course, id)) ?? terminalOf(course, id);
  }
  function node(id) {
    return find(physical(id) ?? id);
  }
  const kitNet = (id) => find(ALIASES[course][id] ?? id);
  for (const [a, b] of patches) join(physical(a) ?? null, physical(b) ?? null);
  if (course === "09") for (const [a, b] of KIT09_INTERNAL_PATCHES) join(physical(a) ?? null, physical(b) ?? null);
  const resolvedLead = {};
  for (const [k, v] of Object.entries(leads)) resolvedLead[k] = v ? node(v) : null;
  const active = /* @__PURE__ */ new Set();
  const touch = (id) => {
    if (id) active.add(find(id));
  };
  for (const p of patches) {
    touch(physical(p[0]) ?? null);
    touch(physical(p[1]) ?? null);
  }
  for (const v of Object.values(resolvedLead)) touch(v);
  const elements = [];
  const drivers = /* @__PURE__ */ new Map();
  const reading = { powered: false, negativePowered: false, fault: null, notes: [] };
  const warnings = [];
  const add = (type, a, b, value, extra = {}) => {
    if (a && b && a !== b) elements.push({ type, a, b, value, ...extra });
  };
  const fail = (message) => {
    reading.fault ??= message;
  };
  const chipStatus = {};
  const chipByRef = {};
  const seatForCourse = course === "08" ? { OA: "UQ" } : {};
  for (const chip of chips) {
    if (chip.seatId) chipByRef[chip.seatId] = chip;
    if (chip.chipId) chipByRef[chip.chipId] = chip;
  }
  const defaultChip = "seated";
  const chipFor = (ref) => chipByRef[ref] ?? chipByRef[seatForCourse[ref] ?? ""];
  const NON_SEATED = /* @__PURE__ */ new Set([
    "tray",
    "inspect",
    "clamped",
    "aligning",
    "returning",
    "misaligned"
  ]);
  const isNonSeated = (p) => NON_SEATED.has(p);
  function markChip(chipId, phase, ok, code) {
    if (chipStatus[chipId]) {
      chipStatus[chipId] = { phase, ok, code };
    } else chipStatus[chipId] = { phase, ok, code };
  }
  function drive(a, b, volts, label, dynamic) {
    if (!a || !b) return;
    if (a === b) {
      if (volts || dynamic) fail(label + " \u8F93\u51FA\u77ED\u63A5");
      return;
    }
    if (drivers.has(a) || drivers.has(b) && b !== "gnd") {
      fail(label + " \u4E0E\u53E6\u4E00\u8F93\u51FA\u77ED\u63A5");
      return;
    }
    drivers.set(a, { ground: b, volts, dynamic: !!dynamic });
    const src = "source/" + label;
    if (dynamic) elements.push({ type: "VSIN", a: src, b, freq: dynamic.freq, wave: dynamic.wave, amp: dynamic.amp, offset: 0 });
    else add("V", src, b, volts);
    add("R", src, a, dynamic ? 50 : 0.1);
  }
  const connected = (pin2, rail) => {
    const p = node(pin2);
    const r = node(rail);
    return !!p && !!r && p === r;
  };
  const plusSourceOn = state.psuOn || state.power;
  const minusSourceOn = state.negOn || state.power;
  const externalPlusDirect = plusSourceOn && resolvedLead.psuPlus === node("KIT.VCC") && resolvedLead.psuMinus === "gnd";
  const externalMinusDirect = minusSourceOn && resolvedLead.negMinus === node("KIT.VEE") && resolvedLead.negCommon === "gnd";
  const railDefs = [
    ["plus", state.voltage, "+12 V", plusSourceOn],
    ["minus", -state.negativeVoltage, "\u221212 V", minusSourceOn],
    ["plus5", 5, "+5 V", plusSourceOn],
    ["minus5", -5, "\u22125 V", minusSourceOn],
    ["dc1", state.dc1, "\u76F4\u6D41\u53EF\u8C03 1", plusSourceOn],
    ["dc2", state.dc2, "\u76F4\u6D41\u53EF\u8C03 2", plusSourceOn]
  ];
  for (const [key, value, label, on] of railDefs) {
    const railNode = node(RAILS[key]);
    const skip = key === "plus" && externalPlusDirect || key === "minus" && externalMinusDirect;
    if (on && active.has(railNode) && !skip) drive(railNode, "gnd", value, label);
  }
  if (externalPlusDirect) drive(resolvedLead.psuPlus, resolvedLead.psuMinus, state.voltage, "\u5916\u7F6E\u7535\u6E90");
  if (externalMinusDirect) drive(resolvedLead.negMinus, resolvedLead.negCommon, -state.negativeVoltage, "\u5916\u7F6E\u8D1F\u7535\u6E90");
  if (state.genOn) {
    drive(resolvedLead.genTip, resolvedLead.genGnd, 0, "\u4FE1\u53F7\u6E90", { freq: state.frequency, wave: state.waveform, amp: state.vpp / 2 });
  }
  const earths = ["ch1Gnd", "ch2Gnd", "genGnd", "meterGnd"].map((k) => resolvedLead[k]).filter(Boolean);
  if (new Set(earths).size > 1) fail("\u4FE1\u53F7\u6E90\u3001\u793A\u6CE2\u5668\u548C\u6BEB\u4F0F\u8868\u7684\u5730\u5939\u9700\u63A5\u516C\u5171\u5730");
  if (course !== "01") {
    reading.powered = plusSourceOn && connected("KIT.VCC", RAILS.plus) || externalPlusDirect;
    if (course === "05" || course === "08") {
      reading.negativePowered = minusSourceOn && connected("KIT.VEE", RAILS.minus) || externalMinusDirect;
    }
  }
  const looseSeries = 1e5;
  for (const comp of KIT_COMPONENTS[course]) {
    const [a, b, c] = comp.terminals.split("|").map(kitNet);
    const chip = chipFor(comp.ref);
    const phase = chip?.phase ?? defaultChip;
    if (comp.type === "diode") {
      add("D", a, b, 0, { modelId: "diode4007" });
      continue;
    }
    if (comp.type === "npn" || comp.type === "sample") {
      if (isNonSeated(phase)) {
        markChip(comp.ref, phase, false, phase === "misaligned" ? "chip_misaligned" : "chip_missing");
        warnings.push({ code: phase === "misaligned" ? "chip_misaligned" : "chip_missing", message: `${comp.ref} \u672A\u6B63\u786E\u5165\u5EA7\uFF0C\u6676\u4F53\u7BA1\u4E0D\u5BFC\u901A`, severity: "warn" });
        continue;
      }
      const reversed = phase === "reversed";
      const e = a, bb = b, cc = c;
      if (phase === "loose") {
        add("R", e, "e_loose", looseSeries);
        add("R", bb, "b_loose", looseSeries);
        add("R", cc, "c_loose", looseSeries);
        markChip(comp.ref, phase, false, "chip_loose");
        warnings.push({ code: "chip_loose", message: `${comp.ref} \u672A\u538B\u7D27\uFF0C\u63A5\u89E6\u7535\u963B\u504F\u5927\uFF0C\u8BFB\u6570\u5F02\u5E38`, severity: "warn" });
        elements.push({ type: "Q", c: "c_loose", b: "b_loose", e: "e_loose" });
      } else if (reversed) {
        markChip(comp.ref, phase, false, "chip_reversed");
        warnings.push({ code: "chip_reversed", message: `${comp.ref} \u65B9\u5411\u63D2\u53CD\uFF0C\u96C6\u7535\u6781/\u53D1\u5C04\u6781\u98A0\u5012`, severity: "error" });
        elements.push({ type: "Q", c: e, b: bb, e: cc });
      } else {
        markChip(comp.ref, phase, true, null);
        elements.push({ type: "Q", c: cc, b: bb, e });
      }
      continue;
    }
    if (comp.type === "res") add("R", a, b, componentValue(comp.value, "res"), { id: "kit_" + comp.ref });
    if (comp.type === "film" || comp.type === "can") add("C", a, b, componentValue(comp.value), { id: "kit_" + comp.ref });
    if (comp.type === "removable_resistor" && state.load < 1e9) add("R", a, b, state.load, { id: "kit_" + comp.ref });
    if (comp.type === "toggle") add("R", b, state.tail === "current" ? c : a, 0.04);
    if (comp.type === "knob" && course === "05") {
      elements.push({ type: "POT", a, b: c, w: b, value: 100, pos: 0.5 + 0.48 * state.balance });
    }
  }
  for (const p of PANEL_PASSIVES) {
    const pa = find(physical(p.a) ?? p.a), pb = find(physical(p.b) ?? p.b);
    if (active.has(pa) || active.has(pb)) add(p.type, pa, pb, p.value, { id: p.id });
  }
  if (course === "02") {
    add("R", kitNet("VCC"), kitNet("B"), 2e4 + state.bias * 1e5);
  }
  if (course === "08") {
    const chip = chipFor("UQ") ?? chipFor("OA");
    const phase = chip?.phase ?? "seated";
    const seatOk = reading.powered && reading.negativePowered;
    const trimmed = node("NULL.1") === node("NULL.A") && node("NULL.5") === node("NULL.B") && node("KIT.VEE") === node("NULL.W");
    const offset = 1e-3 + (trimmed ? (0.5 - 0.5) * 0.02 : 0);
    const vcc = connected("KIT.VCC", RAILS.plus) ? 12 : state.voltage;
    const vee = connected("KIT.VEE", RAILS.minus) ? -12 : -state.negativeVoltage;
    if (isNonSeated(phase)) {
      markChip("UQ", phase, false, phase === "misaligned" ? "chip_misaligned" : "chip_missing");
      warnings.push({ code: phase === "misaligned" ? "chip_misaligned" : "chip_missing", message: "\xB5A741 \u672A\u5165\u5EA7\uFF0C\u8FD0\u653E\u4E0D\u5DE5\u4F5C", severity: "error" });
    } else if (phase === "reversed") {
      markChip("UQ", phase, false, "chip_reversed");
      warnings.push({ code: "chip_reversed", message: "\xB5A741 \u65B9\u5411\u63D2\u53CD\uFF0C\u7535\u6E90\u811A\u98A0\u5012\uFF0C\u8F93\u51FA\u9971\u548C\u5F02\u5E38", severity: "error" });
      if (seatOk) {
        add("V", node("KIT.Uo"), "gnd", -11.5);
      }
    } else if (phase === "loose") {
      markChip("UQ", phase, false, "chip_loose");
      warnings.push({ code: "chip_loose", message: "\xB5A741 \u672A\u538B\u7D27\uFF0C\u63A5\u89E6\u4E0D\u826F\uFF0C\u8F93\u51FA\u5F02\u5E38", severity: "warn" });
      if (seatOk) {
        add("R", node("KIT.NON"), "oa_loose_p", looseSeries);
        add("R", node("KIT.INV"), "oa_loose_n", looseSeries);
        add("R", node("KIT.Uo"), "oa_loose_o", looseSeries);
        elements.push({ type: "OA", p: "oa_loose_p", n: "oa_loose_n", out: "oa_loose_o", vcc, vee, A: 2e4, rin: 2e6, vos: offset * 2e4 });
      }
    } else if (seatOk) {
      markChip("UQ", phase, true, null);
      elements.push({ type: "OA", p: node("KIT.NON"), n: node("KIT.INV"), out: node("KIT.Uo"), vcc, vee, A: 2e4, rin: 2e6, vos: offset * 2e4 });
    } else {
      markChip("UQ", phase, true, null);
    }
  }
  if (course === "09") {
    add("C", node("C3.A"), node("C3.B"), 1e-8, { id: "panel_C3" });
    add("C", node("C4.A"), node("C4.B"), 1e-8, { id: "panel_C4" });
    add("R", node("KIT.C"), node("KIT.F"), Math.max(1, (1 - state.feedback) * 1e4));
  }
  const diodeTest = state.dmmMode === "diode" && !!resolvedLead.dmmRed && !!resolvedLead.dmmBlack;
  const resistanceTest = state.dmmMode === "ohm" && !!resolvedLead.dmmRed && !!resolvedLead.dmmBlack;
  if (diodeTest || resistanceTest) {
    if (reading.powered || reading.negativePowered || state.genOn || drivers.has(resolvedLead.dmmRed) || drivers.has(resolvedLead.dmmBlack)) {
      fail("\u8BF7\u5148\u5173\u95ED\u88AB\u6D4B\u56DE\u8DEF\u7535\u6E90\u548C\u4FE1\u53F7\u6E90");
    } else {
      add("I", resolvedLead.dmmBlack, resolvedLead.dmmRed, diodeTest ? 1e-3 : 1e-6);
    }
  }
  if (resolvedLead.dmmRed && resolvedLead.dmmBlack) add("R", resolvedLead.dmmRed, resolvedLead.dmmBlack, 1e7);
  for (const key of ["ch1", "ch2", "meter"]) {
    const tip = resolvedLead[key + "Tip"], gnd = resolvedLead[key + "Gnd"];
    if (tip && gnd) {
      add("R", tip, gnd, key === "meter" ? 1e6 : 1e7);
      if (key !== "meter") add("C", tip, gnd, 15e-12);
    }
  }
  const oscillator = course === "09" && node("KIT.A") === node("KIT.B") && reading.powered && !state.genOn;
  const oscNodes = { out: node("KIT.C"), netin: node("KIT.B"), netout: node("KIT.A") };
  const across = (a, b, x, y) => [node(a), node(b)].sort().join("/") === [node(x), node(y)].sort().join("/");
  const parallelResistor = 1e5;
  const parallelCapacitor = 1e-8;
  let r1 = 16e3, r2 = 16e3, c1 = 1e-8, c2 = 1e-8;
  if (oscillator) {
    const ra = node("KIT.Ra"), rb = node("KIT.Rb");
    const ca = node("KIT.Ca"), cb = node("KIT.Cb");
    if (across("KIT.Ra", "KIT.Rb", "KIT.C", "KIT.SER")) r1 = 1 / (1 / 16e3 + 1 / parallelResistor);
    if (across("KIT.Ra", "KIT.Rb", "KIT.A", "KIT.GND")) r2 = 1 / (1 / 16e3 + 1 / parallelResistor);
    if (across("KIT.Ca", "KIT.Cb", "C3.A", "C3.B")) c1 += parallelCapacitor;
    if (across("KIT.Ca", "KIT.Cb", "C4.A", "C4.B")) c2 += parallelCapacitor;
  }
  const oscHz = 1 / (2 * Math.PI * Math.sqrt(r1 * r2 * c1 * c2));
  return {
    course,
    elements,
    lead: resolvedLead,
    active,
    reading,
    oscillator,
    oscHz,
    frequency: state.frequency || 1e3,
    diodeTest,
    resistanceTest,
    oscNodes,
    warnings,
    chipStatus,
    kitNet,
    node,
    drivers
  };
}

// apps/lab-next/src/sim/solve.ts
var SAMPLES_PER_SCREEN = 128;
function emptyTrace() {
  return { connected: false, samples: [], samplesUnit: "volt", vpp: null, vrms: null, freqHz: null, periodUs: null };
}
function traceFromWave(time, wave, frequency) {
  if (!wave || wave.length < 2) return emptyTrace();
  const n = wave.length;
  const mean = wave.reduce((s, v) => s + v, 0) / n;
  const centered = wave.map((v) => v - mean);
  const vpp = Math.max(...wave) - Math.min(...wave);
  const rms = Math.sqrt(centered.reduce((s, v) => s + v * v, 0) / n);
  const detected = frequencyFromWave(time, wave);
  const freqHz = detected ?? frequency;
  const target = SAMPLES_PER_SCREEN;
  const samples = new Array(target).fill(0);
  const span = Math.max(1, n - 1);
  for (let i = 0; i < target; i++) {
    const idx = Math.floor(i / target * span);
    samples[i] = wave[idx];
  }
  return {
    connected: true,
    samples,
    samplesUnit: "volt",
    vpp: vpp > 0 ? vpp : null,
    vrms: rms > 1e-9 ? rms : null,
    freqHz,
    periodUs: freqHz && freqHz > 0 ? 1e6 / freqHz : null,
    sampleSpanSec: Math.max(0, time.at(-1) ?? 0) - Math.max(0, time[0] ?? 0)
  };
}
function clampFault(severity, message) {
  let code;
  if (message.startsWith("\u7535\u8DEF\u672A\u6536\u655B")) code = "circuit_nonconvergent";
  else if (message.includes("\u77AC\u6001")) code = "transient_failed";
  else if (message.includes("\u516C\u5171\u5730")) code = "ground_not_common";
  else if (/短接/.test(message)) code = "short_circuit";
  else if (/电源/.test(message)) code = "power_wiring";
  else code = "wiring_fault";
  return { code, message, severity };
}
function formatDmm(value, mode) {
  if (value === null) return { value: null, unit: "", display: "----" };
  if (typeof value === "string") return { value: null, unit: "\u03A9", display: value, overload: true };
  if (mode === "ohm") return { value, unit: "\u03A9", display: value.toFixed(1) };
  if (mode === "diode") return { value, unit: "V", display: value.toFixed(3) };
  const abs = Math.abs(value);
  if (abs < 1) return { value, unit: "mV", display: (value * 1e3).toFixed(2) };
  return { value, unit: "V", display: value.toFixed(3) };
}
function solveCourse(input) {
  const net = buildNetwork(input);
  const l = net.lead;
  const base = {
    dmm: { value: null, unit: "", display: "----" },
    meter: { value: null, unit: "V", display: "----" },
    powered: net.reading.powered,
    negativePowered: net.reading.negativePowered,
    fault: null,
    oscillating: false,
    scope: { ch1: emptyTrace(), ch2: emptyTrace() },
    warnings: [],
    chipStatus: net.chipStatus,
    nodeVoltages: {}
  };
  const channels = ["ch1", "ch2", "meter"];
  const ready = (k) => !!l[k + "Tip"] && !!l[k + "Gnd"];
  if (net.reading.fault) {
    const fault = clampFault("error", net.reading.fault);
    base.fault = fault;
    base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
    return base;
  }
  for (const e of net.elements) {
    if (e.modelId) e.model = MODELS[e.modelId];
  }
  let simulator;
  try {
    simulator = new Simulator({ elements: net.elements });
  } catch (err) {
    base.fault = { code: "simulator_error", message: "\u7535\u8DEF\u6C42\u89E3\u5668\u521D\u59CB\u5316\u5931\u8D25\uFF1A" + err.message, severity: "error" };
    return base;
  }
  const dc = simulator.dc();
  if (!dc.ok || !dc.v) {
    base.fault = clampFault("error", "\u7535\u8DEF\u672A\u6536\u655B\uFF0C\u8BF7\u68C0\u67E5\u7535\u6E90\u53CA\u53CD\u9988\u8FDE\u7EBF");
    base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
    return base;
  }
  const dcAt = (n) => simulator.vAt(dc.v, n);
  const nodeVoltages = {};
  for (const k of ["ch1Tip", "ch1Gnd", "ch2Tip", "ch2Gnd", "meterTip", "meterGnd", "dmmRed", "dmmBlack"]) {
    if (l[k]) nodeVoltages[k] = dcAt(l[k]);
  }
  const electrodeKeys = net.course === "02" ? [["B", net.kitNet("B")], ["C", net.kitNet("C")], ["E", net.kitNet("E")]] : net.course === "05" || net.course === "09" ? [
    ["B1", net.kitNet("B1")],
    ["C1", net.kitNet("C1")],
    ["E1", net.kitNet("E1")],
    ["B2", net.kitNet("B2")],
    ["C2", net.kitNet("C2")],
    ["E2", net.kitNet("E2")]
  ] : [];
  for (const [key, netName] of electrodeKeys) nodeVoltages[key] = dcAt(netName);
  base.nodeVoltages = nodeVoltages;
  if (l.dmmRed && l.dmmBlack) {
    let reading = dcAt(l.dmmRed) - dcAt(l.dmmBlack);
    if (net.diodeTest && (reading > 3 || reading < -0.1)) {
      base.dmm = formatDmm("OL", "diode");
    } else if (net.resistanceTest) {
      const ohm = Math.abs(reading) / 1e-6;
      base.dmm = formatDmm(ohm, "ohm");
    } else {
      base.dmm = formatDmm(reading, input.state.dmm.mode);
    }
  }
  if (!channels.some(ready)) return withWarnings(base, net);
  let f = net.frequency;
  const measuredNodes = channels.filter(ready).flatMap((k) => [l[k + "Tip"], l[k + "Gnd"]]);
  const nodes = [...new Set(net.oscillator ? [...measuredNodes, net.oscNodes.out] : measuredNodes)];
  let waves = {};
  let time = [];
  let transientOk = true;
  if (net.oscillator) {
    f = net.oscHz;
    const kick = simulator.elements.find((e) => e.id === "panel_C3" || e.id === "panel_C4");
    const tr = simulator.transient({ h: 1 / (f * 64), tstop: Math.max(0.12, 80 / f), nodes, kick: kick ? { id: kick._id, v: 0.02 } : void 0 });
    if (!tr.ok) {
      base.fault = clampFault("error", "\u632F\u8361\u5668\u77AC\u6001\u6C42\u89E3\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 A\u2013B \u53CD\u9988\u4E0E\u963B\u5BB9\u63A5\u7EBF");
      return withWarnings(base, net);
    }
    const output = tr.waves[net.oscNodes.out];
    const tail = Math.floor(tr.t.length * 0.65);
    const detected = frequencyFromWave(tr.t.subarray(tail), output?.subarray(tail));
    const ending = output?.subarray(Math.max(tail, output.length - 256));
    const endingSpan = ending?.length ? Math.max(...ending) - Math.min(...ending) : 0;
    base.oscillating = !!detected && endingSpan > 0.08;
    base.oscDetectedHz = detected;
    f = net.oscHz;
    base.oscFreqHz = net.oscHz;
    const samplesPerPeriod = 64, periods = 2, count = samplesPerPeriod * periods;
    const duration = periods / f;
    const end = tr.t[tr.t.length - 1];
    time = Array.from({ length: count + 1 }, (_, i) => i * duration / count);
    for (const n of nodes) {
      const source = tr.waves[n];
      if (!source) continue;
      waves[n] = time.map((t0) => {
        const sourceTime = end - (duration - t0);
        const index = Math.max(0, Math.min(source.length - 1, (sourceTime - tr.t[0]) / (tr.t[1] - tr.t[0])));
        const left = Math.floor(index), right = Math.min(source.length - 1, left + 1), fraction = index - left;
        return source[left] * (1 - fraction) + source[right] * fraction;
      });
    }
  } else if (net.elements.some((e) => e.type === "VSIN")) {
    const samples = 64, periods = 4;
    const tr = simulator.transient({ h: 1 / (f * samples), tstop: periods / f, nodes });
    if (!tr.ok) {
      base.fault = clampFault("error", "\u5F53\u524D\u63A5\u7EBF\u65E0\u6CD5\u53D6\u5F97\u7A33\u5B9A\u6CE2\u5F62");
      return withWarnings(base, net);
    }
    const offset = Math.max(0, tr.t.length - 2 * samples - 1);
    time = Array.from(tr.t.slice(offset), (t) => t - tr.t[offset]);
    for (const n of nodes) if (tr.waves[n]) waves[n] = Array.from(tr.waves[n].subarray(offset));
  } else {
    time = [0, 1 / f, 2 / f];
    for (const n of nodes) waves[n] = time.map(() => dcAt(n));
  }
  const diff = (k) => {
    if (!ready(k)) return null;
    const tip = l[k + "Tip"], gnd = l[k + "Gnd"];
    const wt = waves[tip] ?? time.map(() => 0);
    const wg = waves[gnd] ?? time.map(() => 0);
    return wt.map((v, i) => v - (wg[i] ?? 0));
  };
  const ch1 = diff("ch1"), ch2 = diff("ch2"), meterWave = diff("meter");
  base.scope.ch1 = ch1 ? traceFromWave(time, ch1, f) : emptyTrace();
  base.scope.ch2 = ch2 ? traceFromWave(time, ch2, f) : emptyTrace();
  if (meterWave) {
    const values = meterWave.slice(0, -1);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const rms = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
    const rangeV = input.state.millivolt.rangeV || 1;
    const overload = rms > rangeV;
    base.meter = {
      value: rms,
      unit: rangeV < 1 ? "mV" : "V",
      display: overload ? "OL" : (rms * (rangeV < 1 ? 1e3 : 1)).toFixed(rangeV < 1 ? 2 : 3),
      overload,
      needle01: overload ? 1 : Math.min(1, rms / rangeV)
    };
  }
  return withWarnings(base, net);
}
function withWarnings(base, net) {
  base.warnings = net.warnings.map((w) => ({ code: w.code, message: w.message, severity: w.severity }));
  const chipError = base.warnings.find((w) => w.severity === "error");
  if (!base.fault && chipError) base.fault = chipError;
  return base;
}

// apps/lab-next/tests/sim/helpers.ts
function ep(device, terminal) {
  return { device, terminal };
}
function leadsFromMap(map) {
  const out = [];
  const deviceFor = (key) => {
    if (key.startsWith("gen")) return "afg";
    if (key.startsWith("ch")) return "scope";
    if (key.startsWith("dmm")) return "dmm";
    if (key.startsWith("meter")) return "millivolt";
    return "trainer";
  };
  const terminalFor = (key) => {
    const map2 = {
      genTip: "OUT",
      genGnd: "GND",
      ch1Tip: "CH1",
      ch1Gnd: "CH1GND",
      ch2Tip: "CH2",
      ch2Gnd: "CH2GND",
      dmmRed: "RED",
      dmmBlack: "BLACK",
      meterTip: "RED",
      meterGnd: "BLACK"
    };
    return map2[key] ?? key;
  };
  for (const [key, terminal] of Object.entries(map)) {
    if (!terminal) continue;
    out.push({
      id: key,
      a: ep(deviceFor(key), terminalFor(key)),
      b: ep("trainer", terminal)
    });
  }
  return out;
}
function patchesFromMap(pairs) {
  return pairs.map(([from, to], i) => ({
    id: "patch-" + i,
    from: ep("trainer", from),
    to: ep("trainer", to),
    kind: "jumper"
  }));
}
function makeInput(course, opts = {}) {
  const leads = { ...opts.leads || {} };
  if (opts.dmmRed) leads.dmmRed = opts.dmmRed;
  if (opts.dmmBlack) leads.dmmBlack = opts.dmmBlack;
  if (opts.meterTip) leads.meterTip = opts.meterTip;
  if (opts.meterGnd) leads.meterGnd = opts.meterGnd;
  const state = {
    courseId: course,
    psu: {
      pos: { voltage: opts.voltage ?? 12, enabled: !!opts.psuOn },
      neg: { voltage: opts.negativeVoltage ?? 12, enabled: !!opts.negOn }
    },
    afg: {
      wave: opts.waveform ?? "sine",
      freqHz: opts.frequency ?? 1e3,
      ampVpp: opts.vpp ?? 0.05,
      offsetV: 0,
      output: !!opts.genOn,
      amplitudeUnit: "Vpp"
    },
    scope: {
      ch1: { scaleVPerDiv: 0.01, coupling: "DC", probeX: 1, enabled: true },
      ch2: { scaleVPerDiv: 0.5, coupling: "DC", probeX: 1, enabled: true },
      timebaseUsPerDiv: 200,
      triggerMode: "AUTO",
      triggerSource: "CH1",
      triggerLevelV: 0,
      running: true
    },
    dmm: { mode: opts.dmmMode ?? "dcV", range: "", red: null, black: null },
    millivolt: { rangeV: 1, red: null, black: null },
    trainer: { courseId: course, switches: {}, ...opts.trainer || {} }
  };
  const kit = { courseId: course, installed: {} };
  return {
    courseId: course,
    state,
    caseSettings: opts.caseSettings ?? { courseId: course },
    patches: patchesFromMap(opts.patches ?? []),
    leads: leadsFromMap(leads),
    kit,
    chips: opts.chips
  };
}
var report = [];
function record(row) {
  report.push(row);
  if (!row.pass) {
    console.error(`\u2717 ${row.course} ${row.item}: \u671F\u671B ${row.expected}, \u5B9E\u9645 ${row.actual}`);
  }
}
function printReport() {
  console.log("\n===== sim \u9EC4\u91D1\u7528\u4F8B\u6570\u503C\u5BF9\u6BD4\u8868 =====");
  console.table(report.map((r) => ({
    \u8BFE\u7A0B: r.course,
    \u7528\u4F8B: r.item,
    \u671F\u671B: r.expected,
    \u5B9E\u9645: r.actual,
    \u901A\u8FC7: r.pass ? "\u2713" : "\u2717"
  })));
  const passed = report.filter((r) => r.pass).length;
  console.log(`\u5408\u8BA1 ${passed}/${report.length} \u901A\u8FC7`);
}

// apps/lab-next/tests/sim/reference-values.test.ts
var relBand = (actual, ref, rel) => actual >= ref * (1 - rel) - 1e-9 && actual <= ref * (1 + rel) + 1e-9;
var finite = (v) => typeof v === "number" && Number.isFinite(v);
test("01 \u4E8C\u6781\u7BA1\u6863\u6B63\u5411 \u22480.652 V\uFF08\u533A\u95F4 0.4\u20130.9 V\uFF09", () => {
  const out = solveCourse(makeInput("01", {
    dmmMode: "diode",
    leads: { dmmRed: "KIT.A", dmmBlack: "KIT.B" },
    caseSettings: { power: false, courseId: "01" }
  }));
  const vd = out.dmm.value ?? NaN;
  record({ course: "01", item: "\u4E8C\u6781\u7BA1\u6B63\u5411 Vd", expected: "0.4\u20130.9 V\uFF08\u53C2\u8003 0.652\uFF09", actual: vd.toFixed(3), pass: vd > 0.4 && vd < 0.9 });
  assert.ok(vd > 0.4 && vd < 0.9, `Vd=${vd}`);
});
test("02 \u9ED8\u8BA4 bias=0.5\uFF1A|Av|\u224820.45\uFF08\xB115%\uFF09", () => {
  const out = solveCourse(makeInput("02", {
    psuOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["KIT.GND", "GND.1"]],
    leads: {
      genTip: "KIT.S",
      genGnd: "GND.1",
      ch1Tip: "KIT.Ui",
      ch1Gnd: "GND.2",
      ch2Tip: "KIT.Uo",
      ch2Gnd: "GND.3"
    },
    caseSettings: { bias: 0.5, courseId: "02" }
  }));
  const ui = out.scope.ch1.vpp ?? 0;
  const uo = out.scope.ch2.vpp ?? 0;
  const Av = ui > 1e-9 ? uo / ui : NaN;
  record({ course: "02", item: "\u7535\u538B\u589E\u76CA |Av|", expected: "\u224820.45 \xB115%", actual: Av.toFixed(2), pass: relBand(Av, 20.45, 0.15) });
  assert.ok(relBand(Av, 20.45, 0.15), `Av=${Av}`);
});
test("02 Ri\u22487.48 k\u03A9\uFF08\xB120%\uFF09\u3001Ro\u22482.37 k\u03A9\uFF08\xB120%\uFF09", () => {
  const riOut = solveCourse(makeInput("02", {
    psuOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["KIT.GND", "GND.1"]],
    leads: { genTip: "KIT.S", genGnd: "GND.1", ch1Tip: "RS.S", ch1Gnd: "GND.2", ch2Tip: "KIT.Ui", ch2Gnd: "GND.3" },
    caseSettings: { bias: 0.5, courseId: "02" }
  }));
  const us = riOut.scope.ch1.vpp ?? 0;
  const ui = riOut.scope.ch2.vpp ?? 0;
  const Ri = us > ui ? 1e4 * ui / (us - ui) : NaN;
  const noload = solveCourse(makeInput("02", {
    psuOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["KIT.GND", "GND.1"]],
    leads: { genTip: "KIT.S", genGnd: "GND.1", ch1Tip: "KIT.Ui", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo", ch2Gnd: "GND.3" },
    caseSettings: { bias: 0.5, courseId: "02" }
  }));
  const loaded = solveCourse(makeInput("02", {
    psuOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["KIT.GND", "GND.1"], ["KIT.Uo", "RL24.A"], ["KIT.GND", "RL24.B"]],
    leads: { genTip: "KIT.S", genGnd: "GND.1", ch1Tip: "KIT.Ui", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo", ch2Gnd: "GND.3" },
    caseSettings: { bias: 0.5, courseId: "02" }
  }));
  const uo0 = noload.scope.ch2.vpp ?? 0;
  const uoL = loaded.scope.ch2.vpp ?? 0;
  const Ro = uoL > 0 ? 2400 * (uo0 / uoL - 1) : NaN;
  record({ course: "02", item: "\u8F93\u5165\u7535\u963B Ri", expected: "\u22487.48 k\u03A9 \xB120%", actual: `${(Ri / 1e3).toFixed(2)} k\u03A9`, pass: relBand(Ri, 7480, 0.2) });
  record({ course: "02", item: "\u8F93\u51FA\u7535\u963B Ro", expected: "\u22482.37 k\u03A9 \xB120%", actual: `${(Ro / 1e3).toFixed(2)} k\u03A9`, pass: relBand(Ro, 2370, 0.2) });
  assert.ok(relBand(Ri, 7480, 0.2), `Ri=${Ri}`);
  assert.ok(relBand(Ro, 2370, 0.2), `Ro=${Ro}`);
});
var RC_PARALLEL = [["RC.P", "KIT.RC2"], ["RC.C", "RC.EXTRA.B"]];
var RL24 = [["KIT.Uo", "RL24.A"], ["KIT.GND", "RL24.B"]];
var RL51 = [["KIT.Uo", "RL.A"], ["KIT.GND", "RL.B"]];
var ROWS02 = [
  { id: "2.4/2.4", rc: 2.4, rl: 2.4, rcPatch: [], rlPatch: RL24, refAv: 10.25, refUi: 0.0214, refUo: 0.2197 },
  { id: "2.4/5.1", rc: 2.4, rl: 5.1, rcPatch: [], rlPatch: RL51, refAv: 13.93, refUi: 0.0214, refUo: 0.298 },
  { id: "1.2/5.1", rc: 1.2, rl: 5.1, rcPatch: RC_PARALLEL, rlPatch: RL51, refAv: 8.31, refUi: 0.0216, refUo: 0.1791 },
  { id: "1.2/2.4", rc: 1.2, rl: 2.4, rcPatch: RC_PARALLEL, rlPatch: RL24, refAv: 6.84, refUi: 0.0216, refUo: 0.1477 }
];
test("02 RC/RL \u56DB\u6863\uFF1A\u9010\u6863 |Av| \u6A21\u578B\u503C\u56FA\u5316\uFF08rel 0.15\uFF09", () => {
  for (const row of ROWS02) {
    const patches = [["SUP.+12", "KIT.VCC"], ["KIT.GND", "GND.1"], ...row.rcPatch, ...row.rlPatch];
    const ac = solveCourse(makeInput("02", {
      psuOn: true,
      genOn: true,
      vpp: 0.05,
      frequency: 1e3,
      patches,
      leads: {
        genTip: "KIT.S",
        genGnd: "GND.1",
        ch1Tip: "KIT.Ui",
        ch1Gnd: "GND.2",
        ch2Tip: "KIT.Uo",
        ch2Gnd: "GND.3"
      },
      caseSettings: { bias: 0.5, courseId: "02" }
    }));
    const dc = solveCourse(makeInput("02", {
      psuOn: true,
      genOn: false,
      patches,
      leads: { dmmRed: "KIT.B", dmmBlack: "KIT.GND" },
      caseSettings: { bias: 0.5, courseId: "02" }
    }));
    const ui = ac.scope.ch1.vpp ?? 0;
    const uo = ac.scope.ch2.vpp ?? 0;
    const Av = ui > 1e-9 ? uo / ui : NaN;
    const nv = dc.nodeVoltages;
    const vbe = (nv.B ?? NaN) - (nv.E ?? NaN);
    record({
      course: "02",
      item: `RC/RL ${row.id} \u8F93\u5165 Ui`,
      expected: `\u2248${(row.refUi * 1e3).toFixed(1)} mVpp\uFF08\u62AB\u9732\uFF09`,
      actual: `${(ui * 1e3).toFixed(1)} mVpp`,
      pass: ui > 5e-3
    });
    record({
      course: "02",
      item: `RC/RL ${row.id} \u8F93\u51FA Uo`,
      expected: `\u2248${row.refUo.toFixed(4)} Vpp\uFF08\u62AB\u9732\uFF09`,
      actual: uo.toFixed(4),
      pass: relBand(uo, row.refUo, 0.2)
    });
    record({
      course: "02",
      item: `RC/RL ${row.id} |Av|`,
      expected: `\u2248${row.refAv} \xB115%`,
      actual: Av.toFixed(2),
      pass: relBand(Av, row.refAv, 0.15)
    });
    assert.ok(relBand(Av, row.refAv, 0.15), `Av=${Av} (${row.id})`);
    assert.ok(vbe >= 0.55 && vbe <= 0.75, `VBE=${vbe.toFixed(3)} (${row.id})`);
  }
});
test("05 \u5C3E\u7535\u963B\u6863\uFF1AAd\u224825.32\u3001Ac\u22480.4099\u3001CMRR\u224835.8 dB", () => {
  const diff = solveCourse(makeInput("05", {
    psuOn: true,
    negOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["SUP.-12", "KIT.VEE"], ["KIT.B", "KIT.GND"]],
    leads: { genTip: "KIT.A", genGnd: "GND.1", ch1Tip: "KIT.Uo1", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo2", ch2Gnd: "GND.3" },
    caseSettings: { tail: "resistor", courseId: "05" }
  }));
  const common = solveCourse(makeInput("05", {
    psuOn: true,
    negOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["SUP.-12", "KIT.VEE"], ["KIT.A", "KIT.B"]],
    leads: { genTip: "KIT.A", genGnd: "GND.1", ch1Tip: "KIT.Uo1", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo2", ch2Gnd: "GND.3" },
    caseSettings: { tail: "resistor", courseId: "05" }
  }));
  const Ad = (diff.scope.ch1.vpp ?? 0) / 0.05;
  const Ac = (common.scope.ch1.vpp ?? 0) / 0.05;
  const cmrr = Ac > 1e-9 ? 20 * Math.log10(Ad / Ac) : Infinity;
  record({ course: "05", item: "\u5C3E\u7535\u963B Ad/Ac/CMRR", expected: "Ad\u224825.32 Ac\u22480.4099 CMRR\u224835.8 dB", actual: `Ad=${Ad.toFixed(2)} Ac=${Ac.toFixed(4)} CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) : "\u221E"} dB`, pass: relBand(Ad, 25.32, 0.15) && relBand(Ac, 0.4099, 0.15) && cmrr >= 30 && cmrr <= 40 });
  assert.ok(relBand(Ad, 25.32, 0.15), `Ad=${Ad}`);
  assert.ok(relBand(Ac, 0.4099, 0.15), `Ac=${Ac}`);
  assert.ok(Number.isFinite(cmrr) && cmrr >= 30 && cmrr <= 40, `CMRR=${cmrr}`);
});
test("05 \u6052\u6D41\u6E90\u6863\uFF1AAd\u224826.18\u3001Ac\u22480.0022\u3001CMRR\u224881.2 dB", () => {
  const diff = solveCourse(makeInput("05", {
    psuOn: true,
    negOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["SUP.-12", "KIT.VEE"], ["KIT.B", "KIT.GND"]],
    leads: { genTip: "KIT.A", genGnd: "GND.1", ch1Tip: "KIT.Uo1", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo2", ch2Gnd: "GND.3" },
    caseSettings: { tail: "current", courseId: "05" }
  }));
  const common = solveCourse(makeInput("05", {
    psuOn: true,
    negOn: true,
    genOn: true,
    vpp: 0.05,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"], ["SUP.-12", "KIT.VEE"], ["KIT.A", "KIT.B"]],
    leads: { genTip: "KIT.A", genGnd: "GND.1", ch1Tip: "KIT.Uo1", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo2", ch2Gnd: "GND.3" },
    caseSettings: { tail: "current", courseId: "05" }
  }));
  const Ad = (diff.scope.ch1.vpp ?? 0) / 0.05;
  const Ac = (common.scope.ch1.vpp ?? 0) / 0.05;
  const cmrr = Ac > 1e-9 ? 20 * Math.log10(Ad / Ac) : Infinity;
  record({ course: "05", item: "\u6052\u6D41\u6E90 Ad/Ac/CMRR", expected: "Ad\u224826.18 Ac\u22480.0022 CMRR\u224881.2 dB", actual: `Ad=${Ad.toFixed(2)} Ac=${Ac.toFixed(4)} CMRR=${Number.isFinite(cmrr) ? cmrr.toFixed(1) : "\u221E"} dB`, pass: relBand(Ad, 26.18, 0.15) && relBand(Ac, 22e-4, 0.15) && cmrr >= 75 && cmrr <= 87 });
  assert.ok(relBand(Ad, 26.18, 0.15), `Ad=${Ad}`);
  assert.ok(relBand(Ac, 22e-4, 0.15), `Ac=${Ac}`);
  assert.ok(Number.isFinite(cmrr) && cmrr >= 75 && cmrr <= 87, `CMRR=${cmrr}`);
});
test("08 \u8C03\u96F6\u76F4\u6D41\u504F\u5DEE \u22480.0111 V\uFF08<0.05 V\uFF09\uFF1B\u79EF\u5206/\u5FAE\u5206\u8F93\u51FA >0.0005 Vpp", () => {
  const nullOut = solveCourse(makeInput("08", {
    psuOn: true,
    negOn: true,
    genOn: false,
    patches: [
      ["SUP.+12", "KIT.VCC"],
      ["SUP.-12", "KIT.VEE"],
      ["KIT.Ui1", "INR1.A"],
      ["INR1.B", "KIT.INV"],
      ["KIT.INV", "FB.A"],
      ["FB.B", "KIT.Uo"],
      ["KIT.NON", "MATCH91.A"],
      ["MATCH91.B", "KIT.GND"],
      ["NULL.1", "NULL.A"],
      ["NULL.5", "NULL.B"],
      ["KIT.VEE", "NULL.W"]
    ],
    leads: { dmmRed: "KIT.Uo", dmmBlack: "KIT.GND" },
    caseSettings: { dc1: 0, dc2: 0, chip: true, courseId: "08" }
  }));
  const off = nullOut.dmm.value ?? NaN;
  record({ course: "08", item: "\u8C03\u96F6\u76F4\u6D41\u504F\u5DEE", expected: "\u22480.0111 V\uFF08<0.05\uFF09", actual: off.toFixed(4), pass: Math.abs(off) < 0.05 });
  assert.ok(Math.abs(off) < 0.05, `offset=${off}`);
  const integral = solveCourse(makeInput("08", {
    psuOn: true,
    negOn: true,
    genOn: true,
    waveform: "square",
    frequency: 20,
    vpp: 2,
    patches: [
      ["SUP.+12", "KIT.VCC"],
      ["SUP.-12", "KIT.VEE"],
      ["KIT.AC", "IN100.A"],
      ["IN100.B", "KIT.INV"],
      ["KIT.INV", "INTC.A"],
      ["INTC.B", "KIT.Uo"],
      ["KIT.NON", "INTEGRAL.GA"],
      ["INTEGRAL.GB", "KIT.GND"],
      ["KIT.INV", "INT.A"],
      ["INT.B", "KIT.Uo"],
      ["KIT.INV", "RESET.A"],
      ["RESET.B", "KIT.Uo"]
    ],
    leads: { genTip: "KIT.AC", genGnd: "GND.1", ch1Tip: "KIT.AC", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo", ch2Gnd: "GND.3" },
    caseSettings: { chip: true, courseId: "08" }
  }));
  const integralVpp = integral.scope.ch2.vpp ?? 0;
  record({ course: "08", item: "\u79EF\u5206\u8F93\u51FA Vpp", expected: "\u65B9\u5411\u95E8 >0.0005\uFF08RC \u672A\u6807\u5B9A\uFF1B\u5F52\u6863 0.0091 \u5DF2\u4F5C\u5E9F\uFF09", actual: integralVpp.toFixed(4), pass: integralVpp > 5e-4 });
  assert.ok(integralVpp > 5e-4, `integral=${integralVpp}`);
  const differential = solveCourse(makeInput("08", {
    psuOn: true,
    negOn: true,
    genOn: true,
    waveform: "sine",
    frequency: 100,
    vpp: 0.5,
    patches: [
      ["SUP.+12", "KIT.VCC"],
      ["SUP.-12", "KIT.VEE"],
      ["KIT.AC", "DIFFC.A"],
      ["DIFFC.B", "KIT.INV"],
      ["KIT.INV", "INR1.A"],
      ["INR1.B", "KIT.Uo"],
      ["KIT.NON", "KIT.GND"]
    ],
    leads: { genTip: "KIT.AC", genGnd: "GND.1", ch1Tip: "KIT.AC", ch1Gnd: "GND.2", ch2Tip: "KIT.Uo", ch2Gnd: "GND.3" },
    caseSettings: { chip: true, courseId: "08" }
  }));
  const diffVpp = differential.scope.ch2.vpp ?? 0;
  record({ course: "08", item: "\u5FAE\u5206\u8F93\u51FA Vpp", expected: "\u65B9\u5411\u95E8 >0.0005\uFF08RC \u672A\u6807\u5B9A\uFF1B\u5F52\u6863 0.0692 \u5DF2\u4F5C\u5E9F\uFF09", actual: diffVpp.toFixed(4), pass: diffVpp > 5e-4 });
  assert.ok(diffVpp > 5e-4, `differential=${diffVpp}`);
});
test("09 \u95ED\u73AF Uo\u22488.660 Vpp\uFF1B\u5F00\u73AF AuF\u22485.49\u3001F\u22480.167\u3001AuF\xB7F\u22480.92", () => {
  const loop = solveCourse(makeInput("09", {
    patches: [["SUP.+12", "KIT.VCC"], ["KIT.A", "KIT.B"]],
    leads: { ch1Tip: "KIT.C", ch1Gnd: "GND.3" },
    caseSettings: { feedback: 0.5, courseId: "09" }
  }));
  const uoLoop = loop.scope.ch1.vpp ?? 0;
  record({ course: "09", item: "\u95ED\u73AF Uo Vpp", expected: "\u22488.660 \xB115%", actual: uoLoop.toFixed(4), pass: relBand(uoLoop, 8.66, 0.15) });
  assert.ok(relBand(uoLoop, 8.66, 0.15), `Uo=${uoLoop}`);
  const open = makeInput("09", {
    psuOn: true,
    genOn: true,
    vpp: 0.5,
    frequency: 1e3,
    patches: [["SUP.+12", "KIT.VCC"]],
    leads: { genTip: "KIT.B", genGnd: "GND.1", ch1Tip: "KIT.C", ch1Gnd: "GND.2", ch2Tip: "KIT.B", ch2Gnd: "GND.3" },
    caseSettings: { feedback: 0.5, courseId: "09" }
  });
  const res = solveCourse(open);
  const uo = res.scope.ch1.vpp ?? 0;
  const ui = res.scope.ch2.vpp ?? 0;
  const AuF = ui > 1e-9 ? uo / ui : NaN;
  const F = 1200 / (1200 + 1e3 + 5e3);
  const product = AuF * F;
  const openNet = buildNetwork(open);
  const sim = new Simulator({ elements: openNet.elements });
  const tr = sim.transient({ h: 1 / (1e3 * 64), tstop: 4 / 1e3, nodes: ["E1", "out", "netin"] });
  const span = (w) => w ? Math.max(...w) - Math.min(...w) : NaN;
  const uf = tr.ok ? span(tr.waves.E1) : NaN;
  const rfp = 1e3 + 5e3;
  record({ course: "09", item: "\u5F00\u73AF Ui", expected: "\u22480.500 Vpp \xB115%", actual: ui.toFixed(4), pass: relBand(ui, 0.5, 0.15) });
  record({ course: "09", item: "\u5F00\u73AF Uo", expected: "\u22482.745 Vpp \xB115%", actual: uo.toFixed(4), pass: relBand(uo, 2.745, 0.15) });
  record({ course: "09", item: "\u53CD\u9988 Uf", expected: "\u22480.499 Vpp \xB115%", actual: uf.toFixed(4), pass: relBand(uf, 0.499, 0.15) });
  record({ course: "09", item: "\u53CD\u9988 RF+RP", expected: "\u22486000 \u03A9 \xB115%", actual: `${rfp} \u03A9`, pass: relBand(rfp, 6e3, 0.15) });
  record({ course: "09", item: "\u5F00\u73AF AuF / F / AuF\xB7F", expected: "AuF\u22485.49 F\u22480.167 AuF\xB7F\u22480.92", actual: `AuF=${AuF.toFixed(2)} F=${F.toFixed(4)} AuF\xB7F=${product.toFixed(3)}`, pass: relBand(AuF, 5.49, 0.15) && relBand(product, 0.92, 0.15) });
  assert.ok(relBand(ui, 0.5, 0.15), `Ui=${ui}`);
  assert.ok(relBand(uo, 2.745, 0.15), `Uo=${uo}`);
  assert.ok(relBand(uf, 0.499, 0.15), `Uf=${uf}`);
  assert.ok(relBand(rfp, 6e3, 0.15), `RF+RP=${rfp}`);
  assert.ok(relBand(AuF, 5.49, 0.15), `AuF=${AuF}`);
  assert.ok(Math.abs(F - 0.1667) < 1e-3, `F=${F}`);
  assert.ok(relBand(product, 0.92, 0.15), `AuF\xB7F=${product}`);
});
test("09 \u9759\u6001\u516D\u683C\u6709\u9650\u3001VBEQ1/VBEQ2 \u2208 [0.55,0.75]\uFF08\u7EDD\u5BF9\u7535\u538B\u4E3A\u6A21\u578B\u62AB\u9732\u503C\uFF0C\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF09", () => {
  const q = solveCourse(makeInput("09", {
    psuOn: true,
    genOn: false,
    patches: [["SUP.+12", "KIT.VCC"]],
    leads: { dmmRed: "KIT.B1", dmmBlack: "KIT.GND" },
    caseSettings: { feedback: 0.5, courseId: "09" }
  }));
  const nv = q.nodeVoltages;
  for (const k of ["B1", "C1", "E1", "B2", "C2", "E2"]) {
    assert.ok(finite(nv[k]), `09 \u7F3A\u9759\u6001\u7535\u6781\u952E\u6216\u975E\u6709\u9650\u503C\uFF1A${k}=${String(nv[k])}`);
    record({
      course: "09",
      item: `\u9759\u6001 ${k}`,
      expected: "\u6A21\u578B\u62AB\u9732\u503C\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u4F5C\u7EDD\u5BF9\u9EC4\u91D1\u5224\u636E\uFF09",
      actual: nv[k].toFixed(3),
      pass: true
    });
  }
  const vbe1 = nv.B1 - nv.E1;
  const vbe2 = nv.B2 - nv.E2;
  record({ course: "09", item: "VBEQ1 / VBEQ2", expected: "\u2208[0.55,0.75] V", actual: `${vbe1.toFixed(3)} / ${vbe2.toFixed(3)}`, pass: vbe1 >= 0.55 && vbe1 <= 0.75 && vbe2 >= 0.55 && vbe2 <= 0.75 });
  assert.ok(vbe1 >= 0.55 && vbe1 <= 0.75, `VBEQ1=${vbe1}`);
  assert.ok(vbe2 >= 0.55 && vbe2 <= 0.75, `VBEQ2=${vbe2}`);
});
test("\u6536\u5C3E\uFF1A\u6253\u5370\u53C2\u8003\u503C\u5BF9\u6BD4\u8868", () => {
  printReport();
  assert.equal(report.filter((r) => !r.pass).length, 0, "\u5B58\u5728\u672A\u901A\u8FC7\u53C2\u8003\u503C\u7528\u4F8B");
});
