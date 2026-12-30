import {GENERATOR_RESISTANCE,generatorSamplesPerPeriod,generatorSource} from './generator-panel.js';
export const emptyReading=()=>({dmm:null,meter:null,powered:false,negativePowered:false,fault:null,notes:[],voltages:{},scope:{time:[],ch1:null,ch2:null,vpp1:null,vpp2:null}});

// DMM input/test circuit: voltage modes look like 10 MΩ to ground, while
// Ω/DIODE modes inject a compliance-limited test current instead of shunting
// the unknown with a 10 MΩ resistor.
export const DMM_TEST={diodeCurrent:1e-3,diodeCompliance:3,ohmCompliance:2,ohmDefaultRange:2e6};
export const DMM_VOLTAGE_SOCKET='dmmRed';
export const DMM_RED_SOCKETS=[DMM_VOLTAGE_SOCKET,'dmmMilliamp','dmmTwentyAmp'];
export function dmmHasVoltageSocket(state){
  return (state?.dmmSocket??DMM_VOLTAGE_SOCKET)===DMM_VOLTAGE_SOCKET;
}
export function dmmHasCourseInput(state){
  return dmmHasVoltageSocket(state)&&['V','mV','OHM','DIODE'].includes(state?.dmmMode??'V');
}
export function dmmTestConfig(state){
  if(!dmmHasCourseInput(state))return null;
  const mode=state?.dmmMode;
  if(mode==='DIODE')return {mode:'DIODE',current:DMM_TEST.diodeCurrent,compliance:DMM_TEST.diodeCompliance,range:null};
  if(mode==='OHM'){
    const raw=Number(state?.dmmRange),compliance=DMM_TEST.ohmCompliance;
    const range=Number.isFinite(raw)&&raw>0?raw:DMM_TEST.ohmDefaultRange;
    const current=Math.min(1e-3,Math.max(1e-8,compliance/range));
    return {mode:'OHM',current,compliance,range};
  }
  return null;
}
export function dmmUsesVoltageInput(state){
  const mode=state?.dmmMode;
  return dmmHasCourseInput(state)&&mode!=='OHM'&&mode!=='DIODE';
}
const aliases={
  '01':{SIG:'in',COM:'gnd'},
  '02':{VCC:'vcc',GND:'gnd',S:'in',Ui:'ui',B:'b',C:'c',E:'e',Uo:'out',EF:'ef'},
  '05':{VCC:'vcc',VEE:'vee',GND:'gnd',A:'in1',B:'in2'},
  '08':{VCC:'vcc',VEE:'vee',GND:'gnd',Ui1:'in1',Ui2:'in2',INV:'inv',NON:'non',OUT:'out'},
  '09':{VCC:'vcc',GND:'gnd',A:'netout',B:'netin',C:'out'}
};
function componentValue(value,kind){
  const v=String(value),n=parseFloat(v);
  if(/[µμu]/.test(v))return n*1e-6;
  if(/n[Ff]/.test(v))return n*1e-9;
  if(/p[Ff]/.test(v))return n*1e-12;
  if(/[kK]/.test(v))return n*1e3;
  if(kind==='res'&&/M/.test(v))return n*1e6;
  return n;
}

export function wienBridgeFrequency(elements,hasBridge){
  const branchValue=(id,type,nominal)=>{
    const branch=hasBridge&&elements.find(element=>element.id===id);
    if(!branch)return nominal;
    const sum=elements.filter(({type:kind,a,b})=>kind===type&&
      ((a===branch.a&&b===branch.b)||(a===branch.b&&b===branch.a)))
      .reduce((total,{value})=>total+(type==='R'?1/value:value),0);
    return type==='R'?1/sum:sum;
  };
  const r1=branchValue('kit_R1','R',16000),r2=branchValue('kit_R2','R',16000);
  const c1=branchValue('panel_C3','C',1e-8),c2=branchValue('panel_C4','C',1e-8);
  return 1/(2*Math.PI*Math.sqrt(r1*r2*c1*c2));
}

