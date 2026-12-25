import {mountBoard} from './board.js';
import {mountInstruments} from './instruments.js';

const $=id=>document.getElementById(id);
const labels={vcc:'+12 V',gnd:'0 V',s:'S',ui:'Ui',b:'B',c:'C',e:'E',out:'Uo',
  'psu+':'电源正端','psu-':'电源负端','dmm+':'万用表红端','dmm-':'万用表 COM',
  'gen+':'发生器 MAIN','gen-':'发生器地','ch1+':'CH1 探头','ch1-':'CH1 地夹','ch2+':'CH2 探头','ch2-':'CH2 地夹'};
const colors={red:'#a83d33',black:'#333d3a',yellow:'#d59b29',blue:'#4587af'};
const makeState=()=>({wires:[],board:{bias:50000,rc:2400,load:2400},
  psu:{on:false,voltage:12},gen:{on:false,frequency:1000,vpp:.05,offset:0,waveform:'sine',load:'high-z'},
  scope:{ch1:true,ch2:true,time:.0005,scale1:.01,scale2:.1,coupling1:'DC',coupling2:'DC',probe1:1,probe2:1,source:1,level:0,edge:'rising',running:true},dmm:{mode:'V'}});
const task=[
  ['接上电源','外置电源设为 12 V，把电源正端和负端分别接到实训板 +12 V 和 0 V，再开启输出。','先接线后打开输出。板上的 0 V 是信号源、示波器和万用表的公共参考点。'],
  ['测静态工作点','保持信号发生器关闭。用万用表依次测量 B、C、E 对 0 V 的电压。','黑端接 0 V，红端依次换到 B、C、E。旋转 RP1，再看集电极电压如何变化。'],
  ['测量输入和输出','把发生器接到 S、0 V。示波器 CH1 测 Ui，CH2 测 Uo，两根地夹接 0 V。','设正弦波 1 kHz。Rs 会衰减 Ui，可以接一根 S–Ui 短接线先测电压增益。对比两通道的峰峰值和相位。'],
  ['更换负载','比较 2.4 kΩ、5.1 kΩ 和空载时的输出，再更换 RC1 或增大输入幅度观察波形变化。','点击 RL 或 RC1 插位更换电阻。更换前保留一组原始读数，用实测 Ui 与 Uo 的峰峰值计算增益。'],
];
const fields=[['b','U_B 对 0 V','V'],['c','U_C 对 0 V','V'],['e','U_E 对 0 V','V'],
  ['ui','Ui 峰峰值','Vpp'],['out24','Uo · 2.4 kΩ','Vpp'],['out51','Uo · 5.1 kΩ','Vpp'],['outOpen','Uo · 空载','Vpp']];
const reportKey='2d-lab02-record-v1';
let records={};
try {records=JSON.parse(localStorage.getItem(reportKey))||{};} catch {}
let state=makeState(), reading=null, held=null, pointer=null, color='red', step=0, revision=0, readyRevision=-1;
let undo=[],selectedWire=null,originalWires=null;

mountBoard($('board'),$('drawing'));
$('aux').innerHTML=`<section class="device"><h2>直流稳压电源</h2><div class="device-row"><output id="psu-voltage">12.00 V</output><button id="psu-down" aria-label="降低电源电压">−</button><button id="psu-up" aria-label="升高电源电压">+</button><button id="psu-power" aria-pressed="false">输出</button><div class="jacks">${jack('psu+','+')}${jack('psu-','-')}</div></div></section>
  <section class="device"><h2>数字万用表</h2><div class="device-row"><output id="meter">—</output><select id="meter-mode" aria-label="万用表档位"><option value="V">直流 V</option><option value="mV">直流 mV</option><option value="OFF">关闭</option></select><div class="jacks">${jack('dmm+','+')}${jack('dmm-','-')}</div></div></section>`;
function jack(id,polarity){
  return `<button type="button" class="port" data-port="${id}" data-polarity="${polarity}" title="${labels[id]}" aria-label="${labels[id]}"></button>`;
}
const instruments=mountInstruments($('instruments'),{getState:()=>state,change,port:portClick});
function change(section,patch){
  Object.assign(state[section],patch);
  refresh();
}

