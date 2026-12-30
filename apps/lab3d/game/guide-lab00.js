import {rails} from './analog-case-data.js';
import {reportAnswerFor} from './report-answers.js';
import {roundReportNumber} from './report-number.js';
import {defaults, movementKeys} from './shortcuts.js';

const phases=['视角与定位','接线与操作','读数与交卷'];
const display=station=>({type:'display',station});
const control=(id,station)=>({type:'control',id,station});
const report={type:'report',station:'record'};
const chip={type:'chip',station:'board'};
const lead=id=>({type:'lead',id,station:'home'});
const scopeKey='intro:scope';
const labels=['频率 Hz','峰峰值 V'];
const buildDefinitions=keys=>[
  ['intro:view',`移动镜头 · ${keys.up} 上升，${keys.down} 下降`,`按 ${movementKeys(keys)} 任一键平移。按 ${keys.up} 上升、${keys.down} 下降，左键拖动或滚轮缩放，右键切换提示。`,display('board'),1],
  ['intro:focus','查看函数发生器和示波器，再回总览',`点击函数发生器和示波器的外壳，可直接切换近景。看完两台仪器后，按 ${keys.overview} 或点击「回总览」。`,display('gen'),1],
  ['wire:genTip','信号源探头 → 分立器件区上接线孔','地夹和示波器已接好。点信号源探头，再点分立器件区上接线孔。',lead('genTip'),2],
  ['chip','用芯片夹将 µA741 装入第二组 8P（可跳过）','点夹具，再点架上的 µA741。移到第二组 8P，亮圈后点下，再点架子放回夹具。',chip,2],
  ['power','打开实验箱总电源','点击总电源，看指示灯亮起。',control('case:POWER','board'),2],
  ['dc','拖动「直流可调 1」观察万用表读数','拖动「直流可调 1」一小格，看鼠标旁的电压，再看万用表。',control('case:DC.1','board'),2],
  ['output','打开函数发生器 OUTPUT 送出正弦波','点函数发生器的 OUTPUT，让示波器收到信号。',control('genOn','gen'),2],
  ['read','点示波器确认 Freq 与 CH1 Vpp 读数','点示波器看右侧 Measure，找到 Freq 和 CH1 Vpp，再点「确认读数」。',display('scope'),3],
  ['waveform','点顶栏「波形入表」录入 CH1 波形','点顶栏「波形入表」，将鼠标移到绘图区（触屏点绘图区），再点「录入 CH1」。',display('scope'),3],
  ['compare',`打开记录表（${keys.report}）切换「仿真与实测」`,`按 ${keys.report} 或点顶栏「记录表」，再点顶部「仿真与实测」，查看仿真参照与现场实测两栏。`,report,3],
  ['handout',`按 ${keys.handout} 打开讲义查看安全提示`,`按 ${keys.handout} 看一页讲义，找出改线前要关什么，读完关闭。`,{type:'task',station:'task'},3],
  ['card',`按 ${keys.report} 填频率与峰峰值并提交体验卡`,`按 ${keys.report} 把频率和峰峰值填入两格。关表后点「提交报告」。`,report,3]
];

export function restoreLab00View(saved={}){
  const completed=Boolean(saved.move&&saved.camera&&saved.hints&&saved.up==null&&saved.down==null);
  return {compareVisited:false,up:completed,down:completed,...saved};
}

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

