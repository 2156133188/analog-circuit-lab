import * as THREE from 'three';
import {getLab01Step,scoreLab01,lab01Specs} from './guide-lab01.js';
import {createTimeline,createTimelineTools,timelineIndex,timelineEntries} from './guide-timeline.js';
import {createGuideAssist} from './guide-assist.js';

const storageKey='modian-guided-01-original-report-v1';
const lab01Phases=['领任务','并联接线','测量并记录','器件测试','提交报告'];

export function createGuide({camera,canvas,report,read,anchor,visible,focus,focusLead,task,onTrace,lesson,assist,cursor,onFrame}){
  const phases=lesson?.phases??lab01Phases;
  const progressKey=lesson?'modian-guided-progress-v1-'+lesson.id+'-'+(lesson.mode??'case'):storageKey;
  const root=document.createElement('aside');
  root.className='lab-guide';root.hidden=true;
  root.innerHTML=`
    <section class="guide-card" aria-label="实验引导">
      <div class="guide-kicker"><span>实验一 · 操作时间线</span><span class="guide-count"></span><button type="button" class="guide-collapse" data-collapse aria-label="收起引导面板" title="收起/展开引导面板">‹</button></div>
      <div class="guide-progress" aria-hidden="true">${'<i></i>'.repeat(phases.length)}</div>
      <div class="guide-timeline-frame">
        <ol class="guide-timeline" aria-label="实验操作，滚动查看前后步骤" tabindex="0"></ol>
      </div>
      <div class="guide-timeline-controls">
        <button type="button" data-step-back aria-label="回到上一步">上一步</button>
        <button type="button" data-current>回到当前操作</button>
        <button type="button" data-step-forward aria-label="跳到下一步">下一步</button>
      </div>
      <div class="guide-preview" hidden><strong></strong><p></p><div><button type="button">查看位置</button><button type="button" data-jump>跳到此步</button></div></div>
      <p class="guide-browse-note" hidden></p>
      <div class="guide-live">
      <h2 aria-live="polite"></h2><p class="guide-summary"></p>
      <p class="guide-details" hidden></p>
      <div class="guide-actions">
        <button class="guide-primary" hidden></button><button data-locate>找位置</button>
        <button data-more hidden>看做法</button><button data-peek hidden></button><button data-trace hidden>追踪这根线</button>
      </div>
      <div class="guide-scratch" hidden></div>
      </div>
    </section>
    <svg class="guide-link" width="100%" height="100%" aria-hidden="true"><path/><path/></svg>
    <div class="guide-target" hidden aria-hidden="true"><i></i><b></b><span></span></div>
    <div class="guide-secondary" hidden aria-hidden="true"></div>
    <div class="guide-cues" hidden></div>
    <div class="guide-bubble" hidden aria-hidden="true"><p><span class="guide-copy-size"></span><span class="guide-copy"></span></p></div>
    <dialog class="paper-editor guide-result"><header><h2>实验报告核对</h2></header><p></p><ul></ul><footer><button type="button">返回实验台</button></footer></dialog>`;
  document.body.append(root);
  const card=root.querySelector('.guide-card'),heading=card.querySelector('h2');
  const live=card.querySelector('.guide-live'),actions=card.querySelector('.guide-actions');
  const browseNote=card.querySelector('.guide-browse-note');
  const summary=card.querySelector('.guide-summary');
  if(lesson)card.querySelector('.guide-kicker span').textContent=lesson.title;
  let browsedIndex=null,activeStep=null,connectionBusy=false;
  const orderOf=current=>lesson?.orderOf?.(current)??lesson?.timelineIndex?.(current)??timelineIndex(current);
  const timelineCount=(lesson?.timeline??timelineEntries).length;
  const updateTimeline=createTimeline(card,focus,lesson?.timeline,{
    phases,
    onJump(index,entry){if(helper?.locked||navigating)return;jumpToTimeline(index,entry?.[0]);},
    onCurrent:()=>{navStatus='';exitBrowse();}
  });
  let helper=null,timelineTools=null;
  const bubble=root.querySelector('.guide-bubble');
  const speech=bubble.querySelector('.guide-copy'),speechSize=bubble.querySelector('.guide-copy-size');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  let typing=null;
  const target=root.querySelector('.guide-target'),tag=target.querySelector('span');
  const secondary=root.querySelector('.guide-secondary');
  const line=root.querySelector('.guide-link');
  const paths=line.querySelectorAll('path');
  const details=card.querySelector('.guide-details'),more=card.querySelector('[data-more]');
  const locate=card.querySelector('[data-locate]'),trace=card.querySelector('[data-trace]');
  const primary=card.querySelector('.guide-primary'),peek=card.querySelector('[data-peek]');
  const scratch=card.querySelector('.guide-scratch'),collapseButton=card.querySelector('[data-collapse]'),cues=root.querySelector('.guide-cues');
  collapseButton.onclick=()=>{
    const collapsed=card.classList.toggle('collapsed');
    collapseButton.textContent=collapsed?'›':'‹';
    collapseButton.setAttribute('aria-label',collapsed?'展开引导面板':'收起引导面板');
    layoutDirty=true;wake();
  };
  const receipt=root.querySelector('dialog');
  // 文字气泡不再带头像；保留一个空实现，让原有调用处（show/react/look）可直接复用。
  const avatar={show(){},react(){},look(){},dispose(){}};
  const resultAvatar={show(){},react(){},dispose(){}};
  const local=new THREE.Vector3(),projected=new THREE.Vector3();
  let step,taken=false,active=false,captures={},submitted=null,forced=false,detailsOpen=false,lastSide=-1;
  let reaction=null,flashUntil=0,keySignature='',lastFrame=0,guideStatus='';
  let layoutDirty=true,sceneDialog=false,linger=null;
  let skippedRows=new Set(),skippedFields=new Set(),skippedSteps=new Set();
  let navigating=false,navStatus='';
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const wake=()=>onFrame?.();
  function persistProgress(){
    return {taken,captures:structuredClone(captures),submitted:structuredClone(submitted),
      skippedRows:[...skippedRows],skippedFields:[...skippedFields],skippedSteps:[...skippedSteps]};
  }
  function restoreProgress(saved){
    taken=saved.taken;captures=structuredClone(saved.captures);submitted=structuredClone(saved.submitted);
    skippedRows=new Set(saved.skippedRows??[]);skippedFields=new Set(saved.skippedFields??[]);skippedSteps=new Set(saved.skippedSteps??[]);
    save();
  }
  function exitBrowse(){browsedIndex=null;refresh();}
  if(assist){
    helper=createGuideAssist({lesson,assist,report,cursor,point:anchor,refresh:()=>{refresh();layoutDirty=true;},
      focus:name=>name==='record'?focus('record'):focus(name),onCapture:capture=>{captures[capture.key]=[...capture.reading];save();},
      onReset:restoreProgress,persistent:persistProgress,getStep:()=>activeStep,
      getIndex:current=>orderOf(current),isBrowsing:()=>browsedIndex!==null,exitBrowse,
      getCaptures:()=>captures,openHandout:()=>task(),markTaskRead:taskRead,
      skipStep:markStepSkipped,submitNow,showResults:()=>showResults(true)
      });
    timelineTools=createTimelineTools(card,{
      onAuto:()=>helper.auto(),onRecord:()=>helper.recordCurrent(),onDemoToggle:()=>helper.toggle(),
      onDemoStop:()=>helper.end(),onDemoStep:()=>helper.stepDemo()
    });
  }
  try {
    const saved=JSON.parse(localStorage.getItem(progressKey));
    if(saved){
      taken=Boolean(saved.taken);captures=saved.captures??{};submitted=saved.submitted??null;
      skippedRows=new Set(saved.skippedRows??[]);skippedFields=new Set(saved.skippedFields??[]);skippedSteps=new Set(saved.skippedSteps??[]);
    }
  } catch {}
  function save(){
    try{
      localStorage.setItem(progressKey,JSON.stringify({taken,captures,submitted,
        skippedRows:[...skippedRows],skippedFields:[...skippedFields],skippedSteps:[...skippedSteps]}));
      guideStatus='';
    }catch{guideStatus='本地存储不可用，本次核对只保留在当前窗口。';}
  }
  function showResults(celebrate=false){
    const result=submitted;
    if(!result)return;
    receipt.querySelector('p').textContent=lesson?
      '成绩 '+result.score+' / 100 · '+result.errors.length+' 项需要复核。'+(guideStatus?' '+guideStatus:''):
      '成绩 '+result.score+' / 100 · '+result.correct+' / '+result.total+' 个数据与实测相符。'+(guideStatus?' '+guideStatus:'');
    const list=receipt.querySelector('ul');list.replaceChildren();
    for(const item of result.errors){
      const li=document.createElement('li'),button=document.createElement('button');
      button.type='button';button.textContent='复核 '+item.label;
      button.onclick=()=>{
        submitted=null;
        save();receipt.close();refresh();
        if(lesson&&item.page!==undefined){
          report.openGuide(item.page,item.field);
          focus('record');
        }else{
          const key=item.page===0?'signal:'+item.row:'device:'+item.row+':'+item.col;
          delete captures[key];save();refresh();focus('home');
        }
      };
      li.append(button);list.append(li);
    }
    receipt.showModal();
    resultAvatar.show(true);
    resultAvatar.react(celebrate?'burst':'idle','heureux');
  }
  function viewValues(){
    if(!skippedRows.size&&!skippedFields.size)return report.values;
    const values={...report.values};
    for(const key of skippedFields)values[key]='—';
    for(const key of skippedRows){
      const [page,row]=key.split('/');
      for(let col=1;col<=8;col++)values[page+'/'+row+'/'+col]='—';
    }
    return values;
  }
  function activeIndex(){
    if(activeStep?.id==='done')return timelineCount-1;
    const idx=orderOf(activeStep);
    return idx>=0?idx:lesson?.timelineIndex?.(activeStep)??idx;
  }
  function captureReady(reading){
    return Boolean(reading?.length)&&!reading.some(value=>value==null||
      (typeof value==='number'&&!Number.isFinite(value))||
      (Array.isArray(value)&&value.some(row=>!Array.isArray(row)||row.some(point=>!Number.isFinite(point)))));
  }
  function skipReportStep(current){
    if(lesson)skippedSteps.add(current.id);
    const a=current.anchor;
    if(a?.type==='report'){
      if(a.field!==undefined)skippedFields.add(a.page+':'+a.field);
      else if(a.page!==undefined&&a.row!==undefined)skippedRows.add(a.page+'/'+a.row);
    }else if(a?.page!==undefined&&a?.row!==undefined)skippedRows.add(a.page+'/'+a.row);
  }
  // Jumping ahead is not a locked gate: quickly perform the skipped bench actions
  // and capture readings so the target step is genuinely usable, while leaving
  // every written report cell untouched.
  async function runForward(target,targetId=null){
    const maxSteps=Math.max(220,timelineCount*8);
    let lastId='',stuck=0,waited=0;
    for(let guard=0;guard<maxSteps;guard++){
      refresh();
      if(!activeStep||activeStep.id==='done')break;
      const idx=activeIndex(),exact=orderOf(activeStep);
      if(targetId&&activeStep.id===targetId)break;
      if(exact>=0&&exact>=target)break;
      if(exact>=0)helper?.saveCheckpoint(exact);
      const current=activeStep;
      if(current.id===lastId)stuck++;else{lastId=current.id;stuck=0;waited=0;}
      if(stuck>140){navStatus='这一步需要你手动完成，已停在这里。';break;}
      if(current.action==='task'){taken=true;lesson?.advance?.();save();continue;}
      if(current.action==='capture'){
        if(!captureReady(current.reading)){
          if(++waited>70){navStatus='仪器读数还没有稳定，已停在这里。';break;}
          await wait(90);continue;
        }
        captures[current.key]=[...current.reading];save();continue;
      }
      if(current.action==='report'||current.action==='openReport'){skipReportStep(current);save();continue;}
      if(['submit','result'].includes(current.action))break;
      if(current.automation){
        if(assist.busy){await wait(60);continue;}
        if(assist.ready===false){
          if(++waited>90){navStatus='电路计算还没有完成，已停在这里。';break;}
          await wait(80);continue;
        }
        waited=0;
        if(!assist.apply(current.automation)){navStatus='这一步需要你手动完成，已停在这里。';break;}
        await wait(70);
        for(let tick=0;tick<45&&assist.ready===false;tick++)await wait(60);
        continue;
      }
      if(current.waiting){
        if(++waited>60){navStatus='仪器读数还没有稳定，已停在这里。';break;}
        await wait(100);continue;
      }
      if(current.action==='advance'){lesson?.advance?.();continue;}
      navStatus='这一步需要你手动完成，已停在这里。';break;
    }
    refresh();
  }
  async function jumpToTimeline(target,targetId=null){
    if(!helper||navigating||helper.locked)return;
    target=THREE.MathUtils.clamp(Number(target)||0,0,timelineCount-1);
    navStatus='';linger=null;refresh();
    const currentIndex=orderOf(activeStep??{});
    if(targetId?activeStep?.id===targetId:target===currentIndex){refresh();return;}
    if(target<currentIndex&&currentIndex>=0){
      if(helper.canReturn(target)){
        if(!helper.returnTo(target))navStatus='现在无法回到这一步。';
      }else navStatus='这一步还没有保存的现场，先从当前步骤继续。';
      refresh();return;
    }
    navigating=true;card.dataset.navigating='true';refresh();
    try{await runForward(target,targetId);}finally{navigating=false;delete card.dataset.navigating;refresh();}
    if(!navStatus){
      const station=step?.anchor?.station;
      if(station==='record')focus('record');
      else if(station&&station!=='task')focus(station);
    }
  }
  function refresh(){
    if(!active)return step;
    wake();
    const sandbox=helper?.sandbox;
    const values=sandbox?.values??viewValues();
    const data={...read(),values,captures:sandbox?.captures??captures,taken:sandbox?sandbox.taken:taken,
      submitted:sandbox?null:submitted,skipped:skippedSteps};
    activeStep=lesson?.getStep(data)??getLab01Step(data);
    const next=activeStep,index=activeIndex();
    helper?.saveCheckpoint(index);
    const changed=step?.id!==next.id;
    const previous=step;
    step=next;
    updateTimeline(activeStep,index,{locked:helper?.locked});
    if(!navigating&&changed&&previous&&!linger&&!previous.waiting&&!step.alert&&!step.wrong&&
        orderOf(step)>orderOf(previous)&&!bubble.hidden){
      linger={anchor:previous.anchor,end:performance.now()+490,text:'完成 · '+previous.title};
    }
    if(step.alert||step.wrong)linger=null;
    const signature=[step.id,step.title,step.text,step.action,step.wrong,step.alert].join('|');
    if(changed){
      forced=false;detailsOpen=false;lastSide=-1;
      reaction=null;
      if(!linger)avatar.react(step.alert?'alert':step.waiting?'thinking':step.wrong?'idle':step.phase===1?'notify':'idle',
        step.wrong?'confus':step.phase===1?'curieux':'attentif');
    }
    if(signature!==keySignature){
      keySignature=signature;layoutDirty=true;
      heading.textContent=step.title;
      summary.textContent=step.text;
      card.querySelector('.guide-count').textContent='阶段 '+step.phase+'/'+phases.length+' · '+phases[step.phase-1];
      card.querySelectorAll('.guide-progress i').forEach((part,i)=>part.dataset.state=i<step.phase-1?'done':i===step.phase-1?'now':'');
      primary.hidden=!step.action;
      const labels={task:'打开讲义',capture:'确认本次读数',report:'在记录表填写',submit:'提交报告',result:'查看结果',
        advance:'完成这一步',openReport:'打开记录表'};
      primary.textContent=labels[step.action]??'';
      primary.onclick=perform;
      more.hidden=!step.detail;
      trace.hidden=step.anchor.type!=='lead';
      details.textContent=step.detail??'';
    }
    browseNote.hidden=true;
    live.hidden=false;
    actions.hidden=!!helper?.locked;
    if(details.hidden===detailsOpen)layoutDirty=true;
    details.hidden=!detailsOpen;
    more.setAttribute('aria-expanded',String(detailsOpen));
    const pair=!lesson&&step.action==='capture'&&step.anchor.station==='scope';
    peek.hidden=!pair;
    if(pair){
      const nextView=read().focused==='millivolt'?'scope':'millivolt';
      peek.textContent=nextView==='scope'?'看示波器':'看毫伏表';
      peek.onclick=()=>focus(nextView);
    }
    locate.textContent=forced?'定位当前物件':'找位置';
    card.dataset.alert=String(Boolean(step.alert||step.wrong));
    if(helper){
      const toolView=helper.view(activeStep);
      timelineTools?.({...toolView,busy:toolView.busy||navigating,status:navigating?'正在补齐前面步骤的实验台状态与读数…':(navStatus||toolView.status)});
    }
    if(!lesson){
      const rows=[['device:0:1','二极管 A/B · 红A 黑B'],['device:0:2','二极管 A/B · 红B 黑A'],
        ['device:1:1','三极管 1-2 · 红1 黑2'],['device:1:2','三极管 1-2 · 红2 黑1'],
        ['device:2:1','三极管 1-3 · 红1 黑3'],['device:2:2','三极管 1-3 · 红3 黑1'],
        ['device:3:1','三极管 2-3 · 红2 黑3'],['device:3:2','三极管 2-3 · 红3 黑2']];
      const items=rows.filter(([key])=>captures[key]!==undefined).map(([key,label])=>{
        const value=captures[key][0];
        return '<li><span>'+label+'</span><b>'+(typeof value==='number'?value.toFixed(3)+' V':String(value))+'</b></li>';
      }).join('');
      scratch.hidden=!items;
      if(items)scratch.innerHTML='<div class="guide-scratch-title">器件测量记录 <small>草稿 · 报告只填结论，这里留底备查</small></div><ul>'+items+'</ul>';
    }else scratch.hidden=true;
    return step;
  }
  function perform(){
    navStatus='';
    refresh();
    if(helper?.locked)return;
    helper?.saveCheckpoint(orderOf(activeStep));
    if(activeStep?.automation){helper?.auto();return;}
    if(step.action==='task'){task();return;}
    if(step.action==='advance'){lesson.advance?.();refresh();return;}
    if(step.action==='openReport'){report.open();return;}
    if(step.action==='capture'){
      if(helper){
        const ok=helper.capture(step,true);
        if(ok&&!lesson&&(step.page===0||step.row===0))report.openGuide(step.page,step.row,step.column);
        refresh();return;
      }
      const capture=step;
      captures[capture.key]=[...capture.reading];save();refresh();
      if(capture.page===0||capture.row===0)report.openGuide(capture.page,capture.row,capture.column);
    }else if(step.action==='report'){
      openReport();
    }else if(step.action==='submit'){
      submitNow();
    }else if(step.action==='result')showResults();
  }
  function submitNow(){
    submitted=lesson?.score?.({captures,values:report.values})??scoreLab01(captures,report.values);
    save();refresh();
    showResults(true);
  }
  function taskRead(){
    if(!taken&&!helper?.locked){navStatus='';taken=true;lesson?.advance?.();save();refresh();}
  }
  function markStepSkipped(current){
    if(!current)return;
    skippedSteps.add(current.id);
    save();refresh();
  }
  function openReport(){
    if(step.anchor.field!==undefined)report.openGuide(step.anchor.page,step.anchor.field);
    else report.openGuide(step.anchor.page,step.anchor.row,step.anchor.column);
  }
  function flash(pose,mood,duration=.85){
    layoutDirty=true;reaction=mood;flashUntil=performance.now()+duration*1000;
    avatar.react(pose,mood);wake();
  }
  // 找位置：一次点击就把镜头带到当前目标所在的仪器/箱面，不再需要先点一次“锁定”再点一次。
  function focusRef(ref){
    if(!ref)return focus('home');
    if(ref.type==='task'){task();return;}
    if(ref.type==='lead'){
      const st=ref.station;
      if(st&&!['home','task','record'].includes(st)&&focusLead?.(ref.id,st))return;
      return st&&!['home','task','record'].includes(st)?focus(st):focus('home');
    }
    if(ref.type==='port')return focus('board');
    if(ref.type==='report')return focus('record');
    const station=ref.station??null;
    station?focus(station):focus('home');
  }
  locate.onclick=()=>{
    if(!step)return;
    forced=true;linger=null;layoutDirty=true;
    focusRef(step.anchor);
    flash('idle','curieux');
  };
  more.onclick=()=>{detailsOpen=!detailsOpen;refresh();};
  trace.onclick=()=>{if(step.anchor.type==='lead')onTrace(step.anchor.id);};
  receipt.querySelector('footer button').onclick=()=>receipt.close();
  receipt.addEventListener('close',()=>resultAvatar.show(false));

  function project(point,width,height){
    if(!point)return null;
    local.copy(point).applyMatrix4(camera.matrixWorldInverse);
    if(local.z>=0)return null;
    projected.copy(point).project(camera);
    if(Math.abs(projected.x)>1||Math.abs(projected.y)>1||Math.abs(projected.z)>1)return null;
    return {x:(projected.x+1)*width/2,y:(1-projected.y)*height/2};
  }
  // Edge arrows for objects that are outside the current view: an arrow says which
  // way the probe/port is, and clicking it brings that view back.
  function cueLabel(ref,data){
    if(ref.type==='lead')return data.leadName?.(ref.id)||'表笔';
    if(ref.type==='port')return data.portLabel?.(ref.id)||'接线点';
    if(ref.type==='control')return data.controlLabel?.(ref.id)||step.portName||'面板按键';
    if(ref.type==='display')return ({scope:'示波器',gen:'函数发生器',dmm:'万用表',millivolt:'毫伏表'}[ref.station])||'仪表';
    if(ref.type==='report')return '记录表';
    if(ref.type==='task')return '实验讲义';
    return '';
  }
  function jumpToCue(ref){
    linger=null;forced=true;layoutDirty=true;wake();flash('idle','curieux');
    focusRef(ref);
  }
  function updateCues(data,width,height){
    const wanted=[];
    if(step&&step.id!=='done'&&!step.browse){
      wanted.push({ref:step.anchor,label:cueLabel(step.anchor,data)});
      if(!linger&&step.expected&&step.expected.port){
        const portRef={type:'port',id:step.expected.port,station:'board'};
        wanted.push({ref:portRef,label:data.portLabel?.(step.expected.port)||'接线点'});
      }
    }
    const cardRect=card.getBoundingClientRect();
    const placed=[];
    const seen=new Set();
    for(const item of wanted){
      const world=anchor(item.ref);if(!world)continue;
      const p=project(world,width,height)&&visible(world,item.ref)?project(world,width,height):null;
      if(p)continue;
      const key=item.ref.type+':'+(item.ref.id||item.ref.station||'');
      if(seen.has(key))continue;seen.add(key);
      local.copy(world).applyMatrix4(camera.matrixWorldInverse);
      let dx=local.x,dy=-local.y;
      if(local.z>=0){dx=-dx;dy=-dy;}
      if(Math.hypot(dx,dy)<1e-6){dx=0;dy=1;}
      const cx=width/2,cy=height/2,minX=92,maxX=width-92,minY=80,maxY=height-88;
      const tx=dx>0?(maxX-cx)/dx:dx<0?(minX-cx)/dx:Infinity;
      const ty=dy>0?(maxY-cy)/dy:dy<0?(minY-cy)/dy:Infinity;
      const t=Math.min(tx,ty);
      let x=cx+dx*t,y=cy+dy*t;
      if(x>cardRect.left-132&&y>cardRect.top-28&&y<cardRect.bottom+28){
        if(dx>0)x=cardRect.left-142;
        else y=y<(cardRect.top+cardRect.bottom)/2?cardRect.top-42:cardRect.bottom+42;
      }
      if(x>cardRect.left-126&&y>cardRect.top-24&&y<cardRect.bottom+24){
        y=y<(cardRect.top+cardRect.bottom)/2?cardRect.top-42:cardRect.bottom+42;
      }
      x=THREE.MathUtils.clamp(x,minX,Math.max(minX,width-minX));
      y=THREE.MathUtils.clamp(y,minY,Math.max(minY,height-88));
      placed.push({item,x,y,angle:Math.atan2(dy,dx)*180/Math.PI,label:item.label});
    }
    cues.hidden=!placed.length;
    if(!placed.length){cues.replaceChildren();return;}
    while(cues.children.length<placed.length){
      const button=document.createElement('button');button.type='button';button.className='guide-cue';
      button.innerHTML='<i></i><span></span>';cues.append(button);
    }
    while(cues.children.length>placed.length)cues.lastElementChild.remove();
    placed.forEach((entry,index)=>{
      const button=cues.children[index],arrow=button.querySelector('i'),label=button.querySelector('span');
      label.textContent=entry.label;
      arrow.style.transform='rotate('+entry.angle.toFixed(0)+'deg)';
      button.style.left=entry.x.toFixed(0)+'px';button.style.top=entry.y.toFixed(0)+'px';
      button.title='点击转向：'+entry.label;
      button.onclick=()=>jumpToCue(entry.item.ref);
    });
  }
  function hideCues(){bubble.hidden=true;target.hidden=true;secondary.hidden=true;line.style.visibility='hidden';avatar.show(false);cues.hidden=true;}
  function revealSpeech(message,now,instant){
    if(typing?.message===message)return;
    speechSize.textContent=message; // Keep the final size and wrapping during the reveal.
    if(instant||reducedMotion.matches){
      typing={message,complete:true};
      speech.textContent=message;
      bubble.removeAttribute('data-typing');
      return;
    }
    const letters=segmenter?Array.from(segmenter.segment(message),part=>part.segment):Array.from(message);
    const cadence=Math.min(25,850/Math.max(1,letters.length));
    let time=0;
    const offsets=letters.map(letter=>{
      const at=time;
      time+=cadence+(/[，。！？；、]/.test(letter)?36:0);
      return at;
    });
    typing={message,complete:false,letters,offsets,count:0,start:now};
    speech.textContent='';
    bubble.dataset.typing='true';
    // 气泡自身轻轻弹入即可，不再有头像动画。
    try{bubble.animate([
      {translate:'0 6px',opacity:.55},
      {translate:'0 -1px',opacity:1,offset:.62},
      {translate:'0 0',opacity:1}
    ],{duration:270,easing:'cubic-bezier(.2,.78,.32,1)'});}catch{}
  }
  function tickSpeech(now){
    if(bubble.hidden||!typing||typing.complete)return;
    if(reducedMotion.matches){
      speech.textContent=typing.message;
      typing.complete=true;bubble.removeAttribute('data-typing');return;
    }
    let count=typing.count;
    while(count<typing.letters.length&&now-typing.start>=typing.offsets[count])count++;
    if(count!==typing.count){
      typing.count=count;
      speech.textContent=typing.letters.slice(0,count).join('');
    }
    if(count===typing.letters.length){
      typing.complete=true;
      bubble.removeAttribute('data-typing');
    }
  }
  function frame(now,sceneChanged){
    if(!active||!step)return false;
    const more=()=>Boolean(layoutDirty||(typing&&!typing.complete)||(linger&&now<linger.end)||(reaction&&now<flashUntil));
    // A lead plug/unplug tween only flips the helper button out of "请稍候…" once
    // the animation finishes; refresh as soon as the connection settles.
    if(assist&&!!assist.busy!==connectionBusy){connectionBusy=!!assist.busy;if(!connectionBusy)refresh();}
    layoutDirty||=sceneChanged;
    if(now-lastFrame<40)return more();
    lastFrame=now;
    const dialogOpen=document.hidden||!!document.querySelector('dialog[open]');
    if(dialogOpen!==sceneDialog){sceneDialog=dialogOpen;layoutDirty=true;}
    if(dialogOpen){
      if(layoutDirty)hideCues();
      layoutDirty=false;return false;
    }
    if(reaction&&now>flashUntil){
      reaction=null;layoutDirty=true;
      avatar.react(step.waiting?'thinking':'idle',step.wrong?'confus':'attentif');
    }
    if(linger&&now>=linger.end){
      linger=null;layoutDirty=true;
      avatar.react(step.waiting?'thinking':'idle',step.wrong?'confus':'attentif');
      
    }
    if(!layoutDirty){tickSpeech(now);return more();}
    layoutDirty=false;
    const data=read();
    const ref=linger?.anchor??step.anchor;
    const world=anchor(ref);
    const {clientWidth:width,clientHeight:height}=canvas;
    const projectedPoint=project(world,width,height);
    const real=projectedPoint&&visible(world,ref);
    const closeView=Boolean(data.focused);
    const dmm=data.focused==='dmm';
    card.classList.toggle('guide-offscreen',!real);
    if(step.id==='done'&&!reaction){hideCues();return more();}
    const point=real?projectedPoint:(dmm?{x:width*.12,y:height*.43}:{x:width*.24,y:height*.43});
    // 万用表读数时把目标环移到屏幕下沿，避免圆环压住数字和单位。
    if(real&&!linger&&ref.type==='display'&&ref.station==='dmm')point.y+=50;
    const close=real&&world.distanceTo(camera.position)<43;
    const aimed=!linger&&step.aim&&close;
    const aligned=aimed&&data.candidate===ref.id;
    const quiet=step.subtle&&!forced&&!step.wrong&&!reaction&&!closeView;
    const reading=step.action==='capture'&&data.focused===step.anchor.station&&!forced&&!dmm;
    const blocked=data.interacting&&ref.type==='control'&&!dmm;
    bubble.hidden=!linger&&((aligned&&!forced)||quiet||reading||blocked);
    if(!bubble.hidden){revealSpeech(linger?.text??step.text,now,!!linger);tickSpeech(now);}
    avatar.show(!bubble.hidden);
    target.hidden=!real||(!linger&&(quiet||reading||blocked));
    target.dataset.snap=String(Boolean(aligned||linger));
    target.dataset.alert=String(Boolean(step.alert||step.wrong));
    target.dataset.kind=ref.type;
    target.style.transform='translate('+point.x+'px,'+point.y+'px)';
    tag.textContent=linger?'✓ 已完成':step.aim?step.portName:'';
    const reference=step.secondary&&forced&&!reading?project(anchor(step.secondary),width,height):null;
    secondary.hidden=!reference;
    if(reference){
      secondary.textContent=step.secondary.station==='millivolt'?'毫伏表':'对照仪表';
      secondary.style.transform='translate('+reference.x+'px,'+reference.y+'px)';
    }
    line.style.visibility=bubble.hidden||!real?'hidden':'';
    updateCues(data,width,height);
    if(bubble.hidden)return more();
    bubble.dataset.mood=linger?'done':reaction??(step.wrong?'confus':'attentif');
    const bw=bubble.offsetWidth,bh=bubble.offsetHeight;
    const hud=card.getBoundingClientRect();
    const candidates=[
      {x:point.x+37,y:point.y-bh*.72},
      {x:point.x-bw-37,y:point.y-bh*.72},
      {x:point.x-bw*.53,y:point.y-bh-38},
      {x:point.x-bw*.53,y:point.y+38}
    ];
    const reportView=data.focused==='record';
    const face=['scope','gen','dmm','millivolt'].includes(data.focused);
    const protect=face?{left:width*(dmm?.19:.24),right:width*(dmm?.66:.76),top:height*(dmm?.14:.17),bottom:height*(dmm?.95:.83)}:
      reportView?{left:width*.23,right:width*.77,top:height*.22,bottom:height*.82}:null;
    function overlap(x,y,r){
      return Math.max(0,Math.min(x+bw,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+bh,r.bottom)-Math.max(y,r.top));
    }
    const readingView=step.anchor?.type==='display'||step.action==='capture';
    const targetRect=readingView?{left:point.x-215,right:point.x+215,top:point.y-135,bottom:point.y+135}:
      {left:point.x-46,right:point.x+46,top:point.y-46,bottom:point.y+46};
    const choices=readingView?[...candidates,
      {x:point.x-bw-230,y:point.y-bh*.42},{x:point.x+230,y:point.y-bh*.42},
      {x:point.x-bw*.5,y:point.y+150}]:candidates;
    let winner,score=Infinity;
    choices.forEach((candidate,i)=>{
      const x=THREE.MathUtils.clamp(candidate.x,12,Math.max(12,width-bw-12));
      const y=THREE.MathUtils.clamp(candidate.y,55,Math.max(55,height-bh-22));
      const cost=Math.abs(candidate.x-x)+Math.abs(candidate.y-y)+overlap(x,y,hud)*2.4+overlap(x,y,targetRect)*3.2+
        (protect?overlap(x,y,protect)*.16:0)+(i===lastSide?0:34);
      if(cost<score){winner={x,y,i};score=cost;}
    });
    lastSide=winner.i;
    bubble.style.setProperty('--bubble-x',winner.x+'px');
    bubble.style.setProperty('--bubble-y',winner.y+'px');
    const tailX=THREE.MathUtils.clamp(point.x,winner.x+13,winner.x+bw-13);
    const tailY=THREE.MathUtils.clamp(point.y,winner.y+12,winner.y+bh-12);
    const dx=point.x-tailX,dy=point.y-tailY,len=Math.max(1,Math.hypot(dx,dy));
    const tx=point.x-dx/len*9,ty=point.y-dy/len*9;
    const path='M '+(tailX-dy/len*8)+' '+(tailY+dx/len*8)+' L '+tx+' '+ty+' L '+(tailX+dy/len*7)+' '+(tailY-dx/len*7);
    for(const edge of paths)edge.setAttribute('d',path);
    avatar.look(point.x-winner.x-40,point.y-winner.y-bh/2);
    return more();
  }
  return {
    get step(){return step;},
    get demoLocked(){return !!helper?.locked;},
    stopDemo(){if(helper?.locked)helper.end();},
    refresh,
    frame,
    setActive(value){
      active=value;layoutDirty=true;root.hidden=!value;
      if(value)refresh();
      else {linger=null;reaction=null;hideCues();}
    },
    taskRead,
    connected(id,port){
      if(!port||navigating)return;
      const expected=activeStep?.expected;
      refresh();
      if(expected?.lead!==id)return;
      const valid=expected.physical?port===expected.port:read().equivalent(port,expected.port);
      if(!valid||activeStep.wrong)flash('idle','confus');
      else {
        linger={anchor:{type:'port',id:port,station:'board'},end:performance.now()+520,text:'接好了！'};
        flash('wink','attentif',.52);
      }
    },
    reportChanged(){
      if(submitted)submitted=null;
      const values=report.values??{};
      for(const key of [...skippedFields])if(String(values[key]??'').trim())skippedFields.delete(key);
      for(const key of [...skippedRows]){
        const [page,row]=key.split('/');
        for(let col=1;col<=8;col++)if(String(values[page+'/'+row+'/'+col]??'').trim()){skippedRows.delete(key);break;}
      }
      save();refresh();
    },
    get cardInset(){
      if(!active||root.hidden)return 0;
      const rect=card.getBoundingClientRect();
      if(!rect.width)return 0;
      return Math.max(0,Math.min(innerWidth*.44,innerWidth-rect.left+12));
    },
    dispose(){
      helper?.dispose();avatar.dispose();resultAvatar.dispose();root.remove();
    }
  };
}

