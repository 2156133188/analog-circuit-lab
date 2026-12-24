import {courses} from './courses.js?v=labcase-1';
import {createControlsGuide} from './controls-guide.js?v=guide-2';

const loading=document.getElementById('boot');
const menu=document.getElementById('menu');
const cover=document.getElementById('cover');
const selection=document.getElementById('selection');
const navigation=document.getElementById('course-nav');
const linkBack=navigation.querySelector('a');
const controlsGuide=createControlsGuide();
navigation.querySelector('#controls-help').addEventListener('click',()=>controlsGuide.open());
const names=new Map();
const guidance=document.getElementById('guide-choice');
const guideDescription=document.getElementById('guide-description');
let guided=true;
function updateChoice(){
  guidance.querySelector('input[value="'+(guided?'guided':'free')+'"]').checked=true;
  guideDescription.textContent=guided?'跟着助教在模电箱上接线、测量和记录。':'在同一台模电箱上自行接线和测量。';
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
function lessonUrl(id){return '?lab='+id+(mode==='case'?'&mode=case':'')+(guided?'&guide=1':'');}
function menuUrl(){return (mode==='case'?'?mode=case':'?mode=teaching')+(guided?'&guide=1':'&guide=0')+'#experiments';}
clearTimeout(window.menuBootTimeout);
let runtime, ready=false, pending=false;

for(const [id,definition] of Object.entries(courses).sort(([a],[b])=>a.localeCompare(b))){
  const link=document.createElement('a');
  link.dataset.lab=id;
  link.href=lessonUrl(id);
  link.className='course-card';
  const image=new Image();
  image.src='game/assets/'+definition.image+'.webp';
  image.alt='';
  const caption=document.createElement('span');
  caption.textContent='实验 '+id+'　'+definition.title;
  link.append(image,caption);
  document.getElementById('course-list').append(link);
  names.set(id,{...definition,id});
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    void open(names.get(id));
  });
}
function showMenu(select=true){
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
  loading.replaceChildren(document.createTextNode(message));
}
async function open(definition){
  const course={...definition,mode,guided};
  if(pending)return;
  pending=true;
  const wasReady=ready;
  setLoading('正在准备实验 '+course.id+'…');
  try{
    runtime=await import('./runtime.js?v=rsi-timeline-20');
    await runtime.enter(course);
    const url=new URL(location.href);
    url.searchParams.set('lab',course.id);
    url.searchParams.delete('preview');
    if(course.mode==='case')url.searchParams.set('mode','case');else url.searchParams.delete('mode');
    url.searchParams.set('guide',course.guided?'1':'0');
    url.hash='';
    if(url.href!==location.href)history.pushState({},'',url);
    document.title=course.title+' · 模拟电子技术实验室';
    ready=true;
    menu.hidden=true;
    navigation.hidden=false;
    linkBack.href=menuUrl();
    controlsGuide.showFirstVisit();
  }catch(error){
    console.error(error);
    showMenu();
    setLoading(error.message||'实验加载失败，请重试。');
    const retry=document.createElement('button');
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










