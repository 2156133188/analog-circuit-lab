/**
 * kernel.ts — 纯电路求解内核（MNA + 牛顿-拉夫逊，后向/梯形积分瞬态）。
 *
 * 本文件是旧版 `apps/lab3d/vendor/circuit.js` 的 TypeScript 移植，逻辑保持一致：
 * R / C / 独立电压源 / 电流源 / 二极管 / BJT / 理想运放 / 电位器，
 * DC 工作点 + 瞬态扫描。内核不依赖 DOM、不依赖 three，Node 与浏览器 Worker 同构运行。
 *
 * 保留旧内核的数值常量与器件模型（diode4007、q9013 等），以对齐黄金用例读数。
 */

export const VT = 0.025852;

export interface DeviceModel {
  Is: number;
  n: number;
  betaF?: number;
  betaR?: number;
  nF?: number;
  nR?: number;
  VA?: number;
  name: string;
}

export const MODELS: Record<string, DeviceModel> = {
  diode4148: { Is: 2.5e-9, n: 1.75, name: '1N4148' },
  diode4007: { Is: 1.2e-9, n: 1.85, name: '1N4007' },
  // BJT：结理想因子由 nF/nR 分别控制（发射结/集电结）；n 为器件级发射系数占位，
  // 缺省 1（理想因子 1），内核 `_stampBJT` 不读 m.n，仅满足 DeviceModel 结构完整。
  q9013: { Is: 1.2e-14, n: 1, betaF: 120, betaR: 2, nF: 1.0, nR: 1.0, VA: 100, name: '9013' },
  q9012: { Is: 1.0e-14, n: 1, betaF: 120, betaR: 2, nF: 1.0, nR: 1.0, VA: 100, name: '9012' },
  q3904: { Is: 6.7e-15, n: 1, betaF: 200, betaR: 2, nF: 1.0, nR: 1.0, VA: 120, name: '2N3904' },
};

/** 求解器元素（与旧内核 element 对象字段对齐）。 */
export interface SimElement {
  type: 'R' | 'C' | 'V' | 'VSIN' | 'I' | 'D' | 'Q' | 'OA' | 'POT' | 'SW';
  // R/C/V/SW/POT 用 a/b；Q 用 c/b/e；OA 用 p/n/out。a/b 对 Q/OA 不适用，故可选。
  a?: string | null;
  b?: string | null;
  value?: number;
  w?: string | null;
  c?: string | null;
  e?: string | null;
  p?: string | null;
  n?: string | null;
  out?: string | null;
  vcc?: number;
  vee?: number;
  A?: number;
  rin?: number;
  vos?: number;
  offset?: number;
  amp?: number;
  freq?: number;
  wave?: string;
  closed?: boolean;
  pos?: number;
  id?: string;
  model?: DeviceModel;
  modelId?: string;
  // 内部瞬态状态
  _vprev?: number;
  _iprev?: number;
  _id?: string;
  _i?: number;
}

export interface SimNet {
  elements: SimElement[];
}

