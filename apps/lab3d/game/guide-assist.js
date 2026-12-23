// The demonstration uses the same scene and solver with a temporary set of
// readings. Restoring the scene never writes to the original report.
export function createGuideAssist({lesson, assist, report, refresh, focus, onCapture, onReset, persistent, getStep, getIndex, isBrowsing, exitBrowse}){
  const completed=new Map();
  const initial=assist.snapshot();
  let demo='idle',sandbox=null,timer=null,status='',busy=false,runUntil=null,attempts=0,lastStep='';

  function saveCheckpoint(index){
    if(!sandbox&&!completed.has(index)&&!assist.busy){
      completed.set(index,{bench:assist.snapshot(),progress:persistent()});
    }
  }
  function returnTo(index){
    const saved=completed.get(index);
    if(!saved||sandbox||busy||assist.busy)return false;
    for(const key of completed.keys())if(key>index)completed.delete(key);
    busy=true;
    onReset(saved.progress);
    assist.restore(saved.bench);
    busy=false;
    status='已回到这一步的接线与仪器状态。记录表保留。';
    refresh();
    return true;
  }
  function entriesFor(step){
    return (step?.record??[]).filter(entry=>entry.value!==null&&entry.value!==undefined&&
      (typeof entry.value!=='number'||Number.isFinite(entry.value)));
  }
  function record(step,automatic){
    const fields=entriesFor(step);
    if(!fields.length)return false;
    if(sandbox){
      for(const {page,field,value} of fields)sandbox.values[page+':'+field]=Array.isArray(value)?value:String(value);
    }else{
      if(isBrowsing()||assist.busy||busy)return false;
      report.setFields(fields.map(entry=>({...entry,value:typeof entry.value==='number'
        ?Number(entry.value.toPrecision(6)):entry.value})));
    }
    if(!automatic)status='已记录 · '+fields.map(({value})=>Array.isArray(value)?'波形':typeof value==='number'?String(Number(value.toPrecision(5))):String(value)).join(' / ');
    return true;
  }
  function capture(step,write){
    if(assist.ready===false){
      status='仪器正在更新读数，稍后再记录。';
      return false;
    }
    if(!step?.reading?.length||step.reading.some(value=>value==null||
      (typeof value==='number'&&!Number.isFinite(value))||
      (Array.isArray(value)&&value.some(row=>!Array.isArray(row)||row.some(point=>!Number.isFinite(point))))))return false;
    // Some measurements are required by the handout but have no dedicated
    // blank in the supplied report, such as the two UBEQ checks in experiment
    // 09. They still need to be confirmed and included in the measurement
    // history. Only write when the step actually has report fields.
    if(write&&entriesFor(step).length&&!record(step,!!sandbox))return false;
    if(sandbox)sandbox.captures[step.key]=[...step.reading];
    else onCapture(step);
    if(!sandbox&&!write)status='已确认读数 · '+step.reading.map(value=>Array.isArray(value)?'波形':typeof value==='number'?
      Number(value.toPrecision(5)):value).join(' / ');
    return true;
  }
  function apply(step){
    if(!step?.automation)return false;
    return assist.apply(step.automation,step.anchor);
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function auto(){
    if(busy||assist.busy||sandbox||isBrowsing())return;
    const first=getStep();
    if(!first)return;
    if(first.action==='capture'){
      status='';
      capture(first,true);
      refresh();
      return;
    }
    if(!first.automation){status='这一步需要你自己操作。';refresh();return;}
    status='';busy=true;
    try{
      let lastId=first.id,same=0;
      for(let i=0;i<140;i++){
        const step=getStep();
        if(!step||step.id!==lastId||step.complete)break;
        if(step.action==='capture'){
          if(!capture(step,true))break;
          refresh();break;
        }
        if(!step.automation||['task','report','submit','result','openReport'].includes(step.action))break;
        if(assist.ready===false){await wait(80);if(++same>60)break;continue;}
        if(!apply(step)){status='该动作未执行。请用箱面或仪器上的控件完成。';break;}
        await wait(100);
        refresh();
        const next=getStep();
        if(!next||next.id!==step.id)break;
        if(++same>80)break;
      }
    }finally{busy=false;refresh();}
  }
  function recordCurrent(){
    if(busy||assist.busy||sandbox||isBrowsing())return;
    const step=getStep();
    if(step?.action==='capture')capture(step,true);
    else record(step,false);
    refresh();
  }
  function clearTimer(){clearTimeout(timer);timer=null;}
  function end(finished=false){
    clearTimer();
    if(sandbox){
      const {bench}=sandbox;
      sandbox=null;
      assist.restore(bench,true);
    }
    runUntil=null;
    demo=finished?'finished':'idle';
    status=finished?'实验测量演示结束。已恢复你的工作台和报告。':'';
    refresh();
  }
  function schedule(delay=680){
    clearTimer();
    if(demo==='playing')timer=setTimeout(()=>{timer=null;stepDemo();},delay);
  }
  function start(target=null){
    if(sandbox)end();
    exitBrowse();
    const bench=assist.snapshot();
    sandbox={bench,taken:false,captures:{},values:{}};
    runUntil=target;
    demo='playing';status='';attempts=0;lastStep='';
    assist.restore(initial,true);
    refresh();
    schedule(1100);
  }
  function stepDemo(){
    if(!sandbox||!['playing','paused'].includes(demo)||busy)return;
    if(assist?.ready===false){
      status='等待当前接线和旋钮状态的电路计算完成…';
      refresh();schedule(120);return;
    }
    const step=getStep();
    if(!step)return;
    if(assist.busy){schedule(200);return;}
    if(runUntil!==null&&getIndex(step)>=runUntil){
      runUntil=null;demo='paused';status='已演示到所选位置。可单步、继续或退出。';refresh();return;
    }
    if(step.id!==lastStep){
      attempts=0;
      lastStep=step.id;
      if(demo==='playing'&&step.anchor?.station&&step.anchor.station!=='task'){
        focus(step.anchor.station);
        status='镜头移到「'+step.title+'」，稍后执行这一步。';
        refresh();
        schedule(1550);
        return;
      }
    }
    if(['submit','result','openReport'].includes(step.action)){end(true);return;}
    if(++attempts>22){
      demo='paused';status='演示停在「'+step.title+'」。'+(step.text??'');refresh();return;
    }
    busy=true;
    try{
      if(step.action==='task')sandbox.taken=true;
      else if(step.action==='capture'){
        if(!capture(step,true)){
          demo='paused';
          refresh();
          return;
        }
        const station=step.anchor.station;
        if(['scope','dmm','millivolt'].includes(station))focus(station);
      }else if(step.action==='report'){
        if(step.anchor?.column!==undefined&&step.anchor?.page!==undefined){
          // Experiment 01 writes into cell coordinates; demo values stay in the sandbox.
          sandbox.values[step.anchor.page+'/'+step.anchor.row+'/'+step.anchor.column]='演示值';
        }else if(!record(step,true)){
          if(step.phase===1||step.phase>=7)sandbox.values[step.anchor.page+':'+step.anchor.field]='演示跳过手写';
          else {
            demo='paused';status='没有实测值可写入这一格。'+step.text;
          }
        }
      }else if(step.automation)apply(step);
      else if(!step.waiting){demo='paused';status=step.text;}
    }finally{busy=false;}
    refresh();
    schedule(step.waiting?900:1850);
  }
  function toggle(){
    if(demo==='playing'){clearTimer();demo='paused';refresh();}
    else if(demo==='paused'){demo='playing';status='';attempts=0;refresh();schedule(150);}
    else start();
  }
  return {
    auto,recordCurrent,capture,start,toggle,end,stepDemo,saveCheckpoint,returnTo,
    canReturn:index=>completed.has(index),
    get sandbox(){return sandbox;},
    get locked(){return !!sandbox;},
    get status(){return status;},
    get demo(){return demo;},
    view(step){return {canAuto:(!!step?.automation||step?.action==='capture')&&!isBrowsing(),canRecord:entriesFor(step).length>0&&!isBrowsing(),
      demo,busy:busy||assist.busy,status:status||(sandbox?'演示使用独立读数，退出后恢复工作台。':'')};},
    dispose:clearTimer
  };
}
