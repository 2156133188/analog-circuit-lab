import * as THREE from 'three';
import {worldPoint,stationAngle} from './layout.js';
import {createScopePanel} from './scope-panel.js';
import {createGeneratorPanel} from './generator-panel.js';
import {createPanelTraining,seedPractice} from './panel-training.js';
import {drawGenerator,drawScope} from './instruments.js';
import {DMM_RED_SOCKETS,DMM_VOLTAGE_SOCKET,dmmHasVoltageSocket} from './real-case-circuit.js';
import {METER_RANGES} from './compare/schema.js?v=ui-29';

// Bounded teaching model of repeatability, independent of the circuit solution.
// Only sample on acquisition. LCD drawing and report reads must agree.
const variation=()=>2*Math.random()-1;
const scopeGains=()=>({voltage:1+.002*variation(),time:1/(1+.00075*variation())});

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
const DMM_ALIASES={V:'dc20v',mV:'dc200mv',OHM:'ohm20k',DIODE:'diode',ACV:'ac20v',A:'dc20a',CONT:'cont'};
// VC9806+ panel_print angles (degrees, right=0, CCW positive). DIODE and
// CONT sit under a shared symbol. The GLB's small triangle starts at -45°.
const DMM_MARKS=[
  110,82,68,52,38,                 // 20 kΩ … 200 MΩ
  29,22,15,7,-9,                  // DC voltage
  -23,-32,-41,-50,-59,            // AC voltage
  -70,-79,-87,-104,-115,          // nS, AC current
  -126,-138,-150,-162,-171,       // DC current
  -182,-199,-209,-218,-220,       // hFE, Hz, F, diode, continuity
  -224,-236                       // 200 Ω, 2 kΩ
];
const dmmAngle=index=>THREE.MathUtils.degToRad((DMM_MARKS[index]??DMM_MARKS[DMM_DEFAULT])+45);

const highlightStyles={
  enabled:{color:new THREE.Color(0x64e69c),mix:.46,emissive:new THREE.Color(0x20a467),intensity:.35},
  hover:{color:new THREE.Color(0x38bdf8),mix:.24,emissive:new THREE.Color(0x0ea5e9),intensity:.30},
  active:{color:new THREE.Color(0x22d3ee),mix:.38,emissive:new THREE.Color(0x167f9f),intensity:.55}
};
const buttonRestPositions=new WeakMap();

