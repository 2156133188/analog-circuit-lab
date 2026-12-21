const thermalVoltage=.02585;
const plotSamples=1100;
export const values=Object.freeze({rs:10000,r1:20000,rb2:20000,rf1:100,re1:1000,c1:10e-6,c2:10e-6,ce1:100e-6});

function solveLinear(matrix,rhs){
  const size=rhs.length;
  for(let i=0;i<size;i++){
    let pivot=i;
    for(let j=i+1;j<size;j++)if(Math.abs(matrix[j][i])>Math.abs(matrix[pivot][i]))pivot=j;
    if(pivot!==i){[matrix[pivot],matrix[i]]=[matrix[i],matrix[pivot]];[rhs[pivot],rhs[i]]=[rhs[i],rhs[pivot]];}
    for(let j=i+1;j<size;j++){
      const factor=matrix[j][i]/matrix[i][i];
      if(!factor)continue;
      for(let k=i+1;k<size;k++)matrix[j][k]-=factor*matrix[i][k];
      rhs[j]-=factor*rhs[i];
    }
  }
  for(let i=size-1;i>=0;i--){
    for(let j=i+1;j<size;j++)rhs[i]-=matrix[i][j]*rhs[j];
    rhs[i]/=matrix[i][i];
  }
  return rhs;
}

