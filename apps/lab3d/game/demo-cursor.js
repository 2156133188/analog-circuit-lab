import * as THREE from 'three';

// 自动演示 / 「帮我做这一步」用的屏幕光标演出层：
// 模拟真实鼠标移动、点击、高亮目标孔位、拖拽引线。只在演示运行时显示，不接管真实鼠标事件。
export function createDemoCursor({camera,canvas,getRect,onActivity}){
  const measure=()=>getRect?getRect():canvas.getBoundingClientRect();
  const root=document.createElement('div');
  root.className='demo-cursor-layer';
  root.setAttribute('aria-hidden','true');
  root.innerHTML=`<svg class="demo-cursor-wire" xmlns="http://www.w3.org/2000/svg"><path d=""/></svg>
    <div class="demo-cursor-ring" data-slot="0"></div>
    <div class="demo-cursor-ring" data-slot="1"></div>
    <div class="demo-cursor-arrow"><svg viewBox="0 0 28 32" xmlns="http://www.w3.org/2000/svg"><path d="M2.2 2.4 L2.2 25.6 L8.6 19.8 L12.9 29.2 L17.4 27.2 L13.0 17.9 L21.6 17.9 Z" fill="#ffffff" stroke="#0c1a33" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`;
  document.body.append(root);
  const wireSvg=root.querySelector('.demo-cursor-wire'),wirePath=wireSvg.querySelector('path');
  const rings=[...root.querySelectorAll('.demo-cursor-ring')];
  const arrow=root.querySelector('.demo-cursor-arrow');
  const ringWorld=[null,null];
  let shown=false,x=innerWidth*.55,y=innerHeight*.6,motion=null,wireWorld=null,wireOn=false;
  const v=new THREE.Vector3();
  let W=innerWidth,H=innerHeight;
  function resize(){
    const r=measure();
    if(r.width&&r.height){W=r.width;H=r.height;}
    wireSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    wireSvg.setAttribute('width',W);wireSvg.setAttribute('height',H);
  }
  window.addEventListener('resize',resize);resize();
  function proj(world){
    camera.updateMatrixWorld();
    v.copy(world).project(camera);
    const r=measure();
    let px=(v.x+1)/2*W,py=(1-v.y)/2*H;
    if(r.width&&r.height){px=(v.x+1)/2*r.width+r.left;py=(1-v.y)/2*r.height+r.top;}
    const off=px<-30||px>W+30||py<-20||py>H+20||v.z>1;
    return {x:Math.min(W-24,Math.max(24,px)),y:Math.min(H-28,Math.max(66,py)),off};
  }
  function place(){arrow.style.transform=`translate3d(${(x-2).toFixed(1)}px,${(y-2).toFixed(1)}px,0)`;}
  function renderRings(){
    rings.forEach((el,i)=>{
      const w=ringWorld[i];
      if(!w){el.style.opacity='0';el.style.visibility='hidden';return;}
      const p=proj(w);
      el.style.visibility=p.off?'hidden':'visible';
      el.style.opacity=p.off?'0':'1';
      el.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`;
    });
  }
  function renderWire(){
    if(!wireOn||!wireWorld){wirePath.setAttribute('d','');wireSvg.style.opacity='0';return;}
    const a=proj(wireWorld),bx=x,by=y;
    const dx=bx-a.x,dy=by-a.y,len=Math.hypot(dx,dy)||1;
    const sag=Math.min(52,len*.14);
    const cx=(a.x+bx)/2,cy=(a.y+by)/2+sag;
    wirePath.setAttribute('d',`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`);
    wireSvg.style.opacity='1';
  }
  function show(){
    if(shown)return;
    shown=true;resize();root.classList.add('on');place();
  }
  function hide(){
    shown=false;root.classList.remove('on');
    if(motion){const m=motion;motion=null;m.resolve?.();}
    ringWorld[0]=ringWorld[1]=null;
    renderRings();wireEnd();arrow.dataset.down='false';
  }
  function moveTo(world,{duration=520}={}){
    if(!world)return Promise.resolve();
    show();
    const t=proj(world);
    const dist=Math.hypot(t.x-x,t.y-y);
    let dur=duration;
    if(dist<26)dur=Math.min(duration,110);
    else dur=Math.max(80,duration*Math.min(1,Math.max(.4,dist/460)));
    return new Promise(resolve=>{
      if(motion){const m=motion;motion=null;m.resolve?.();}
      motion={world:world.clone?world.clone():world,fromX:x,fromY:y,start:performance.now(),duration:dur,resolve};
      place();
      onActivity?.();
    });
  }
  function setRing(slot,world){
    ringWorld[slot]=world?(world.clone?world.clone():world):null;
    renderRings();
  }
  function clearRings(){ringWorld[0]=ringWorld[1]=null;renderRings();}
  function press(){
    show();arrow.dataset.down='true';
    const ripple=document.createElement('span');
    ripple.className='demo-cursor-ripple';
    ripple.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    root.append(ripple);
    setTimeout(()=>ripple.remove(),520);
  }
  function release(){arrow.dataset.down='false';}
  function wireFrom(world){
    wireWorld=world?(world.clone?world.clone():world):null;wireOn=!!wireWorld;renderWire();
  }
  function wireEnd(){wireOn=false;wireWorld=null;wirePath.setAttribute('d','');wireSvg.style.opacity='0';}
  function flash(world){
    if(!world)return;
    const p=proj(world),el=document.createElement('span');
    el.className='demo-cursor-flash';
    el.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`;
    root.append(el);
    setTimeout(()=>el.remove(),640);
  }
  function tick(now=performance.now()){
    if(!shown)return false;
    if(motion){
      const t=proj(motion.world),k=Math.min(1,(now-motion.start)/motion.duration),ease=k*k*(3-2*k);
      x=motion.fromX+(t.x-motion.fromX)*ease;y=motion.fromY+(t.y-motion.fromY)*ease;
      place();
      if(k>=1){const m=motion;motion=null;m.resolve?.();}
    }
    renderRings();renderWire();
    return !!motion;
  }
  return {show,hide,moveTo,setRing,clearRings,press,release,wireFrom,wireEnd,flash,tick,
    get visible(){return shown},get position(){return {x,y}}};
}