// Build electrical equivalence from physical socket wiring, including the separate
// ground domains of the bench and the case. No implicit supply on an IC socket.
export function caseNetwork(course,panel,kit,state,wires,settings,bindings=[]){
  const parent=new Map(), touched=new Set(), pair=new Map();
  const find=id=>{
    if(!id)return null;
    let root=id;
    while(parent.has(root))root=parent.get(root);
    if(id!==root)parent.set(id,root);
    return root;
  };
  function join(a,b){
    a=find(a);b=find(b);
    if(a&&b&&a!==b){if(b==='gnd')parent.set(a,b);else parent.set(b,a);}
  }
  for(const port of panel.ports)pair.set(port.id,'panel/'+(port.net||port.id));
  for(const port of kit.ports)pair.set(port.id,port.net||port.id);
  for(const [pin,net] of bindings)join(pair.get(pin),net);
  const socket=id=>find(pair.get(id)||id);
  // Internal wiring is part of the boxed circuit. Only player-installed
  // jumpers are sent to the visual patch renderer.
  for(const [a,b] of [...(kit.internalPatches??[]),...wires]){
    if(!pair.has(a)||!pair.has(b))throw new Error('未找到接线孔 '+a+' / '+b);
    touched.add(a);touched.add(b);join(pair.get(a),pair.get(b));
  }
  const dmmConnected=dmmHasCourseInput(state);
  const lead={};
  for(const [key,id] of Object.entries(state.leads)){
    const active=id&&(dmmConnected||key!=='dmmRed'&&key!=='dmmBlack');
    lead[key]=active?socket(id):null;
    if(active)touched.add(id);
  }
  let active=new Set([...touched].map(socket));
  const used=(...ids)=>ids.some(id=>active.has(socket(id)));
  const kitNode=id=>find(aliases[course]?.[id]||id);
  const elements=[],drivers={}, observed={};
  const add=(type,a,b,value,extras={})=>{if(a&&b&&a!==b)elements.push({type,a,b,value,...extras});};
  const common=socket('GND.1'),high=socket('PSU.5V');
  const reading=emptyReading();
  function fail(message){reading.fault??=message;}
  const expected=(a,b,p,n)=>!!a&&a===find(p)&&b===find(n);
  const builtInAnalogPower=course==='09'&&settings.power;
  reading.powered=builtInAnalogPower||!!(state.psuOn&&expected(lead.psuPlus,lead.psuMinus,'vcc','gnd'));
  reading.negativePowered=!!(state.negOn&&expected(lead.negMinus,lead.negCommon,'vee','gnd'));
  function driver(a,b,volts,label,dynamic){
    if(!a||!b)return;
    if(a===b){if(volts||dynamic)fail(label+' 输出短接');return;}
    let other=drivers[a];
    if(other&&other.ground===b&&(other.volts!==volts||dynamic||other.dynamic))fail(label+' 与其他输出发生冲突');
    drivers[a]={ground:b,volts,dynamic};
    // A finite output resistance avoids singular equations for equally driven lines.
    const internal='source/'+label;
    if(dynamic)elements.push({type:'VSIN',a:internal,b,...dynamic});
    else add('V',internal,b,volts);
    add('R',internal,a,dynamic&&label==='信号源'?GENERATOR_RESISTANCE:.1);
  }
  if(builtInAnalogPower)driver(find('vcc'),find('gnd'),12,'实验箱内置 +12V');
  if(state.psuOn)driver(lead.psuPlus,lead.psuMinus,+state.voltage,'正电源');
  if(state.negOn)driver(lead.negMinus,lead.negCommon,-state.negativeVoltage,'负电源');
  if(state.genOn)driver(lead.genTip,lead.genGnd,0,'信号源',generatorSource(state));
  if(new Set([lead.ch1Gnd,lead.ch2Gnd,lead.genGnd].filter(Boolean)).size>1)
    fail('信号源与示波器共地，地夹当前接在不同节点');
  if(settings.power){
    if(used('PSU.5V','P5.1','P5.2','P5.3','P5.4'))driver(high,common,5,'箱内 +5V');
    for(let i=1;i<=12;i++){
      const id='SW'+i+'.OUT';
      if(used(id))driver(socket(id),common,settings.switches[i-1]?5:0,'开关 '+i);
    }
    for(let i=1;i<=2;i++){
      for(const pin of ['Q','NQ']){
        const id='PULSE'+i+'.'+pin;
        if(used(id))driver(socket(id),common,(pin==='Q')===!!settings.pulse[i-1]?5:0,'P'+i+' '+pin);
      }
    }
    if(settings.clockHz>0&&used('CLK.OUT'))driver(socket('CLK.OUT'),common,2.5,'连续脉冲',{freq:settings.clockHz,wave:'square',amp:2.5,offset:2.5});
    // RBI (ripple blanking input), BI/RBO (open-collector blanking I/O)
    // and LT are active low. Iterate to propagate cascaded blanking lines.
    function low(id){
      const node=socket(id),d=drivers[node];
      return node===common||(d?.ground===common&&d.volts<=.8);
    }
    for(let pass=0;pass<2;pass++)for(const digit of ['DISP1','DISP5']){
      const out=digit+'.RBO';
      if(!pair.has(out)||!used(out)||drivers[socket(out)])continue;
      const zero=['A','B','C','D'].every(p=>(drivers[socket(digit+'.'+p)]?.volts||0)<2);
      if(!low(digit+'.LT')&&low(digit+'.RBI')&&zero&&socket(out)!==common)driver(socket(out),common,0,digit+' RBO');
    }
  }
  const positiveDigitalPins=panel.ports.filter(p=>/^(LED\d+\.IN|PROBE\.IN|ALARM\.(IN|RET)|AUX\.[AB]|DISP\d+\.)/.test(p.id));
  for(const p of positiveDigitalPins){
    if(used(p.id))observed[p.id]=socket(p.id);
  }
  observed.caseCommon=common;
  const isActive=(id)=>used(id+'.A',id+'.B',id+'.W');
  [1000,5100,5100,10000,10000].forEach((v,i)=>{
    const id='R'+(i+1);if(isActive(id))add('R',socket(id+'.A'),socket(id+'.B'),v,{id:'panel_'+id});
  });
  [1e-7,1e-7,1e-8,1e-8].forEach((v,i)=>{
    const id='C'+(i+1);if(isActive(id))add('C',socket(id+'.A'),socket(id+'.B'),v,{id:'panel_'+id});
  });
  [1000,10000,100000].forEach((v,i)=>{
    const id='POT'+(i+1);
    if(isActive(id)){
      const pos=settings.pots[i];
      add('R',socket(id+'.A'),socket(id+'.W'),Math.max(1,pos*v));
      add('R',socket(id+'.W'),socket(id+'.B'),Math.max(1,(1-pos)*v));
    }
  });
  // A 32.768 kHz watch crystal. Frequency-domain equivalent of the motional
  // RLC branch at the excitation frequency, in parallel with its shunt C.
  if(isActive('X1')){
    const omega=2*Math.PI*(used('CLK.OUT')?settings.clockHz:state.frequency);
    const cm=3.5e-15,lm=1/((2*Math.PI*32768)**2*cm),rm=35000;
    const reactance=omega*lm-1/(omega*cm),den=rm*rm+reactance*reactance;
    add('R',socket('X1.A'),socket('X1.B'),den/rm);
    add('C',socket('X1.A'),socket('X1.B'),Math.max(0,1.3e-12-reactance/(omega*den)));
  }
  for(const c of kit.components){
    const {ref,component_type:kind}=c;
    const [a,b,d]=c.terminals.split('|').map(kitNode);
    if(kind==='res')add('R',a,b,componentValue(c.value,kind),{id:'kit_'+ref});
    if(['film','can'].includes(kind))add('C',a,b,componentValue(c.value,kind),{id:'kit_'+ref});
    if(kind==='npn'||kind==='sample')elements.push({type:'Q',c:d,b,e:a});
    if(kind==='diode')add('D',a,b,0,{modelId:'diode4007'});
    if(kind==='removable_resistor'&&state.load<1e9)add('R',a,b,state.load);
    if(kind==='slide'&&state[ref])add('R',a,b,.04);
    if(kind==='toggle')add('R',b,state.tail==='current'?d:a,.04);
    if(kind==='knob'&&course==='05'){
      elements.push({type:'POT',a,b:d,w:b,value:100,pos:.5+.48*state.balance});
    }
    if(kind==='removable_link'&&state.loop)add('R',a,b,.04);
  }
  if(kit.chip&&settings.chip&&state.psuOn&&state.negOn&&
      socket('UQ.7')===lead.psuPlus&&socket('UQ.4')===lead.negMinus&&
      lead.psuMinus==='gnd'&&lead.negCommon==='gnd'){
    const potLow=socket('POT3.W')===socket('UQ.4');
    const polarity=socket('POT3.A')===socket('UQ.1')&&socket('POT3.B')===socket('UQ.5')?1:
      socket('POT3.B')===socket('UQ.1')&&socket('POT3.A')===socket('UQ.5')?-1:0;
    // Typical input offset, with the offset-null terminals and external trimmer.
    const offset=.001+((potLow&&polarity)?polarity*(settings.pots[2]-.5)*.03:0);
    elements.push({type:'OA',p:socket('UQ.3'),n:socket('UQ.2'),out:socket('UQ.6'),
      vcc:state.voltage,vee:-state.negativeVoltage,A:2e4,rin:2e6,vos:offset*2e4});
  }
  const oscHz=wienBridgeFrequency(elements,course==='09');
  const dmmTest=dmmTestConfig(state);
  const diodeTest=dmmTest?.mode==='DIODE'&&lead.dmmRed&&lead.dmmBlack;
  const resistanceTest=dmmTest?.mode==='OHM'&&lead.dmmRed&&lead.dmmBlack;
  if(diodeTest){
    if(reading.powered||reading.negativePowered||drivers[lead.dmmRed]||drivers[lead.dmmBlack])
      fail('二极管档测量前请断开被测电路电源');
    if(lead.dmmRed!==lead.dmmBlack)
      elements.push({type:'I',a:lead.dmmBlack,b:lead.dmmRed,value:dmmTest.current,compliance:dmmTest.compliance});
  }
  if(resistanceTest){
    if(reading.powered||reading.negativePowered||state.genOn)
      fail('电阻测量前请关闭电源和信号源');
    else if(lead.dmmRed!==lead.dmmBlack)
      elements.push({type:'I',a:lead.dmmBlack,b:lead.dmmRed,value:dmmTest.current,compliance:dmmTest.compliance});
  }
  if(lead.dmmRed&&lead.dmmBlack&&dmmUsesVoltageInput(state))add('R',lead.dmmRed,lead.dmmBlack,1e7);
  for(const p of ['ch1','ch2','meter']){
    if(lead[p+'Tip']&&lead[p+'Gnd']){
      add('R',lead[p+'Tip'],lead[p+'Gnd'],p==='meter'?1e6:1e7);
      if(p!=='meter')add('C',lead[p+'Tip'],lead[p+'Gnd'],15e-12);
    }
  }
  const directClock=Object.keys(observed).filter(k=>observed[k]===socket('CLK.OUT')&&used('CLK.OUT'));
  // An unused DIP pin attached only to the logic probe remains high impedance.
  const attached=new Set(elements.flatMap(e=>[e.a,e.b,e.c,e.e,e.n,e.p,e.out,e.w]).filter(Boolean));
  for(const [k,n] of Object.entries(observed)){
    if(k!=='caseCommon'&&n!==common&&!attached.has(n))delete observed[k];
  }
  const directLevels={}; // Used immediately on the main thread, even during a pulse.
  for(const [id,node] of Object.entries(observed)){
    if(id==='caseCommon')continue;
    if(node===common)directLevels[id]=0;
    else if(drivers[node]?.ground===common)directLevels[id]=drivers[node].volts;
  }
  const frequency=used('CLK.OUT')&&settings.power&&settings.clockHz>0?settings.clockHz:(state.frequency||1000);
  const oscillator=course==='09'&&socket('KIT.A')===socket('KIT.B')&&reading.powered&&!state.genOn;
  return {elements,lead,observed,reading,directClock,directLevels,frequency,diodeTest,resistanceTest,dmmTest,oscillator,
    oscHz,feedback:settings.pots[1],voltage:state.voltage,oscNodes:{out:kitNode('C'),netin:kitNode('B'),netout:kitNode('A')}};
}

