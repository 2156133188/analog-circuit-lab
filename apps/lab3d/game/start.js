import {courses} from './courses.js?v=labcase-1';

const loading=document.getElementById('boot');
const menu=document.getElementById('menu');
const cover=document.getElementById('cover');
const selection=document.getElementById('selection');
const navigation=document.getElementById('course-nav');
const linkBack=navigation.querySelector('a');
const names=new Map();
const picker=document.getElementById('mode-picker');
const modeDescription=document.getElementById('mode-description');
const guidance=document.getElementById('guide-choice');
const guideDescription=document.getElementById('guide-description');
let guided=true;
function updateChoice(){
  guidance.querySelector('input[value="'+(guided?'guided':'free')+'"]').checked=true;
  guideDescription.textContent=guided?'五门实验使用蓝色实验箱，配有助教气泡和操作步骤。':'按所选设备进入工作台，自行完成实验。';
  const device=picker.querySelector('input[value="case"]');
  if(guided){mode='case';device.checked=true;}
  for(const input of picker.querySelectorAll('input'))input.disabled=guided;
  modeDescription.textContent=modes[mode];
  for(const link of document.querySelectorAll('.course-card'))link.href=lessonUrl(link.dataset.lab);
}
guidance.addEventListener('change',event=>{
  guided=event.target.value==='guided';
  updateChoice();
  history.replaceState({},'',menuUrl());
});
const modes={
  teaching:'每门实验使用对应的定制实训板。',
  case:'五门实验共用一台数字电路实验箱，按课程配发元件和外接模拟电源。'
};
let mode='teaching';
function selectMode(value){
  mode=value==='case'?'case':'teaching';
  picker.querySelector('input[value="'+mode+'"]').checked=true;
  modeDescription.textContent=modes[mode];
  for(const link of document.querySelectorAll('.course-card'))link.href=lessonUrl(link.dataset.lab);
}
function lessonUrl(id){return '?lab='+id+(mode==='case'?'&mode=case':'')+(guided?'&guide=1':'');}
function menuUrl(){return (mode==='case'?'?mode=case':'?mode=teaching')+(guided?'&guide=1':'&guide=0')+'#experiments';}
picker.addEventListener('change',event=>{
  selectMode(event.target.value);
  history.replaceState({},'',menuUrl());
});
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
    runtime=await import('./runtime.js?v=workbench-exp09-20261214-2');
    await runtime.enter(course);
    const url=new URL(location.href);
    url.searchParams.set('lab',course.id);
    if(course.mode==='case')url.searchParams.set('mode','case');else url.searchParams.delete('mode');
    url.searchParams.set('guide',course.guided?'1':'0');
    url.hash='';
    if(url.href!==location.href)history.pushState({},'',url);
    document.title=course.title+' · 模拟电子技术实验室';
    ready=true;
    menu.hidden=true;
    navigation.hidden=false;
    linkBack.href=menuUrl();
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
  selectMode(query.get('mode')??(guided?'case':'teaching'));
  updateChoice();
  if(names.has(id))void open(names.get(id));
  else showMenu(location.hash==='#experiments');
}
linkBack.addEventListener('click',event=>{
  event.preventDefault();
  if(pending)return;
  history.pushState({},'',menuUrl());
  showMenu();
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
route();

