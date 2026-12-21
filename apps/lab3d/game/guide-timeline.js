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

export function createTimeline(card,focus,entries=steps,{onBrowse=()=>{},onJump=()=>{},onCurrent=()=>{}}={}){
  const scroller=card.querySelector('.guide-timeline');
  const back=card.querySelector('[data-current]');
  const preview=card.querySelector('.guide-preview');
  const previewTitle=preview.querySelector('strong'),previewText=preview.querySelector('p');
  const locate=preview.querySelector('button');
  const jump=preview.querySelector('[data-jump]');
  const previous=card.querySelector('[data-step-back]');
  const next=card.querySelector('[data-step-forward]');
  const rows=entries.map(([,title],i)=>{
    const item=document.createElement('li');
    const button=document.createElement('button');button.type='button';
    const number=document.createElement('span');number.className='guide-step-number';number.textContent=String(i+1);
    const label=document.createElement('span');label.className='guide-step-name';label.textContent=title;
    const state=document.createElement('small');state.className='guide-step-state';
    button.append(number,label,state);item.append(button);scroller.append(item);
    button.onclick=()=>{select(i);onBrowse(i,entries[i]);};
    return {item,button,state};
  });
  let cursor=-1,selected=null,viewing=null,wasDone=false,wasLocked=false;
  function center(i,instant=false){
    if(!rows[i])return;
    const viewport=scroller.getBoundingClientRect(),row=rows[i].item.getBoundingClientRect();
    scroller.scrollTo({top:scroller.scrollTop+row.top-viewport.top+(row.height-viewport.height)/2,
      behavior:instant||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function select(i){
    if(selected!==null)rows[selected].button.removeAttribute('data-selected');
    selected=i===cursor?null:i;
    preview.hidden=selected===null;
    if(selected!==null){
      rows[i].button.dataset.selected='true';
      const [,title,body,station]=entries[i];
      previewTitle.textContent=title;previewText.textContent=body;
      locate.hidden=station==='task';
      locate.onclick=()=>focus(station);
      jump.onclick=()=>onJump(i,entries[i]);
    }
    center(i);
  }
  function moveSelection(direction){
    const from=selected??cursor;
    const destination=Math.max(0,Math.min(rows.length-1,from+direction));
    if(destination!==from){select(destination);onBrowse(destination,entries[destination]);}
  }
  back.onclick=()=>{onCurrent();select(cursor);};
  previous.onclick=()=>moveSelection(-1);
  next.onclick=()=>moveSelection(1);
  return (step,courseIndex,viewIndex=null,{locked=false,jumpLabel=''}={})=>{
    const activeIndex=courseIndex??timelineIndex(step);
    const done=step.id==='done';
    jump.hidden=!jumpLabel;
    jump.textContent=jumpLabel;
    previous.disabled=locked||(viewIndex??activeIndex)<=0;
    next.disabled=locked||(viewIndex??activeIndex)>=rows.length-1;
    back.disabled=locked;
    if(!rows[activeIndex]||(cursor===activeIndex&&done===wasDone&&viewIndex===viewing&&locked===wasLocked))return;
    const first=cursor<0;
    const changedView=viewIndex!==viewing;
    cursor=activeIndex;wasDone=done;viewing=viewIndex;wasLocked=locked;
    rows.forEach(({item,button,state},i)=>{
      item.dataset.state=i<cursor||done?'done':i===cursor?'now':'todo';
      state.textContent=i<cursor||done?'已完成':i===cursor?'当前':'待完成';
      button.disabled=locked;
      if(i===cursor)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    if(viewIndex!==null){if(changedView)select(viewIndex);return;}
    if(changedView){select(cursor);return;}
    if(selected===null)requestAnimationFrame(()=>center(cursor,first));
    else if(selected===cursor)select(cursor);
  };
}

export function createTimelineTools(card,{onAuto,onRecord,onDemoToggle,onDemoStop,onDemoStep}){
  const tools=document.createElement('section');
  tools.className='guide-timeline-tools';
  tools.setAttribute('aria-label','操作辅助与实验演示');
  tools.innerHTML=`
    <div class="guide-helper-actions" hidden>
      <button type="button" data-help-auto hidden>自动完成本步</button>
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
  return ({canAuto=false,canRecord=false,demo='idle',busy=false,status=''}={})=>{
    const showingDemo=demo!=='idle';
    tools.dataset.demo=demo;
    auto.hidden=!canAuto;
    record.hidden=!canRecord;
    helpers.hidden=showingDemo||(!canAuto&&!canRecord);
    auto.disabled=record.disabled=busy;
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

