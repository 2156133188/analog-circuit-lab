import {icon} from './ui/icons.js';

// Keep the actual toolbar button in place and clickable through the cutout.
export function createGuideCoach(root,onWiringView){
  const layer=document.createElement('div');
  layer.className='guide-coach';
  layer.hidden=true;
  layer.innerHTML=`<div class="coach-spot"><i>${icon('arrow-right')}</i></div>
    <div class="coach-prompt" aria-hidden="true"><div class="coach-input"></div><div class="coach-label"></div></div>
    <button type="button" class="coach-wiring lab-btn lab-btn--primary" hidden>${icon('zoom-in')}拉近接线区</button>`;
  root.append(layer);
  const wiring=layer.querySelector('.coach-wiring');
  wiring.onclick=onWiringView;
  const spot=layer.querySelector('.coach-spot'),input=layer.querySelector('.coach-input');
  const label=layer.querySelector('.coach-label');
  let current='',button=null;
  function place(){
    if(!button)return;
    const {left,top,width,height}=button.getBoundingClientRect();
    layer.hidden=!width||!height||top<0||left<0||left+width>innerWidth||top+height>innerHeight;
    if(layer.hidden)return;
    Object.assign(spot.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    layer.style.setProperty('--coach-x',(left+width/2)+'px');
    layer.style.setProperty('--coach-y',(top+height)+'px');
  }
  const observer=new ResizeObserver(place);
  function show(spec){
    const next=spec?.button?document.getElementById(spec.button):spec?.target;
    const signature=spec?[spec.button,spec.label,spec.title,spec.gesture,...(spec.keys??[])].join('|'):'';
    if(current===signature&&button===(next??null))return;
    current=signature;
    observer.disconnect();
    button=next??null;
    layer.hidden=!spec||Boolean(spec.button&&!button);
    if(layer.hidden)return;
    layer.dataset.mode=button?'spot':spec.gesture??'keys';
    wiring.hidden=spec.gesture!=='wiring';
    if(!wiring.hidden)return;
    input.replaceChildren();
    label.textContent=spec.label??spec.title;
    if(spec.gesture){
      input.innerHTML='<i class="coach-mouse"><span></span></i>';
    }else if(spec.keys){
      if(button)label.append(' 或按');
      for(const key of spec.keys){
        const cap=document.createElement('kbd');
        cap.textContent=key;
        if(key.length>1)cap.className='wide';
        (button?label:input).append(cap);
      }
    }
    if(button){
      observer.observe(root);
      observer.observe(button);
      observer.observe(button.closest('nav,header')??button.parentElement);
      place();
    }
  }
  return {show,dispose:()=>observer.disconnect()};
}
