import {appendStroke,hasLegacySketchAxes,sketchInk,svgNS} from './report-print.js';

const channelsFor=courseId=>courseId==='00'?[1]:[1,2];

function dualSlots(box,[shiftX,shiftY,scaleX,scaleY],[origin,end,upperAxis,lowerAxis,halfHeight,division]){
  const [left,top,width,height]=box;
  const normalizedX=pixel=>(shiftX+pixel*scaleX-left)/width;
  const normalizedY=pixel=>(shiftY+pixel*scaleY-top)/height;
  const axis={xStart:normalizedX(origin),xEnd:normalizedX(end),amp:halfHeight*scaleY/height};
  const split=normalizedY(division);
  return [
    {...axis,id:'top',label:'上图 · ui',destination:'上图 (ui)',axisY:normalizedY(upperAxis),minY:0,maxY:split},
    {...axis,id:'bottom',label:'下图 · uo',destination:'下图 (uo)',axisY:normalizedY(lowerAxis),minY:split,maxY:1},
  ];
}

const box02=[51,77,232,169],box08=[49,560,190,225];
const targets={
  '00':{page:0,field:2,label:'体验卡 · CH1 波形',box:[60,315,480,180],viewBox:[30,275,540,245],
    slots:[{id:'main',label:'CH1 波形',destination:'CH1 波形区',xStart:.04,xEnd:.96,axisY:.5,amp:.42,minY:0,maxY:1}]},
  '02':{page:1,field:0,label:'输入与输出波形',box:box02,viewBox:[37,53,495,216],
    slots:dualSlots(box02,[51.12,72.59999,.120000008,.12000001],[155,1696,402.5,1139.5,295,753.5])},
  '08':{page:1,field:48,label:'积分电路波形图',box:box08,viewBox:[37,538,208,268],
    slots:dualSlots(box08,[41.52,565.92,.12,.12],[145,1573,468,1322,340,874.5])},
  '09':{page:1,field:8,label:'表 9-3 波形',box:[316.2,216.74,157.77,86.55],viewBox:[108,174,382,141],
    slots:[{id:'main',label:'输出波形 · uo',destination:'输出波形 (uo)',xStart:.04,xEnd:.96,axisY:.5,amp:.42,minY:0,maxY:1}]},
};

export const waveformTarget=courseId=>targets[courseId];
export const waveformUnavailable='请先开启信号源并让示波器显示波形';

const format=value=>Number(value.toPrecision(4));
const voltageLabel=value=>value>=1?`${format(value)} V`:`${format(value*1000)} mV`;

export function waveformChannels({reading,state},courseId){
  const duration=reading?.time?.at(-1);
  const windowDuration=state.timebase*10;
  return channelsFor(courseId).map(channel=>{
    const data=reading?.['ch'+channel],scale=state['scale'+channel];
    const vpp=reading?.['vpp'+channel];
    const available=state['ch'+channel+'On']&&duration>0&&windowDuration>0&&scale>0&&
      Number.isFinite(vpp)&&vpp>0&&data?.length>1&&data.every(Number.isFinite);
    return {channel,available,data,scale,duration,windowDuration,
      level:available?`${voltageLabel(vpp)}pp`:'无信号'};
  });
}

function projectTrace(signal,slot,courseId){
  if(!signal?.available||!slot)return null;
  const {data,scale,duration,windowDuration}=signal;
  const verticalRange=4*scale;
  const extent=courseId==='02'?Math.min(duration/windowDuration,1):1;
  const points=[];
  for(let index=0;index<=240;index++){
    const fraction=index/240*extent,time=fraction*windowDuration;
    const sample=(time>duration&&courseId!=='02'?time%duration:Math.min(time,duration))/duration*(data.length-1);
    const lower=Math.floor(sample),upper=Math.min(lower+1,data.length-1);
    const voltage=data[lower]+(data[upper]-data[lower])*(sample-lower);
    const margin=.006;
    const y=Math.max(slot.minY+margin,Math.min(slot.maxY-margin,slot.axisY-voltage/verticalRange*slot.amp));
    points.push([slot.xStart+fraction*(slot.xEnd-slot.xStart),y]);
  }
  return points;
}

function belongsToSlot(stroke,slot,height){
  return Array.isArray(stroke)&&stroke.length>0&&stroke.every(point=>{
    const y=Array.isArray(point)?point[1]:Number(point?.split?.(',')[1])/height;
    return y>=slot.minY&&(slot.maxY===1?y<=1:y<slot.maxY);
  });
}

