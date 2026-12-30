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
  ['intro:schematic',`按 ${keys.schematic} 或点击「电路图」`,'打开电路图，查看蓝色预接线、绿色已接线和橙色虚线待接线。「查缺补漏」只显示预接和已接的接线。看完后关闭电路图，继续接线。',display('home'),2],
  ['wire:genTip','拉近接线区，接好信号源探头','先看清探头和接线孔，再把信号源探头接到分立器件区上接线孔。',lead('genTip'),2],
  ['chip','用芯片夹将 µA741 装入第二组 8P（可跳过）','点夹具，再点架上的 µA741。移到第二组 8P，亮圈后点下，再点架子放回夹具。',chip,2],
  ['power','打开实验箱总电源','点击总电源，看指示灯亮起。',control('case:POWER','board'),2],
  ['dc','拖动「直流可调 1」观察万用表读数','拖动「直流可调 1」一小格，看鼠标旁的电压，再看万用表。',control('case:DC.1','board'),2],
  ['output','打开函数发生器 OUTPUT 送出正弦波','点函数发生器的 OUTPUT，让示波器收到信号。',control('genOn','gen'),2],
  ['read','点示波器确认 Freq 与 CH1 Vpp 读数','点示波器看右侧 Measure，找到 Freq 和 CH1 Vpp，再点「确认读数」。',display('scope'),3],
  ['waveform','点顶栏「波形入表」录入 CH1 波形','打开「波形入表」，点绘图区的「录入 CH1」，录入后关闭面板。',display('scope'),3],
  ['compare',`打开记录表（${keys.report}）切换「仿真与实测」`,`按 ${keys.report} 或点顶栏「记录表」，再点顶部「仿真与实测」，查看仿真参照与现场实测两栏。`,report,3],
  ['handout',`按 ${keys.handout} 打开讲义查看安全提示`,`按 ${keys.handout} 看一页讲义，找出改线前要关什么，读完关闭。`,{type:'task',station:'task'},3],
  ['card',`按 ${keys.report} 填频率与峰峰值并提交体验卡`,`按 ${keys.report} 把频率和峰峰值填入两格。关表后点「提交报告」。`,report,3]
];

// Narrow screens and wheel zoom can fill the view from well outside walking range.
export function nearLab00Instrument(distance,fill,wasNear){
  return wasNear?distance<48||fill>.56:distance<=41||fill>=.65;
}

