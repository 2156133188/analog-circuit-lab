
import * as THREE from 'three';

const DIR='game/assets/course-documents/';

export async function loadCourseDocuments(id) {
  const response=await fetch(DIR+id+'/index.json');
  if(!response.ok)throw new Error('无法打开本实验的讲义和记录表。');
  const manifest=await response.json();
  const folder=DIR+id+'/';
  for(const page of manifest.report)page.url=folder+page.file;
  manifest.reportUrl=folder+'report-print.html';
  manifest.reportSourceUrl=folder+'report-original.pdf';
  manifest.handoutUrl=folder+'handout-reflow.html?rev=clean-typeset-1';
  manifest.handoutScans=[...new Map(manifest.handout.map(page=>[page.file,{
    ...page,url:folder+page.file
  }])).values()];
  return manifest;
}

function originalReader({pages=[],loadPages,scans=[],title,key,onSave,originalUrl,sourceUrl}){
  const reader=document.createElement('dialog');
  reader.className='original-reader';
  reader.setAttribute('aria-label',title);
  reader.innerHTML=
    '<header class="original-toolbar"><h2></h2><div class="original-controls">'+
    '<button type="button" data-prev>上一页</button><output data-page></output>'+
    '<button type="button" data-next>下一页</button><button type="button" data-less aria-label="缩小">−</button>'+
    '<button type="button" data-fit title="恢复适合窗口宽度">100%</button>'+
    '<button type="button" data-more aria-label="放大">＋</button>'+
    '<button type="button" class="original-close">返回实验台</button></div></header>'+
    '<div class="original-scroll" tabindex="0"><div class="original-paper"></div></div>'+
    '<p class="original-status" aria-live="polite"></p>';
  const $=selector=>reader.querySelector(selector);
  $('h2').textContent=title;
  if(originalUrl){
    reader.classList.add('report-reader');
    const original=document.createElement('a');
    original.href=originalUrl;
    original.target='_blank';
    original.rel='noopener';
    original.textContent='打开打印版';
    $('.original-close').before(original);
    if(sourceUrl){
      const source=original.cloneNode();
      source.href=sourceUrl;
      source.textContent='原版报告 PDF';
      original.before(source);
    }
  }
  const paper=$('.original-paper'),scroll=$('.original-scroll'),status=$('.original-status');
  let values={};
  if(key)try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))values=saved;
  }catch{}
  let pageIndex=0,zoom=1,pending,returnFocus;
  let showScans=false,scanPageIndex=0;
  if(scans.length){
    const switchMode=document.createElement('button');
    switchMode.type='button';
    switchMode.textContent='查看原始扫描';
    switchMode.setAttribute('aria-pressed','false');
    $('.original-close').before(switchMode);
    switchMode.onclick=()=>{
      showScans=!showScans;
      switchMode.textContent=showScans?'返回电子讲义':'查看原始扫描';
      switchMode.setAttribute('aria-pressed',String(showScans));
      draw();
    };
  }
  const reportPages=new Map();
  function showReader(){
    if(reader.open)return;
    returnFocus=document.activeElement;
    if(originalUrl)reader.show();
    else reader.showModal();
    $('.original-close').focus();
  }
  function reportPage(page){
    if(!reportPages.has(page.url)){
      const request=fetch(page.url).then(async response=>{
        if(!response.ok)throw new Error('报告页请求失败');
        const svg=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
        if(svg.localName!=='svg')throw new Error('报告页格式错误');
        return svg;
      }).catch(error=>{
        reportPages.delete(page.url);
        throw error;
      });
      reportPages.set(page.url,request);
    }
    return reportPages.get(page.url);
  }
  function write(id,value){
    if(value)values[id]=value;else delete values[id];
    try{localStorage.setItem(key,JSON.stringify(values));}
    catch{status.textContent='本机存储不可用。请保持本页打开，直至复制或整理完本次记录。';}
    onSave?.();
  }
  function addField(field,i,page) {
    const {width,height}=page;
    const [x,y,w,h]=field.box;
    const id=pageIndex+':'+i;
    const element=document.createElement(field.multiline?'textarea':'input');
    if(!field.multiline)element.type='text';
    element.className='original-field';
    element.dataset.field=i;
    element.setAttribute('aria-label',field.label??('第 '+(pageIndex+1)+' 页填写区 '+(i+1)));
    element.autocomplete='off';
    element.spellcheck=false;
    element.value=typeof values[id]==='string'?values[id]:'';
    element.style.left=x/width*100+'%';element.style.top=y/height*100+'%';
    element.style.width=w/width*100+'%';element.style.height=h/height*100+'%';
    // Fit the field height, but also keep the cell contents inside narrow table boxes.
    const textSize=Math.min(12,h*.72,Math.max(4,w*.22));
    const fitText=()=>{
      let size=textSize;
      if(element.tagName==='INPUT'&&element.value){
        const units=[...element.value].reduce((sum,ch)=>sum+(ch.charCodeAt(0)>255?1:0.58),0)+.35;
        size=Math.min(size,Math.max(4,(w-1.2)/units));
      }
      element.style.setProperty('--print-text',size/width*100+'cqw');
    };
    fitText();
    element.addEventListener('input',()=>{write(id,element.value);fitText();});
    paper.append(element);
  }
  function addSketch(field,i,page) {
    const [x,y,w,h]=field.box,id=pageIndex+':'+i;
    const area=document.createElementNS('http://www.w3.org/2000/svg','svg');
    area.classList.add('original-sketch');
    area.dataset.field=i;
    area.setAttribute('tabindex','0');
    area.setAttribute('viewBox','0 0 '+w+' '+h);
    area.setAttribute('aria-label',field.label??'实验记录表绘图区，可用鼠标绘制');
    Object.assign(area.style,{left:x/page.width*100+'%',top:y/page.height*100+'%',
      width:w/page.width*100+'%',height:h/page.height*100+'%'});
    const strokes=Array.isArray(values[id])?values[id].filter(Array.isArray):[];
    function render(points){
      const line=document.createElementNS(area.namespaceURI,'polyline');
      line.setAttribute('points',points.join(' '));area.append(line);return line;
    }
    strokes.forEach(render);
    let stroke=null,line=null;
    function point(event){
      const r=area.getBoundingClientRect();
      return [(event.clientX-r.left)*w/r.width,(event.clientY-r.top)*h/r.height].map(v=>v.toFixed(2)).join(',');
    }
    area.addEventListener('pointerdown',event=>{
      if(event.button!==0||stroke)return;
      stroke=[point(event)];line=render(stroke);area.setPointerCapture(event.pointerId);
    });
    area.addEventListener('pointermove',event=>{
      if(!stroke)return;
      stroke.push(point(event));line.setAttribute('points',stroke.join(' '));
    });
    function saveStroke(){
      if(!stroke)return;
      if(stroke.length>1){strokes.push(stroke);write(id,strokes);}
      else line.remove();
      stroke=null;line=null;
    }
    area.addEventListener('pointerup',saveStroke);
    area.addEventListener('pointercancel',saveStroke);
    const undo=document.createElement('button');undo.type='button';undo.className='original-undo';
    undo.textContent='撤销一笔';
    undo.style.left=(x+w)/page.width*100+'%';undo.style.top=y/page.height*100+'%';
    undo.onclick=()=>{if(strokes.length){strokes.pop();area.lastElementChild?.remove();write(id,strokes.length?strokes:null);}};
    paper.append(area,undo);
  }
  function draw(){
    if(showScans){
      const scan=scans[scanPageIndex];
      const quarterTurn=Math.abs(scan.turn)===90;
      const image=document.createElement('img');
      const sheet=document.createElement('div');
      image.alt='原始讲义扫描，第 '+(scanPageIndex+1)+' 张';
      image.src=scan.url;
      image.style.width=(quarterTurn?scan.height/scan.width*100:100)+'%';
      image.style.transform='translate(-50%,-50%) rotate('+scan.turn+'deg)';
      sheet.className='original-scan';
      sheet.style.aspectRatio=scan.width+'/'+scan.height;
      sheet.append(image);
      paper.classList.remove('typeset-handout');
      paper.replaceChildren(sheet);
      status.textContent='';
      updatePager();
      return;
    }
    const page=pages[pageIndex];
    if(!page){paper.replaceChildren();updatePager();return;}
    paper.replaceChildren();
    if(loadPages){
      paper.classList.add('typeset-handout');
      paper.append(page.cloneNode(true));
      updatePager();
      return;
    }
    const print=document.createElement('div');
    print.className='original-print';
    print.style.aspectRatio=page.width+'/'+page.height;
    print.setAttribute('aria-label',title+' 第 '+(pageIndex+1)+' 页');
    paper.append(print);
    status.textContent='';
    reportPage(page).then(svg=>{
      if(!print.isConnected)return;
      print.replaceChildren(document.importNode(svg,true));
      page.fields?.forEach((field,i)=>field.sketch?addSketch(field,i,page):addField(field,i,page));
      focusField();
    }).catch(()=>{
      if(!print.isConnected)return;
      print.textContent='本页加载失败。';
      status.textContent='请重新打开本页，或用上方「打开打印版」阅读。';
    });
    updatePager();
  }
  let fieldToFocus;
  function focusField(){
    if(fieldToFocus===undefined||!reader.open)return;
    const input=paper.querySelector('[data-field="'+fieldToFocus+'"]');
    fieldToFocus=undefined;
    if(input){
      input.focus({preventScroll:true});
      input.scrollIntoView({block:'center'});
    }
  }
  function updatePager(){
    const index=showScans?scanPageIndex:pageIndex;
    const count=showScans?scans.length:pages.length;
    $('[data-page]').value=count?(index+1)+' / '+count:'';
    $('[data-prev]').disabled=index===0;
    $('[data-next]').disabled=index+1>=count;
    scroll.scrollTo(0,0);
  }
  function resize(next){
    zoom=Math.max(.75,Math.min(3,next));
    paper.style.setProperty('--paper-scale',String(zoom));
    $('[data-fit]').textContent=Math.round(zoom*100)+'%';
  }
  function turnPage(direction){
    const index=showScans?scanPageIndex:pageIndex;
    const count=showScans?scans.length:pages.length;
    const next=index+direction;
    if(next<0||next>=count)return;
    fieldToFocus=undefined;
    if(showScans)scanPageIndex=next;
    else pageIndex=next;
    draw();
  }
  $('[data-prev]').onclick=()=>turnPage(-1);
  $('[data-next]').onclick=()=>turnPage(1);
  $('[data-more]').onclick=()=>resize(zoom+.25);
  $('[data-less]').onclick=()=>resize(zoom-.25);
  $('[data-fit]').onclick=()=>resize(1);
  $('.original-close').onclick=()=>reader.close();
  reader.addEventListener('close',()=>{
    if(originalUrl&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    fieldToFocus=undefined;
  });
  reader.addEventListener('keydown',event=>{
    if(originalUrl&&event.key==='Escape'){
      event.preventDefault();
      event.stopPropagation();
      if(reader.dispatchEvent(new Event('cancel',{cancelable:true})))reader.close();
      return;
    }
    if(event.target.matches('input,textarea'))return;
    if(event.key==='PageDown'||event.key==='PageUp'){
      event.preventDefault();$('[data-'+(event.key==='PageDown'?'next':'prev')+']').click();
    }
  });
  document.body.append(reader);
  $('[data-prev]').disabled=true;
  $('[data-next]').disabled=true;
  return Object.assign(()=>{
    if(reader.open)return;
    showReader();
    if(originalUrl){draw();return;}
    if(loadPages&&!pending&&!pages.length){
      status.textContent='正在加载电子讲义…';
      pending=loadPages().then(loaded=>{
        pages=loaded;
        status.textContent='';
        draw();
      }).catch(()=>{
        if(!showScans)status.textContent='电子讲义加载失败。可查看原始扫描，或关闭后重新打开。';
      }).finally(()=>{pending=null;});
    }
  },{
    values,
    setFields(fields){
      for(const {page,field,value} of fields){
        if(!pages[page]?.fields?.[field]||value===undefined||value===null)continue;
        values[page+':'+field]=Array.isArray(value)?value:String(value);
      }
      if(!fields.length)return;
      try{localStorage.setItem(key,JSON.stringify(values));}
      catch{status.textContent='本机存储不可用，本次记录保留在当前窗口。';}
      if(reader.open)draw();
      onSave?.();
    },
    openField(page,field){
      pageIndex=page;fieldToFocus=field;
      showReader();draw();
    },
    dispose:()=>reader.remove(),
    onClose:handler=>reader.addEventListener('close',handler),
    onEscape:handler=>reader.addEventListener('cancel',handler)
  });
}

