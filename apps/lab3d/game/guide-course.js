import {createAnalogCourseGuide,patchCue} from './analog-course-guide.js';
import {formatReportResistance,formatReportValue,roundReportNumber as formatReading} from './report-number.js';

import {RC_SUBSTITUTIONS,SWEEP_FREQUENCIES as reportSweepFrequencies,sweepOutputRms} from './compare/schema.js?v=ui-29';
const handoutSweepFrequencies=[200,500,800,900,950,1000,1050,1100,1200,2000];
const sweepFrequencies=[...new Set([...handoutSweepFrequencies,...reportSweepFrequencies])].sort((a,b)=>a-b);
export const substitutionResistors={
  parts:[['KIT.Ra','KIT.Rb'],['KIT.Ra2','KIT.Rb2']],
  branches:[['KIT.C','KIT.SER'],['KIT.A','KIT.GND']],
};
export const substitutionCapacitors={
  parts:[['KIT.Ca','KIT.Cb'],['KIT.Ca2','KIT.Cb2']],
  branches:[['C3.A','C3.B'],['C4.A','C4.B']],
};
const substitutionInstructions={
  rr:'将两颗 100 kΩ 电阻分别并到 R₁ 和 R₂。',
  rrc:'保留两颗并联电阻，将两颗 0.01 μF 电容分别并到 C₁ 和 C₂。',
  cc:'拆下两颗并联电阻，保留两颗并联电容。',
};

const courseSteps={
  '02':[
    ['测静态工作点','按讲义接入电源，用万用表测 B、C、E 三点，调节 RP1。','dmm'],
    ['测电压放大倍数','给电路接入正弦信号，用示波器比较输入和输出的幅度与相位。','scope'],
    ['比较电阻与负载','按表 2-3 切换集电极电阻和负载，比较各组增益。','board'],
    ['测输入和输出电阻','照图 2-4 比较串入电阻、有载和空载时的测量值。','scope'],
    ['观察输出失真','调整静态工作点，观察输出波形变化，保留表 2-5 所需的数据。','scope']
  ],
  '05':[
    ['调零并测静态工作点','按图 5-1 接好两路电源，将输入短接到地，调零并测量静态工作点。','dmm'],
    ['测差模增益','按讲义接入差模信号，比较两个输出的幅度与相位。','scope'],
    ['测共模增益','把两路输入接到同一信号，测输出并记录。','board'],
    ['比较恒流源配置','切换到恒流源，再测差模、共模增益并比较共模抑制比。','board']
  ],
  '08':[
    ['安装运放并接电源','先关电源，按图 8-1 核对缺口、引脚和电源极性，再安装 μA741。','board'],
    ['测反相和同相比例运算','照图 8-2 和 8-4 搭接，调零后测量各输入和输出电压。','board'],
    ['测加法和减法','按图 8-3、图 8-5 分别搭接，对照表 8-3 和表 8-4 记录。','board'],
    ['观察积分波形','按图 8-6 搭接，用示波器比较输入和输出的波形与相位。','scope']
  ]
};

const clip=(value,low,high)=>Math.max(low,Math.min(high,value));
const readingRms=values=>{
  if(!(values?.length>1))return null;
  const samples=values.slice(0,-1);
  const mean=samples.reduce((sum,value)=>sum+value,0)/samples.length;
  return Math.sqrt(samples.reduce((sum,value)=>sum+(value-mean)**2,0)/samples.length);
};
const filled=(values,page,field)=>{
  const value=values?.[page+':'+field];
  return Array.isArray(value)?value.length>0:typeof value==='string'&&value.trim().length>0;
};
const numberFromReport=(values,page,field)=>{
  const raw=String(values?.[page+':'+field]??'').trim().replaceAll(',','');
  const match=raw.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(kHz|MHz|Hz|mV|Vpp|Vrms|V|kΩ|Ω)?$/i);
  if(!match)return null;
  const value=Number(match[1]);
  const unit=(match[2]??'').toLowerCase();
  const scale=unit==='khz'||unit==='kω'?1000:unit==='mhz'?1e6:unit==='mv'?.001:1;
  return Number.isFinite(value)?value*scale:null;
};

const recordField=(page,field,value)=>({page,field,value:formatReportValue(value)});
const acLeads=['genTip','genGnd','ch1Tip','ch1Gnd','ch2Tip','ch2Gnd'];
const leadNames={genTip:'发生器信号线',genGnd:'发生器地线',ch1Tip:'CH1 探头',ch1Gnd:'CH1 地夹',
  ch2Tip:'CH2 探头',ch2Gnd:'CH2 地夹',psuPlus:'电源正端',psuMinus:'电源回路',dmmRed:'万用表红表笔',dmmBlack:'万用表黑表笔'};
