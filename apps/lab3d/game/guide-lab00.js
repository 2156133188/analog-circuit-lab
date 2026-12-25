import {rails} from './analog-case-data.js';

const phases=['视角与聚焦','接线与操作','读数与交卷'];
const display=station=>({type:'display',station});
const control=(id,station)=>({type:'control',id,station});
const report={type:'report',station:'record'};
const chip={type:'chip',station:'board'};
const lead=id=>({type:'lead',id,station:'home'});
const scopeKey='intro:scope';
const labels=['频率 Hz','峰峰值 V'];
const definitions=[
  ['intro:view','走近实验台','按 W、A、S、D 任一键走一步。再在空白处按住左键拖动，或滚轮缩放。',display('board'),1],
  ['intro:focus','看近，再退回','依次点函数发生器和示波器外壳看近景，各按一次 Esc 返回总览。',display('gen'),1],
  ['wire:genTip','接一根信号线','地夹和示波器已接好。点信号源探头，再点分立器件区上接线孔。',lead('genTip'),2],
  ['chip','断电夹片 · 可跳过','点夹具，再点架上的 µA741。移到第二组 8P，亮圈后点下，再点架子放回夹具。',chip,2],
  ['power','打开箱上总电源','点击总电源，看指示灯亮起。',control('case:POWER','board'),2],
  ['dc','让万用表动起来','拖动「直流可调 1」一小格，看鼠标旁的电压，再看万用表。',control('case:DC.1','board'),2],
  ['output','送出正弦波','点函数发生器的 OUTPUT，让示波器收到信号。',control('genOn','gen'),2],
  ['read','读一次波形','点示波器看右侧 Measure，找到 Freq 和 CH1 Vpp，再点「确认读数」。',display('scope'),3],
  ['handout','找到安全提示','按 T 看一页讲义，找出改线前要关什么，读完关闭。',{type:'task',station:'task'},3],
  ['card','填卡并交卷','按 J 把频率和峰峰值填入两格。关表后点「提交报告」。',report,3]
];
const timeline=definitions.map(([id,title,text,anchor,phase])=>[id,title,text,anchor.station,anchor,phase]);

export function lab00Connections(terminal){
  return {genGnd:terminal('GND.1'),ch1Gnd:terminal('GND.2'),ch1Tip:terminal('SIGNAL.CH1'),dmmRed:rails.dc1,dmmBlack:terminal('GND.3')};
}

function number(value){
  return typeof value==='number'||(typeof value==='string'&&value.trim())?Number(value):NaN;
}

function score({captures,values}){
  const errors=labels.flatMap((label,field)=>{
    const actual=number(values['0:'+field]),expected=captures[scopeKey]?.[field];
    if(Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=[1,.01][field]+1e-9)return [];
    return [{page:0,field,label:'体验卡 · '+label}];
  });
  const correct=2-errors.length;
  return {total:2,correct,score:correct*50,errors};
}

function at(index,overrides){
  const [id,title,text,anchor,phase]=definitions[index];
  return {id,title,text,anchor,phase,index,...overrides};
}

