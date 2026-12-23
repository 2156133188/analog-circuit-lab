import * as THREE from 'three';
import {worldPoint,stationAngle} from './layout.js';
import {drawGenerator,drawScope,waveforms} from './instruments.js';

// Coordinates are the centimetre, Z-up coordinates of build_bench.py.
export function createDevices({scene, state, course, extraControls, instruments, controlSource=scene, onChange}) {
  const pf=8.79;
  const targets=[], controls=new Map(), displays={};
  const limits={voltage:[0,15,.5],negativeVoltage:[0,15,.5],frequency:[100,course.id==='01'?50000:5000,100],vpp:[.001,course.id==='02'?1:10,.01],rb:[10000,1000000,5000]};
  const choices={scale1:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],scale2:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],timebase:[.000002,.000005,.00001,.00002,.00005,.0001,.0002,.0005,.001,.002,.005,.01],rc:[1200,2400],load:[2400,5100,1e9],dmmMode:course.id==='01'?['OFF','V','mV','DIODE']:course.id==='09'?['OFF','V','mV','OHM']:['OFF','V','mV']};
  Object.assign(state,{scale1:state.scale1??.01,scale2:state.scale2??.5,timebase:state.timebase??.0002,dmmMode:state.dmmMode??'V',dmmBacklight:state.dmmBacklight??false,ch1On:state.ch1On??true,ch2On:state.ch2On??true,scopeRunning:state.scopeRunning??true});
  state.dmmHold=false;state.dmmRelative=0;
  let result=null, heldScope=null, selected='frequency', entry='', digit=null, hoverKey=null, pressed=null, dragPixels=0, dragged=false, heldDmm=null, relative=0, relativeOn=false, dmmHold=false;
  let dmmPreviousMode='V';
  let dmmBacklight=Boolean(state.dmmBacklight);
  const positions={scope:{position:[28,1,8],target:[28,13.57,7.1]},gen:{position:[-3,-1,7],target:[-3,12.6,5.35]},psu:{position:[-28,-4,10],target:[-28,pf,9]},dmm:{position:[33,-22,28],target:[33,-17.6,3]},board:{position:[-5,-20,40],target:[-5,-12.4,4]}};
  function screen(name,position,w,h,top=false,physical=false){
    const canvas=document.createElement('canvas');canvas.width=physical?(name==='dmm'?768:640):1024;canvas.height=physical?512:512;
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    mesh.position.copy(physical?position:new THREE.Vector3(...worldPoint(name,position)));mesh.rotation.order='ZYX';if(!top)mesh.rotation.x=Math.PI/2;mesh.rotation.z=stationAngle(name);mesh.name='live display '+name;scene.add(mesh);
    displays[name]={canvas,ctx:canvas.getContext('2d'),texture,mesh};
  }
  for(const [name,{lcd}] of Object.entries(instruments))screen(name,lcd.position,lcd.width,lcd.height,name!=='dmm',true);
  if(course.id!=='01')screen('psu',[-28.2,pf-.19,10.95],11,4.2);
  if(course.dual)screen('negPsu',[-28.2,pf-.19,10.95],11,4.2);
  function add(key,label,x,y,z,w,h,kind='button',top=false,override,physical=null){
    const geometry=new THREE.PlaneGeometry(w,h);
    const material=new THREE.MeshBasicMaterial({color:0x9cf4e0,transparent:true,opacity:0,visible:false,depthWrite:false,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);
    const station=override ?? (top ? (key.startsWith('dmm')?'dmm':'board') : x<-20?'psu':x<12?'gen':'scope');
    mesh.position.copy(physical?physical.position:new THREE.Vector3(...worldPoint(station,[x,y,z])));mesh.rotation.order='ZYX';if(!top)mesh.rotation.x=Math.PI/2;mesh.rotation.z=stationAngle(station);
    mesh.userData.deviceKey=key;mesh.name='hit '+key;scene.add(mesh);targets.push(mesh);
    const item={key,label,mesh,kind,top,physical};controls.set(key,item);return item;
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
      add(key,label,0,0,0,physical.width,physical.height,kind,station!=='dmm',station,physical);
    }
  }
  if(course.id!=='01'){
    add('voltage','正电源电压',-27.08,pf-.78,6.54,2.3,2.3,'dial');
    add('psuOn','正电源输出',-23.7,pf-.24,6.45,1.75,1);
  }
  if(course.dual){
    add('negativeVoltage','负电源电压',-27.08,pf-.78,6.54,2.3,2.3,'dial',false,'negPsu');
    add('negOn','负电源输出',-23.7,pf-.24,6.45,1.75,1,'button',false,'negPsu');
  }

  for(const item of extraControls){item.mesh.userData.deviceKey=item.key;controls.set(item.key,item);targets.push(item.mesh);}
  const controlModels=new Map();
  controlSource.traverse(o=>{
    const key=o.userData.gameKey;
    if(controls.has(key)&&!controlModels.has(key))controlModels.set(key,o);
  });
  const groupFor=key=>controlModels.get(key);
  const groupOrigins=new WeakMap();
  function rotate(){for(const [key,item] of controls){const g=groupFor(key);if(!g)continue;if(!item.top && !item.physical && g.rotation.order!=='ZYX')g.rotation.reorder('ZYX');if(!groupOrigins.has(g))groupOrigins.set(g,g.position.clone());const origin=groupOrigins.get(g);if(key==='rc'||key==='load'){const arr=choices[key],i=Math.max(0,arr.indexOf(state[key]));g.position.x=origin.x+(i===0?0:.71);g.position.y=origin.y+(key==='load'&&i===2?.85:0);continue;}if(key==='rsOpen'){g.position.y=origin.y+(state.rsOpen?.85:0);continue;}if(item.kind!=='dial')continue;let v=state[key], a=0;if(key==='frequency'){const q=selected;const [lo,hi]=limits[q];a=-2.2+4.4*(Number(state[q])-lo)/(hi-lo);}else if(choices[key]){const arr=choices[key];a=-2.2+4.4*Math.max(0,arr.indexOf(v))/Math.max(1,arr.length-1);}else if(limits[key]){const [lo,hi]=limits[key];a=-2.2+4.4*(Number(v)-lo)/(hi-lo);}else if(key==='pos1'||key==='pos2')a=(state[key]||0)*.3;g.rotation[key==='dmmMode'?'y':item.top||item.physical?'z':'y']=a;}}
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
    if(key==='pos1'||key==='pos2'){
      state[key]=Math.max(-3,Math.min(3,(state[key]||0)+dir*.25));
    }else if(choices[key]){
      const values=choices[key],index=values.indexOf(state[key]);
      state[key]=values[Math.max(0,Math.min(values.length-1,(index<0?0:index)+dir))];
      if(key==='dmmMode'&&state.dmmMode!=='OFF')dmmPreviousMode=state.dmmMode;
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
      if(state.dmmMode==='OFF')state.dmmMode=dmmPreviousMode;
      else {dmmPreviousMode=state.dmmMode;state.dmmMode='OFF';}
    }else if(key==='dmmBacklight'){
      dmmBacklight=!dmmBacklight;
    }else if(key==='negOn'||key==='psuOn'||key==='genOn'||key==='rsOpen'){
      state[key]=!state[key];
    }else return;
    notify(key);
  }
  function keyOf(target){if(target?.key && controls.has(target.key))return target.key;let o=target;while(o){if(o.userData?.deviceKey)return o.userData.deviceKey;o=o.parent;}return null;}
  function highlight(key,opacity){
    const material=controls.get(key)?.mesh.material;
    if(material){material.opacity=opacity;material.visible=opacity>0;}
  }
  function hover(target){
    const key=typeof target==='string'?target:keyOf(target);
    if(key!==hoverKey){highlight(hoverKey,0);hoverKey=key;highlight(key,.15);}
    return controls.get(key)||null;
  }
  function press(target){const k=typeof target==='string'?target:keyOf(target);if(!controls.has(k))return false;pressed=k;dragPixels=0;dragged=false;highlight(k,.35);return true;}
  function drag(target,dx,dy){let k=pressed||(typeof target==='string'?target:keyOf(target));let item=controls.get(k);if(!item||item.kind!=='dial')return false;dragPixels+=(Number(dx)||0)-(Number(dy)||0);while(Math.abs(dragPixels)>=12){dragged=true;let d=Math.sign(dragPixels);change(k,d);dragPixels-=d*12;}return true;}
  function release(target){const k=pressed||(typeof target==='string'?target:keyOf(target));const item=controls.get(k);if(!item)return false;highlight(k,k===hoverKey?.15:0);if(item.kind==='button')action(k);else if(!dragged&&['rc','load'].includes(k)){const values=choices[k];state[k]=values[(values.indexOf(state[k])+1)%values.length];notify(k);}else if(!dragged)change(k,1);pressed=null;return true;}
  function step(target,direction){let k=typeof target==='string'?target:keyOf(target);if(!controls.has(k))return false;if(controls.get(k).kind==='dial')change(k,Math.sign(direction)||1);else action(k);return true;}
  function cancel(){if(pressed&&controls.has(pressed))highlight(pressed,pressed===hoverKey?.15:0);pressed=null;dragPixels=0;dragged=false;}
  function update(r){result=r||result||{};if(state.scopeRunning&&result.scope)heldScope=result.scope;draw();rotate();}
  function setForGuide(key,value){
    if(limits[key])setParameter(key,value);
    else if(choices[key]?.includes(value)||['waveform','ch1On','ch2On','scopeRunning','genOn','psuOn'].includes(key))state[key]=value;
    else if(key==='dmmHold'){dmmHold=Boolean(value);heldDmm=dmmHold?result?.dmm:null;}
    else if(key==='dmmBacklight')dmmBacklight=Boolean(value);
    else if(key==='dmmRelativeOn'){relativeOn=Boolean(value);relative=relativeOn&&Number.isFinite(result?.dmm)?result.dmm:0;}
    else return false;
    if(key==='frequency'||key==='vpp'){selected=key;entry='';digit=null;}
    if(key==='dmmMode'&&state.dmmMode!=='OFF')dmmPreviousMode=state.dmmMode;
    notify(key);
    return true;
  }
  function restoreGuide(saved){
    ({selected,entry,digit,heldDmm,relative,relativeOn,dmmHold,heldScope}=saved);
    cancel();
  }
  function draw(){
    function text(c,t,x,y,size,color='#c4f3d6'){c.fillStyle=color;c.font=`${size}px Consolas, monospace`;c.fillText(t,x,y);}
    for(const [name,on,voltage,connected] of [['psu',state.psuOn,state.voltage,result?.powered],['negPsu',state.negOn,-state.negativeVoltage,result?.negativePowered]]){
      const display=displays[name];if(!display)continue;
      const c=display.ctx;c.fillStyle='#061912';c.fillRect(0,0,1024,512);
      text(c,on?voltage.toFixed(2)+' V':name==='negPsu'?'− OUTPUT OFF':'OUTPUT OFF',60,205,85);
      text(c,on?(connected?'CV  CONNECTED':'OUTPUT ON / OPEN'):'STANDBY',60,390,38,result?.fault?'#ff776b':'#80d9ab');
    }
    drawGenerator(displays.gen.ctx,state,{selected,entry,digit});
    const c=displays.dmm.ctx;c.fillStyle=dmmBacklight?'#dcf2b7':'#a7b99a';c.fillRect(0,0,1024,512);let d=dmmHold?heldDmm:result?.dmm;let active=state.dmmMode!=='OFF';let factor=state.dmmMode==='mV'?1000:1;text(c,active?(d==null?'----':typeof d==='string'?d:((d-relative)*factor).toFixed(state.dmmMode==='OHM'?1:3)):'',65,320,150,'#23372b');text(c,active?(state.dmmMode==='DIODE'?'DIODE':state.dmmMode==='OHM'?'Ω':'DC '+state.dmmMode):'OFF',700,110,52,'#23372b');if(dmmHold)text(c,'HOLD',65,95,45,'#23372b');if(relativeOn)text(c,'REL',270,95,45,'#23372b');
    drawScope(displays.scope.ctx,state,state.scopeRunning?result?.scope:heldScope,course,result?.fault);
    for(const d of Object.values(displays))d.texture.needsUpdate=true;
  }
  update();
  return {targets,hit:target=>{const k=keyOf(target);return controls.get(k)||null;},hover,press,drag,release,step,cancel,update,focus:positions,controls,
    setForGuide,restoreGuide,snapshotGuide:()=>({selected,entry,digit,heldDmm,relative,relativeOn,dmmHold,heldScope}),
    dispose(){for(const d of Object.values(displays)){scene.remove(d.mesh);d.texture.dispose();d.mesh.geometry.dispose();d.mesh.material.dispose();}for(const t of targets){scene.remove(t);t.geometry.dispose();t.material.dispose();}}};
}