export function solve(state){
  const parent=new Map(),connected=new Set(),net=port=>{
    while(parent.has(port))port=parent.get(port);
    return port;
  };
  for(const {from,to} of state.wires){
    const a=net(from),b=net(to);
    if(a!==b)parent.set(b,a);
    connected.add(from);connected.add(to);
  }
  const {gen,psu,scope,dmm,board}=state;
  const has=(...ports)=>ports.every(port=>connected.has(port));
  const reading={fault:null,dmm:null,scope:{ch1:null,ch2:null,dt:0,frequency:null},nodes:null};
  const meter=dmm.mode!=='OFF'&&has('dmm+','dmm-');
  const channels=[1,2].map(i=>has('ch'+i+'+','ch'+i+'-'));
  const generator=gen.on&&has('gen+','gen-');
  const supply=psu.on&&has('psu+','psu-');
  const activeGrounds=['gen-','ch1-','ch2-'].filter(p=>connected.has(p));
  if(new Set(activeGrounds.map(net)).size>1){
    reading.fault='示波器与发生器共用参考地，请检查地夹接点。';return reading;
  }
  if(supply&&net('psu+')===net('psu-')){
    reading.fault='电源正、负端已短接，请关闭输出并检查接线。';return reading;
  }
  if(generator&&net('gen+')===net('gen-')){
    reading.fault='发生器 MAIN 已短接，请检查信号端和地线。';return reading;
  }
  const names=['vcc','s','ui','b','c','e','out','gnd','bias','emitterJoin'];
  if(supply)names.push('psu+','psu-');
  if(generator)names.push('gen+','gen-');
  if(meter)names.push('dmm+','dmm-');
  for(const [i,enabled] of channels.entries())if(enabled)names.push('ch'+(i+1)+'+','ch'+(i+1)+'-');
  const ground=net('gnd'),indices=new Map([...new Set(names.map(net))].filter(n=>n!==ground).map((n,i)=>[n,i]));
  const at=n=>indices.get(net(n))??-1;
  const pair=(a,b,value)=>[at(a),at(b),value];
  const resistors=[pair('s','ui',values.rs),pair('vcc','bias',Math.max(.01,board.bias)),pair('bias','b',values.r1),
    pair('b','gnd',values.rb2),pair('vcc','c',board.rc),pair('e','emitterJoin',values.rf1),pair('emitterJoin','gnd',values.re1)];
  if(board.load!==null)resistors.push(pair('out','gnd',board.load));
  if(meter)resistors.push(pair('dmm+','dmm-',1e7));
  const capacitors=[pair('b','ui',values.c1),pair('c','out',values.c2),pair('emitterJoin','gnd',values.ce1)];
  for(const [i,enabled] of channels.entries())if(enabled){
    const ch='ch'+(i+1);
    resistors.push(pair(ch+'+',ch+'-',1e6));
    capacitors.push(pair(ch+'+',ch+'-',15e-12));
  }
  const n=indices.size,base=Array.from({length:n},(_,i)=>Float64Array.from({length:n},(_,j)=>i===j?1e-10:0));
  const [b,c,e]=['b','c','e'].map(at);
  const value=(v,i)=>i===-1?0:v[i];
  const delta=(v,a,b)=>value(v,a)-value(v,b);
  const inject=(rhs,a,b,current)=>{if(a>=0)rhs[a]+=current;if(b>=0)rhs[b]-=current;};
  function stamp(matrix,a,b,g){
    if(a>=0)matrix[a][a]+=g;
    if(b>=0)matrix[b][b]+=g;
    if(a>=0&&b>=0){matrix[a][b]-=g;matrix[b][a]-=g;}
  }
  for(const [a,b,r] of resistors)stamp(base,a,b,1/r);
  const sources=[];
  if(supply)sources.push([at('psu+'),at('psu-'),.04,()=>psu.voltage]);
  if(generator)sources.push([at('gen+'),at('gen-'),50,time=>{
    const phase=((time*gen.frequency)%1+1)%1;
    const cycle=gen.waveform==='square'?(phase<.5?1:-1):gen.waveform==='triangle'?
      1-4*Math.abs(phase-.5):gen.waveform==='ramp'?phase*2-1:Math.sin(phase*2*Math.PI);
    const ratio=gen.load==='50'?2:1;
    return ratio*(gen.offset+(time<0?0:cycle*gen.vpp*.5));
  }]);
  for(const [a,b,r] of sources)stamp(base,a,b,1/r);
  function point(previous,dt,time){
    const a0=base.map(row=>row.slice()),rhs0=new Float64Array(n);
    for(const [a,b,r,source] of sources)inject(rhs0,a,b,source(time)/r);
    if(dt)for(const [a,b,cap] of capacitors){
      const g=cap/dt;stamp(a0,a,b,g);inject(rhs0,a,b,g*delta(previous,a,b));
    }
    let guess=previous;
    for(let i=0;i<60;i++){
      const matrix=a0.map(row=>row.slice()),rhs=rhs0.slice();
      const vbe=delta(guess,b,e),vbc=delta(guess,b,c);
      const branch=(u,v,x,alpha,out)=>{
        const exp=Math.exp(Math.max(-40,Math.min(40,x/thermalVoltage)));
        const current=2.4e-14*(exp-1),g=2.4e-14*exp/thermalVoltage;
        stamp(matrix,u,v,g);
        inject(rhs,u,v,g*x-current);
        const from=out,to=v;
        if(from>=0){if(u>=0)matrix[from][u]+=alpha*g;if(v>=0)matrix[from][v]-=alpha*g;}
        if(to>=0){if(u>=0)matrix[to][u]-=alpha*g;if(v>=0)matrix[to][v]+=alpha*g;}
        inject(rhs,from,to,alpha*(g*x-current));
        // Transfer current replaces most of the junction current at the base.
        stamp(matrix,u,v,-alpha*g);
        inject(rhs,u,v,-alpha*(g*x-current));
      };
      branch(b,e,vbe,.992,c);
      branch(b,c,vbc,.48,e);
      const next=solveLinear(matrix,rhs);
      let jump=0;
      for(let j=0;j<n;j++)jump=Math.max(jump,Math.abs(next[j]-guess[j]));
      if(!Number.isFinite(jump))return null;
      if(jump<1e-7)return next;
      const nextVbe=delta(next,b,e),nextVbc=delta(next,b,c);
      const junctionJump=Math.max(0,nextVbe>.55?nextVbe-vbe:0,nextVbc>.55?nextVbc-vbc:0);
      const weight=junctionJump>.085?.085/junctionJump:1;
      guess=next.map((v,j)=>guess[j]+(v-guess[j])*weight);
    }
    return null;
  }
  let voltage=point(new Float64Array(n),0,-1);
  if(!voltage){reading.fault='电路未收敛，请检查接线和电源。';return reading;}
  reading.nodes=Object.fromEntries(['b','c','e','vcc'].map(k=>[k,value(voltage,at(k))]));
  if(meter)reading.dmm=delta(voltage,at('dmm+'),at('dmm-'));
  if(!channels.some(Boolean))return reading;
  const span=scope.time*10;
  const dt=span/plotSamples;
  const internal=Math.max(1,Math.ceil(dt*gen.frequency*80));
  const subSteps=Math.min(internal,9);
  const warm=generator?Math.min(1800,Math.ceil(Math.max(.012,7/gen.frequency)/dt)):0;
  const traces=channels.map(exists=>exists?[]:null);
  for(let i=-warm;i<=plotSamples+Math.min(330,Math.ceil(plotSamples*.3));i++){
    if(generator){
      for(let j=0;j<subSteps;j++){
        voltage=point(voltage,dt/subSteps,(i+j/subSteps)*dt+warm*dt);
        if(!voltage){reading.fault='当前接线下无法获得稳定波形。';return reading;}
      }
    }
    if(i>=0)for(const [j,trace] of traces.entries())if(trace){
      const ch='ch'+(j+1);
      trace.push(delta(voltage,at(ch+'+'),at(ch+'-')));
    }
  }
  const signal=traces[scope.source-1];
  let trigger=-1;
  if(signal){
    const mean=scope['coupling'+scope.source]==='AC'?signal.reduce((a,b)=>a+b,0)/signal.length:0;
    const level=scope.level+mean;
    for(let i=1;i<signal.length-plotSamples;i++){
      const rising=signal[i-1]<level&&signal[i]>=level;
      const falling=signal[i-1]>level&&signal[i]<=level;
      if(scope.edge==='rising'?rising:falling){trigger=i;break;}
    }
  }
  const start=Math.max(0,trigger);
  for(const [i,trace] of traces.entries()){
    if(!trace)continue;
    const y=trace.slice(start,start+plotSamples+1);
    if(scope['coupling'+(i+1)]==='AC'){
      const mean=y.reduce((a,b)=>a+b,0)/y.length;
      for(let j=0;j<y.length;j++)y[j]-=mean;
    }else if(scope['coupling'+(i+1)]==='GND')y.fill(0);
    const factor=scope['probe'+(i+1)];
    if(factor!==1)for(let j=0;j<y.length;j++)y[j]*=factor;
    reading.scope['ch'+(i+1)]=y;
    reading.scope['vpp'+(i+1)]=Math.max(...y)-Math.min(...y);
  }
  reading.scope.dt=dt;
  reading.scope.triggered=trigger>=0;
  reading.scope.frequency=generator&&Math.max(reading.scope.vpp1??0,reading.scope.vpp2??0)>.0002?gen.frequency:null;
  return reading;
}