const worker=new Worker(new URL('./simulate-worker.js',import.meta.url),{type:'module'});
let pending=false;
function calculate(){
  if(pending)return;
  pending=true;
  worker.postMessage({revision,state});
}
worker.onmessage=({data})=>{
  pending=false;
  if(data.revision===revision){
    readyRevision=data.revision;reading=data.reading;
    renderReading();
  } else calculate();
};
worker.onerror=()=>announce('电路计算未能启动，请重新打开实验台。');

function announce(message){$('status').textContent=message;}
function changeWiring(next){
  undo.push(originalWires??state.wires);
  originalWires=null;
  selectedWire=null;
  state.wires=next;
  refresh();
}
function portClick(id,event){
  if(!labels[id])return;
  event?.stopPropagation();
  if(!held){
    if(selectedWire&&(selectedWire.from===id||selectedWire.to===id)){
      originalWires=state.wires;
      state.wires=state.wires.filter(wire=>wire!==selectedWire);
      held=selectedWire.from===id?selectedWire.to:selectedWire.from;
      color=selectedWire.color;selectedWire=null;
      const bounds=$('workspace').getBoundingClientRect();
      pointer=event?.detail?[event.clientX-bounds.left,event.clientY-bounds.top]:null;
      refresh();announce('已拔起 '+labels[id]+' 一端。点击新插孔，或按 Esc 恢复。');return;
    }
    selectedWire=null;
    held=id;pointer=null;
    announce(labels[id]+' · 选择导线的另一端');
  }else{
    const start=held;held=null;pointer=null;
    if(start===id)cancelWire();
    else if(state.wires.some(w=>[w.from,w.to].includes(start)&&[w.from,w.to].includes(id))){
      cancelWire();announce('两个插孔已经接通。双击导线可拔除。');
    }
    else{
      changeWiring([...state.wires,{from:start,to:id,color}]);
      announce(labels[start]+' → '+labels[id]+' 已接通');
    }
  }
  drawWires();
}
function cancelWire(){
  held=null;pointer=null;selectedWire=null;
  if(originalWires){state.wires=originalWires;originalWires=null;refresh();}
  else drawWires();
  announce('已放下导线。');
}
$('workspace').addEventListener('click',event=>{
  const port=event.target.closest('[data-port]');
  if(port)portClick(port.dataset.port,event);
});
$('workspace').addEventListener('pointermove',event=>{
  if(!held)return;
  const bounds=$('workspace').getBoundingClientRect();
  pointer=[event.clientX-bounds.left,event.clientY-bounds.top];drawWires();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&(held||selectedWire))cancelWire();
});
$('undo').onclick=()=>{
  if(!undo.length)return;
  if(held||selectedWire)cancelWire();
  state.wires=undo.pop();refresh();announce('已撤销上一次接线操作。');
};
$('wire-colors').addEventListener('click',event=>{
  const swatch=event.target.closest('[data-color]');
  if(swatch){color=swatch.dataset.color;drawWires();}
});

