(function (root) {
  'use strict';
  var names = ['psuPlus','psuMinus','genTip','genGnd','ch1Tip','ch1Gnd','ch2Tip','ch2Gnd','dmmRed','dmmBlack'];
  var nodes = ['vcc','gnd','in','b','c','e','out'];
  function initial() {
    var leads = {}; names.forEach(function (n) { leads[n] = null; });
    return { leads: leads, psuOn: false, voltage: 12, genOn: false, frequency: 1000, vpp: 0.03, waveform: 'sine', rb: 650000, rc: 2400, load: 1e9, rsOpen: false };
  }
  function number(v, fallback, lo, hi) { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback; }
  function peak(w) { if (!w || !w.length) return null; var lo=Infinity, hi=-Infinity; w.forEach(function(x){lo=Math.min(lo,x);hi=Math.max(hi,x);}); return hi-lo; }
  function measure(s, generator, generatorResistance = 50, samples = 160) {
    s = s || initial(); var l = s.leads || {}, notes = [], fault = null;
    var voltage = number(s.voltage,12,0,30), frequency = generator?.freq ?? number(s.frequency,1000,20,20000), vpp = number(s.vpp,0.03,0,10);
    var rb = number(s.rb,650000,10000,1e6), rc = number(s.rc,2400,100,1e6), load = number(s.load,1e9,100,1e12);
    names.forEach(function(k){ if (l[k] != null && nodes.indexOf(l[k]) < 0) fault = '未知接线端点：' + k; });
    var powered = !!(s.psuOn && l.psuPlus === 'vcc' && l.psuMinus === 'gnd');
    if (s.psuOn && l.psuPlus && l.psuMinus && l.psuPlus === l.psuMinus) fault = '电源正负极短接';
    else if (s.psuOn && l.psuPlus && l.psuMinus && !powered) fault = '电源接线错误：请将正极接 VCC、负极接 GND';
    var grounds = ['genGnd','ch1Gnd','ch2Gnd'].map(function(k){return l[k];}).filter(Boolean);
    var unique = grounds.filter(function(x,i){return grounds.indexOf(x) === i;});
    if (unique.length > 1) fault = '信号源和示波器地夹共地：不同节点被短接';
    if (s.genOn && l.genTip && l.genGnd && l.genTip === l.genGnd) fault = '信号源输出与地短接';
    if (s.psuOn && !powered && !fault) notes.push('电源回路未接通');
    if (s.genOn && (!l.genTip || !l.genGnd)) notes.push('信号源回路未接通');
    var result = {dmm:null, scope:{ch1:null,ch2:null,time:[],vpp1:null,vpp2:null}, fault:fault, powered:powered, notes:notes};
    if (fault) return result;
    var es = [
      {type:'R',id:'Rs',a:'in',b:'sin',value:10000},
      {type:'SW',id:'SWs',a:'in',b:'sin',closed:!s.rsOpen},
      {type:'C',a:'sin',b:'b',value:10e-6},
      {type:'R',a:'vcc',b:'b',value:rb}, {type:'Q',c:'c',b:'b',e:'e',model:root.CircuitLab.MODELS.q9013},
      {type:'R',a:'vcc',b:'c',value:rc}, {type:'R',a:'e',b:'ep',value:33},
      {type:'R',a:'ep',b:'gnd',value:1000}, {type:'C',a:'ep',b:'gnd',value:47e-6},
      {type:'C',a:'c',b:'out',value:10e-6}, {type:'R',a:'out',b:'gnd',value:load}
    ];
    // With PSU disconnected, leave VCC floating; when switched off its output is modeled as 0 V.
    if (l.psuPlus && l.psuMinus && l.psuPlus !== l.psuMinus) es.push({type:'V',id:'VCC',a:l.psuPlus,b:l.psuMinus,value:s.psuOn?voltage:0});
    if (l.genTip && l.genGnd && l.genTip !== l.genGnd) {
      if (s.genOn && generator) es.push({type:'VSIN',id:'GEN',a:'generatorInternal',b:l.genGnd,...generator});
      else if (!generator) es.push({type:'VSIN',id:'GEN',a:'generatorInternal',b:l.genGnd,offset:0,amp:s.genOn?vpp/2:0,freq:frequency,wave:['sine','square','ramp','pulse'].indexOf(s.waveform)>=0?s.waveform:'sine'});
      if (s.genOn || !generator) es.push({type:'R',a:'generatorInternal',b:l.genTip,value:generatorResistance});
    }
    // DMM DC input is 10 MΩ between its two connected leads. Each ×10 scope
    // probe loads its tip-to-ground pair with 10 MΩ in parallel with 15 pF.
    // An incomplete pair contributes no differential load. The simulator's own
    // 1 GΩ per-node conductance is numerical stabilization, not an instrument.
    if (l.dmmRed && l.dmmBlack && l.dmmRed !== l.dmmBlack)
      es.push({type:'R',id:'DMM',a:l.dmmRed,b:l.dmmBlack,value:1e7});
    ['ch1','ch2'].forEach(function(ch){
      var tip=l[ch+'Tip'], ground=l[ch+'Gnd'];
      if (tip && ground && tip !== ground) {
        es.push({type:'R',id:ch+'ProbeR',a:tip,b:ground,value:1e7});
        es.push({type:'C',id:ch+'ProbeC',a:tip,b:ground,value:15e-12});
      }
    });
    try {
      var sim = new root.CircuitLab.Simulator({elements:es}), dc = sim.dc();
      if (!dc.ok) { result.fault='电路直流求解未收敛'; return result; }
      if (l.dmmRed && l.dmmBlack) result.dmm = sim.vAt(dc.v,l.dmmRed)-sim.vAt(dc.v,l.dmmBlack);
      if (!(l.ch1Tip && l.ch1Gnd) && !(l.ch2Tip && l.ch2Gnd)) return result;
      // Settle for several cycles then expose two full periods. DC is retained in the samples.
      var h = 1/(frequency*samples), tr = sim.transient({h:h,tstop:6/frequency,nodes:nodes.filter(function(n){return n!=='gnd';})});
      if (!tr.ok) { result.fault='电路瞬态求解失败'; return result; }
      var from = Math.max(0,tr.t.length-321), t = Array.from(tr.t.slice(from));
      var t0=t[0]; result.scope.time=t.map(function(x){return x-t0;});
      function channel(tip,gnd) {
        if (!tip || !gnd) return null;
        function at(n,i) {return n==='gnd' ? 0 : tr.waves[n][i];}
        return t.map(function(_,i){return at(tip,i+from)-at(gnd,i+from);});
      }
      result.scope.ch1=channel(l.ch1Tip,l.ch1Gnd); result.scope.ch2=channel(l.ch2Tip,l.ch2Gnd);
      result.scope.vpp1=peak(result.scope.ch1); result.scope.vpp2=peak(result.scope.ch2);
    } catch (err) { result.fault='电路求解失败：'+err.message; }
    return result;
  }
  root.BenchSim={initial:initial,measure:measure};
})(typeof self !== 'undefined' ? self : globalThis);
