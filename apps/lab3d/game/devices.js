import * as THREE from 'three';
import {worldPoint,stationAngle} from './layout.js';
import {drawGenerator,drawScope,waveforms} from './instruments.js';

// Coordinates are the centimetre, Z-up coordinates of build_bench.py.
// VC9806+ front-panel rotary switch, clockwise from the top 20kΩ detent.
// A real meter has dozens of detents; each click / 12px drag advances one.
export const DMM_DIAL=[
  {id:'ohm20k',mode:'OHM',range:20000,label:'20kΩ',unit:'kΩ',scale:.001,digits:3},
  {id:'ohm200k',mode:'OHM',range:200000,label:'200kΩ',unit:'kΩ',scale:.001,digits:2},
  {id:'ohm2m',mode:'OHM',range:2e6,label:'2MΩ',unit:'MΩ',scale:1e-6,digits:3},
  {id:'ohm20m',mode:'OHM',range:2e7,label:'20MΩ',unit:'MΩ',scale:1e-6,digits:2},
  {id:'ohm200m',mode:'OHM',range:2e8,label:'200MΩ',unit:'MΩ',scale:1e-6,digits:1},
  {id:'dc200mv',mode:'V',range:.2,label:'200mV',unit:'mV',scale:1000,digits:2},
  {id:'dc2v',mode:'V',range:2,label:'2V',unit:'V',scale:1,digits:4},
  {id:'dc20v',mode:'V',range:20,label:'20V',unit:'V',scale:1,digits:3},
  {id:'dc200v',mode:'V',range:200,label:'200V',unit:'V',scale:1,digits:2},
  {id:'dc1000v',mode:'V',range:1000,label:'1000V',unit:'V',scale:1,digits:1},
  {id:'ac750v',mode:'ACV',range:750,label:'750V~'},
  {id:'ac200v',mode:'ACV',range:200,label:'200V~'},
  {id:'ac20v',mode:'ACV',range:20,label:'20V~'},
  {id:'ac2v',mode:'ACV',range:2,label:'2V~'},
  {id:'ac200mv',mode:'ACV',range:.2,label:'200mV~'},
  {id:'ns',mode:'NS',range:200,label:'ns'},
  {id:'ac2ma',mode:'ACA',range:.002,label:'2mA~'},
  {id:'ac20ma',mode:'ACA',range:.02,label:'20mA~'},
  {id:'ac200ma',mode:'ACA',range:.2,label:'200mA~'},
  {id:'ac20a',mode:'ACA',range:20,label:'20A~'},
  {id:'dc20a',mode:'A',range:20,label:'20A'},
  {id:'dc200ma',mode:'A',range:.2,label:'200mA'},
  {id:'dc20ma',mode:'A',range:.02,label:'20mA'},
  {id:'dc2ma',mode:'A',range:.002,label:'2mA'},
  {id:'dc200ua',mode:'A',range:.0002,label:'200µA'},
  {id:'hfe',mode:'HFE',range:1000,label:'hFE'},
  {id:'freq2m',mode:'FREQ',range:2e6,label:'2MHz'},
  {id:'cap2mf',mode:'CAP',range:.002,label:'2mF'},
  {id:'diode',mode:'DIODE',range:2,label:'DIODE'},
  {id:'cont',mode:'CONT',range:200,label:'CONT'},
  {id:'ohm200',mode:'OHM',range:200,label:'200Ω',unit:'Ω',scale:1,digits:1},
  {id:'ohm2k',mode:'OHM',range:2000,label:'2kΩ',unit:'kΩ',scale:.001,digits:3}
];
const DMM_DEFAULT=7;
const dmmById=Object.fromEntries(DMM_DIAL.map((entry,index)=>[entry.id,index]));
// Each detent points at its printed mark on the VC9806+ faceplate. The marks are
// spaced around the panel (degrees, right=0, CCW positive); the knob pointer reads
// -45° at zero Y rotation, so rotation = printedAngle + 45°.
const DMM_ANGLES=[150,137,123,107,95,80,73,66,60,51,37,23,11,0,-10,-25,-32,-43,-58,-74,-95,-105,-117,-125,-135,-144,-153,-163,-172,-180,-185,-197];
const dmmAngle=index=>(DMM_ANGLES[index]??150)*Math.PI/180;

