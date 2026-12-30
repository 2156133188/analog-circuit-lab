
import * as THREE from 'three';
import {icon} from './ui/icons.js';
import {isCompareSupported} from './compare/schema.js';
import {createCompareWorkspace} from './compare/view.js';
import {getPreLabQuestions,renderMath} from './report-answers.js';
import {createPrincipleScratch} from './prelab-scratch.js';
import {appendStroke,boxStyle,exportFilledReport,fieldFont,sketchInk,svgNS} from './report-print.js';
import {captureWaveformSlot,waveformChannels,waveformTarget,waveformUnavailable} from './waveform-card.js';

const DIR='game/assets/course-documents/';
const preLabTitleY={'01':473,'02':544,'05':605,'08':699,'09':584};

export async function loadCourseDocuments(id,signal) {
  const version=['00','05','09'].includes(id)?'?v=ui-29':'';
  const response=await fetch(DIR+id+'/index.json'+version,{signal});
  if(!response.ok)throw new Error('无法打开本实验的讲义和记录表。');
  const manifest=await response.json();
  const folder=DIR+id+'/';
  for(const page of manifest.report)page.url=folder+page.file+version;
  manifest.reportUrl=folder+'report-print.html';
  manifest.reportSourceUrl=folder+'report-original.pdf';
  manifest.handoutUrl=folder+'handout-reflow.html?rev=clean-typeset-2';
  manifest.handoutScans=[...new Map(manifest.handout.map(page=>[page.file,{
    ...page,url:folder+page.file
  }])).values()];
  return manifest;
}