export function createOriginalHandout(course,documents) {
  return originalReader({title:'实验讲义 · '+course.title,async loadPages(){
    const response=await fetch(documents.handoutUrl);
    if(!response.ok)throw new Error('无法读取电子讲义');
    const handout=new DOMParser().parseFromString(await response.text(),'text/html');
    const pages=[...handout.body.querySelectorAll(':scope > article')];
    if(!pages.length)throw new Error('电子讲义没有可显示的页面');
    return pages;
  }});
}

// A small tabletop easel: foot bar, a slate back board behind the paper and two
// leaning side struts. The paper is tilted up to face the student instead of lying
// flat far away on the desk.
function placeFacing(pan,tilt){
  const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(tilt));
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),THREE.MathUtils.degToRad(pan)));
  return q;
}
function paperAxes(tilt,pan){
  const q=placeFacing(pan,tilt);
  const up=new THREE.Vector3(0,1,0).applyQuaternion(q);
  const normal=new THREE.Vector3(0,0,1).applyQuaternion(q);
  return {q,up,normal};
}
function buildEasel({parent,q,up,normal,bottom,width,height,material}){
  const group=new THREE.Group();group.name='纸面支架';
  const add=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);group.add(m);return m;};
  const slate=new THREE.MeshStandardMaterial({color:0x2c3540,roughness:.72,metalness:.18});
  const wood=new THREE.MeshStandardMaterial({color:0x6b5843,roughness:.78});
  const center=new THREE.Vector3(bottom.x,bottom.y,bottom.z).addScaledVector(up,height/2);
  // Back board directly behind the paper.
  const board=add(new THREE.BoxGeometry(width+1.6,height+1.8,.5),slate);
  board.quaternion.copy(q);board.position.copy(center).addScaledVector(normal,-.34);
  const boardTop=board.position.clone().addScaledVector(up,(height+1.8)/2);
  // Foot bar resting on the desk.
  const footPos=new THREE.Vector3(bottom.x,bottom.y,bottom.z+.04);
  const foot=add(new THREE.BoxGeometry(width+4.2,2.1,.36),wood);
  foot.position.copy(footPos);
  const panQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.atan2(up.x,up.y));
  foot.quaternion.copy(panQ);
  // Two leaning struts from the foot ends to the top of the back board.
  for(const side of [-1,1]){
    const from=footPos.clone().addScaledVector(new THREE.Vector3(1,0,0),side*(width/2+1.4)).addScaledVector(up,.9);
    const to=boardTop.clone().addScaledVector(new THREE.Vector3(1,0,0).applyQuaternion(panQ),side*(width/2+.3)).addScaledVector(normal,-.08).addScaledVector(up,-1.1);
    const dir=to.clone().sub(from),len=dir.length();
    const strut=add(new THREE.BoxGeometry(.5,.5,len),wood);
    strut.position.copy(from).add(to).multiplyScalar(.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir.normalize());
  }
  parent.add(group);
  return group;
}
export function createHandoutOnStand(scene,course){
  const cover=document.createElement('canvas');
  cover.width=512;cover.height=724;
  const ink=cover.getContext('2d',{alpha:false});
  ink.fillStyle='#f8f5e9';ink.fillRect(0,0,cover.width,cover.height);
  ink.fillStyle='#204649';ink.fillRect(39,72,434,7);
  ink.font='bold 49px "Microsoft YaHei", sans-serif';
  ink.fillText('实验讲义',40,143);
  ink.font='27px "Microsoft YaHei", sans-serif';
  ink.fillText('实验 '+course.id,40,203);
  const title=Array.from(course.title);
  for(let i=0;i<title.length;i+=11)ink.fillText(title.slice(i,i+11).join(''),40,260+i/11*43);
  const texture=new THREE.CanvasTexture(cover);
  texture.colorSpace=THREE.SRGBColorSpace;
  // Scaled to fit the left side of the default desk view without hiding the
  // circuit board or the power supply; the easel tilts it up to face the student.
  const scale=.68,width=21*scale,height=29.7*scale;
  const tilt=60,pan=8;
  const {q,up,normal}=paperAxes(tilt,pan);
  const bottom=new THREE.Vector3(-63,12,1.02);
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(width,height),
    new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide}));
  sheet.name='实验讲义';sheet.userData.station='task';
  sheet.quaternion.copy(q);
  sheet.position.copy(bottom).addScaledVector(up,height/2);
  scene.add(sheet);
  buildEasel({parent:scene,q,up,normal,bottom,width,height});
  return sheet;
}

