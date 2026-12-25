import {boxStyle} from './report-print.js';
import {getPrincipleReference} from './report-answers.js';

const regions={'01':[42,212,510,254],'02':[42,192,510,346],'05':[42,202,510,405],
  '08':[42,187,510,507],'09':[42,198,510,380]};

export function createPrincipleScratch(courseId,page,handoutUrl){
  const region=regions[courseId];
  if(!region)return null;
  const [left,top,width,height]=region;
  const {figures,formulas}=getPrincipleReference(courseId);
  const wrapper=document.createElement('section');
  wrapper.className='principle-region';
  Object.assign(wrapper.style,boxStyle(region,page));
  function referenceBox(field,className){
    const element=document.createElement('div');
    element.className=className;
    const [fieldX,fieldY,fieldWidth,fieldHeight]=page.fields[field].box;
    Object.assign(element.style,boxStyle([fieldX-left,fieldY-top,fieldWidth,fieldHeight],{width,height}));
    wrapper.append(element);
    return element;
  }
  const diagram=referenceBox(2,'principle-diagrams');
  const notes=referenceBox(3,'principle-formulas');
  for(const formula of formulas){
    const paragraph=document.createElement('p');
    paragraph.textContent=formula;
    notes.append(paragraph);
  }
  fetch(handoutUrl).then(async response=>{
    if(!response.ok)throw new Error('Handout unavailable');
    const handout=new DOMParser().parseFromString(await response.text(),'text/html');
    const drawings=[...handout.querySelectorAll('figure.handout-diagram svg')];
    const references=figures.map(prefix=>{
      const source=drawings.find(svg=>svg.getAttribute('aria-label')?.startsWith(prefix+'　'));
      if(!source)throw new Error('Missing handout figure '+prefix);
      return document.importNode(source.closest('figure'),true);
    });
    diagram.replaceChildren(...references);
  }).catch(()=>{diagram.textContent='原理图加载失败，请打开实验讲义查看。';});

  const surface=document.createElement('section');
  surface.className='prelab-scratch';
  surface.setAttribute('aria-label','实验原理参考答案');
  wrapper.append(surface);
  surface.innerHTML=`<canvas aria-hidden="true"></canvas><div class="prelab-copy" aria-hidden="true">
    <strong>请独立预习后，再参考此标准答案。</strong><small>按住涂抹刮开</small></div>
    <button type="button" class="prelab-toggle lab-btn lab-btn--sm">一键刮开</button>`;
  const canvas=surface.querySelector('canvas'),toggle=surface.querySelector('button');
  canvas.width=width*2; canvas.height=height*2;
  const ink=canvas.getContext('2d');
  const columns=Math.ceil(width/6),rows=Math.ceil(height/6);
  const tiles=new Uint8Array(columns*rows);
  const radius=22;
  let erased=0,pointer=null,previous=null,revealed=false;

  function coat(){
    ink.globalCompositeOperation='source-over';
    const texture=ink.createImageData(canvas.width,canvas.height);
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const offset=(y*canvas.width+x)*4;
      const sheen=9*Math.sin((x+y*1.6)/110)+5*Math.sin((x-y*2)/4);
      const grain=(Math.random()-.5)*14;
      texture.data[offset]=194+sheen+grain;
      texture.data[offset+1]=207+sheen+grain;
      texture.data[offset+2]=220+sheen+grain;
      texture.data[offset+3]=255;
    }
    ink.putImageData(texture,0,0);
    ink.globalCompositeOperation='destination-out';
    tiles.fill(0); erased=0;
  }

  function setRevealed(next){
    revealed=next;
    if(pointer!==null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
    pointer=null; previous=null;
    if(!next)coat();
    surface.classList.toggle('revealed',next);
    surface.classList.remove('scratching');
    diagram.setAttribute('aria-hidden',String(!next));
    notes.setAttribute('aria-hidden',String(!next));
    toggle.textContent=next?'一键重置':'一键刮开';
    toggle.setAttribute('aria-expanded',String(next));
  }

  function dab(x,y){
    const brush=ink.createRadialGradient(x*2,y*2,radius*1.4,x*2,y*2,radius*2);
    brush.addColorStop(0,'#000'); brush.addColorStop(1,'#0000');
    ink.fillStyle=brush;
    ink.fillRect((x-radius)*2,(y-radius)*2,radius*4,radius*4);
    for(let row=Math.max(0,Math.floor((y-radius)/6));row<Math.min(rows,(y+radius)/6);row++){
      for(let col=Math.max(0,Math.floor((x-radius)/6));col<Math.min(columns,(x+radius)/6);col++){
        const tile=row*columns+col;
        if(!tiles[tile]&&Math.hypot(col*6+3-x,row*6+3-y)<radius*.8){tiles[tile]=1;erased++;}
      }
    }
  }

  function scratch(event){
    const bounds=canvas.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*width/bounds.width;
    const y=(event.clientY-bounds.top)*height/bounds.height;
    const [lastX,lastY]=previous??[x,y];
    const steps=Math.max(1,Math.ceil(Math.hypot(x-lastX,y-lastY)/6));
    for(let step=1;step<=steps;step++)dab(lastX+(x-lastX)*step/steps,lastY+(y-lastY)*step/steps);
    previous=[x,y];
    if(erased/tiles.length>=.55)setRevealed(true);
  }

  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointer!==null)return;
    pointer=event.pointerId;
    canvas.setPointerCapture(pointer);
    surface.classList.add('scratching');
    scratch(event);
  });
  canvas.addEventListener('pointermove',event=>{if(event.pointerId===pointer)scratch(event);});
  canvas.addEventListener('pointerup',event=>{
    if(event.pointerId!==pointer)return;
    canvas.releasePointerCapture(pointer);
    pointer=null;previous=null;surface.classList.remove('scratching');
  });
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;previous=null;});
  toggle.onclick=()=>setRevealed(!revealed);
  setRevealed(false);
  return wrapper;
}
