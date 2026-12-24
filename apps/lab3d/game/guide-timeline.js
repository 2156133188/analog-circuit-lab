import {lab01Specs} from './guide-lab01.js';

const wires=[
  ['genTip','信号源探头'],['genGnd','信号源地夹'],
  ['ch1Tip','CH1 探头'],['ch1Gnd','CH1 地夹'],
  ['meterTip','毫伏表测量夹'],['meterGnd','毫伏表地夹']
];
const steps=[
  ['task','领取实验任务','打开讲义，确认测量条件和报告要求。','task'],
  ...wires.map(([id,name])=>['lead:'+id,'连接'+name,'拿起'+name+'，按箱面提示接到信号点或公共地。','board']),
  ...lab01Specs.flatMap(({setting},row)=>[
    ['freq:'+row,'频率 · '+setting.split(' · ')[0],'在函数发生器上确认正弦波和教材频率。','gen'],
    ['vpp:'+row,'幅度 · '+setting.split(' · ')[1],'在 AMPL 输入口设置幅度，确认使用正确单位。','gen'],
    ...(row===0?[['output:0','开启主输出','按发生器 OUTPUT，再确认示波器 CH1 正在采集。','gen']]:[]),
    ['scope:'+row,'调清 CH1 波形','检查通道、采集状态、时基和垂直档位。','scope'],
    ['range:'+row,'核对毫伏表量程','量程要覆盖信号有效值，指针应落在便于读取的位置。','millivolt'],
    ['read:'+row,'读取 '+setting,'用 CH1 看波形，并对照交流毫伏表。','scope'],
    ['record:'+row,'记录 '+setting,'按读数填写这一行。','record']
  ]),
  ['prepare-diode','准备器件测量','关闭 MAIN 输出，把万用表调到 DIODE。','dmm'],
  ...['A / B','1 / 2','1 / 3','2 / 3'].flatMap((pair,row)=>[1,2].map(col=>[
    'sample:'+row+':'+col,(col===1?'测量 ':'换向测量 ')+pair,'用表笔接触指定端点，读取并记录压降或 OL。','board'
  ])),
  ['submit','核对并提交报告','核对原版报告中的信号数据和器件判定。','record']
];
const index=new Map(steps.map(([id],i)=>[id,i]));

export function timelineIndex(step){
  if(step.timelineIndex!==undefined)return step.timelineIndex;
  const parts=step.id.split(':');
  if(step.id==='done')return steps.length-1;
  if(step.phase===1||step.phase===5)return index.get(parts[0]);
  if(step.phase===2&&parts[0]==='wire')return index.get('lead:'+parts[1])??1;
  if(step.phase===4){
    if(step.sample)return index.get('sample:'+step.sample.join(':'));
    return index.get('prepare-diode');
  }
  const type=parts[0];
  const group={
    sine:'freq',freq:'freq',vpp:'vpp',output:'output',channel:'scope',run:'scope',settle:'scope',autoset:'scope',
    range:'range','meter-wait':'range',measure:'read',record:'record'
  };
  const row=step.signalRow??0;
  if(step.id==='fault'||step.id==='bridge')return index.get('lead:meterGnd');
  const name=group[type]??'freq';
  return index.get(name+':'+(name==='output'?0:row));
}

export const timelineEntries=steps;

