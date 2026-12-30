// Recovery actions share the regular guide, cue and automation pipeline. A
// diagnostic never inherits the capture button or a pending report write.
export const practiceOptions=[
  ['measure','找回有效值 Vrms'],['stop','波形停止更新'],['ground','接了信号却只有直线'],
  ['probe','读数相差十倍'],['trigger','波形无法锁定'],['load','信号源幅值标定'],
  ['hold','万用表读数不变'],['mixed','综合排查']
];

export const lab01Items=['Vpp','Frequency','Vrms','Period'];

function recovery(courseStep,{station='scope',key,direction=1,title,text,detail,automation,tag='',alert=true}){
  return {id:['fix',courseStep.id,key,tag].join(':'),courseStep,phase:courseStep.phase,
    title,text,detail,alert,anchor:{type:'control',station,id:key},
    automation:automation??{type:'device',key,direction}};
}

function waitForReading(courseStep,text){
  return {id:'pending:'+courseStep.id,courseStep,phase:courseStep.phase,anchor:courseStep.anchor,
    title:'等待新的测量值',text,waiting:true};
}

function meterIssue(data){
  const {state,deviceState}=data;
  if(state.dmmSocket&&state.dmmSocket!=='dmmRed')return {station:'dmm',key:'dmmRed',title:'红表笔插在电流孔',
    text:'电压、电阻和二极管测量用 VΩHz 插孔。断开测量端后，点万用表上的 VΩHz 孔换回红表笔。',detail:'电流输入内阻很低，接在电压源两端可能造成短路。'};
  if(state.dmmMode==='OFF')return {station:'dmm',key:'dmmPower',title:'打开万用表',text:'按 POWER，再核对档位和表笔插孔。'};
  if(deviceState?.dmmHold||state.dmmHold)return {station:'dmm',key:'dmmHold',title:'万用表读数已保持',
    text:'按 HOLD 解除保持，再观察读数是否随信号变化。',detail:'HOLD 显示上一次的值。移动表笔以后，也要先解除保持才能确认当前测点。'};
  const value=data.result?.dmm;
  if(['V','OHM'].includes(state.dmmMode)&&value==='OL'){
    const range=data.nextDmmRange?.();
    if(!range)return {station:'dmm',key:'dmmMode',title:'检查测量端与量程',text:'已到最高量程，请检查接线、接触情况和测量档位。',automation:false};
    return {station:'dmm',key:'dmmMode',title:'万用表超量程',text:'保持测量类型不变，将旋钮转到更高的量程。读数稳定后再记录。',
      automation:{type:'setting',key:'dmmMode',value:range}};
  }
}

export function instrumentStep(step,data,id,practice){
  const {state,solverReady,panel}=data;
  if(practice){
    const issue=panel?.practiceIssue(practice)??(practice==='hold'||practice==='mixed'?meterIssue(data):null);
    if(issue)return recovery(step,issue);
    return {id:'practice:done',courseStep:step,phase:step.phase,practiceComplete:true,
      title:'调试完成',text:'已恢复本项设置。点「返回实验」继续原来的任务，练习不改动报告。',
      anchor:{type:'display',station:practice==='hold'?'dmm':practice==='load'?'gen':'scope'}};
  }
  const station=step.anchor?.station;
  const acquiring=step.action==='capture'||step.waiting;
  const setting=step.automation?.type==='setting'?step.automation.key:null;
  const needScope=station==='scope'&&(acquiring||step.automation?.key==='auto')||
    station==='gen'&&state.genOn&&(step.automation?.type==='adjust'||step.id.startsWith('sweep-calibrate:')||step.id==='feedback-match')||
    id==='09'&&step.automation?.key==='case:POT2';
  if(station==='dmm'&&(acquiring||setting==='dmmMode')){
    const issue=meterIssue(data);
    if(issue)return recovery(step,issue);
  }
  if(station==='gen'||needScope){
    const issue=panel?.generatorIssue(step);
    if(issue)return recovery(step,issue);
  }
  if(needScope){
    const dual=['02','05','08'].includes(id)||id==='09'&&/sweep|feedback-(match|scale|input|uf)/.test(step.id);
    const issue=panel?.scopeIssue(dual,solverReady===false?null:data.rawResult?.scope);
    if(issue)return recovery(step,issue);
  }
  if(step.action!=='capture')return step;
  if(solverReady===false)return waitForReading(step,'接线或信号刚刚改变，等仪器完成新一轮采集。');
  if(station!=='scope'||!panel||!['00','01'].includes(id))return step;
  // The resting page now shows the readings even before the first Measure press.
  if(id==='01'&&step.id==='measure:0'&&state.scopePanel?.measureOpened===false){
    return recovery(step,{key:'scopeMeasure',title:'找到 Measure 测量键',alert:false,
      text:'按 Measure 回到五项读数，接着用屏幕右侧的按键设置测量项目。'});
  }
  const required=id==='01'?lab01Items:['Frequency','Vpp'];
  const issue=panel.measureIssue(required);
  if(issue)return recovery(step,issue);
  const values=panel.readings(required);
  if(!values||required.some(key=>!Number.isFinite(values[key]))){
    return recovery(step,{key:'auto',title:'测量值还不可读',text:'核对 CH1 接线，按 AUTOSET 让波形完整显示，再查看 Measure。'});
  }
  const {Frequency,Period,Vpp,Vrms}=values;
  return {...step,reading:id==='01'?[Frequency,Period*1e6,Vpp,Vrms,...step.reading.slice(4)]:[Frequency,Vpp]};
}
