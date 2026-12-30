import * as THREE from 'three';
import {controlPicker,controlVisuals} from './devices.js';
import {caseNetwork,emptyReading} from './real-case-circuit.js';

import {caseCourseLayout} from './case-course-layout.js';
import {addCaseComponents} from './case-components.js';
import {createChipHolder} from './chip-holder.js';

const DIR='game/assets/real-case/';
const clamp=THREE.MathUtils.clamp;
const cache=new Map();
function cached(key,load){
  if(!cache.has(key))cache.set(key,load().catch(e=>{cache.delete(key);throw e;}));
  return cache.get(key);
}
async function json(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error('无法读取 '+url+' ('+response.status+')');
  return response.json();
}
const seven=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const patchColors=[0xcd504a,0xdca94a,0x4e91b1,0x39826a,0x7e6caf,0xc7783d];
let audioContext;

export async function loadRealCase({loader,root,course,state,notify,redraw,onReading}){
  const id=course.id,base=DIR+'kits/'+id;
  const [panel,source,kit]=await Promise.all([
    cached('panel',()=>json(DIR+'panel.json')),cached('case',()=>loader.loadAsync(DIR+'case.glb')),
    json(base+'.json')
  ]);
  const board=new THREE.Group();
  board.name='数字电路实验箱';board.userData.station='board';root.add(board);
  const box=source.scene.clone(true);
  box.rotation.x=Math.PI/2;box.scale.setScalar(100);box.position.set(-8,-18,1.04);
  board.add(box);
  const layout=caseCourseLayout(id,panel,kit);
  board.updateWorldMatrix(true,true);
  const surface=box.position.z+panel.deckHeight*100;
  function world(item,p){return item.localToWorld(new THREE.Vector3(p.x,p.y,p.z));}
  const sockets={},controls=[],targets=[];
  const sharedGeometries=new Set(),sharedMaterials=new Set();
  source.scene.traverse(o=>{
    if(o.isMesh){sharedGeometries.add(o.geometry);for(const m of [].concat(o.material))sharedMaterials.add(m);}
  });
  // GLTFLoader sanitizes '.' etc. in THREE node names. Index original names, too.
  function nodeIndex(asset,gltf){
    const table=new Map();
    asset.traverse(o=>{table.set(o.name,o);if(o.userData.name)table.set(o.userData.name,o);});
    for(const n of gltf.parser.json.nodes??[]){
      if(n.name&&!table.has(n.name)){
        const obj=table.get(THREE.PropertyBinding.sanitizeNodeName(n.name));
        if(obj)table.set(n.name,obj);
      }
    }
    return table;
  }
  const boxNodes=nodeIndex(box,source);
  const byId=new Map();
  for(const p of panel.ports){
    const target={id:p.id,slot:p.id,pos:world(box,p),label:p.label||p.id};
    targets.push(target);byId.set(p.id,target);
  }
  const parts=id==='09'?new Map():addCaseComponents(board,layout,byId);
  if(id==='09')for(const pin of kit.ports){
    const port=byId.get(layout.coursePort(pin.id));
    if(port)port.label=pin.label+(pin.id==='KIT.GND'?' / D':'')+' · '+port.label;
  }
  const settings={power:false,switches:Array(12).fill(false),pulse:[false,false],pots:[.5,.5,.5],
    clockBits:[false,false,false,true],clockDial:.25,clockHz:3.25,chip:false};
  let chipHolder;
  if(kit.chip){
    const socket=panel.sockets.find(pin=>pin.id===kit.chip.socket);
    if(!socket)throw new Error('实验箱找不到芯片插座 '+kit.chip.socket);
    const {scene:chip}=await loader.loadAsync(kit.chip.asset);
    chipHolder=createChipHolder({board,chip,box,surface,installedPosition:new THREE.Vector3(socket.x,socket.y+(kit.chip.yOffset||0),socket.z),
      rotation:kit.chip.rotationY??0,powered:()=>settings.power||state.psuOn||state.negOn,
      notify,redraw,changed(message){settings.chip=chipHolder.installed;changed(message);}});
  }
  const leads=new Map(),patchMats=patchColors.map(color=>new THREE.MeshStandardMaterial({color,roughness:.58}));
  const portKey=(a,b)=>[a,b].sort().join('/');
  let colorIndex=0,pending=null,active=true,revision=0,solvedRevision=0,latest=null,worker=null,busy=false,queued=null;
  let reading=emptyReading(),measurementKey=null,levels={},phase=0,clockOn=false,clockInputs=new Set(),alarmOn=false,buzzer=null;
  const pulsing=[0,0],lampCache=new Map();
  const cursor=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,6,20),new THREE.MeshBasicMaterial({color:0xffd880}));
  cursor.visible=false;board.add(cursor);
  function cancelPatch(){
    const held=!!pending;pending=null;cursor.visible=false;
    if(held)redraw?.();
    return held;
  }
  state.realCaseRevision=0;
  function changed(message){
    state.realCaseRevision++;
    if(message)notify(message);
    else onReading?.();
    redraw?.();
  }
  function toggleWire(a,b){
    const first=byId.get(a),second=byId.get(b),key=portKey(a,b);
    if(!first||!second)throw new Error('课程跳线缺失端点 '+a+' → '+b);
    const old=leads.get(key);
    if(old){old.mesh.visible=false;old.mesh.removeFromParent();old.mesh.geometry.dispose();leads.delete(key);return false;}
    const p=first.pos,q=second.pos,raise=clamp(p.distanceTo(q)*.15,.45,2.8);
    const z=Math.max(p.z,q.z)+raise;
    const lift=v=>new THREE.Vector3(v.x,v.y,v.z+.35);
    const crest=p.clone().lerp(q,.52);crest.z=z;
    const path=new THREE.CatmullRomCurve3([p,lift(p),crest,lift(q),q]);
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,24,.06,6,false),patchMats[colorIndex++%patchMats.length]);
    mesh.name=first.label+' → '+second.label;board.add(mesh);leads.set(key,{a,b,mesh});return true;
  }
  const terminal=layout.coursePort;
  const physicalPairs=pairs=>pairs.map(pair=>pair.map(terminal)).filter(([a,b])=>a!==b);
  const fixedConnections=physicalPairs(kit.internalPatches??[]);
  const defaults=id==='01'?[['UA.1','UA.2'],['UA.1','UA.3']]:kit.defaultPatches??[];
  for(const [a,b] of physicalPairs(defaults))if(!leads.has(portKey(a,b)))toggleWire(a,b);
  const direction=new THREE.Vector3();
  function closest(ray){
    // Local spacing varies; choose the nearest actual socket within the pin pitch.
    // Reject the back half-ray explicitly (Ray.distanceToPoint clamps there).
    let best=null,distance=.48;
    for(const target of targets){
      direction.copy(target.pos).sub(ray.origin);
      if(direction.dot(ray.direction)<=0)continue;
      const d=ray.distanceToPoint(target.pos);
      if(d<distance){distance=d;best=target;}
    }
    return best;
  }
  function describePort(ray){
    const target=closest(ray);
    if(!target)return null;
    if(pending)return pending===target?'点击放下跳线':pending.label+' → '+target.label+
      (leads.has(portKey(pending.id,target.id))?' · 点击拔出':' · 点击接入');
    return target.label+' · 点击拿起跳线';
  }
  function patch(ray){
    const target=closest(ray);if(!target)return false;
    if(!pending){
      pending=target;cursor.position.copy(target.pos);cursor.position.z+=.12;cursor.visible=true;
      notify('跳线已拿起 · '+target.label+' → 点击另一个孔，Esc 放下');return true;
    }
    const first=pending;cancelPatch();
    if(first===target){notify('已放下跳线');return true;}
    const added=toggleWire(first.id,target.id);changed((added?'已接通 ':'已拔出 ')+first.label+' → '+target.label);return true;
  }
  function nodeFor(spec,table){return spec.node?table.get(spec.node):null;}
  function control(spec,item,table,callback,kind=spec.kind,label=()=>spec.label||spec.id,materials){
    const obj=nodeFor(spec,table),point=spec.point??world(item,spec);
    const w=(spec.width??spec.w??.009)*100,h=(spec.height??spec.depth??spec.h??.009)*100;
    const mesh=controlPicker(w,h);
    mesh.position.copy(point);mesh.position.z+=.09;
    const key='case:'+spec.id;
    mesh.userData.deviceKey=key;board.add(mesh);
    const origin=obj?{rotation:obj.rotation.clone(),position:obj.position.clone()}:null;
    controls.push({key,label,mesh,visuals:controlVisuals(movableOf(obj,materials)),kind:['dial','knob','rotary','pot'].includes(kind)?'dial':'button',top:true,
      execute:dir=>{callback(dir,obj,origin);changed(label());}});
  }
  function oscillatorFrequency(){
    const bits=settings.clockBits.map(Number).join('');
    const scale={'0001':1,'0010':100,'0100':1000,'1000':10000}[bits]||0;
    settings.clockHz=scale*(1+9*settings.clockDial);
  }
  function clockLabel(){return settings.clockHz?'连续脉冲 '+Math.round(settings.clockHz*10)/10+' Hz':'请选择一个有效频段';}
  function movableOf(obj,names){
    if(!obj||!names)return obj?[obj]:[];
    const wanted=new Set(names),parts=[];
    obj.traverse(n=>{if(n.isMesh&&wanted.has(n.material?.name))parts.push(n);});
    return parts.length?parts:[obj];
  }
  const setRot=(obj,org,axis,val,names)=>{
    const parts=movableOf(obj,names);
    if(parts.length===1&&parts[0]===obj){if(obj)obj.rotation[axis]=org.rotation[axis]+val;return;}
    for(const part of parts)part.rotation[axis]=val;
  };
  const setPos=(obj,org,axis,val,names)=>{
    const parts=movableOf(obj,names);
    if(parts.length===1&&parts[0]===obj){if(obj)obj.position[axis]=org.position[axis]+val;return;}
    for(const part of parts)part.position[axis]=val;
  };
  const POM_TIP=['POM • markings and button tips'];
  const SW_LEVER=['ABS • graphite sidewalls'];
  for(const spec of panel.controls){
    const k=spec.id;
    if(k==='POWER')control(spec,box,boxNodes,(d,o,b)=>{settings.power=!settings.power;setRot(o,b,'x',settings.power?.28:0,POM_TIP);},
      'button',()=>settings.power?'实验箱电源 已开启':'实验箱电源 已关闭',POM_TIP);
    else if(/^SW\d+$/.test(k)){
      const i=Number(k.slice(2))-1;
      control(spec,box,boxNodes,(d,o,b)=>{settings.switches[i]=!settings.switches[i];setRot(o,b,'x',settings.switches[i]?-.52:0,SW_LEVER);},
        'button',()=>k+' · '+(settings.switches[i]?'高电平':'低电平'),SW_LEVER);
    }else if(/^PULSE[12]$/.test(k)){
      const i=Number(k.slice(5))-1;
      control(spec,box,boxNodes,(d,o,b)=>{settings.pulse[i]=true;pulsing[i]=.24;setPos(o,b,'y',-.0014,POM_TIP);
        resetPulse[i]=()=>setPos(o,b,'y',0,POM_TIP);},'button',()=>k+' · 单次脉冲',POM_TIP);
    }else if(k==='CLK.FREQ')control(spec,box,boxNodes,(d,o,b)=>{settings.clockDial=clamp(settings.clockDial+.025*d,0,1);
      oscillatorFrequency();setRot(o,b,'y',-4.5*(settings.clockDial-.25));},'dial',clockLabel);
    else if(/^CLK\.K[1-4]$/.test(k)){
      const i=Number(k.slice(-1))-1;
      control(spec,box,boxNodes,(d,o,b)=>{settings.clockBits[i]=!settings.clockBits[i];
        setPos(o,b,'z',settings.clockBits[i]?-.0015:0);oscillatorFrequency();},'button',()=>k+' · '+clockLabel());
    }else if(/^POT[1-3]$/.test(k)){
      const i=Number(k.slice(-1))-1,ohms=[1,10,100][i];
      control(spec,box,boxNodes,(d,o,b)=>{settings.pots[i]=clamp(settings.pots[i]+.025*d,0,1);setRot(o,b,'y',-4.6*(settings.pots[i]-.5));},
        'dial',()=>{
          const reversed=id==='09'&&i===1;
          const value=ohms*(reversed?1-settings.pots[i]:settings.pots[i]);
          return k+' '+(reversed?'B–W':'A–W')+' '+Number(value.toFixed(3))+' kΩ';
        });
    }
  }
  const resetPulse=[null,null];
  for(const spec of kit.controls||[]){
    const k=spec.id;
    const behavior={
      loadResistor:[()=>{state.load=state.load===2400?5100:state.load===5100?1e9:2400;},()=>state.load>=1e9?'RL 空载':'RL '+state.load/1000+' kΩ'],
      zero:[d=>{state.balance=clamp(state.balance+d*.05,-1,1);},()=> 'RP 调零 '+Math.round(state.balance*100)+'%'],
      tail:[()=>{state.tail=state.tail==='current'?'resistor':'current';},()=>state.tail==='current'?'恒流源支路':'电阻尾支路'],
      loop:[()=>{state.loop=!state.loop;},()=>state.loop?'A–B 已闭合':'A–B 已断开'],
      K1:[()=>{state.K1=!state.K1;},()=>state.K1?'K1 闭合':'K1 断开'],
      K2:[()=>{state.K2=!state.K2;},()=>state.K2?'K2 闭合':'K2 断开']
    }[k];
    if(!behavior)continue;
    const name={loadResistor:'RL',zero:'RP',tail:'K'}[k]??k;
    const part=parts.get(name);
    if(!part)return;
    const point=part.userData.controlPoint.clone().add(new THREE.Vector3(0,0,.48));
    control({...spec,point,node:name,width:.014,height:.013},box,parts,(d,o)=>{
      behavior[0](d);
      if(k==='loadResistor')o.visible=state.load<1e9;
      else if(k==='zero'||k==='tail')o.scale.z=1+(k==='zero'?Math.abs(state.balance):Number(state.tail==='current'))*.09;
      else o.scale.z=state[k]?1.10:1;
    },spec.kind,behavior[1]);
  }
  const indicators=new Map();
  function lamp(nodeName,tag){
    if(!nodeName)return;
    const n=boxNodes.get(nodeName);if(!n)return;
    const lamps=[];
    n.traverse(o=>{
      if(!o.isMesh)return;
      const mats=[].concat(o.material).map(original=>{
        const m=original.clone();
        const on=m.emissive?.getHex()||(/(PROBE\.L|AUX\.A|PSU)/.test(tag)?0x7af16f:0xff301a);
        lamps.push({m,on});return m;
      });o.material=Array.isArray(o.material)?mats:mats[0];
    });
    indicators.set(tag,lamps);
  }
  for(const spec of panel.indicators){
    if(spec.segments)for(const [seg,n] of Object.entries(spec.segments))lamp(n,spec.id+'.'+seg);
    else lamp(spec.node,spec.id);
  }
  function light(tag,value){
    const intensity=value===true?1.2:value===false?0:value;
    if(lampCache.get(tag)===intensity)return;
    lampCache.set(tag,intensity);
    for(const {m,on} of indicators.get(tag)??[]){if(m.emissive){m.emissive.setHex(on);m.emissiveIntensity=intensity;}}
  }
  function sound(on){
    if(on===alarmOn)return;alarmOn=on;
    if(buzzer){buzzer.stop();buzzer.disconnect();buzzer=null;}
    if(!on||!navigator.userActivation?.hasBeenActive)return;
    try{
      audioContext??=new AudioContext();if(audioContext.state!=='running')void audioContext.resume().catch(()=>{});
      const gain=audioContext.createGain();gain.gain.value=.022;gain.connect(audioContext.destination);
      buzzer=audioContext.createOscillator();buzzer.frequency.value=1800;buzzer.connect(gain);
      buzzer.onended=()=>gain.disconnect();buzzer.start();
    }catch{}
  }
  function updateLamps(){
    const powered=settings.power;
    const raw=id=>clockInputs.has(id)?(clockOn?5:0):levels[id];
    const high=id=>powered&&raw(id)>=2&&raw(id)<5.55;
    const low=id=>powered&&raw(id)!==undefined&&raw(id)>=-.3&&raw(id)<=.8;
    for(let i=1;i<=13;i++)light('LED'+i,high('LED'+i+'.IN'));
    for(const p of ['AUX.A','AUX.B'])light(p,high(p));
    light('PROBE.H',high('PROBE.IN'));light('PROBE.L',low('PROBE.IN'));
    light('PROBE.Z',powered&&!high('PROBE.IN')&&!low('PROBE.IN'));
    light('PSU',powered);
    const alarm=high('ALARM.IN')||high('ALARM.RET');light('ALARM',alarm);sound(alarm);
    for(let i=1;i<=5;i++){
      const d='DISP'+i,n=['A','B','C','D'].reduce((v,p,j)=>v+(high(d+'.'+p)?2**j:0),0);
      const segments=low(d+'.LT')?'abcdefg':(low(d+'.RBO')||(n===0&&low(d+'.RBI')))?'':(seven[n]||'');
      for(const s of 'abcdefg')light(d+'.'+s,powered&&segments.includes(s));
      light(d+'.dp',false);
    }
  }
  function sendNext(){
    if(busy||!queued||!active)return;
    if(!worker){
      worker=new Worker(new URL('./real-case-solver.js?v=ui-29',import.meta.url),{type:'module'});
      worker.onmessage=e=>{
        if(!active)return;
        busy=false;
        if(e.data.generation===revision){
          solvedRevision=e.data.generation;
          Object.assign(reading,e.data.reading);update(reading);onReading?.();redraw?.();
        }
        sendNext();
      };
      worker.onerror=e=>{busy=false;queued=null;solvedRevision=revision;if(active){reading.fault='电路计算未启动：'+e.message;notify(reading.fault);}};
    }
    busy=true;worker.postMessage(queued);queued=null;
  }
  function measure(){
    const key=JSON.stringify([state.leads,state.genOn,state.vpp,state.frequency,state.waveform,state.genOffset,state.genDuty,state.psuOn,state.voltage,
      state.negOn,state.negativeVoltage,state.dmmMode,state.dmmRange,state.dmmSocket,state.tail,state.balance,state.load,state.K1,state.K2,state.realCaseRevision]);
    if(measurementKey===key)return reading;
    measurementKey=key;
    const pairs=Array.from(leads.values(),v=>[v.a,v.b]);
    latest=caseNetwork(id,panel,kit,state,pairs,settings,layout.bindings);
    clockInputs=new Set(latest.directClock);
    revision++;reading=latest.reading;
    if(!reading.fault&&(Object.keys(latest.observed).length>1||
        ['ch1','ch2','meter'].some(k=>latest.lead[k+'Tip']&&latest.lead[k+'Gnd'])||
        latest.lead.dmmRed&&latest.lead.dmmBlack)){
      solvedRevision=0;
      queued={generation:revision,net:latest};sendNext();
    }else {queued=null;solvedRevision=revision;}
    update(reading);return reading;
  }
  function update(result){
    levels=result?.fault?{}:{...result?.voltages,...latest?.directLevels};updateLamps();
  }
  function tick(dt){
    let dirty=false;
    for(let i=0;i<2;i++)if(pulsing[i]>0){
      pulsing[i]-=dt;
      if(pulsing[i]<=0){settings.pulse[i]=false;resetPulse[i]?.();changed();dirty=true;}
    }
    if(settings.power&&clockInputs.size&&settings.clockHz>0){
      phase=(phase+settings.clockHz*dt)%1;const on=phase<.5;
      if(clockOn!==on){clockOn=on;updateLamps();dirty=true;}
    }
    return dirty;
  }
  const label=id=>byId.get(terminal(id))?.label??id;
  const task=id==='09'?['A、B、C、D 等课程测点是仿真箱面映射。实物端子以老师现场标注为准。']:id==='01'?
    ['发生器、示波器 CH1 和交流毫伏表使用 UA 的 1、2、3 号并联测点，地夹接 GND。',
      '自由接线点 1、2 接二极管。三极管依次用自由接线点 3、4、5。']:
    ['箱面散件与接点用于搭建本课电路。外置电源与箱内 +5 V 分开使用。'];
  if(chipHolder)task.push('关掉电源，拿起芯片夹并夹起 µA741。把夹具移到 UQ 插座，缺口自动对齐后插入芯片，再将夹具放回桌面。');
  if(id!=='01'&&id!=='09'){
    task.push('仿真接点表：'+kit.ports.map(pin=>pin.label+' → '+label(pin.id)).join('；')+'。');
    for(const config of Object.values(kit.configurations??{})){
      const pairs=physicalPairs(config.patches);
      if(pairs.length)task.push(config.label+'：'+pairs.map(([a,b])=>label(a)+' ↔ '+label(b)).join('、')+'。');
    }
  }
  task.push('聚焦箱体后依次点两个孔接跳线，再点同一对孔拔出。');
  const pinNet=new Map(panel.ports.map(pin=>[pin.id,pin.net||pin.id]));
  function equivalent(a,b){
    if(a===b)return true;
    const source=pinNet.get(a),destination=pinNet.get(b);
    if(!source||!destination)return false;
    const reachable=new Set([source]);
    const wires=[...leads.values(),...fixedConnections.map(([a,b])=>({a,b}))];
    let size=0;
    while(size!==reachable.size){
      size=reachable.size;
      for(const {a,b} of wires){
        const left=pinNet.get(a),right=pinNet.get(b);
        if(reachable.has(left)||reachable.has(right)){reachable.add(left);reachable.add(right);}
      }
    }
    return reachable.has(destination);
  }
  const supports=[{x:box.position.x,y:box.position.y,width:100*panel.width,depth:100*panel.depth,z:box.position.z+100*panel.deckHeight}];
  function setPatch(a,b,connected){
    a=terminal(a);b=terminal(b);
    if(a===b||!byId.has(a)||!byId.has(b))return false;
    cancelPatch();
    if(leads.has(portKey(a,b))!==connected){
      toggleWire(a,b);
      changed((connected?'已接通 ':'已拔出 ')+byId.get(a).label+' → '+byId.get(b).label);
    }
    return true;
  }
  function setPower(enabled){
    if(settings.power!==enabled)controls.find(control=>control.key==='case:POWER')?.execute(1);
    return settings.power===enabled;
  }
  function restoreCase(saved){
    cancelPatch();
    for(const {a,b} of [...leads.values()])if(!saved.patches.some(([x,y])=>portKey(a,b)===portKey(x,y)))toggleWire(a,b);
    for(const [a,b] of saved.patches)if(!leads.has(portKey(a,b)))toggleWire(a,b);
    const adjust=controls.find(control=>control.key==='case:POT2');
    const delta=(saved.pot-settings.pots[1])/.025;
    if(adjust&&Math.abs(delta)>1e-8)adjust.execute(delta);
    setPower(saved.power);
    changed();
  }
  updateLamps();
  return {board,targets,equivalent,terminal,chipHolder,controls,sockets,sharedGeometries,sharedMaterials,components:kit.components,task,
    schematicBackend:'real-case',schematicFixed:fixedConnections,schematicParts:kit.components,
    schematicDefaults:new Set(physicalPairs(defaults).map(([a,b])=>[a,b].sort().join('/'))),
    surface,supports,describePort,patch,cancelPatch,measure,update,tick,
    setPatch,hasPatch:(a,b)=>leads.has(portKey(terminal(a),terminal(b))),restoreCase,setPower,
    get powered(){return settings.power;},
    get solverReady(){return solvedRevision===revision&&!busy&&!queued;},
    snapshotCase:()=>({patches:[...leads.values()].map(({a,b})=>[a,b]),pot:settings.pots[1],power:settings.power}),
    dispose(){active=false;worker?.terminate();sound(false);
      for(const mat of patchMats)mat.dispose();}};
}
