import {reportAnswerFor,manualReportField} from './report-answers.js';
import {formatReportValue} from './report-number.js';

const TIMING={
  demo:{settle:1700,warm:140,move:560,press:150,hold:120,drag:820,read:680,taskWait:1250,after:520,afterMove:420,repeat:280,noop:520},
  helper:{settle:1100,warm:110,move:520,press:130,hold:110,drag:680,read:280,taskWait:680,after:180,afterMove:160,repeat:160,noop:200}
};
const ABORT=Symbol('abort');
const DEMO_SYNC_KEY='lab3d-demo-sync-v1';
const isReportStep=step=>step?.action==='report'||step?.action==='openReport';
const isDemoEnd=step=>step?.action==='submit'||step?.action==='result';
// A field may already be formatted at the instrument's resolution.
const fieldValue=value=>typeof value==='number'?formatReportValue(value):value;
const readingLabel=value=>Array.isArray(value)?'波形':fieldValue(value);
export function createGuideAssist({lesson,assist,report,onNotice,cursor,point,refresh,focus,isViewVisible,onCapture,onReset,persistent,getStep,getIndex,isBrowsing,exitBrowse,
  getCaptures,referenceFor,getValues=()=>report.values,openHandout,markTaskRead,skipStep,submitNow,showResults,checkpointStarts}){
  const completed=new Map();
  let statusTimer;
  function setStatus(message){
    clearTimeout(statusTimer);
    status=message;
    statusTimer=setTimeout(()=>{
      if(status===message&&!sandbox){status='';refresh();}
    },4500);
  }
  const initial=assist.snapshot();
  let demo='idle',sandbox=null,timer=null,status='',busy=false,runUntil=null,attempts=0,lastStep='',runToken=0;
  let demoSync=false,checkpointPending=false,demoHandout=null,demoCompareOpen=false;
  try{demoSync=localStorage.getItem(DEMO_SYNC_KEY)==='true';}catch{}
  const locked=()=>demo==='playing'||demo==='paused';
  const courseId=()=>lesson?.id??'01';
  const checkpointKey='lab3d-checkpoints-v1-'+courseId()+'-'+(lesson?.mode??'case')+(lesson?.progressVersion??'');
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

  function saveCheckpoint(index,force=false){
    if(!Number.isInteger(index)||index<0||sandbox||restoring)return;
    if(assist.busy&&!force)return;
    force=force||checkpointPending;
    checkpointPending=force&&assist.busy;
    if(!force&&completed.has(index))return;
    const entry=index===0&&!force?initialCheckpoint():{bench:assist.snapshot(),progress:persistent(),reportValues:report.snapshotValues()};
    if(force&&index===0)entry.resumeAtStart=true;
    if(!completed.has(index))completed.set(index,index===0?initialCheckpoint():entry);
    if(force||!latest||index>=latest.index)latest={index,entry};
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
    if(!latest||latest.index===0&&!latest.entry.resumeAtStart)return;
    if(!completed.has(latest.index))completed.set(latest.index,latest.index===0?initialCheckpoint():latest.entry);
    restoring=true;
    try{
      assist.restore(latest.entry.bench);
      report.restoreValues(latest.entry.reportValues);
      onReset(latest.entry.progress);
    }finally{restoring=false;}
  }
  function entriesFor(step){
    return (step?.record??[]).filter(({value})=>value!=null&&value!==''&&
      (typeof value!=='number'||Number.isFinite(value)));
  }
  function record(step,automatic){
    const fields=entriesFor(step);
    if(!fields.length)return false;
    if(!sandbox&&(isBrowsing()||assist.busy))return false;
    writeReportFields(fields);
    if(!automatic)setStatus('已记录 · '+fields.map(({value})=>readingLabel(value)).join(' / '));
    return true;
  }
  function capture(step,write){
    refresh();
    const current=getStep();
    if(current?.action!=='capture'||current.id!==step?.id||current.key!==step.key)return false;
    step=current;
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
    if(sandbox){
      sandbox.captures[step.key]=[...step.reading];
      sandbox.references[step.key]=referenceFor(step.key);
    }else onCapture(step);
    if(!sandbox&&!write)setStatus('已确认读数 · '+step.reading.map(readingLabel).join(' / '));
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
  let schematicOpen=false;
  function closeSchematic(){
    if(!schematicOpen)return;
    schematicOpen=false;
    assist.closeSchematic();
  }
  function cancelRun(){runToken++;hideCursor();closeSchematic();}
  function stationOf(step){
    if(step.action==='submit')return 'record';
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
  // 接线时框住电路箱和线两端，操作仪表时对准对应仪器。
  async function aim(step,p,token){
    if(isReportStep(step))return;
    if(!step||step.action==='task'){await settleView(p,token);return;}
    const cmd=step.automation;
    if(cmd?.type==='lab00WiringView'){
      focus('board');
    }else if(cmd?.type==='lead'||cmd?.type==='patch'){
      const pts=wiringPoints(step);
      hideCursor();
      if(assist.wiring)assist.wiring(pts);
      else focus('board');
    }else if(step.anchor?.station==='board'&&assist.wiring){
      hideCursor();
      assist.wiring([locate(step.anchor)]);
    }else{
      const station=stationOf(step);
      if(station&&!isViewVisible?.(step.anchor)){
        hideCursor();
        focus(station);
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

  function writeReportFields(fields){
    const formatted=fields.map(entry=>({...entry,value:fieldValue(entry.value)}));
    if(!sandbox){report.setFields(formatted);return;}
    for(const {page,field,value} of formatted)sandbox.values[page+':'+field]=value;
  }
  function completeReport(step){
    const anchor=step.anchor??{};
    const notice=(message,count)=>{
      setStatus(message);
      onNotice?.(message,{kind:'report',count});
    };
    const prefix=sandbox?'演示写入记录表 · ':'已写入记录表 · ';
    const cellNotice=value=>notice(prefix+step.title+'：'+(Array.isArray(value)?'波形':String(value)),1);
    if(courseId()==='00'){
      if(!record(step,true))return false;
      notice(prefix+'体验卡频率与峰峰值',entriesFor(step).length);
      return true;
    }
    const {page,field,row,column}=anchor;
    if(manualReportField(courseId(),page,field)){
      if(sandbox)sandbox.skipped.add(step.id);
      else skipStep?.(step);
      notice('姓名和学号需本人填写，已跳过这一步',0);
      return true;
    }
    const answer=reportAnswerFor({courseId:courseId(),step,captures:sandbox?.captures??getCaptures?.()??{}});
    if(field!==undefined&&page!==undefined){
      if(answer.value===undefined||answer.value===null||answer.value===''){
        if(!record(step,true))return false;
        notice(prefix+step.title,entriesFor(step).length);
        return true;
      }
      writeReportFields([{page,field,value:answer.value},...(answer.entries??[])]);
      cellNotice(answer.value);
      return true;
    }
    if(row!==undefined&&column!==undefined&&page!==undefined){
      if(answer.value===undefined||answer.value===null||answer.value==='')return false;
      if(sandbox){
        sandbox.values[page+'/'+row+'/'+column]=String(answer.value);
        if(answer.entries)writeReportFields(answer.entries);
      }else if(!report.setCell(page,row,column,answer.value,answer.entries))return false;
      cellNotice(answer.value);
      return true;
    }
    // 实验 02 / 05 / 08 / 09：用确认过的实测读数和计算结果补齐整张表。
    const entries=answer.entries?.filter(({value})=>value!==undefined&&value!==null&&value!=='')??[];
    if(!entries.length){
      if(!record(step,true))return false;
      notice(prefix+step.title,entriesFor(step).length);
      return true;
    }
    writeReportFields(entries);
    notice(prefix+'共 '+entries.length+' 项，可点顶栏「记录表」核对',entries.length);
    return true;
  }

  // ---------- 执行单步动作并同步演出；返回 moved / repeat / waiting / manual / blocked ----------
  async function performStep(step,mode,token,reaim=true){
    const p=TIMING[mode],c=cur();
    const startId=step.id;
    const stepNow=()=>{refresh();return getStep();};
    const live=()=>{const s=stepNow();return s&&s.id===startId?s:null;};
    const moved=()=>{const s=stepNow();return !!s&&s.id!==startId;};
    if(reaim&&!['lab00View','lab00Schematic'].includes(step.automation?.type))await aim(step,p,token);
    if(aborted(token))throw ABORT;
    const s=live();
    if(!s)return 'moved';

    if(s.automation?.type==='lab00View'){
      if(s.automation.stage==='view'){
        focus('home');
        await settleView(p,token);
        assist.showElevation();
        await settleView(p,token);
      }else if(s.automation.stage==='focus'){
        for(const station of ['gen','scope']){
          focus(station);
          await settleView(p,token);
        }
      }
      focus('home');
      await settleView(p,token);
      return apply(s)&&moved()?'moved':'blocked';
    }
    if(s.automation?.type==='lab00Schematic'){
      if(!assist.openSchematic())return 'blocked';
      schematicOpen=true;
      try{await nap(p.taskWait,token);}
      finally{if(!aborted(token))closeSchematic();}
      return moved()?'moved':'blocked';
    }
    if(s.automation?.type==='lab00Waveform'){
      assist.openWaveform(sandbox?.values);
      await nap(p.read,token);
      assist.openWaveform(sandbox?.values);
      const captured=assist.captureWaveform();
      await nap(p.afterMove,token);
      if(mode==='demo'||captured)assist.closeWaveform();
      return captured&&moved()?'moved':'blocked';
    }
    if(s.automation?.type==='lab00Compare'){
      assist.closeWaveform();
      const snapshot=sandbox?{captures:sandbox.references,reportValues:sandbox.values}:undefined;
      if(!report.openCompare(snapshot))return 'blocked';
      demoCompareOpen=mode==='demo';
      await nap(p.taskWait,token);
      if(demoCompareOpen){demoCompareOpen=false;report.close();}
      return moved()?'moved':'blocked';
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
      if(courseId()==='00')report.close();
      openHandout?.();
      const dlg=document.querySelector('dialog.original-reader[open]');
      if(dlg&&mode==='demo'){
        demoHandout=dlg;
        dlg.dataset.demoHandout='';
        dlg.addEventListener('close',()=>delete dlg.dataset.demoHandout,{once:true});
      }
      await nap(p.taskWait,token);
      demoHandout=null;
      if(dlg?.open)dlg.close();
      await nap(mode==='demo'?240:120,token);
      if(sandbox)sandbox.taken=true;
      else markTaskRead?.();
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
    if(isReportStep(s)){
      hideCursor();
      const written=completeReport(s);
      await nap(mode==='demo'?160:p.after,token);
      const next=stepNow();
      if(next?.id!==startId)return 'moved';
      // 实验 01 同一行的各列共用步骤 ID。
      if(written&&next.anchor?.column!==s.anchor?.column)return 'moved';
      if(mode==='demo'){
        status=written?'已填写可用读数。请在记录表核对并补齐其余项目。':'这一步需要在记录表中手动填写。';
        return 'manual';
      }
      return 'blocked';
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

  // 一次点击只处理点击时的步骤。
  async function auto(){
    if(busy||assist.busy||locked()||isBrowsing())return;
    const first=getStep();
    if(!first)return;
    status='';busy=true;
    const token=runToken;
    try{
      refresh();
      await helperStep(first,token);
    }catch(err){
      if(err!==ABORT){console.error('[帮我做这一步]',err);status='这一步没有自动完成，请再点一次或手动操作。';}
    }
    finally{busy=false;hideCursor();if(!aborted(token))refresh();}
  }
  function recordCurrent(){
    if(busy||assist.busy||locked()||isBrowsing())return;
    refresh();
    const step=getStep();
    if(step?.action==='capture')capture(step,true);
    else record(step,false);
    refresh();
  }
  function clearTimer(){clearTimeout(timer);timer=null;}
  function closeDemoReaders(){
    assist.closeWaveform?.();
    demoHandout?.close();
    demoHandout=null;
    if(demoCompareOpen){demoCompareOpen=false;report.close();}
  }
  function end(finished=false){
    if(!locked()){
      if(demo==='finished'&&!finished){
        demo='idle';
        refresh();
      }
      return;
    }
    clearTimer();
    cancelRun();
    closeDemoReaders();
    const previous=sandbox;
    runUntil=null;
    demo=finished?'finished':'idle';
    if(previous){
      // Keep progress isolated until the original bench has been restored.
      restoring=true;
      try{assist.restore(previous.bench,true);}
      finally{restoring=false;sandbox=null;}
      setStatus('演示结束，已恢复你的工作台和报告。');
    }else{
      setStatus(finished?'自动演示完成，数据已写入记录表。':'已退出自动演示，已完成的步骤与数据已保留。');
    }
    refresh();
    if(!previous)saveCheckpoint(getIndex(getStep()),true);
  }
  function schedule(delay=680){
    clearTimer();
    if(demo==='playing')timer=setTimeout(()=>{timer=null;stepDemo();},delay);
  }
  function start(target=null){
    if(locked())end();
    exitBrowse();
    cancelRun();
    // At submission there are no steps left to sync. Replay from the initial
    // bench in isolation, keeping both the student's report and sync preference.
    const replay=isDemoEnd(getStep());
    if(!demoSync||replay)sandbox={bench:assist.snapshot({temporary:true}),replay,taken:false,captures:{},references:{},values:{},skipped:new Set()};
    runUntil=target;
    demo='playing';status='';attempts=0;lastStep='';
    if(sandbox)assist.restore(initial,true);
    refresh();
    if(replay)onNotice?.('正在从头重播，原有记录表将保留。');
    schedule(900);
  }
  function setDemoSync(enabled){
    enabled=Boolean(enabled);
    if(sandbox?.replay||demoSync===enabled)return;
    demoSync=enabled;
    try{localStorage.setItem(DEMO_SYNC_KEY,String(enabled));}catch{}
    if(!locked()){refresh();return;}
    if(demoCompareOpen){demoCompareOpen=false;report.close();}
    if(enabled&&sandbox){
      const {captures,taken,values,skipped}=sandbox;
      restoring=true;
      try{
        const realCaptures=getCaptures?.()??{};
        for(const [key,reading] of Object.entries(captures)){
          if(JSON.stringify(realCaptures[key])!==JSON.stringify(reading))onCapture({key,reading,reference:sandbox.references[key]});
        }
        if(taken)markTaskRead?.();
        const fields=[];
        const realValues=getValues();
        for(const [key,value] of Object.entries(values)){
          if(value==null||value===''||value==='演示值'||value==='演示跳过手写'||
            JSON.stringify(realValues[key])===JSON.stringify(value))continue;
          if(/^\d+:\d+$/.test(key)){
            const [page,field]=key.split(':').map(Number);
            fields.push({page,field,value});
          }else if(/^\d+\/\d+\/\d+$/.test(key)){
            const [page,row,column]=key.split('/').map(Number);
            report.setCell(page,row,column,value);
          }
        }
        if(fields.length)report.setFields(fields);
        for(const id of skipped)skipStep?.({id});
        sandbox=null;
      }finally{restoring=false;}
      status='已开启同步填表：当前演示进度与数据已同步至记录表。';
      onNotice?.(status);
      refresh();
      saveCheckpoint(getIndex(getStep()),true);
      return;
    }
    const progress=persistent();
    saveCheckpoint(getIndex(getStep()),true);
    sandbox={bench:assist.snapshot({temporary:true}),taken:progress.taken,captures:progress.captures,references:progress.references,
      values:structuredClone(getValues()),skipped:new Set(progress.skippedSteps)};
    status='已切回观摩模式：后续演示不再修改真实记录表。';
    onNotice?.(status);
    refresh();
  }
  function stepDemo(){
    if(!locked()||busy)return;
    const step=getStep();
    if(!step)return;
    if(isDemoEnd(step)){end(true);return;}
    if(assist.busy){schedule(180);return;}
    if(runUntil!==null&&getIndex(step)>=runUntil){
      runUntil=null;demo='paused';status='已演示到所选位置。可单步、继续或退出。';hideCursor();refresh();return;
    }
    if(!isReportStep(step)&&assist.ready===false){
      status='等待当前接线和旋钮状态的电路计算完成…';
      refresh();schedule(120);return;
    }
    if(step.id!==lastStep){attempts=0;lastStep=step.id;}
    busy=true;
    const token=runToken,p=TIMING.demo;
    status='正在演示：'+step.title;refresh();
    performStep(step,'demo',token,true).then(result=>{
      busy=false;
      refresh();
      if(aborted(token)){if(locked())schedule(150);return;}
      const now=getStep();
      if(isDemoEnd(now)){end(true);return;}
      if(!sandbox&&(result==='moved'||result==='repeat'))saveCheckpoint(getIndex(now),true);
      if(demo!=='playing')return;
      if(!now)return;
      if(result==='moved'){attempts=0;schedule(isReportStep(step)?200:760);return;}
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
      if(err===ABORT){refresh();if(locked())schedule(150);return;}
      console.error('[演示]',err);
      if(demo==='playing'){
        demo='paused';status='演示停在这一步，可以继续演示或退出后手动操作。';hideCursor();refresh();
      }
    });
  }
  function toggle(){
    if(demo==='playing'){clearTimer();demo='paused';status='已暂停演示。';hideCursor();refresh();}
    else if(demo==='paused'){demo='playing';status='';attempts=0;refresh();if(!busy)schedule(150);}
    else start();
  }
  return {
    auto,recordCurrent,capture,start,toggle,end,stepDemo,setDemoSync,saveCheckpoint,returnTo,resume,
    get restoring(){return restoring;},
    get busy(){return busy||assist.busy;},
    get running(){return busy;},
    get sandbox(){return sandbox;},
    get locked(){return locked();},
    get demoSync(){return demoSync;},
    get status(){return status;},
    get demo(){return demo;},
    view(step){
      const replay=Boolean(sandbox?.replay);
      return {canAuto:courseId()!=='00'||step?.action!=='submit',canRecord:courseId()!=='00'&&entriesFor(step).length>0&&!isBrowsing(),
        demo,demoActive:locked(),demoSync:demoSync&&!replay,replay,
        busy:busy||assist.busy,running:busy,
        status:status||(replay?'重播期间保留原有记录表。':demoSync?'同步填表已开启：演示步骤与数据将真实写入记录表。':'演示使用独立读数，退出后恢复工作台。')};
    },
    dispose(){if(locked())end();clearTimer();clearTimeout(statusTimer);cancelRun();}
  };
}