function createMechanicalFeedback(controls,redraw){
  const dwellMs=80, returnMs=95, repeatedDownMs=32;
  const buttons=new Map(), moving=new Set();
  let frame=null;
  for(const [key,item] of controls){
    const motion=item.motion??item.physical?.motion;
    if(item.kind!=='button'||!motion?.parts.length)continue;
    const parts=motion.parts.map(part=>{
      const parent=part.parent;
      if(!buttonRestPositions.has(part))buttonRestPositions.set(part,part.position.clone());
      const origin=buttonRestPositions.get(part);
      const world=part.getWorldPosition(new THREE.Vector3());
      const offset=parent.worldToLocal(world.addScaledVector(motion.axis,motion.depth)).sub(part.position);
      return {part,origin,offset};
    });
    buttons.set(key,{parts,depth:0,downAt:0,returnAt:null,downFrom:1});
  }
  function pose(button,depth){
    if(button.depth===depth)return false;
    button.depth=depth;
    for(const {part,origin,offset} of button.parts)part.position.copy(origin).addScaledVector(offset,depth);
    return true;
  }
  function schedule(){
    if(frame===null&&moving.size)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=null;
    let changed=false;
    for(const button of moving){
      const down=Math.min(1,Math.max(0,(now-button.downAt)/repeatedDownMs));
      const up=button.returnAt===null?0:Math.min(1,Math.max(0,(now-button.returnAt)/returnMs));
      const depth=(button.downFrom+(1-button.downFrom)*down)*(1-up*up*(3-2*up));
      changed=pose(button,depth)||changed;
      if(up===1||(down===1&&button.returnAt===null))moving.delete(button);
    }
    if(changed)redraw?.();
    schedule();
  }
  function press(key){
    const button=buttons.get(key);
    if(!button)return false;
    if(button.depth>0&&button.returnAt===null)return true;
    button.downAt=performance.now();
    button.downFrom=button.depth>.5?.32:1;
    button.returnAt=null;
    pose(button,button.downFrom);
    if(button.downFrom<1)moving.add(button);
    else moving.delete(button);
    redraw?.();
    schedule();
    return true;
  }
  function release(key){
    const button=buttons.get(key);
    if(!button?.depth||button.returnAt!==null)return false;
    button.returnAt=Math.max(performance.now(),button.downAt+dwellMs);
    moving.add(button);
    schedule();
    return true;
  }
  function pulse(key){
    if(!press(key))return false;
    release(key);
    return true;
  }
  function dispose(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    moving.clear();
    for(const button of buttons.values()){
      pose(button,0);
      button.returnAt=null;
    }
  }
  return {press,release,cancel:release,pulse,dispose};
}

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
    const exact=DMM_DIAL.findIndex(entry=>entry.mode===state.dmmMode&&entry.range===state.dmmRange);
    state.dmmIndex=exact>=0?exact:dmmById[DMM_ALIASES[state.dmmMode]]??DMM_DEFAULT;
  }
  if(!DMM_RED_SOCKETS.includes(state.dmmSocket))state.dmmSocket=DMM_VOLTAGE_SOCKET;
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
    if(key==='frequency'){
      const view=generator.view(),field=view.fields[view.selected];
      return label+' · '+field.value+' '+field.unit;
    }
    if(key==='scopeVariable'){
      const {menu,slots,slot,cursor}=state.scopePanel;
      if(menu==='measureSlot'||menu==='measureList')return '选择测量项目 · F'+(slot+1)+' · '+slots[slot].type;
      if(menu==='cursor'&&cursor.mode!=='Off')return '移动光标 · '+cursor.target;
      return 'VARIABLE · 先选择测量位置或开启光标';
    }
    if(key==='dmmMode')return `${label} · ${DMM_DIAL[state.dmmIndex]?.label??state.dmmMode}`;
    if(key==='voltage'||key==='negativeVoltage')return `${label} · ${Number(state[key]||0).toFixed(2)} V`;
    return label;
  }
  function controlLabel(key,label,kind){
    if(kind==='dial')return dialLabel(key,label);
    if(key==='ch1'||key==='ch2'){
      const active=state.scopePanel.menu==='channel'&&state.scopePanel.channel===Number(key.at(-1));
      return label+' · '+(!state[key+'On']?'开启通道':active?'关闭通道并返回读数':'打开通道菜单');
    }
    if(/^scopeF[1-5]$/.test(key))return scope.softKeyLabel(Number(key.at(-1))-1);
    if(key==='genOn'||key==='psuOn'||key==='negOn')return `${label} · ${state[key]?'ON':'OFF'}`;
    return label;
  }
  state.dmmHold=false;state.dmmRelative=0;
  let result=null, hoverKey=null, pressed=null, dragPixels=0, dragged=false, heldDmm=null, relative=0, relativeOn=false, dmmHold=false;
  const scope=createScopePanel(state,scopeGains);
  const generator=createGeneratorPanel(state);
  const panel=createPanelTraining(state,scope,generator);
  let liveScope,meterVariation=0,dmmVariation=0;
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
    const item={key,label:kind==='dial'||/^scopeF[1-5]$/.test(key)||['ch1','ch2','genOn','psuOn','negOn'].includes(key)?()=>controlLabel(key,label,kind):label,mesh,kind,top,physical,flat,visuals:physical?.visuals??[]};controls.set(key,item);return item;
  }
  const instrumentControls={
    scale1:['CH1 垂直档位','dial'],scale2:['CH2 垂直档位','dial'],timebase:['时基','dial'],
    ch1:['CH1'],ch2:['CH2'],auto:['自动设置'],run:['运行／停止'],
    single:['单次采集'],force:['强制触发'],pos1:['CH1 垂直位置','dial'],pos2:['CH2 垂直位置','dial'],
    scopeMeasure:['测量菜单'],scopeVariable:['多功能旋钮','dial'],scopeCursor:['光标菜单'],
    scopeSaveRecall:['保存／调出'],scopeTrigMenu:['触发菜单'],scopeTrigLevel:['触发电平','dial'],
    scopeHPos:['水平位置','dial'],scopeHMenu:['水平菜单'],
    ...Object.fromEntries([1,2,3,4,5].map(i=>['scopeF'+i,['屏幕菜单键 F'+i]])),
    frequency:['调节当前参数','dial'],genOn:['主输出开关'],genFreq:['选择频率'],vpp:['选择幅度'],
    waveform:['切换波形'],genEnter:['确认输入'],genLeft:['选择左侧数位'],genRight:['选择右侧数位'],
    genOffset:['选择偏移'],genDuty:['选择占空比'],genPercent:['确认百分比'],genShift:['Shift 功能键'],
    genUnit:['确认 Hz／Vpp／偏置 V'],genKiloRms:['以 kHz 或 Vrms 确认'],genMegaDbm:['MHz／dBm · dBm 仅限 50 Ω 标定'],
    dmmMode:['当前档位','dial'],dmmHold:['保持读数'],dmmPower:['万用表电源'],dmmBacklight:['万用表背光']
  };
  for(const [station,instrument] of Object.entries(instruments)){
    for(const [key,physical] of instrument.controls){
      const [label,kind='button']=instrumentControls[key]??['输入 '+key.slice(5)];
      add(key,label,0,0,0,physical.width,physical.height,kind,true,station,physical);
    }
  }
  for(const key of DMM_RED_SOCKETS){
    const socket=instruments.dmm?.sockets?.[key];
    if(!socket)continue;
    const position=socket.position.clone().addScaledVector(socket.direction,.18);
    const item=add(key,'红表笔插孔 '+socket.label,0,0,0,socket.width??.9,socket.height??.9,'button',true,'dmm',{position});
    item.label=()=>`红表笔插孔 ${socket.label} · ${state.dmmSocket===key?'已接入':'点击换孔'}`;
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
    if(!model)continue;
    const item=controls.get(key);
    item.visuals=controlVisuals([model]);
    if(item.kind==='button'){
      const axis=new THREE.Vector3(0,0,-1).applyQuaternion(item.mesh.quaternion);
      item.motion={parts:[model],axis,depth:.12};
    }
  }
  const mechanical=createMechanicalFeedback(controls,redraw);
  const incrementalDials=new Set(['frequency','scopeVariable','scopeTrigLevel','scopeHPos']);
  const dialOffsets=new Map();
  function turnFeedback(key,direction){
    const item=controls.get(key);
    const model=controlModels.get(key);
    if(!model||!item.physical||item.kind!=='dial'||key==='dmmMode'||!Number.isFinite(direction)||!direction)return false;
    const step=-Math.sign(direction)*.16;
    dialOffsets.set(key,((dialOffsets.get(key)??0)+step)%(2*Math.PI));
    model.rotation.z=(model.rotation.z+step)%(2*Math.PI);
    redraw?.();
    return true;
  }
  const feedback={press:mechanical.press,release:mechanical.release,cancel:mechanical.cancel,pulse:mechanical.pulse,turn:turnFeedback};
  const handlers=new Map();
  function registerControlHandler(key,handler){
    if(!controls.has(key)||typeof handler!=='function')return null;
    handlers.set(key,handler);
    return ()=>{if(handlers.get(key)===handler)handlers.delete(key);};
  }
  function dispatchControl(key,direction){
    const handler=handlers.get(key);
    if(!handler)return false;
    if(handler(direction,state)!==false)notify(key);
    return true;
  }
  const groupFor=key=>controlModels.get(key);
  const groupOrigins=new WeakMap();
  function rotate(){
    for(const [key,item] of controls){
      const model=groupFor(key);
      if(!model||incrementalDials.has(key))continue;
      if(key==='rc'||key==='load'||key==='rsOpen'){
        if(!groupOrigins.has(model))groupOrigins.set(model,model.position.clone());
        const origin=groupOrigins.get(model);
        if(key==='rsOpen')model.position.y=origin.y+(state.rsOpen?.85:0);
        else {
          const index=Math.max(0,choices[key].indexOf(state[key]));
          model.position.x=origin.x+(index===0?0:.71);
          model.position.y=origin.y+(key==='load'&&index===2?.85:0);
        }
        continue;
      }
      if(item.kind!=='dial')continue;
      if(key==='dmmMode'){
        const angle=dmmAngle(state.dmmIndex);
        const moving=model.children.filter(part=>!/底部垫圈/.test(part.name));
        if(moving.length)for(const part of moving)part.rotation.y=angle;
        else model.rotation.y=angle;
        continue;
      }
      if(!item.top&&!item.physical&&model.rotation.order!=='ZYX')model.rotation.reorder('ZYX');
      const param=key;
      const value=Number(state[param]);
      let angle=0;
      if(choices[param]){
        const values=choices[param];
        angle=-2.2+4.4*Math.max(0,values.indexOf(value))/Math.max(1,values.length-1);
      }else if(limits[param]){
        const [lo,hi]=limits[param];
        angle=-2.2+4.4*(value-lo)/(hi-lo);
      }else if(key==='pos1'||key==='pos2')angle=(value||0)*.3;
      model.rotation[item.top||item.physical?'z':'y']=angle+(dialOffsets.get(key)??0);
    }
  }
  const scopeKeys=['ch1','ch2','pos1','pos2','scale1','scale2','timebase','run','single','auto','force'];
  for(const key of controls.keys()){
    if(scopeKeys.includes(key)||key.startsWith('scope'))registerControlHandler(key,dir=>scope.action(key,dir));
    else if(key==='frequency')registerControlHandler(key,dir=>generator.turn(dir));
    else if(key==='waveform'||key==='vpp'||key.startsWith('gen')||key.startsWith('digit'))
      registerControlHandler(key,()=>generator.action(key));
  }
  function notify(key){state.dmmHold=dmmHold;state.dmmRelative=relative;state.dmmRelativeOn=relativeOn;state.dmmBacklight=dmmBacklight;rotate();if(onChange)onChange(state,key);else update(result);}
  function setParameter(key,value){
    const [lo,hi]=limits[key];
    state[key]=Math.max(lo,Math.min(hi,Math.round(value*1e6)/1e6));
  }
  function change(key,dir){
    const extra=controls.get(key)?.execute;
    if(extra){extra(dir);return;}
    if(incrementalDials.has(key)||handlers.has(key))turnFeedback(key,dir);
    if(dispatchControl(key,dir))return;
    if(key==='dmmMode'){
      const next=THREE.MathUtils.clamp((state.dmmIndex??DMM_DEFAULT)+Math.sign(dir||1),0,DMM_DIAL.length-1);
      if(next===state.dmmIndex)return;
      clearDmmMemory();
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
  function action(key){
    const extra=controls.get(key)?.execute;
    if(extra){extra(1);return;}
    if(dispatchControl(key,1))return;
    if(key==='dmmHold'){
      if(!setDmmHold(!dmmHold))return;
    }else if(key==='dmmRel'){
      relativeOn=!relativeOn;relative=relativeOn&&Number.isFinite(result?.dmm)?result.dmm:0;
    }else if(key==='dmmPower'){
      clearDmmMemory();
      if(state.dmmMode==='OFF')syncDmm(true);
      else state.dmmMode='OFF';
    }else if(DMM_RED_SOCKETS.includes(key)){
      if(!setDmmSocket(key))return;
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
    const style=highlightStyles[level]??(key==='genOn'&&state.genOn?highlightStyles.enabled:null);
    let entries=highlightedMaterials.get(item);
    if(!entries){
      if(!style)return;
      // Preserve the dark direction mark while the grip and disc light up.
      const visuals=key==='dmmMode'?item.visuals.filter(mesh=>!mesh.name.includes('三角指针')):item.visuals;
      entries=visuals.map(mesh=>{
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
    mechanical.dispose();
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
    if(pressed||!controls.has(key))return false;
    if(hoverKey!==key)highlight(hoverKey,0);
    pressed=key;dragPixels=0;dragged=false;
    feedback.press(key);
    highlight(key,'active');
    return true;
  }
  function drag(target,dx,dy){
    const key=typeof target==='string'?target:keyOf(target);
    if(!pressed||pressed!==key||controls.get(key).kind!=='dial')return false;
    dragPixels+=(Number(dx)||0)-(Number(dy)||0);
    while(Math.abs(dragPixels)>=12){
      dragged=true;
      const direction=Math.sign(dragPixels);
      dragPixels-=direction*12;
      change(key,direction);
    }
    return true;
  }
  function release(target){
    const key=typeof target==='string'?target:keyOf(target);
    if(!pressed||key!==pressed)return false;
    const item=controls.get(key);
    const moved=dragged;
    cancel();
    if(item.kind==='button')action(key);
    else if(!moved&&['rc','load'].includes(key)){
      const values=choices[key];state[key]=values[(values.indexOf(state[key])+1)%values.length];notify(key);
    }else if(!moved)change(key,1);
    return true;
  }
  function step(target,direction){
    const key=typeof target==='string'?target:keyOf(target);
    const item=controls.get(key);
    if(pressed||!item)return false;
    if(item.kind==='dial')change(key,Math.sign(direction)||1);
    else {feedback.pulse(key);action(key);}
    return true;
  }
  function cancel(){
    if(pressed){
      feedback.release(pressed);
      if(pressed!==hoverKey)highlight(pressed,0);
      highlight(hoverKey,'hover');
    }
    pressed=null;dragPixels=0;dragged=false;
  }
  function clearDmmMemory(){
    dmmHold=false;
    heldDmm=null;
    relativeOn=false;
    relative=0;
  }
  function setDmmHold(on){
    if(on===dmmHold)return false;
    const reading=on?dmmDisplay():null;
    if(on&&reading.value===null)return false;
    heldDmm=reading;
    dmmHold=on;
    return true;
  }
  function setDmmSocket(key){
    if(!DMM_RED_SOCKETS.includes(key)||key===state.dmmSocket)return false;
    state.dmmSocket=key;
    clearDmmMemory();
    return true;
  }
  function setForGuide(key,value){
    if(['frequency','vpp','waveform','genOn','genOffset','genDuty'].includes(key)){
      if(!generator.setForGuide(key,value))return false;
    }else if(limits[key])setParameter(key,value);
    else if(key==='dmmMode'){
      const idx=typeof value==='number'?value:dmmById[DMM_ALIASES[value]??value];
      if(!Number.isInteger(idx)||!DMM_DIAL[idx])return false;
      if(idx!==state.dmmIndex||state.dmmMode==='OFF')clearDmmMemory();
      state.dmmIndex=idx;
      syncDmm(true);
    }
    else if(key==='dmmSocket'){
      if(!DMM_RED_SOCKETS.includes(value))return false;
      setDmmSocket(value);
    }
    else if(choices[key]?.includes(value)||['waveform','ch1On','ch2On','scopeRunning','genOn','psuOn'].includes(key))state[key]=value;
    else if(key==='dmmHold'){if(Boolean(value)!==dmmHold&&!setDmmHold(Boolean(value)))return false;}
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
    const button={ch1On:'ch1',ch2On:'ch2',scopeRunning:'run',frequency:'genFreq'}[key]??key;
    if(controls.get(button)?.kind==='button')feedback.pulse(button);
    notify(key);
    return true;
  }
  function restoreGuide(saved={}){
    ({heldDmm=null,relative=0,relativeOn=false,dmmHold=false}=saved);
    dmmBacklight=Boolean(state.dmmBacklight);
    if(dmmHold&&typeof heldDmm?.text!=='string')state.dmmHold=dmmHold=false;
    Object.assign(state,{dmmHold,dmmRelative:relative,dmmRelativeOn:relativeOn});
    generator.restore(saved.generator??saved);
    scope.restore(saved.scope??saved);
    cancel();
  }
  const drawKeys={};
  const dirtyDisplays=new Set();
  function textOn(c,t,x,y,size,color='#c4f3d6'){c.fillStyle=color;c.font=`${size}px Consolas, monospace`;c.fillText(t,x,y);}
  function sampleMeters(){
    if(Number.isFinite(result.meter)&&result.meter>0)meterVariation=variation();
    if(!dmmHold&&Number.isFinite(result.dmm))dmmVariation=variation();
  }
  function meterReading(){
    const meter=result.meter;
    if(!Number.isFinite(meter)||meter<=0)return meter;
    // Reapply the current dial's limit immediately, keeping the same sample.
    const fullScale=METER_RANGES[state.meterRange];
    const headroom=Number.isFinite(fullScale)?Math.abs(fullScale-meter):Infinity;
    return meter+Math.min(meter*.002,headroom)*meterVariation;
  }
  function dmmDisplay(){
    if(dmmHold)return heldDmm;
    if(state.dmmMode==='OFF')return {text:'',unit:'',value:null};
    const {mode,range,unit='V',scale=1,digits=3}=DMM_DIAL[state.dmmIndex];
    const raw=result?.dmm;
    if(result?.fault||!dmmHasVoltageSocket(state)||!['V','OHM','DIODE'].includes(mode))
      return {text:'----',unit:'',value:null};
    if(raw==='OL')return {text:'OL',unit:'',value:'OL'};
    if(!Number.isFinite(raw))return {text:'----',unit:'',value:null};
    const value=mode==='OHM'?Math.abs(raw-relative):raw-relative;
    const over=mode==='DIODE'?value>3||value<-.1:Math.abs(value)>range;
    if(over)return {text:'OL',unit:'',value:'OL'};
    const count=10**-digits/scale;
    const headroom=mode==='DIODE'?Math.min(3-value,value+.1):range-Math.abs(value);
    // Limit DC voltage to one count on the selected range. Taper toward zero
    // and the range limits. Determine OL from the unperturbed voltage above.
    const limit=mode==='V'?count:Math.min(1.8*count,Math.max(count,Math.abs(value)*.002));
    const amplitude=Math.min(limit,Math.abs(value)*.02,headroom);
    const text=((value+amplitude*dmmVariation)*scale).toFixed(digits);
    return {text,unit,value:Number(text)/scale};
  }
  function displayKey(name){
    const fault=result?.fault||'';
    if(name==='psu')return `${state.psuOn}|${Number(state.voltage).toFixed(2)}|${!!result?.powered}|${fault}`;
    if(name==='negPsu')return `${state.negOn}|${Number(state.negativeVoltage).toFixed(2)}|${!!result?.negativePowered}|${fault}`;
    if(name==='gen')return JSON.stringify(generator.view());
    if(name==='dmm'){
      const reading=dmmDisplay();
      return `${state.dmmIndex}|${state.dmmMode}|${state.dmmSocket}|${dmmHold}|${relativeOn}|${dmmBacklight}|${reading.text}|${reading.unit}`;
    }
    if(name==='scope'){
      const reading=liveScope.reading;
      const sample=a=>{
        if(!a||!a.length)return '-';
        let hash=2166136261;
        for(let i=0;i<a.length;i++){hash^=(Math.round(a[i]*1e4)|0);hash=Math.imul(hash,16777619);}
        return `${a.length}:${hash>>>0}`;
      };
      const slots=liveScope.slots.map(slot=>slot.text).join('|');
      return `${JSON.stringify(state.scopePanel)}|${liveScope.status}|${state.ch1On}|${state.ch2On}|${state.scale1}|${state.scale2}|${state.pos1??0}|${state.pos2??0}|${state.timebase}|${state.scopeRunning}|${fault}|${slots}|${reading?.vpp1??''}|${reading?.vpp2??''}|${reading?.frequency??''}|${sample(reading?.ch1)}|${sample(reading?.ch2)}`;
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
      drawGenerator(c,state,generator.view());
    }else if(name==='dmm'){
      c.fillStyle=dmmBacklight?'#dcf2b7':'#a7b99a';c.fillRect(0,0,1024,512);
      const pos=DMM_DIAL[state.dmmIndex]??DMM_DIAL[DMM_DEFAULT];
      const active=state.dmmMode!=='OFF';
      const {text:shown,unit}=dmmDisplay();
      const fn=active?(pos.mode==='V'?'DC '+pos.label:pos.mode==='OHM'?'Ω '+pos.label:pos.mode==='A'?'DC '+pos.label:pos.mode==='ACA'?'AC '+pos.label:pos.mode==='NS'||pos.mode==='HFE'||pos.mode==='FREQ'||pos.mode==='CAP'?pos.label:pos.mode==='DIODE'?'DIODE':pos.mode==='CONT'?'CONT':'AC '+pos.label):'OFF';
      textOn(c,shown,42,325,shown.length>5?108:130,'#23372b');
      if(unit)textOn(c,unit,42+Math.min(420,shown.length*72),315,50,'#23372b');
      c.textAlign='right';
      textOn(c,fn,730,100,46,'#23372b');
      c.textAlign='left';
      if(dmmHold)textOn(c,'HOLD',42,74,36,'#23372b');
      if(relativeOn)textOn(c,'REL',205,74,36,'#23372b');
      if(active&&['V','OHM','DIODE'].includes(pos.mode)&&!dmmHasVoltageSocket(state))
        textOn(c,'红表笔 → VΩHz',42,450,40,'#23372b');
    }else if(name==='scope'){
      drawScope(c,state,liveScope.reading,course,liveScope.fault,liveScope);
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
  function update(r){
    const fresh=r&&r!==result;
    result=r||result||{};
    if(fresh)sampleMeters();
    if(hoverKey!=='genOn'&&pressed!=='genOn'&&lastOutput!==state.genOn){
      highlight('genOn',0);
      lastOutput=state.genOn;
    }
    scope.update(result.scope,result.fault,!!fresh);
    liveScope=scope.display();
    rotate();markDisplays();
  }
  function liveTrace(){
    return state.scopeRunning&&liveScope.status!=='Wait'&&
      liveScope.channels.some(channel=>channel?.values?.some(v=>Math.abs(v)>1e-12));
  }
  function canResample(){
    if(result.fault)return false;
    const dmm=dmmHold?null:dmmDisplay().value;
    return (Number.isFinite(dmm)&&dmm!==0)||(Number.isFinite(result.meter)&&result.meter>0)||liveTrace();
  }
  function resample(){
    if(!canResample())return false;
    const oldMeter=meterReading(),oldDmm=dmmDisplay().text;
    sampleMeters();
    const active=liveTrace();
    if(active){
      scope.update(result.scope,result.fault);
      liveScope=scope.display();
    }
    if(!active&&oldMeter===meterReading()&&oldDmm===dmmDisplay().text)return false;
    markDisplays();
    return true;
  }
  function practice(key){
    const station=seedPractice(state,key);
    if(key==='hold'||key==='mixed')setForGuide('dmmHold',true);
    else notify('practice');
    return station;
  }
  let lastOutput;
  update();
  return {targets,hit:target=>{const k=keyOf(target);return controls.get(k)||null;},hover,press,drag,release,step,cancel,update,flush,focus:positions,controls,disposeHighlights,
    feedback,registerControlHandler,
    nextDmmRange:()=>DMM_DIAL.find(item=>item.mode===state.dmmMode&&item.range>state.dmmRange)?.id,
    dmmReading:()=>dmmHold||relativeOn?null:dmmDisplay().value,
    panel,practice,canResample,resample,scopeReading:()=>liveScope.reading,
    measuredResult:()=>({...result,meter:meterReading(),scope:liveScope.reading,dmm:dmmHold||relativeOn?null:dmmDisplay().value}),
    setForGuide,restoreGuide,snapshotGuide:()=>({generator:generator.snapshot(),scope:scope.snapshot(),heldDmm,relative,relativeOn,dmmHold}),
    dispose(){disposeHighlights();for(const d of Object.values(displays)){scene.remove(d.mesh);d.texture.dispose();d.mesh.geometry.dispose();d.mesh.material.dispose();}for(const t of targets){scene.remove(t);t.geometry.dispose();t.material.dispose();}}};
}