// 发生器/示波器探头聚焦到面板时会落到画面外，停在桌前总览才看得见；
// 万用表表笔默认停在表旁，聚焦万用表即可看到（被放到台面别处时由找位置回退到总览）。
const leadStation=id=>id.startsWith('dmm')?'dmm':'home';
const diagramNames={'KIT.C':'C（输出）','KIT.GND':'D（公共地）','KIT.A':'A','KIT.B':'B','KIT.VCC':'+UCC（+12 V）',
  'KIT.B1':'V₁ 基极 B₁','KIT.C1':'V₁ 集电极 C₁','KIT.E1':'V₁ 发射极 E₁',
  'KIT.B2':'V₂ 基极 B₂','KIT.C2':'V₂ 集电极 C₂','KIT.E2':'V₂ 发射极 E₂'};
export const staticNodes=['B1','C1','E1','B2','C2','E2'];
const groundingSockets={genGnd:'GND.2',ch1Gnd:'GND.3',ch2Gnd:'GND.4'};

function experiment09Steps(data={}){
  const {state={},result,values={},captures={},taken,held,equivalent=(a,b)=>a===b,terminal=id=>id,
    portLabel=id=>id,submitted}=data;
  const leads=state.leads??{};
  const scope=result?.scope;
  // Keep the setup checks steady across repeated samples. Only the live
  // channels below can supply values for a capture or report.
  const setup=data.rawResult?.scope??scope;
  const control=(id,station)=>({type:'control',id,station});
  const display=station=>({type:'display',station});
  const steps=[];
  let phase=1;
  let finished=false, diagramStage='sweep';
  function add(id,title,text,anchor,complete,extra={}){
    steps.push({phase,id,title,text,anchor,complete:finished||complete,diagramStage,...extra});
  }
  function set(id,title,text,station,key,value,controlId=key,tolerance=0){
    const matches=typeof value==='number'?Math.abs(state[key]-value)<=tolerance:state[key]===value;
    add(id,title,text,control(controlId,station),matches,{automation:{type:'setting',key,value}});
  }
  function casePower(id,title,text,enabled){
    if(enabled)patch(id+':rail','SUP.+12','KIT.VCC',true,'接通箱内 +12 V',
      '用一根跳线把直流稳压电源的 +12 V 连到振荡区标有 +UCC 的插孔。');
    add(id,title,text,control('case:POWER','board'),data.casePower===enabled,
      {automation:{type:'casePower',enabled}});
  }
  function wire(id,leadId,target,context=''){
    const portId=target&&terminal(target==='KIT.GND'?(groundingSockets[leadId]??target):target);
    const label=target&&(diagramNames[target]??portLabel(portId)??target);
    const name=leadNames[leadId];
    const where=leadStation(leadId);
    const current=leads[leadId]||null;
    // 已接在箱上的表笔/探头要点在箱面拔起或换位，不能把镜头带到仪器面板上。
    const anchor=target&&held===leadId?{type:'port',id:portId,station:'board'}:
      current?{type:'lead',id:leadId,station:'board'}:{type:'lead',id:leadId,station:where};
    const title=target?name+'接 '+label:'拔下'+name;
    const text=target?'把'+name+'接到箱面振荡器区的 '+label+'。'+context:'从蓝箱断开'+name+'。'+context;
    const matches=current===(portId||null)||(target==='KIT.GND'&&current&&equivalent(current,portId));
    add(id,title,text,anchor,matches,{automation:{type:'lead',id:leadId,port:portId||null},
      expected:target?{lead:leadId,port:portId,physical:true}:null,aim:held===leadId&&!!target,portName:label});
  }
  function patch(id,a,b,connected,title,text,ends){
    const first=terminal(a),second=terminal(b);
    const {anchor,text:instruction,...cue}=patchCue(first,second,connected,data.patchOrigin,portLabel,text);
    const linked=connected||!data.patchConnected?equivalent(first,second):data.patchConnected(first,second);
    add(id,title,instruction,anchor,linked===connected,
      {automation:{type:'patch',a:first,b:second,connected},...cue,detail:ends??(!connected?text:undefined)});
  }
  function scopeReady(prefix,ch2=false){
    set(prefix+'-ch1','显示示波器 CH1','打开 CH1，观察当前测量信号。','scope','ch1On',true,'ch1');
    if(ch2)set(prefix+'-ch2','显示示波器 CH2','打开 CH2，观察第二路测量信号。','scope','ch2On',true,'ch2');
    set(prefix+'-run','运行示波器采集','按 RUN/STOP 恢复波形采集。','scope','scopeRunning',true,'run');
  }
  function scopeScale(id,dual=false,needCycles=false){
    const channels=dual?[1,2]:[1];
    const waveformReady=scope?.frequency>0&&channels.every(channel=>scope['vpp'+channel]>0&&setup['vpp'+channel]>=.01);
    if(!waveformReady&&data.state)return;
    const periods=setup?.frequency*state.timebase*10;
    const inRange=!needCycles&&periods>=.8&&periods<=5&&channels.every(channel=>{
      const divisions=setup['vpp'+channel]/state['scale'+channel];
      return divisions>=.8&&divisions<=7.2;
    });
    add(id,'将波形调到可读','按 AUTO SET，或手动调节垂直档位与时基，让波形完整显示。',control('auto','scope'),inRange,
      {automation:{type:'device',key:'auto'}});
  }
  function read(id,title,text,station,key,reading,record=[],detail){
    const valid=reading?.length>0&&reading.every(Number.isFinite)&&!result?.fault;
    let live='';
    if(valid&&key.startsWith('sweep:')){
      live='当前 '+formatReading(reading[0])+' Hz · CH1 输入 '+formatReading(reading[1])+' Vrms · '+
        'CH2 输出 '+formatReading(reading[2])+' Vrms · 相位差 '+formatReading(reading[3])+'°。';
    }else if(valid&&(key==='oscillator'||key.startsWith('sub:')||key==='feedbackReference')){
      live='当前振荡频率 '+formatReading(reading[0])+' Hz · 输出幅值 Uₒ '+formatReading(reading[1])+' V（Vpp/2）。';
    }else if(valid&&key.startsWith('static:')){
      const label=key.includes('BE')?'UBEQ':'直流电压';
      live=label+' 实测 '+formatReading(reading[0])+' V。';
    }else if(valid&&key==='feedbackInput'){
      live='Ui 实测幅值 '+formatReading(reading[0])+' V · Uo 实测幅值 '+formatReading(reading[1])+' V（均为 Vpp/2）。';
    }else if(valid&&key==='feedbackUf'){
      live='Uf 实测幅值 '+formatReading(reading[0])+' V（Vpp/2）。';
    }else if(valid&&key==='feedbackResistance'){
      live='万用表实测 RF + RP = '+formatReading(reading[0])+' Ω。';
    }
    const message=valid?text+(live?' '+live:''):!data.state?text:result?.fault??'等待当前仪器取得有效读数。';
    add(id,title,message,display(station),captures[key]!==undefined,
      {action:valid?'capture':undefined,key,reading,record,detail,waiting:!valid,alert:!!result?.fault});
  }
  function report(page,field,title,text,record){
    const entry=record?.find(item=>item.page===page&&item.field===field);
    add('report:'+page+':'+field,title,text,{type:'report',station:'record',page,field},filled(values,page,field),
      {action:'report',record:entry?.value!=null&&entry.value!==''?[entry]:[]});
  }
  function adjustRp(prefix,title,text){
    const steady=result?.oscillating&&result?.settling&&result.scope?.vpp1>0&&
      (!Number.isFinite(result.distortion)||result.distortion<=.12);
    const solved=Number.isFinite(result?.feedback)&&result.powered&&!!result.scope?.ch1?.length;
    const direction=result?.oscillating?1:-1;
    add(prefix,title,text,control('case:POT2','board'),steady,{
      automation:solved?{type:'adjust',key:'case:POT2',direction}:undefined,
      waiting:!solved&&!result?.fault
    });
  }
  function sourceDisconnected(prefix){
    set(prefix+'-gen-off','关闭函数发生器输出','关闭 MAIN 输出后再拆线。','gen','genOn',false);
    for(const leadId of acLeads)wire(prefix+'-unplug:'+leadId,leadId,null);
  }
  function supply(prefix){
    casePower(prefix+'-power','打开蓝箱电源','开启实验箱电源开关，使用箱内 +12 V 电源。',true);
  }
  function scopeOutput(prefix){
    wire(prefix+'-output-tip','ch1Tip','KIT.C','观察振荡输出。');
    wire(prefix+'-output-ground','ch1Gnd','KIT.GND');
    scopeReady(prefix);
  }
  const linked=(a,b)=>equivalent(terminal(a),terminal(b));
  const patched=(a,b)=>data.patchConnected?data.patchConnected(terminal(a),terminal(b)):linked(a,b);
  function connectBank({parts,branches}){
    const matches=pairs=>pairs.filter(([a,b])=>linked(a,b)).length;
    const assign=order=>order.flatMap((branchIndex,i)=>{
      const [a,b]=parts[i], [x,y]=branches[branchIndex];
      const forward=[[a,x],[b,y]], reverse=[[a,y],[b,x]];
      return matches(reverse)>matches(forward)?reverse:forward;
    });
    const forward=assign([0,1]), swapped=assign([1,0]);
    return matches(swapped)>matches(forward)?swapped:forward;
  }
  function disconnectBank({parts,branches}){
    return parts.flatMap((part,i)=>part.flatMap((a,j)=>{
      const connections=branches.flat().filter(b=>patched(a,b));
      return (connections.length?connections:[branches[i][j]]).map(b=>[a,b]);
    }));
  }
  function substitutionWires(id,title,instruction,connect,disconnect){
    const changeNeeded=connect.some(([a,b])=>!linked(a,b))||disconnect.some(([a,b])=>patched(a,b));
    add('sub-power-off:'+id,'关电后改变阻容',instruction,control('case:POWER','board'),
      !changeNeeded||data.casePower===false,{automation:{type:'casePower',enabled:false}});
    for(const [connected,pairs] of [[false,disconnect],[true,connect]]){
      const seen=new Set();
      for(const [a,b] of pairs){
        const pair=portLabel(terminal(a))+' ↔ '+portLabel(terminal(b));
        const action=connected?'接上 ':'拆下 ';
        const stepId='sub-wire:'+id+':'+a+(seen.has(a)?':'+b:'');
        seen.add(a);
        patch(stepId,a,b,connected,title+'：'+action+pair,instruction);
      }
    }
  }

  add('task','打开实验讲义',
    '阅读项目实验讲义，在箱面 RC 串并联选频网络振荡器区核对 A、B、C 和公共地。',
    {type:'task',station:'task'},taken,{action:'task'});

  phase=2;
  finished=sweepFrequencies.every(hz=>captures['sweep:'+hz]!==undefined);
  casePower('sweep-power','关闭蓝箱电源','测试 RC 选频网络前关闭实验箱电源。',false);
  patch('sweep-open-loop','KIT.A','KIT.B',false,'确认 A、B 断开','选频网络单独测试，A、B 保持断开。');
  for(const [id,target] of [['genTip','KIT.C'],['genGnd','KIT.GND'],['ch1Tip','KIT.C'],['ch1Gnd','KIT.GND'],['ch2Tip','KIT.A'],['ch2Gnd','KIT.GND']])
    wire('sweep-wire:'+id,id,target);
  set('sweep-sine','选择正弦波','函数发生器选择正弦波。','gen','waveform','sine');
  finished=finished||!!state.genOn||!!captures['sweep:200'];
  set('sweep-amplitude','将输入设为 3 Vrms','正弦波的 3.00 Vrms 对应约 8.49 Vpp；以 CH1 的实测有效值确认。','gen','vpp',6*Math.SQRT2,'vpp',.15);
  for(const freq of sweepFrequencies){
    const done=captures['sweep:'+freq]!==undefined;
    finished=done;
    const reportIndex=reportSweepFrequencies.indexOf(freq);
    const source=reportIndex===-1?'讲义补充频点，记录表无对应栏。':freq===1300?'这是记录表表 9-1 独有的频点。':'记录到记录表表 9-1 的同名栏。';
    set('sweep-frequency:'+freq,'设置 '+freq+' Hz','将发生器频率设为 '+freq+' Hz。'+source,'gen','frequency',freq,'genFreq',freq*.002);
    if(freq===sweepFrequencies[0]){
      set('sweep-output','开启函数发生器输出','打开发生器 MAIN 输出。','gen','genOn',true);
      scopeReady('sweep',true);
    }
    const scopeFresh=scope?.frequency>0&&Math.abs(setup?.frequency-freq)<=freq*.002;
    const [input,output]=scopeFresh?(scope.acRms??[readingRms(scope.ch1),readingRms(scope.ch2)]):[];
    // Keep calibration stable across acquisitions. Allow for the scope's
    // ±0.2% gain variation within the original 3 ± 0.07 Vrms requirement.
    const calibration=input>0?input/(scope.voltageGain??1):null;
    const variation=scope?.voltageGain!=null ? .002 : 0;
    const inputCalibrated=calibration>0&&Math.abs(calibration-3)+calibration*variation<=.07;
    if(input>0||!data.state)add('sweep-calibrate:'+freq,'校准 CH1 输入到 3 Vrms',
      (input>0?'CH1 当前读数为 '+formatReading(input)+' Vrms。':'')+'调节发生器幅值，使 CH1 实测值接近 3.00 Vrms。',
      control('vpp','gen'),inputCalibrated,{automation:{type:'setting',key:'vpp',value:calibration>0?clip(state.vpp*3/calibration,.01,18):6*Math.SQRT2}});
    if(scopeFresh||!data.state)scopeScale('sweep-scale:'+freq,true,output==null);
    const shift=phaseDifference(scope?.ch1,scope?.ch2,scope?.time,scope?.frequency);
    const reading=inputCalibrated&&output>0&&Number.isFinite(shift)?[freq,input,output,shift,1]:null;
    read('sweep-capture:'+freq,'测量 '+freq+' Hz','读取 CH1 输入和 CH2 输出。'+source,
      'scope','sweep:'+freq,reading,reportIndex>=0&&reading?[recordField(0,7+reportIndex,output)]:[],
      '输入按 3 Vrms 校准，报告 Uₒ 同样记录有效值。理想选频峰值附近输出约 1 Vrms，两路接近同相。');
  }
  finished=false;
  const sweep=captures['sweep:800'];
  const peakSweep=reportSweepFrequencies.map(freq=>captures['sweep:'+freq]).filter(row=>Number.isFinite(sweepOutputRms(row)))
    .reduce((best,row)=>!best||sweepOutputRms(row)>sweepOutputRms(best)?row:best,null);
  report(0,6,'表 9-1：输入有效值','填入 CH1 测得的输入有效值。',[recordField(0,6,sweep?.[1])]);
  reportSweepFrequencies.forEach((freq,i)=>report(0,i+7,'表 9-1：'+freq+' Hz','填入本频点实测的 CH2 输出有效值（Vrms）。',
    [recordField(0,i+7,sweepOutputRms(captures['sweep:'+freq]))]));
  report(0,15,'表 9-1：实测振荡频率','用扫频中的最大输出及接近同相的点判断选频频率。',
    [recordField(0,15,peakSweep?.[0])]);

  phase=3;
  diagramStage='static:B1';
  finished=staticNodes.every(name=>captures['static:'+name]!==undefined);
  sourceDisconnected('static');
  supply('static');
  set('static-meter-mode','万用表转直流电压档','用直流电压档测两级三极管的静态工作点。','dmm','dmmMode','V');
  wire('static-ground','dmmBlack','KIT.GND');
  for(const [i,name] of staticNodes.entries()){
    finished=captures['static:'+name]!==undefined;
    const testpoint=diagramNames['KIT.'+name];
    wire('static-probe:'+name,'dmmRed','KIT.'+name);
    read('static-capture:'+name,'测量 '+testpoint,'读出该节点相对地的直流电压。','dmm','static:'+name,[result?.dmm],
      Number.isFinite(result?.dmm)?[recordField(1,i,result.dmm)]:[]);
  }
  finished=false;
  staticNodes.forEach((name,i)=>report(1,i,'表 9-2：'+diagramNames['KIT.'+name],'在对应栏记录测得的电压。',
    [recordField(1,i,captures['static:'+name]?.[0])]));
  for(const transistor of [1,2]){
    const key='static:BE'+transistor;
    finished=captures[key]!==undefined;
    const base='KIT.B'+transistor,emitter='KIT.E'+transistor;
    wire('static-vbe-red:'+transistor,'dmmRed',base,'红表笔接基极。');
    wire('static-vbe-black:'+transistor,'dmmBlack',emitter,'黑表笔接发射极，直接测量 UBEQ。');
    read('static-vbe:'+transistor,'实测 V'+transistor+' 的 UBEQ',
      '红表笔接 B'+transistor+'，黑表笔接 E'+transistor+'，读取基极与发射极间的直流电压。',
      'dmm',key,[result?.dmm]);
  }
  finished=!!captures.oscillator;
  wire('static-meter-red-reset','dmmRed',null);
  wire('static-meter-black-reset','dmmBlack',null);

  phase=4;
  diagramStage='osc';
  finished=!!captures.oscillator;
  if(!equivalent(terminal('KIT.A'),terminal('KIT.B')))
    casePower('osc-power-off','关电后改接 A–B','关闭实验箱电源，再改接反馈跳线。',false);
  patch('osc-bridge','KIT.A','KIT.B',true,'用一根导线接 A–B','把箱面电路的 A、B 两点用一根跳线接通，形成正反馈。');
  casePower('osc-power-on','打开蓝箱电源','完成 A–B 接线后开启实验箱电源，使用箱内 +12 V 电源。',true);
  scopeOutput('osc');
  adjustRp('osc-rp','调节 RP，得到稳定正弦波','微调 RP 并观察示波器，记录前确认持续起振、无明显削顶。');
  scopeScale('osc-scale');
  const stable=scope?.vpp1>0&&result?.settling;
  read('osc-capture','测量闭环振荡输出','保留示波器波形，读取幅值 Vpp/2 和振荡频率。','scope','oscillator',
    stable?[scope.frequency,scope.vpp1/2]:null,stable?[recordField(1,6,scope.vpp1/2),recordField(1,7,scope.frequency),
      ...(scope.ch1?.length>1?[recordField(1,8,reportWave(scope.ch1))]:[])]:[]);
  finished=false;
  report(1,6,'表 9-3：振荡幅值','按原表填写输出幅值 Uₒ = Vpp/2。',[recordField(1,6,captures.oscillator?.[1])]);
  report(1,7,'表 9-3：振荡频率','填写示波器实测频率，再与理论值比较。',[recordField(1,7,captures.oscillator?.[0])]);
  report(1,8,'表 9-3：振荡波形','按当前示波器读数，在报告坐标中描绘实测波形。');

  phase=5;
  const resistors=connectBank(substitutionResistors), capacitors=connectBank(substitutionCapacitors);
  const removeResistors=disconnectBank(substitutionResistors), removeCapacitors=disconnectBank(substitutionCapacitors);
  for(const {id,title,field} of RC_SUBSTITUTIONS){
    diagramStage=id;
    const key='sub:'+id;
    finished=captures[key]!==undefined;
    const connect=id==='rr'?resistors:id==='rrc'?[...resistors,...capacitors]:capacitors;
    const disconnect=id==='rr'?removeCapacitors:id==='cc'?removeResistors:[];
    substitutionWires(id,title,substitutionInstructions[id],connect,disconnect);
    casePower('sub-power-on:'+id,'打开蓝箱电源','完成本组并联接线后开启实验箱电源。',true);
    adjustRp('sub-rp:'+id,'观察本组振荡','观察改变阻容后的波形，必要时微调 RP，使输出适合测量。');
    scopeScale('sub-scale:'+id);
    read('sub-capture:'+id,'测量 '+title,'读取这一组的输出幅值 Vpp/2 与振荡频率。','scope',key,
      stable?[scope.frequency,scope.vpp1/2]:null,stable?[recordField(1,field,scope.vpp1/2),recordField(1,field+1,scope.frequency)]:[]);
    finished=false;
    report(1,field,title+'：表 9-4 幅值','填写本组实测输出幅值。',[recordField(1,field,captures[key]?.[1])]);
    report(1,field+1,title+'：表 9-4 频率','填写本组实测振荡频率。',[recordField(1,field+1,captures[key]?.[0])]);
  }
  finished=!!captures.feedbackReference;
  substitutionWires('restore','恢复原选频网络','关电后拆下两颗并联电容，恢复原选频网络，再继续表 9-5。',[],removeCapacitors);

  phase=6;
  diagramStage='feedback-output';
  finished=!!captures.feedbackReference;
  casePower('reference-power','打开蓝箱电源','恢复原阻容后，开启实验箱电源并保持 A–B 闭合。',true);
  adjustRp('reference-rp','调 RP 恢复稳幅','保持原阻容，调 RP 至输出正弦波稳定。记录参考值后保持 RP 不动。');
  scopeScale('reference-scale');
  read('reference-capture','记录闭环起振基准','记录实测闭环频率和输出幅值，确认电路已稳定起振。','scope','feedbackReference',
    stable?[scope.frequency,scope.vpp1/2]:null);
  finished=!!captures.feedbackUf;
  const bridge=equivalent(terminal('KIT.A'),terminal('KIT.B'));
  if(bridge)casePower('feedback-power-off','关闭电源再断 A–B','关闭实验箱电源，再拔掉 A–B 导线。',false);
  patch('feedback-open','KIT.A','KIT.B',false,'断开 A–B','拔下 A–B 跳线，并保持 RP 的位置。');
  wire('feedback-gen-tip','genTip','KIT.B','用同频正弦信号驱动 B 点。');
  wire('feedback-gen-ground','genGnd','KIT.GND');
  wire('feedback-ch1-tip','ch1Tip','KIT.B','测输入 Uᵢ。');
  wire('feedback-ch1-ground','ch1Gnd','KIT.GND');
  const measuringUf=!!captures.feedbackInput;
  const beforeInput=finished;
  finished=finished||measuringUf;
  wire('feedback-ch2-output','ch2Tip','KIT.C','测输出 Uₒ（在线性区约 1.0 V 幅值下读取）。');
  finished=beforeInput;
  wire('feedback-ch2-ground','ch2Gnd','KIT.GND');
  const [referenceFrequency,referencePeak]=captures.feedbackReference??[];
  set('feedback-frequency','设置为实测振荡频率',Number.isFinite(referenceFrequency)?
    '将发生器设为 '+formatReading(referenceFrequency)+' Hz。':'使用刚刚测得的闭环振荡频率。',
    'gen','frequency',referenceFrequency??1000,'genFreq',(referenceFrequency??1000)*.01);
  casePower('feedback-power','打开蓝箱电源','开启实验箱电源，使用箱内 +12 V 电源。',true);
  set('feedback-sine','选择正弦波','使用与闭环振荡同频的正弦输入。','gen','waveform','sine');
  set('feedback-output','开启函数发生器','打开 MAIN 输出，观察两通道。','gen','genOn',true);
  scopeReady('feedback',true);
  finished=beforeInput||measuringUf;
  const outputPeak=scope?.vpp2>0?setup.vpp2/2:null;
  // Measure the feedback amplifier in its linear region. Driving it to the
  // oscillator's saturated swing clipped the output and understated AuF; keep
  // Uo near 1.0 V amplitude (~2.0 Vpp) so AuF and F=RE1/(RE1+RF+RP) agree.
  const linearPeak=1.0;
  const matched=Number.isFinite(outputPeak)&&Math.abs(outputPeak-linearPeak)<=.06;
  const desiredAmplitude=outputPeak>0?clip(state.vpp*linearPeak/outputPeak,.01,18):.6;
  add('feedback-match','调信号源幅值到线性区','观察 CH2，调发生器幅值，使输出幅值 Uo 约为 '+formatReading(linearPeak)+' V（约 2.0 Vpp）。保持较小输出，放大器在线性区测出的增益才与反馈系数一致。',control('vpp','gen'),matched,
    {automation:{type:'setting',key:'vpp',value:desiredAmplitude}});
  const measuredInputAmplitude=scope?.vpp1/2,measuredOutputAmplitude=scope?.vpp2/2;
  scopeScale('feedback-scale',true);
  read('feedback-input-capture','测量 Uᵢ 和 Uₒ','分别读取 B 点输入和 C 点输出的交流幅值。','scope','feedbackInput',
    matched?[measuredInputAmplitude,measuredOutputAmplitude]:null,matched?[recordField(1,17,measuredInputAmplitude),recordField(1,18,measuredOutputAmplitude)]:[]);
  finished=beforeInput;
  wire('feedback-ch2-uf','ch2Tip','KIT.E1','保持函数发生器幅值不变，测 R_E₁ 上的交流电压。');
  scopeScale('feedback-uf-scale',true);
  const uf=scope?.vpp2/2;
  read('feedback-uf-capture','测量 U_f','读 CH2 的交流幅值，得到 R_E₁ 上的反馈电压。','scope','feedbackUf',[uf],
    Number.isFinite(uf)?[recordField(1,19,uf)]:[]);
  finished=captures.feedbackResistance!==undefined;
  casePower('feedback-shutdown-psu','关闭蓝箱电源','测电阻前关闭实验箱电源。',false);
  sourceDisconnected('feedback-ohm');
  set('feedback-ohm-mode','万用表转 Ω 档','确认电源与信号源已经断开，把万用表切到电阻档。','dmm','dmmMode','OHM');
  wire('feedback-ohm-red','dmmRed','KIT.C','从 C 点到 E₁ 测 R_F + R_P。');
  wire('feedback-ohm-black','dmmBlack','KIT.E1');
  read('feedback-ohm-capture','测量 R_F + R_P','读取万用表的电阻值（Ω）。','dmm','feedbackResistance',[result?.dmm],
    Number.isFinite(result?.dmm)?[recordField(1,20,formatReportResistance(result.dmm))]:[]);
  finished=false;
  const feedback=captures.feedbackInput??[],resistance=captures.feedbackResistance?.[0];
  const compiled=[feedback[0],feedback[1],captures.feedbackUf?.[0],formatReportResistance(resistance),
    feedback[0]>0?feedback[1]/feedback[0]:NaN,Number.isFinite(resistance)?1200/(1200+resistance):NaN];
  ['Uᵢ','Uₒ','U_f','R_F + R_P','A_uF','F'].forEach((label,i)=>report(1,17+i,'表 9-5：'+label,
    i===4?'按报告用 Uₒ/Uᵢ 计算放大倍数。':i===5?'按报告用 R_E₁/(R_E₁ + R_F + R_P) 计算反馈系数。':'填写对应的实测值。',
    [recordField(1,17+i,compiled[i])]));

  phase=7;
  report(1,23,'回答课后思考题','解释 C₆ 的作用，并说明移除 C₆ 对输出可能产生的影响。');
  report(0,0,'填写姓名','在报告页首填写姓名。');
  report(0,1,'填写学号','在报告页首填写学号。');

  phase=8;
  add('submit','提交实验报告','核对波形、实测数据及课后思考题后提交。',{type:'report',station:'record'},!!submitted,{action:'submit'});
  return steps;
}