function getStep(definitions,keys,{state,casePower,caseSettings,chipPhase,solverReady,result,terminal,held,portLabel,leadName,deviceState,captures,taken,values,submitted,skipped}){
  function at(index,overrides){
    const [id,title,text,anchor,phase]=definitions[index];
    return {id,title,text,anchor,phase,index,...overrides};
  }
  const reading=captures[scopeKey];
  if(reading){
    if(!Array.isArray(values['0:2'])||!values['0:2'].length)return at(8,{automation:{type:'lab00Waveform'}});
    if(!state.lab00?.compareVisited)return at(9,{automation:{type:'lab00Compare'}});
    if(!taken)return at(10,{action:'task'});
    if(submitted?.correct===2&&!submitted.errors.length)return at(11,{id:'done',title:'入门已完成',text:'查看复核结果，准备实验 01。',action:'result'});
    const {entries}=reportAnswerFor({courseId:'00',captures});
    const missing=entries.filter(({field})=>!Number.isFinite(number(values['0:'+field])));
    const text='已确认 '+roundReportNumber(reading[0],1)+' Hz · '+roundReportNumber(reading[1])+' Vpp。';
    if(missing.length)return at(11,{text:text+` 按 ${keys.report} 或点击「打开记录表填写」填入两格，关表后提交。`,action:'openReport',record:missing});
    if(submitted?.errors.length)return at(11,{id:'review',title:'复核体验卡',text:text+' 查看错项，修改后再交。',action:'result'});
    return at(11,{id:'submit',title:'核对体验卡后点「提交报告」',text:text+' 核对体验卡后提交。',action:'submit'});
  }
  const view=state.lab00;
  const remaining=[
    !view.move&&`按 ${movementKeys(keys)} 任一键平移`,
    !view.up&&`按 ${keys.up} 上升`,
    !view.down&&`按 ${keys.down} 下降`,
    !view.camera&&'左键拖动或滚轮缩放',
    !view.hints&&'右键切换提示',
  ].filter(Boolean);
  if(remaining.length){
    const current=view.move&&!view.up&&!view.down?2:1;
    const title=remaining.slice(0,current).join('，');
    const text=remaining.length===current?'完成后继续学习仪器定位。':'接着'+remaining.slice(current).join('，')+'。';
    return at(0,{title,text,progress:5-remaining.length,automation:{type:'lab00View',stage:'view'}});
  }
  if(!view.overview){
    const automation={type:'lab00View',stage:'focus'};
    if(view.genFocus&&view.scopeFocus)return at(1,{title:`按 ${keys.overview} 或点击「回总览」`,automation});
    if(view.genFocus)return at(1,{title:'接着点击示波器外壳',anchor:display('scope'),automation});
    if(view.scopeFocus)return at(1,{title:'接着点击函数发生器外壳',anchor:display('gen'),automation});
    return at(1,{secondary:display('scope'),automation});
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
        title:id==='genTip'?definitions[2][1]:'将'+leadName(id)+'接回 '+portLabel(port),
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
    return at(7,{title:!state.ch1On?'打开示波器 CH1':'按示波器 RUN/STOP 恢复采集',anchor:control(!state.ch1On?'ch1':'run','scope'),automation:{type:'setting',key,value:true}});
  }
  const scope=result?.scope;
  if(result?.fault)return at(7,{title:'检查信号与接地',text:result.fault,alert:true});
  if(!solverReady||!scope?.ch1?.length||![scope.frequency,scope.vpp1].every(value=>Number.isFinite(value)&&value>0))
    return at(7,{title:'等待信号读数',text:'确认 OUTPUT 开启，等待 CH1 波形与测量值更新。',waiting:true});
  const cycles=scope.frequency*state.timebase*10;
  if(cycles<.9||cycles>6||scope.vpp1/state.scale1<1.8||scope.ch1.some(value=>Math.abs(value/state.scale1+(state.pos1||0))>4)){
    return at(7,{title:'按示波器 AUTOSET 调整 CH1 波形',text:'按 AUTOSET，将至少一个周期完整显示在屏幕上。',anchor:control('auto','scope'),automation:{type:'device',key:'auto'}});
  }
  return at(7,{action:'capture',key:scopeKey,reading:[scope.frequency,scope.vpp1]});
}

export function createLab00Guide(keys=defaults){
  const timeline=[];
  let definitions;
  function refreshShortcuts(){
    definitions=buildDefinitions(keys);
    // The task drawer retains a reference to this array across edits.
    timeline.splice(0,timeline.length,...definitions.map(([id,title,text,anchor,phase])=>[id,title,text,anchor.station,anchor,phase]));
  }
  refreshShortcuts();
  return {id:'00',mode:'case',phases,timeline,timelineIndex:step=>step?.index??0,
    getStep:data=>getStep(definitions,keys,data),refreshShortcuts,score};
}
