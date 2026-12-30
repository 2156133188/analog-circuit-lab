import {courses} from './courses.js?v=ui-29';
import {createControlsGuide,createLabTutorial} from './controls-guide.js?v=ui-34';

import { icon } from './ui/icons.js?v=ui-34';
import {createNavigation,createTransitionView,foregroundClock,paintOpportunity} from './transition.js?v=ui-34';

for(const slot of document.querySelectorAll('[data-icon]')){
  slot.setAttribute('aria-hidden','true');
  slot.innerHTML=icon(slot.dataset.icon);
}

const loading=document.getElementById('boot');
const loadingMessage=document.getElementById('boot-message');
const menu=document.getElementById('menu');
const cover=document.getElementById('cover');
const selection=document.getElementById('selection');
const navigation=document.getElementById('course-nav');
const linkBack=navigation.querySelector('a');
const tutorial=createLabTutorial();
const controlsGuide=createControlsGuide({onRestart:()=>{
  if(navigation.hidden)void open(names.get('00'));
  else tutorial.start();
}});
document.getElementById('cover-help').addEventListener('click',()=>controlsGuide.open());
navigation.querySelector('#controls-help').addEventListener('click',()=>controlsGuide.open());
const names=new Map();
const guidance=document.getElementById('guide-choice');
const guideDescription=document.getElementById('guide-description');
let guided=true;
function updateChoice(){
  guidance.querySelector('input[value="'+(guided?'guided':'free')+'"]').checked=true;
  guideDescription.dataset.mode=guided?'guided':'free';
  const description=guided?'跟随步骤提示接线、测量和记录，按需查看步骤目录':'自行接线、测量和记录，可随时查阅实验讲义';
  guideDescription.textContent=description;
  if(guided)mode='case';
  for(const link of document.querySelectorAll('.course-card'))link.href=lessonUrl(link.dataset.lab);
}
guidance.addEventListener('change',event=>{
  guided=event.target.value==='guided';
  mode='case';
  updateChoice();
  history.replaceState({},'',menuUrl());
});
let mode='case';
function tutorialOption(){return new URLSearchParams(location.search).get('tutorial');}
function lessonUrl(id){
  if(id==='00')return '?lab=00&mode=case&guide=1';
  const option=tutorialOption();
  return '?lab='+id+(mode==='case'?'&mode=case':'')+'&guide='+(guided?'1':'0')+
    (option==='0'||option==='1'?'&tutorial='+option:'');
}
function menuUrl(){return (mode==='case'?'?mode=case':'?mode=teaching')+(guided?'&guide=1':'&guide=0')+'#experiments';}
clearTimeout(window.menuBootTimeout);
let runtime, visibleScreen;
const nav=createNavigation();
const actions=document.getElementById('boot-actions');
const view=createTransitionView(loading,[menu,navigation,document.getElementById('view'),document.getElementById('hud-pill-row')]);
function block(value){
  view.block(value);
  document.body.toggleAttribute('data-transitioning',value);
  runtime?.setNavigationBlocked(value);
}

const courseTopics={
  '00':['2–3 分钟 · 接线到交卷'],
  '01':['信号测量','器件测量'],
  '02':['静态工作点','输入与输出电阻'],
  '05':['差模与共模','共模抑制比'],
  '08':['反相与同相','加减法与积分'],
  '09':['选频网络','闭环起振']
};