function reportWave(samples){
  const center=(Math.max(...samples)+Math.min(...samples))/2;
  const span=Math.max(...samples)-center;
  if(!(span>0))return null;
  return [samples.map((value,i)=>[(18+128*i/(samples.length-1)).toFixed(2),
    (43-30*(value-center)/span).toFixed(2)].join(','))];
}

function experiment09Step(data){
  if(data.submitted)return {phase:8,id:'done',title:'实验报告已提交',text:'打开报告复核得分与失分项。',
    anchor:{type:'report',station:'record'},action:'result'};
  return experiment09Steps(data).find(step=>!step.complete&&!data.skipped?.has(step.id));
}

function phaseDifference(input,output,time,frequency){
  if(!input?.length||!output?.length||!time?.length)return null;
  const omega=2*Math.PI*frequency;
  const phase=values=>{
    let sin=0,cos=0;
    for(let i=0;i<values.length;i++){
      const angle=omega*time[i];sin+=values[i]*Math.sin(angle);cos+=values[i]*Math.cos(angle);
    }
    return Math.atan2(cos,sin);
  };
  let difference=phase(output)-phase(input);
  while(difference>Math.PI)difference-=2*Math.PI;
  while(difference< -Math.PI)difference+=2*Math.PI;
  return difference*180/Math.PI;
}