function drawWires(){
  const svg=$('wires'),bounds=svg.getBoundingClientRect(),ports=new Map();
  svg.replaceChildren();
  for(const port of $('workspace').querySelectorAll('[data-port]')){
    const id=port.dataset.port;
    if(!labels[id])continue;
    const connected=state.wires.find(w=>w.from===id||w.to===id);
    port.dataset.connected=String(Boolean(connected));
    port.dataset.active=String(id===held||selectedWire?.from===id||selectedWire?.to===id);
    if(connected)port.style.setProperty('--wire-color',colors[connected.color]);
    if(port.getClientRects().length)ports.set(id,port);
  }
  function center(id){
    const port=ports.get(id);
    if(!port)return null;
    const r=port.getBoundingClientRect();return [r.left+r.width/2-bounds.left,r.top+r.height/2-bounds.top];
  }
  function append(d,stroke,width,className){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',stroke);
    path.setAttribute('stroke-width',width);path.setAttribute('stroke-linecap','round');
    if(className)path.setAttribute('class',className);
    svg.append(path);return path;
  }
  function wire(a,b,shade,index){
    if(!a||!b)return;
    const fall=Math.min(65,27+Math.abs(a[0]-b[0])*.12);
    const d=`M${a} C${a[0]+(b[0]-a[0])*.22},${a[1]+fall} ${b[0]-(b[0]-a[0])*.22},${b[1]+fall} ${b}`;
    append(d,'#0e19164a',5);
    if(index!==undefined){
      const hit=append(d,'transparent',14,'wire-pick');
      hit.addEventListener('click',()=>{
        if(held)return;
        const wire=state.wires[index];
        selectedWire=wire;
        for(const port of $('workspace').querySelectorAll('[data-port]')){
          port.dataset.active=String(port.dataset.port===wire.from||port.dataset.port===wire.to);
        }
        announce(labels[wire.from]+' ↔ '+labels[wire.to]+' · 点击一个插头改线，双击导线整根拔除');
      });
      hit.addEventListener('dblclick',event=>{
        if(held)return;
        event.preventDefault();held=null;changeWiring(state.wires.filter((_,i)=>index!==i));
        announce('已拔除导线。');
      });
      const title=document.createElementNS('http://www.w3.org/2000/svg','title');
      title.textContent='点击查看两端，双击拔除此线';hit.append(title);
    }
    append(d,colors[shade],3);
  }
  state.wires.forEach((w,i)=>wire(center(w.from),center(w.to),w.color,i));
  if(held&&pointer)wire(center(held),pointer,color);
  $('undo').disabled=undo.length===0;
  for(const swatch of $('wire-colors').children){
    swatch.style.setProperty('--swatch',colors[swatch.dataset.color]);
    swatch.setAttribute('aria-pressed',String(swatch.dataset.color===color));
  }
}
new ResizeObserver(drawWires).observe($('workspace'));

$('psu-power').onclick=()=>change('psu',{on:!state.psu.on});
$('psu-down').onclick=()=>change('psu',{voltage:Math.max(0,state.psu.voltage-.5)});
$('psu-up').onclick=()=>change('psu',{voltage:Math.min(15,state.psu.voltage+.5)});
$('meter-mode').onchange=event=>change('dmm',{mode:event.target.value});
$('load').onclick=()=>{
  const loads=[2400,5100,null];
  change('board',{load:loads[(loads.indexOf(state.board.load)+1)%loads.length]});
};
$('rc').onclick=()=>change('board',{rc:state.board.rc===2400?1200:2400});
function adjustBias(amount){
  change('board',{bias:Math.min(100000,Math.max(0,state.board.bias+amount))});
}
const bias=$('bias');
let drag=null;
bias.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  drag={y:event.clientY,initial:state.board.bias,moved:false};
  bias.setPointerCapture(event.pointerId);
});
bias.addEventListener('pointermove',event=>{
  if(!drag)return;
  const dy=drag.y-event.clientY;
  if(Math.abs(dy)<3&&!drag.moved)return;
  drag.moved=true;
  change('board',{bias:Math.min(100000,Math.max(0,drag.initial+dy*700))});
});
bias.addEventListener('pointerup',()=>{if(drag&&!drag.moved)adjustBias(2500);drag=null;});
bias.addEventListener('pointercancel',()=>{drag=null;});
bias.addEventListener('wheel',event=>{event.preventDefault();adjustBias(Math.sign(-event.deltaY)*2500);},{passive:false});
bias.addEventListener('keydown',event=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(event.key))return;
  event.preventDefault();adjustBias(['ArrowDown','ArrowLeft'].includes(event.key)?-2500:2500);
});

function refresh(){
  revision++;
  $('bias').style.setProperty('--turn',(-135+270*state.board.bias/100000)+'deg');
  $('bias').title='RP1 · '+(state.board.bias/1000).toFixed(1)+' kΩ';
  $('load').textContent=state.board.load===null?'空载':state.board.load/1000+' kΩ';
  $('rc').textContent=state.board.rc/1000+' kΩ';
  $('psu-voltage').textContent=state.psu.voltage.toFixed(2)+' V';
  $('psu-power').setAttribute('aria-pressed',String(state.psu.on));
  $('meter-mode').value=state.dmm.mode;
  drawWires();
  instruments.update(reading??{});
  calculate();
}
function renderReading(){
  const voltage=reading?.dmm;
  const mV=state.dmm.mode==='mV';
  $('meter').textContent=state.dmm.mode==='OFF'?'关闭':Number.isFinite(voltage)?
    (voltage*(mV?1000:1)).toFixed(mV?1:3)+(mV?' mV':' V'):'—';
  instruments.update(reading??{});
  if(reading?.fault&&typeof reading.fault==='string')announce(reading.fault);
}

