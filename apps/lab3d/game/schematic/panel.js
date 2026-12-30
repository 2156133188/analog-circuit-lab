import {icon} from '../ui/icons.js';
import {getStages,loadSheet} from './catalog.js';
import {followStage} from './stage.js';
import {createTopology,snapshotTopology} from './topology.js';
import {matchConnections} from './match.js';
import {connectionDisplay,renderSheet} from './render.js';

const controls={left:['arrow-left','停靠左侧'],right:['arrow-right','停靠右侧'],collapse:['chevron-up','收起图纸'],
  close:['x','关闭电路图'],less:['zoom-out','缩小'],fit:['maximize-2','适配纸面'],more:['zoom-in','放大']};
const button=(key,[shape,label])=>'<button type="button" class="lab-btn lab-btn--toolbar" data-action="'+key+'" aria-label="'+label+'" title="'+label+'">'+icon(shape)+'</button>';
const buttonGroup=keys=>keys.map(key=>button(key,controls[key])).join('');
const legend='<div class="schematic-legend" role="group" aria-label="图例"><span>图例</span>'+
  [['fixed','板内固定'],['fixture','预接'],['matched','已接'],['reference','待接']].map(([state,label])=>
    '<span><i aria-hidden="true" data-state="'+state+'"></i>'+label+'</span>').join('')+'</div>';
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;