function originalReader({pages=[],loadPages,scans=[],title,key,onSave,course,sourceUrl,handoutUrl,getSimSnapshot,getScope}){
  const kind=course?'report':'handout';
  const wideViewport=matchMedia('(min-width: 980px)');
  const reader=document.createElement('dialog');
  reader.className='original-reader';
  reader.setAttribute('aria-label',title);
  reader.innerHTML=
    '<header class="original-toolbar"><h2></h2><div class="original-controls">'+
    '<div class="original-layout lab-segmented" role="group" aria-label="页面布局">'+
    '<button type="button" class="lab-segmented__item" data-spread="1">单页</button>'+
    '<button type="button" class="lab-segmented__item" data-spread="2">双页</button></div>'+
    '<button type="button" data-prev>上一页</button><output data-page></output>'+
    '<button type="button" data-next>下一页</button><button type="button" data-less aria-label="缩小">−</button>'+
    '<button type="button" data-fit title="恢复适合窗口宽度">100%</button>'+
    '<button type="button" data-more aria-label="放大">＋</button>'+
    '<button type="button" class="original-close">返回实验台</button></div></header>'+
    '<div class="original-viewport">'+
    '<button type="button" class="original-nav-btn original-nav-prev lab-glass-regular" aria-label="上一页">'+icon('chevron-left')+'</button>'+
    '<div class="original-scroll" tabindex="0"><div class="original-paper"></div></div>'+
    '<button type="button" class="original-nav-btn original-nav-next lab-glass-regular" aria-label="下一页">'+icon('chevron-right')+'</button></div>'+
    '<p class="original-status" aria-live="polite"></p>';
  const $=selector=>reader.querySelector(selector);
  $('h2').textContent=title;
  if(course){
    reader.classList.add('report-reader');
    const exportButton=document.createElement('button');
    exportButton.type='button';
    exportButton.textContent='导出已完成报告';
    exportButton.onclick=exportReport;
    $('.original-close').before(exportButton);
    if(sourceUrl){
      const source=document.createElement('a');
      source.href=sourceUrl;
      source.target='_blank';
      source.rel='noopener';
      source.textContent='原版报告 PDF';
      exportButton.before(source);
    }
  }
  const paper=$('.original-paper'),scroll=$('.original-scroll'),status=$('.original-status');
  const questions=course?getPreLabQuestions(course.id):[];
  const waveform=waveformTarget(course?.id);
  let scratch,answerPanel,answerToggle,answersExpanded=false,selectedChannel,selectedSlot;
  if(questions.length){
    answerPanel=document.createElement('aside');
    answerPanel.id='original-prelab-answers';
    answerPanel.className='original-prelab-answers';
    answerPanel.hidden=true;
    answerPanel.setAttribute('aria-labelledby','original-prelab-title');
    answerPanel.innerHTML='<header><h3 id="original-prelab-title">预习思考题参考答案</h3>'+
      '<button class="prelab-answer-button" type="button">收起参考答案</button></header><ol></ol>';
    for(const {title,answers} of questions){
      const item=document.createElement('li');
      const heading=document.createElement('strong');
      heading.innerHTML=renderMath(title);
      const text=document.createElement('p');
      text.innerHTML=answers.map(renderMath).join(' ／ ');
      item.append(heading,text);
      answerPanel.querySelector('ol').append(item);
    }
    answerPanel.querySelector('button').onclick=()=>{
      setAnswersExpanded(false);
      answerToggle?.focus({preventScroll:true});
    };
    $('.original-nav-next').before(answerPanel);
  }

  function setAnswersExpanded(expanded){
    if(!answerPanel)return;
    answersExpanded=expanded;
    syncAnswers();
  }
  function syncAnswers(){
    if(!answerPanel)return;
    const visible=answersExpanded&&!compareActive&&firstPage()===0;
    answerPanel.hidden=!visible;
    $('.original-viewport').classList.toggle('answers-open',visible);
    answerToggle?.setAttribute('aria-expanded',String(visible));
    if(answerToggle)answerToggle.textContent=visible?'收起参考答案':'查看参考答案';
  }
  function addPreLabToggle(sheet,page){
    answerToggle=document.createElement('button');
    answerToggle.type='button';
    answerToggle.className='prelab-answer-button prelab-answer-toggle';
    answerToggle.style.top=preLabTitleY[course.id]/page.height*100+'%';
    answerToggle.setAttribute('aria-controls',answerPanel.id);
    answerToggle.onclick=()=>setAnswersExpanded(!answersExpanded);
    sheet.append(answerToggle);
    syncAnswers();
  }
  let compare,compareHost,modeButtons,compareSnapshot,compareActive=false;
  if(course&&isCompareSupported(course.id)){
    const segment=document.createElement('div');
    segment.className='original-mode lab-segmented';
    segment.setAttribute('role','group');
    segment.setAttribute('aria-label','记录表视图');
    segment.innerHTML='<button type="button" class="lab-segmented__item" aria-pressed="true">原版报告</button>'+
      '<button type="button" class="lab-segmented__item" data-compare aria-pressed="false">仿真与实测</button>';
    $('h2').after(segment);
    modeButtons=[...segment.children];
    modeButtons.forEach((button,index)=>{button.onclick=()=>switchCompare(index===1);});
    compareHost=document.createElement('div');
    compareHost.className='original-compare-host';
    compareHost.hidden=true;
    $('.original-viewport').append(compareHost);
  }
  let values={};
  const reportKey=course?.id==='09'?key+'-table94':key;
  if(key)try{
    const current=localStorage.getItem(reportKey);
    const saved=JSON.parse(current??localStorage.getItem(key));
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))values=saved;
    if(current===null&&reportKey!==key){
      // Single-component readings use the same slots as the new combinations.
      for(let field=9;field<=16;field++)delete values['1:'+field];
    }
  }catch{}
  const prevButtons=reader.querySelectorAll('[data-prev], .original-nav-prev');
  const nextButtons=reader.querySelectorAll('[data-next], .original-nav-next');
  const layoutButtons=reader.querySelectorAll('[data-spread]');
  let pageIndex=0,zoom=1,preferredSpread=1,pending,returnFocus,announcedOpen=false;
  let showScans=false,scanPageIndex=0;
  let fieldToFocus;
  const currentPages=()=>showScans?scans:pages;
  const spread=()=>wideViewport.matches&&currentPages().length>1?preferredSpread:1;
  const firstPage=()=>{
    const index=showScans?scanPageIndex:pageIndex;
    return index-index%spread();
  };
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
      draw(true);
      if(!showScans&&!pages.length)loadHandout();
    };
  }
  const reportPages=new Map();
  function switchCompare(active){
    if(!compareHost||compareActive===active)return;
    compareActive=active;
    reader.classList.toggle('compare-active',active);
    scroll.hidden=active;
    compareHost.hidden=!active;
    modeButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(active===(index===1))));
    syncAnswers();
    if(active){
      if(compare)compare.refresh();
      else compare=createCompareWorkspace({container:compareHost,courseId:course.id,courseTitle:course.title,
        getSimSnapshot:()=>compareSnapshot??getSimSnapshot?.(),
        storage:compareSnapshot?{getItem:()=>null,setItem:()=>{}}:undefined,
        onJumpToField:compareSnapshot?undefined:({page,field})=>open(page,field)});
    }
    window.dispatchEvent(new CustomEvent('lab:compare-mode',{detail:{active,courseId:course.id}}));
  }
  function exportReport(){
    exportFilledReport({course,pages,values,getSimSnapshot,handoutUrl});
  }
  function announce(open){
    if(announcedOpen===open)return;
    announcedOpen=open;
    window.dispatchEvent(new CustomEvent('lab:reader-toggle',{detail:{open,kind}}));
  }
  function showReader(){
    if(reader.open)return;
    returnFocus=document.activeElement;
    reader.show();
    $('.original-close').focus();
    announce(true);
  }
  function resetCompare(){
    if(course?.id==='00')switchCompare(false);
    if(compareSnapshot){
      compare?.dispose();
      compare=compareSnapshot=undefined;
      paper.inert=false;
    }
  }
  function reportPage(page,index){
    if(!reportPages.has(page.url)){
      const request=fetch(page.url).then(async response=>{
        if(!response.ok)throw new Error('报告页请求失败');
        const svg=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
        if(svg.localName!=='svg')throw new Error('报告页格式错误');
        // PDF exports reuse fragment IDs across pages. Scope glyphs and clip paths to this sheet.
        const ids=new Map();
        for(const element of svg.querySelectorAll('[id]')){
          const id=element.id;
          const scoped=key+'-page-'+index+'-'+id;
          ids.set(id,scoped);
          element.id=scoped;
        }
        for(const element of svg.querySelectorAll('*'))for(const attribute of element.attributes){
          const value=attribute.value;
          if(attribute.localName==='href'&&value.startsWith('#')&&ids.has(value.slice(1))){
            attribute.value='#'+ids.get(value.slice(1));
          }else if(value.includes('url(#')){
            attribute.value=value.replace(/url\(#([^)]*)\)/g,(reference,id)=>ids.has(id)?'url(#'+ids.get(id)+')':reference);
          }
        }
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
    try{localStorage.setItem(reportKey,JSON.stringify(values));}
    catch{status.textContent='本机存储不可用。请保持本页打开，直至复制或整理完本次记录。';}
    onSave?.();
  }
  function addField(sheet,field,i,page,index) {
    const id=index+':'+i;
    const element=document.createElement(field.multiline?'textarea':'input');
    if(!field.multiline)element.type='text';
    element.className='original-field';
    element.dataset.field=i;
    element.setAttribute('aria-label',field.label??('第 '+(index+1)+' 页填写区 '+(i+1)));
    element.autocomplete='off';
    element.spellcheck=false;
    element.value=typeof values[id]==='string'?values[id]:'';
    Object.assign(element.style,boxStyle(field.box,page));
    const fitText=()=>{
      element.style.setProperty('--print-text',fieldFont(field,element.value,page));
    };
    fitText();
    element.addEventListener('input',()=>{write(id,element.value);fitText();});
    sheet.append(element);
  }
  function addSketch(sheet,field,i,page,index) {
    const [x,y,w,h]=field.box,id=index+':'+i;
    const area=document.createElementNS(svgNS,'svg');
    area.classList.add('original-sketch');
    area.dataset.field=i;
    area.setAttribute('tabindex','0');
    area.setAttribute('viewBox','0 0 '+w+' '+h);
    area.setAttribute('aria-label',field.label??'实验记录表绘图区，可用鼠标绘制');
    Object.assign(area.style,boxStyle(field.box,page));
    const strokes=Array.isArray(values[id])?values[id].filter(Array.isArray):[];
    strokes.forEach((points,index)=>appendStroke(area,points,w,h,sketchInk(points,index,strokes)));
    let stroke=null,line=null,pointerId=null;
    function point(event){
      const r=area.getBoundingClientRect();
      return [(event.clientX-r.left)*w/r.width,(event.clientY-r.top)*h/r.height].map(v=>v.toFixed(2)).join(',');
    }
    area.addEventListener('pointerdown',event=>{
      if(event.button!==0||stroke)return;
      pointerId=event.pointerId;
      stroke=[point(event)];line=appendStroke(area,stroke,w,h);area.setPointerCapture(pointerId);
    });
    area.addEventListener('pointermove',event=>{
      if(event.pointerId!==pointerId)return;
      stroke.push(point(event));line.setAttribute('points',stroke.join(' '));
    });
    function saveStroke(event){
      if(event.pointerId!==pointerId)return;
      if(stroke.length>1){strokes.push(stroke);write(id,strokes);}
      else line.remove();
      stroke=null;line=null;pointerId=null;
    }
    area.addEventListener('pointerup',saveStroke);
    area.addEventListener('pointercancel',saveStroke);
    area.addEventListener('lostpointercapture',saveStroke);
    const tools=document.createElement('div');tools.className='original-sketch-tools';
    tools.style.left=(x+w)/page.width*100+'%';tools.style.top=y/page.height*100+'%';
    const undo=document.createElement('button');undo.type='button';undo.className='original-undo';
    undo.textContent='撤销一笔';
    undo.onclick=()=>{if(!stroke&&strokes.length){strokes.pop();area.lastElementChild?.remove();write(id,strokes.length?strokes:null);}};
    tools.append(undo);
    if(getScope&&waveform?.page===index&&waveform.field===i){
      const channelSelect=document.createElement('select');
      channelSelect.setAttribute('aria-label','示波器录入通道');
      const slotSelect=document.createElement('select');
      slotSelect.setAttribute('aria-label','波形录入位置');
      for(const slot of waveform.slots)slotSelect.add(new Option(slot.label,slot.id));
      slotSelect.value=selectedSlot??waveform.slots[0].id;
      slotSelect.onchange=()=>{selectedSlot=slotSelect.value;};
      channelSelect.onchange=()=>{selectedChannel=Number(channelSelect.value);};
      const paste=document.createElement('button');paste.type='button';paste.className='original-undo';
      paste.innerHTML=icon('activity')+'从示波器填入';
      function syncChannels(){
        const signals=waveformChannels(getScope(),course.id);
        if(!signals.find(signal=>signal.channel===selectedChannel)?.available){
          selectedChannel=signals.find(signal=>signal.available)?.channel;
        }
        channelSelect.replaceChildren(...signals.map(({channel,available,level})=>{
          const option=new Option(`CH${channel} · ${level}`,String(channel));
          option.disabled=!available;
          return option;
        }));
        channelSelect.value=String(selectedChannel??1);
        paste.disabled=!selectedChannel;
        paste.title=selectedChannel?'':waveformUnavailable;
      }
      syncChannels();
      channelSelect.onfocus=syncChannels;
      paste.onclick=()=>{
        const channel=Number(channelSelect.value);
        const slot=waveform.slots.find(item=>item.id===slotSelect.value);
        const next=captureWaveformSlot(waveform,course.id,getScope(),channel,slot,values[id]);
        if(next)open.setFields([{page:index,field:i,value:next}]);
        else syncChannels();
        status.textContent=next?`已将 CH${channel} 填入${slot.destination}`:waveformUnavailable;
        paper.querySelector(`[data-page-index="${index}"] .original-sketch[data-field="${i}"]`)?.focus({preventScroll:true});
      };
      tools.classList.add('original-wave-tools');
      tools.append(channelSelect,slotSelect,paste);
    }
    sheet.append(area,tools);
  }
  function renderPage(page,index){
    if(showScans){
      const quarterTurn=Math.abs(page.turn)===90;
      const image=document.createElement('img');
      const sheet=document.createElement('div');
      image.alt='原始讲义扫描，第 '+(index+1)+' 张';
      image.src=page.url;
      image.style.width=(quarterTurn?page.height/page.width*100:100)+'%';
      image.style.transform='translate(-50%,-50%) rotate('+page.turn+'deg)';
      sheet.className='original-scan';
      sheet.style.aspectRatio=page.width+'/'+page.height;
      sheet.append(image);
      return sheet;
    }
    if(loadPages)return page.cloneNode(true);
    const sheet=document.createElement('div');
    sheet.className='original-sheet';
    sheet.style.aspectRatio=page.width+'/'+page.height;
    const print=document.createElement('div');
    print.className='original-print';
    print.setAttribute('aria-label',title+' 第 '+(index+1)+' 页');
    sheet.append(print);
    reportPage(page,index).then(svg=>{
      if(!sheet.isConnected)return;
      print.replaceChildren(document.importNode(svg,true));
      if(index===0&&course){
        scratch??=createPrincipleScratch(course.id,page,handoutUrl);
        if(scratch)sheet.append(scratch);
        if(answerPanel)addPreLabToggle(sheet,page);
      }
      page.fields?.forEach((field,i)=>{
        if(field.hidden||(index===0&&scratch&&(i===2||i===3)))return;
        if(field.sketch)addSketch(sheet,field,i,page,index);
        else addField(sheet,field,i,page,index);
      });
      focusField();
    }).catch(()=>{
      if(!sheet.isConnected)return;
      print.textContent='本页加载失败。';
      status.textContent='请重新打开本页，或使用上方的原版报告 PDF。';
    });
    return sheet;
  }
  function draw(reset=false){
    const start=firstPage(),end=Math.min(start+spread(),currentPages().length);
    if(reset){paper.replaceChildren();status.textContent='';}
    paper.classList.toggle('typeset-handout',!!loadPages&&!showScans);
    paper.dataset.spread=spread();
    for(const child of [...paper.children]){
      const index=Number(child.dataset.pageIndex);
      if(index<start||index>=end)child.remove();
    }
    for(let index=start;index<end;index++){
      const child=paper.children[index-start];
      if(Number(child?.dataset.pageIndex)===index)continue;
      const sheet=renderPage(currentPages()[index],index);
      sheet.dataset.pageIndex=index;
      paper.insertBefore(sheet,child??null);
    }
    updatePager();
    syncAnswers();
    if(reset)scroll.scrollTo(0,0);
    focusField();
  }
  function focusField(){
    if(fieldToFocus===undefined||!reader.open)return;
    const {page,field}=fieldToFocus;
    const input=paper.querySelector(`[data-page-index="${page}"] [data-field="${field}"]`);
    if(!input)return;
    fieldToFocus=undefined;
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'center',inline:'nearest'});
  }
  function updatePager(){
    const start=firstPage(),count=currentPages().length;
    const end=Math.min(start+spread(),count);
    $('[data-page]').value=count?`${start+1}${end>start+1?'–'+end:''} / ${count}`:'';
    for(const button of prevButtons)button.disabled=start===0;
    for(const button of nextButtons)button.disabled=end>=count;
    for(const button of layoutButtons){
      const value=Number(button.dataset.spread);
      button.setAttribute('aria-pressed',String(value===spread()));
      button.disabled=value===2&&(!wideViewport.matches||count<2);
    }
  }
  function resize(next){
    zoom=Math.max(.75,Math.min(3,next));
    paper.style.setProperty('--paper-scale',String(zoom));
    $('[data-fit]').textContent=Math.round(zoom*100)+'%';
  }
  function turnPage(direction){
    const next=firstPage()+direction*spread();
    if(next<0||next>=currentPages().length)return;
    fieldToFocus=undefined;
    if(showScans)scanPageIndex=next;
    else pageIndex=next;
    draw();
    scroll.scrollTo(0,0);
  }
  for(const button of prevButtons)button.onclick=()=>turnPage(-1);
  for(const button of nextButtons)button.onclick=()=>turnPage(1);
  for(const button of layoutButtons)button.onclick=()=>{
    preferredSpread=Number(button.dataset.spread);
    draw();
    scroll.scrollTo(0,0);
  };
  function onViewportChange(){
    if(!reader.open)return;
    const focusedSheet=document.activeElement?.closest('.original-sheet');
    if(paper.contains(focusedSheet))pageIndex=Number(focusedSheet.dataset.pageIndex);
    draw();
  }
  wideViewport.addEventListener('change',onViewportChange);
  $('[data-more]').onclick=()=>resize(zoom+.25);
  $('[data-less]').onclick=()=>resize(zoom-.25);
  $('[data-fit]').onclick=()=>resize(1);
  $('.original-close').onclick=()=>reader.close();
  reader.addEventListener('close',()=>{
    if(reader.open)return;
    resetCompare();
    fieldToFocus=undefined;
    announce(false);
    if(!document.querySelector('dialog[open]')&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  });
  function onReaderKey(event){
    if(!reader.open||event.defaultPrevented)return;
    const activeReader=event.target.closest?.('.original-reader[open]');
    if(event.key==='Escape'&&(!activeReader||activeReader===reader)&&
        !document.querySelector('dialog:modal')){
      event.preventDefault();
      if(compareActive){switchCompare(false);modeButtons[0].focus();return;}
      if(reader.dispatchEvent(new Event('cancel',{cancelable:true})))reader.close();
      return;
    }
    if(activeReader!==reader||event.target.closest('input,textarea,select,[contenteditable]')||
        event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const previous=event.key==='ArrowLeft'||event.key==='PageUp';
    const next=event.key==='ArrowRight'||event.key==='PageDown';
    if(!previous&&!next)return;
    event.preventDefault();
    turnPage(previous?-1:1);
  }
  window.addEventListener('keydown',onReaderKey,true);
  document.body.append(reader);
  updatePager();
  function loadHandout(){
    if(!pending){
      pending=loadPages().then(loaded=>{
        pages=loaded;
        if(!showScans){status.textContent='';draw();}
      }).catch(()=>{
        if(!showScans)status.textContent='电子讲义加载失败。可查看原始扫描，或关闭后重新打开。';
      }).finally(()=>{pending=null;});
    }
    status.textContent='正在加载电子讲义…';
  }
  function open(page,field){
    if(pages[page]?.fields?.[field]){
      switchCompare(false);
      pageIndex=page;
      fieldToFocus={page,field};
      showReader();
      draw(true);
      return;
    }
    if(reader.open)return;
    showReader();
    draw(true);
    if(loadPages&&!showScans&&!pages.length)loadHandout();
  }
  return Object.assign(open,{
    values,
    reportPage,exportReport,
    openCompare(snapshot){
      if(!compareHost)return false;
      if(snapshot){
        switchCompare(false);
        compare?.dispose();
        compare=undefined;
        compareSnapshot=snapshot;
        paper.inert=true;
      }
      open();
      switchCompare(true);
      return compareActive;
    },
    close(){
      resetCompare();
      if(reader.open)reader.close();
    },
    snapshotValues:()=>structuredClone(values),
    restoreValues(nextValues){
      const restored=structuredClone(nextValues);
      for(const key of Object.keys(values))delete values[key];
      Object.assign(values,restored);
      try{localStorage.setItem(reportKey,JSON.stringify(values));}
      catch{status.textContent='本机存储不可用，本次记录保留在当前窗口。';}
      if(reader.open){
        const {scrollLeft,scrollTop}=scroll;
        draw(true);
        scroll.scrollTo(scrollLeft,scrollTop);
      }
      onSave?.();
    },
    setFields(fields){
      for(const {page,field,value} of fields){
        if(!pages[page]?.fields?.[field]||value===undefined)continue;
        const id=page+':'+field;
        if(value===null||value===''||Array.isArray(value)&&!value.length)delete values[id];
        else values[id]=Array.isArray(value)?value:String(value);
      }
      if(!fields.length)return;
      try{localStorage.setItem(reportKey,JSON.stringify(values));}
      catch{status.textContent='本机存储不可用，本次记录保留在当前窗口。';}
      if(reader.open){
        const {scrollLeft,scrollTop}=scroll;
        draw(true);
        scroll.scrollTo(scrollLeft,scrollTop);
      }
      compare?.refresh();
      onSave?.();
    },
    openField:open,
    dispose(){
      compare?.dispose();
      wideViewport.removeEventListener('change',onViewportChange);
      window.removeEventListener('keydown',onReaderKey,true);
      reader.remove();
      announce(false);
    },
    onClose:handler=>reader.addEventListener('close',handler),
    onEscape:handler=>reader.addEventListener('cancel',handler)
  });
}

export function createOriginalHandout(course,documents) {
  return originalReader({title:'实验讲义 · '+course.title,scans:documents.handoutScans,async loadPages(){
    const response=await fetch(documents.handoutUrl);
    if(!response.ok)throw new Error('无法读取电子讲义');
    const handout=new DOMParser().parseFromString(await response.text(),'text/html');
    const pages=[...handout.body.querySelectorAll(':scope > article')];
    if(!pages.length)throw new Error('电子讲义没有可显示的页面');
    return pages;
  }});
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
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(21,29.7),
    new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
  sheet.name='实验讲义';sheet.userData.station='task';
  sheet.position.set(-79.1,20.7,6.45);
  sheet.rotation.x=THREE.MathUtils.degToRad(20);
  scene.add(sheet);
  return sheet;
}

export function createOriginalReport({scene,course,redraw,documents,onSave,getSimSnapshot,getScope}){
  const page=documents.report[0];
  const width=19,height=width*page.height/page.width;
  const open=originalReader({pages:documents.report,title:'实验记录表 · '+course.title,course,
    key:'bench-public-report-v1-'+course.id,onSave,sourceUrl:documents.reportSourceUrl,getSimSnapshot,
    handoutUrl:documents.handoutUrl,getScope});
  const print=document.createElement('canvas');
  print.width=1024;print.height=Math.round(1024*page.height/page.width);
  const ink=print.getContext('2d',{alpha:false});
  ink.fillStyle='#fbf9f1';ink.fillRect(0,0,print.width,print.height);
  ink.fillStyle='#203638';ink.font='bold 58px "Microsoft YaHei", sans-serif';
  ink.fillText('实验报告',80,150);
  const cover=new THREE.CanvasTexture(print);
  cover.colorSpace=THREE.SRGBColorSpace;
  cover.anisotropy=8;
  const paper=new THREE.MeshBasicMaterial({map:cover,toneMapped:false});
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(width,height),paper);
  surface.name='实验记录表';
  surface.position.set(-65,-16,.48);
  surface.rotation.z=.05;
  const backing=new THREE.Mesh(new THREE.BoxGeometry(width+.42,height+.45,.14),new THREE.MeshStandardMaterial({color:0x706855,roughness:.8}));
  backing.position.copy(surface.position);backing.position.z-=.12;backing.rotation.copy(surface.rotation);
  scene.add(backing,surface);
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
    surface,width,height,open,press:open,openCompare:open.openCompare,close:open.close,
    exportReport:open.exportReport,
    loadPageSvg:index=>open.reportPage(documents.report[index],index),
    get normal(){return new THREE.Vector3(0,0,1).applyQuaternion(surface.quaternion).normalize();},
    setFields:open.setFields,
    setCell(page,row,col,value,additionalFields=[]){
      if(course.id!=='01'){open.setFields([{page,field:row,value}]);return true;}
      const index=guideFields.get(page+'/'+row+'/'+(col??1));
      if(index===undefined)return false;
      open.setFields([{page:1,field:index,value},...additionalFields]);return true;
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
    snapshotValues:open.snapshotValues,
    restoreValues:open.restoreValues,
    openGuide(page,row,col){
      if(course.id!=='01')open.openField(page,row);
      else open.openField(1,guideFields.get(page+'/'+row+'/'+(col??1)));
    },
    dispose(){disposed=true;cover.dispose();open.dispose();}
  };
}