export function replaceWaveformSlot(target,strokes,slot,trace){
  const current=Array.isArray(strokes)?strokes:[];
  const legacy=hasLegacySketchAxes(current);
  const kept=current.filter((stroke,index)=>{
    if(legacy&&(index<2||index<4&&Array.isArray(stroke?.[0])))return false;
    return !belongsToSlot(stroke,slot,target.box[3]);
  });
  if(trace)kept.push(trace);
  return kept;
}

export function captureWaveformSlot(target,courseId,scope,channel,slot,strokes){
  const trace=projectTrace(waveformChannels(scope,courseId).find(signal=>signal.channel===channel),slot,courseId);
  return trace?replaceWaveformSlot(target,strokes,slot,trace):null;
}

export function createWaveformCard({courseId,getState,report,onToggle}){
  const target=waveformTarget(courseId);
  if(!target)return null;
  const {page,field,box,viewBox,label,slots}=target;
  const fieldKey=`${page}:${field}`;
  const panel=document.createElement('aside');
  panel.className='scope-wave-card';
  panel.hidden=true;
  panel.setAttribute('aria-label','波形入表报告节选');
  panel.innerHTML=`<header><div><h2></h2><p class="scope-wave-settings"></p></div><button type="button" data-close aria-label="关闭波形入表">关闭</button></header>
    <div class="scope-wave-channels lab-segmented" role="group" aria-label="录入通道"></div>
    <div class="scope-wave-paper"><img alt="报告节选"><div class="scope-wave-target">
      <svg class="scope-wave-saved" aria-hidden="true"></svg>
    </div></div><footer><div class="scope-wave-slot-status"></div><p role="status"></p></footer>`;
  const $=selector=>panel.querySelector(selector);
  const paper=$('.scope-wave-paper'),image=$('img'),savedSvg=$('.scope-wave-saved');
  const [left,top,width,height]=box,[cropLeft,cropTop,cropWidth,cropHeight]=viewBox;
  const percent=(value,total=1)=>value/total*100+'%';
  paper.style.aspectRatio=`${cropWidth}/${cropHeight}`;
  Object.assign($('.scope-wave-target').style,{
    left:percent(left-cropLeft,cropWidth),top:percent(top-cropTop,cropHeight),
    width:percent(width,cropWidth),height:percent(height,cropHeight),
  });
  savedSvg.setAttribute('viewBox',`0 0 ${width} ${height}`);
  $('h2').textContent=label;
  let imageUrl,loading,disposed=false,lastSaved,selected,activeSlot,demoValues;
  const strokes=()=> (demoValues??report.values)[fieldKey];
  function save(value){
    if(demoValues)demoValues[fieldKey]=value;
    else report.setFields([{page,field,value}]);
  }
  function capture(channel,slotId){
    if(panel.hidden)return false;
    const slot=slots.find(item=>item.id===slotId);
    const next=captureWaveformSlot(target,courseId,getState(),channel,slot,strokes());
    if(!next)return false;
    selected=channel;
    activeSlot=slot.id;
    save(next);
    update();
    $('[role="status"]').textContent=courseId==='00'?`CH${channel} 已录入，关闭面板后打开记录表。`:`已将 CH${channel} 填入${slot.destination}`;
    return true;
  }

  const channelButtons=channelsFor(courseId).map(channel=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='lab-segmented__item';
    button.dataset.channel=channel;
    button.innerHTML=`<i aria-hidden="true"></i><strong>CH${channel}</strong><span></span>`;
    button.onclick=()=>{selected=channel;update();};
    $('.scope-wave-channels').append(button);
    return button;
  });

  const slotControls=slots.map(slot=>{
    const hotspot=document.createElement('div');
    hotspot.className='scope-wave-slot';
    hotspot.dataset.slot=slot.id;
    hotspot.tabIndex=0;
    hotspot.setAttribute('aria-label',slot.label);
    hotspot.style.top=percent(slot.minY);
    hotspot.style.height=percent(slot.maxY-slot.minY);
    const preview=document.createElementNS(svgNS,'svg');
    preview.setAttribute('class','scope-wave-preview');
    preview.setAttribute('aria-hidden','true');
    preview.setAttribute('viewBox',`0 ${slot.minY*height} ${width} ${(slot.maxY-slot.minY)*height}`);
    hotspot.innerHTML='<div class="scope-wave-hit"><p></p><button type="button" class="lab-btn lab-btn--primary" data-paste></button></div>';
    hotspot.prepend(preview);
    const hint=hotspot.querySelector('p'),paste=hotspot.querySelector('button');
    hotspot.addEventListener('pointerenter',()=>{activeSlot=slot.id;update();});
    hotspot.addEventListener('focusin',()=>{activeSlot=slot.id;update();});
    paste.onclick=()=>capture(selected,slot.id);
    $('.scope-wave-target').append(hotspot);
    const record=document.createElement('div');
    record.innerHTML='<span></span><button type="button" data-clear></button>';
    const stateLabel=record.querySelector('span'),clear=record.querySelector('button');
    clear.textContent=slot.id==='main'?'清空':`清空${slot.label.split(' · ')[0]}`;
    clear.onclick=()=>{
      save(replaceWaveformSlot(target,strokes(),slot,null));
      update();
      $('[role="status"]').textContent=`已清空${slot.destination}`;
    };
    $('.scope-wave-slot-status').append(record);
    return {slot,preview,paste,hint,stateLabel,clear};
  });

  function update(){
    if(panel.hidden)return;
    const scope=getState(),{reading,state}=scope;
    const signals=waveformChannels(scope,courseId);
    if(!signals.find(signal=>signal.channel===selected)?.available)selected=signals.find(signal=>signal.available)?.channel;
    const active=signals.find(signal=>signal.channel===selected);
    const divisions=signals.filter(({channel})=>state['ch'+channel+'On']).map(({channel,scale})=>`CH${channel} ${voltageLabel(scale)}/div`);
    const time=state.timebase>=.0001?`${format(state.timebase*1000)} ms`:`${format(state.timebase*1e6)} µs`;
    const frequency=reading?.frequency??state.frequency;
    const frequencyLabel=frequency>=1000?`${(frequency/1000).toFixed(2)} kHz`:`${frequency.toFixed(1)} Hz`;
    $('.scope-wave-settings').textContent=[...divisions,`${time}/div`,frequencyLabel].join(' · ');
    channelButtons.forEach((button,index)=>{
      const {channel,available,level}=signals[index];
      button.disabled=!available;
      button.setAttribute('aria-pressed',String(channel===selected));
      button.querySelector('span').textContent=level;
    });
    const saved=strokes()??[];
    const savedKey=JSON.stringify(saved);
    if(savedKey!==lastSaved){
      savedSvg.replaceChildren();
      saved.forEach((stroke,index)=>appendStroke(savedSvg,stroke,width,height,sketchInk(stroke,index,saved)));
      lastSaved=savedKey;
    }
    const legacy=hasLegacySketchAxes(saved);
    for(const {slot,preview,paste,hint,stateLabel,clear} of slotControls){
      const trace=activeSlot===slot.id?projectTrace(active,slot,courseId):null;
      preview.replaceChildren();
      if(trace)appendStroke(preview,trace,width,height,selected===2?'ch2':'pen');
      paste.disabled=!active;
      paste.textContent=`录入 ${selected?`CH${selected}`:'波形'} 到${slot.destination}`;
      hint.textContent=active?'':waveformUnavailable;
      hint.hidden=!!active;
      const filled=saved.some(stroke=>belongsToSlot(stroke,slot,height));
      if(courseId==='00')paste.parentElement.toggleAttribute('data-intro',!filled);
      stateLabel.textContent=`${slot.label}：${filled?'已录':'待录'}`;
      clear.disabled=!filled&&!legacy;
    }
  }

  async function loadExcerpt(){
    const source=await report.loadPageSvg(page);
    if(disposed)return;
    const excerpt=source.cloneNode(true);
    excerpt.setAttribute('viewBox',viewBox.join(' '));
    excerpt.setAttribute('width',cropWidth);
    excerpt.setAttribute('height',cropHeight);
    imageUrl=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(excerpt)],{type:'image/svg+xml;charset=utf-8'}));
    image.src=imageUrl;
    await image.decode();
  }
  function open(values){
    if(demoValues!==values){
      demoValues=values;
      $('[role="status"]').textContent='';
    }
    if(panel.hidden){panel.hidden=false;onToggle?.(true);}
    update();
    loading??=loadExcerpt().catch(()=>{
      if(imageUrl)URL.revokeObjectURL(imageUrl);
      image.removeAttribute('src');loading=null;
      $('[role="status"]').textContent='报告节选加载失败，请重新打开卡片。';
    });
  }
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;
    demoValues=undefined;
    $('[role="status"]').textContent='';
    onToggle?.(false);
  }
  $('[data-close]').onclick=close;
  document.body.append(panel);
  return {element:panel,open,close,update,capture,dispose(){
    disposed=true;
    if(imageUrl)URL.revokeObjectURL(imageUrl);
    panel.remove();
  }};
}