export function createSchematicPanel({course,hardware,nav,read,onLayout,onOpen}){
  const stages=getStages(course.id);
  const topology=createTopology(course.id,hardware);
  const panel=document.createElement('aside');
  panel.className='lab-glass-regular';panel.id='schematic-panel';panel.hidden=true;
  panel.setAttribute('aria-labelledby','schematic-title');
  panel.dataset.side='right';
  panel.innerHTML='<header class="schematic-head"><h2 id="schematic-title">电路图</h2>'+buttonGroup(['left','right','collapse','close'])+'</header>'+
    '<div class="schematic-body"><div class="schematic-tools"><select aria-label="电路图阶段"></select>'+
    '<div class="lab-segmented" role="group" aria-label="电路图模式"><button type="button" class="lab-segmented__item" data-mode="full" aria-pressed="true">完整模式</button>'+
    '<button type="button" class="lab-segmented__item" data-mode="missing" aria-pressed="false">查缺补漏</button></div></div>'+
    legend+'<div class="schematic-paper" tabindex="0" aria-label="图纸，方向键平移，加减键缩放"></div><p class="schematic-note" hidden></p>'+
    '<footer class="schematic-foot"><output aria-live="polite"></output><kbd class="lab-kbd"></kbd>'+buttonGroup(['less','fit','more'])+'</footer></div>';
  document.body.append(panel);
  const $=selector=>panel.querySelector(selector);
  const paper=$('.schematic-paper'), header=$('.schematic-head'), select=$('select'), output=$('output'), note=$('.schematic-note');
  const modeButtons=[...panel.querySelectorAll('[data-mode]')];
  const collapse=$('[data-action="collapse"]');
  select.add(new Option('跟随当前步骤','follow'));
  for(const stage of stages)select.add(new Option('图 '+stage.figure+' · '+stage.title,stage.id));
  modeButtons[1].disabled=!topology.supported;
  let open=false, suspended=false, side='right', collapsed=false, waveCollapsed=false;
  let trigger, load, sheet, diagram, selected, signature, tick=0, layoutSignature='', scale=1, x=0,y=0, drag=null;
  let mode='full', evidence=new Map();

  const bounds=()=>panel.hidden?null:panel.getBoundingClientRect();
  const wave=()=>document.querySelector('.scope-wave-card:not([hidden])');
  const shouldSuspend=()=>!!document.querySelector('dialog[open],.guide-drawer:not([hidden])');
  const schedule=()=>{if(open&&!tick)tick=requestAnimationFrame(update);};
  function layout(){
    const navRect=nav.closest('nav').getBoundingClientRect();
    const guide=document.querySelector('.lab-guide:not([hidden]) .guide-card')?.getBoundingClientRect();
    const em=parseFloat(getComputedStyle(document.documentElement).fontSize), gap=em*.875;
    const width=Math.min(Math.max(24*em,innerWidth*.32),38*em,innerWidth*.42);
    const compact=innerWidth-width-gap*3<30*em;
    const top=Math.max(gap,navRect.bottom+gap);
    const bottom=guide?.height&&guide.top>top?guide.top-gap:innerHeight-gap;
    const height=Math.max(0,bottom-top);
    panel.toggleAttribute('data-compact',compact);
    panel.style.setProperty('--schematic-top',top+'px');
    panel.style.setProperty('--schematic-height',height+'px');
    panel.dataset.side=side;
    const waveform=wave();
    if(waveform&&!compact&&overlap(panel.getBoundingClientRect(),waveform.getBoundingClientRect()))panel.dataset.side=side==='right'?'left':'right';
    panel.toggleAttribute('data-collapsed',collapsed||waveCollapsed||!!waveform&&compact||height<em*10);
    collapse.setAttribute('aria-expanded',String(!panel.hasAttribute('data-collapsed')));
    collapse.setAttribute('aria-label',collapsed?'展开图纸':'收起图纸');
    collapse.title=collapse.getAttribute('aria-label');
    collapse.innerHTML=icon(collapsed?'chevron-down':'chevron-up');
    for(const key of ['left','right'])$('[data-action="'+key+'"]').setAttribute('aria-pressed',String(panel.dataset.side===key));
    const rect=bounds();
    const next=[rect?.left,rect?.top,rect?.width,rect?.height].join('/');
    if(next!==layoutSignature){layoutSignature=next;onLayout?.();}
  }
  function paintView(){
    if(diagram)diagram.root.style.transform='translate('+x+'px, '+y+'px) scale('+scale+')';
    $('[data-action="fit"]').title='适配纸面 · '+Math.round(scale*100)+'%';
  }
  function zoom(factor,point){
    const next=Math.max(.75,Math.min(3,scale*factor));
    if(point){
      const rect=paper.getBoundingClientRect(), ratio=next/scale;
      const px=point.clientX-rect.left-rect.width/2,py=point.clientY-rect.top-rect.height/2;
      x=px-(px-x)*ratio;y=py-(py-y)*ratio;
    }
    scale=next;paintView();
  }
  function status(message,retry){
    const node=document.createElement('div');node.className='schematic-message';node.setAttribute('role','status');
    node.textContent=message;
    if(retry){const button=document.createElement('button');button.type='button';button.className='lab-btn lab-btn--secondary';
      button.textContent='重新加载图纸';button.addEventListener('click',fetchSheet);node.append(document.createElement('br'),button);}
    paper.replaceChildren(node);
  }
  async function fetchSheet(){
    if(sheet||load||!open)return;
    const controller=load=new AbortController();
    status('正在加载电路图…');
    try{
      const data=await loadSheet(course.id,controller.signal);
      if(controller.signal.aborted)return;
      sheet=data;schedule();
    }catch(error){if(!controller.signal.aborted)status(error.message,true);}
    finally{if(load===controller)load=null;}
  }
  function update(){
    tick=0;
    if(!open)return;
    const hide=suspended||shouldSuspend();
    if(panel.hidden!==hide){panel.hidden=hide;onLayout?.();}
    if(hide)return;
    layout();
    if(!sheet)return;
    const {state,step}=read();
    const stageId=select.value==='follow'?followStage(course.id,step):select.value;
    const stage=stages.find(item=>item.id===stageId)??stages[0];
    if(!stage)return;
    if(stage!==selected){
      selected=stage;signature=null;
      diagram=renderSheet(stage,sheet.figures[stage.drawing],id=>topology.ports.get(topology.fixed.resolve(id))?.label);
      paper.replaceChildren(diagram.root);
      $('h2').textContent='电路图 · '+course.id+' · 图 '+stage.figure;
      select.options[0].textContent='跟随 · '+stage.title;
      paintView();
    }
    const snapshot=snapshotTopology(topology,state);
    if(signature!==snapshot.signature){
      signature=snapshot.signature;
      evidence=matchConnections(stage,snapshot);
    }
    diagram.update(mode,evidence);
    let fixtureCount=0,count=0,complete=0;
    for(const edge of stage.connections){
      const display=connectionDisplay(edge,'full',evidence.get(edge.id));
      if(display==='fixture')fixtureCount++;
      else if(edge.kind!=='switch'&&!edge.local){
        count++;
        if(display==='matched')complete++;
      }
    }
    const summary=topology.supported
      ?'已接 '+complete+' / '+count+(fixtureCount?' · 预接 '+fixtureCount+' 条':'')
      :'当前载体仅提供完整参考图';
    if(output.textContent!==summary)output.textContent=summary;
    const settingsNote=course.id==='08'&&!snapshot.settings.chip?'芯片未安装':course.id==='05'?
      (snapshot.settings.tail==='current'?'K · 恒流源':'K · 尾电阻'):'';
    const text=[stage.note,settingsNote].filter(Boolean).join(' · ');
    if(note.textContent!==text)note.textContent=text;
    note.hidden=!text;
  }
  const resize=new ResizeObserver(schedule);
  for(const element of [document.documentElement,nav.closest('nav')])resize.observe(element);
  const observer=new MutationObserver(records=>{
    if(!open)return;
    if(records.some(({target})=>target instanceof HTMLElement&&target.matches('dialog,.guide-drawer,.lab-guide,.guide-card,.scope-wave-card'))){schedule();}
  });
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','hidden','class']});
  for(const element of document.querySelectorAll('.guide-card'))resize.observe(element);
  select.addEventListener('change',schedule);
  for(const item of modeButtons)item.addEventListener('click',()=>{
    mode=item.dataset.mode;
    for(const other of modeButtons)other.setAttribute('aria-pressed',String(item===other));
    schedule();
  });
  function close(restore=true){
    if(!open)return false;
    open=false;panel.hidden=true;nav.setAttribute('aria-expanded','false');
    load?.abort();load=null;
    cancelAnimationFrame(tick);tick=0;
    if(restore&&trigger?.isConnected)trigger.focus({preventScroll:true});
    trigger=null;onLayout?.();
    return true;
  }
  function show(source){
    if(open)return;
    open=true;trigger=source;waveCollapsed=false;nav.setAttribute('aria-expanded','true');
    update();void fetchSheet();
    onOpen?.();
    if(source&&!panel.hidden)$('[data-action="close"]').focus({preventScroll:true});
  }
  function toggle(source){if(!close())show(source);}
  const actions={left:()=>{side='left';schedule();},right:()=>{side='right';schedule();},
    collapse:()=>{collapsed=!collapsed;waveCollapsed=false;schedule();},close:()=>close(),less:()=>zoom(1/1.2),more:()=>zoom(1.2),
    fit:()=>{x=y=0;scale=1;paintView();}};
  for(const item of panel.querySelectorAll('[data-action]'))item.addEventListener('click',actions[item.dataset.action]);
  for(const surface of [paper,header]){
    surface.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button'))return;
      drag={id:event.pointerId,surface,startX:event.clientX,startY:event.clientY,x,y};surface.setPointerCapture(event.pointerId);
    });
    surface.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      if(surface===paper){x=drag.x+event.clientX-drag.startX;y=drag.y+event.clientY-drag.startY;paintView();}
    });
    surface.addEventListener('pointerup',event=>{
      if(drag?.id!==event.pointerId)return;
      if(surface===header&&Math.abs(event.clientX-drag.startX)>8){side=event.clientX<innerWidth/2?'left':'right';schedule();}
      drag=null;
    });
    surface.addEventListener('lostpointercapture',()=>{drag=null;});
  }
  paper.addEventListener('wheel',event=>{event.preventDefault();zoom(Math.exp(-event.deltaY*.002),event);},{passive:false});
  paper.addEventListener('keydown',event=>{
    const direction={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[event.key];
    if(direction){x+=direction[0];y+=direction[1];paintView();}
    else if(event.key==='+'||event.key==='=')actions.more();
    else if(event.key==='-')actions.less();
    else return;
    event.preventDefault();
  });
  for(const type of ['pointerdown','pointermove','pointerup','wheel','contextmenu'])panel.addEventListener(type,event=>{
    if(type==='contextmenu')event.preventDefault();
    event.stopPropagation();
  });
  return {open:show,toggle,close,bounds,refresh:schedule,contains:node=>panel.contains(node),
    cancelDrag(){if(!drag)return false;const {surface,id}=drag;drag=null;if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);return true;},
    get visible(){return open&&!panel.hidden;},
    setKey:key=>{$('kbd').textContent=key;},
    setSuspended(value){suspended=value;if(open)update();},
    waveformChanged(value){waveCollapsed=value&&open&&panel.hasAttribute('data-compact');schedule();},
    dispose(){close(false);resize.disconnect();observer.disconnect();panel.remove();}
  };
}
