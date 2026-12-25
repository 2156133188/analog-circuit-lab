import {reportAnswerFor,manualReportField} from './report-answers.js';

const TIMING={
  demo:{settle:1700,warm:140,move:560,press:150,hold:120,drag:820,read:680,taskWait:1250,after:520,afterMove:420,repeat:280,noop:520},
  helper:{settle:950,warm:50,move:270,press:70,hold:20,drag:360,read:110,taskWait:520,after:70,afterMove:60,repeat:110,noop:150}
};
const ABORT=Symbol('abort');

// The demonstration uses the same scene and solver with a temporary set of
// readings. Restoring the scene never writes to the original report.
export function createGuideAssist({lesson,assist,report,cursor,point,refresh,focus,onCapture,onReset,persistent,getStep,getIndex,isBrowsing,exitBrowse,
  getCaptures,openHandout,markTaskRead,skipStep,submitNow,showResults,checkpointStarts}){
  const completed=new Map();
  const initial=assist.snapshot();
  let demo='idle',sandbox=null,timer=null,status='',busy=false,queued=false,runUntil=null,attempts=0,lastStep='',runToken=0;
  const courseId=()=>lesson?.id??'01';
  const checkpointKey='lab3d-checkpoints-v1-'+courseId()+'-'+(lesson?.mode??'case');
  let latest=null,restoring=false;
  try{
    const saved=JSON.parse(sessionStorage.getItem(checkpointKey));
    for(const [index,entry] of saved?.nodes??[]){
      if(checkpointStarts.has(index)&&entry?.bench?.state&&entry.progress&&entry.reportValues)completed.set(index,entry);
    }
    if(saved?.latest?.entry?.bench?.state&&Number.isInteger(saved.latest.index))latest=saved.latest;
  }catch{}

  function persistCheckpoints(){
    try{
      sessionStorage.setItem(checkpointKey,JSON.stringify({latest,nodes:[...completed].filter(([index])=>checkpointStarts.has(index))}));
    }catch{}
  }

  function saveCheckpoint(index){
    if(!Number.isInteger(index)||index<0||sandbox||restoring||assist.busy)return;
    if(completed.has(index))return;
    const entry=index===0?initialCheckpoint():{bench:assist.snapshot(),progress:persistent(),reportValues:report.snapshotValues()};
    completed.set(index,entry);
    if(!latest||index>=latest.index)latest={index,entry};
    if(checkpointStarts.has(index)||latest.index===index)persistCheckpoints();
  }
  function initialCheckpoint(){
    return {bench:initial,progress:{taken:false,captures:{},submitted:null},reportValues:{}};
  }
  function returnTo(index){
    const start=index===0?0:Math.max(0,...[...completed.keys()].filter(key=>key<=index));
    const saved=start===0?initialCheckpoint():completed.get(start);
    for(const key of completed.keys())if(key>start)completed.delete(key);
    completed.set(start,saved);
    latest={index:start,entry:saved};
    restoring=true;
    try{
      assist.restore(saved.bench);
      report.restoreValues(saved.reportValues);
      onReset(saved.progress);
      persistCheckpoints();
    }finally{restoring=false;}
    status='';
    return start;
  }
  function resume(){
    if(!latest||latest.index===0)return;
    completed.set(latest.index,latest.entry);
    restoring=true;
    try{
      assist.restore(latest.entry.bench);
      report.restoreValues(latest.entry.reportValues);
      onReset(latest.entry.progress);
    }finally{restoring=false;}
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
      if(isBrowsing()||assist.busy)return false;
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

  // ---------- 演示 / 助手 共用的光标与镜头演出 ----------
  const cur=()=>cursor||null;
  const locate=ref=>{try{return point?point(ref):null}catch{return null}};
  function aborted(token){return token!==runToken;}
  async function nap(ms,token){
    if(ms>0)await wait(ms);
    if(aborted(token))throw ABORT;
  }
  function hideCursor(){cur()?.hide?.();}
  function cancelRun(){runToken++;hideCursor();}
  function stationOf(step){
    if(step.action==='report'||step.action==='openReport'||step.action==='submit')return 'record';
    const s=step.anchor?.station;
    return s&&['board','scope','gen','dmm','millivolt','record','home'].includes(s)?s:null;
  }
  function wiringPoints(step){
    const cmd=step.automation;
    if(cmd?.type==='lead'){
      const current=assist.leadPort?.(cmd.id)??null;
      const start=current?locate({type:'port',id:current,station:'board'}):locate({type:'lead',id:cmd.id,station:'board'});
      const end=cmd.port?locate({type:'port',id:cmd.port,station:'board'}):null;
      return [start,end];
    }
    if(cmd?.type==='patch'){
      return [step.anchor?locate(step.anchor):null,step.secondary?locate(step.secondary):null];
    }
    return [];
  }
  async function settleView(p,token){
    const t0=performance.now();
    await wait(34);
    if(aborted(token))throw ABORT;
    while(assist.settled===false&&performance.now()-t0<p.settle){
      await wait(36);
      if(aborted(token))throw ABORT;
    }
    await nap(p.warm,token);
  }
  // 让镜头跟着当前动作走：接线框住电路箱和线两端，仪表操作对准对应仪器，记录表对准报告。
  async function aim(step,p,token){
    if(!step||step.action==='task'){await settleView(p,token);return;}
    const cmd=step.automation;
    if(cmd?.type==='lead'||cmd?.type==='patch'){
      const pts=wiringPoints(step);
      hideCursor();
      if(assist.wiring)assist.wiring(pts);
      else focus('board');
    }else{
      const station=stationOf(step);
      if(station){
        const already=typeof assist.focused==='string'&&assist.focused===station;
        if(!already){hideCursor();focus(station);}
      }
    }
    await settleView(p,token);
  }
  async function cursorMove(world,p,token,duration){
    const c=cur();
    if(!c||!world||!c.moveTo)return;
    c.show?.();
    await c.moveTo(world,{duration:duration??p.move});
    if(aborted(token))throw ABORT;
  }
  async function cursorRing(slot,world){
    const c=cur();if(!c)return;
    if(c.setRing)c.setRing(slot,world);
  }
  async function cursorPress(p,token){
    const c=cur();if(!c||!c.press)return;
    c.press();
    await nap(p.press,token);
    c.release?.();
    await nap(36,token);
  }

  // ---------- 报告步骤：把当前这一格 / 整张表填好（仅点「帮我做这一步」时触发） ----------
  async function completeReport(step){
    if(courseId()==='00'){record(step,true);return true;}
    const startId=step.id;
    const now=()=>{refresh();return getStep();};
    const moved=()=>{const s=now();return !s||s.id!==startId;};
    const anchor=step.anchor??{};
    // 实验 09：逐格填写
    if(anchor.field!==undefined&&anchor.page!==undefined){
      const page=anchor.page,field=anchor.field;
      if(manualReportField(courseId(),page,field)){
        skipStep?.(step);
        status='姓名和学号需要你本人填写，已跳过这一步。';
        refresh();
        return moved();
      }
      const answer=reportAnswerFor({courseId:courseId(),step,report,captures:getCaptures?.()??{}});
      if(answer.value===undefined||answer.value===null||answer.value==='')return false;
      report.setFields([{page,field,value:answer.value}]);
      await wait(50);refresh();
      if(moved()){status='';return true;}
      return false;
    }
    // 实验 01：记录表单元格（含手写判定格）
    if(anchor.page!==undefined&&anchor.row!==undefined&&anchor.column!==undefined){
      const answer=reportAnswerFor({courseId:courseId(),step,report,captures:getCaptures?.()??{}});
      if(answer.value===undefined||answer.value===null||answer.value==='')return false;
      if(!report.setCell(anchor.page,anchor.row,anchor.column,answer.value))return false;
      await wait(50);refresh();
      return moved();
    }
    // 实验 02 / 05 / 08：整张记录表一次填好（实测格用当前 captures，其余为计算结果与标准笔迹）
    const answer=reportAnswerFor({courseId:courseId(),step,report,captures:getCaptures?.()??{}});
    if(!Array.isArray(answer.entries)||!answer.entries.length)return false;
    report.setFields(answer.entries);
    await wait(80);refresh();
    if(moved())return true;
    status='记录表已按当前实测数据尽量填写；先完成前面的测量才能填满。';
    refresh();
    return false;
  }

  // ---------- 执行单步动作并同步演出；返回 moved / repeat / waiting / manual / blocked ----------
  async function performStep(step,mode,token,reaim=true){
    const p=TIMING[mode],c=cur();
    const startId=step.id;
    const stepNow=()=>{refresh();return getStep();};
    const live=()=>{const s=stepNow();return s&&s.id===startId?s:null;};
    const moved=()=>{const s=stepNow();return !!s&&s.id!==startId;};
    if(reaim)await aim(step,p,token);
    let s=live();
    if(!s)return 'moved';

    if(s.automation?.type==='lab00View'){
      if(s.automation.stage==='focus'){
        for(const station of ['gen','scope']){
          await aim({anchor:{station}},p,token);
          focus('home');
          await settleView(p,token);
        }
      }else{
        focus('home');
        await settleView(p,token);
      }
      return apply(s)&&moved()?'moved':'blocked';
    }

    // 打开讲义
    if(s.action==='task'){
      const pt=locate({type:'task',station:'task'});
      if(c){
        c.show?.();
        await cursorMove(pt,p,token);
        await cursorRing(0,pt);
        await nap(p.hold,token);
        await cursorPress(p,token);
        c.clearRings?.();
        c.flash?.(pt);
      }
      if(aborted(token))throw ABORT;
      openHandout?.();
      await nap(p.taskWait,token);
      const dlg=document.querySelector('dialog.original-reader[open]');
      if(dlg){try{dlg.close();}catch{dlg.querySelector('.original-close')?.click();}}
      await nap(mode==='demo'?240:120,token);
      if(sandbox){sandbox.taken=true;refresh();return moved()?'moved':'blocked';}
      refresh();
      if(getStep()?.id===startId){markTaskRead?.();await nap(70,token);refresh();}
      return moved()?'moved':'blocked';
    }
    if(s.action==='result'){showResults?.();return 'manual';}
    if(s.action==='submit'){
      if(courseId()==='00')return 'manual';
      const pt=locate(s.anchor);
      if(c){
        c.show?.();await cursorMove(pt,p,token);await cursorRing(0,pt);
        await nap(p.hold,token);await cursorPress(p,token);
        c.clearRings?.();c.flash?.(pt);
      }
      if(aborted(token))throw ABORT;
      for(let i=0;i<(mode==='demo'?4:40)&&assist.ready===false;i++)await nap(90,token);
      submitNow?.();
      await nap(mode==='demo'?260:150,token);refresh();
      return moved()?'moved':'manual';
    }
    // 记录表：先让镜头和光标“落到纸上”，再填写
    if(s.action==='report'||s.action==='openReport'){
      const pt=locate(s.anchor);
      if(c){
        c.show?.();await cursorMove(pt,p,token);await cursorRing(0,pt);
        await nap(p.hold,token);await cursorPress(p,token);
        c.clearRings?.();c.flash?.(pt);
      }
      if(aborted(token))throw ABORT;
      if(s.action==='openReport'){
        if(mode==='helper'){
          refresh();
          const ok=await completeReport(s);
          return ok?'moved':'blocked';
        }
        end(true);return 'manual';
      }
      if(mode==='helper'){
        refresh();
        const ok=await completeReport(s);
        return ok?'moved':'blocked';
      }
      // 演示：写入沙盒占位值，不碰真实报告
      const a=s.anchor??{};
      if(a.column!==undefined&&a.page!==undefined){
        sandbox.values[a.page+'/'+a.row+'/'+a.column]='演示值';
      }else if(!record(s,true)){
        if(s.phase===1||s.phase>=7)sandbox.values[a.page+':'+a.field]='演示跳过手写';
        else {status='没有实测值可写入这一格。'+s.text;refresh();return 'manual';}
      }
      await nap(p.afterMove,token);
      refresh();
      return moved()?'moved':'repeat';
    }
    // 读数确认
    if(s.action==='capture'){
      let attemptsLeft=mode==='helper'?12:1;
      while(attemptsLeft-->0){
        if(aborted(token))throw ABORT;
        const fresh=live();if(!fresh)return 'moved';
        if(assist.ready===false){
          if(mode==='helper'){await nap(120,token);continue;}
          return 'waiting';
        }
        const pt=locate(fresh.anchor);
        if(c){
          c.show?.();
          await cursorMove(pt,p,token);
          await cursorRing(0,pt);
          await nap(p.read,token);
          await cursorPress(p,token);
          c.clearRings?.();
          c.flash?.(pt);
        }
        if(aborted(token))throw ABORT;
        const now=live();if(!now)return 'moved';
        if(!capture(now,true)){
          if(mode==='helper'){await nap(120,token);continue;}
          return 'waiting';
        }
        await nap(p.afterMove,token);
        refresh();
        return moved()?'moved':'repeat';
      }
      return 'waiting';
    }
    if(!s.automation){
      if(s.waiting)return 'waiting';
      status=s.text??'';
      refresh();
      return 'manual';
    }
    const cmd=s.automation;

    // 表笔 / 探头接线：点起点 → 拉出线 → 移到目标孔 → 点下接通
    if(cmd.type==='lead'){
      const current=assist.leadPort?.(cmd.id)??null;
      const start=current?locate({type:'port',id:current,station:'board'}):locate({type:'lead',id:cmd.id,station:'board'});
      const end=cmd.port?locate({type:'port',id:cmd.port,station:'board'}):null;
      if(c){
        c.show?.();
        await cursorMove(start,p,token);
        await cursorRing(0,start);
        await nap(p.hold,token);
        await cursorPress(p,token);
        if(end){
          c.wireFrom?.(start);
          await cursorMove(end,p,token,p.drag);
          await cursorRing(1,end);
          await nap(p.hold,token);
          await cursorPress(p,token);
          c.wireEnd?.();
          await nap(110,token);
          c.clearRings?.();
          c.flash?.(end);
        }else{
          c.clearRings?.();
          c.flash?.(start);
        }
      }
      if(aborted(token))throw ABORT;
      for(let i=0;i<(mode==='demo'?4:30)&&assist.busy;i++)await nap(70,token);
      const ok=apply(s);
      await nap(p.after,token);
      refresh();
      if(moved())return 'moved';
      return ok?'repeat':'blocked';
    }
    // 跳线：接通时点 A → 拉线 → 点 B；拆除时点插头
    if(cmd.type==='patch'){
      const aPt=locate(s.anchor),bPt=s.secondary?locate(s.secondary):null;
      if(c){
        c.show?.();
        await cursorMove(aPt,p,token);
        await cursorRing(0,aPt);
        await nap(p.hold,token);
        await cursorPress(p,token);
        if(cmd.connected&&bPt){
          c.wireFrom?.(aPt);
          await cursorMove(bPt,p,token,p.drag);
          await cursorRing(1,bPt);
          await nap(p.hold,token);
          await cursorPress(p,token);
          c.wireEnd?.();
          await nap(110,token);
          c.clearRings?.();
          c.flash?.(bPt);
        }else{
          c.clearRings?.();
          c.flash?.(aPt);
        }
      }
      if(aborted(token))throw ABORT;
      const ok=apply(s);
      await nap(p.after,token);
      refresh();
      if(moved())return 'moved';
      return ok?'repeat':'blocked';
    }
    // 旋钮/档位/开关/芯片：光标移到控件上点击一次
    if(cmd.type==='setting'||cmd.type==='casePower'||cmd.type==='chip'){
      const pt=locate(s.anchor);
      if(c){
        c.show?.();
        await cursorMove(pt,p,token);
        await cursorRing(0,pt);
        await nap(p.hold,token);
        await cursorPress(p,token);
        c.clearRings?.();
        c.flash?.(pt);
      }
      if(aborted(token))throw ABORT;
      const ok=apply(s);
      await nap(p.after,token);
      refresh();
      if(moved())return 'moved';
      return ok?'repeat':'blocked';
    }
    // 连续调节（调压旋钮、AUTO SET 等）：光标停在控件上连续点按
    if(cmd.type==='adjust'||cmd.type==='device'){
      const pt=locate(s.anchor);
      if(reaim&&c){
        c.show?.();
        await cursorMove(pt,p,token);
        await cursorRing(0,pt);
        await nap(p.hold,token);
      }
      const rounds=mode==='helper'?60:1;
      let applied=false;
      for(let i=0;i<rounds;i++){
        if(aborted(token))throw ABORT;
        const fresh=live();if(!fresh)return 'moved';
        if(assist.busy){await nap(mode==='helper'?70:50,token);if(mode==='demo')return 'repeat';continue;}
        if(assist.ready===false){await nap(mode==='helper'?100:70,token);if(mode==='demo')return 'repeat';continue;}
        await cursorPress(p,token);
        const ok=apply(fresh);
        if(ok)applied=true;
        if(mode==='helper')c?.flash?.(pt);
        await nap(mode==='helper'?40:Math.min(p.after,200),token);
        refresh();
        if(moved()){c?.clearRings?.();return 'moved';}
        if(!ok&&mode==='demo'){c?.clearRings?.();return 'blocked';}
      }
      if(aborted(token))throw ABORT;
      if(mode==='helper')c?.clearRings?.();
      await nap(mode==='helper'?40:p.after,token);
      refresh();
      if(moved())return 'moved';
      return applied||mode==='helper'?'repeat':'blocked';
    }
    return 'blocked';
  }

  async function helperStep(first,token){
    const startId=first.id;
    const stepNow=()=>{refresh();return getStep();};
    const moved=()=>{const s=stepNow();return !s||s.id!==startId;};
    let idle=0;
    for(let i=0;i<260;i++){
      if(aborted(token))throw ABORT;
      const s=stepNow();
      if(!s||s.id!==startId)return true;
      if(s.complete)break;
      if(s.action==='result'){showResults?.();return false;}
      if(s.waiting&&!s.automation&&s.action!=='capture'){
        if(i===0)await aim(s,TIMING.helper,token);
        await nap(140,token);
        if(++idle>90)break;
        continue;
      }
      if(s.automation){
        if(assist.busy){await nap(70,token);if(++idle>150)break;continue;}
        if(assist.ready===false){await nap(100,token);if(++idle>80)break;continue;}
        idle=0;
        const r=await performStep(s,'helper',token,i===0);
        if(r==='moved'||moved())return true;
        if(r==='blocked'||r==='manual')break;
        await nap(40,token);
        continue;
      }
      if(['task','capture','report','openReport','submit'].includes(s.action)){
        const r=await performStep(s,'helper',token,i===0);
        if(r==='moved'||moved())return true;
        if(r==='blocked'||r==='manual')break;
        await nap(70,token);
        continue;
      }
      break;
    }
    refresh();
    if(getStep()?.id!==startId)return true;
    status='这一步需要你手动操作一下。';
    return false;
  }

  // 每点一次只完成当前这一步；执行中再次点击会排队，等这一步结束后继续做下一步。
  async function auto(){
    if(sandbox||isBrowsing())return;
    if(busy){queued=true;refresh();return;}
    const first=getStep();
    if(!first)return;
    status='';busy=true;queued=false;
    const token=runToken;
    try{
      let current=first,guard=0;
      while(current&&guard++<8){
        queued=false;
        const ok=await helperStep(current,token);
        if(aborted(token))return;
        refresh();
        if(!ok)break;
        const next=getStep();
        if(!next||next.id===current.id||next.action==='result')break;
        if(!queued)break;
        current=next;
      }
    }catch(err){
      if(err!==ABORT){console.error('[帮我做这一步]',err);status='这一步没有自动完成，请再点一次或手动操作。';}
    }
    finally{busy=false;hideCursor();if(!aborted(token))refresh();}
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
    runToken++;
    hideCursor();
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
    runToken++;
    hideCursor();
    const bench=assist.snapshot();
    sandbox={bench,taken:false,captures:{},values:{}};
    runUntil=target;
    demo='playing';status='';attempts=0;lastStep='';
    assist.restore(initial,true);
    refresh();
    schedule(900);
  }
  function stepDemo(){
    if(!sandbox||!['playing','paused'].includes(demo)||busy)return;
    if(assist?.ready===false){
      status='等待当前接线和旋钮状态的电路计算完成…';
      refresh();schedule(120);return;
    }
    const step=getStep();
    if(!step)return;
    if(assist.busy){schedule(180);return;}
    if(runUntil!==null&&getIndex(step)>=runUntil){
      runUntil=null;demo='paused';status='已演示到所选位置。可单步、继续或退出。';hideCursor();refresh();return;
    }
    if(['submit','result','openReport'].includes(step.action)){end(true);return;}
    if(step.id!==lastStep){attempts=0;lastStep=step.id;}
    busy=true;
    const token=runToken,p=TIMING.demo;
    status='正在演示：'+step.title;refresh();
    performStep(step,'demo',token,true).then(result=>{
      busy=false;
      if(aborted(token))return;
      refresh();
      if(demo!=='playing')return;
      const now=getStep();
      if(!now)return;
      if(result==='moved'){attempts=0;schedule(760);return;}
      if(result==='repeat'){
        attempts=0;
        const same=now.id===step.id;
        const slow=same&&!['adjust','device'].includes(step.automation?.type);
        schedule(slow?620:p.repeat);
        return;
      }
      if(result==='waiting'){
        if(++attempts>60){demo='paused';status='演示停在「'+step.title+'」。'+(step.text??'');hideCursor();refresh();}
        else schedule(p.noop);
        return;
      }
      if(result==='manual'){
        demo='paused';hideCursor();
        if(!status)status='演示停在「'+step.title+'」。'+(step.text??'');
        refresh();return;
      }
      if(++attempts>16){demo='paused';status='演示停在「'+step.title+'」。'+(step.text??'');hideCursor();refresh();}
      else schedule(360);
    }).catch(err=>{
      busy=false;
      if(err===ABORT)return;
      console.error('[演示]',err);
      if(demo==='playing'){
        demo='paused';status='演示停在这一步，请点「帮我做这一步」继续。';hideCursor();refresh();
      }
    });
  }
  function toggle(){
    if(demo==='playing'){clearTimer();demo='paused';hideCursor();refresh();}
    else if(demo==='paused'){demo='playing';status='';attempts=0;refresh();schedule(150);}
    else start();
  }
  return {
    auto,recordCurrent,capture,start,toggle,end,stepDemo,saveCheckpoint,returnTo,resume,
    get restoring(){return restoring;},
    get busy(){return busy||assist.busy;},
    get sandbox(){return sandbox;},
    get locked(){return !!sandbox;},
    get status(){return status;},
    get demo(){return demo;},
    view(step){
      return {canAuto:courseId()!=='00'||step?.action!=='submit',canRecord:courseId()!=='00'&&entriesFor(step).length>0&&!isBrowsing(),demo,
        busy:busy||assist.busy,running:busy,
        status:status||(sandbox?'演示使用独立读数，退出后恢复工作台。':'')};
    },
    dispose(){clearTimer();cancelRun();}
  };
}