function solveLin(A: Float64Array, b: Float64Array, n: number): Float64Array | null {
  for (let k = 0; k < n; k++) {
    let piv = k;
    let max = Math.abs(A[k * n + k]);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(A[i * n + k]);
      if (v > max) { max = v; piv = i; }
    }
    if (max < 1e-13) return null;
    if (piv !== k) {
      for (let j = k; j < n; j++) {
        const t = A[k * n + j]; A[k * n + j] = A[piv * n + j]; A[piv * n + j] = t;
      }
      const tb = b[k]; b[k] = b[piv]; b[piv] = tb;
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

function pnjlim(vnew: number, vold: number, vt: number, vcrit: number): number {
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

function expClamp(x: number): number { return Math.exp(Math.min(x, 40)); }

function sourceVal(e: SimElement, t: number, mode: string): number {
  if (e.type === 'V') {
    const v = typeof e.value === 'function' ? (e.value as (x: number) => number)(t) : e.value;
    return v || 0;
  }
  if (mode !== 'tran') return e.offset || 0;
  const f = e.freq || 1000;
  const x = 2 * Math.PI * f * t;
  const w = e.wave || 'sine';
  let s: number;
  if (w === 'square') s = Math.sin(x) >= 0 ? 1 : -1;
  else if (w === 'triangle') s = (2 / Math.PI) * Math.asin(Math.sin(x));
  else if (w === 'ramp') s = 2 * (((x / (2 * Math.PI)) % 1 + 1) % 1) - 1;
  else if (w === 'pulse') s = (((x / (2 * Math.PI)) % 1 + 1) % 1) < 0.25 ? 1 : -1;
  else s = Math.sin(x);
  return (e.offset || 0) + (e.amp || 0) * s;
}

export interface TranResult {
  ok: boolean;
  t: Float64Array;
  waves: Record<string, Float64Array>;
  error?: string;
}

export class Simulator {
  net: SimNet;
  elements: SimElement[];
  nodes: string[] = [];
  idx: Record<string, number> = {};
  N: number;
  vs: SimElement[] = [];
  M: number;
  n: number;
  vsIndex: Record<string, number> = {};
  _A: Float64Array;
  _z: Float64Array;
  _prevJ: Record<string, { vd?: number; vbe?: number; vbc?: number }> = {};
  op: Float64Array | null = null;

  constructor(net: SimNet) {
    this.net = net;
    this.elements = net.elements.map((e, i) => {
      const c: SimElement = { ...e };
      c._id = e.id || (e.type + i);
      c._i = i;
      return c;
    });
    const alias: Record<string, string> = { '0': 'gnd', GND: 'gnd', Gnd: 'gnd', ground: 'gnd' };
    const addNode = (name?: string | null) => {
      if (name === undefined || name === null) return;
      name = String(name);
      name = alias[name] || name;
      if (name === 'gnd') return;
      if (this.idx[name] === undefined) {
        this.idx[name] = this.nodes.length;
        this.nodes.push(name);
      }
    };
    this.elements.forEach((e) => {
      if (e.type === 'Q') { addNode(e.c); addNode(e.b); addNode(e.e); }
      else if (e.type === 'OA') { addNode(e.p); addNode(e.n); addNode(e.out); }
      else if (e.type === 'POT') { addNode(e.a); addNode(e.b); addNode(e.w); }
      else { addNode(e.a); addNode(e.b); }
    });
    this.N = this.nodes.length;
    this.elements.forEach((e) => {
      if (e.type === 'V' || e.type === 'VSIN' || e.type === 'OA') this.vs.push(e);
    });
    this.M = this.vs.length;
    this.n = this.N + this.M;
    this.vs.forEach((e, k) => { this.vsIndex[e._id!] = k; });
    this._A = new Float64Array(this.n * this.n);
    this._z = new Float64Array(this.n);
  }

  nodeIdx(name?: string | null): number {
    if (name === undefined || name === null) return -1;
    name = String(name);
    if (name === '0' || name === 'gnd' || name === 'GND' || name === 'ground') return -1;
    const i = this.idx[name];
    return i === undefined ? -1 : i;
  }

  vAt(sol: Float64Array | null, name: string | null): number {
    const i = this.nodeIdx(name);
    return i < 0 ? 0 : sol![i];
  }

  private _gndStamp(A: Float64Array, i: number, j: number, g: number): void {
    const n = this.n;
    if (i >= 0) A[i * n + i] += g;
    if (j >= 0) A[j * n + j] += g;
    if (i >= 0 && j >= 0) { A[i * n + j] -= g; A[j * n + i] -= g; }
  }

  private _current(z: Float64Array, a: number, b: number, I: number): void {
    if (a >= 0) z[a] -= I;
    if (b >= 0) z[b] += I;
  }

  private _stampV(A: Float64Array, z: Float64Array, e: SimElement, value: number, k: number): void {
    const n = this.n, N = this.N;
    const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b), br = N + k;
    if (a >= 0) { A[a * n + br] += 1; A[br * n + a] += 1; }
    if (b >= 0) { A[b * n + br] -= 1; A[br * n + b] -= 1; }
    z[br] = value;
  }

  private _build(v: Float64Array, mode: string, h: number, t: number, gmin: number): { A: Float64Array; z: Float64Array } {
    const n = this.n, A = this._A, z = this._z;
    A.fill(0); z.fill(0);
    const N = this.N;
    let vsK = 0;

    for (const e of this.elements) {
      const t0 = e.type;
      let a: number, b: number, g: number;
      if (t0 === 'R') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        g = 1 / Math.max(e.value ?? 1, 1e-6);
        this._gndStamp(A, a, b, g);
      } else if (t0 === 'C') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        if (mode === 'dc') {
          // 开路
        } else if (mode === 'tran_be') {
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
      } else if (t0 === 'POT') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        const w = this.nodeIdx(e.w);
        const r = Math.min(0.999, Math.max(0.001, e.pos === undefined ? 0.5 : e.pos));
        const R = Math.max(e.value ?? 1, 1);
        this._gndStamp(A, a, w, 1 / Math.max(R * r, 1));
        this._gndStamp(A, w, b, 1 / Math.max(R * (1 - r), 1));
      } else if (t0 === 'SW') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        this._gndStamp(A, a, b, e.closed ? 0.02 : 1e-12);
      } else if (t0 === 'V' || t0 === 'VSIN') {
        this._stampV(A, z, e, sourceVal(e, t, mode), vsK);
        vsK++;
      } else if (t0 === 'I') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        const iv = typeof e.value === 'function' ? (e.value as (x: number) => number)(t) : e.value;
        this._current(z, a, b, iv || 0);
      } else if (t0 === 'D') {
        this._stampDiode(A, z, v, e);
      } else if (t0 === 'Q') {
        this._stampBJT(A, z, v, e);
      } else if (t0 === 'OA') {
        this._stampOA(A, z, v, e, vsK);
        vsK++;
      }
    }

    const leak = 1e-9 + (gmin || 0);
    for (let i = 0; i < N; i++) A[i * n + i] += leak;
    return { A, z };
  }

  private _stampDiode(A: Float64Array, z: Float64Array, v: Float64Array, e: SimElement): void {
    const m = e.model || MODELS.diode4148;
    const Is = m.Is || 1e-12, nvt = (m.n || 1.75) * VT;
    const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
    const va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
    let vd = va - vb;
    const key = e._id!;
    const pj = this._prevJ[key];
    const vcrit = nvt * Math.log(nvt / (Math.SQRT2 * Is));
    if (pj) vd = pnjlim(vd, pj.vd!, nvt, vcrit);
    vd = Math.max(-60, Math.min(vd, 1.2));
    const ex = expClamp(vd / nvt);
    const Id = Is * (ex - 1);
    const Gd = (Is / nvt) * ex + 1e-12;
    if (pj) pj.vd = vd; else this._prevJ[key] = { vd };
    this._gndStamp(A, a, b, Gd);
    const rhs = Gd * vd - Id;
    if (a >= 0) z[a] += rhs;
    if (b >= 0) z[b] -= rhs;
  }

  private _stampBJT(A: Float64Array, z: Float64Array, v: Float64Array, e: SimElement): void {
    const m = e.model || MODELS.q9013;
    const Is = m.Is || 1e-14, bF = m.betaF || 100, bR = m.betaR || 2;
    const nF = m.nF || 1, nR = m.nR || 1, VA = m.VA || 100;
    const nvtF = nF * VT, nvtR = nR * VT;
    const ci = this.nodeIdx(e.c), bi = this.nodeIdx(e.b), ei2 = this.nodeIdx(e.e);
    const Vb = bi >= 0 ? v[bi] : 0, Vc = ci >= 0 ? v[ci] : 0, Ve = ei2 >= 0 ? v[ei2] : 0;
    let vbe = Vb - Ve, vbc = Vb - Vc;
    const key = e._id!;
    const pj = this._prevJ[key];
    const vcritF = nvtF * Math.log(nvtF / (Math.SQRT2 * Is));
    const vcritR = nvtR * Math.log(nvtR / (Math.SQRT2 * Is));
    if (pj) {
      vbe = pnjlim(vbe, pj.vbe!, nvtF, vcritF);
      vbc = pnjlim(vbc, pj.vbc!, nvtR, vcritR);
    }
    vbe = Math.max(-20, Math.min(vbe, 1.2));
    vbc = Math.max(-20, Math.min(vbc, 1.2));
    const vce = vbe - vbc;
    let early = 1 + vce / VA;
    if (early < 0.05) early = 0.05;
    const exbe = expClamp(vbe / nvtF), exbc = expClamp(vbc / nvtR);

    const Ibe = (Is / bF) * (exbe - 1);
    const Ibc = (Is / bR) * (exbc - 1);
    const Ict = Is * (exbe - exbc) * early;
    const Ic = Ict - Ibc;
    const Ib = Ibe + Ibc;

    const gbe = (Is / (bF * nvtF)) * exbe;
    const gbc = (Is / (bR * nvtR)) * exbc;
    const gct_be = (Is / nvtF) * exbe * early;
    const gct_bc = -(Is / nvtR) * exbc * early + Ict * (-1 / VA);
    const gcbe = gct_be, gcbc = gct_bc - gbc;
    const gbbe = gbe, gbbc = gbc;

    if (pj) { pj.vbe = vbe; pj.vbc = vbc; } else this._prevJ[key] = { vbe, vbc };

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

  private _stampOA(A: Float64Array, z: Float64Array, v: Float64Array, e: SimElement, k: number): void {
    const n = this.n, N = this.N;
    const a = this.nodeIdx(e.out), p = this.nodeIdx(e.p), q = this.nodeIdx(e.n);
    const br = N + k;
    const A0 = e.A || 1e5;
    const vp = p >= 0 ? v[p] : 0, vn = q >= 0 ? v[q] : 0;
    const vcc = e.vcc === undefined ? 12 : e.vcc;
    const vee = e.vee === undefined ? -12 : e.vee;
    // 饱和限幅上下限按高低轨排序；反接芯片（vcc/vee 颠倒）时仍保持良态。
    const hi = Math.max(vcc, vee), lo = Math.min(vcc, vee);
    const vsatP = hi - 1.3, vsatN = lo + 1.3;
    const x = A0 * (vp - vn) + (e.vos || 0);
    const f = Math.max(vsatN, Math.min(vsatP, x));
    if (a >= 0) { A[a * n + br] += 1; A[br * n + a] += 1; }
    if (p >= 0) A[br * n + p] -= A0;
    if (q >= 0) A[br * n + q] += A0;
    z[br] = f - A0 * (vp - vn);
    if (p >= 0 && q >= 0) this._gndStamp(A, p, q, 1 / (e.rin || 2e6));
  }

  private _newton(v0: Float64Array | null, mode: string, h: number, t: number, gmin: number): Float64Array | null {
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

  dc(): { ok: boolean; v: Float64Array | null; iters: number } {
    this._prevJ = {};
    let sol: Float64Array | null = null;
    const gmins = [1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10, 1e-11, 1e-12, 0];
    for (const gm of gmins) {
      const x = this._newton(sol, 'dc', 1e-3, 0, gm);
      if (x) sol = x;
    }
    if (!sol) return { ok: false, v: null, iters: 0 };
    const fin = this._newton(sol, 'dc', 1e-3, 0, 0);
    if (fin) sol = fin;
    this.op = sol;
    return { ok: true, v: sol, iters: 0 };
  }

  transient(opt: { h?: number; tstop?: number; nodes?: string[]; kick?: { id: string; v: number } }): TranResult {
    opt = opt || {};
    const h = opt.h || 2e-6;
    const tstop = opt.tstop || 0.005;
    const steps = Math.max(2, Math.ceil(tstop / h));
    const op = this.dc();
    if (!op.ok || !op.v) return { ok: false, error: 'DC 不收敛', t: new Float64Array(0), waves: {} };
    let v = Float64Array.from(op.v);
    this.elements.forEach((e) => {
      if (e.type === 'C') {
        const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
        const va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
        e._vprev = va - vb;
        e._iprev = 0;
      }
    });
    if (opt.kick) {
      const ke = this.elements.filter((e) => e._id === opt.kick!.id)[0];
      if (ke) ke._vprev = opt.kick.v;
    }
    const N = this.N, n = this.n;
    const waves: Record<string, Float64Array> = {};
    const store = opt.nodes || this.nodes;
    store.forEach((nm) => {
      if (this.nodeIdx(nm) >= 0) waves[nm] = new Float64Array(steps + 1);
    });
    const tArr = new Float64Array(steps + 1);
    const write = (idx: number, t: number) => {
      tArr[idx] = t;
      for (const nm of Object.keys(waves)) {
        const ni = this.nodeIdx(nm);
        waves[nm][idx] = v[ni];
      }
    };
    write(0, 0);

    for (let s = 1; s <= steps; s++) {
      const t = s * h;
      const sys = this._build(v, 'tran', h, t, 1e-12);
      let x = solveLin(sys.A, sys.z, n);
      if (!x) return { ok: false, error: '瞬态不收敛 @t=' + t.toFixed(6), t: tArr, waves };
      let converged = false;
      for (let it = 0; it < 40; it++) {
        let maxd = 0;
        for (let i = 0; i < n; i++) {
          const d = Math.abs(x[i] - v[i]);
          if (d > maxd) maxd = d;
        }
        v = x;
        if (maxd < 1e-7) { converged = true; break; }
        const sys2 = this._build(v, 'tran', h, t, 1e-12);
        x = solveLin(sys2.A, sys2.z, n);
        if (!x) return { ok: false, error: '瞬态牛顿失败 @t=' + t.toFixed(6), t: tArr, waves };
      }
      void converged;
      this.elements.forEach((e) => {
        if (e.type === 'C') {
          const a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
          const vn = (a >= 0 ? v[a] : 0) - (b >= 0 ? v[b] : 0);
          const g = 2 * (e.value ?? 0) / h;
          e._iprev = g * (vn - e._vprev!) - (e._iprev || 0);
          e._vprev = vn;
        }
      });
      write(s, t);
    }
    return { ok: true, t: tArr, waves, error: undefined };
  }
}

export function stats(wave: number[], t: number[], from = 0) {
  const n = wave.length;
  from = from || 0;
  let sum = 0, cnt = 0, min = Infinity, max = -Infinity;
  for (let i = from; i < n; i++) {
    const x = wave[i]; sum += x; cnt++;
    if (x < min) min = x;
    if (x > max) max = x;
  }
  const mean = sum / cnt;
  let sq = 0;
  for (let i = from; i < n; i++) { const d = wave[i] - mean; sq += d * d; }
  const rms = Math.sqrt(sq / cnt);
  const cross: number[] = [];
  for (let i = from + 1; i < n; i++) {
    if (wave[i - 1] < mean && wave[i] >= mean) {
      const dt = t[i] - t[i - 1];
      const frac = (mean - wave[i - 1]) / ((wave[i] - wave[i - 1]) || 1e-12);
      cross.push(t[i - 1] + dt * frac);
    }
  }
  let freq = 0, period = 0;
  if (cross.length >= 2) {
    const span = cross[cross.length - 1] - cross[0];
    freq = (cross.length - 1) / span;
    period = 1 / freq;
  }
  return { mean, rms, vpp: max - min, min, max, freq, period, crosses: cross };
}

export function frequencyFromWave(time: ArrayLike<number>, values: ArrayLike<number> | undefined | null): number | null {
  if (!time?.length || !values?.length) return null;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  const mean = sum / values.length;
  let previous = values[0] - mean, crossings = 0, first: number | null = null, last: number | null = null;
  for (let i = 1; i < values.length; i++) {
    const current = values[i] - mean;
    if (previous <= 0 && current > 0) {
      const fraction = previous / (previous - current);
      const crossing = time[i - 1] + fraction * (time[i] - time[i - 1]);
      if (first === null) first = crossing;
      last = crossing; crossings++;
    }
    previous = current;
  }
  if (crossings < 2 || last === null || first === null || last <= first) return null;
  return (crossings - 1) / (last - first);
}