function reference09(key,{scope,dmm}){
  if(key.startsWith('static:')||key==='feedbackResistance')return [dmm];
  if(key.startsWith('sweep:')){
    const hz=Number(key.slice(6));
    return [hz,readingRms(scope.ch1),readingRms(scope.ch2),phaseDifference(scope.ch1,scope.ch2,scope.time,hz),1];
  }
  if(key==='feedbackInput')return [scope.vpp1/2,scope.vpp2/2];
  if(key==='feedbackUf')return [scope.vpp2/2];
  return [scope.frequency,scope.vpp1/2];
}

function scoreLab09({captures,values}){
  const errors=[];let score=0,total=0,correct=0;
  const award=(page,field,points,valid,label)=>{
    total+=points;
    if(valid){score+=points;correct++;}
    else errors.push({page,field,label});
  };
  const expectedNumber=(page,field,expected,tolerance)=>{
    const value=numberFromReport(values,page,field);
    return Number.isFinite(value)&&Math.abs(value-expected)<=tolerance;
  };
  const textIncludesEachGroup=(page,field,groups)=>{
    const value=String(values[page+':'+field]??'').replaceAll(' ','');
    return groups.every(group=>group.some(term=>value.includes(term)));
  };

  const sweepInput=captures['sweep:800']?.[1];
  award(0,6,2,Number.isFinite(sweepInput)&&expectedNumber(0,6,sweepInput,.2),'表 9-1 · 输入有效值');
  reportSweepFrequencies.forEach((frequency,index)=>{
    const measured=sweepOutputRms(captures['sweep:'+frequency]);
    award(0,index+7,1.5,Number.isFinite(measured)&&expectedNumber(0,index+7,measured,Math.max(.06,measured*.18)),
      '表 9-1 · '+frequency+' Hz 输出');
  });
  const sweep=reportSweepFrequencies.map(frequency=>captures['sweep:'+frequency]).filter(row=>Number.isFinite(sweepOutputRms(row)));
  const peak=sweep.reduce((best,row)=>!best||sweepOutputRms(row)>sweepOutputRms(best)?row:best,null);
  award(0,15,5,!!peak&&expectedNumber(0,15,peak[0],Math.max(70,peak[0]*.12)),'表 9-1 · 实测振荡频率');

  ['B1','C1','E1','B2','C2','E2'].forEach((name,index)=>{
    const measured=captures['static:'+name]?.[0];
    award(1,index,3,Number.isFinite(measured)&&expectedNumber(1,index,measured,Math.max(.12,Math.abs(measured)*.15)),
      '表 9-2 · '+name);
  });
  const oscillator=captures.oscillator??[];
  award(1,6,6,Number.isFinite(oscillator[1])&&expectedNumber(1,6,oscillator[1],Math.max(.08,oscillator[1]*.12)),'表 9-3 · 输出幅值 Vpp/2');
  award(1,7,6,Number.isFinite(oscillator[0])&&expectedNumber(1,7,oscillator[0],45),'表 9-3 · 振荡频率');
  award(1,8,6,Array.isArray(values['1:8'])&&values['1:8'].length>0,'表 9-3 · 振荡波形');

  RC_SUBSTITUTIONS.forEach(({id,title,field})=>{
    const capture=captures['sub:'+id]??[];
    award(1,field,2,Number.isFinite(capture[1])&&expectedNumber(1,field,capture[1],Math.max(.12,capture[1]*.22)),
      '表 9-4 · '+title+' 输出');
    award(1,field+1,2,Number.isFinite(capture[0])&&expectedNumber(1,field+1,capture[0],Math.max(50,capture[0]*.12)),
      '表 9-4 · '+title+' 频率');
  });
  const feedback=captures.feedbackInput??[],uf=captures.feedbackUf?.[0],resistance=captures.feedbackResistance?.[0];
  const gain=feedback[0]>0?feedback[1]/feedback[0]:0;
  const factor=resistance>0?1200/(1200+resistance):0;
  [feedback[0],feedback[1],uf,resistance,gain,factor].forEach((measured,index)=>
    award(1,17+index,3,Number.isFinite(measured)&&expectedNumber(1,17+index,measured,
      Math.max(index===5?.025:.12,Math.abs(measured)*.2)),'表 9-5 · 第 '+(index+1)+' 项'));
  award(1,23,15,textIncludesEachGroup(1,23,[['旁路','交流通路'],['增益','负反馈'],['减小','降低','下降','变小']]),'课后思考题 · C₆ 的作用');
  return {score:Math.round(100*score/total),correct,total,errors};
}

