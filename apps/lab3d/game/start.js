import {courses} from './courses.js?v=labcase-1';
import {createControlsGuide,createLabTutorial} from './controls-guide.js?v=ui-10';

import { icon } from './ui/icons.js';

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
const tutorialLink=document.getElementById('selection-tutorial');
const tutorial=createLabTutorial();
const controlsGuide=createControlsGuide({onRestart:()=>{
  if(navigation.hidden)enterTutorial();
  else tutorial.start();
}});
document.getElementById('cover-help').addEventListener('click',()=>controlsGuide.open());
navigation.querySelector('#controls-help').addEventListener('click',()=>controlsGuide.open());
window.addEventListener('keydown',event=>{
  if(event.key!=='?'||event.repeat||event.defaultPrevented||navigation.hidden||pending||
      event.target.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
  event.preventDefault();
  controlsGuide.open();
});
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
  const option=tutorialOption();
  return '?lab='+id+(mode==='case'?'&mode=case':'')+'&guide='+(guided?'1':'0')+
    (option==='0'||option==='1'?'&tutorial='+option:'');
}
function menuUrl(){return (mode==='case'?'?mode=case':'?mode=teaching')+(guided?'&guide=1':'&guide=0')+'#experiments';}
clearTimeout(window.menuBootTimeout);
let runtime, ready=false, pending=false;

const courseTopics={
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
function enterTutorial(){
  const query=new URL(tutorialLink.href).searchParams;
  void open(names.get(query.get('lab')),{mode:'case',guided:false,tutorial:query.get('tutorial')});
}
tutorialLink.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  enterTutorial();
});
function showMenu(select=true){
  tutorial.hide();
  runtime?.pause();
  menu.hidden=false;
  cover.hidden=select;
  selection.hidden=!select;
  navigation.hidden=true;
  if(!pending)loading.hidden=true;
  document.title='模拟电子技术实验室';
}
function setLoading(message){
  loading.hidden=false;
  loadingMessage.textContent=message;
  loading.dataset.state='loading';
  loading.querySelector('button')?.remove();
}
async function open(definition,options={mode,guided,tutorial:tutorialOption()}){
  const course={...definition,mode:options.mode,guided:options.guided};
  if(pending)return;
  pending=true;
  const wasReady=ready;
  setLoading('正在准备实验 '+course.id+'…');
  try{
    runtime=await import('./runtime.js?v=ui-10');
    await runtime.enter(course);
    const url=new URL(location.href);
    url.searchParams.set('lab',course.id);
    url.searchParams.delete('preview');
    url.searchParams.set('mode',course.mode);
    url.searchParams.set('guide',course.guided?'1':'0');
    if(options.tutorial==='0'||options.tutorial==='1')url.searchParams.set('tutorial',options.tutorial);
    else url.searchParams.delete('tutorial');
    url.hash='';
    if(url.href!==location.href)history.pushState({},'',url);
    document.title=course.title+' · 模拟电子技术实验室';
    ready=true;
    menu.hidden=true;
    navigation.hidden=false;
    linkBack.href=menuUrl();
    tutorial.enter(options.tutorial);
  }catch(error){
    console.error(error);
    showMenu();
    setLoading(error.message||'实验加载失败，请重试。');
    const retry=document.createElement('button');
    loading.dataset.state='error';
    retry.type='button';
    retry.className='lab-btn lab-btn--secondary lab-btn--md';
    retry.textContent='返回选课';
    retry.onclick=()=>{loading.hidden=true;if(wasReady)runtime.pause();};
    loading.append(retry);
  }finally{pending=false;}
}
window.addEventListener('benchpainted',()=>{loading.hidden=true;});
function route(){
  const query=new URLSearchParams(location.search);
  const id=query.get('lab');
  const guideOption=query.get('guide');
  guided=guideOption==='1'||(guideOption===null&&query.get('mode')!=='teaching');
  mode=names.has(id)&&query.get('mode')==='teaching'?'teaching':'case';
  updateChoice();
  if(names.has(id))void open(names.get(id));
  else showMenu(location.hash==='#experiments');
}
linkBack.addEventListener('click',event=>{
  event.preventDefault();
  if(pending)return;
  mode='case';
  updateChoice();
  history.pushState({},'',menuUrl());
  showMenu();
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
route();