export function restoreLab00View(saved={}){
  const completed=Boolean(saved.move&&saved.camera&&saved.hints&&saved.up==null&&saved.down==null);
  return {schematicVisited:false,compareVisited:false,up:completed,down:completed,...saved};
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

function getStep(definitions,keys,{state,casePower,caseSettings,chipPhase,solverReady,result,terminal,held,portLabel,leadName,wiringReady,deviceState,captures,taken,values,submitted,skipped}){
  const indexOf=id=>definitions.findIndex(item=>item[0]===id);
  const definition=id=>definitions[indexOf(id)];
  function at(id,overrides){
    const index=indexOf(id);
    const [,title,text,anchor,phase]=definitions[index];
    return {id,title,text,anchor,phase,index,...overrides};
  }
  const reading=captures[scopeKey];
  if(reading){
    if(!Array.isArray(values['0:2'])||!values['0:2'].length)return at('waveform',{automation:{type:'lab00Waveform'},
      coach:{button:'nav-waveform',label:'点击「波形入表」录入 CH1'},completion:'将 CH1 波形录入体验卡'});
    if(!state.lab00?.compareVisited)return at('compare',{automation:{type:'lab00Compare'},
      coach:{button:'nav-report',label:'打开记录表',keys:[keys.report]},completion:'在记录表中切换到「仿真与实测」'});
    if(!taken)return at('handout',{action:'task',coach:{button:'nav-handout',label:'打开讲义，查看安全提示',keys:[keys.handout]}});
    if(submitted?.correct===2&&!submitted.errors.length)return at('card',{id:'done',title:'入门已完成',text:'查看复核结果，准备实验 01。',action:'result'});
    const {entries}=reportAnswerFor({courseId:'00',captures});
    const missing=entries.filter(({field})=>!Number.isFinite(number(values['0:'+field])));
    const text='已确认 '+roundReportNumber(reading[0],1)+' Hz · '+roundReportNumber(reading[1])+' Vpp。';
    if(missing.length)return at('card',{text:text+` 按 ${keys.report} 或点击「打开记录表填写」填入两格，关表后提交。`,action:'openReport',record:missing,
      coach:{button:'nav-report',label:'打开记录表，填写体验卡',keys:[keys.report]}});
    if(submitted?.errors.length)return at('card',{id:'review',title:'复核体验卡',text:text+' 查看错项，修改后再交。',action:'result'});
    return at('card',{id:'submit',title:'核对体验卡后点「提交报告」',text:text+' 核对体验卡后提交。',action:'submit'});
  }
  const view=state.lab00;
  const remaining=[
    !view.move&&{title:`按 ${movementKeys(keys)} 任一键平移`,label:'按任一键移动镜头',keys:[keys.forward,keys.left,keys.back,keys.right]},
    !view.up&&{title:`按 ${keys.up} 上升`,label:'按键上升',keys:[keys.up]},
    !view.down&&{title:`按 ${keys.down} 下降`,label:'按键下降',keys:[keys.down]},
    !view.camera&&{title:'左键拖动或滚轮缩放',gesture:'camera'},
    !view.hints&&{title:'右键切换提示',gesture:'hints'},
  ].filter(Boolean);
  if(remaining.length){
    const [coach,...later]=remaining;
    const text=later.length?'接着'+later.map(item=>item.title).join('，')+'。':'完成后继续学习仪器定位。';
    return at('intro:view',{title:coach.title,coach,text,progress:5-remaining.length,automation:{type:'lab00View',stage:'view'}});
  }
  if(!view.overview){
    const automation={type:'lab00View',stage:'focus'};
    if(view.genFocus&&view.scopeFocus)return at('intro:focus',{title:`按 ${keys.overview} 或点击「回总览」`,text:'两台仪器已查看，回到总览后调整接线视角。',
      coach:{button:'nav-overview',label:'点击「回总览」',keys:[keys.overview]},automation});
    if(view.genFocus)return at('intro:focus',{title:'接着点击示波器外壳',anchor:display('scope'),automation});
    if(view.scopeFocus)return at('intro:focus',{title:'接着点击函数发生器外壳',anchor:display('gen'),automation});
    return at('intro:focus',{secondary:display('scope'),automation});
  }
  if(!view.schematicVisited)return at('intro:schematic',{
    coach:{button:'nav-schematic',label:'打开电路图',keys:[keys.schematic]},
    automation:{type:'lab00Schematic'}
  });
  const expected={genTip:terminal('KIT.SIG'),...lab00Connections(terminal)};
  const mismatch=Object.entries(expected).find(([id,port])=>state.leads[id]!==port);
  const needsChip=chipPhase&&!(caseSettings.chip&&chipPhase==='parked')&&!skipped.has('chip');
  if(mismatch||needsChip){
    const stepId=mismatch?'wire:genTip':'chip';
    if(state.genOn)return at(stepId,{title:'先关闭发生器 OUTPUT',alert:true,anchor:control('genOn','gen'),automation:{type:'setting',key:'genOn',value:false}});
    if(casePower)return at(stepId,{title:'先关闭实验箱总电源',alert:true,anchor:control('case:POWER','board'),automation:{type:'casePower',enabled:false}});
    if(state.psuOn)return at(stepId,{title:'先关闭外置电源',alert:true,anchor:control('psuOn','psu'),automation:{type:'setting',key:'psuOn',value:false}});
    if(mismatch){
      const [id,port]=mismatch,wrong=!!state.leads[id]||!!held&&held!==id;
      const picking=held!==id;
      const ready=id==='genTip'&&!wrong?wiringReady(id,port):undefined;
      if(ready===false)return at('wire:genTip',{id:'intro:wiringView',anchor:display('board'),wiringReady:false,
        title:picking?'先调整视角，看清探头和接线孔':'调整视角，看清接线孔',
        text:picking?'点击蓝色实验箱拉近视角，也可以按住左键调整朝向，再向上滚动滚轮放大。':'探头仍在手中。点击实验箱或滚轮放大，看清上接线孔后再接入。',
        completion:picking?'探头和接线孔同时清晰可见':'接线孔清晰可见',coach:{gesture:'wiring'},
        action:'wiringView',automation:{type:'lab00WiringView',id,port}});
      return at('wire:genTip',{anchor:held===id?{type:'port',id:port,station:'board'}:lead(id),
        wiringReady:ready,title:id!=='genTip'?'将'+leadName(id)+'接回 '+portLabel(port):picking?'点击拿起信号源探头':'点击分立器件区上接线孔',
        text:wrong?'取回接错的探头，再把「'+leadName(id)+'」接到 '+portLabel(port)+'。':id!=='genTip'?'把「'+leadName(id)+'」接回 '+portLabel(port)+'。':
          picking?'地夹和示波器已接好。点击圆圈内的探头，拿起后再选择接线孔。':'将探头移到圆圈内的接线孔，点击接入。',
        expected:{lead:id,port,physical:true},wrong,portName:portLabel(port),automation:{type:'lead',id,port}});
    }
    return at('chip',{text:chipPhase==='parked'?definition('chip')[2]:'把芯片放入第二组 8P，再点击架子放回夹具。按 Esc 可取消并归位。',automation:{type:'chip'}});
  }
  if(!casePower)return at('power',{automation:{type:'casePower',enabled:true},detail:!chipPhase?'夹片资源不可用，已略过可选练习。':undefined});
  if(state.dmmMode!=='V'||state.dmmRange!==20)return at('dc',{title:'恢复万用表直流 20 V 档',anchor:control('dmmMode','dmm'),automation:{type:'setting',key:'dmmMode',value:'V'}});
  if(deviceState.dmmHold||deviceState.relativeOn){
    const key=deviceState.dmmHold?'dmmHold':'dmmRelativeOn';
    return at('dc',{title:'恢复万用表即时读数',text:'关闭保持或相对测量，查看实际直流电压。',anchor:control(key,'dmm'),automation:{type:'setting',key,value:false}});
  }
  const dc=caseSettings.dc1;
  if(Math.abs(dc)<.099)return at('dc',{secondary:display('dmm'),automation:{type:'adjust',key:'case:DC.1',direction:1}});
  if(!solverReady||!Number.isFinite(result?.dmm)||Math.abs(result.dmm-dc)>=.02)
    return at('dc',{title:result?.fault?'检查万用表接线':'等待万用表读数',text:result?.fault??'设定已完成，等待万用表显示实测电压。',anchor:display('dmm'),waiting:!result?.fault,alert:!!result?.fault});
  if(!state.genOn)return at('output',{text:'万用表读到 '+result.dmm.toFixed(2)+' V。'+definition('output')[2],automation:{type:'setting',key:'genOn',value:true}});
  if(!state.ch1On||!state.scopeRunning){
    const key=!state.ch1On?'ch1On':'scopeRunning';
    return at('read',{title:!state.ch1On?'打开示波器 CH1':'按示波器 RUN/STOP 恢复采集',anchor:control(!state.ch1On?'ch1':'run','scope'),automation:{type:'setting',key,value:true}});
  }
  const scope=result?.scope;
  if(result?.fault)return at('read',{title:'检查信号与接地',text:result.fault,alert:true});
  if(!solverReady||!scope?.ch1?.length||![scope.frequency,scope.vpp1].every(value=>Number.isFinite(value)&&value>0))
    return at('read',{title:'等待信号读数',text:'确认 OUTPUT 开启，等待 CH1 波形与测量值更新。',waiting:true});
  const cycles=scope.frequency*state.timebase*10;
  if(cycles<.9||cycles>6||scope.vpp1/state.scale1<1.8||scope.ch1.some(value=>Math.abs(value/state.scale1+(state.pos1||0))>4)){
    return at('read',{title:'按示波器 AUTOSET 调整 CH1 波形',text:'按 AUTOSET，将至少一个周期完整显示在屏幕上。',anchor:control('auto','scope'),automation:{type:'device',key:'auto'}});
  }
  return at('read',{action:'capture',key:scopeKey,reading:[scope.frequency,scope.vpp1]});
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
