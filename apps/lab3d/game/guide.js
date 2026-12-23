import * as THREE from 'three';
import {createAvatar} from './bloub-avatar.js';
import {getLab01Step,scoreLab01} from './guide-lab01.js';
import {createTimeline,createTimelineTools,timelineIndex} from './guide-timeline.js';
import {createGuideAssist} from './guide-assist.js';

const storageKey='modian-guided-01-original-report-v1';
const lab01Phases=['领任务','并联接线','测量并记录','器件测试','提交报告'];

export function createGuide({camera,canvas,report,read,anchor,visible,focus,task,onTrace,lesson,assist}){
  const phases=lesson?.phases??lab01Phases;
  const progressKey=lesson?'modian-guided-progress-v1-'+lesson.id+'-'+(lesson.mode??'case'):storageKey;
  const root=document.createElement('aside');
  root.className='lab-guide';root.hidden=true;
  root.innerHTML=`
    <section class="guide-card" aria-label="实验引导">
      <div class="guide-kicker"><span>实验一 · 操作时间线</span><span class="guide-count"></span></div>
      <div class="guide-progress" aria-hidden="true">${'<i></i>'.repeat(phases.length)}</div>
      <div class="guide-timeline-frame">
        <ol class="guide-timeline" aria-label="实验操作，滚动查看前后步骤" tabindex="0"></ol>
      </div>
      <div class="guide-timeline-controls">
        <button type="button" data-step-back aria-label="查看上一步">上一步</button>
        <button type="button" data-current>回到当前操作</button>
        <button type="button" data-step-forward aria-label="查看下一步">下一步</button>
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
      </div>
    </section>
    <svg class="guide-link" width="100%" height="100%" aria-hidden="true"><path/><path/></svg>
    <div class="guide-target" hidden aria-hidden="true"><i></i><b></b><span></span></div>
    <div class="guide-secondary" hidden aria-hidden="true"></div>
    <div class="guide-bubble" hidden aria-hidden="true"><div class="guide-avatar"></div><p><span class="guide-copy-size"></span><span class="guide-copy"></span></p></div>
    <dialog class="paper-editor guide-result"><header><div class="guide-avatar guide-result-avatar"></div><h2>实验报告核对</h2></header><p></p><ul></ul><footer><button type="button">返回实验台</button></footer></dialog>`;
  document.body.append(root);
  const card=root.querySelector('.guide-card'),heading=card.querySelector('h2');
  const live=card.querySelector('.guide-live'),actions=card.querySelector('.guide-actions');
  const browseNote=card.querySelector('.guide-browse-note');
  const summary=card.querySelector('.guide-summary');
  if(lesson)card.querySelector('.guide-kicker span').textContent=lesson.title;
  let browsedIndex=null,activeStep=null;
  const orderOf=current=>lesson?.timelineIndex?.(current)??timelineIndex(current);
  const updateTimeline=createTimeline(card,focus,lesson?.timeline,{
    onBrowse(index,entry){
      if(helper?.locked)return;
      browsedIndex=index===orderOf(activeStep)?null:index;
      refresh();
      const station=entry?.[3];
      if(station&&station!=='task')focus(station);
    },
    onJump(index){
      if(!helper||helper.locked)return;
      if(helper.canReturn(index)){
        if(helper.returnTo(index))exitBrowse();
      }else helper.start(index);
    },
    onCurrent:()=>exitBrowse()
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
  const receipt=root.querySelector('dialog'),avatar=createAvatar(bubble.querySelector('.guide-avatar'));
  const resultAvatar=createAvatar(receipt.querySelector('.guide-result-avatar'));
  const local=new THREE.Vector3(),projected=new THREE.Vector3();
  let step,taken=false,active=false,captures={},submitted=null,forced=false,detailsOpen=false,lastSide=-1;
  let reaction=null,flashUntil=0,keySignature='',lastFrame=0,guideStatus='';
  let layoutDirty=true,sceneDialog=false,linger=null;
  function persistProgress(){
    return {taken,captures:structuredClone(captures),submitted:structuredClone(submitted)};
  }
  function restoreProgress(saved){
    taken=saved.taken;captures=structuredClone(saved.captures);submitted=structuredClone(saved.submitted);
    save();
  }
  function exitBrowse(){browsedIndex=null;refresh();}
  if(assist&&lesson?.timeline){
    helper=createGuideAssist({lesson,assist,report,refresh:()=>{refresh();layoutDirty=true;},
      focus:name=>name==='record'?focus('record'):focus(name),onCapture:capture=>{captures[capture.key]=[...capture.reading];save();},
      onReset:restoreProgress,persistent:persistProgress,getStep:()=>activeStep,
      getIndex:current=>lesson.timelineIndex(current),isBrowsing:()=>browsedIndex!==null,exitBrowse,
      });
    timelineTools=createTimelineTools(card,{
      onAuto:()=>helper.auto(),onRecord:()=>helper.recordCurrent(),onDemoToggle:()=>helper.toggle(),
      onDemoStop:()=>helper.end(),onDemoStep:()=>helper.stepDemo()
    });
  }
  try {
    const saved=JSON.parse(localStorage.getItem(progressKey));
    if(saved){taken=Boolean(saved.taken);captures=saved.captures??{};submitted=saved.submitted??null;}
  } catch {}
  function save(){
    try{
      localStorage.setItem(progressKey,JSON.stringify({taken,captures,submitted}));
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
  function refresh(){
    if(!active)return step;
    const sandbox=helper?.sandbox;
    activeStep=lesson?.getStep({...read(),values:sandbox?.values??report.values,captures:sandbox?.captures??captures,
      taken:sandbox?sandbox.taken:taken,submitted:sandbox?null:submitted})??getLab01Step({...read(),values:report.values,captures,taken,submitted});
    const activeIndex=orderOf(activeStep);
    helper?.saveCheckpoint(activeIndex);
    const browseEntry=browsedIndex===null?null:lesson?.timeline?.[browsedIndex];
    const next=browseEntry?{id:'browse:'+browseEntry[0],title:browseEntry[1],text:browseEntry[2],
      phase:browseEntry[5]??activeStep.phase,
      anchor:browseEntry[4]??{type:browseEntry[3]==='task'?'task':browseEntry[3]==='record'?'report':'display',
        station:browseEntry[3]},browse:true}:activeStep;
    const changed=step?.id!==next.id;
    const previous=step;
    step=next;
    const canReturn=!!browseEntry&&helper?.canReturn(browsedIndex);
    const jumpLabel=!browseEntry||!helper?'':canReturn?'回到此步':'演示到此步';
    updateTimeline(activeStep,activeIndex,browsedIndex,{locked:helper?.locked,jumpLabel});
    if(!step.browse&&changed&&previous&&!previous.browse&&!linger&&!previous.waiting&&!step.alert&&!step.wrong&&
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
      card.querySelector('.guide-count').textContent=step.phase+' / '+phases.length+' · '+phases[step.phase-1];
      card.querySelectorAll('.guide-progress i').forEach((part,i)=>part.dataset.state=i<step.phase-1?'done':i===step.phase-1?'now':'');
      primary.hidden=!step.action||step.browse;
      const labels={task:'打开讲义',capture:'确认本次读数',report:'在记录表填写',submit:'提交报告',result:'查看结果',
        advance:'完成这一步',openReport:'打开记录表'};
      primary.textContent=labels[step.action]??'';
      primary.onclick=perform;
      more.hidden=!step.detail;
      trace.hidden=step.anchor.type!=='lead';
      details.textContent=step.detail??'';
    }
    browseNote.hidden=!step.browse||!helper;
    live.hidden=!!step.browse;
    actions.hidden=!!helper?.locked;
    if(step.browse&&helper){
      browseNote.textContent=canReturn?'恢复这一步开始时的接线与仪器状态，保留已有报告。':
        '演示会依次执行前面的操作，并在这一步暂停。';
    }
    if(details.hidden===detailsOpen)layoutDirty=true;
    details.hidden=!detailsOpen;
    more.setAttribute('aria-expanded',String(detailsOpen));
    const pair=!lesson&&step.action==='capture'&&step.anchor.station==='scope';
    peek.hidden=!pair;
    if(pair){
      const next=read().focused==='millivolt'?'scope':'millivolt';
      peek.textContent=next==='scope'?'看示波器':'看毫伏表';
      peek.onclick=()=>focus(next);
    }
    locate.textContent=forced?'定位当前物件':'找位置';
    card.dataset.alert=String(Boolean(step.alert||step.wrong));
    timelineTools?.(helper.view(activeStep));
    return step;
  }
  function perform(){
    refresh();
    if(step?.browse||helper?.locked)return;
    helper?.saveCheckpoint(orderOf(activeStep));
    if(activeStep?.automation){helper?.auto();return;}
    if(step.action==='task'){task();return;}
    if(step.action==='advance'){lesson.advance?.();refresh();return;}
    if(step.action==='openReport'){report.open();return;}
    if(step.action==='capture'){
      if(helper){helper.capture(step,false);refresh();return;}
      const capture=step;
      captures[capture.key]=[...capture.reading];save();refresh();
      if(capture.page===0||capture.row===0)report.openGuide(capture.page,capture.row,capture.column);
    }else if(step.action==='report'){
      openReport();
    }else if(step.action==='submit'){
      submitted=lesson?.score?.({captures,values:report.values})??scoreLab01(captures,report.values);save();refresh();
      showResults(true);
    }else if(step.action==='result')showResults();
  }
  function openReport(){
    if(step.anchor.field!==undefined)report.openGuide(step.anchor.page,step.anchor.field);
    else report.openGuide(step.anchor.page,step.anchor.row,step.anchor.column);
  }
  function flash(pose,mood,duration=.85){
    layoutDirty=true;reaction=mood;flashUntil=performance.now()+duration*1000;
    avatar.react(pose,mood);
  }
  locate.onclick=()=>{
    if(!step)return;
    if(forced||card.classList.contains('guide-offscreen')){
      if(step.anchor.type==='task'){task();return;}
      const station=step.anchor.station??(step.anchor.type==='lead'?'home':null);
      if(station)focus(station);
    }
    linger=null;forced=true;flash('idle','curieux');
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
  function hideCues(){
    bubble.hidden=true;target.hidden=true;secondary.hidden=true;line.style.visibility='hidden';avatar.show(false);
  }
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
    const portrait=bubble.querySelector('.guide-avatar');
    portrait.getAnimations().forEach(animation=>animation.cancel());
    portrait.animate([
      {transform:'translateY(8px) scale(.84,.78)',opacity:.65},
      {transform:'translateY(-4px) scale(1.08,.97)',opacity:1,offset:.68},
      {transform:'translateY(0) scale(1,1)',opacity:1}
    ],{duration:310,easing:'cubic-bezier(.2,.78,.32,1)'});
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
    if(!active||!step)return;
    layoutDirty||=sceneChanged;
    if(now-lastFrame<40)return;
    lastFrame=now;
    const dialogOpen=document.hidden||!!document.querySelector('dialog[open]');
    if(dialogOpen!==sceneDialog){sceneDialog=dialogOpen;layoutDirty=true;}
    if(dialogOpen){
      if(layoutDirty)hideCues();
      layoutDirty=false;return;
    }
    if(reaction&&now>flashUntil){
      reaction=null;layoutDirty=true;
      avatar.react(step.waiting?'thinking':'idle',step.wrong?'confus':'attentif');
    }
    if(linger&&now>=linger.end){
      linger=null;layoutDirty=true;
      avatar.react(step.waiting?'thinking':'idle',step.wrong?'confus':'attentif');
      
    }
    if(!layoutDirty){tickSpeech(now);return;}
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
    if(step.id==='done'&&!reaction){hideCues();return;}
    const point=real?projectedPoint:{x:width*.24,y:height*.43};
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
    if(bubble.hidden)return;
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
    const protect=face?{left:width*(dmm?.38:.24),right:width*(dmm?.62:.76),top:height*.17,bottom:height*.83}:
      reportView?{left:width*.23,right:width*.77,top:height*.22,bottom:height*.82}:null;
    function overlap(x,y,r){
      return Math.max(0,Math.min(x+bw,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+bh,r.bottom)-Math.max(y,r.top));
    }
    let winner,score=Infinity;
    candidates.forEach((candidate,i)=>{
      const x=THREE.MathUtils.clamp(candidate.x,12,Math.max(12,width-bw-12));
      const y=THREE.MathUtils.clamp(candidate.y,55,Math.max(55,height-bh-22));
      const cost=Math.abs(candidate.x-x)+Math.abs(candidate.y-y)+overlap(x,y,hud)*.08+
        (protect?overlap(x,y,protect)*.11:0)+(i===lastSide?0:34);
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
  }
  return {
    get step(){return step;},
    get demoLocked(){return !!helper?.locked;},
    stopDemo(){if(helper?.locked)helper.end();},
    refresh,
    frame,
    setActive(value){active=value;layoutDirty=true;root.hidden=!value;if(value)refresh();else {linger=null;reaction=null;hideCues();}},
    taskRead(){if(!taken&&!helper?.locked){taken=true;lesson?.advance?.();save();refresh();}},
    connected(id,port){
      if(!port)return;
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
    reportChanged(){if(submitted){submitted=null;save();}refresh();},
    dispose(){helper?.dispose();avatar.dispose();resultAvatar.dispose();root.remove();}
  };
}

