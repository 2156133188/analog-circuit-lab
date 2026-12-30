import {parseReportNumber} from './report-number.js';
import {METER_RANGES as meterRanges} from './compare/schema.js?v=ui-29';

export const lab01Specs=[
  {hz:1000,vpp:2.263,amplitude:.8,unit:'Vrms'},
  {hz:100,vpp:.566,amplitude:.2,unit:'Vrms'},
  {hz:10000,amplitude:1,unit:'Vpp'},
  {hz:50000,amplitude:3,unit:'Vpp'}
].map(({hz,amplitude,unit,vpp=amplitude})=>({
  hz,vpp,amplitude,unit,amplitudeLabel:`${amplitude} ${unit}`,
  setting:`${hz>=1000?hz/1000+' kHz':hz+' Hz'} · ${amplitude.toFixed(3)} ${unit}`
}));
export const lab01Samples=[['A','B'],['1','2'],['1','3'],['2','3']];
const signalColumns=['实测频率 Hz','周期 μs','CH1 Vpp','CH1 Vrms','毫伏表量程 V','毫伏表读数 V'];
export const guidedTables=[
  ['信号测量',['设定频率 Hz',...signalColumns],lab01Specs.map(spec=>String(spec.hz))],
  ['器件测量',['表笔组合','按顺序 V / OL','交换表笔 V / OL'],lab01Samples.map(pair=>pair.join(' / '))]
];
export const lab01Wiring=[
  ['genTip','信号源探头','KIT.SIG'],
  ['genGnd','信号源地夹','GND.1'],
  ['ch1Tip','CH1 探头','SIGNAL.CH1'],
  ['ch1Gnd','CH1 地夹','GND.2'],
  ['meterTip','毫伏表测量夹','SIGNAL.METER'],
  ['meterGnd','毫伏表地夹','GND.3']
];
const near=(a,b,tolerance)=>Number.isFinite(a)&&Math.abs(a-b)<=tolerance;
const filled=(values,page,row,count)=>Array.from({length:count},(_,i)=>values[page+'/'+row+'/'+(i+1)]).every(Boolean);
const ans=(page,row,column)=>page+'/'+row+'/'+column;