export function solveCase(net,library){
  const {reading:r,lead:l,observed}=net;
  r.feedback=net.feedback;
  if(r.fault)return r;
  const ready=key=>l[key+'Tip']&&l[key+'Gnd'];
  const channels=['ch1','ch2','meter'];
  if(!((l.dmmRed&&l.dmmBlack)||channels.some(ready)||Object.keys(observed).length>1))return r;
  for(const e of net.elements)if(e.modelId)e.model=library.MODELS[e.modelId];
  const simulator=new library.Simulator({elements:net.elements});
  const dc=simulator.dc();if(!dc.ok){r.fault='电路未收敛，请检查电源及反馈连线';return r;}
  const dcAt=n=>simulator.vAt(dc.v,n);
  const ground=dcAt(observed.caseCommon);
  for(const [k,n] of Object.entries(observed))if(k!=='caseCommon')r.voltages[k]=dcAt(n)-ground;
  if(l.dmmRed&&l.dmmBlack){
    const raw=dcAt(l.dmmRed)-dcAt(l.dmmBlack);
    const test=net.dmmTest;
    r.dmm=raw;
    if(net.diodeTest){
      const limit=test?.compliance??3;
      if(raw>limit-.05||raw<-.1)r.dmm='OL';
    }
    if(net.resistanceTest){
      if(test?.mode==='OHM'){
        const ohms=Math.abs(raw)/test.current;
        const overCompliance=Math.abs(raw)>test.compliance-.05;
        const overRange=Number.isFinite(test.range)&&ohms>test.range*1.02;
        r.dmm=overCompliance||overRange?'OL':ohms;
      }else r.dmm=Math.abs(raw)/1e-6;
    }
  }
  if(!channels.some(ready))return r;
  let f=net.frequency;
  const genNodes=net.elements.some(e=>e.type==='VSIN')&&l.genTip&&l.genGnd?[l.genTip,l.genGnd]:[];
  const measuredNodes=channels.filter(ready).flatMap(k=>[l[k+'Tip'],l[k+'Gnd']]);
  const nodes=[...new Set([...measuredNodes,...genNodes,...(net.oscillator?[net.oscNodes.out]:[])])];
  let waves={},time=[];
  const periods=4,samples=generatorSamplesPerPeriod(net.elements);
  if(net.oscillator){
    // Start the transistor loop from a small capacitor disturbance, then read
    // its natural transient. This preserves the actual wired RC values and
    // transistor clipping instead of drawing a calibrated sine wave.
    f=net.oscHz;
    const kick=simulator.elements.find(e=>e.id==='panel_C3'||e.id==='panel_C4');
    const tr=simulator.transient({h:1/(f*64),tstop:Math.max(.12,80/f),nodes,dc,
      kick:kick?{id:kick.id,v:.02}:undefined});
    if(!tr.ok){r.fault='振荡器瞬态求解失败，请检查 A–B 反馈与阻容接线';return r;}
    const output=tr.waves[net.oscNodes.out];
    const tail=Math.floor(tr.t.length*.65);
    const detectedFrequency=frequencyFromWave(tr.t.subarray(tail),output?.subarray(tail));
    const ending=output?.subarray(Math.max(tail,output.length-256));
    const endingSpan=ending?.length?Math.max(...ending)-Math.min(...ending):0;
    r.oscillating=!!detectedFrequency&&endingSpan>.08;
    f=r.oscillating?detectedFrequency:net.oscHz;
    const samplesPerPeriod=64,periods=2,count=samplesPerPeriod*periods;
    const duration=periods/f,end=tr.t[tr.t.length-1];
    time=Array.from({length:count+1},(_,i)=>i*duration/count);
    for(const n of nodes){
      const source=tr.waves[n];if(!source)continue;
      waves[n]=time.map(t=>{
        const sourceTime=end-(duration-t);
        const index=Math.max(0,Math.min(source.length-1,(sourceTime-tr.t[0])/(tr.t[1]-tr.t[0])));
        const left=Math.floor(index),right=Math.min(source.length-1,left+1),fraction=index-left;
        return source[left]*(1-fraction)+source[right]*fraction;
      });
    }
    const waveform=waves[net.oscNodes.out];
    if(waveform?.length>2){
      const samplesPerPeriod=Math.floor((waveform.length-1)/2);
      const span=values=>Math.max(...values)-Math.min(...values);
      const first=waveform.slice(0,samplesPerPeriod),second=waveform.slice(samplesPerPeriod,samplesPerPeriod*2);
      const firstSpan=span(first),secondSpan=span(second);
      r.settling=r.oscillating&&firstSpan>0&&Math.abs(secondSpan-firstSpan)<=firstSpan*.08;
      const samples=second.slice(0,Math.min(128,second.length));
      const fundamental=order=>{
        let real=0,imaginary=0;
        for(let i=0;i<samples.length;i++){
          const angle=2*Math.PI*order*i/samples.length;
          real+=samples[i]*Math.cos(angle);imaginary+=samples[i]*Math.sin(angle);
        }
        return 2*Math.hypot(real,imaginary)/samples.length;
      };
      const firstHarmonic=fundamental(1);
      const distortion=firstHarmonic>1e-9?
        Math.sqrt([2,3,4,5,6,7,8].reduce((sum,order)=>sum+fundamental(order)**2,0))/firstHarmonic:null;
      r.distortion=distortion;
    }else r.settling=false;
  }else if(net.elements.some(e=>e.type==='VSIN')){
    const tr=simulator.transient({h:1/(f*samples),tstop:periods/f,nodes,dc});
    if(!tr.ok){r.fault='当前接线无法取得稳定波形';return r;}
    const offset=Math.max(0,tr.t.length-2*samples-1);
    time=Array.from(tr.t.slice(offset),t=>t-tr.t[offset]);
    for(const n of nodes)if(tr.waves[n])waves[n]=tr.waves[n].subarray(offset);
  }else{
    time=[0,1/f,2/f];
    for(const n of nodes)waves[n]=time.map(()=>dcAt(n));
  }
  const diff=k=>ready(k)?time.map((_,i)=>(waves[l[k+'Tip']]?.[i]||0)-(waves[l[k+'Gnd']]?.[i]||0)):null;
  const span=arr=>arr?Math.max(...arr)-Math.min(...arr):null;
  const rmsWave=arr=>{
    if(!arr||arr.length<2)return null;
    const values=arr.slice(0,-1),mean=values.reduce((sum,value)=>sum+value,0)/values.length;
    return Math.sqrt(values.reduce((sum,value)=>sum+(value-mean)**2,0)/values.length);
  };
  if(genNodes.length===2&&waves[l.genTip]){
    const input=waves[l.genTip].map((value,index)=>value-(waves[l.genGnd]?.[index]??0));
    const inputRms=rmsWave(input);
    if(Number.isFinite(inputRms))r.inputRms=inputRms;
  }
  const ch1=diff('ch1'),ch2=diff('ch2');r.scope={time,ch1,ch2,vpp1:span(ch1),vpp2:span(ch2),frequency:f};
  const meter=diff('meter');
  if(meter){
    const values=meter.slice(0,-1),mean=values.reduce((a,b)=>a+b,0)/values.length;
    r.meter=Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/values.length);
  }
  return r;
}

function frequencyFromWave(time,values){
  if(!time?.length||!values?.length)return null;
  const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
  let previous=values[0]-mean,crossings=0,first=null,last=null;
  for(let i=1;i<values.length;i++){
    const current=values[i]-mean;
    if(previous<=0&&current>0){
      const fraction=previous/(previous-current);
      const crossing=time[i-1]+fraction*(time[i]-time[i-1]);
      if(first===null)first=crossing;
      last=crossing;crossings++;
    }
    previous=current;
  }
  if(crossings<2||last<=first)return null;
  return (crossings-1)/(last-first);
}

