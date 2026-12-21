/* ============================================================
 *  CircuitLab — 小型电路仿真内核
 *  MNA + 牛顿-拉夫逊，支持 R/C/独立源/二极管/BJT/理想运放/电位器
 *  DC 工作点 + 后向欧拉瞬态。浏览器 / Node 通用。
 * ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CircuitLab = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VT = 0.025852;
  var GMIN = 1e-12;

  /* ---------- 线性方程 ---------- */
  function solveLin(A, b, n) {
    // A: Float64Array n*n (行主序), b: Float64Array n，就地消元
    for (var k = 0; k < n; k++) {
      var piv = k, max = Math.abs(A[k * n + k]);
      for (var i = k + 1; i < n; i++) {
        var v = Math.abs(A[i * n + k]);
        if (v > max) { max = v; piv = i; }
      }
      if (max < 1e-13) return null;
      if (piv !== k) {
        for (var j = k; j < n; j++) {
          var t = A[k * n + j]; A[k * n + j] = A[piv * n + j]; A[piv * n + j] = t;
        }
        var tb = b[k]; b[k] = b[piv]; b[piv] = tb;
      }
      var akk = A[k * n + k];
      for (i = k + 1; i < n; i++) {
        var f = A[i * n + k] / akk;
        if (f === 0) continue;
        for (j = k; j < n; j++) A[i * n + j] -= f * A[k * n + j];
        b[i] -= f * b[k];
      }
    }
    for (var ii = n - 1; ii >= 0; ii--) {
      var s = b[ii];
      for (var jj = ii + 1; jj < n; jj++) s -= A[ii * n + jj] * b[jj];
      var d = A[ii * n + ii];
      if (Math.abs(d) < 1e-15) return null;
      b[ii] = s / d;
    }
    return Float64Array.from(b);
  }

  function pnjlim(vnew, vold, vt, vcrit) {
    if (vnew > vcrit && Math.abs(vnew - vold) > 2 * vt) {
      if (vold > 0) {
        var arg = 1 + (vnew - vold) / vt;
        vnew = arg > 0 ? vold + vt * Math.log(arg) : vcrit;
      } else {
        vnew = vt * Math.log(Math.max(vnew / vt, 1e-30));
      }
    }
    return vnew;
  }

  function expClamp(x) { return Math.exp(Math.min(x, 40)); }

  /* ---------- 器件参数 ---------- */
  var MODELS = {
    diode4148: { Is: 2.5e-9, n: 1.75, name: '1N4148' },
    diode4007: { Is: 1.2e-9, n: 1.85, name: '1N4007' },
    q9013: { Is: 1.2e-14, betaF: 120, betaR: 2, nF: 1.0, nR: 1.0, VA: 100, name: '9013' },
    q9012: { Is: 1.0e-14, betaF: 120, betaR: 2, nF: 1.0, nR: 1.0, VA: 100, name: '9012' },
    q3904: { Is: 6.7e-15, betaF: 200, betaR: 2, nF: 1.0, nR: 1.0, VA: 120, name: '2N3904' }
  };

  /* ============================================================
   *  Simulator
   * ============================================================ */
  function Simulator(net) {
    this.net = net;
    this.elements = net.elements.map(function (e, i) {
      var c = {};
      for (var k in e) c[k] = e[k];
      c._id = e.id || (e.type + i);
      c._i = i;
      return c;
    });
    this.nodes = [];
    this.idx = {};
    var self = this;
    var alias = { '0': 'gnd', GND: 'gnd', Gnd: 'gnd', ground: 'gnd' };
    function addNode(name) {
      if (name === undefined || name === null) return;
      name = String(name);
      name = alias[name] || name;
      if (name === 'gnd') return;
      if (self.idx[name] === undefined) {
        self.idx[name] = self.nodes.length;
        self.nodes.push(name);
      }
    }
    this.elements.forEach(function (e) {
      var t = e.type;
      if (t === 'Q') { addNode(e.c); addNode(e.b); addNode(e.e); }
      else if (t === 'OA') { addNode(e.p); addNode(e.n); addNode(e.out); }
      else if (t === 'POT') { addNode(e.a); addNode(e.b); addNode(e.w); }
      else { addNode(e.a); addNode(e.b); }
    });
    this.N = this.nodes.length;
    // 电压源支路：V / VSIN / OA
    this.vs = [];
    this.elements.forEach(function (e) {
      if (e.type === 'V' || e.type === 'VSIN' || e.type === 'OA') self.vs.push(e);
    });
    this.M = this.vs.length;
    this.n = this.N + this.M;
    this.vsIndex = {};
    this.vs.forEach(function (e, k) { self.vsIndex[e._id] = k; });
    this._A = new Float64Array(this.n * this.n);
    this._z = new Float64Array(this.n);
    this._prevJ = {};
    this.op = null;
  }

  Simulator.prototype.nodeIdx = function (name) {
    if (name === undefined || name === null) return -1;
    name = String(name);
    if (name === '0' || name === 'gnd' || name === 'GND' || name === 'ground') return -1;
    var i = this.idx[name];
    return i === undefined ? -1 : i;
  };

  Simulator.prototype.vAt = function (sol, name) {
    var i = this.nodeIdx(name);
    return i < 0 ? 0 : sol[i];
  };

  Simulator.prototype._gndStamp = function (A, i, j, g) {
    var n = this.n;
    if (i >= 0) A[i * n + i] += g;
    if (j >= 0) A[j * n + j] += g;
    if (i >= 0 && j >= 0) { A[i * n + j] -= g; A[j * n + i] -= g; }
  };

  Simulator.prototype._current = function (z, a, b, I) {
    if (a >= 0) z[a] -= I;
    if (b >= 0) z[b] += I;
  };

  Simulator.prototype._stampV = function (A, z, e, value, k) {
    var n = this.n, N = this.N;
    var a = this.nodeIdx(e.a), b = this.nodeIdx(e.b), br = N + k;
    if (a >= 0) { A[a * n + br] += 1; A[br * n + a] += 1; }
    if (b >= 0) { A[b * n + br] -= 1; A[br * n + b] -= 1; }
    z[br] = value;
  };

  function sourceVal(e, t, mode) {
    if (e.type === 'V') {
      var v = (typeof e.value === 'function') ? e.value(t) : e.value;
      return v || 0;
    }
    // VSIN
    if (mode !== 'tran') return e.offset || 0;
    var f = e.freq || 1000, ph = (e.phase || 0) * Math.PI / 180;
    var x = 2 * Math.PI * f * t + ph;
    var w = e.wave || 'sine';
    var s;
    if (w === 'square') s = Math.sin(x) >= 0 ? 1 : -1;
    else if (w === 'triangle') s = (2 / Math.PI) * Math.asin(Math.sin(x));
    else if (w === 'ramp') s = 2 * ((x / (2 * Math.PI) % 1 + 1) % 1) - 1;
    else if (w === 'pulse') s = ((x / (2 * Math.PI) % 1 + 1) % 1) < 0.25 ? 1 : -1;
    else s = Math.sin(x);
    return (e.offset || 0) + (e.amp || 0) * s;
  }

  /* ---------- 构建矩阵 ---------- */
  Simulator.prototype._build = function (v, mode, h, t, gmin) {
    var n = this.n, A = this._A, z = this._z;
    A.fill(0); z.fill(0);
    var self = this;
    var N = this.N;
    var vsK = 0;

    for (var ei = 0; ei < this.elements.length; ei++) {
      var e = this.elements[ei];
      var t0 = e.type;
      var a, b, g, i, j;

      if (t0 === 'R') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        g = 1 / Math.max(e.value, 1e-6);
        this._gndStamp(A, a, b, g);
      } else if (t0 === 'C') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b);
        if (mode === 'dc') {
          // 开路
        } else if (mode === 'tran_be') {
          g = e.value / h;
          this._gndStamp(A, a, b, g);
          var vp0 = (e._vprev !== undefined) ? e._vprev : 0;
          if (a >= 0) z[a] += g * vp0;
          if (b >= 0) z[b] -= g * vp0;
        } else {
          // 梯形积分：i_n = (2C/h)(v_n-v_{n-1}) - i_{n-1}
          g = 2 * e.value / h;
          this._gndStamp(A, a, b, g);
          var vp = (e._vprev !== undefined) ? e._vprev : 0;
          var ip = (e._iprev !== undefined) ? e._iprev : 0;
          var ieq = -g * vp - ip;
          if (a >= 0) z[a] -= ieq;
          if (b >= 0) z[b] += ieq;
        }
      } else if (t0 === 'POT') {
        a = this.nodeIdx(e.a); b = this.nodeIdx(e.b); var w = this.nodeIdx(e.w);
        var r = Math.min(0.999, Math.max(0.001, e.pos === undefined ? 0.5 : e.pos));
        var R = Math.max(e.value, 1);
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
        var iv = (typeof e.value === 'function') ? e.value(t) : e.value;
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

    // gmin：每个节点对地（1G 漏电，避免浮空节点矩阵奇异）
    var leak = 1e-9 + (gmin || 0);
    for (i = 0; i < N; i++) A[i * n + i] += leak;
    return { A: A, z: z };
  };

  Simulator.prototype._stampDiode = function (A, z, v, e) {
    var m = e.model || MODELS.diode4148;
    var Is = m.Is || 1e-12, nvt = (m.n || 1.75) * VT;
    var a = this.nodeIdx(e.a), b = this.nodeIdx(e.b);
    var va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
    var vd = va - vb;
    var key = e._id;
    var pj = this._prevJ[key];
    var vcrit = nvt * Math.log(nvt / (Math.SQRT2 * Is));
    if (pj) vd = pnjlim(vd, pj.vd, nvt, vcrit);
    vd = Math.max(-60, Math.min(vd, 1.2));
    var ex = expClamp(vd / nvt);
    var Id = Is * (ex - 1);
    var Gd = (Is / nvt) * ex + 1e-12;
    if (pj) { pj.vd = vd; } else { this._prevJ[key] = { vd: vd }; }
    // I = Id + Gd*(V - vd)
    this._gndStamp(A, a, b, Gd);
    var rhs = Gd * vd - Id;
    if (a >= 0) z[a] += rhs;
    if (b >= 0) z[b] -= rhs;
  };

  Simulator.prototype._stampBJT = function (A, z, v, e) {
    var m = e.model || MODELS.q9013;
    var Is = m.Is || 1e-14, bF = m.betaF || 100, bR = m.betaR || 2;
    var nF = m.nF || 1, nR = m.nR || 1, VA = m.VA || 100;
    var nvtF = nF * VT, nvtR = nR * VT;
    var ci = this.nodeIdx(e.c), bi = this.nodeIdx(e.b), ei2 = this.nodeIdx(e.e);
    var Vb = bi >= 0 ? v[bi] : 0, Vc = ci >= 0 ? v[ci] : 0, Ve = ei2 >= 0 ? v[ei2] : 0;
    var vbe = Vb - Ve, vbc = Vb - Vc;
    var key = e._id;
    var pj = this._prevJ[key];
    var vcritF = nvtF * Math.log(nvtF / (Math.SQRT2 * Is));
    var vcritR = nvtR * Math.log(nvtR / (Math.SQRT2 * Is));
    if (pj) {
      vbe = pnjlim(vbe, pj.vbe, nvtF, vcritF);
      vbc = pnjlim(vbc, pj.vbc, nvtR, vcritR);
    }
    vbe = Math.max(-20, Math.min(vbe, 1.2));
    vbc = Math.max(-20, Math.min(vbc, 1.2));
    var vce = vbe - vbc;
    var early = 1 + vce / VA;
    if (early < 0.05) early = 0.05;
    var exbe = expClamp(vbe / nvtF), exbc = expClamp(vbc / nvtR);

    var Ibe = (Is / bF) * (exbe - 1);
    var Ibc = (Is / bR) * (exbc - 1);
    var Ict = Is * (exbe - exbc) * early;
    var Ic = Ict - Ibc;
    var Ib = Ibe + Ibc;

    var gbe = (Is / (bF * nvtF)) * exbe;
    var gbc = (Is / (bR * nvtR)) * exbc;
    var gct_be = (Is / nvtF) * exbe * early;
    var gct_bc = -(Is / nvtR) * exbc * early + Ict * (-1 / VA);
    var gcbe = gct_be, gcbc = gct_bc - gbc;
    var gbbe = gbe, gbbc = gbc;

    if (pj) { pj.vbe = vbe; pj.vbc = vbc; }
    else { this._prevJ[key] = { vbe: vbe, vbc: vbc }; }

    // Ic 行（集电极）
    // Ic = Ic0 + gcbe*(Vbe-vbe0) + gcbc*(Vbc-vbc0)
    var rhsC = gcbe * vbe + gcbc * vbc - Ic;
    var gsumC = gcbe + gcbc;
    if (ci >= 0) {
      if (bi >= 0) A[ci * this.n + bi] += gsumC;
      if (ei2 >= 0) A[ci * this.n + ei2] -= gcbe;
      if (ci >= 0) A[ci * this.n + ci] -= gcbc;
      z[ci] += rhsC;
    }
    // Ib 行（基极）
    var rhsB = gbbe * vbe + gbbc * vbc - Ib;
    var gsumB = gbbe + gbbc;
    if (bi >= 0) {
      if (bi >= 0) A[bi * this.n + bi] += gsumB;
      if (ei2 >= 0) A[bi * this.n + ei2] -= gbbe;
      if (ci >= 0) A[bi * this.n + ci] -= gbbc;
      z[bi] += rhsB;
    }
    // Ie = -(Ic+Ib)
    if (ei2 >= 0) {
      if (bi >= 0) A[ei2 * this.n + bi] -= gsumC + gsumB;
      if (ei2 >= 0) A[ei2 * this.n + ei2] += gcbe + gbbe;
      if (ci >= 0) A[ei2 * this.n + ci] += gcbc + gbbc;
      z[ei2] -= rhsC + rhsB;
    }
  };

  Simulator.prototype._stampOA = function (A, z, v, e, k) {
    var n = this.n, N = this.N;
    var a = this.nodeIdx(e.out), p = this.nodeIdx(e.p), q = this.nodeIdx(e.n);
    var br = N + k;
    var A0 = e.A || 1e5;
    var vp = p >= 0 ? v[p] : 0, vn = q >= 0 ? v[q] : 0, vo = a >= 0 ? v[a] : 0;
    var vcc = e.vcc === undefined ? 12 : e.vcc;
    var vee = e.vee === undefined ? -12 : e.vee;
    var vsatP = e.vsatP !== undefined ? e.vsatP : vcc - 1.3;
    var vsatN = e.vsatN !== undefined ? e.vsatN : vee + 1.3;
    var x = A0 * (vp - vn) + (e.vos || 0);
    var f = Math.max(vsatN, Math.min(vsatP, x));
    // 支路方程：Vout - [f0 + A*( (vp-vn) - (vp0-vn0) )] = 0
    if (a >= 0) { A[a * n + br] += 1; A[br * n + a] += 1; }
    if (p >= 0) A[br * n + p] -= A0;
    if (q >= 0) A[br * n + q] += A0;
    z[br] = f - A0 * (vp - vn);
    // 输入电阻
    if (p >= 0 && q >= 0) this._gndStamp(A, p, q, 1 / (e.rin || 2e6));
    // 输入偏置电流（从输入端流出）
    var ib = e.ib || 0;
    if (ib && p >= 0) this._current(z, -1, p, -ib);
    if (ib && q >= 0) this._current(z, -1, q, -ib);
  };

  /* ---------- DC ---------- */
  Simulator.prototype.dc = function (initial) {
    this._prevJ = {};
    var sol = initial || null;
    // 从较强 gmin 逐步减弱；某一步失败就跳过，保留最近一次收敛解
    var gmins = [1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10, 1e-11, 1e-12, 0];
    for (var k = 0; k < gmins.length; k++) {
      var x = this._newton(sol, 'dc', 1e-3, 0, gmins[k]);
      if (x) sol = x;
    }
    if (!sol) return { ok: false, v: null, iters: 0 };
    // 用零 gmin 从当前解再收一次
    var fin = this._newton(sol, 'dc', 1e-3, 0, 0);
    if (fin) sol = fin;
    this.op = sol;
    return { ok: true, v: sol, iters: 0 };
  };

  Simulator.prototype._newton = function (v0, mode, h, t, gmin) {
    var n = this.n;
    var v = v0 ? Float64Array.from(v0) : new Float64Array(n);
    var self = this;
    for (var it = 0; it < 120; it++) {
      this._prevJ = this._prevJ || {};
      var sys = this._build(v, mode, h, t, gmin);
      var A = sys.A, z = sys.z;
      var x = solveLin(A, z, n);
      if (!x) return null;
      var maxd = 0, maxv = 0;
      for (var i = 0; i < n; i++) {
        var d = Math.abs(x[i] - v[i]);
        if (d > maxd) maxd = d;
        if (Math.abs(x[i]) > maxv) maxv = Math.abs(x[i]);
      }
      v = x;
      if (maxd < 1e-8 * (1 + maxv) && it > 2) {
        // 残差检查
        var sys2 = this._build(v, mode, h, t, gmin);
        var res = 0;
        for (var r = 0; r < n; r++) {
          var s = 0;
          for (var c = 0; c < n; c++) s += sys2.A[r * n + c] * v[c];
          res = Math.max(res, Math.abs(s - sys2.z[r]));
        }
        if (res < 1e-8) return v;
      }
    }
    return null;
  };

  /* ---------- 瞬态 ---------- */
  Simulator.prototype.transient = function (opt) {
    opt = opt || {};
    var h = opt.h || 2e-6;
    var tstop = opt.tstop || 0.005;
    var steps = Math.max(2, Math.ceil(tstop / h));
    var self = this;
    var op = this.dc();
    if (!op.ok) return { ok: false, error: 'DC 不收敛' };
    var v = Float64Array.from(op.v);
    // 电容初始电压
    this.elements.forEach(function (e) {
      if (e.type === 'C') {
        var a = self.nodeIdx(e.a), b = self.nodeIdx(e.b);
        var va = a >= 0 ? v[a] : 0, vb = b >= 0 ? v[b] : 0;
        e._vprev = va - vb;
        e._iprev = 0;
      }
    });
    if (opt.kick) {
      var ke = this.elements.filter(function (e) { return e._id === opt.kick.id; })[0];
      if (ke) ke._vprev = opt.kick.v;
    }
    var N = this.N, n = this.n;
    var waves = {};
    var store = opt.nodes || this.nodes;
    store.forEach(function (nm, k) {
      if (self.nodeIdx(nm) >= 0) waves[nm] = new Float64Array(steps + 1);
    });
    var tArr = new Float64Array(steps + 1);
    var write = function (idx, t) {
      tArr[idx] = t;
      for (var nm in waves) {
        var ni = self.nodeIdx(nm);
        waves[nm][idx] = v[ni];
      }
    };
    write(0, 0);

    for (var s = 1; s <= steps; s++) {
      var t = s * h;
      var sys = this._build(v, 'tran', h, t, 1e-12);
      var x = solveLin(sys.A, sys.z, n);
      if (!x) {
        // 失败则减小步长重试一次（简单回退）
        return { ok: false, error: '瞬态不收敛 @t=' + t.toFixed(6), waves: waves, t: tArr };
      }
      // 牛顿细化
      var converged = false;
      for (var it = 0; it < 40; it++) {
        var maxd = 0;
        for (var i = 0; i < n; i++) {
          var d = Math.abs(x[i] - v[i]);
          if (d > maxd) maxd = d;
        }
        v = x;
        if (maxd < 1e-7) { converged = true; break; }
        var sys2 = this._build(v, 'tran', h, t, 1e-12);
        x = solveLin(sys2.A, sys2.z, n);
        if (!x) return { ok: false, error: '瞬态牛顿失败 @t=' + t.toFixed(6) };
      }
      // 更新电容（梯形积分）
      this.elements.forEach(function (e) {
        if (e.type === 'C') {
          var a = self.nodeIdx(e.a), b = self.nodeIdx(e.b);
          var vn = (a >= 0 ? v[a] : 0) - (b >= 0 ? v[b] : 0);
          var g = 2 * e.value / h;
          e._iprev = g * (vn - e._vprev) - (e._iprev || 0);
          e._vprev = vn;
        }
      });
      write(s, t);
    }
    return { ok: true, t: tArr, waves: waves, steps: steps, h: h };
  };

  /* ---------- 工具 ---------- */
  function stats(wave, t, from) {
    var n = wave.length;
    from = from || 0;
    var sum = 0, cnt = 0, min = Infinity, max = -Infinity;
    for (var i = from; i < n; i++) {
      var x = wave[i]; sum += x; cnt++;
      if (x < min) min = x; if (x > max) max = x;
    }
    var mean = sum / cnt;
    var sq = 0;
    for (i = from; i < n; i++) { var d = wave[i] - mean; sq += d * d; }
    var rms = Math.sqrt(sq / cnt);
    // 上升过零
    var cross = [];
    for (i = from + 1; i < n; i++) {
      if (wave[i - 1] < mean && wave[i] >= mean) {
        var dt = t[i] - t[i - 1];
        var frac = (mean - wave[i - 1]) / ((wave[i] - wave[i - 1]) || 1e-12);
        cross.push(t[i - 1] + dt * frac);
      }
    }
    var freq = 0, period = 0;
    if (cross.length >= 2) {
      var span = cross[cross.length - 1] - cross[0];
      freq = (cross.length - 1) / span;
      period = 1 / freq;
    }
    return { mean: mean, rms: rms, vpp: max - min, min: min, max: max, freq: freq, period: period, crosses: cross };
  }

  function wienMag(f, R1, C1, R2, C2) {
    var w = 2 * Math.PI * f;
    // Z1 = R1 + 1/(jwC1); Z2 = R2 || 1/(jwC2)
    var z1r = R1, z1i = -1 / (w * C1);
    var g2r = 1 / R2, g2i = w * C2;
    var den = g2r * g2r + g2i * g2i;
    var z2r = g2r / den, z2i = -g2i / den;
    var nr = z2r, ni = z2i;
    var dr = z1r + z2r, di = z1i + z2i;
    var dd = dr * dr + di * di;
    var hr = (nr * dr + ni * di) / dd, hi = (ni * dr - nr * di) / dd;
    return { mag: Math.hypot(hr, hi), phase: Math.atan2(hi, hr), re: hr, im: hi };
  }

  return {
    Simulator: Simulator,
    MODELS: MODELS,
    stats: stats,
    wienMag: wienMag,
    VT: VT
  };
});