export function createOriginalReport({scene,course,redraw,documents,onSave}){
  const page=documents.report[0];
  const scale=.72,width=19*scale,height=width*page.height/page.width;
  const open=originalReader({pages:documents.report,title:'实验记录表 · '+course.title,
    key:'bench-public-report-v1-'+course.id,onSave,originalUrl:documents.reportUrl,
    sourceUrl:documents.reportSourceUrl});
  const print=document.createElement('canvas');
  print.width=1024;print.height=Math.round(1024*page.height/page.width);
  const ink=print.getContext('2d',{alpha:false});
  ink.fillStyle='#fbf9f1';ink.fillRect(0,0,print.width,print.height);
  ink.fillStyle='#203638';ink.font='bold 58px "Microsoft YaHei", sans-serif';
  ink.fillText('实验报告',80,150);
  const cover=new THREE.CanvasTexture(print);
  cover.colorSpace=THREE.SRGBColorSpace;
  cover.anisotropy=8;
  const paper=new THREE.MeshBasicMaterial({map:cover,toneMapped:false,side:THREE.DoubleSide});
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(width,height),paper);
  surface.name='实验记录表';
  // The report sits closer to the student on a small easel, tilted up so the
  // cover faces them instead of lying flat far to the left.
  const tilt=58,pan=12;
  const {q,up,normal}=paperAxes(tilt,pan);
  const bottom=new THREE.Vector3(-36,-34,1.02);
  surface.quaternion.copy(q);
  surface.position.copy(bottom).addScaledVector(up,height/2);
  const backing=new THREE.Mesh(new THREE.BoxGeometry(width+.42,height+.45,.14),new THREE.MeshStandardMaterial({color:0x706855,roughness:.8}));
  backing.quaternion.copy(q);
  backing.position.copy(surface.position).addScaledVector(normal,-.1);
  scene.add(backing,surface);
  buildEasel({parent:scene,q,up,normal,bottom,width,height});
  let disposed=false;
  const image=new Image();
  image.onload=()=>{
    if(disposed)return;
    ink.fillStyle='#ffffff';ink.fillRect(0,0,print.width,print.height);
    ink.drawImage(image,0,0,print.width,print.height);
    cover.needsUpdate=true;redraw();
  };
  image.src=page.url;
  const guideFields=new Map(Object.entries(documents.guideFields??{}));
  return {
    surface,width,height,open,press:open,
    get normal(){return new THREE.Vector3(0,0,1).applyQuaternion(surface.quaternion).normalize();},
    setFields:open.setFields,
    setCell(page,row,col,value){
      if(course.id!=='01'){open.setFields([{page,field:row,value}]);return true;}
      const index=guideFields.get(page+'/'+row+'/'+(col??1));
      if(index===undefined)return false;
      open.setFields([{page:1,field:index,value}]);return true;
    },
    readyField(page,field){
      if(course.id!=='01')return !!documents.report[page]?.fields?.[field];
      return guideFields.has(page+'/'+field)||[...guideFields.keys()].some(key=>key.startsWith(page+'/'+field+'/'));
    },
    fieldBox(page,field){
      const box=documents.report?.[page]?.fields?.[field]?.box;
      return box?[...box]:null;
    },
    get values(){
      if(course.id!=='01')return open.values;
      return Object.fromEntries([...guideFields].map(([key,index])=>[key,open.values['1:'+index]]));
    },
    openGuide(page,row,col){
      if(course.id!=='01')open.openField(page,row);
      else open.openField(1,guideFields.get(page+'/'+row+'/'+(col??1)));
    },
    dispose(){disposed=true;cover.dispose();open.dispose();}
  };
}