for(const [id,definition] of Object.entries(courses).sort(([a],[b])=>a.localeCompare(b))){
  const link=document.createElement('a');
  link.dataset.lab=id;
  link.href=lessonUrl(id);
  link.className='course-card';
  const image=new Image();
  image.src='game/assets/'+definition.image+'.webp';
  image.alt='';
  image.width=720;
  image.height=493;
  const photo=document.createElement('div');
  photo.className='course-photo';
  photo.append(image);
  const caption=document.createElement('div');
  caption.className='course-caption';
  const badge=document.createElement('span');
  badge.className='course-number lab-code lab-badge lab-badge--neutral';
  badge.textContent=id;
  const title=document.createElement('h2');
  title.textContent=definition.title;
  const topics=document.createElement('ul');
  topics.className='course-topics';
  for(const topic of courseTopics[id]??definition.tables.map(([name])=>name).slice(0,2)){
    const item=document.createElement('li');
    item.textContent=topic;
    topics.append(item);
  }
  const affordance=document.createElement('span');
  affordance.className='course-enter';
  affordance.innerHTML=icon('chevron-right',{size:18});
  caption.append(badge,title,topics,affordance);
  link.append(photo,caption);
  document.getElementById('course-list').append(link);
  names.set(id,{...definition,id});
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    void open(names.get(id));
  });
}
function showMenu(screen){
  const select=screen==='selection';
  tutorial.hide();
  controlsGuide.setIntro(false);
  runtime?.pause();
  menu.hidden=false;
  cover.hidden=select;
  selection.hidden=!select;
  navigation.hidden=true;
  visibleScreen=screen;
  document.title='模拟电子技术实验室';
}
function action(label,run){
  const button=document.createElement('button');
  button.type='button';
  button.className='lab-btn lab-btn--secondary lab-btn--md';
  button.textContent=label;
  button.addEventListener('click',run);
  actions.append(button);
  actions.hidden=false;
}
function clearActions(){actions.replaceChildren();actions.hidden=true;}
function lessonHref(to){
  const url=new URL(location.href);
  url.searchParams.set('lab',to.lab);
  url.searchParams.delete('preview');
  url.searchParams.set('mode',to.mode);
  url.searchParams.set('guide',to.guided?'1':'0');
  if(to.tutorial==='0'||to.tutorial==='1')url.searchParams.set('tutorial',to.tutorial);
  else url.searchParams.delete('tutorial');
  url.hash='';
  return url.href;
}
function open(definition,options={mode,guided,tutorial:tutorialOption()},historyMode='push'){
  const intro=definition.id==='00';
  return navigate({screen:'bench',lab:definition.id,mode:intro?'case':options.mode,
    guided:intro||options.guided,tutorial:intro?null:options.tutorial??null},historyMode);
}
function writeURL(to,historyMode){
  if(!historyMode)return;
  const target=to.screen==='bench'?lessonHref(to):to.screen==='selection'?menuUrl():location.pathname;
  if(new URL(target,location.href).href!==location.href)history[historyMode+'State']({},'',target);
}
async function crossfade(to,signal){
  const incoming=to==='cover'?cover:selection;
  const outgoing=to==='cover'?selection:cover;
  if(view.reduced){showMenu(to);return;}
  menu.dataset.crossfade='';
  incoming.hidden=false;
  outgoing.setAttribute('aria-hidden','true');
  const animations=[outgoing.animate([{opacity:1},{opacity:0}],{duration:160,fill:'both'}),
    incoming.animate([{opacity:0,transform:'translateY(.375rem)'},{opacity:1,transform:'none'}],
      {duration:160,easing:'ease-out',fill:'both'})];
  const abort=()=>animations.forEach(animation=>animation.cancel());
  signal.addEventListener('abort',abort,{once:true});
  try{await Promise.all(animations.map(animation=>animation.finished));}
  finally{
    signal.removeEventListener('abort',abort);
    abort();
    delete menu.dataset.crossfade;
    outgoing.removeAttribute('aria-hidden');
    showMenu(signal.aborted?visibleScreen:to);
  }
}
async function navigate(to,historyMode,{dismiss=false}={}){
  const request=nav.begin(to,{force:dismiss&&loading.dataset.state==='error'&&!loading.hidden});
  if(!request)return;
  const {signal}=request;
  block(true);
  clearActions();
  const isBench=to.screen==='bench';
  let reload=false, timer;
  const clock=foregroundClock(undefined,!document.hidden);
  const visibility=()=>clock.setVisible(!document.hidden);
  const context=()=>updateStatus();
  function updateStatus(){
    if(!nav.owns(request)||signal.aborted)return;
    const elapsed=clock.elapsed();
    if(elapsed>=30000){request.controller.abort(new Error('加载超时，请重新尝试。'));return;}
    if(elapsed>=1500&&actions.hidden)action('返回选课',()=>void navigate({screen:'selection'},'replace',{dismiss:true}));
    const phase=request.phase==='WAITING_FRAME'?'正在绘制实验台':'正在准备实验 '+to.lab;
    const message=runtime?.contextLost()?'图形设备连接正在恢复…':phase+(elapsed>=8000?' · 加载时间较长…':'…');
    if(loadingMessage.textContent!==message)loadingMessage.textContent=message;
  }
  try{
    if(!isBench&&!visibleScreen){
      showMenu(to.screen);
      await view.reveal(signal,160);
    }else if(!isBench&&loading.hidden&&visibleScreen&&visibleScreen!=='bench'){
      await crossfade(to.screen,signal);
    }else{
      loading.dataset.state='loading';
      loadingMessage.textContent=isBench?'正在准备实验 '+to.lab+'…':'正在返回…';
      if(isBench){
        document.addEventListener('visibilitychange',visibility);
        window.addEventListener('lab:context-lost',context);
        window.addEventListener('lab:context-restored',context);
        timer=setInterval(updateStatus,200);
      }
      // Start importing while the old screen is still fading underneath the overlay.
      const loadingRuntime=isBench?import('./runtime.js?v=ui-34').catch(error=>{reload=true;throw error;}):null;
      void loadingRuntime?.catch(()=>{});
      await view.cover(signal,isBench?110:100);
      signal.throwIfAborted();
      if(isBench){
        request.phase='PREPARING';
        runtime=await abortable(loadingRuntime,signal);
        const course={...names.get(to.lab),mode:to.mode,guided:to.guided};
        const session=await abortable(nav.serialize(request,()=>runtime.enter(course,
          ()=>void open(names.get('01'),{mode:'case',guided:true,tutorial:'0'}),{
            transitionId:request.id,signal,onCommit:()=>{request.phase='COMMITTING';request.committed=true;}
          })),signal);
        request.phase='WAITING_FRAME';
        await session.firstPaint;
        request.paintConfirmed=true;
        do{await paintOpportunity(signal);}while(!runtime.hasPaint(request.id));
        signal.throwIfAborted();
        visibleScreen='bench';
        menu.hidden=true;
        navigation.hidden=false;
        linkBack.href=menuUrl();
        controlsGuide.setIntro(to.lab==='00');
        document.title=new URLSearchParams(location.search).has('startup-check')
          ? '实验 '+course.id+(course.mode==='case'?' 实验箱':'')+' 已出图 · '+window.BenchGame.adapter
          : course.title+' · 模拟电子技术实验室';
        tutorial.hide();
      }else showMenu(to.screen);
      request.phase='REVEALING';
      if(isBench){
        while(!await view.reveal(signal,180,()=>runtime.hasPaint(request.id))){
          request.phase='WAITING_FRAME';
          do{await paintOpportunity(signal);}while(!runtime.hasPaint(request.id));
          request.phase='REVEALING';
        }
      }else await view.reveal(signal,140);
    }
    signal.throwIfAborted();
    writeURL(to,historyMode);
    nav.complete(request);
    block(false);
    focusScreen(to.screen);
    if(isBench&&to.lab!=='00'&&to.tutorial==='1')tutorial.enter('1');
  }catch(error){
    if(!nav.owns(request))return;
    if(!signal.aborted)console.error(error);
    nav.fail(request,{screen:'selection'});
    // The opaque error surface owns input until a recovery action is selected.
    loading.style.opacity='1';
    loading.hidden=false;
    showMenu('selection');
    writeURL({screen:'selection'},'replace');
    loading.dataset.state='error';
    loadingMessage.textContent=reload?error.message:(signal.aborted&&signal.reason===error?error.message:'实验资源加载失败。'+(error.message?' '+error.message:''));
    clearActions();
    if(reload){
      action('重新加载',()=>{history.replaceState({},'',lessonHref(to));location.reload();});
    }else action('重新尝试',()=>void navigate(to,'push'));
    action('返回选课',()=>void navigate({screen:'selection'},'replace',{dismiss:true}));
    actions.firstElementChild?.focus();
  }finally{
    clearInterval(timer);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('lab:context-lost',context);
    window.removeEventListener('lab:context-restored',context);
  }
}
function focusScreen(screen){
  if(screen==='cover')cover.querySelector('.start-link').focus({preventScroll:true});
  if(screen==='selection')selection.querySelector('.selection-back').focus({preventScroll:true});
}
function abortable(promise,signal){
  return new Promise((resolve,reject)=>{
    const abort=()=>reject(signal.reason);
    if(signal.aborted)abort();
    else signal.addEventListener('abort',abort,{once:true});
    promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
  });
}
function route(){
  const query=new URLSearchParams(location.search);
  const id=query.get('lab');
  const guideOption=query.get('guide');
  guided=guideOption==='1'||(guideOption===null&&query.get('mode')!=='teaching');
  mode=names.has(id)&&query.get('mode')==='teaching'?'teaching':'case';
  updateChoice();
  if(names.has(id))void open(names.get(id),{mode,guided,tutorial:tutorialOption()},null);
  else void navigate({screen:location.hash==='#experiments'?'selection':'cover'},null,{dismiss:true});
}
for(const [link,screen] of [[cover.querySelector('.start-link'),'selection'],[selection.querySelector('.selection-back'),'cover'],[linkBack,'selection']]){
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    void navigate({screen},'push');
  });
}
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
route();