const highlightStyles={
  hover:{color:new THREE.Color(0x38bdf8),mix:.24,emissive:new THREE.Color(0x0ea5e9),intensity:.30},
  active:{color:new THREE.Color(0x22d3ee),mix:.38,emissive:new THREE.Color(0x167f9f),intensity:.55}
};

export function controlPicker(width,height){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),
    new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
  mesh.visible=false;
  mesh.userData.pickOnly=true;
  return mesh;
}

export function controlVisuals(roots){
  const visuals=new Set();
  for(const root of roots)root.traverse(part=>{
    if(part.isMesh&&!part.userData.pickOnly)visuals.add(part);
  });
  return [...visuals];
}

export function createDevices({scene, state, course, extraControls, instruments, controlSource=scene, onChange, redraw}) {
  const pf=8.79;
  const targets=[], controls=new Map(), displays={};
  const limits={voltage:[0,15,.5],negativeVoltage:[0,15,.5],frequency:[100,course.id==='01'?50000:5000,100],vpp:[.001,10,.01],rb:[10000,1000000,5000]};
  const choices={scale1:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],scale2:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],timebase:[.000002,.000005,.00001,.00002,.00005,.0001,.0002,.0005,.001,.002,.005,.01],rc:[1200,2400],load:[2400,5100,1e9]};
  Object.assign(state,{scale1:state.scale1??.01,scale2:state.scale2??.5,timebase:state.timebase??.0002,dmmBacklight:state.dmmBacklight??false,ch1On:state.ch1On??true,ch2On:state.ch2On??true,scopeRunning:state.scopeRunning??true});
  if(!Number.isInteger(state.dmmIndex)||!DMM_DIAL[state.dmmIndex]){
    state.dmmIndex=state.dmmMode==='DIODE'?dmmById.diode:state.dmmMode==='OHM'?dmmById.ohm20k:state.dmmMode==='mV'?dmmById.dc200mv:DMM_DEFAULT;
  }
  const syncDmm=forceOn=>{const entry=DMM_DIAL[state.dmmIndex];state.dmmRange=entry.range;if(forceOn||state.dmmMode!=='OFF')state.dmmMode=entry.mode;};
  if(state.dmmMode==='OFF')state.dmmRange=DMM_DIAL[state.dmmIndex].range;else syncDmm();
  function dialLabel(key,label){
    if(key==='scale1'||key==='scale2'){
      const value=state[key];
      const shown=value<1?`${Number((value*1000).toPrecision(3))} mV/div`:`${Number(value.toPrecision(3))} V/div`;
      return `${label} · ${shown}`;
    }
    if(key==='timebase'){
      const value=state.timebase*1000;
      return `${label} · ${Number(value.toPrecision(3))} ms/div`;
    }
    if(key==='pos1'||key==='pos2')return `${label} · ${Number(state[key]||0).toFixed(2)} div`;
    if(key==='frequency')return `${label} · ${Number(state[selected]||0).toPrecision(4)} ${selected==='vpp'?'Vpp':'Hz'}`;
    if(key==='dmmMode')return `${label} · ${DMM_DIAL[state.dmmIndex]?.label??state.dmmMode}`;
    if(key==='voltage'||key==='negativeVoltage')return `${label} · ${Number(state[key]||0).toFixed(2)} V`;
    return label;
  }
  function controlLabel(key,label,kind){
    if(kind==='dial')return dialLabel(key,label);
    if(key==='ch1'||key==='ch2')return `${label} · ${state[key+'On']?'ON':'OFF'}`;
    if(key==='genOn'||key==='psuOn'||key==='negOn')return `${label} · ${state[key]?'ON':'OFF'}`;
    return label;
  }
  state.dmmHold=false;state.dmmRelative=0;
  let result=null, heldScope=null, selected='frequency', entry='', digit=null, hoverKey=null, pressed=null, dragPixels=0, dragged=false, heldDmm=null, relative=0, relativeOn=false, dmmHold=false;
  let dmmBacklight=Boolean(state.dmmBacklight);
  const positions={scope:{position:[28,1,8],target:[28,13.57,7.1]},gen:{position:[-3,-1,7],target:[-3,12.6,5.35]},psu:{position:[-28,-4,10],target:[-28,pf,9]},dmm:{position:[33,-22,28],target:[33,-17.6,3]},board:{position:[-5,-20,40],target:[-5,-12.4,4]}};
  function screen(name,position,w,h,top=false,physical=false){
    const width=physical?(name==='dmm'?768:640):1024;
    const height=512;
    const canvas=document.createElement('canvas');
    canvas.width=width*2;
    canvas.height=height*2;
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    texture.generateMipmaps=true;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    mesh.position.copy(physical?position:new THREE.Vector3(...worldPoint(name,position)));
    // The handheld multimeter lies face-up: its LCD is horizontal, not a vertical wall.
    if(physical&&name==='dmm'){mesh.rotation.set(0,0,stationAngle(name));}
    else {mesh.rotation.order='ZYX';mesh.rotation.x=Math.PI/2;mesh.rotation.z=stationAngle(name);}
    mesh.name='live display '+name;scene.add(mesh);
    displays[name]={ctx,texture,mesh};
  }
  for(const [name,{lcd}] of Object.entries(instruments))screen(name,lcd.position,lcd.width,lcd.height,name!=='dmm',true);
  if(course.id!=='01')screen('psu',[-28.2,pf-.19,10.95],11,4.2);
  if(course.dual&&course.mode!=='case')screen('negPsu',[-28.2,pf-.19,10.95],11,4.2);
  function add(key,label,x,y,z,w,h,kind='button',top=false,override,physical=null){
    // Only the handheld multimeter lies flat, so only its controls keep a horizontal
    // pick plane. Upright instruments (scope / generator / PSU) get a pick plane that
    // is parallel to their front panel — a horizontal plane there projects to a 2–6 px
    // sliver and made buttons / knobs impossible to click.
    const station=override ?? (top ? (key.startsWith('dmm')?'dmm':'board') : x<-20?'psu':x<12?'gen':'scope');
    const flat=top&&station==='dmm';
    // A small invisible margin so the visible rim of a button or knob stays clickable.
    const pad=physical?(kind==='dial'?.12:.09):0;
    const mesh=controlPicker(w+pad*2,h+pad*2);
    mesh.position.copy(physical?physical.position:new THREE.Vector3(...worldPoint(station,[x,y,z])));mesh.rotation.order='ZYX';if(!flat)mesh.rotation.x=Math.PI/2;mesh.rotation.z=stationAngle(station);
    mesh.userData.deviceKey=key;mesh.name='hit '+key;scene.add(mesh);targets.push(mesh);
    const item={key,label:kind==='dial'||['ch1','ch2','genOn','psuOn','negOn'].includes(key)?()=>controlLabel(key,label,kind):label,mesh,kind,top,physical,flat,visuals:physical?.visuals??[]};controls.set(key,item);return item;
  }
  const instrumentControls={
    scale1:['CH1 垂直档位','dial'],scale2:['CH2 垂直档位','dial'],timebase:['时基','dial'],
    ch1:['CH1 开关'],ch2:['CH2 开关'],auto:['自动设置'],run:['运行／停止'],
    single:['单次采集'],force:['强制触发'],pos1:['CH1 垂直位置','dial'],pos2:['CH2 垂直位置','dial'],
    frequency:['调节当前参数','dial'],genOn:['主输出开关'],genFreq:['选择频率'],vpp:['选择幅度'],
    waveform:['切换波形'],genEnter:['确认输入'],genLeft:['选择左侧数位'],genRight:['选择右侧数位'],
    genUnit:['确认 Hz／Vpp'],genKiloRms:['以 kHz 或 Vrms 确认'],genMegaDbm:['以 MHz 确认频率'],
    dmmMode:['万用表量程','dial'],dmmHold:['保持读数'],dmmPower:['万用表电源'],dmmBacklight:['万用表背光']
  };
  for(const [station,instrument] of Object.entries(instruments)){
    for(const [key,physical] of instrument.controls){
      const [label,kind='button']=instrumentControls[key]??['输入 '+key.slice(5)];
      add(key,label,0,0,0,physical.width,physical.height,kind,true,station,physical);
    }
  }
  if(course.id!=='01'){
    add('voltage','正电源电压',-27.08,pf-.78,6.54,2.3,2.3,'dial');
    add('psuOn','正电源输出',-23.7,pf-.24,6.45,1.75,1);
  }
  if(course.dual&&course.mode!=='case'){
    add('negativeVoltage','负电源电压',-27.08,pf-.78,6.54,2.3,2.3,'dial',false,'negPsu');
    add('negOn','负电源输出',-23.7,pf-.24,6.45,1.75,1,'button',false,'negPsu');
  }

  for(const item of extraControls){item.mesh.userData.deviceKey=item.key;controls.set(item.key,item);targets.push(item.mesh);}
  const controlModels=new Map();
  controlSource.traverse(o=>{
    const key=o.userData.gameKey;
    if(controls.has(key)&&!controlModels.has(key))controlModels.set(key,o);
  });
  for(const key of ['voltage','psuOn','negativeVoltage','negOn']){
    const model=controlModels.get(key);
    if(model)controls.get(key).visuals=controlVisuals([model]);
  }
  const groupFor=key=>controlModels.get(key);
  const groupOrigins=new WeakMap();
  function rotate(){for(const [key,item] of controls){const g=groupFor(key);if(!g)continue;if(!item.top && !item.physical && g.rotation.order!=='ZYX')g.rotation.reorder('ZYX');if(!groupOrigins.has(g))groupOrigins.set(g,g.position.clone());const origin=groupOrigins.get(g);if(key==='rc'||key==='load'){const arr=choices[key],i=Math.max(0,arr.indexOf(state[key]));g.position.x=origin.x+(i===0?0:.71);g.position.y=origin.y+(key==='load'&&i===2?.85:0);continue;}if(key==='rsOpen'){g.position.y=origin.y+(state.rsOpen?.85:0);continue;}if(item.kind!=='dial')continue;if(key==='dmmMode'){const angle=dmmAngle(state.dmmIndex);const moving=g.children.filter(c=>!/底部垫圈/.test(c.name));if(moving.length){for(const part of moving)part.rotation.y=angle;}else g.rotation.y=angle;continue;}let v=state[key], a=0;if(key==='frequency'){const q=selected;const [lo,hi]=limits[q];a=-2.2+4.4*(Number(state[q])-lo)/(hi-lo);}else if(choices[key]){const arr=choices[key];a=-2.2+4.4*Math.max(0,arr.indexOf(v))/Math.max(1,arr.length-1);}else if(limits[key]){const [lo,hi]=limits[key];a=-2.2+4.4*(Number(v)-lo)/(hi-lo);}else if(key==='pos1'||key==='pos2')a=(state[key]||0)*.3;g.rotation[key==='dmmMode'?'y':item.top||item.physical?'z':'y']=a;}}
  function autoScope(){const s=result?.scope;for(const ch of [1,2]){const values=s?.['ch'+ch];if(!values?.length)continue;let min=Math.min(...values),max=Math.max(...values),needed=Math.max((max-min)/6,.001);const a=choices['scale'+ch];state['scale'+ch]=a.find(v=>v>=needed)||a[a.length-1];state['pos'+ch]=-(max+min)/2/state['scale'+ch];}const ideal=2/(Math.max(1,s?.frequency||state.frequency)*10);state.timebase=choices.timebase.reduce((a,b)=>Math.abs(Math.log(b/ideal))<Math.abs(Math.log(a/ideal))?b:a);state.scopeRunning=true;}
  function notify(key){state.dmmHold=dmmHold;state.dmmRelative=relative;state.dmmRelativeOn=relativeOn;state.dmmBacklight=dmmBacklight;rotate();if(onChange)onChange(state,key);else update(result);}
  function setParameter(key,value){
    const [lo,hi]=limits[key];
    state[key]=Math.max(lo,Math.min(hi,Math.round(value*1e6)/1e6));
  }
  function change(key,dir){
    const extra=controls.get(key)?.execute;
    if(extra){extra(dir);return;}
    if(key==='frequency'){
      const step=digit===null?limits[selected][2]:10**digit;
      entry='';
      setParameter(selected,Number(state[selected])+step*dir);
      notify(key);return;
    }
    if(key==='dmmMode'){
      const next=THREE.MathUtils.clamp((state.dmmIndex??DMM_DEFAULT)+Math.sign(dir||1),0,DMM_DIAL.length-1);
      state.dmmIndex=next;syncDmm();
    }else if(key==='pos1'||key==='pos2'){
      state[key]=Math.max(-3,Math.min(3,(state[key]||0)+dir*.25));
    }else if(choices[key]){
      const values=choices[key],index=values.indexOf(state[key]);
      state[key]=values[Math.max(0,Math.min(values.length-1,(index<0?0:index)+dir))];
    }else if(limits[key]){
      setParameter(key,Number(state[key])+limits[key][2]*dir);
    }else return;
    notify(key);
  }
  function commitGenerator(multiplier=1){
    if(entry && Number.isFinite(Number(entry)))setParameter(selected,Number(entry)*multiplier);
    entry='';
    digit=null;
  }
  function action(key){
    const extra=controls.get(key)?.execute;
    if(extra){extra(1);return;}
    if(key==='ch1'||key==='ch2'){
      const channel=key+'On';state[channel]=!state[channel];
    }else if(['run','single','force'].includes(key)){
      if(key==='run')state.scopeRunning=!state.scopeRunning;
      else {
        if(key==='single')state.scopeRunning=false;
        heldScope=result?.scope||heldScope;
      }
    }else if(key==='auto'){
      autoScope();
    }else if(key==='waveform'){
      state.waveform=waveforms[(waveforms.indexOf(state.waveform)+1)%waveforms.length];
    }else if(key==='genFreq'||key==='vpp'){
      selected=key==='vpp'?'vpp':'frequency';entry='';digit=null;
    }else if(key.startsWith('digit')){
      const character=key.slice(5);
      if(character==='-')entry=entry.startsWith('-')?entry.slice(1):'-'+entry;
      else if((character!=='.'||!entry.includes('.'))&&entry.length<9)entry+=character;
    }else if(key==='genEnter'||key==='genUnit'){
      commitGenerator();
    }else if(key==='genKiloRms'||key==='genMegaDbm'){
      // The solver generates bipolar peak-to-peak waveforms. Convert the entered RMS of the selected shape.
      const rmsFactor={sine:2*Math.SQRT2,square:2,ramp:2*Math.sqrt(3),pulse:2};
      if(selected==='vpp'&&key==='genKiloRms')commitGenerator(rmsFactor[state.waveform]??rmsFactor.sine);
      else if(selected==='frequency')commitGenerator(key==='genKiloRms'?1000:1000000);
      else return;
    }else if(key==='genLeft'||key==='genRight'){
      if(entry)commitGenerator();
      const maxDigit=Math.max(0,Math.floor(Math.log10(state[selected])));
      digit=THREE.MathUtils.clamp((digit??0)+(key==='genLeft'?1:-1),selected==='frequency'?-1:-3,maxDigit);
    }else if(key==='dmmHold'){
      dmmHold=!dmmHold;heldDmm=dmmHold?result?.dmm:null;
    }else if(key==='dmmRel'){
      relativeOn=!relativeOn;relative=relativeOn&&Number.isFinite(result?.dmm)?result.dmm:0;
    }else if(key==='dmmPower'){
      if(state.dmmMode==='OFF')syncDmm(true);
      else state.dmmMode='OFF';
    }else if(key==='dmmBacklight'){
      dmmBacklight=!dmmBacklight;
    }else if(key==='negOn'||key==='psuOn'||key==='genOn'||key==='rsOpen'){
      state[key]=!state[key];
    }else return;
    notify(key);
  }
  function keyOf(target){if(target?.key && controls.has(target.key))return target.key;let o=target;while(o){if(o.userData?.deviceKey)return o.userData.deviceKey;o=o.parent;}return null;}
  const highlightedMaterials=new Map();
  function highlight(key,level){
    const item=controls.get(key);
    if(!item)return;
    const style=highlightStyles[level];
    let entries=highlightedMaterials.get(item);
    if(!entries){
      if(!style)return;
      entries=item.visuals.map(mesh=>{
        const source=mesh.material;
        const originals=Array.isArray(source)?source:[source];
        const materials=originals.map(original=>({
          clone:original.clone(),color:original.color?.clone(),
          emissive:original.emissive?.clone(),intensity:original.emissiveIntensity
        }));
        const replacement=Array.isArray(source)?materials.map(entry=>entry.clone):materials[0].clone;
        return {mesh,source,replacement,materials};
      });
      highlightedMaterials.set(item,entries);
    }
    for(const {mesh,source,replacement,materials} of entries){
      for(const {clone,color,emissive,intensity} of materials){
        if(color){
          clone.color.copy(color);
          if(style)clone.color.lerp(style.color,style.mix);
        }
        if(emissive){
          clone.emissive.copy(style?.emissive??emissive);
          clone.emissiveIntensity=style?.intensity??intensity;
        }
      }
      mesh.material=style?replacement:source;
    }
    redraw?.();
  }
  function disposeHighlights(){
    for(const [item,entries] of highlightedMaterials){
      highlight(item.key,0);
      for(const {materials} of entries)for(const {clone} of materials)clone.dispose();
    }
    highlightedMaterials.clear();
  }
  function hover(target){
    const key=typeof target==='string'?target:keyOf(target);
    if(key!==hoverKey){
      if(!pressed){highlight(hoverKey,0);highlight(key,'hover');}
      hoverKey=key;
    }
    return controls.get(key)||null;
  }
  function press(target){
    const key=typeof target==='string'?target:keyOf(target);
    if(!controls.has(key))return false;
    if(hoverKey!==key)highlight(hoverKey,0);
    pressed=key;dragPixels=0;dragged=false;
    highlight(key,'active');
    return true;
  }
  function drag(target,dx,dy){let k=pressed||(typeof target==='string'?target:keyOf(target));let item=controls.get(k);if(!item||item.kind!=='dial')return false;dragPixels+=(Number(dx)||0)-(Number(dy)||0);while(Math.abs(dragPixels)>=12){dragged=true;let d=Math.sign(dragPixels);change(k,d);dragPixels-=d*12;}return true;}
  function release(target){
    const key=pressed||(typeof target==='string'?target:keyOf(target));
    const item=controls.get(key);
    if(!item)return false;
    if(item.kind==='button')action(key);
    else if(!dragged&&['rc','load'].includes(key)){
      const values=choices[key];state[key]=values[(values.indexOf(state[key])+1)%values.length];notify(key);
    }else if(!dragged)change(key,1);
    cancel();
    return true;
  }
  function step(target,direction){let k=typeof target==='string'?target:keyOf(target);if(!controls.has(k))return false;if(controls.get(k).kind==='dial')change(k,Math.sign(direction)||1);else action(k);return true;}
  function cancel(){
    if(pressed){
      if(pressed!==hoverKey)highlight(pressed,0);
      highlight(hoverKey,'hover');
    }
    pressed=null;dragPixels=0;dragged=false;
  }
  function update(r){result=r||result||{};if(state.scopeRunning&&result.scope)heldScope=result.scope;draw();rotate();}
  function setForGuide(key,value){
    if(limits[key])setParameter(key,value);
    else if(key==='dmmMode'){
      const alias={V:'dc20v',mV:'dc200mv',OHM:'ohm20k',DIODE:'diode',ACV:'ac20v',A:'dc20a',CONT:'cont'};
      const idx=typeof value==='number'?value:dmmById[alias[value]??value];
      if(idx===undefined)return false;
      state.dmmIndex=THREE.MathUtils.clamp(idx,0,DMM_DIAL.length-1);
      syncDmm(true);
    }
    else if(choices[key]?.includes(value)||['waveform','ch1On','ch2On','scopeRunning','genOn','psuOn'].includes(key))state[key]=value;
    else if(key==='dmmHold'){dmmHold=Boolean(value);heldDmm=dmmHold?result?.dmm:null;}
    else if(key==='dmmBacklight')dmmBacklight=Boolean(value);
    else if(key==='dmmRelativeOn'){relativeOn=Boolean(value);relative=relativeOn&&Number.isFinite(result?.dmm)?result.dmm:0;}
    else if(key==='meterRange'){
      let guard=0;
      while(Number(state.meterRange)!==Number(value)&&guard++<18){
        change('meterRange',Math.sign(Number(value)-Number(state.meterRange)));
      }
      if(Number(state.meterRange)!==Number(value))return false;
    }
    else return false;
    if(key==='frequency'||key==='vpp'){selected=key;entry='';digit=null;}
    notify(key);
    return true;
  }
  function restoreGuide(saved){
    ({selected,entry,digit,heldDmm,relative,relativeOn,dmmHold,heldScope}=saved);
    cancel();
  }
  const drawKeys={};
  const dirtyDisplays=new Set();
  function textOn(c,t,x,y,size,color='#c4f3d6'){c.fillStyle=color;c.font=`${size}px Consolas, monospace`;c.fillText(t,x,y);}
  function displayKey(name){
    const fault=result?.fault||'';
    if(name==='psu')return `${state.psuOn}|${Number(state.voltage).toFixed(2)}|${!!result?.powered}|${fault}`;
    if(name==='negPsu')return `${state.negOn}|${Number(state.negativeVoltage).toFixed(2)}|${!!result?.negativePowered}|${fault}`;
    if(name==='gen')return `${state.waveform}|${state.genOn}|${selected}|${entry}|${digit}|${Number(state.frequency).toFixed(1)}|${Number(state.vpp).toFixed(3)}`;
    if(name==='dmm'){
      const raw=dmmHold?heldDmm:result?.dmm;
      return `${state.dmmIndex}|${state.dmmMode}|${dmmHold}|${relativeOn}|${relative}|${dmmBacklight}|${raw==null?'null':typeof raw==='number'?(Number.isFinite(raw)?raw.toFixed(5):'nan'):String(raw)}`;
    }
    if(name==='scope'){
      const reading=state.scopeRunning?result?.scope:heldScope;
      const sample=a=>{
        if(!a||!a.length)return '-';
        let hash=2166136261;
        for(let i=0;i<a.length;i++){hash^=(Math.round(a[i]*1e4)|0);hash=Math.imul(hash,16777619);}
        return `${a.length}:${hash>>>0}`;
      };
      return `${state.ch1On}|${state.ch2On}|${state.scale1}|${state.scale2}|${state.pos1??0}|${state.pos2??0}|${state.timebase}|${state.scopeRunning}|${fault}|${reading?.vpp1??''}|${reading?.vpp2??''}|${reading?.frequency??''}|${sample(reading?.ch1)}|${sample(reading?.ch2)}`;
    }
    return '';
  }
  function markDisplays(){
    for(const name of Object.keys(displays)){
      const key=displayKey(name);
      if(drawKeys[name]!==key){drawKeys[name]=key;dirtyDisplays.add(name);}
    }
    if(dirtyDisplays.size)redraw?.();
  }
  function drawDisplay(name){
    const display=displays[name];
    if(!display)return;
    const c=display.ctx;
    if(name==='psu'||name==='negPsu'){
      const on=name==='psu'?state.psuOn:state.negOn;
      const voltage=name==='psu'?state.voltage:-state.negativeVoltage;
      const connected=name==='psu'?result?.powered:result?.negativePowered;
      c.fillStyle='#061912';c.fillRect(0,0,1024,512);
      textOn(c,on?voltage.toFixed(2)+' V':name==='negPsu'?'− OUTPUT OFF':'OUTPUT OFF',60,205,85);
      textOn(c,on?(connected?'CV  CONNECTED':'OUTPUT ON / OPEN'):'STANDBY',60,390,38,result?.fault?'#ff776b':'#80d9ab');
    }else if(name==='gen'){
      drawGenerator(c,state,{selected,entry,digit});
    }else if(name==='dmm'){
      c.fillStyle=dmmBacklight?'#dcf2b7':'#a7b99a';c.fillRect(0,0,1024,512);
      const pos=DMM_DIAL[state.dmmIndex]??DMM_DIAL[DMM_DEFAULT];
      const raw=dmmHold?heldDmm:result?.dmm;
      const active=state.dmmMode!=='OFF';
      const over=typeof raw==='number'&&Number.isFinite(raw)&&Math.abs(raw-relative)>pos.range*1.02;
      let shown='',unit='';
      if(active){
        if(raw==null||(typeof raw==='number'&&!Number.isFinite(raw)))shown='----';
        else if(typeof raw==='string')shown=raw;
        else if(pos.mode==='V'){
          const value=(raw-relative)*(pos.range===.2?1000:1);
          shown=Math.abs(raw-relative)>pos.range*1.02?'OL':value.toFixed(pos.digits??3);
          unit=pos.range===.2?'mV':'V';
        }else if(pos.mode==='ACV'){
          shown=over?'OL':'0.000';unit='V';
        }else if(pos.mode==='OHM'){
          const value=Math.abs(raw-relative);
          shown=value>pos.range*1.02?'OL':(value*(pos.scale??1)).toFixed(pos.digits??2);
          unit=pos.unit??'Ω';
        }else if(pos.mode==='DIODE'){
          const value=raw-relative;
          shown=value>3||value<-.1?'OL':value.toFixed(3);unit=value>3||value<-.1?'':'V';
        }else if(pos.mode==='CONT'){
          shown=Math.abs(raw)<.01?'0.0':'OL';
        }else if(pos.mode==='A'||pos.mode==='ACA'){
          shown=over?'OL':'0.000';unit='A';
        }else shown='----';
      }
      const fn=active?(pos.mode==='V'?'DC '+pos.label:pos.mode==='OHM'?'Ω '+pos.label:pos.mode==='A'?'DC '+pos.label:pos.mode==='ACA'?'AC '+pos.label:pos.mode==='NS'||pos.mode==='HFE'||pos.mode==='FREQ'||pos.mode==='CAP'?pos.label:pos.mode==='DIODE'?'DIODE':pos.mode==='CONT'?'CONT':'AC '+pos.label):'OFF';
      textOn(c,shown,42,325,shown.length>5?108:130,'#23372b');
      if(unit)textOn(c,unit,42+Math.min(420,shown.length*72),315,50,'#23372b');
      c.textAlign='right';
      textOn(c,fn,730,100,46,'#23372b');
      c.textAlign='left';
      if(dmmHold)textOn(c,'HOLD',42,74,36,'#23372b');
      if(relativeOn)textOn(c,'REL',205,74,36,'#23372b');
    }else if(name==='scope'){
      drawScope(c,state,state.scopeRunning?result?.scope:heldScope,course,result?.fault);
    }
    display.texture.needsUpdate=true;
  }
  // Multiple state changes in one animation frame only repaint each dirty
  // display once; the main render loop calls flush() right before drawing.
  function flush(){
    if(!dirtyDisplays.size)return false;
    for(const name of dirtyDisplays)drawDisplay(name);
    dirtyDisplays.clear();
    return true;
  }
  function update(r){result=r||result||{};if(state.scopeRunning&&result.scope)heldScope=result.scope;rotate();markDisplays();}
  update();
  return {targets,hit:target=>{const k=keyOf(target);return controls.get(k)||null;},hover,press,drag,release,step,cancel,update,flush,focus:positions,controls,disposeHighlights,
    scopeReading:()=>state.scopeRunning?result?.scope:heldScope,
    setForGuide,restoreGuide,snapshotGuide:()=>({selected,entry,digit,heldDmm,relative,relativeOn,dmmHold,heldScope}),
    dispose(){disposeHighlights();for(const d of Object.values(displays)){scene.remove(d.mesh);d.texture.dispose();d.mesh.geometry.dispose();d.mesh.material.dispose();}for(const t of targets){scene.remove(t);t.geometry.dispose();t.material.dispose();}}};
}