export function getLab01Step({state,result,held,values,captures,taken,submitted,equivalent,terminal,portLabel}){
  const port=id=>({type:'port',id,station:'board'});
  const lead=id=>({type:'lead',id});
  const control=(id,station)=>({type:'control',id,station});
  const display=station=>({type:'display',station});
  const report=(page,row,column)=>({type:'report',page,row,column,station:'record'});
  const stage=(phase,id,title,text,anchor,more={})=>({phase,id,title,text,anchor,...more});
  if(!taken)return stage(1,'task','领取实验任务','打开讲义，看看今天要测什么。',{type:'task',station:'task'},{action:'task'});
  if(submitted)return stage(5,'done','实验已交卷','报告已经保存。你可以回看核对结果。',{type:'report',station:'record'},{action:'result'});
  function connect(phase,id,instrument,portId,label){
    const current=state.leads[id];
    const valid=phase===4?current===portId:!!current&&equivalent(current,portId);
    if(valid)return null;
    const inHand=held===id;
    const wrong=current&&!inHand;
    const reference=phase===4?'器件两端要实接，换向时对调两支表笔。':'几个仪表测同一信号时要并联，信号端接同一电气节点，地夹接公共地。';
    return stage(phase,'wire:'+id+':'+portId+(inHand?':held':''),(phase===4?'器件测量 · ':'并联接线 · ')+instrument,
      inHand?'这边，接到 '+label+'。':wrong?instrument+' 接在 '+portLabel(current)+'。把它移到 '+label+'。':'拿起'+instrument+'，接到 '+label+'。',
      inHand?port(portId):{...lead(id),station:wrong?'board':'home'},{expected:{lead:id,port:portId,physical:phase===4},detail:reference,wrong:!!wrong,aim:inHand,portName:label,
      automation:{type:'lead',id,port:portId}});
  }
  const incompleteSignal=lab01Specs.findIndex((_,row)=>!captures['signal:'+row]||!filled(values,0,row,6));
  if(incompleteSignal>=0){
    const row=incompleteSignal,spec=lab01Specs[row],signalKey='signal:'+row;
    const signal=(...args)=>({...stage(...args),signalRow:row});
    if(captures[signalKey])return signal(3,'record:'+row,'记录 '+spec.setting,'把这组实测数据填入记录表的对应行。',report(0,row,Array.from({length:6},(_,col)=>col+1).find(col=>!values[ans(0,row,col)])),{action:'report',subtle:row>0,secondary:display('scope')});
    const missing=lab01Wiring.map(([id,name,pin])=>connect(2,id,name,terminal(pin),portLabel(terminal(pin)))).filter(Boolean);
    const next=missing.find(step=>step.id.startsWith('wire:'+held+':'))??missing[0];
    if(next)return next;
    const shared=[state.leads.ch1Tip,state.leads.meterTip];
    const disconnected=shared.find(pin=>!equivalent(state.leads.genTip,pin));
    if(disconnected)return signal(2,'bridge','恢复并联跳线','在蓝箱上把 '+portLabel(state.leads.genTip)+' 和 '+portLabel(disconnected)+' 用跳线接通。',port(disconnected),{alert:true});
    if(result?.fault)return signal(2,'fault','检查信号接线',result.fault,control('genOn','gen'),{alert:true});
    if(state.waveform!=='sine')return signal(3,'sine','设置正弦波','用 FUNC 切到正弦波。',control('waveform','gen'),{automation:{type:'setting',key:'waveform',value:'sine'}});
    if(!near(state.frequency,spec.hz,spec.hz*.002))return signal(3,'freq:'+row,'设置 '+spec.setting,'按 FREQ 输入 '+spec.hz+' Hz，再按 Hz/Vpp 确认。',control('genFreq','gen'),{subtle:row>0,automation:{type:'setting',key:'frequency',value:spec.hz}});
    if(!near(state.vpp,spec.vpp,.006))return signal(3,'vpp:'+row,'设置 '+spec.setting,
      '按 AMPL 输入 '+spec.amplitude.toFixed(3)+'，按 '+(spec.unit==='Vrms'?'kHz/Vrms':'Hz/Vpp')+' 确认。',
      control('vpp','gen'),{subtle:row>0,automation:{type:'setting',key:'vpp',value:spec.vpp}});
    if(!state.genOn)return signal(3,'output','打开 MAIN 输出','按 OUTPUT，打开主输出。',control('genOn','gen'),{automation:{type:'setting',key:'genOn',value:true}});
    if(!state.ch1On)return signal(3,'channel','打开示波器 CH1','按黄色 CH 1，显示输入波形。',control('ch1','scope'),{automation:{type:'setting',key:'ch1On',value:true}});
    if(!state.scopeRunning)return signal(3,'run','恢复采集','按 RUN/STOP，让示波器采集当前信号。',control('run','scope'),{automation:{type:'setting',key:'scopeRunning',value:true}});
    const scope=result?.scope;
    if(!scope?.ch1?.length||!near(scope.frequency,spec.hz,spec.hz*.01)||!(scope.vpp1>0))
      return signal(3,'settle','等待波形','等当前接线和设置的读数稳定。',display('scope'),{waiting:true,subtle:true});
    const divs=scope.vpp1/state.scale1,cycles=scope.frequency*state.timebase*10;
    const max=Math.max(...scope.ch1)/state.scale1+(state.pos1||0);
    const min=Math.min(...scope.ch1)/state.scale1+(state.pos1||0);
    if(divs<1.8||divs>7.6||cycles<.9||cycles>6||max>4||min< -4)
      return signal(3,'autoset','把波形调到可读','按 AUTOSET，或自己调 VOLTS/DIV 和时基，让一个以上的周期完整显示。',control('auto','scope'),{automation:{type:'device',key:'auto'}});
    const meterRange=meterRanges[state.meterRange],meter=result.meter;
    if(!Number.isFinite(meter)||meter<=0)return signal(3,'meter-wait','等待毫伏表读数','确认毫伏表的信号端和地夹都已接好。',control('meterRange','millivolt'),{waiting:true,subtle:true});
    if(meter>meterRange||meter/meterRange<.19){
      const target=meterRanges.findIndex(range=>meter<=range&&meter/range>=.19);
      return signal(3,'range','选择毫伏表量程','转动量程旋钮，让指针落在便于读数的位置。',control('meterRange','millivolt'),
        {automation:{type:'setting',key:'meterRange',value:target<0?meterRanges.length-1:target}});
    }
    const samples=scope.ch1.slice(0,-1);
    const rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
    return signal(3,'measure:'+row,'读取 '+spec.setting,'从 CH1 读取频率、周期、峰峰值和有效值，再读毫伏表。',display('scope'),
      {action:'capture',subtle:row>0,secondary:control('meterRange','millivolt'),page:0,row,key:signalKey,reading:[scope.frequency,1e6/scope.frequency,scope.vpp1,rms,meterRange,meter]});
  }
  if(state.genOn)return stage(4,'output-off','关闭信号源输出','测器件前，按 OUTPUT 关掉 MAIN 输出。',control('genOn','gen'),{alert:true,automation:{type:'setting',key:'genOn',value:false}});
  const sampleRows=lab01Samples.length;
  for(let row=0;row<sampleRows;row++){
    for(let col=1;col<=2;col++){
      const key='device:'+row+':'+col;
      const sample=(...args)=>({...stage(...args),sample:[row,col]});
      if(captures[key]){
        if(row>0)continue;
        if(values[ans(1,row,col)])continue;
        return sample(4,'record:'+key,'记录器件读数','把万用表显示的数值或 OL 写到这一格。',report(1,row,col),{action:'report',subtle:row>0,secondary:display('dmm')});
      }
      if(state.dmmMode!=='DIODE')return sample(4,'diode-mode','切换到二极管档','拖动或点击量程旋钮，让小三角指向左上方的二极管符号。',control('dmmMode','dmm'),
        {completion:'屏幕显示 DIODE 后自动推进',automation:{type:'setting',key:'dmmMode',value:'DIODE'}});
      if(state.dmmHold||state.dmmRelativeOn)return sample(4,'dmm-live','读即时测量值','关掉 HOLD／REL，再记录万用表的即时读数。',control(state.dmmHold?'dmmHold':'dmmRel','dmm'),
        {automation:{type:'setting',key:state.dmmHold?'dmmHold':'dmmRelativeOn',value:false}});
      const [a,b]=col===1?lab01Samples[row]:[...lab01Samples[row]].reverse();
      const red=terminal('KIT.'+a),black=terminal('KIT.'+b);
      const leads=[['dmmRed','红表笔',red,portLabel(red)],['dmmBlack','黑表笔',black,portLabel(black)]];
      const next=leads.map(args=>connect(4,...args)).filter(Boolean);
      if(next.length)return {...(next.find(step=>step.id.startsWith('wire:'+held+':'))??next[0]),sample:[row,col]};
      if(result?.fault)return sample(4,'device-fault','检查器件接线',result.fault,display('dmm'),{alert:true});
      const value=result?.dmm;
      if(value!=='OL'&&!Number.isFinite(value))return sample(4,'device-wait','等待万用表读数','保持表笔接触两个端点，等读数出现。',display('dmm'),{waiting:true,subtle:true});
      return sample(4,key,(row===0?'二极管':'三极管')+' · 红 '+portLabel(red)+'／黑 '+portLabel(black),row===0?'读取万用表。显示 OL 时，在报告里填写 OL。':'读取万用表，对比不同表笔组合，按讲义判断三极管各引脚。',
        display('dmm'),{page:1,row,column:col,key,reading:[value],action:'capture',subtle:row>0});
    }
  }
  if(!values[ans(1,0,3)])return stage(4,'diode-polarity','判断二极管极性','根据两次读数，在记录表中判断 A／B 极性。',report(1,0,3),{action:'report',sample:[0,2]});
  const nextField=[1,2,3,4,5].find(col=>!values[ans(1,1,col)]);
  if(nextField)return stage(4,'transistor-result','记录三极管判定','按讲义填写基极、集电极、发射极、类型和材料。',report(1,1,nextField),{action:'report',sample:[3,2]});
  return stage(5,'submit','检查并提交','核对报告里的读数，确认后提交。',{type:'report',station:'record'},{action:'submit'});
}