export function createTimeline(card,focus,entries=steps,{onJump=()=>{},onCurrent=()=>{},phases=[]}={}){
  const scroller=card.querySelector('.guide-timeline');
  const back=card.querySelector('[data-current]');
  const preview=card.querySelector('.guide-preview');
  if(preview)preview.hidden=true;
  const previous=card.querySelector('[data-step-back]');
  const next=card.querySelector('[data-step-forward]');
  function center(i,instant=false){
    if(!rows[i]||rows[i].item.hidden)return;
    const viewport=scroller.getBoundingClientRect(),row=rows[i].item.getBoundingClientRect();
    const rowTop=row.top-viewport.top+scroller.scrollTop,rowBottom=rowTop+row.height;
    const pad=10;
    let top=scroller.scrollTop;
    if(rowTop<top+pad)top=rowTop-6;
    else if(rowBottom>top+viewport.height-pad)top=rowBottom-viewport.height+6;
    const maxTop=Math.max(0,scroller.scrollHeight-viewport.height);
    top=Math.max(0,Math.min(top,maxTop));
    if(Math.abs(top-scroller.scrollTop)<1)return;
    scroller.scrollTo({top,behavior:instant||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  const rows=new Array(entries.length);
  const groups=[];
  const manualOpen=new Set();
  let cursor=-1,wasDone=false,wasLocked=false,locked=false,done=false;
  // Long course timelines (02/05/08/09) are split into collapsible phase
  // groups so the student sees the phase outline first and only expands the
  // steps they need; short timelines stay a single flat list. Step rows are
  // created the first time their phase opens, so a 1361-step course no longer
  // puts thousands of hidden nodes in the DOM up front.
  const hasGroups=entries.length>=60&&entries.every(entry=>Number.isFinite(entry[5])&&entry[5]>0);
  function addRow(i,parent){
    const title=entries[i][1];
    const item=document.createElement('li');
    const button=document.createElement('button');button.type='button';
    button.title=title;button.dataset.stepIndex=String(i);
    const number=document.createElement('span');number.className='guide-step-number';number.textContent=String(i+1);
    const label=document.createElement('span');label.className='guide-step-name';label.textContent=title;
    const state=document.createElement('small');state.className='guide-step-state';
    button.append(number,label,state);item.append(button);
    (parent??scroller).append(item);
    button.onclick=()=>onJump(i,entries[i]);
    rows[i]={item,button,state,group:null};
  }
  function paintRow(i){
    const row=rows[i];if(!row)return;
    const stateName=i<cursor||done?'done':i===cursor?'now':'todo';
    if(row.item.dataset.state!==stateName)row.item.dataset.state=stateName;
    const stateText=stateName==='done'?'已完成':stateName==='now'?'当前':'待完成';
    if(row.state.textContent!==stateText)row.state.textContent=stateText;
    row.button.disabled=locked;
    if(i===cursor)row.button.setAttribute('aria-current','step');
    else row.button.removeAttribute('aria-current');
  }
  function ensureGroupRows(group){
    if(group.built)return;
    group.built=true;
    const fragment=document.createDocumentFragment();
    for(let i=group.start;i<group.end;i++){addRow(i,fragment);rows[i].group=group;}
    if(group.after&&group.after.parentNode===scroller)scroller.insertBefore(fragment,group.after);
    else scroller.append(fragment);
  }
  function expandGroup(group,open,manual=false){
    if(manual){if(open)manualOpen.add(group);else manualOpen.delete(group);}
    if(!group||group.expanded===open)return;
    group.expanded=open;
    group.toggle.setAttribute('aria-expanded',String(open));
    group.caret.textContent=open?'▾':'▸';
    group.headerRow.dataset.open=String(open);
    if(open){
      ensureGroupRows(group);
      for(let i=group.start;i<group.end;i++)if(rows[i]){rows[i].item.hidden=false;paintRow(i);}
      if(manual)requestAnimationFrame(()=>{
        const viewTop=scroller.getBoundingClientRect().top;
        const rowTop=group.headerRow.getBoundingClientRect().top;
        const target=Math.max(0,scroller.scrollTop+rowTop-viewTop-2);
        scroller.scrollTo({top:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
    }else{
      for(let i=group.start;i<group.end;i++)if(rows[i])rows[i].item.hidden=true;
    }
  }
  if(hasGroups){
    entries.forEach((entry,i)=>{
      const phase=entry[5];
      let group=groups[groups.length-1];
      if(!group||group.phase!==phase){
        const previousGroup=group;
        group={phase,start:i,end:i+1,expanded:false,built:false,after:null};
        const headerRow=document.createElement('li');headerRow.className='guide-group-row';
        const toggle=document.createElement('button');toggle.type='button';toggle.className='guide-group-toggle';
        toggle.setAttribute('aria-expanded','false');
        const caret=document.createElement('span');caret.className='guide-group-caret';caret.textContent='▸';caret.setAttribute('aria-hidden','true');
        const name=document.createElement('span');name.className='guide-group-name';
        name.textContent='阶段 '+phase+(phases[phase-1]?' · '+phases[phase-1]:'');
        const count=document.createElement('small');count.className='guide-group-count';
        toggle.append(caret,name,count);headerRow.append(toggle);scroller.append(headerRow);
        if(previousGroup)previousGroup.after=headerRow;
        Object.assign(group,{headerRow,toggle,caret,name,count});
        toggle.onclick=()=>expandGroup(group,!group.expanded,true);
        groups.push(group);
      }else group.end=i+1;
    });
    for(const group of groups)group.count.textContent='0/'+(group.end-group.start);
  }else{
    entries.forEach((_,i)=>addRow(i));
  }
  back.onclick=()=>{onCurrent();if(cursor>=0)center(cursor);};
  previous.onclick=()=>{if(cursor>0)onJump(cursor-1,entries[cursor-1]);};
  next.onclick=()=>{if(cursor>=0&&cursor<entries.length-1)onJump(cursor+1,entries[cursor+1]);};
  return (step,courseIndex,{locked:isLocked=false}={})=>{
    const activeIndex=courseIndex??timelineIndex(step);
    done=step.id==='done';locked=isLocked;
    previous.disabled=locked||activeIndex<=0;
    next.disabled=locked||activeIndex>=entries.length-1;
    back.disabled=locked;
    if(!Number.isInteger(activeIndex)||activeIndex<0||activeIndex>=entries.length)return;
    if(cursor===activeIndex&&done===wasDone&&locked===wasLocked)return;
    const first=cursor<0;
    const previousCursor=cursor,previousDone=wasDone,previousLocked=wasLocked;
    const moved=activeIndex!==cursor;
    cursor=activeIndex;wasDone=done;wasLocked=locked;
    if(hasGroups){
      if(moved){
        const activeGroup=groups.find(group=>activeIndex>=group.start&&activeIndex<group.end);
        if(activeGroup&&!activeGroup.expanded)expandGroup(activeGroup,true);
        // Accordion: close groups that were only opened automatically while
        // walking through them; groups the user opened by hand stay open.
        for(const group of groups)if(group!==activeGroup&&group.expanded&&!manualOpen.has(group))expandGroup(group,false);
      }
      for(const group of groups){
        const doneCount=done?group.end-group.start:Math.min(Math.max(cursor-group.start,0),group.end-group.start);
        const text=doneCount+'/'+(group.end-group.start);
        if(group.count.textContent!==text)group.count.textContent=text;
      }
    }
    // Only rows whose state can have changed repaint: all when the first step
    // renders or the locked/done state flips, otherwise the small range
    // between the previous and current cursor. This keeps deep jumps fast.
    if(first||done!==previousDone||locked!==previousLocked){
      for(let i=0;i<entries.length;i++)if(rows[i])paintRow(i);
    }else{
      const lo=Math.min(previousCursor,cursor),hi=Math.max(previousCursor,cursor);
      for(let i=lo;i<=hi;i++)if(rows[i])paintRow(i);
    }
    requestAnimationFrame(()=>center(cursor,first));
  };
}

export function createTimelineTools(card,{onAuto,onRecord,onDemoToggle,onDemoStop,onDemoStep}){
  const tools=document.createElement('section');
  tools.className='guide-timeline-tools';
  tools.setAttribute('aria-label','操作辅助与实验演示');
  tools.innerHTML=`
    <div class="guide-helper-actions" hidden>
      <button type="button" data-help-auto hidden>帮我做这一步</button>
      <button type="button" data-help-record hidden>记录到报告</button>
    </div>
    <div class="guide-demo-actions" aria-label="演示控制">
      <button type="button" data-demo-toggle>开始自动演示</button>
      <button type="button" data-demo-step hidden>演示一步</button>
      <button type="button" data-demo-stop hidden>退出演示</button>
    </div>
    <p class="guide-tools-status" role="status" hidden></p>`;
  card.append(tools);
  const helpers=tools.querySelector('.guide-helper-actions');
  const auto=tools.querySelector('[data-help-auto]');
  const record=tools.querySelector('[data-help-record]');
  const toggle=tools.querySelector('[data-demo-toggle]');
  const step=tools.querySelector('[data-demo-step]');
  const stop=tools.querySelector('[data-demo-stop]');
  const statusLine=tools.querySelector('.guide-tools-status');
  auto.onclick=onAuto;
  record.onclick=onRecord;
  toggle.onclick=onDemoToggle;
  step.onclick=onDemoStep;
  stop.onclick=onDemoStop;
  const demoLabels={idle:'开始自动演示',playing:'暂停演示',paused:'继续演示',finished:'重播演示'};
  return ({canAuto=true,canRecord=false,demo='idle',busy=false,running=false,status=''}={})=>{
    const showingDemo=demo!=='idle';
    tools.dataset.demo=demo;
    tools.dataset.running=String(Boolean(running));
    // 「帮我做这一步」每一步都常显可点；执行中显示“正在做…”，此时再点会排队接着做下一步。
    auto.hidden=showingDemo||!canAuto;
    record.hidden=!canRecord;
    helpers.hidden=showingDemo||(!canAuto&&!canRecord);
    auto.disabled=busy&&!running;
    record.disabled=busy&&!running;
    const autoLabel=running?'正在做…':(busy?'请稍候…':'帮我做这一步');
    if(auto.textContent!==autoLabel)auto.textContent=autoLabel;
    toggle.textContent=demoLabels[demo]??demoLabels.idle;
    toggle.disabled=busy&&!showingDemo;
    step.hidden=demo!=='paused';
    step.disabled=busy;
    stop.hidden=!showingDemo;
    const message=status||(showingDemo?'演示数据独立保存': '');
    if(statusLine.textContent!==message)statusLine.textContent=message;
    statusLine.hidden=!message;
  };
}

