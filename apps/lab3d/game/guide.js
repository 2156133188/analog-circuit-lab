import * as THREE from 'three';
import {getLab01Step,scoreLab01,reference01,lab01Specs} from './guide-lab01.js';
import {roundReportNumber} from './report-number.js';
import {bindDemoSyncSwitch,buildQuestNodes,createTimeline,createTimelineTools,demoSyncSwitch,helperLabels,timelineIndex,timelineEntries,updateDemoToggle} from './guide-timeline.js';
import {createGuideAssist} from './guide-assist.js';
import {createGuideCoach} from './guide-coach.js';
import {instrumentStep,practiceOptions} from './instrument-guide.js';
import { icon } from './ui/icons.js';

const storageKey='modian-guided-01-original-report-v1';
const lab01Phases=['领任务','并联接线','测量并记录','器件测试','提交报告'];
const stationNames={board:'实验箱',scope:'GDS-1102A-U 示波器',gen:'AFG-2005 函数发生器',
  dmm:'万用表',millivolt:'交流毫伏表',psu:'直流电源',negPsu:'负电源'};
const actionLabels={task:'打开讲义',capture:'确认读数',report:'在记录表填写',submit:'提交报告',
  result:'查看结果',advance:'完成这一步',openReport:'打开记录表填写',wiringView:'拉近接线区'};
const completionLabels={task:'查阅并关闭讲义',capture:'读数稳定后，点击「确认读数」',
  report:'填写并保存记录表中的对应数据',openReport:'打开记录表，填写并保存所需数据',
  submit:'核对数据后，点击「提交报告」',result:'报告已提交，可查看核对结果',advance:'操作完成后，点击「完成这一步」'};

function overlapArea(a,b){
  return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
}