export function createCourseGuide(course,board){
  if(course.mode==='case'&&course.id!=='09')return createAnalogCourseGuide(course);
  if(course.id==='09'){
    const phases=['领任务','测选频网络','测静态工作点','闭环起振','改变阻容','测负反馈','填写报告','提交实验'];
    const timeline=experiment09Steps(board).map(step=>[step.id,step.title,step.text,step.anchor.station,step.anchor,step.phase]);
    const order=new Map(timeline.map(([id],index)=>[id,index]));
    const timelineIndex=step=>{
      const known=order.get(step.id);
      if(known!==undefined)return known;
      // Extra cables and live instrument checks can add steps to a phase.
      let fallback=0;
      timeline.forEach((entry,index)=>{if((entry[5]??1)<=(step.phase??1))fallback=index;});
      return fallback;
    };
    return {id:course.id,mode:course.mode,title:'实验 09 · RC 正弦波振荡电路',phases,timeline,progressVersion:'-table94',
      migrateProgress(saved){
        if(!saved)return null;
        const captures=Object.fromEntries(Object.entries(saved.captures??{}).filter(([key])=>
          key.startsWith('sweep:')||key.startsWith('static:')));
        return {taken:saved.taken,captures};
      },
      getStep(data){return experiment09Step(data);},referenceFor:reference09,
      advance(){},orderOf(step){return order.get(step.id)??-1;},timelineIndex,score:scoreLab09};
  }
  const steps=courseSteps[course.id];
  const phases=['读讲义',...steps.map(([title])=>title),'填写报告'];
  const timeline=[['task','阅读实验讲义','核对原理图、仪器和记录要求。','task'],
    ...steps.map(([title,text,station],index)=>['step:'+index,title,text,station]),
    ['report','填写记录表','把实测数据、波形和分析写入记录表。','record']];
  let current=0;
  return {id:course.id,mode:course.mode,title:'实验 '+course.id+' · 操作时间线',phases,timeline,
    advance(){current=Math.min(current+1,timeline.length-1);},
    getStep(){
      const [id,title,text,station]=timeline[current];
      const type=current===0?'task':station==='record'?'report':'display';
      return {id,title,text,phase:current+1,timelineIndex:current,
        anchor:{type,station},action:current===0?'task':type==='report'?'openReport':'advance'};
    }};
}