function showTask(){
  $('task-title').textContent=task[step][0];$('task-text').textContent=task[step][1];
  $('task-tip').textContent=task[step][2];$('task-tip').hidden=true;
  $('task-prev').disabled=step===0;$('task-next').textContent=step===task.length-1?'打开实验记录':'下一步';
}
$('task-prev').onclick=()=>{step--;showTask();};
$('task-next').onclick=()=>{if(step===task.length-1)openReport();else{step++;showTask();}};
$('task-help').onclick=()=>{$('task-tip').hidden=!$('task-tip').hidden;};
$('open-schematic').onclick=()=>$('schematic').showModal();
$('open-report').onclick=openReport;
$('reset').onclick=()=>$('reset-dialog').showModal();
$('reset-dialog').addEventListener('close',()=>{
  if($('reset-dialog').returnValue!=='reset')return;
  state=makeState();held=null;undo=[];originalWires=null;selectedWire=null;reading=null;step=0;
  showTask();refresh();announce('台面已重置。');
});

function saveRecords(){
  try {localStorage.setItem(reportKey,JSON.stringify(records));}
  catch {announce('实验记录本次仅保存在当前窗口。');}
  $('record-count').textContent=Object.keys(records).length;
}
function capture(id){
  if(readyRevision!==revision||reading?.fault)return null;
  const touches=(a,b)=>state.wires.some(w=>[w.from,w.to].includes(a)&&[w.from,w.to].includes(b));
  if(['b','c','e'].includes(id)){
    return state.dmm.mode!=='OFF'&&touches('dmm+',id)&&touches('dmm-','gnd')?reading.dmm:null;
  }
  if(state.scope.power===false||!state.scope.running||!state.gen.on)return null;
  if(id==='ui')return state.scope.ch1&&touches('ch1+','ui')&&touches('ch1-','gnd')?reading.scope?.vpp1:null;
  const expected={out24:2400,out51:5100,outOpen:null}[id];
  return state.scope.ch2&&state.board.load===expected&&touches('ch2+','out')&&touches('ch2-','gnd')?reading.scope?.vpp2:null;
}
function openReport(){
  $('report-body').innerHTML='<table><thead><tr><th scope="col">项目</th><th scope="col">读数</th><th scope="col">来源</th><th scope="col">仪器</th></tr></thead><tbody></tbody></table>';
  const body=$('report-body').querySelector('tbody');
  for(const [id,label,unit] of fields){
    const row=body.insertRow();
    row.insertCell().textContent=label;
    const value=document.createElement('input');value.type='number';value.step='any';value.inputMode='decimal';
    value.value=records[id]?.value??'';value.setAttribute('aria-label',label+' '+unit);
    const cell=row.insertCell();cell.append(value,' '+unit);
    const source=row.insertCell();source.textContent=records[id]?.source??'—';
    value.oninput=()=>{
      if(value.value==='')delete records[id];
      else records[id]={value:value.value,source:'手记'};
      source.textContent=records[id]?.source??'—';saveRecords();
    };
    const button=document.createElement('button');button.textContent='读取';row.insertCell().append(button);
    button.onclick=()=>{
      const current=capture(id);
      if(!Number.isFinite(current)){source.textContent='请核对表笔、探头与负载';return;}
      const text=Number(current.toPrecision(5)).toString();
      const scopeReading=!['b','c','e'].includes(id);
      const parts=['仪器读取',scopeReading?'示波器 CH'+(id==='ui'?1:2):'万用表',state.psu.voltage+' V',
        'RC1 '+state.board.rc/1000+' kΩ'];
      if(scopeReading)parts.push(state.gen.frequency+' Hz',state.board.load===null?'空载':'RL '+state.board.load/1000+' kΩ');
      records[id]={value:text,source:parts.join(' · ')};value.value=text;source.textContent=records[id].source;saveRecords();
    };
  }
  $('report').showModal();
}
$('export').onclick=()=>{
  const lines=fields.map(([id,label,unit])=>[label,records[id]?.value??'',unit,records[id]?.source??''].join(','));
  const url=URL.createObjectURL(new Blob(['\ufeff项目,测量值,单位,来源\r\n'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download='实验二-数据记录.csv';anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
saveRecords();showTask();refresh();