export function reference01(key,{scope,dmm,meter},state){
  if(key.startsWith('device:'))return [dmm];
  if(key==='intro:scope')return [scope.frequency,scope.vpp1];
  const samples=scope.ch1.slice(0,-1);
  const rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
  return [scope.frequency,1e6/scope.frequency,scope.vpp1,rms,meterRanges[state.meterRange],meter];
}

export function scoreLab01(captures,values){
  const errors=[];
  let correct=0,total=0;
  const units=['Hz','μs','V','V','V','V'];
  function check(page,row,col,expected,tolerance){
    total++;
    const actual=values[ans(page,row,col)];
    const matches=expected==='OL'
      ?typeof actual==='string'&&actual.trim().toUpperCase()==='OL'
      :near(parseReportNumber(actual,page===0?units[col-1]:'V'),expected,tolerance);
    if(matches)correct++;
    else errors.push({page,row,col,label:guidedTables[page][2][row]+' · '+guidedTables[page][1][col]});
  }
  lab01Specs.forEach((_,row)=>captures['signal:'+row]?.forEach((value,i)=>{
    check(0,row,i+1,value,i===4?.001:Math.max(.006,Math.abs(value)*(i===5?.10:.05)));
  }));
  [1,2].forEach(col=>{
    const row=0;
    const value=captures['device:'+row+':'+col]?.[0];
    if(value!==undefined)check(1,row,col,value,.06);
  });
  return {score:total?Math.round(correct/total*100):0,correct,total,errors};
}