export function createGuide({camera,canvas,report,read,anchor,visible,nearInstrument,meterLabelPositions,focus,onLocate,focusLead,task,onTrace,lesson,assist,cursor,onFrame,onNotice,onIntroComplete,onStep,schematicBounds}){
  const intro=lesson?.id==='00';
  const phases=lesson?.phases??lab01Phases;
  const legacyProgressKey=lesson?'modian-guided-progress-v1-'+lesson.id+'-'+(lesson.mode??'case'):storageKey;
  const progressKey=legacyProgressKey+(lesson?.progressVersion??'');
  const root=document.createElement('aside');
  root.className='lab-guide';root.hidden=true;
  root.innerHTML=`
    <div class="guide-shade" hidden aria-hidden="true"></div>
    <div class="guide-stack">
      <section class="guide-card lab-glass-regular" aria-label="实验引导">
        <div class="guide-kicker">
          <span class="guide-count"></span>
          <strong class="guide-phase-name"></strong>
          <div class="guide-progress" aria-hidden="true">${'<i></i>'.repeat(phases.length)}</div>
        </div>
        <strong class="guide-compact-title"></strong>
        <div class="guide-live" id="guide-task">
          <h2 aria-live="polite"></h2>
          <p class="guide-summary" tabindex="0"></p>
          <dl class="guide-spec-list" tabindex="0">
            <div><dt>对象</dt><dd data-object></dd></div>
            <div><dt>判据</dt><dd data-criterion></dd></div>
          </dl>
        </div>
        <ol class="guide-todo" aria-label="步骤清单" hidden></ol>
        <div class="guide-actions">
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-restore-hints hidden>恢复提示（右键）</button>
          <button type="button" class="lab-btn lab-btn--sm" data-panel-demo-toggle hidden></button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-panel-demo-step hidden>${icon('step-forward')} 单步</button>
          <button type="button" class="lab-btn lab-btn--danger-soft lab-btn--sm" data-panel-demo-stop hidden>${icon('stop')} 退出演示</button>
          ${demoSyncSwitch(true)}
          <button type="button" class="guide-primary lab-btn lab-btn--primary lab-btn--sm" hidden></button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-locate>${icon('crosshair',{size:13})} 定位</button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-trace title="追踪导线" hidden>追踪</button>
          <button type="button" class="lab-btn lab-btn--ghost lab-btn--sm" data-peek hidden><span></span></button>
          <button type="button" class="lab-btn lab-btn--accent-soft lab-btn--sm" data-help-auto hidden>${helperLabels('帮我做')}</button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-panel-record hidden>记录到报告</button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-skip-chip hidden>略过夹片</button>
          <select class="lab-btn lab-btn--toolbar lab-btn--sm" data-practice aria-label="选择可选的仪器调试练习" hidden>
            <option value="">调试练习（可选）</option>
            ${practiceOptions.map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}
          </select>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-end-practice hidden>结束练习</button>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--warning-hover lab-btn--sm guide-reset-step" data-reset-step hidden>${icon('rotate-ccw',{size:13})} 重置本步</button>
          <section class="guide-principle" hidden>
            <button type="button" class="lab-btn lab-btn--ghost lab-btn--sm" data-more aria-controls="guide-principle-copy" aria-expanded="false">为什么这样做</button>
            <p class="guide-details" id="guide-principle-copy" hidden></p>
          </section>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-drawer-toggle aria-controls="guide-drawer" aria-expanded="false" aria-label="任务拓扑">${icon('git-branch',{size:14})} 拓扑</button>
        </div>
        <button type="button" class="guide-collapse lab-btn lab-btn--ghost lab-btn--sm" data-collapse aria-controls="guide-task" aria-expanded="true">收起</button>
        <p class="guide-nav-status" role="status" hidden></p>
      </section>
      <section class="guide-drawer" id="guide-drawer" hidden inert role="dialog" aria-modal="true" aria-labelledby="guide-drawer-title">
        <header class="quest-book-head">
          <div class="quest-book-title"><h2 id="guide-drawer-title">任务拓扑</h2><p>PCB Blueprint · 实验步骤结构</p></div>
          <label class="guide-search">${icon('search',{size:15})}<input type="search" aria-label="搜索全部实验步骤" placeholder="搜索 10 kHz、反相、CH2、调零"><button type="button" class="quest-search-clear" data-search-clear hidden aria-label="清空搜索">${icon('x',{size:13})}</button></label>
          <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm lab-btn--icon" data-drawer-close aria-label="关闭任务拓扑" title="关闭 (Esc)">${icon('x',{size:15})}</button>
        </header>
        <section class="quest-canvas-stage" aria-label="任务拓扑画布">
          <div class="quest-canvas-viewport"><div class="quest-node-layer"></div></div>
          <div class="quest-canvas-controls"><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm lab-btn--icon" data-zoom-out aria-label="缩小">${icon('zoom-out',{size:14})}</button><span data-zoom-reset>100%</span><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm lab-btn--icon" data-zoom-in aria-label="放大">${icon('zoom-in',{size:14})}</button><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-center-current>${icon('target',{size:14})} 定位当前</button><button type="button" class="lab-btn lab-btn--danger-soft lab-btn--sm quest-reset" data-reset-experiment hidden>${icon('rotate-ccw',{size:14})}<span>重置实验</span></button></div>
          <span class="quest-canvas-progress" aria-live="polite"></span>
        </section>
        <aside class="quest-inspector">
          <header class="quest-inspector-head"><span class="quest-inspector-code"></span><span class="quest-inspector-phase"></span><h3 class="quest-inspector-title"></h3><p class="quest-inspector-count"></p><button type="button" class="lab-btn lab-btn--sm" data-node-jump hidden></button></header>
          <div class="guide-timeline-frame"><p class="guide-search-results" role="status" hidden></p><ol class="guide-timeline" aria-label="实验步骤" tabindex="0"></ol><button type="button" class="lab-btn lab-btn--secondary lab-btn--sm" data-search-more hidden>显示更多结果</button></div>
          <div class="guide-drawer-tools"><div class="guide-timeline-controls"><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-step-back>${icon('chevron-left',{size:13})} 上一步</button><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-current>回到当前</button><button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-step-forward>下一步 ${icon('chevron-right',{size:13})}</button></div></div>
          <div class="guide-scratch" hidden></div>
        </aside>
      </section>
    </div>
    <svg class="guide-link" width="100%" height="100%" aria-hidden="true"><path/><circle r="2.5"/></svg>
    <div class="guide-target" hidden aria-hidden="true"></div>
    <div class="guide-secondary" hidden aria-hidden="true"></div>
    <div class="guide-cues" hidden></div>
    <div class="guide-bubble" hidden aria-hidden="true"></div>
    <dialog class="paper-editor guide-result" aria-labelledby="guide-result-title">
      <header class="guide-result-overview">
        <div class="guide-score">
          <div class="guide-score-dial">
            <svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33"/><circle class="guide-score-arc" cx="38" cy="38" r="33" pathLength="100" transform="rotate(-90 38 38)"/></svg>
            <div><strong data-score></strong><small>/100</small></div>
          </div>
          <span class="guide-score-rating"></span>
        </div>
        <div class="guide-result-summary">
          <h2 id="guide-result-title">实验报告核对诊断</h2>
          <dl class="guide-result-kpis">
            <div><dt>实测相符</dt><dd data-result-correct></dd></div>
            <div><dt>待复核项</dt><dd data-result-errors></dd></div>
            <div><dt>涉及项目组</dt><dd data-result-groups></dd></div>
          </dl>
          <p class="guide-result-note"></p>
        </div>
      </header>
      <div class="guide-diagnostics"></div>
      <footer><p>点击任意待复核参数可直接跳转至对应测点或记录表单元格</p><button type="button" class="lab-btn lab-btn--secondary lab-btn--md" data-export-report>导出已完成报告</button><button type="button" class="lab-btn lab-btn--secondary lab-btn--md">返回实验台</button><button type="button" class="lab-btn lab-btn--primary lab-btn--md" data-intro-complete hidden>已完成入门，前往实验 01 →</button></footer>
    </dialog>`;
  document.body.append(root);
  const coach=intro?createGuideCoach(root,()=>focus('board')):null;
  const card=root.querySelector('.guide-card'),heading=card.querySelector('h2');
  const drawer=root.querySelector('.guide-drawer'),drawerToggle=card.querySelector('[data-drawer-toggle]');
  const shade=root.querySelector('.guide-shade'),closeDrawer=drawer.querySelector('[data-drawer-close]');
  const search=drawer.querySelector('.guide-search input');
  const resetExperimentButton=drawer.querySelector('[data-reset-experiment]');
  const resetStepButton=card.querySelector('[data-reset-step]');
  const skipChip=card.querySelector('[data-skip-chip]');
  let resetTimer,locateTimer;
  const navigation=document.getElementById('course-nav');
  const hudPills=document.getElementById('hud-pill-row');
  const demoExitPill=document.getElementById('demo-exit-pill');
  const navToggle=navigation?.querySelector('#nav-timeline-toggle');
  const navProgress=navToggle?.querySelector('.nav-progress');
  const stepBadge=card.querySelector('.guide-count'),phaseName=card.querySelector('.guide-phase-name');
  const compactTitle=card.querySelector('.guide-compact-title'),progressSegments=card.querySelectorAll('.guide-progress i');
  const objectLabel=card.querySelector('[data-object]'),criterion=card.querySelector('[data-criterion]');
  const navStatusLine=card.querySelector('.guide-nav-status');
  const summary=card.querySelector('.guide-summary');
  let activeStep=null,connectionBusy=false;
  const orderOf=step=>{
    const current=step?.courseStep??step;
    return lesson?.orderOf?.(current)??lesson?.timelineIndex?.(current)??timelineIndex(current);
  };
  const entries=lesson?.timeline??timelineEntries;
  if(lesson?.refreshShortcuts)window.addEventListener('lab:shortcuts-changed',lesson.refreshShortcuts);
  const timelineCount=entries.length;
  const updateTimeline=createTimeline(drawer,lesson?.timeline,{
    phases,
    allowFuture:!intro,
    onReset:index=>void rewind(index),
    onJump(index,entry){
      if(!helper||helper.locked||helper.busy||navigating||(intro&&index>activeIndex()))return;
      setDrawer(false);
      void jumpToTimeline(index,entry?.[0]);
    },
    onCurrent:()=>{navStatus='';exitBrowse();}
  });
  let helper=null,timelineTools=null;
  const bubble=root.querySelector('.guide-bubble'),target=root.querySelector('.guide-target');
  const secondary=root.querySelector('.guide-secondary');
  const line=root.querySelector('.guide-link'),path=line.querySelector('path');
  const linkAnchor=line.querySelector('circle');
  const details=card.querySelector('.guide-details'),more=card.querySelector('[data-more]');
  const principle=card.querySelector('.guide-principle');
  const locate=card.querySelector('[data-locate]'),trace=card.querySelector('[data-trace]');
  const primary=card.querySelector('.guide-primary'),peek=card.querySelector('[data-peek]');
  const scratch=drawer.querySelector('.guide-scratch'),collapseButton=card.querySelector('[data-collapse]'),cues=root.querySelector('.guide-cues');
  const panelAuto=card.querySelector('[data-help-auto]'),panelRecord=card.querySelector('[data-panel-record]');
  const practiceMenu=card.querySelector('[data-practice]'),endPractice=card.querySelector('[data-end-practice]');
  let practice=null;
  practiceMenu.onchange=()=>{
    const key=practiceMenu.value;
    practiceMenu.value='';
    if(!key||!intro||practice||helper?.busy||helper?.locked||navigating)return;
    practice={key,saved:assist.snapshot({temporary:true})};
    const station=assist.practice(key);
    focus(station);
    refresh();
  };
  function finishPractice(){
    if(!practice)return;
    const {saved}=practice;
    practice=null;
    assist.restore(saved,true);
    refresh();
  }
  endPractice.onclick=finishPractice;
  let drawerTrigger=null;
  function syncDemoExitPill(){
    if(demoExitPill)demoExitPill.hidden=root.hidden||!drawer.hidden||!helper?.locked;
  }
  function stopDemo(){
    if(helper?.locked)helper.end();
  }
  function exitDemoFromPill(event){
    event.stopPropagation();
    const returnFocus=document.activeElement===demoExitPill;
    stopDemo();
    if(returnFocus)navToggle?.focus({preventScroll:true});
  }
  function stopPillPointer(event){event.stopPropagation();}
  demoExitPill?.addEventListener('click',exitDemoFromPill);
  demoExitPill?.addEventListener('pointerdown',stopPillPointer);
  function syncBook(){
    shade.hidden=drawer.hidden;
    syncCoach();
    syncDemoExitPill();
    updateTimeline.setView('topology',!drawer.hidden);
    layoutDirty=true;wake();
  }
  function setDrawer(open,trigger){
    if(open===!drawer.hidden)return;
    const restoreFocus=!open&&drawer.contains(document.activeElement);
    if(open){
      drawerTrigger=trigger;
      detailsOpen=false;
      refresh();
    }
    drawer.hidden=!open;
    drawer.inert=!open;
    drawerToggle.setAttribute('aria-expanded',String(open));
    navToggle?.setAttribute('aria-expanded',String(open));
    navToggle?.setAttribute('title',open?'关闭任务拓扑':'打开任务拓扑');
    syncBook();
    if(open)search.focus({preventScroll:true});
    else if(restoreFocus){
      const collapsed=card.classList.contains('collapsed');
      (drawerTrigger===drawerToggle&&collapsed?collapseButton:drawerTrigger)?.focus({preventScroll:true});
    }
    if(!open){drawerTrigger=null;disarmReset();}
  }
  function toggleDrawer(event){setDrawer(drawer.hidden,event.currentTarget);}
  function closeOnEscape(event){
    if(drawer.hidden||root.hidden||document.querySelector('dialog[open]'))return;
    if(event.key==='Escape'){
      if(event.repeat)return;
      event.preventDefault();event.stopPropagation();setDrawer(false);return;
    }
    if(event.key!=='Tab')return;
    const focusable=[...drawer.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
      .filter(element=>!element.closest('[hidden]'));
    const first=focusable[0],last=focusable.at(-1);
    if(!first)return;
    if(event.shiftKey&&(document.activeElement===first||!drawer.contains(document.activeElement))){
      event.preventDefault();last.focus();
    }else if(!event.shiftKey&&(document.activeElement===last||!drawer.contains(document.activeElement))){
      event.preventDefault();first.focus();
    }
  }
  drawerToggle.addEventListener('click',toggleDrawer);
  navToggle?.addEventListener('click',toggleDrawer);
  navToggle?.setAttribute('aria-controls',drawer.id);
  closeDrawer.onclick=()=>setDrawer(false);
  shade.onclick=()=>setDrawer(false);
  window.addEventListener('keydown',closeOnEscape,true);
  const openReaders=new Set();
  let waveformOpen=false,restoreTimer;
  let restoreGuideAfterReading=false;
  let hintsVisible=true;
  const checklist=card.querySelector('.guide-todo');
  const restoreHints=card.querySelector('[data-restore-hints]');
  const demoToggle=card.querySelector('[data-panel-demo-toggle]');
  const demoStep=card.querySelector('[data-panel-demo-step]');
  const demoStop=card.querySelector('[data-panel-demo-stop]');
  const demoSync=bindDemoSyncSwitch(card,enabled=>helper?.setDemoSync(enabled));
  function syncCoach(){
    if(!coach)return;
    let prompt=null;
    if(active&&drawer.hidden&&!helper?.locked&&!helper?.busy&&!practice&&!navigating){
      if(hintsVisible&&step?.id==='compare'&&openReaders.has('report')){
        const target=document.querySelector('.report-reader[open] [data-compare]');
        if(target)prompt={target,label:'切换到「仿真与实测」'};
      }else if(!waveformOpen&&!openReaders.size){
        if(hintsVisible)prompt=step?.coach;
        else if(restoreTimer)prompt={gesture:'hints',label:'再点右键恢复提示'};
      }
    }
    coach.show(prompt);
  }
  function setHintsVisible(value){
    clearTimeout(restoreTimer);restoreTimer=null;
    if(!value&&hintsVisible&&step?.id==='intro:view'&&!read().state.lab00.hints){
      restoreTimer=setTimeout(()=>{restoreTimer=null;syncCoach();},4500);
    }
    hintsVisible=Boolean(value);
    card.classList.toggle('hints-minimal',!hintsVisible);
    restoreHints.hidden=hintsVisible;
    checklist.hidden=hintsVisible;
    linger=null;
    if(!hintsVisible){
      hideCues();
      detailsOpen=false;
      if(card.classList.contains('collapsed'))setCollapsed(false);
    }
    layoutDirty=true;
    refresh();wake();
    return hintsVisible;
  }
  restoreHints.onclick=()=>setHintsVisible(true);
  function renderChecklist(index){
    const fragment=document.createDocumentFragment();
    const start=Math.max(0,index-1);
    for(let i=start;i<=index+2;i++){
      if(i!==index&&!entries[i])continue;
      const row=document.createElement('li');
      const marker=document.createElement('span');
      marker.setAttribute('aria-hidden','true');
      marker.textContent=i<index?'✓':i===index?'●':'○';
      if(i===index)row.setAttribute('aria-current','step');
      row.append(marker,i===index?step.title:entries[i][1]);
      fragment.append(row);
    }
    checklist.replaceChildren(fragment);
  }
  function setCollapsed(collapsed){
    card.classList.toggle('collapsed',collapsed);
    collapseButton.textContent=collapsed?'展开':'收起';
    collapseButton.setAttribute('aria-expanded',String(!collapsed));
    if(collapsed){detailsOpen=false;refresh();}
    layoutDirty=true;wake();
  }
  function updateReaderClearance(){
    if(!root.hidden&&openReaders.size){
      const bounds=card.getBoundingClientRect();
      const top=Math.min(bounds.top,collapseButton.getBoundingClientRect().top);
      document.body.style.setProperty('--reader-guide-clearance',(innerHeight-top)+'px');
    }else document.body.style.removeProperty('--reader-guide-clearance');
  }
  function onReaderToggle(event){
    const {open,kind}=event.detail;
    if(open){
      const first=openReaders.size===0;
      openReaders.add(kind);
      if(first&&!card.classList.contains('collapsed')){
        restoreGuideAfterReading=true;
        setCollapsed(true);
      }
    }else{
      openReaders.delete(kind);
      if(!openReaders.size&&restoreGuideAfterReading){
        restoreGuideAfterReading=false;
        setCollapsed(false);
      }
    }
    updateReaderClearance();
    syncCoach();
    layoutDirty=true;wake();
  }
  window.addEventListener('lab:reader-toggle',onReaderToggle);
  collapseButton.onclick=()=>{
    restoreGuideAfterReading=false;
    setCollapsed(!card.classList.contains('collapsed'));
    updateReaderClearance();
  };
  const receipt=root.querySelector('dialog');
  const introComplete=receipt.querySelector('[data-intro-complete]');
  introComplete.onclick=()=>{receipt.close();onIntroComplete?.();};
  receipt.querySelector('[data-export-report]').onclick=()=>report.exportReport?.();
  const local=new THREE.Vector3(),projected=new THREE.Vector3();
  let step,taken=false,active=false,captures={},references={},submitted=null,forced=false,detailsOpen=false,lastSide=-1;
  let reaction=null,flashUntil=0,keySignature='',lastFrame=0,guideStatus='';
  let layoutDirty=true,sceneDialog=false,linger=null;
  let skippedRows=new Set(),skippedFields=new Set(),skippedSteps=new Set();
  let navigating=false,navStatus='',scratchSignature='';
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const wake=()=>onFrame?.();
  syncBook();
  const resizeObserver=new ResizeObserver(()=>{
    layoutDirty=true;
    if(openReaders.size)updateReaderClearance();
    if(active)wake();
  });
  resizeObserver.observe(card);
  if(navigation)resizeObserver.observe(navigation);
  if(hudPills)resizeObserver.observe(hudPills);
  // The panel controls whether a measurement can be recorded. Only then take
  // a separate reference from this solve, before any later rewiring.
  function referenceFor(key){
    const {rawResult,state}=read();
    return (lesson?.referenceFor??reference01)(key,rawResult,state);
  }
  function storeCapture({key,reading,reference=referenceFor(key)}){
    captures[key]=[...reading];
    references[key]=[...reference];
    save();
  }
  function persistProgress(){
    return {taken,captures:structuredClone(captures),references:structuredClone(references),submitted:structuredClone(submitted),
      skippedRows:[...skippedRows],skippedFields:[...skippedFields],skippedSteps:[...skippedSteps]};
  }
  function restoreProgress(saved){
    taken=saved.taken;captures=structuredClone(saved.captures);submitted=structuredClone(saved.submitted);
    references=structuredClone(saved.references??captures);
    skippedRows=new Set(saved.skippedRows??[]);skippedFields=new Set(saved.skippedFields??[]);skippedSteps=new Set(saved.skippedSteps??[]);
    save();
  }
  function exitBrowse(){refresh();}
  function disarmReset(){
    clearTimeout(resetTimer);
    delete resetExperimentButton.dataset.armed;
    resetExperimentButton.classList.replace('lab-btn--danger-primary','lab-btn--danger-soft');
    resetExperimentButton.querySelector('span').textContent='重置实验';
  }
  if(assist){
    helper=createGuideAssist({onNotice,lesson,assist,report,cursor,point:anchor,refresh:()=>{refresh();layoutDirty=true;},
      focus,isViewVisible,onCapture:storeCapture,referenceFor,
      onReset:restoreProgress,persistent:persistProgress,getStep:()=>activeStep,
      getIndex:activeIndex,isBrowsing:()=>false,exitBrowse,
      getCaptures:()=>captures,getValues:()=>report.values,openHandout:()=>task(),markTaskRead:()=>taskRead(true),
      skipStep:markStepSkipped,submitNow,showResults,
      checkpointStarts:new Set([0,...buildQuestNodes(entries,phases).map(node=>node.startIndex)])
      });
    function toggleDemo(){
      finishPractice();
      if(helper.demo!=='playing'){setDrawer(false);setCollapsed(false);}
      helper.toggle();
    }
    function singleStep(){
      setDrawer(false);setCollapsed(false);
      helper.stepDemo();
    }
    demoToggle.onclick=toggleDemo;
    demoStep.onclick=singleStep;
    demoStop.onclick=()=>helper.end();
    timelineTools=createTimelineTools(drawer,{
      onAuto:()=>helper.auto(),onRecord:()=>helper.recordCurrent(),onDemoToggle:toggleDemo,
      onDemoStop:()=>helper.end(),onDemoStep:singleStep,onDemoSync:enabled=>helper.setDemoSync(enabled)
    });
    panelAuto.onclick=()=>helper.auto();
    panelRecord.onclick=()=>helper.recordCurrent();
    resetStepButton.hidden=resetExperimentButton.hidden=false;
    resetStepButton.onclick=()=>void resetCurrentStep();
    resetExperimentButton.onclick=()=>{
      if(resetExperimentButton.dataset.armed){disarmReset();void resetExperiment();return;}
      resetExperimentButton.dataset.armed='true';
      resetExperimentButton.classList.replace('lab-btn--danger-soft','lab-btn--danger-primary');
      resetExperimentButton.querySelector('span').textContent='确认重置？';
      resetTimer=setTimeout(disarmReset,4000);
    };
  }
  skipChip.onclick=()=>{if(!skipChip.disabled&&!skipChip.hidden)markStepSkipped({id:'chip'});};
  try {
    const current=localStorage.getItem(progressKey);
    const saved=current===null&&lesson?.migrateProgress?
      lesson.migrateProgress(JSON.parse(localStorage.getItem(legacyProgressKey))):JSON.parse(current);
    if(saved){
      taken=Boolean(saved.taken);captures=saved.captures??{};submitted=saved.submitted??null;
      references=saved.references??structuredClone(captures);
      skippedRows=new Set(saved.skippedRows??[]);skippedFields=new Set(saved.skippedFields??[]);skippedSteps=new Set(saved.skippedSteps??[]);
    }
  } catch {}
  helper?.resume();
  // A student may edit an instrument without advancing the course step.
  // Keep this final snapshot separate from the step's rewind checkpoint.
  function saveOnExit(){
    if(active&&!practice&&!navigating&&activeStep)helper?.saveCheckpoint(activeIndex(),true);
  }
  window.addEventListener('pagehide',saveOnExit);
  function save(){
    try{
      localStorage.setItem(progressKey,JSON.stringify({taken,captures,references,submitted,
        skippedRows:[...skippedRows],skippedFields:[...skippedFields],skippedSteps:[...skippedSteps]}));
      guideStatus='';
    }catch{guideStatus='本地存储不可用，本次核对只保留在当前窗口。';}
  }
  function showResults(){
    const result=submitted;
    if(!result||receipt.open)return;
    introComplete.hidden=!(intro&&result.correct===2&&result.errors.length===0);
    receipt.querySelector('[data-export-report]').hidden=lesson?.id==='00';
    const groups=new Map();
    for(const item of result.errors){
      const separator=item.label.indexOf('·');
      const prefix=separator<0?'报告项目':item.label.slice(0,separator).trim();
      const name=!lesson&&/^\d+$/.test(prefix)?prefix+' Hz':prefix;
      const label=separator<0?item.label:item.label.slice(separator+1).trim();
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push({item,label});
    }
    const errorCount=result.errors.length;
    const tone=!errorCount?'pass':result.score>=75?'review':'focus';
    receipt.dataset.tone=tone;
    receipt.querySelector('[data-score]').textContent=result.score;
    receipt.querySelector('.guide-score-arc').style.strokeDashoffset=100-THREE.MathUtils.clamp(result.score,0,100);
    receipt.querySelector('.guide-score-rating').textContent={pass:'全部通过',review:'部分待复核',focus:'需重点复核'}[tone];
    const weighted=lesson?.mode==='case'&&['02','05','08'].includes(lesson.id);
    receipt.querySelector('[data-result-correct]').textContent=result.correct+(weighted?' 分':' 项');
    receipt.querySelector('[data-result-errors]').textContent=errorCount+' 项';
    receipt.querySelector('[data-result-groups]').textContent=groups.size+' 组';
    receipt.querySelector('.guide-result-note').textContent=guideStatus||
      (errorCount?'按测量条件或报告章节查看需要复核的参数。':'本次提交的核对项目全部通过。');
    receipt.querySelector('footer p').hidden=!errorCount;
    const matrix=receipt.querySelector('.guide-diagnostics');
    matrix.replaceChildren();
    if(!errorCount){
      const pass=document.createElement('p');
      pass.className='guide-result-pass';
      pass.textContent='✓ 全部核对项目通过';
      matrix.append(pass);
    }
    for(const [name,items] of groups){
      const row=document.createElement('section');
      row.className='guide-diagnostic-row';
      const group=document.createElement('h3');
      const count=document.createElement('small');
      group.textContent=name;
      count.textContent=items.length+' 项';
      group.append(count);
      const chips=document.createElement('div');
      chips.className='guide-diagnostic-chips';
      for(const {item,label} of items){
        const button=document.createElement('button');
        button.type='button';button.className='lab-btn lab-btn--secondary lab-btn--sm';button.textContent=label;
        button.setAttribute('aria-label','复核 '+item.label);
        button.onclick=()=>{
          submitted=null;
          save();receipt.close();refresh();
          if(lesson&&item.page!==undefined){
            report.openGuide(item.page,item.field);
            focus('record');
          }else{
            const key=item.page===0?'signal:'+item.row:'device:'+item.row+':'+item.col;
            delete captures[key];delete references[key];save();refresh();focus('home');
          }
        };
        chips.append(button);
      }
      row.append(group,chips);matrix.append(row);
    }
    receipt.showModal();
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
      if(idx>=target)break;
      if(exact>=0)helper?.saveCheckpoint(exact);
      const current=activeStep;
      if(current.id===lastId)stuck++;else{lastId=current.id;stuck=0;waited=0;}
      if(stuck>140){navStatus='这一步需要你手动完成，已停在这里。';break;}
      if(current.action==='task'){taken=true;lesson?.advance?.();save();continue;}
      if(current.action==='capture'){
        if(assist.ready===false||!captureReady(current.reading)){
          if(++waited>70){navStatus='仪器读数还没有稳定，已停在这里。';break;}
          await wait(90);continue;
        }
        storeCapture(current);continue;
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
    finishPractice();
    if(!helper||navigating||helper.locked||helper.busy)return;
    target=THREE.MathUtils.clamp(Number(target)||0,0,timelineCount-1);
    navStatus='';linger=null;refresh();
    const currentIndex=activeIndex();
    if(intro&&target>currentIndex)return;
    if(targetId?activeStep?.id===targetId:target===currentIndex){refresh();return;}
    if(target<currentIndex&&currentIndex>=0)return rewind(target);
    navigating=true;card.dataset.navigating='true';refresh();
    try{await runForward(target,targetId);}finally{navigating=false;delete card.dataset.navigating;refresh();}
    if(!navStatus){
      const station=step?.anchor?.station;
      if(station==='record')focus('record');
      else if(station&&station!=='task')focus(station);
    }
  }
  async function rewind(target){
    finishPractice();
    if(!helper||helper.locked||helper.busy||navigating||target<0||target>activeIndex())return;
    navigating=true;navStatus='';linger=null;
    try{
      const start=helper.returnTo(target);
      if(start<target)await runForward(target);
    }finally{
      navigating=false;
      refresh();
      updateTimeline.centerCurrent();
    }
  }
  function resetExperiment(){return rewind(0);}
  function resetCurrentStep(){return rewind(activeIndex());}
  function describeObject(current,data){
    if(current.id==='intro:view')return '键盘与鼠标 · 镜头控制';
    if(current.id==='intro:wiringView')return '蓝色实验箱 · 接线区';
    if(current.coach?.button)return '顶栏 · '+(document.getElementById(current.coach.button)?.getAttribute('aria-label')??current.coach.label);
    const ref=current.anchor;
    const expected=current.expected;
    if(expected?.port){
      const socket=data.portLabel?.(expected.port)||expected.port;
      const lead=data.leadName?.(expected.lead)||'表笔';
      return data.held===expected.lead?'实验箱 · '+socket:lead+' → '+socket;
    }
    const station=stationNames[ref.station];
    const label=cueLabel(ref,data);
    if(ref.type==='port'||ref.type==='chip')return station?station+' · '+label:label;
    if(ref.type==='lead')return station?label+' · '+station:label;
    if(ref.type==='report')return '数据记录表 · '+(ref.row!==undefined?'第 '+(ref.row+1)+' 行':'当前记录单元格');
    if(station&&label&&station!==label)return station+' · '+label;
    return label||station||'实验台';
  }
  function describeCompletion(current){
    if(current.id==='intro:view')return `已完成 ${current.progress} / 5 项视角操作`;
    if(current.id==='intro:focus')return '查看两台仪器后回总览';
    if(current.expected?.port)return '导线接入目标孔后自动推进';
    if(current.alert||current.wrong)return '排除提示中的异常后继续';
    if(current.waiting)return '等待仪表给出有效读数';
    if(current.completion)return current.completion;
    const command=current.automation;
    if(command?.type==='patch')return command.connected?'两端接通后自动推进':'拔除指定跳线后自动推进';
    if(command?.type==='chip')return '芯片装入插座后自动推进';
    if(command?.type==='lead'&&command.port===null)return '拔下指定测量线后自动推进';
    return completionLabels[current.action]??'仪表或接线达到本步要求后自动推进';
  }
  function refresh(){
    syncDemoExitPill();
    if(!active||helper?.restoring)return step;
    wake();
    const sandbox=helper?.sandbox;
    const values=sandbox?.values??viewValues();
    const data={...read(),values,captures:sandbox?.captures??captures,taken:sandbox?sandbox.taken:taken,
      submitted:sandbox?null:submitted,skipped:sandbox?.skipped??skippedSteps};
    const courseStep=lesson?.getStep(data)??getLab01Step(data);
    activeStep=instrumentStep(courseStep,data,lesson?.id??'01',practice?.key);
    const next=activeStep,index=activeIndex();
    if(!practice)helper?.saveCheckpoint(index);
    const changed=step?.id!==next.id;
    const previous=step;
    step=next;
    onStep?.();
    syncCoach();
    if(step.anchor.type==='chip')layoutDirty=true;
    const operationsLocked=Boolean(helper?.locked||helper?.busy||navigating);
    updateTimeline(activeStep,index,{locked:operationsLocked});
    resetStepButton.disabled=resetExperimentButton.disabled=skipChip.disabled=operationsLocked;
    skipChip.hidden=!(intro&&step.id==='chip'&&step.automation?.type==='chip');
    if(!navigating&&changed&&previous&&!linger&&!previous.waiting&&!step.alert&&!step.wrong&&
        orderOf(step)>orderOf(previous)&&!bubble.hidden){
      linger={anchor:previous.anchor,end:performance.now()+490};
    }
    const anchorChanged=previous?.anchor?.type!==step.anchor?.type||previous?.anchor?.id!==step.anchor?.id||previous?.anchor?.station!==step.anchor.station||
      previous?.portName!==step.portName;
    if(anchorChanged){
      layoutDirty=true;
      lastSide=-1;
      if(!changed)linger=null;
    }
    if(step.alert||step.wrong||step.coach)linger=null;
    const signature=[step.id,step.anchor?.type,step.anchor?.id,step.portName,step.title,step.text,step.detail,step.action,step.wrong,step.alert].join('|');
    if(changed){
      forced=false;detailsOpen=false;lastSide=-1;
      reaction=null;
    }
    if(signature!==keySignature){
      keySignature=signature;layoutDirty=true;
      card.toggleAttribute('data-wiring',step.wiringReady!==undefined);
      heading.textContent=step.title;
      summary.textContent=step.text;
      heading.title=step.title;
      phaseName.textContent=phases[step.phase-1]??'';
      progressSegments.forEach((part,i)=>part.dataset.state=i<step.phase-1||step.id==='done'?'done':i===step.phase-1?'now':'');
      primary.hidden=!actionLabels[step.action];
      primary.textContent=actionLabels[step.action]??'';
      primary.onclick=perform;
      principle.hidden=more.hidden=!step.detail;
      details.textContent=step.detail??'';
    }
    const stepNumber=(Number.isInteger(index)&&index>=0?String(index+1).padStart(2,'0'):'—')+'/'+timelineCount;
    if(stepBadge.textContent!==stepNumber)stepBadge.textContent=stepNumber;
    if(navProgress&&navProgress.textContent!==stepNumber){
      navProgress.textContent=stepNumber;
      navToggle.setAttribute('aria-label','任务拓扑 '+stepNumber);
    }
    const object=describeObject(step,data),completion=describeCompletion(step);
    if(objectLabel.textContent!==object)objectLabel.textContent=objectLabel.title=object;
    if(criterion.textContent!==completion)criterion.textContent=criterion.title=completion;
    if(compactTitle.textContent!==step.title)compactTitle.textContent=compactTitle.title=step.title;
    if(!hintsVisible)renderChecklist(index);
    trace.hidden=step.anchor.type!=='lead';
    primary.disabled=operationsLocked;
    details.hidden=!detailsOpen||!step.detail;
    more.setAttribute('aria-expanded',String(!details.hidden));
    const pair=!lesson&&step.action==='capture'&&step.anchor.station==='scope';
    peek.hidden=!pair;
    if(pair)updatePeek();
    card.dataset.alert=String(Boolean(step.alert||step.wrong));
    const navigationMessage=navigating?'正在补齐前面步骤的实验台状态与读数…':navStatus||(!helper?.locked&&helper?.status)||'';
    navStatusLine.toggleAttribute('data-notice',Boolean(helper?.status&&!navStatus&&!navigating));
    navStatusLine.hidden=!hintsVisible||!navigationMessage||!drawer.hidden;
    navStatusLine.textContent=navigationMessage;
    if(helper){
      const toolView=helper.view(activeStep);
      const busy=toolView.busy||navigating;
      timelineTools?.({...toolView,busy,status:navigationMessage||toolView.status});
      const idle=!toolView.demoActive;
      practiceMenu.hidden=!intro||!!practice||!idle||!(step.action==='capture'&&step.key==='intro:scope'||data.captures['intro:scope']);
      practiceMenu.disabled=busy;
      endPractice.hidden=!practice;
      endPractice.disabled=busy;
      endPractice.textContent=step.practiceComplete?'返回实验':'结束练习';
      demoSync.checked=toolView.demoSync;
      demoSync.disabled=toolView.replay;
      demoSync.closest('label').hidden=idle;
      demoToggle.hidden=false;
      demoStop.hidden=idle;
      updateDemoToggle(demoToggle,toolView.demo);
      demoStep.hidden=toolView.demo!=='paused';
      demoStep.disabled=busy;
      panelAuto.hidden=!idle||!toolView.canAuto||!!step.practiceComplete;
      panelAuto.disabled=busy;
      panelAuto.setAttribute('aria-busy',String(toolView.running));
      panelRecord.hidden=!idle||!toolView.canRecord;
      panelRecord.disabled=busy;
      panelRecord.classList.toggle('lab-btn--primary',primary.hidden);
      panelRecord.classList.toggle('lab-btn--toolbar',!primary.hidden);
      const autoIsPrimary=primary.hidden&&panelRecord.hidden;
      panelAuto.classList.toggle('lab-btn--primary',autoIsPrimary);
      panelAuto.classList.toggle('lab-btn--accent-soft',!autoIsPrimary);
    }
    if(!lesson)updateScratch(sandbox?.captures??captures);
    return step;
  }
  function updateScratch(readings){
    const devices=['A/B','1-2','1-3','2-3'];
    const items=[];
    lab01Specs.forEach(({setting},row)=>{
      const reading=readings['signal:'+row];
      if(reading)items.push([setting,roundReportNumber(reading[2])+' Vpp']);
    });
    devices.forEach((pair,row)=>{
      [1,2].forEach(column=>{
        const reading=readings['device:'+row+':'+column];
        if(reading){
          const value=reading[0];
          items.push([pair+' · '+(column===1?'正向':'换向'),typeof value==='number'?roundReportNumber(value)+' V':String(value)]);
        }
      });
    });
    const signature=JSON.stringify(items);
    if(signature===scratchSignature)return;
    scratchSignature=signature;
    scratch.hidden=!items.length;
    const title=document.createElement('strong');
    title.textContent='实验 01 测量草稿';
    const list=document.createElement('ul');
    for(const [label,value] of items){
      const item=document.createElement('li'),reading=document.createElement('b');
      reading.textContent=value;item.append(label,reading);list.append(item);
    }
    scratch.replaceChildren(title,list);
  }
  function perform(){
    if(practice)return;
    navStatus='';
    refresh();
    if(helper?.locked||navigating)return;
    helper?.saveCheckpoint(orderOf(activeStep));
    if(step.action==='wiringView'){focus('board');return;}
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
      storeCapture(capture);refresh();
      if(capture.page===0||capture.row===0)report.openGuide(capture.page,capture.row,capture.column);
    }else if(step.action==='report'){
      openReport();
    }else if(step.action==='submit'){
      submitNow();
    }else if(step.action==='result')showResults();
  }
  function submitNow(){
    submitted=lesson?.score?.({captures:references,values:report.values})??scoreLab01(references,report.values);
    if(intro&&submitted.correct===2&&submitted.errors.length===0){
      try{localStorage.setItem('lab3d.tutorial.done','1');}catch{}
    }
    save();refresh();
    showResults();
  }
  function taskRead(fromAssist=false){
    if(taken||(!fromAssist&&(helper?.locked||intro&&activeStep?.id!=='handout')))return;
    navStatus='';taken=true;lesson?.advance?.();save();refresh();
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
  function flash(mood,duration=.85){
    layoutDirty=true;reaction=mood;flashUntil=performance.now()+duration*1000;
    wake();
  }
  // 找位置：一次点击就把镜头带到当前目标所在的仪器/箱面，不再需要先点一次“锁定”再点一次。
  function focusRef(ref){
    if(step?.wiringReady)return focus('board');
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
    clearTimeout(locateTimer);
    locate.classList.add('lab-btn--accent-soft');
    locateTimer=setTimeout(()=>{
      locateTimer=null;
      locate.classList.toggle('lab-btn--accent-soft',card.classList.contains('guide-offscreen'));
    },600);
    onLocate?.();
    forced=true;linger=null;layoutDirty=true;
    focusRef(step.anchor);
    flash('curieux');
  };
  more.onclick=()=>{detailsOpen=!detailsOpen;refresh();};
  trace.onclick=()=>{if(step.anchor.type==='lead')onTrace(step.anchor.id);};
  receipt.querySelector('footer button:not([data-export-report])').onclick=()=>receipt.close();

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
    if(ref.type==='control'&&ref.id==='dmmMode')return '量程旋钮';
    if(ref.type==='lead')return data.leadName?.(ref.id)||'表笔';
    if(ref.type==='port')return data.portLabel?.(ref.id)||'接线点';
    if(ref.type==='control')return data.controlLabel?.(ref.id)||step.portName||'面板按键';
    if(ref.type==='display')return stationNames[ref.station]||'仪表';
    if(ref.type==='chip')return step.portName||'µA741';
    if(ref.type==='report')return '记录表';
    if(ref.type==='task')return '实验讲义';
    return '';
  }
  function jumpToCue(ref){
    onLocate?.();
    linger=null;forced=true;layoutDirty=true;wake();flash('curieux');
    focusRef(ref);
  }
  function occupiedRects(){
    return [...[card,navigation,hudPills,details.hidden?null:details,navStatusLine.hidden?null:navStatusLine,drawer.hidden?null:drawer].map(element=>element?.getBoundingClientRect()),
      schematicBounds?.()].filter(rect=>rect?.width&&rect.height);
  }
  function isViewVisible(ref){
    if(!ref||document.querySelector('dialog[open]'))return false;
    const {clientWidth:width,clientHeight:height}=canvas;
    const world=anchor(ref);
    const point=project(world,width,height);
    if(!point||!visible(world,ref,true))return false;
    const cover=document.elementFromPoint(point.x,point.y);
    return cover===canvas||cover===null;
  }
  function updatePeek(){
    const nextView=isViewVisible({type:'display',station:'millivolt'})?'scope':'millivolt';
    peek.querySelector('span').textContent=nextView==='scope'?'看示波器':'看毫伏表';
    peek.onclick=()=>{onLocate?.();focus(nextView);};
  }
  function updateCues(data,width,height,occupied,unit){
    const wanted=[];
    if(step&&step.id!=='done'&&!step.browse){
      wanted.push({ref:step.anchor,label:cueLabel(step.anchor,data)});
      if(!linger&&step.expected&&step.expected.port){
        const portRef={type:'port',id:step.expected.port,station:'board'};
        wanted.push({ref:portRef,label:data.portLabel?.(step.expected.port)||'接线点'});
      }
    }
    const placed=[];
    const seen=new Set();
    for(const item of wanted){
      const world=anchor(item.ref);if(!world)continue;
      if(project(world,width,height)&&visible(world,item.ref))continue;
      const key=item.ref.type+':'+(item.ref.id||item.ref.station||'');
      if(seen.has(key))continue;seen.add(key);
      local.copy(world).applyMatrix4(camera.matrixWorldInverse);
      let dx=local.x,dy=-local.y;
      if(local.z>=0){dx=-dx;dy=-dy;}
      if(Math.hypot(dx,dy)<1e-6){dx=0;dy=1;}
      const cx=width/2,cy=height/2,halfWidth=Math.min(90*unit,Math.max(32*unit,width/2-12*unit)),halfHeight=18*unit;
      const edgeGap=10*unit, obstacleGap=8*unit;
      const minX=halfWidth+edgeGap,maxX=width-minX,minY=halfHeight+edgeGap,maxY=height-minY;
      const tx=dx>0?(maxX-cx)/dx:dx<0?(minX-cx)/dx:Infinity;
      const ty=dy>0?(maxY-cy)/dy:dy<0?(minY-cy)/dy:Infinity;
      const t=Math.min(tx,ty);
      const desired={x:cx+dx*t,y:cy+dy*t};
      const obstacles=[...occupied,...placed.map(entry=>entry.rect)];
      const candidates=[desired];
      for(const rect of obstacles){
        candidates.push({x:rect.left-halfWidth-obstacleGap,y:desired.y},{x:rect.right+halfWidth+obstacleGap,y:desired.y},
          {x:desired.x,y:rect.top-halfHeight-obstacleGap},{x:desired.x,y:rect.bottom+halfHeight+obstacleGap});
      }
      let nearest,distance=Infinity;
      for(const candidate of candidates){
        const x=THREE.MathUtils.clamp(candidate.x,minX,maxX),y=THREE.MathUtils.clamp(candidate.y,minY,maxY);
        const rect={left:x-halfWidth,right:x+halfWidth,top:y-halfHeight,bottom:y+halfHeight};
        if(obstacles.some(obstacle=>overlapArea(rect,obstacle)>0))continue;
        const shift=Math.hypot(x-desired.x,y-desired.y);
        if(shift<distance){nearest={x,y,rect};distance=shift;}
      }
      if(nearest){
        const buttonWidth=Math.min(180,Math.max(64,item.label.length*7+43))*unit;
        nearest.rect={left:nearest.x-buttonWidth/2,right:nearest.x+buttonWidth/2,
          top:nearest.y-halfHeight,bottom:nearest.y+halfHeight};
        placed.push({item,...nearest,angle:Math.atan2(dy,dx)*180/Math.PI});
      }
    }
    cues.hidden=!placed.length;
    if(!placed.length){cues.replaceChildren();return;}
    while(cues.children.length<placed.length){
      const button=document.createElement('button');button.type='button';button.className='guide-cue lab-btn lab-btn--secondary lab-btn--sm';
      button.innerHTML='<i aria-hidden="true">'+icon('arrow-right',{size:14})+'</i><span></span>';cues.append(button);
    }
    while(cues.children.length>placed.length)cues.lastElementChild.remove();
    placed.forEach((entry,index)=>{
      const button=cues.children[index],arrow=button.querySelector('i'),label=button.querySelector('span');
      label.textContent=entry.item.label;
      arrow.style.transform='rotate('+entry.angle.toFixed(0)+'deg)';
      button.style.left=entry.x.toFixed(0)+'px';button.style.top=entry.y.toFixed(0)+'px';
      button.title='定位 '+entry.item.label;
      button.onclick=()=>jumpToCue(entry.item.ref);
    });
  }
  // Retain the last placement so moving the pointer can restore the cue without
  // running projection and scene visibility checks on every mouse move.
  let pointerTip=null,placedLabel=null;
  function setPointerTip(rect){
    pointerTip=rect;
    if(!placedLabel)return;
    const sameControl=rect?.key&&rect.key===placedLabel.key;
    const hidden=Boolean(sameControl||rect&&overlapArea(rect,placedLabel.rect));
    bubble.hidden=hidden;
    line.style.visibility=hidden||placedLabel.blocked?'hidden':'';
  }
  function hideCues(){
    placedLabel=null;
    bubble.hidden=true;target.hidden=true;secondary.hidden=true;cues.hidden=true;
    line.style.visibility='hidden';
  }
  function positionLabel(point,width,height,occupied,protect,unit,ref){
    const {width:bw,height:bh}=bubble.getBoundingClientRect();
    const gap=28*unit,edgeGap=8*unit;
    const meter=ref.type==='control'&&ref.id==='dmmMode';
    const candidates=meter?meterLabelPositions(bw,bh):[
      {x:point.x+gap,y:point.y-bh/2},{x:point.x-bw-gap,y:point.y-bh/2},
      {x:point.x-bw/2,y:point.y-bh-gap},{x:point.x-bw/2,y:point.y+gap},
      {x:point.x+gap,y:point.y-bh-gap},{x:point.x-bw-gap,y:point.y-bh-gap},
      {x:point.x+gap,y:point.y+gap},{x:point.x-bw-gap,y:point.y+gap}
    ];
    let winner,score=Infinity,leastOverlap=Infinity;
    for(const [i,{x,y}] of candidates.entries()){
      const rect={left:x,right:x+bw,top:y,bottom:y+bh};
      if(x<edgeGap||y<edgeGap||rect.right>width-edgeGap||rect.bottom>height-edgeGap)continue;
      if(occupied.some(obstacle=>overlapArea(rect,obstacle)))continue;
      const overlap=protect?overlapArea(rect,protect):0;
      const distance=Math.hypot(Math.max(x-point.x,point.x-rect.right,0),Math.max(y-point.y,point.y-rect.bottom,0));
      const cost=overlap?distance:distance+(i===lastSide?0:5)+i;
      if(overlap<leastOverlap||(overlap===leastOverlap&&cost<score)){
        winner={x,y,i,rect};score=cost;leastOverlap=overlap;
      }
    }
    if(!winner){
      bubble.hidden=true;
      line.style.visibility='hidden';
      return;
    }
    lastSide=winner.i;
    bubble.style.setProperty('--bubble-x',winner.x+'px');
    bubble.style.setProperty('--bubble-y',winner.y+'px');
    const x=THREE.MathUtils.clamp(point.x,winner.rect.left,winner.rect.right);
    const y=THREE.MathUtils.clamp(point.y,winner.rect.top,winner.rect.bottom);
    const leadRect={left:Math.min(x,point.x)-1,right:Math.max(x,point.x)+1,
      top:Math.min(y,point.y)-1,bottom:Math.max(y,point.y)+1};
    const blocked=(protect&&overlapArea(leadRect,protect))||occupied.some(rect=>overlapArea(leadRect,rect));
    placedLabel={key:ref.type==='control'?ref.id:null,rect:winner.rect,blocked:blocked||meter};
    setPointerTip(pointerTip);
    path.setAttribute('d','M '+x+' '+y+' L '+point.x+' '+point.y);
    linkAnchor.setAttribute('cx',String(point.x));linkAnchor.setAttribute('cy',String(point.y));
  }
  function frame(now,sceneChanged){
    if(!active||!step)return false;
    const more=()=>Boolean(layoutDirty||(linger&&now<linger.end)||(reaction&&now<flashUntil));
    // A lead plug/unplug tween only flips the helper button out of "请稍候…" once
    // the animation finishes; refresh as soon as the connection settles.
    if(assist&&!!assist.busy!==connectionBusy){connectionBusy=!!assist.busy;if(!connectionBusy)refresh();}
    layoutDirty||=sceneChanged;
    if(now-lastFrame<40)return more();
    lastFrame=now;
    // Camera movement can change the first wiring instruction without a circuit edit.
    if(step.wiringReady!==undefined&&layoutDirty){
      const {id,port}=step.automation;
      if(step.wiringReady!==assist.wiringReady(id,port))refresh();
    }
    if(!hintsVisible){hideCues();layoutDirty=false;return false;}
    const dialogOpen=document.hidden||!drawer.hidden||!!document.querySelector('dialog[open]');
    if(dialogOpen!==sceneDialog){sceneDialog=dialogOpen;layoutDirty=true;}
    if(dialogOpen){
      if(layoutDirty)hideCues();
      layoutDirty=false;return false;
    }
    if(reaction&&now>flashUntil){
      reaction=null;layoutDirty=true;
    }
    if(linger&&now>=linger.end){
      linger=null;layoutDirty=true;
      
    }
    if(!layoutDirty)return more();
    layoutDirty=false;
    if(intro&&(step.coach||waveformOpen)){
      locate.hidden=true;
      card.classList.remove('guide-offscreen');
      hideCues();return more();
    }
    if(intro&&linger?.anchor.type==='display'&&nearInstrument(linger.anchor.station))linger=null;
    const ref=linger?.anchor??step.anchor;
    const world=anchor(ref);
    const {clientWidth:width,clientHeight:height}=canvas;
    const point=project(world,width,height);
    const real=Boolean(point&&visible(world,ref));
    const dmm=ref.station==='dmm';
    card.classList.toggle('guide-offscreen',!real);
    locate.classList.toggle('lab-btn--accent-soft',!real||Boolean(locateTimer));
    // A close panel can still be behind the camera. Keep the route back to it.
    if(intro){
      const closePanel=!linger&&real&&ref.type==='display'&&nearInstrument(ref.station);
      locate.hidden=closePanel||Boolean(step.wiringReady&&real);
      if(closePanel){hideCues();return more();}
    }
    const data=read();
    if(!peek.hidden)updatePeek();
    const occupied=occupiedRects();
    if(step.id==='done'&&!linger&&!reaction){hideCues();return more();}
    const unit=parseFloat(getComputedStyle(document.documentElement).fontSize)/16;
    updateCues(data,width,height,occupied,unit);
    placedLabel=null;
    line.style.visibility='hidden';
    bubble.hidden=true;target.hidden=true;secondary.hidden=true;
    if(!real)return more();
    // Keep the multimeter's digits visible when guiding a reading.
    if(!linger&&ref.type==='display'&&ref.station==='dmm')point.y+=50;
    const aligned=!linger&&step.aim&&world.distanceTo(camera.position)<43&&data.candidate===ref.id;
    const detail=step.subtle||step.action==='capture'?visible(world,ref,true):false;
    const quiet=step.subtle&&!forced&&!step.wrong&&!reaction&&!detail;
    const reading=!intro&&step.action==='capture'&&detail&&!forced&&!dmm;
    const blocked=data.interacting&&ref.type==='control';
    if(!linger&&(quiet||reading||blocked))return more();

    const warning=Boolean(step.alert||step.wrong||reaction==='confus');
    target.dataset.snap=String(Boolean(aligned||linger));
    target.dataset.alert=String(warning);
    target.dataset.kind=ref.type;
    target.style.transform='translate('+point.x+'px,'+point.y+'px)';
    target.hidden=occupied.some(rect=>point.x>=rect.left&&point.x<=rect.right&&point.y>=rect.top&&point.y<=rect.bottom);
    const nearbySecondary=intro&&step.secondary?.type==='display'&&nearInstrument(step.secondary.station);
    const reference=step.secondary&&forced&&!reading&&!nearbySecondary?project(anchor(step.secondary),width,height):null;
    if(reference){
      secondary.hidden=false;
      secondary.textContent=step.secondary.type==='port'?cueLabel(step.secondary,data):step.secondary.station==='millivolt'?'毫伏表':'对照仪表';
      secondary.style.transform='translate('+reference.x+'px,'+reference.y+'px)';
    }
    if(target.hidden||(aligned&&!forced))return more();

    const label=ref.type==='chip'?'µA741':step.portName&&!(intro&&ref.type==='lead')?'→ '+step.portName:cueLabel(ref,data)||step.title;
    const characters=Array.from(label.trim());
    bubble.textContent=linger?'✓ 完成':characters.length>18?characters.slice(0,17).join('')+'…':label;
    bubble.dataset.mood=linger?'done':warning?'confus':'attentif';
    bubble.hidden=false;
    const face=['scope','gen','dmm','millivolt'].includes(data.framedStation)||(detail&&ref.type==='display');
    const protect=face?{left:width*(dmm?.19:.24),right:width*(dmm?.66:.76),top:height*(dmm?.14:.17),bottom:height*(dmm?.95:.83)}:
      data.framedStation==='record'&&ref.type!=='report'?{left:width*.23,right:width*.77,top:height*.22,bottom:height*.82}:null;
    positionLabel(point,width,height,occupied,protect,unit,ref);
    return more();
  }
  return {
    get step(){return step;},
    schematicLayoutChanged(){layoutDirty=true;wake();},
    setPointerTip,
    isViewVisible,
    getCaptures:()=>structuredClone(captures),
    getReferences:()=>structuredClone(references),
    get drawerOpen(){return !drawer.hidden;},
    get hintsVisible(){return hintsVisible;},
    toggleHints:()=>setHintsVisible(!hintsVisible),
    setHintsVisible,
    waveformToggled(open){
      if(!intro)return;
      waveformOpen=open;
      syncCoach();layoutDirty=true;wake();
    },
    get demoLocked(){return !!helper?.locked;},
    get operationLocked(){return Boolean(helper?.locked||helper?.busy||navigating);},
    get wiringLocked(){return Boolean(helper?.locked||helper?.running||navigating);},
    stopDemo,
    refresh,
    frame,
    setActive(value){
      if(!value)saveOnExit();
      active=value;layoutDirty=true;root.hidden=!value;
      syncDemoExitPill();
      if(value)refresh();
      else {setDrawer(false);linger=null;reaction=null;hideCues();syncCoach();}
      if(openReaders.size)updateReaderClearance();
    },
    taskRead,
    connected(id,port){
      if(!port||navigating)return;
      const expected=activeStep?.expected;
      refresh();
      if(expected?.lead!==id)return;
      const valid=expected.physical?port===expected.port:read().equivalent(port,expected.port);
      if(!valid||activeStep.wrong)flash('confus');
      else {
        linger={anchor:{type:'port',id:port,station:'board'},end:performance.now()+520};
        flash('attentif',.52);
      }
    },
    reportChanged(){
      if(helper?.restoring)return;
      if(submitted&&(!intro||!submitted.errors.length))submitted=null;
      const values=report.values??{};
      for(const key of [...skippedFields])if(String(values[key]??'').trim())skippedFields.delete(key);
      for(const key of [...skippedRows]){
        const [page,row]=key.split('/');
        for(let col=1;col<=8;col++)if(String(values[page+'/'+row+'/'+col]??'').trim()){skippedRows.delete(key);break;}
      }
      save();refresh();
    },
    get cardInset(){return 0;},
    get bottomClearance(){return root.hidden?0:Math.max(0,innerHeight-card.getBoundingClientRect().top);},
    dispose(){
      active=false;
      window.removeEventListener('pagehide',saveOnExit);
      clearTimeout(resetTimer);
      clearTimeout(locateTimer);
      clearTimeout(restoreTimer);
      coach?.dispose();
      if(demoExitPill){
        demoExitPill.hidden=true;
        demoExitPill.removeEventListener('click',exitDemoFromPill);
        demoExitPill.removeEventListener('pointerdown',stopPillPointer);
      }
      helper?.dispose();
      resizeObserver.disconnect();
      window.removeEventListener('keydown',closeOnEscape,true);
      if(lesson?.refreshShortcuts)window.removeEventListener('lab:shortcuts-changed',lesson.refreshShortcuts);
      window.removeEventListener('lab:reader-toggle',onReaderToggle);
      if(openReaders.size)document.body.style.removeProperty('--reader-guide-clearance');
      navToggle?.removeEventListener('click',toggleDrawer);
      root.remove();
    }
  };
}