function getStep({state,focused,casePower,caseSettings,chipPhase,solverReady,result,terminal,held,portLabel,leadName,deviceState,captures,taken,values,submitted,skipped}){
  const reading=captures[scopeKey];
  if(reading){
    if(!taken)return at(8,{action:'task'});
    if(submitted?.correct===2&&!submitted.errors.length)return at(9,{id:'done',title:'入门已完成',text:'查看复核结果，准备实验 01。',action:'result'});
    const missing=labels.flatMap((label,field)=>Number.isFinite(number(values['0:'+field]))?[]:[{page:0,field,value:reading[field].toFixed(field?3:1)}]);
    const text='已确认 '+reading[0].toFixed(1)+' Hz · '+reading[1].toFixed(3)+' Vpp。';
    if(missing.length)return at(9,{text:text+' 点击「打开记录表填写」（或按 J / 点左侧纸面）填入两格，关表后提交。',action:'openReport'});
    if(submitted?.errors.length)return at(9,{id:'review',title:'复核体验卡',text:text+' 查看错项，修改后再交。',action:'result'});
    return at(9,{id:'submit',text:text+' 核对体验卡后提交。',action:'submit'});
  }
  const view=state.lab00;
  if(!view.move||!view.camera)return at(0,{automation:{type:'lab00View',stage:'view'}});
  if(!view.genEsc||!view.scopeEsc){
    return at(1,{anchor:display(view.genEsc?'scope':'gen'),secondary:display('scope'),automation:{type:'lab00View',stage:'focus'}});
  }
  const expected={genTip:terminal('KIT.SIG'),...lab00Connections(terminal)};
  const mismatch=Object.entries(expected).find(([id,port])=>state.leads[id]!==port);
  const needsChip=chipPhase&&!(caseSettings.chip&&chipPhase==='parked')&&!skipped.has('chip');
    if(mismatch||needsChip){
    const index=mismatch?2:3;
    if(state.genOn)return at(index,{title:'先关闭发生器 OUTPUT',alert:true,anchor:control('genOn','gen'),automation:{type:'setting',key:'genOn',value:false}});
    if(casePower)return at(index,{title:'先关闭实验箱总电源',alert:true,anchor:control('case:POWER','board'),automation:{type:'casePower',enabled:false}});
    if(state.psuOn)return at(index,{title:'先关闭外置电源',alert:true,anchor:control('psuOn','psu'),automation:{type:'setting',key:'psuOn',value:false}});
    if(mismatch){
      const [id,port]=mismatch,wrong=!!state.leads[id]||!!held&&held!==id;
      return at(2,{anchor:held===id?{type:'port',id:port,station:'board'}:lead(id),
        text:wrong?'取回接错的探头，再把「'+leadName(id)+'」接到 '+portLabel(port)+'。':id==='genTip'?definitions[2][2]:'把「'+leadName(id)+'」接回 '+portLabel(port)+'。',
        expected:{lead:id,port,physical:true},wrong,portName:portLabel(port),automation:{type:'lead',id,port}});
    }
    return at(3,{text:chipPhase==='parked'?definitions[3][2]:'把芯片放入第二组 8P，再点击架子放回夹具。按 Esc 可取消并归位。',automation:{type:'chip'}});
  }
  if(!casePower)return at(4,{automation:{type:'casePower',enabled:true},detail:!chipPhase?'夹片资源不可用，已略过可选练习。':undefined});
  if(state.dmmMode!=='V'||state.dmmRange!==20)return at(5,{title:'恢复万用表直流 20 V 档',anchor:control('dmmMode','dmm'),automation:{type:'setting',key:'dmmMode',value:'V'}});
  if(deviceState.dmmHold||deviceState.relativeOn){
    const key=deviceState.dmmHold?'dmmHold':'dmmRelativeOn';
    return at(5,{title:'恢复万用表即时读数',text:'关闭保持或相对测量，查看实际直流电压。',anchor:control(key,'dmm'),automation:{type:'setting',key,value:false}});
  }
  const dc=caseSettings.dc1;
  if(Math.abs(dc)<.099)return at(5,{secondary:display('dmm'),automation:{type:'adjust',key:'case:DC.1',direction:1}});
  if(!solverReady||!Number.isFinite(result?.dmm)||Math.abs(result.dmm-dc)>=.02)
    return at(5,{title:result?.fault?'检查万用表接线':'等待万用表读数',text:result?.fault??'设定已完成，等待万用表显示实测电压。',anchor:display('dmm'),waiting:!result?.fault,alert:!!result?.fault});
  if(!state.genOn)return at(6,{text:'万用表读到 '+result.dmm.toFixed(2)+' V。'+definitions[6][2],automation:{type:'setting',key:'genOn',value:true}});
  if(!state.ch1On||!state.scopeRunning){
    const key=!state.ch1On?'ch1On':'scopeRunning';
    return at(7,{title:!state.ch1On?'打开示波器 CH1':'恢复示波器采集',anchor:control(key,'scope'),automation:{type:'setting',key,value:true}});
  }
  const scope=result?.scope;
  if(result?.fault)return at(7,{title:'检查信号与接地',text:result.fault,alert:true});
  if(!solverReady||!scope?.ch1?.length||![scope.frequency,scope.vpp1].every(value=>Number.isFinite(value)&&value>0))
    return at(7,{title:'等待信号读数',text:'确认 OUTPUT 开启，等待 CH1 波形与测量值更新。',waiting:true});
  const cycles=scope.frequency*state.timebase*10;
  if(cycles<.9||cycles>6||scope.vpp1/state.scale1<1.8||scope.ch1.some(value=>Math.abs(value/state.scale1+(state.pos1||0))>4)){
    return at(7,{title:'把波形调到可读',text:'按 AUTOSET，将至少一个周期完整显示在屏幕上。',anchor:control('auto','scope'),automation:{type:'device',key:'auto'}});
  }
  return at(7,{action:'capture',key:scopeKey,reading:[scope.frequency,scope.vpp1]});
}

export function createLab00Guide(){
  return {id:'00',mode:'case',phases,timeline,timelineIndex:step=>step?.index??0,getStep,score};
}
